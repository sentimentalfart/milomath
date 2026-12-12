import crypto from 'node:crypto';
import { Chess } from 'chess.js';
import { WebSocketServer } from 'ws';
import { verifyAuthToken } from './auth.js';
import { moderateChatMessage } from './moderation.js';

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
  '👏 Nice move!',
  '🧠 Big brain!',
  '🔥 GG!',
  '⚡ Fast equation!',
]);

const GOLD_ROUND_DURATION_MS = 180_000;
const ROOM_IDLE_TTL_MS = 600_000;
const MAX_ROOMS_PER_TYPE = 100;
const MAX_WAITING_ROOMS_PER_USER = 2;
const MAX_SOCKETS_PER_USER = 4;
const WS_RATE_WINDOW_MS = 10_000;
const WS_MAX_MESSAGES_PER_WINDOW = 35;
const WS_MAX_ARENA_PER_WINDOW = 140;
const WS_HARD_ARENA_FLOOD_LIMIT = 240;
const CHAT_TTL_MS = 60 * 60 * 1000;
const MAX_CHAT_MESSAGES_PER_CHANNEL = 80;
const GAME_SLUG_REGEX = /^[a-z0-9_]{2,40}$/;

const PUFFER_AI_BOTS = [
  { userId: -101, displayName: 'CoralBot', fishId: 'fish_clown' },
  { userId: -102, displayName: 'BubblesBot', fishId: 'fish_jelly' },
  { userId: -103, displayName: 'KelpBot', fishId: 'fish_puffer' },
];
const PUFFER_BOT_ANSWERS = ['Ocean', 'Coral', 'Reef', 'Algae', 'Tide', 'Dolphin', 'Kelp', 'Plankton'];

const OTHELLO_DIRS = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1],           [0, 1],
  [1, -1],  [1, 0],  [1, 1],
];

function createOthelloInitialBoard() {
  const b = Array(64).fill(0);
  b[27] = 2; // (3,3) White
  b[28] = 1; // (3,4) Black
  b[35] = 1; // (4,3) Black
  b[36] = 2; // (4,4) White
  return b;
}

function getOthelloFlips(board, idx, color) {
  if (!Number.isInteger(idx) || idx < 0 || idx >= 64 || board[idx] !== 0) return [];
  const opp = color === 1 ? 2 : 1;
  const r0 = Math.floor(idx / 8);
  const c0 = idx % 8;
  const allFlips = [];
  for (const [dr, dc] of OTHELLO_DIRS) {
    let r = r0 + dr;
    let c = c0 + dc;
    const line = [];
    while (r >= 0 && r < 8 && c >= 0 && c < 8 && board[r * 8 + c] === opp) {
      line.push(r * 8 + c);
      r += dr;
      c += dc;
    }
    if (line.length > 0 && r >= 0 && r < 8 && c >= 0 && c < 8 && board[r * 8 + c] === color) {
      allFlips.push(...line);
    }
  }
  return allFlips;
}

function hasAnyOthelloMove(board, color) {
  for (let i = 0; i < 64; i += 1) {
    if (getOthelloFlips(board, i, color).length > 0) return true;
  }
  return false;
}

function sanitizeArenaNick(raw, fallback) {
  const clean = String(raw || '').trim().slice(0, 14);
  if (!clean) return String(fallback || 'Player').slice(0, 14);
  const mod = moderateChatMessage(clean);
  return mod.ok ? mod.cleanText.slice(0, 14) : String(fallback || 'Player').slice(0, 14);
}

function clampFinite(val, min, max, fallback = 0) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function sanitizeArenaState(rawState) {
  if (!rawState || typeof rawState !== 'object' || Array.isArray(rawState)) return {};
  const out = {};
  if (typeof rawState.mode === 'string') out.mode = rawState.mode.slice(0, 20);
  if (typeof rawState.shielded === 'boolean') out.shielded = rawState.shielded;
  if (rawState.hue !== undefined) out.hue = Math.round(clampFinite(rawState.hue, 0, 360, 195));
  if (rawState.angle !== undefined) out.angle = Number(clampFinite(rawState.angle, -10, 10, 0).toFixed(3));
  if (rawState.radius !== undefined) out.radius = Number(clampFinite(rawState.radius, 4, 40, 12).toFixed(1));
  if (rawState.score !== undefined) out.score = Math.round(clampFinite(rawState.score, 0, 1_000_000, 0));
  if (Array.isArray(rawState.colors)) {
    out.colors = rawState.colors
      .slice(0, 2)
      .map((c) => (typeof c === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(c) ? c : '#38bdf8'));
  }
  if (Array.isArray(rawState.cells)) {
    out.cells = rawState.cells.slice(0, 16).map((c) => ({
      x: Math.round(clampFinite(c?.x, -10000, 20000, 0)),
      y: Math.round(clampFinite(c?.y, -10000, 20000, 0)),
      mass: Math.round(clampFinite(c?.mass, 5, 50000, 18)),
      radius: Number(clampFinite(c?.radius, 5, 600, 20).toFixed(1)),
    }));
  }
  if (Array.isArray(rawState.pts)) {
    out.pts = rawState.pts.slice(0, 40).map((pt) => ({
      x: Math.round(clampFinite(pt?.x, -10000, 10000, 0)),
      y: Math.round(clampFinite(pt?.y, -10000, 10000, 0)),
    }));
  }
  return out;
}

function safeJsonParse(raw, fallback = null) {
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function sanitizeRoomQuestions(rawQuestions) {
  if (!Array.isArray(rawQuestions)) return [];
  const out = [];
  for (const q of rawQuestions.slice(0, 15)) {
    if (!q || typeof q !== 'object' || Array.isArray(q)) continue;
    const prompt = String(q.prompt || '').trim().slice(0, 400);
    const correctAnswer = String(q.correctAnswer || '').trim().slice(0, 120);
    if (!prompt || !correctAnswer) continue;
    const choices = Array.isArray(q.choices)
      ? q.choices.slice(0, 6).map((c) => String(c || '').trim().slice(0, 120)).filter(Boolean)
      : [];
    out.push({
      id: String(q.id || `q_${out.length + 1}`).slice(0, 60),
      unitId: Number.isFinite(Number(q.unitId)) ? Number(q.unitId) : 0,
      standardCode: String(q.standardCode || '').slice(0, 32),
      kind: q.kind === 'free_response' ? 'free_response' : 'multiple_choice',
      prompt,
      choices,
      correctAnswer,
      calculatorAllowed: Boolean(q.calculatorAllowed),
      hint: String(q.hint || '').slice(0, 240),
      explanation: String(q.explanation || '').slice(0, 400),
    });
  }
  return out;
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
  const chessRooms = new Map(); // code -> chess room
  const duelRooms = new Map(); // code -> 1v1 wizard duel room
  const pufferRooms = new Map(); // code -> Puffer Party room
  const othelloRooms = new Map(); // code -> 8x8 Math Othello room
  const liveArenas = new Map(); // gameId -> Map<userId, playerSnapshot>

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
      fishId: prog?.equippedFishId || 'fish_clown',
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

  function broadcastUsers(userIds, payload) {
    const msg = JSON.stringify(payload);
    for (const uid of userIds) {
      if (!uid) continue;
      const set = socketsByUser.get(uid);
      if (!set) continue;
      for (const ws of set) {
        if (ws.readyState === 1) ws.send(msg);
      }
    }
  }

  const volatileChats = new Map(); // channelKey -> ChatMessage[] (RAM-only, max 1 hour)

  function pruneVolatileChats(now = Date.now()) {
    for (const [key, list] of volatileChats.entries()) {
      const active = list.filter((m) => m.expiresAt > now);
      if (active.length === 0) {
        volatileChats.delete(key);
      } else if (active.length !== list.length) {
        volatileChats.set(key, active);
      }
    }
  }

  function getVolatileChatMessages(channelKey, now = Date.now()) {
    pruneVolatileChats(now);
    const list = volatileChats.get(channelKey);
    return list ? [...list] : [];
  }

  function getAcceptedFriendIds(userId) {
    const rows = db
      .prepare(
        `SELECT requester_id, addressee_id FROM friendships
         WHERE status = 'accepted' AND (requester_id = ? OR addressee_id = ?)`
      )
      .all(userId, userId);
    const ids = new Set();
    for (const r of rows) {
      ids.add(r.requester_id === userId ? r.addressee_id : r.requester_id);
    }
    return ids;
  }

  function getFriendsFeedMessages(userId) {
    const now = Date.now();
    pruneVolatileChats(now);
    const allFeed = volatileChats.get('friends_feed') || [];
    const friendIds = getAcceptedFriendIds(userId);
    return allFeed
      .filter((m) => m.senderId === userId || friendIds.has(m.senderId))
      .slice(-MAX_CHAT_MESSAGES_PER_CHANNEL);
  }

  function purgeChannelMessages(channelKey) {
    volatileChats.delete(channelKey);
  }

  function relayChatMessage({ senderProfile, channel, friendUserId, groupId, cleanText }) {
    const now = Date.now();
    pruneVolatileChats(now);

    const normalizedChannel =
      channel === 'dm'
        ? 'dm'
        : channel === 'group'
          ? 'group'
          : channel === 'friends'
            ? 'friends'
            : 'lounge';
    let recipientId = null;
    let resolvedGroupId = null;
    let groupMemberIds = null;
    let channelKey = normalizedChannel === 'friends' ? 'friends_feed' : 'lounge';

    if (normalizedChannel === 'dm') {
      recipientId = Number(friendUserId);
      if (!Number.isInteger(recipientId) || recipientId <= 0) {
        return { ok: false, status: 400, error: 'Valid friendUserId required.' };
      }
      const isFriend = db
        .prepare(
          `SELECT id FROM friendships
           WHERE status = 'accepted' AND ((requester_id = ? AND addressee_id = ?) OR (requester_id = ? AND addressee_id = ?))`
        )
        .get(senderProfile.userId, recipientId, recipientId, senderProfile.userId);
      if (!isFriend) {
        return {
          ok: false,
          status: 403,
          error: 'You can only send Direct Messages to accepted friends.',
        };
      }
      const low = Math.min(senderProfile.userId, recipientId);
      const high = Math.max(senderProfile.userId, recipientId);
      channelKey = `dm_${low}_${high}`;
    } else if (normalizedChannel === 'group') {
      resolvedGroupId = Number(groupId);
      if (!Number.isInteger(resolvedGroupId) || resolvedGroupId <= 0) {
        return { ok: false, status: 400, error: 'Valid groupId required.' };
      }
      const membership = db
        .prepare('SELECT 1 FROM chat_group_members WHERE group_id = ? AND user_id = ?')
        .get(resolvedGroupId, senderProfile.userId);
      if (!membership) {
        return {
          ok: false,
          status: 403,
          error: 'You are not a member of this private group.',
        };
      }
      groupMemberIds = db
        .prepare('SELECT user_id FROM chat_group_members WHERE group_id = ?')
        .all(resolvedGroupId)
        .map((r) => r.user_id);
      channelKey = `group_${resolvedGroupId}`;
    }

    const outgoingMsg = {
      id: crypto.randomUUID(),
      channel: normalizedChannel,
      channelKey,
      senderId: senderProfile.userId,
      recipientId,
      groupId: resolvedGroupId,
      senderUsername: senderProfile.username,
      senderName: senderProfile.displayName,
      senderChar: senderProfile.characterId || 'milo_classic',
      body: cleanText,
      createdAt: now,
      expiresAt: now + CHAT_TTL_MS,
    };

    const existing = volatileChats.get(channelKey) || [];
    existing.push(outgoingMsg);
    const maxPerChannel = channelKey === 'friends_feed' ? 500 : MAX_CHAT_MESSAGES_PER_CHANNEL;
    volatileChats.set(channelKey, existing.slice(-maxPerChannel));

    if (normalizedChannel === 'dm') {
      broadcastUsers([senderProfile.userId, recipientId], {
        type: 'chat:message',
        serverNow: now,
        message: outgoingMsg,
      });
    } else if (normalizedChannel === 'group') {
      broadcastUsers(groupMemberIds || [senderProfile.userId], {
        type: 'chat:message',
        serverNow: now,
        message: outgoingMsg,
      });
    } else if (normalizedChannel === 'friends') {
      const friendIds = getAcceptedFriendIds(senderProfile.userId);
      broadcastUsers([senderProfile.userId, ...friendIds], {
        type: 'chat:message',
        serverNow: now,
        message: outgoingMsg,
      });
    } else {
      broadcastAll({ type: 'chat:message', serverNow: now, message: outgoingMsg });
    }

    return { ok: true, message: outgoingMsg };
  }

  function serializeChessList() {
    const out = [];
    for (const r of chessRooms.values()) {
      if (!r.isPublic && r.status === 'waiting') continue;
      out.push({
        code: r.code,
        whiteName: r.whiteName,
        blackName: r.blackName,
        timeControlSec: r.timeControlSec,
        status: r.status,
        isPublic: r.isPublic,
        turn: r.chess.turn(),
        moveCount: r.moves.length,
      });
    }
    return out.slice(0, 20);
  }

  function serializeChessRoom(r) {
    return {
      code: r.code,
      whiteUserId: r.whiteUserId,
      whiteName: r.whiteName,
      whiteChar: r.whiteChar,
      blackUserId: r.blackUserId,
      blackName: r.blackName,
      blackChar: r.blackChar,
      fen: r.chess.fen(),
      turn: r.chess.turn(),
      moveCount: r.moves.length,
      lastMove: r.lastMove,
      moves: r.moves.slice(-40),
      isCheck: r.chess.isCheck(),
      isCheckmate: r.chess.isCheckmate(),
      isDraw: r.chess.isDraw(),
      winner: r.winner,
      status: r.status,
      timeControlSec: r.timeControlSec,
      whiteMs: r.whiteMs,
      blackMs: r.blackMs,
      isPublic: r.isPublic,
      reactions: r.reactions.slice(-8),
    };
  }

  function serializeDuelList() {
    const out = [];
    for (const r of duelRooms.values()) {
      if (!r.isPublic && r.status === 'waiting') continue;
      out.push({
        code: r.code,
        hostName: r.players[0]?.displayName || 'Wizard',
        topicLabel: r.topicLabel,
        status: r.status,
        isPublic: r.isPublic,
        playerCount: r.players.length,
      });
    }
    return out.slice(0, 20);
  }

  function serializePufferList() {
    const out = [];
    for (const r of pufferRooms.values()) {
      if (!r.isPublic && r.status === 'waiting') continue;
      out.push({
        code: r.code,
        hostName: r.players[0]?.displayName || 'Diver',
        status: r.status,
        isPublic: r.isPublic,
        playerCount: r.players.length,
      });
    }
    return out.slice(0, 20);
  }

  function serializePufferRoom(r) {
    return {
      code: r.code,
      hostUserId: r.hostUserId,
      isPublic: r.isPublic,
      status: r.status,
      roundIndex: r.roundIndex,
      passCount: r.passCount,
      activeUserId: r.activeUserId,
      fuseEndsAt: r.fuseEndsAt,
      usedAnswers: r.usedAnswers.slice(-30),
      winnerUserId: r.winnerUserId,
      lastEvent: r.lastEvent,
      players: r.players,
    };
  }

  function serializeDuelRoom(r) {
    return {
      code: r.code,
      topicLabel: r.topicLabel,
      isPublic: r.isPublic,
      status: r.status,
      turnUserId: r.turnUserId,
      players: r.players,
      log: r.log.slice(-8),
      winnerUserId: r.winnerUserId,
    };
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

  function serializeOthelloList() {
    const out = [];
    for (const r of othelloRooms.values()) {
      if (!r.isPublic && r.status === 'waiting') continue;
      out.push({
        code: r.code,
        blackName: r.blackName,
        whiteName: r.whiteName,
        status: r.status,
        isPublic: r.isPublic,
        turn: r.turn,
        moveCount: r.moveCount,
      });
    }
    return out.slice(0, 20);
  }

  function serializeOthelloRoom(r) {
    return {
      code: r.code,
      blackUserId: r.blackUserId,
      blackName: r.blackName,
      whiteUserId: r.whiteUserId,
      whiteName: r.whiteName,
      board: r.board,
      turn: r.turn,
      moveCount: r.moveCount,
      lastMove: r.lastMove,
      status: r.status,
      winner: r.winner,
      isPublic: r.isPublic,
      lastEvent: r.lastEvent,
    };
  }

  function serializeLiveArenaPlayers(gameId) {
    const arena = liveArenas.get(gameId);
    if (!arena) return [];
    const out = [];
    for (const p of arena.values()) {
      out.push({
        userId: p.userId,
        displayName: p.displayName,
        nick: p.nick,
        hue: p.hue,
        score: p.score,
        includeBots: p.includeBots,
        state: p.state,
        updatedAt: p.updatedAt,
      });
    }
    return out;
  }

  function removePlayerFromArena(userId, gameId) {
    if (!gameId) return;
    const arena = liveArenas.get(gameId);
    if (!arena || !arena.has(userId)) return;
    arena.delete(userId);
    if (arena.size === 0) {
      liveArenas.delete(gameId);
      return;
    }
    broadcastUsers(
      Array.from(arena.keys()),
      { type: 'arena:snapshot', gameId, players: serializeLiveArenaPlayers(gameId) }
    );
  }

  function getLiveArenaCounts() {
    const counts = {};
    for (const [gameId, arena] of liveArenas.entries()) {
      if (arena.size > 0) counts[gameId] = arena.size;
    }
    return counts;
  }

  function getOverview() {
    return {
      onlineCount: socketsByUser.size,
      boss: serializeBoss(),
      goldRush: serializeGoldRush(),
      publicRooms: serializePublicRooms(),
      chessRooms: serializeChessList(),
      duelRooms: serializeDuelList(),
      pufferRooms: serializePufferList(),
      othelloRooms: serializeOthelloList(),
      liveArenaCounts: getLiveArenaCounts(),
    };
  }

  // 10 Hz live multiplayer arena snapshot broadcaster (runs only when players are inside arenas)
  const arenaTimer = setInterval(() => {
    const now = Date.now();
    for (const [gameId, arena] of liveArenas.entries()) {
      for (const [uid, entry] of arena.entries()) {
        if (now - entry.updatedAt > 20_000) {
          arena.delete(uid);
        }
      }
      if (arena.size === 0) {
        liveArenas.delete(gameId);
        continue;
      }
      broadcastUsers(Array.from(arena.keys()), {
        type: 'arena:snapshot',
        gameId,
        players: serializeLiveArenaPlayers(gameId),
      });
    }
  }, 100);
  if (typeof arenaTimer.unref === 'function') arenaTimer.unref();

  // Puffer Party AI bot turn stepper (advances AI fish bots cleanly in Online+Bots rooms)
  const pufferBotTimer = setInterval(() => {
    const now = Date.now();
    for (const room of pufferRooms.values()) {
      if (room.status !== 'playing') continue;
      if (room.activeUserId >= 0) continue;
      const bot = room.players.find((p) => p.userId === room.activeUserId);
      if (!bot) continue;
      if (now - (room.botTurnSince || room.updatedAt) < 2200) continue;

      const alive = room.players.filter((p) => p.lives > 0);
      if (alive.length === 0) continue;

      const shouldPop = room.passCount > 10 && Math.random() < 0.25;
      if (shouldPop) {
        bot.lives = Math.max(0, bot.lives - 1);
        const stillAlive = room.players.filter((p) => p.lives > 0);
        if (stillAlive.length <= 1 && room.players.length > 1) {
          room.status = 'finished';
          room.winnerUserId = stillAlive[0]?.userId || null;
          room.lastEvent = `💥 POP! ${stillAlive[0]?.displayName || 'Diver'} wins Puffer Party!`;
        } else {
          const nextPlayer = stillAlive[Math.floor(Math.random() * stillAlive.length)] || stillAlive[0];
          room.activeUserId = nextPlayer.userId;
          room.fuseEndsAt = now + 15_000;
          room.roundIndex += 1;
          room.usedAnswers = [];
          room.botTurnSince = now;
          room.lastEvent = `💥 POP on ${bot.displayName}! -> ${nextPlayer.displayName}'s turn!`;
        }
      } else {
        const word = PUFFER_BOT_ANSWERS[(room.passCount + Math.abs(bot.userId)) % PUFFER_BOT_ANSWERS.length];
        bot.rarityMeter += 28;
        if (bot.rarityMeter >= 100 && bot.lives < 4) {
          bot.rarityMeter -= 100;
          bot.lives += 1;
        }
        room.passCount += 1;
        const currIdx = alive.findIndex((p) => p.userId === bot.userId);
        const nextPlayer = alive[(currIdx + 1) % alive.length] || alive[0];
        room.activeUserId = nextPlayer.userId;
        room.fuseEndsAt = now + Math.max(8000, 16000 - room.passCount * 350);
        room.botTurnSince = now;
        room.lastEvent = `${bot.displayName} passed "${word}" -> ${nextPlayer.displayName}!`;
      }
      room.updatedAt = now;
      broadcastUsers(
        room.players.filter((p) => p.userId > 0).map((p) => p.userId),
        { type: 'puffer:state', room: serializePufferRoom(room) }
      );
    }
  }, 1000);
  if (typeof pufferBotTimer.unref === 'function') pufferBotTimer.unref();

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
    for (const [code, cr] of chessRooms.entries()) {
      if (now - cr.updatedAt > ROOM_IDLE_TTL_MS * 2) {
        chessRooms.delete(code);
      }
    }
    for (const [code, dr] of duelRooms.entries()) {
      if (now - dr.updatedAt > ROOM_IDLE_TTL_MS * 2) {
        duelRooms.delete(code);
      }
    }
    for (const [code, pr] of pufferRooms.entries()) {
      if (now - pr.updatedAt > ROOM_IDLE_TTL_MS) {
        pufferRooms.delete(code);
      }
    }
    for (const [code, or] of othelloRooms.entries()) {
      if (now - or.updatedAt > ROOM_IDLE_TTL_MS * 2) {
        othelloRooms.delete(code);
      }
    }
    pruneVolatileChats(now);
  }, 3000);
  if (typeof tickTimer.unref === 'function') tickTimer.unref();

  function attach(httpServer) {
    const wss = new WebSocketServer({ noServer: true, maxPayload: 64 * 1024 });

    httpServer.on('upgrade', (req, socket, head) => {
      try {
        const origin = req.headers.origin;
        if (process.env.NODE_ENV === 'production' && (!origin || !allowedOrigins.includes(origin))) {
          socket.write('HTTP/1.1 403 Forbidden\r\n\r\n');
          socket.destroy();
          return;
        }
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

        wss.handleUpgrade(req, socket, head, (ws) => {
          ws.authenticated = false;
          ws.userProfile = null;
          ws.lastBossHitAt = 0;
          ws.lastGoldTickAt = 0;
          ws.msgWindowStart = Date.now();
          ws.msgCount = 0;
          ws.arenaCount = 0;
          ws.currentRoomCode = null;
          ws.currentArenaGameId = null;
          wss.emit('connection', ws, req);
        });
      } catch {
        socket.write('HTTP/1.1 400 Bad Request\r\n\r\n');
        socket.destroy();
      }
    });

    wss.on('connection', (ws) => {
      const authTimer = setTimeout(() => {
        if (!ws.authenticated) {
          try {
            ws.close(4001, 'Authentication timeout');
          } catch {
            // ignore
          }
        }
      }, 5000);
      if (typeof authTimer.unref === 'function') authTimer.unref();

      ws.on('message', (rawBuf) => {
        const now = Date.now();
        if (now - ws.msgWindowStart > WS_RATE_WINDOW_MS) {
          ws.msgWindowStart = now;
          ws.msgCount = 0;
          ws.arenaCount = 0;
        }

        const msg = safeJsonParse(rawBuf.toString('utf8'));
        if (!msg || typeof msg !== 'object' || Array.isArray(msg)) {
          ws.msgCount += 1;
          if (ws.msgCount > WS_MAX_MESSAGES_PER_WINDOW) {
            try {
              ws.close(4029, 'Rate limit exceeded');
            } catch {
              // ignore
            }
          }
          return;
        }

        if (msg.type === 'arena:state') {
          ws.arenaCount += 1;
          if (ws.arenaCount > WS_HARD_ARENA_FLOOD_LIMIT) {
            try {
              ws.close(4029, 'Rate limit exceeded');
            } catch {
              // ignore
            }
            return;
          }
          if (ws.arenaCount > WS_MAX_ARENA_PER_WINDOW) {
            return;
          }
        } else {
          ws.msgCount += 1;
          if (ws.msgCount > WS_MAX_MESSAGES_PER_WINDOW) {
            try {
              ws.close(4029, 'Rate limit exceeded');
            } catch {
              // ignore
            }
            return;
          }
        }

        if (!ws.authenticated) {
          if (msg.type !== 'auth') {
            sendToSocket(ws, { type: 'auth:error', error: 'Authenticate first.' });
            try {
              ws.close(4001, 'Authentication required');
            } catch {
              // ignore
            }
            return;
          }
          try {
            const auth = verifyAuthToken(String(msg.token || ''));
            const profile = loadUserProfile(auth.userId);
            if (!profile) {
              throw new Error('Account not found');
            }
            clearTimeout(authTimer);
            ws.authenticated = true;
            ws.userProfile = profile;

            let set = socketsByUser.get(profile.userId);
            if (!set) {
              set = new Set();
              socketsByUser.set(profile.userId, set);
            }
            while (set.size >= MAX_SOCKETS_PER_USER) {
              const oldest = set.values().next().value;
              set.delete(oldest);
              try {
                oldest?.close(4000, 'Session limit reached');
              } catch {
                // ignore
              }
            }
            set.add(ws);

            sendToSocket(ws, {
              type: 'hello',
              overview: getOverview(),
            });
          } catch {
            sendToSocket(ws, { type: 'auth:error', error: 'Invalid or expired session.' });
            try {
              ws.close(4001, 'Unauthorized');
            } catch {
              // ignore
            }
          }
          return;
        }

        const profile = ws.userProfile;
        const freshProfile = loadUserProfile(profile.userId);
        if (!freshProfile) {
          try {
            ws.close(4001, 'Account unavailable');
          } catch {
            // ignore
          }
          return;
        }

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

          case 'room:list': {
            sendToSocket(ws, { type: 'room:list', rooms: serializePublicRooms() });
            break;
          }

          case 'room:create': {
            if (rooms.size >= MAX_ROOMS_PER_TYPE) {
              sendToSocket(ws, { type: 'room:error', error: 'Server room capacity reached.' });
              return;
            }
            let hostedCount = 0;
            for (const existing of rooms.values()) {
              if (existing.hostUserId === freshProfile.userId && existing.status === 'lobby') {
                hostedCount += 1;
              }
            }
            if (hostedCount >= MAX_WAITING_ROOMS_PER_USER) {
              sendToSocket(ws, { type: 'room:error', error: 'Close an existing lobby first.' });
              return;
            }
            if (ws.currentArenaGameId) {
          removePlayerFromArena(uid, ws.currentArenaGameId);
          ws.currentArenaGameId = null;
        }
        if (ws.currentRoomCode && rooms.has(ws.currentRoomCode)) {
              const old = rooms.get(ws.currentRoomCode);
              old.players.delete(freshProfile.userId);
              broadcastRoom(old, { type: 'room:state', room: serializeRoom(old) });
            }
            const rawQuestions = sanitizeRoomQuestions(msg.questions);
            if (rawQuestions.length === 0) {
              sendToSocket(ws, { type: 'room:error', error: 'Room needs at least 1 math question.' });
              return;
            }
            const rawTopic = String(msg.topicLabel || 'Mixed Math Arena').slice(0, 60);
            const topicCheck = moderateChatMessage(rawTopic);
            const topicLabel = topicCheck.ok ? topicCheck.cleanText : 'Mixed Math Arena';
            const code = generateRoomCode(rooms);
            const room = {
              code,
              hostUserId: freshProfile.userId,
              hostName: freshProfile.displayName,
              courseId: String(msg.courseId || 'math_7_8').slice(0, 40),
              topicLabel,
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
            if (!room || !room.players.has(freshProfile.userId) || !ALLOWED_REACTIONS.has(reaction)) {
              return;
            }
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

          // ------------------------------------------------------------------
          // Online Math Chess Rooms
          // ------------------------------------------------------------------
          case 'chess:list': {
            sendToSocket(ws, { type: 'chess:list', rooms: serializeChessList() });
            break;
          }

          case 'chess:create': {
            if (chessRooms.size >= MAX_ROOMS_PER_TYPE) {
              sendToSocket(ws, { type: 'chess:error', error: 'Chess table limit reached.' });
              return;
            }
            let waitingTables = 0;
            for (const c of chessRooms.values()) {
              if (c.whiteUserId === freshProfile.userId && c.status === 'waiting') waitingTables += 1;
            }
            if (waitingTables >= MAX_WAITING_ROOMS_PER_USER) {
              sendToSocket(ws, { type: 'chess:error', error: 'Close an open waiting table first.' });
              return;
            }
            const timeSec = [0, 300, 600].includes(Number(msg.timeControlSec))
              ? Number(msg.timeControlSec)
              : 300;
            const code = generateRoomCode(chessRooms);
            const room = {
              code,
              chess: new Chess(),
              whiteUserId: freshProfile.userId,
              whiteName: freshProfile.displayName,
              whiteChar: freshProfile.characterId,
              blackUserId: null,
              blackName: null,
              blackChar: null,
              timeControlSec: timeSec,
              whiteMs: timeSec > 0 ? timeSec * 1000 : 0,
              blackMs: timeSec > 0 ? timeSec * 1000 : 0,
              lastTurnAt: now,
              lastMove: null,
              moves: [],
              winner: null,
              status: 'waiting',
              isPublic: msg.isPublic !== false,
              reactions: [],
              updatedAt: now,
            };
            chessRooms.set(code, room);
            ws.currentChessCode = code;
            sendToSocket(ws, { type: 'chess:state', room: serializeChessRoom(room) });
            broadcastAll({ type: 'chess:list', rooms: serializeChessList() });
            break;
          }

          case 'chess:join': {
            const code = String(msg.code || '').trim().toUpperCase();
            const room = chessRooms.get(code);
            if (!room) {
              sendToSocket(ws, { type: 'chess:error', error: `Chess table ${code} not found.` });
              return;
            }
            if (
              room.whiteUserId !== freshProfile.userId &&
              room.blackUserId !== null &&
              room.blackUserId !== freshProfile.userId
            ) {
              sendToSocket(ws, { type: 'chess:error', error: 'This chess table already has 2 players.' });
              return;
            }
            if (room.blackUserId === null && room.whiteUserId !== freshProfile.userId) {
              room.blackUserId = freshProfile.userId;
              room.blackName = freshProfile.displayName;
              room.blackChar = freshProfile.characterId;
              room.status = 'playing';
              room.lastTurnAt = now;
            }
            room.updatedAt = now;
            ws.currentChessCode = code;
            broadcastUsers([room.whiteUserId, room.blackUserId], {
              type: 'chess:state',
              room: serializeChessRoom(room),
            });
            broadcastAll({ type: 'chess:list', rooms: serializeChessList() });
            break;
          }

          case 'chess:move': {
            const code = String(msg.code || ws.currentChessCode || '').trim().toUpperCase();
            const room = chessRooms.get(code);
            if (!room || room.status !== 'playing') return;
            const turn = room.chess.turn();
            if (
              (turn === 'w' && room.whiteUserId !== freshProfile.userId) ||
              (turn === 'b' && room.blackUserId !== freshProfile.userId)
            ) {
              sendToSocket(ws, { type: 'chess:error', error: 'Wait for your turn!' });
              return;
            }
            if (room.timeControlSec > 0) {
              const elapsed = Math.max(0, now - room.lastTurnAt);
              if (turn === 'w') room.whiteMs = Math.max(0, room.whiteMs - elapsed);
              else room.blackMs = Math.max(0, room.blackMs - elapsed);
              if (room.whiteMs <= 0 || room.blackMs <= 0) {
                room.status = 'finished';
                room.winner = room.whiteMs <= 0 ? 'b' : 'w';
                broadcastUsers([room.whiteUserId, room.blackUserId], {
                  type: 'chess:state',
                  room: serializeChessRoom(room),
                });
                return;
              }
            }
            const promo = ['q', 'r', 'b', 'n'].includes(String(msg.promotion || 'q'))
              ? String(msg.promotion || 'q')
              : 'q';
            try {
              const mv = room.chess.move({
                from: String(msg.from || ''),
                to: String(msg.to || ''),
                promotion: promo,
              });
              room.moves.push(mv.san);
              room.lastMove = { from: mv.from, to: mv.to };
              room.lastTurnAt = now;
              room.updatedAt = now;
              if (room.timeControlSec > 0 && msg.equationBonusSec) {
                if (mv.color === 'w') room.whiteMs += 15_000;
                else room.blackMs += 15_000;
              }
              if (room.chess.isCheckmate()) {
                room.status = 'finished';
                room.winner = mv.color;
              } else if (room.chess.isDraw()) {
                room.status = 'finished';
                room.winner = 'draw';
              }
              broadcastUsers([room.whiteUserId, room.blackUserId], {
                type: 'chess:state',
                room: serializeChessRoom(room),
              });
            } catch {
              sendToSocket(ws, { type: 'chess:error', error: 'Illegal chess move.' });
            }
            break;
          }

          case 'chess:resign': {
            const code = String(msg.code || ws.currentChessCode || '').trim().toUpperCase();
            const room = chessRooms.get(code);
            if (!room || room.status === 'finished') return;
            if (
              freshProfile.userId !== room.whiteUserId &&
              freshProfile.userId !== room.blackUserId
            ) {
              return;
            }
            room.status = 'finished';
            room.winner = freshProfile.userId === room.whiteUserId ? 'b' : 'w';
            broadcastUsers([room.whiteUserId, room.blackUserId], {
              type: 'chess:state',
              room: serializeChessRoom(room),
            });
            break;
          }

          case 'chess:react': {
            const code = String(msg.code || ws.currentChessCode || '').trim().toUpperCase();
            const room = chessRooms.get(code);
            const reaction = String(msg.reaction || '');
            if (!room || !ALLOWED_REACTIONS.has(reaction)) return;
            if (
              freshProfile.userId !== room.whiteUserId &&
              freshProfile.userId !== room.blackUserId
            ) {
              return;
            }
            room.reactions.push({
              id: `${now}_${freshProfile.userId}`,
              displayName: freshProfile.displayName,
              reaction,
            });
            broadcastUsers([room.whiteUserId, room.blackUserId], {
              type: 'chess:state',
              room: serializeChessRoom(room),
            });
            break;
          }

          case 'chess:leave': {
            const code = String(msg.code || ws.currentChessCode || '').trim().toUpperCase();
            ws.currentChessCode = null;
            if (code && chessRooms.has(code)) {
              const r = chessRooms.get(code);
              if (r.status === 'waiting' && r.whiteUserId === freshProfile.userId) {
                chessRooms.delete(code);
              }
              broadcastAll({ type: 'chess:list', rooms: serializeChessList() });
            }
            break;
          }

          // ------------------------------------------------------------------
          // Online Milo Quest 1v1 Wizard Duels
          // ------------------------------------------------------------------
          case 'duel:list': {
            sendToSocket(ws, { type: 'duel:list', rooms: serializeDuelList() });
            break;
          }

          case 'duel:create': {
            if (duelRooms.size >= MAX_ROOMS_PER_TYPE) {
              sendToSocket(ws, { type: 'duel:error', error: 'Duel arena limit reached.' });
              return;
            }
            let waitingDuels = 0;
            for (const d of duelRooms.values()) {
              if (d.players[0]?.userId === freshProfile.userId && d.status === 'waiting') {
                waitingDuels += 1;
              }
            }
            if (waitingDuels >= MAX_WAITING_ROOMS_PER_USER) {
              sendToSocket(ws, { type: 'duel:error', error: 'Close an open duel lobby first.' });
              return;
            }
            const rawDuelTopic = String(msg.topicLabel || 'Wizard Duel').slice(0, 60);
            const duelTopicCheck = moderateChatMessage(rawDuelTopic);
            const code = generateRoomCode(duelRooms);
            const room = {
              code,
              topicLabel: duelTopicCheck.ok ? duelTopicCheck.cleanText : 'Wizard Duel',
              isPublic: msg.isPublic !== false,
              status: 'waiting',
              turnUserId: freshProfile.userId,
              winnerUserId: null,
              updatedAt: now,
              players: [
                {
                  userId: freshProfile.userId,
                  displayName: freshProfile.displayName,
                  characterId: freshProfile.characterId,
                  hp: 150,
                  maxHp: 150,
                  shield: 0,
                },
              ],
              log: [`${freshProfile.displayName} opened a 1v1 Wizard Duel!`],
            };
            duelRooms.set(code, room);
            ws.currentDuelCode = code;
            sendToSocket(ws, { type: 'duel:state', room: serializeDuelRoom(room) });
            broadcastAll({ type: 'duel:list', rooms: serializeDuelList() });
            break;
          }

          case 'duel:join': {
            const code = String(msg.code || '').trim().toUpperCase();
            const room = duelRooms.get(code);
            if (!room) {
              sendToSocket(ws, { type: 'duel:error', error: `Duel ${code} not found.` });
              return;
            }
            if (!room.players.some((p) => p.userId === freshProfile.userId)) {
              if (room.players.length >= 2) {
                sendToSocket(ws, { type: 'duel:error', error: 'Duel already has 2 wizards.' });
                return;
              }
              room.players.push({
                userId: freshProfile.userId,
                displayName: freshProfile.displayName,
                characterId: freshProfile.characterId,
                hp: 150,
                maxHp: 150,
                shield: 0,
              });
              room.status = 'playing';
              room.log.push(`${freshProfile.displayName} joined the arena!`);
            }
            room.updatedAt = now;
            ws.currentDuelCode = code;
            broadcastUsers(
              room.players.map((p) => p.userId),
              { type: 'duel:state', room: serializeDuelRoom(room) }
            );
            broadcastAll({ type: 'duel:list', rooms: serializeDuelList() });
            break;
          }

          case 'duel:cast': {
            const code = String(msg.code || ws.currentDuelCode || '').trim().toUpperCase();
            const room = duelRooms.get(code);
            if (!room || room.status !== 'playing') return;
            if (room.turnUserId !== freshProfile.userId) return;
            const caster = room.players.find((p) => p.userId === freshProfile.userId);
            const target = room.players.find((p) => p.userId !== freshProfile.userId);
            if (!caster || !target) return;

            const dmg = Math.min(55, Math.max(0, Math.round(Number(msg.damage) || 0)));
            const heal = Math.min(40, Math.max(0, Math.round(Number(msg.heal) || 0)));
            const shield = Math.min(30, Math.max(0, Math.round(Number(msg.shield) || 0)));
            const spellName = String(msg.spellName || 'Arcane Blast').slice(0, 32);

            if (heal > 0) caster.hp = Math.min(caster.maxHp, caster.hp + heal);
            if (shield > 0) caster.shield = Math.min(40, caster.shield + shield);
            if (dmg > 0) {
              const absorbed = Math.min(target.shield, dmg);
              target.shield -= absorbed;
              const rem = dmg - absorbed;
              target.hp = Math.max(0, target.hp - rem);
            }
            room.log.push(
              `${caster.displayName} cast ${spellName}${dmg > 0 ? ` (-${dmg} HP)` : ''}${
                heal > 0 ? ` (+${heal} HP)` : ''
              }!`
            );
            room.updatedAt = now;
            if (target.hp <= 0) {
              room.status = 'finished';
              room.winnerUserId = caster.userId;
            } else {
              room.turnUserId = target.userId;
            }
            broadcastUsers(
              room.players.map((p) => p.userId),
              { type: 'duel:state', room: serializeDuelRoom(room) }
            );
            break;
          }

          case 'duel:leave': {
            const code = String(msg.code || ws.currentDuelCode || '').trim().toUpperCase();
            ws.currentDuelCode = null;
            if (code && duelRooms.has(code)) {
              const r = duelRooms.get(code);
              if (r.status === 'waiting' && r.players[0]?.userId === freshProfile.userId) {
                duelRooms.delete(code);
              }
              broadcastAll({ type: 'duel:list', rooms: serializeDuelList() });
            }
            break;
          }

          // ------------------------------------------------------------------
          // Deep Reef Online Puffer Party Rooms
          // ------------------------------------------------------------------
          case 'puffer:list': {
            sendToSocket(ws, { type: 'puffer:list', rooms: serializePufferList() });
            break;
          }

          case 'puffer:create': {
            if (pufferRooms.size >= MAX_ROOMS_PER_TYPE) {
              sendToSocket(ws, { type: 'puffer:error', error: 'Puffer Party room limit reached.' });
              return;
            }
            let waitingPuffers = 0;
            for (const p of pufferRooms.values()) {
              if (p.hostUserId === freshProfile.userId && p.status === 'waiting') waitingPuffers += 1;
            }
            if (waitingPuffers >= MAX_WAITING_ROOMS_PER_USER) {
              sendToSocket(ws, { type: 'puffer:error', error: 'Close an open party first.' });
              return;
            }
            const code = generateRoomCode(pufferRooms);
            const room = {
              code,
              hostUserId: freshProfile.userId,
              isPublic: msg.isPublic !== false,
              status: 'waiting',
              roundIndex: 0,
              passCount: 0,
              activeUserId: freshProfile.userId,
              fuseEndsAt: now + 18_000,
              usedAnswers: [],
              winnerUserId: null,
              lastEvent: `${freshProfile.displayName} opened a Reef Puffer Party!`,
              updatedAt: now,
              players: [
                {
                  userId: freshProfile.userId,
                  displayName: freshProfile.displayName,
                  fishId: freshProfile.fishId,
                  lives: 3,
                  rarityMeter: 0,
                },
              ],
            };
            pufferRooms.set(code, room);
            ws.currentPufferCode = code;
            sendToSocket(ws, { type: 'puffer:state', room: serializePufferRoom(room) });
            broadcastAll({ type: 'puffer:list', rooms: serializePufferList() });
            break;
          }

          case 'puffer:join': {
            const code = String(msg.code || '').trim().toUpperCase();
            const room = pufferRooms.get(code);
            if (!room) {
              sendToSocket(ws, { type: 'puffer:error', error: `Party ${code} not found.` });
              return;
            }
            if (!room.players.some((p) => p.userId === freshProfile.userId)) {
              if (room.players.length >= 8) {
                sendToSocket(ws, { type: 'puffer:error', error: 'Reef party is full (max 8).' });
                return;
              }
              room.players.push({
                userId: freshProfile.userId,
                displayName: freshProfile.displayName,
                fishId: freshProfile.fishId,
                lives: 3,
                rarityMeter: 0,
              });
              room.lastEvent = `${freshProfile.displayName} swam into the reef!`;
            }
            room.updatedAt = now;
            ws.currentPufferCode = code;
            broadcastUsers(
              room.players.map((p) => p.userId),
              { type: 'puffer:state', room: serializePufferRoom(room) }
            );
            broadcastAll({ type: 'puffer:list', rooms: serializePufferList() });
            break;
          }

          case 'puffer:start': {
            const code = String(msg.code || ws.currentPufferCode || '').trim().toUpperCase();
            const room = pufferRooms.get(code);
            if (!room || room.hostUserId !== freshProfile.userId) return;
            room.players = room.players.filter((p) => p.userId > 0);
            if (msg.withBots) {
              for (const b of PUFFER_AI_BOTS) {
                if (room.players.length >= 4) break;
                room.players.push({
                  userId: b.userId,
                  displayName: b.displayName,
                  fishId: b.fishId,
                  lives: 3,
                  rarityMeter: 0,
                });
              }
            }
            room.status = 'playing';
            room.roundIndex = 0;
            room.passCount = 0;
            room.usedAnswers = [];
            room.winnerUserId = null;
            room.players.forEach((p) => {
              p.lives = 3;
              p.rarityMeter = 0;
            });
            room.activeUserId = room.players[0]?.userId || freshProfile.userId;
            room.fuseEndsAt = now + 16_000;
            room.botTurnSince = now;
            room.lastEvent = msg.withBots
              ? 'Online + Reef Bots Puffer Party started!'
              : 'Puffer Party started! Pass the puffer before it pops!';
            room.updatedAt = now;
            broadcastUsers(
              room.players.filter((p) => p.userId > 0).map((p) => p.userId),
              { type: 'puffer:state', room: serializePufferRoom(room) }
            );
            broadcastAll({ type: 'puffer:list', rooms: serializePufferList() });
            break;
          }

          case 'puffer:pass': {
            const code = String(msg.code || ws.currentPufferCode || '').trim().toUpperCase();
            const room = pufferRooms.get(code);
            if (!room || room.status !== 'playing' || room.activeUserId !== freshProfile.userId) return;
            const player = room.players.find((p) => p.userId === freshProfile.userId);
            if (!player) return;

            const ans = String(msg.answerText || '').trim().slice(0, 48);
            if (ans && !msg.isMathPass) {
              const ansMod = moderateChatMessage(ans);
              if (!ansMod.ok) {
                sendToSocket(ws, { type: 'puffer:error', error: ansMod.reason });
                return;
              }
            }
            const meterGain = Math.min(60, Math.max(15, Number(msg.meterGain) || 25));
            if (ans && !msg.isMathPass) {
              room.usedAnswers.push(ans.toLowerCase());
            }
            player.rarityMeter += meterGain;
            if (player.rarityMeter >= 100 && player.lives < 4) {
              player.rarityMeter -= 100;
              player.lives += 1;
            }
            room.passCount += 1;
            if (room.passCount % room.players.length === 0) {
              room.roundIndex += 1;
              room.usedAnswers = [];
            }

            const alive = room.players.filter((p) => p.lives > 0);
            const currIdx = alive.findIndex((p) => p.userId === freshProfile.userId);
            const nextPlayer = alive[(currIdx + 1) % alive.length] || alive[0];
            room.activeUserId = nextPlayer.userId;
            room.botTurnSince = now;
            const fuseDuration = Math.max(8000, 16000 - room.passCount * 350);
            room.fuseEndsAt = now + fuseDuration;
            room.lastEvent = `${freshProfile.displayName} passed "${ans || 'Math Defuse'}" -> ${nextPlayer.displayName}!`;
            room.updatedAt = now;
            broadcastUsers(
              room.players.map((p) => p.userId),
              { type: 'puffer:state', room: serializePufferRoom(room) }
            );
            break;
          }

          case 'puffer:pop': {
            const code = String(msg.code || ws.currentPufferCode || '').trim().toUpperCase();
            const room = pufferRooms.get(code);
            if (!room || room.status !== 'playing') return;
            if (!room.players.some((p) => p.userId === freshProfile.userId)) return;
            if (now < room.fuseEndsAt - 800) return;
            const holder = room.players.find((p) => p.userId === room.activeUserId);
            if (!holder) return;
            holder.lives = Math.max(0, holder.lives - 1);
            const alive = room.players.filter((p) => p.lives > 0);
            if (alive.length <= 1 && room.players.length > 1) {
              room.status = 'finished';
              room.winnerUserId = alive[0]?.userId || null;
              room.lastEvent = `💥 POP! ${alive[0]?.displayName || 'Diver'} wins Puffer Party!`;
            } else if (alive.length === 0) {
              room.status = 'finished';
              room.lastEvent = '💥 Puffer popped! Dive complete!';
            } else {
              const nextPlayer = alive[Math.floor(Math.random() * alive.length)];
              room.activeUserId = nextPlayer.userId;
              room.fuseEndsAt = now + 15_000;
              room.roundIndex += 1;
              room.usedAnswers = [];
              room.lastEvent = `💥 POP on ${holder.displayName}! New prompt -> ${nextPlayer.displayName}!`;
            }
            room.updatedAt = now;
            broadcastUsers(
              room.players.map((p) => p.userId),
              { type: 'puffer:state', room: serializePufferRoom(room) }
            );
            break;
          }

          case 'puffer:leave': {
            const code = String(msg.code || ws.currentPufferCode || '').trim().toUpperCase();
            ws.currentPufferCode = null;
            if (code && pufferRooms.has(code)) {
              const r = pufferRooms.get(code);
              if (r.status === 'waiting' && r.hostUserId === freshProfile.userId) {
                pufferRooms.delete(code);
              }
              broadcastAll({ type: 'puffer:list', rooms: serializePufferList() });
            }
            break;
          }

          // ------------------------------------------------------------------
          // Online Math Othello Tables
          // ------------------------------------------------------------------
          case 'othello:list': {
            sendToSocket(ws, { type: 'othello:list', rooms: serializeOthelloList() });
            break;
          }

          case 'othello:create': {
            if (othelloRooms.size >= MAX_ROOMS_PER_TYPE) {
              sendToSocket(ws, { type: 'othello:error', error: 'Othello room limit reached.' });
              return;
            }
            const code = generateRoomCode(othelloRooms);
            const room = {
              code,
              blackUserId: freshProfile.userId,
              blackName: freshProfile.displayName,
              whiteUserId: null,
              whiteName: null,
              board: createOthelloInitialBoard(),
              turn: 1,
              moveCount: 0,
              lastMove: null,
              status: 'waiting',
              winner: null,
              isPublic: msg.isPublic !== false,
              lastEvent: `${freshProfile.displayName} opened an Othello table!`,
              updatedAt: now,
            };
            othelloRooms.set(code, room);
            ws.currentOthelloCode = code;
            sendToSocket(ws, { type: 'othello:state', room: serializeOthelloRoom(room) });
            broadcastAll({ type: 'othello:list', rooms: serializeOthelloList() });
            break;
          }

          case 'othello:join': {
            const code = String(msg.code || '').trim().toUpperCase();
            const room = othelloRooms.get(code);
            if (!room) {
              sendToSocket(ws, { type: 'othello:error', error: `Othello table ${code} not found.` });
              return;
            }
            if (
              room.blackUserId !== freshProfile.userId &&
              room.whiteUserId !== null &&
              room.whiteUserId !== freshProfile.userId
            ) {
              sendToSocket(ws, { type: 'othello:error', error: 'Othello table already has 2 players.' });
              return;
            }
            if (room.whiteUserId === null && room.blackUserId !== freshProfile.userId) {
              room.whiteUserId = freshProfile.userId;
              room.whiteName = freshProfile.displayName;
              room.status = 'playing';
              room.lastEvent = `${freshProfile.displayName} joined! Black moves first.`;
            }
            room.updatedAt = now;
            ws.currentOthelloCode = code;
            broadcastUsers([room.blackUserId, room.whiteUserId], {
              type: 'othello:state',
              room: serializeOthelloRoom(room),
            });
            broadcastAll({ type: 'othello:list', rooms: serializeOthelloList() });
            break;
          }

          case 'othello:move': {
            const code = String(msg.code || ws.currentOthelloCode || '').trim().toUpperCase();
            const room = othelloRooms.get(code);
            if (!room || room.status !== 'playing') return;
            const myColor =
              room.blackUserId === freshProfile.userId
                ? 1
                : room.whiteUserId === freshProfile.userId
                  ? 2
                  : 0;
            if (!myColor || room.turn !== myColor) {
              sendToSocket(ws, { type: 'othello:error', error: 'Wait for your turn!' });
              return;
            }
            const idx = Number(msg.cellIndex);
            const flips = getOthelloFlips(room.board, idx, myColor);
            if (flips.length === 0) {
              sendToSocket(ws, { type: 'othello:error', error: 'Illegal Othello move.' });
              return;
            }
            room.board[idx] = myColor;
            for (const f of flips) room.board[f] = myColor;
            room.moveCount += 1;
            room.lastMove = idx;

            const opp = myColor === 1 ? 2 : 1;
            if (hasAnyOthelloMove(room.board, opp)) {
              room.turn = opp;
              room.lastEvent = `${freshProfile.displayName} flipped ${flips.length} disc${flips.length === 1 ? '' : 's'}!`;
            } else if (hasAnyOthelloMove(room.board, myColor)) {
              room.turn = myColor;
              room.lastEvent = `Opponent has no legal moves—${freshProfile.displayName} goes again!`;
            } else {
              room.status = 'finished';
              let blackCnt = 0;
              let whiteCnt = 0;
              for (const cell of room.board) {
                if (cell === 1) blackCnt += 1;
                else if (cell === 2) whiteCnt += 1;
              }
              room.winner = blackCnt > whiteCnt ? 1 : whiteCnt > blackCnt ? 2 : 'draw';
              room.lastEvent = `Game Over! Black ${blackCnt} – White ${whiteCnt}`;
            }
            room.updatedAt = now;
            broadcastUsers([room.blackUserId, room.whiteUserId], {
              type: 'othello:state',
              room: serializeOthelloRoom(room),
            });
            broadcastAll({ type: 'othello:list', rooms: serializeOthelloList() });
            break;
          }

          case 'othello:leave': {
            ws.currentOthelloCode = null;
            break;
          }

          // ------------------------------------------------------------------
          // Real-Time Shared Arenas (Agar.io, Slither.io, Bot Game Live Rivals)
          // ------------------------------------------------------------------
          case 'arena:join': {
            const gameId = String(msg.gameId || '').trim().toLowerCase();
            if (!GAME_SLUG_REGEX.test(gameId)) return;
            if (ws.currentArenaGameId && ws.currentArenaGameId !== gameId) {
              removePlayerFromArena(freshProfile.userId, ws.currentArenaGameId);
            }
            let arena = liveArenas.get(gameId);
            if (!arena) {
              if (liveArenas.size >= MAX_ROOMS_PER_TYPE) return;
              arena = new Map();
              liveArenas.set(gameId, arena);
            }
            if (!arena.has(freshProfile.userId) && arena.size >= 24) {
              sendToSocket(ws, { type: 'arena:error', gameId, error: 'Live arena is full (max 24).' });
              return;
            }
            const nick = sanitizeArenaNick(msg.nick, freshProfile.displayName);
            const hue = Math.round(clampFinite(msg.hue, 0, 360, 195));
            const includeBots = msg.includeBots !== false;
            arena.set(freshProfile.userId, {
              userId: freshProfile.userId,
              displayName: freshProfile.displayName,
              nick,
              hue,
              score: 0,
              includeBots,
              state: sanitizeArenaState(msg.state),
              updatedAt: now,
            });
            ws.currentArenaGameId = gameId;
            const players = serializeLiveArenaPlayers(gameId);
            sendToSocket(ws, {
              type: 'arena:joined',
              gameId,
              selfUserId: freshProfile.userId,
              players,
            });
            broadcastUsers(Array.from(arena.keys()), {
              type: 'arena:snapshot',
              gameId,
              players,
            });
            break;
          }

          case 'arena:state': {
            const gameId = String(msg.gameId || ws.currentArenaGameId || '').trim().toLowerCase();
            if (!GAME_SLUG_REGEX.test(gameId)) return;
            const arena = liveArenas.get(gameId);
            if (!arena) return;
            const existing = arena.get(freshProfile.userId);
            if (!existing) return;
            existing.state = sanitizeArenaState(msg.state);
            if (msg.score !== undefined) {
              existing.score = Math.round(clampFinite(msg.score, 0, 1_000_000, existing.score));
            }
            if (typeof msg.includeBots === 'boolean') {
              existing.includeBots = msg.includeBots;
            }
            existing.updatedAt = now;
            break;
          }

          case 'arena:event': {
            const gameId = String(msg.gameId || ws.currentArenaGameId || '').trim().toLowerCase();
            if (!GAME_SLUG_REGEX.test(gameId)) return;
            const arena = liveArenas.get(gameId);
            if (!arena || !arena.has(freshProfile.userId)) return;
            const targetUserId = Number(msg.targetUserId);
            if (!Number.isInteger(targetUserId) || targetUserId === freshProfile.userId) return;
            if (!arena.has(targetUserId)) return;
            const kind = String(msg.kind || '').trim().slice(0, 32);
            if (!kind) return;
            broadcastUsers([targetUserId], {
              type: 'arena:event',
              gameId,
              fromUserId: freshProfile.userId,
              fromName: arena.get(freshProfile.userId)?.nick || freshProfile.displayName,
              kind,
              cellIndex: Math.round(clampFinite(msg.cellIndex, 0, 16, 0)),
              massGained: Math.round(clampFinite(msg.massGained, 0, 50000, 0)),
              label: String(msg.label || '').trim().slice(0, 40),
            });
            break;
          }

          case 'arena:leave': {
            const gameId = String(msg.gameId || ws.currentArenaGameId || '').trim().toLowerCase();
            if (gameId) {
              removePlayerFromArena(freshProfile.userId, gameId);
            }
            ws.currentArenaGameId = null;
            break;
          }

          // ------------------------------------------------------------------
          // Ephemeral Moderated Friendly Chat (Broadcast Only — Zero Storage)
          // ------------------------------------------------------------------
          case 'chat:send': {
            if (ws.lastChatAt && now - ws.lastChatAt < 1100) {
              sendToSocket(ws, {
                type: 'chat:blocked',
                reason: 'Slow down a moment before sending another message.',
              });
              return;
            }
            ws.lastChatAt = now;
            const mod = moderateChatMessage(msg.text);
            if (!mod.ok) {
              sendToSocket(ws, { type: 'chat:blocked', reason: mod.reason });
              return;
            }

            const relayed = relayChatMessage({
              senderProfile: freshProfile,
              channel: msg.channel,
              friendUserId: msg.friendUserId,
              groupId: msg.groupId,
              cleanText: mod.cleanText,
            });
            if (!relayed.ok) {
              sendToSocket(ws, { type: 'chat:blocked', reason: relayed.error });
            }
            break;
          }

          default:
            break;
        }
      });

      ws.on('close', () => {
        clearTimeout(authTimer);
        if (!ws.authenticated || !ws.userProfile) return;
        const uid = ws.userProfile.userId;
        const userSet = socketsByUser.get(uid);
        if (userSet) {
          userSet.delete(ws);
          if (userSet.size === 0) {
            socketsByUser.delete(uid);
          }
        }
        if (ws.currentArenaGameId) {
          removePlayerFromArena(uid, ws.currentArenaGameId);
          ws.currentArenaGameId = null;
        }
        if (ws.currentRoomCode && rooms.has(ws.currentRoomCode)) {
          const room = rooms.get(ws.currentRoomCode);
          room.players.delete(uid);
          if (room.players.size === 0) {
            rooms.delete(ws.currentRoomCode);
          } else {
            if (room.hostUserId === uid) {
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
    clearInterval(arenaTimer);
    clearInterval(pufferBotTimer);
  }

  return {
    attach,
    close,
    getOnlineUserIds,
    getOverview,
    relayChatMessage,
    getVolatileChatMessages,
    getFriendsFeedMessages,
    purgeChannelMessages,
    pruneVolatileChats,
  };
}
