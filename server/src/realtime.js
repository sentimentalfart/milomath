import crypto from 'node:crypto';
import { WebSocketServer } from 'ws';
import { verifyAuthToken } from './auth.js';

const BOSS_ROSTER = [
  { name: 'Glacier Golem', emoji: '🧊', motto: 'Crack the ice with crisp mental math!' },
  { name: 'Fraction Dragon', emoji: '🐉', motto: 'Only simplified ratios pierce these scales!' },
  { name: 'Algebra Titan', emoji: '⚡', motto: 'Isolate every variable to break its armor!' },
  { name: 'Geometry Phoenix', emoji: '🔥', motto: 'Calculate angles before the shockwave hits!' },
  { name: 'Calculus Kraken', emoji: '🐙', motto: 'Master every slope and area to prevail!' },
];

const ALLOWED_REACTIONS = new Set([
  '🔥 Nice!',
  '🚀 Fast!',
  '🧠 Big Brain!',
  '👏 GG!',
  '❄️ Cool!',
]);

const GOLD_ROUND_DURATION_MS = 180_000;
const ROOM_IDLE_TTL_MS = 600_000;

function safeJsonParse(raw, fallback = null) {
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function generateRoomCode(existingRooms) {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (let attempt = 0; attempt < 25; attempt += 1) {
    let code = '';
    for (let i = 0; i < 4; i += 1) {
      code += alphabet[crypto.randomInt(0, alphabet.length)];
    }
    if (!existingRooms.has(code)) return code;
  }
  return `M${crypto.randomInt(100, 999)}`;
}

export function createRealtimeHub({ db, allowedOrigins = [] }) {
  const socketsByUser = new Map(); // userId -> Set<ws>
  const rooms = new Map(); // code -> room object
  const activeRiders = new Map(); // userId -> { userId, displayName, distance, sledId, updatedAt }

  let bossLevel = 1;
  let bossDefeatedCount = 0;
  let bossState = makeBoss(bossLevel);
  let waveCounter = 0;

  let goldRoundId = 1;
  let goldEndsAt = Date.now() + GOLD_ROUND_DURATION_MS;
  let goldScores = new Map(); // userId -> { userId, username, displayName, characterId, gold, revives }
  let goldWinners = [];

  function makeBoss(level) {
    const info = BOSS_ROSTER[(level - 1) % BOSS_ROSTER.length];
    const maxHp = 240 + (level - 1) * 90;
    return {
      level,
      name: info.name,
      emoji: info.emoji,
      motto: info.motto,
      maxHp,
      hp: maxHp,
      recentHits: [],
      damageByUser: new Map(),
      defeatedCount: bossDefeatedCount,
    };
  }

  function loadUserProfile(userId) {
    const row = db
      .prepare(
        `SELECT u.id, u.username, u.display_name, u.grade_level, p.progress_json
         FROM users u
         LEFT JOIN user_progress p ON u.id = p.user_id
         WHERE u.id = ?`
      )
      .get(userId);
    if (!row) return null;
    const prog = row.progress_json ? safeJsonParse(row.progress_json, {}) : {};
    return {
      userId: row.id,
      username: row.username,
      displayName: row.display_name,
      gradeLevel: row.grade_level,
      characterId: prog?.equippedCharacterId || 'milo_classic',
      sledId: prog?.equippedSledId || 'sled_classic',
    };
  }

  function sendToSocket(ws, payload) {
    if (ws.readyState === 1) {
      ws.send(JSON.stringify(payload));
    }
  }

  function broadcastAll(payload) {
    const msg = JSON.stringify(payload);
    for (const set of socketsByUser.values()) {
      for (const ws of set) {
        if (ws.readyState === 1) ws.send(msg);
      }
    }
  }

  function broadcastRoom(room, payload) {
    const msg = JSON.stringify(payload);
    for (const player of room.players.values()) {
      const set = socketsByUser.get(player.userId);
      if (!set) continue;
      for (const ws of set) {
        if (ws.readyState === 1) ws.send(msg);
      }
    }
  }

  function serializeBoss() {
    const contributors = Array.from(bossState.damageByUser.values())
      .sort((a, b) => b.damage - a.damage)
      .slice(0, 8);
    return {
      level: bossState.level,
      name: bossState.name,
      emoji: bossState.emoji,
      motto: bossState.motto,
      maxHp: bossState.maxHp,
      hp: bossState.hp,
      defeatedCount: bossDefeatedCount,
      recentHits: bossState.recentHits.slice(0, 8),
      topContributors: contributors,
    };
  }

  function serializeGoldRush() {
    const now = Date.now();
    const leaderboard = Array.from(goldScores.values())
      .sort((a, b) => b.gold - a.gold)
      .slice(0, 15);
    return {
      roundId: goldRoundId,
      endsAt: goldEndsAt,
      secondsRemaining: Math.max(0, Math.ceil((goldEndsAt - now) / 1000)),
      leaderboard,
      lastWinners: goldWinners.slice(0, 3),
    };
  }

  function serializeSnowSlope() {
    const now = Date.now();
    for (const [uid, rider] of activeRiders.entries()) {
      if (now - rider.updatedAt > 20_000) {
        activeRiders.delete(uid);
      }
    }
    const topScores = db
      .prepare(
        `SELECT u.id AS userId, u.username, u.display_name AS displayName, gs.best_score AS bestScore, gs.total_runs AS totalRuns
         FROM game_scores gs
         JOIN users u ON u.id = gs.user_id
         WHERE gs.game_id = 'snow_rider_3d'
         ORDER BY gs.best_score DESC
         LIMIT 10`
      )
      .all();
    return {
      activeRiders: Array.from(activeRiders.values()).sort((a, b) => b.distance - a.distance),
      topScores,
    };
  }

  function serializePublicRooms() {
    const now = Date.now();
    const list = [];
    for (const room of rooms.values()) {
      if (now - room.updatedAt > ROOM_IDLE_TTL_MS && room.players.size === 0) {
        rooms.delete(room.code);
        continue;
      }
      if (!room.isPublic && room.players.size === 0) continue;
      list.push({
        code: room.code,
        hostUserId: room.hostUserId,
        hostName: room.hostName,
        courseId: room.courseId,
        topicLabel: room.topicLabel,
        questionCount: room.questions.length,
        isPublic: room.isPublic,
        status: room.status,
        playerCount: room.players.size,
      });
    }
    return list.slice(0, 20);
  }

  function serializeRoom(room) {
    return {
      code: room.code,
      hostUserId: room.hostUserId,
      hostName: room.hostName,
      courseId: room.courseId,
      topicLabel: room.topicLabel,
      isPublic: room.isPublic,
      status: room.status,
      startedAt: room.startedAt,
      questionCount: room.questions.length,
      questions: room.questions,
      players: Array.from(room.players.values()).sort((a, b) => b.score - a.score),
      reactions: room.reactions.slice(-8),
    };
  }

  function getOnlineUserIds() {
    return new Set(socketsByUser.keys());
  }

  function getOverview() {
    return {
      onlineCount: socketsByUser.size,
      boss: serializeBoss(),
      goldRush: serializeGoldRush(),
      snowSlope: serializeSnowSlope(),
      publicRooms: serializePublicRooms(),
    };
  }

  // Background 24/7 loop: shockwaves + gold rush rotation + cleanup
  const tickTimer = setInterval(() => {
    const now = Date.now();
    if (now >= goldEndsAt) {
      goldWinners = Array.from(goldScores.values())
        .sort((a, b) => b.gold - a.gold)
        .slice(0, 3);
      goldRoundId += 1;
      goldEndsAt = now + GOLD_ROUND_DURATION_MS;
      goldScores = new Map();
      broadcastAll({ type: 'goldrush:state', goldRush: serializeGoldRush() });
    }

    waveCounter += 1;
    if (waveCounter % 5 === 0 && socketsByUser.size > 0) {
      broadcastAll({
        type: 'boss:shockwave',
        waveId: waveCounter,
        bossName: bossState.name,
        damage: 1,
      });
    }

    for (const [code, room] of rooms.entries()) {
      if (room.players.size === 0 || now - room.updatedAt > ROOM_IDLE_TTL_MS) {
        rooms.delete(code);
      }
    }
  }, 3000);
  if (typeof tickTimer.unref === 'function') tickTimer.unref();

  function attach(httpServer) {
    const wss = new WebSocketServer({ noServer: true, maxPayload: 64 * 1024 });

    httpServer.on('upgrade', (req, socket, head) => {
      try {
        const origin = req.headers.origin;
        if (origin && allowedOrigins.length > 0 && !allowedOrigins.includes(origin)) {
          socket.write('HTTP/1.1 403 Forbidden\r\n\r\n');
          socket.destroy();
          return;
        }
        const url = new URL(req.url || '/', 'http://localhost');
        if (url.pathname !== '/ws') {
          socket.write('HTTP/1.1 404 Not Found\r\n\r\n');
          socket.destroy();
          return;
        }
        const token = url.searchParams.get('token') || '';
        const auth = verifyAuthToken(token);
        const profile = loadUserProfile(auth.userId);
        if (!profile) {
          socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n');
          socket.destroy();
          return;
        }

        wss.handleUpgrade(req, socket, head, (ws) => {
          ws.userProfile = profile;
          ws.lastBossHitAt = 0;
          ws.lastGoldTickAt = 0;
          ws.currentRoomCode = null;
          wss.emit('connection', ws, req);
        });
      } catch {
        socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n');
        socket.destroy();
      }
    });

    wss.on('connection', (ws) => {
      const profile = ws.userProfile;
      let set = socketsByUser.get(profile.userId);
      if (!set) {
        set = new Set();
        socketsByUser.set(profile.userId, set);
      }
      set.add(ws);

      sendToSocket(ws, {
        type: 'hello',
        overview: getOverview(),
      });

      ws.on('message', (rawBuf) => {
        const msg = safeJsonParse(rawBuf.toString('utf8'));
        if (!msg || typeof msg !== 'object') return;
        const freshProfile = loadUserProfile(profile.userId) || profile;
        const now = Date.now();

        switch (msg.type) {
          case 'ping': {
            sendToSocket(ws, { type: 'pong', now });
            break;
          }

          case 'boss:hit': {
            if (now - ws.lastBossHitAt < 650) return;
            ws.lastBossHitAt = now;
            if (!msg.correct) return;
            const dmg = Math.min(35, Math.max(10, Math.round(Number(msg.damage) || 20)));
            bossState.hp = Math.max(0, bossState.hp - dmg);
            bossState.recentHits.unshift({
              id: `${now}_${freshProfile.userId}`,
              userId: freshProfile.userId,
              displayName: freshProfile.displayName,
              damage: dmg,
              at: now,
            });
            bossState.recentHits = bossState.recentHits.slice(0, 12);

            const prev = bossState.damageByUser.get(freshProfile.userId) || {
              userId: freshProfile.userId,
              displayName: freshProfile.displayName,
              characterId: freshProfile.characterId,
              damage: 0,
            };
            prev.damage += dmg;
            prev.displayName = freshProfile.displayName;
            prev.characterId = freshProfile.characterId;
            bossState.damageByUser.set(freshProfile.userId, prev);

            let defeated = false;
            if (bossState.hp <= 0) {
              defeated = true;
              bossDefeatedCount += 1;
              bossLevel += 1;
              const defeatedName = bossState.name;
              bossState = makeBoss(bossLevel);
              broadcastAll({
                type: 'boss:defeated',
                defeatedName,
                nextLevel: bossLevel,
                finisherName: freshProfile.displayName,
                boss: serializeBoss(),
              });
            }
            if (!defeated) {
              broadcastAll({ type: 'boss:state', boss: serializeBoss() });
            }
            break;
          }

          case 'goldrush:score': {
            if (now - ws.lastGoldTickAt < 400) return;
            ws.lastGoldTickAt = now;
            const deltaGold = Math.min(120, Math.max(0, Math.round(Number(msg.deltaGold) || 0)));
            const revivesDelta = Math.min(2, Math.max(0, Math.round(Number(msg.revivesDelta) || 0)));
            const entry = goldScores.get(freshProfile.userId) || {
              userId: freshProfile.userId,
              username: freshProfile.username,
              displayName: freshProfile.displayName,
              characterId: freshProfile.characterId,
              gold: 0,
              revives: 0,
            };
            entry.gold += deltaGold;
            entry.revives += revivesDelta;
            entry.displayName = freshProfile.displayName;
            entry.characterId = freshProfile.characterId;
            goldScores.set(freshProfile.userId, entry);
            broadcastAll({ type: 'goldrush:state', goldRush: serializeGoldRush() });
            break;
          }

          case 'snow:progress': {
            const dist = Math.min(500_000, Math.max(0, Math.round(Number(msg.distance) || 0)));
            activeRiders.set(freshProfile.userId, {
              userId: freshProfile.userId,
              displayName: freshProfile.displayName,
              distance: dist,
              sledId: freshProfile.sledId,
              updatedAt: now,
            });
            broadcastAll({ type: 'snow:state', snowSlope: serializeSnowSlope() });
            break;
          }

          case 'snow:leave': {
            activeRiders.delete(freshProfile.userId);
            broadcastAll({ type: 'snow:state', snowSlope: serializeSnowSlope() });
            break;
          }

          case 'room:list': {
            sendToSocket(ws, { type: 'room:list', rooms: serializePublicRooms() });
            break;
          }

          case 'room:create': {
            if (ws.currentRoomCode && rooms.has(ws.currentRoomCode)) {
              const old = rooms.get(ws.currentRoomCode);
              old.players.delete(freshProfile.userId);
              broadcastRoom(old, { type: 'room:state', room: serializeRoom(old) });
            }
            const rawQuestions = Array.isArray(msg.questions) ? msg.questions.slice(0, 15) : [];
            if (rawQuestions.length === 0) {
              sendToSocket(ws, { type: 'room:error', error: 'Room needs at least 1 math question.' });
              return;
            }
            const code = generateRoomCode(rooms);
            const room = {
              code,
              hostUserId: freshProfile.userId,
              hostName: freshProfile.displayName,
              courseId: String(msg.courseId || 'math_7_8').slice(0, 40),
              topicLabel: String(msg.topicLabel || 'Mixed Math Arena').slice(0, 60),
              isPublic: msg.isPublic !== false,
              status: 'lobby',
              startedAt: null,
              updatedAt: now,
              questions: rawQuestions,
              players: new Map(),
              reactions: [],
            };
            room.players.set(freshProfile.userId, {
              userId: freshProfile.userId,
              username: freshProfile.username,
              displayName: freshProfile.displayName,
              characterId: freshProfile.characterId,
              answered: 0,
              correct: 0,
              score: 0,
              finished: false,
            });
            rooms.set(code, room);
            ws.currentRoomCode = code;
            sendToSocket(ws, { type: 'room:state', room: serializeRoom(room) });
            broadcastAll({ type: 'room:list', rooms: serializePublicRooms() });
            break;
          }

          case 'room:join': {
            const code = String(msg.code || '').trim().toUpperCase();
            const room = rooms.get(code);
            if (!room) {
              sendToSocket(ws, { type: 'room:error', error: `Room ${code} was not found.` });
              return;
            }
            if (ws.currentRoomCode && ws.currentRoomCode !== code && rooms.has(ws.currentRoomCode)) {
              const old = rooms.get(ws.currentRoomCode);
              old.players.delete(freshProfile.userId);
              broadcastRoom(old, { type: 'room:state', room: serializeRoom(old) });
            }
            room.updatedAt = now;
            if (!room.players.has(freshProfile.userId)) {
              room.players.set(freshProfile.userId, {
                userId: freshProfile.userId,
                username: freshProfile.username,
                displayName: freshProfile.displayName,
                characterId: freshProfile.characterId,
                answered: 0,
                correct: 0,
                score: 0,
                finished: false,
              });
            }
            ws.currentRoomCode = code;
            broadcastRoom(room, { type: 'room:state', room: serializeRoom(room) });
            broadcastAll({ type: 'room:list', rooms: serializePublicRooms() });
            break;
          }

          case 'room:leave': {
            const code = ws.currentRoomCode;
            ws.currentRoomCode = null;
            if (code && rooms.has(code)) {
              const room = rooms.get(code);
              room.players.delete(freshProfile.userId);
              room.updatedAt = now;
              if (room.players.size === 0) {
                rooms.delete(code);
              } else {
                if (room.hostUserId === freshProfile.userId) {
                  const nextHost = room.players.values().next().value;
                  if (nextHost) {
                    room.hostUserId = nextHost.userId;
                    room.hostName = nextHost.displayName;
                  }
                }
                broadcastRoom(room, { type: 'room:state', room: serializeRoom(room) });
              }
              broadcastAll({ type: 'room:list', rooms: serializePublicRooms() });
            }
            break;
          }

          case 'room:start': {
            const code = String(msg.code || ws.currentRoomCode || '').trim().toUpperCase();
            const room = rooms.get(code);
            if (!room || room.hostUserId !== freshProfile.userId) return;
            room.status = 'playing';
            room.startedAt = now;
            room.updatedAt = now;
            for (const p of room.players.values()) {
              p.answered = 0;
              p.correct = 0;
              p.score = 0;
              p.finished = false;
            }
            broadcastRoom(room, { type: 'room:state', room: serializeRoom(room) });
            broadcastAll({ type: 'room:list', rooms: serializePublicRooms() });
            break;
          }

          case 'room:progress': {
            const code = String(msg.code || ws.currentRoomCode || '').trim().toUpperCase();
            const room = rooms.get(code);
            if (!room) return;
            const player = room.players.get(freshProfile.userId);
            if (!player) return;
            player.answered = Math.min(room.questions.length, Math.max(0, Number(msg.answered) || 0));
            player.correct = Math.min(room.questions.length, Math.max(0, Number(msg.correct) || 0));
            player.score = Math.min(10_000, Math.max(0, Math.round(Number(msg.score) || 0)));
            player.finished = Boolean(msg.finished);
            room.updatedAt = now;
            const allFinished =
              room.players.size > 0 && Array.from(room.players.values()).every((p) => p.finished);
            if (allFinished) {
              room.status = 'finished';
            }
            broadcastRoom(room, { type: 'room:state', room: serializeRoom(room) });
            break;
          }

          case 'room:react': {
            const code = String(msg.code || ws.currentRoomCode || '').trim().toUpperCase();
            const room = rooms.get(code);
            const reaction = String(msg.reaction || '');
            if (!room || !ALLOWED_REACTIONS.has(reaction)) return;
            room.updatedAt = now;
            room.reactions.push({
              id: `${now}_${freshProfile.userId}`,
              displayName: freshProfile.displayName,
              reaction,
            });
            room.reactions = room.reactions.slice(-10);
            broadcastRoom(room, { type: 'room:state', room: serializeRoom(room) });
            break;
          }

          default:
            break;
        }
      });

      ws.on('close', () => {
        const userSet = socketsByUser.get(profile.userId);
        if (userSet) {
          userSet.delete(ws);
          if (userSet.size === 0) {
            socketsByUser.delete(profile.userId);
            activeRiders.delete(profile.userId);
          }
        }
        if (ws.currentRoomCode && rooms.has(ws.currentRoomCode)) {
          const room = rooms.get(ws.currentRoomCode);
          room.players.delete(profile.userId);
          if (room.players.size === 0) {
            rooms.delete(ws.currentRoomCode);
          } else {
            if (room.hostUserId === profile.userId) {
              const nextHost = room.players.values().next().value;
              if (nextHost) {
                room.hostUserId = nextHost.userId;
                room.hostName = nextHost.displayName;
              }
            }
            broadcastRoom(room, { type: 'room:state', room: serializeRoom(room) });
          }
          broadcastAll({ type: 'room:list', rooms: serializePublicRooms() });
        }
      });
    });

    return wss;
  }

  function close() {
    clearInterval(tickTimer);
  }

  return {
    attach,
    close,
    getOnlineUserIds,
    getOverview,
  };
}
