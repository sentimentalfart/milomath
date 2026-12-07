import http from 'node:http';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { openDatabase } from './db.js';
import { getJwtSecret, hashPassword, signAuthToken, verifyAuthToken, verifyPassword } from './auth.js';
import { DEFAULT_EQUIPPED, SHOP_ITEMS, SHOP_ITEM_MAP } from './shopCatalog.js';
import { createRealtimeHub } from './realtime.js';
import { moderateChatMessage } from './moderation.js';

const RegisterSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3)
    .max(24)
    .regex(/^[a-zA-Z0-9_.-]+$/, 'Username may contain letters, numbers, _, ., - only'),
  password: z.string().min(6).max(128),
  displayName: z.string().trim().min(1).max(32),
  gradeLevel: z.string().trim().min(1).max(32),
  schoolId: z.string().trim().min(1).max(32),
  activeCourseId: z.string().trim().min(1).max(40),
  dailyGoalMinutes: z.number().int().min(5).max(60).default(10),
  initialProgress: z.record(z.unknown()).optional(),
});

const LoginSchema = z.object({
  username: z.string().trim().min(1).max(24),
  password: z.string().min(1).max(128),
});

const ProgressPutSchema = z.object({
  progress: z.record(z.unknown()),
  profile: z
    .object({
      displayName: z.string().trim().min(1).max(32).optional(),
      gradeLevel: z.string().trim().min(1).max(32).optional(),
      schoolId: z.string().trim().min(1).max(32).optional(),
      activeCourseId: z.string().trim().min(1).max(40).optional(),
      dailyGoalMinutes: z.number().int().min(5).max(60).optional(),
    })
    .optional(),
});

const FriendRequestSchema = z.object({
  username: z.string().trim().min(1).max(24),
});

const FriendRespondSchema = z.object({
  requestId: z.number().int().positive(),
  action: z.enum(['accept', 'decline']),
});

const ShopPurchaseSchema = z.object({
  itemId: z.string().trim().min(1).max(40),
});

const ShopEquipSchema = z.object({
  category: z.enum(['theme', 'character', 'fish']),
  itemId: z.string().trim().min(1).max(40),
});

const GAME_ID_ENUM = z.enum([
  'deep_reef_daily',
  'puffer_party',
  'milo_quest',
  'math_chess',
  'tower_defense',
  'grand_prix',
  'boss_raid',
  'gold_rush',
  'multiplayer_arena',
]);

const ArcadeScoreSchema = z.object({
  gameId: GAME_ID_ENUM,
  score: z.number().int().min(0).max(1_000_000),
  revivesCompleted: z.number().int().min(0).max(50).default(0),
  earnedXp: z.number().int().min(0).max(250).default(0),
  earnedGems: z.number().int().min(0).max(60).default(0),
});

const SpendGemsSchema = z.object({
  amount: z.number().int().min(5).max(200),
  reason: z.string().trim().min(1).max(60),
});

function withDefaultShopFields(prog) {
  const base = prog && typeof prog === 'object' ? prog : {};
  const owned = Array.isArray(base.ownedItems) ? base.ownedItems : [];
  const mergedOwned = Array.from(
    new Set([
      DEFAULT_EQUIPPED.themeId,
      DEFAULT_EQUIPPED.characterId,
      DEFAULT_EQUIPPED.fishId,
      ...owned.map(String),
    ])
  );
  const claimed = Array.isArray(base.claimedChestIds)
    ? Array.from(new Set(base.claimedChestIds.map(String)))
    : [];
  return {
    ...base,
    gems: base.gems !== undefined ? Math.max(0, Number(base.gems) || 0) : 100,
    streakFreezes: Math.min(2, Math.max(0, base.streakFreezes ?? 1)),
    ownedItems: mergedOwned,
    claimedChestIds: claimed,
    equippedThemeId: base.equippedThemeId || DEFAULT_EQUIPPED.themeId,
    equippedCharacterId: base.equippedCharacterId || DEFAULT_EQUIPPED.characterId,
    equippedFishId: base.equippedFishId || DEFAULT_EQUIPPED.fishId,
  };
}

function serializeUser(row) {
  return {
    id: row.id,
    username: row.username,
    displayName: row.display_name,
    gradeLevel: row.grade_level,
    schoolId: row.school_id,
    activeCourseId: row.active_course_id,
    dailyGoalMinutes: row.daily_goal_minutes,
  };
}

function progressRichness(p) {
  if (!p || typeof p !== 'object') return 0;
  const rev = Number(p.saveRevision) || 0;
  const xp = Number(p.totalXp) || 0;
  const streak = Number(p.currentStreak) || 0;
  const starsObj = p.completedLessonStars && typeof p.completedLessonStars === 'object' ? p.completedLessonStars : {};
  const stars = Object.values(starsObj).reduce((acc, v) => acc + (Number(v) || 0), 0);
  const tested = Array.isArray(p.testedOutUnits) ? p.testedOutUnits.length : 0;
  return rev * 1000 + stars * 50 + tested * 100 + xp + streak * 25;
}

function mergeProgressNonDestructive(existing, incoming) {
  if (!existing || typeof existing !== 'object') return incoming;
  if (!incoming || typeof incoming !== 'object') return existing;

  const existingStars =
    existing.completedLessonStars && typeof existing.completedLessonStars === 'object'
      ? existing.completedLessonStars
      : {};
  const incomingStars =
    incoming.completedLessonStars && typeof incoming.completedLessonStars === 'object'
      ? incoming.completedLessonStars
      : {};
  const mergedStars = { ...existingStars };
  for (const [k, v] of Object.entries(incomingStars)) {
    mergedStars[k] = Math.max(Number(mergedStars[k]) || 0, Number(v) || 0);
  }

  const existingTested = Array.isArray(existing.testedOutUnits) ? existing.testedOutUnits : [];
  const incomingTested = Array.isArray(incoming.testedOutUnits) ? incoming.testedOutUnits : [];
  const mergedTested = Array.from(new Set([...existingTested, ...incomingTested]));

  const existingOwned = Array.isArray(existing.ownedItems) ? existing.ownedItems : [];
  const incomingOwned = Array.isArray(incoming.ownedItems) ? incoming.ownedItems : [];
  const mergedOwned = Array.from(
    new Set([
      DEFAULT_EQUIPPED.themeId,
      DEFAULT_EQUIPPED.characterId,
      DEFAULT_EQUIPPED.fishId,
      ...existingOwned,
      ...incomingOwned,
    ])
  );

  const existingChests = Array.isArray(existing.claimedChestIds) ? existing.claimedChestIds : [];
  const incomingChests = Array.isArray(incoming.claimedChestIds) ? incoming.claimedChestIds : [];
  const mergedChests = Array.from(new Set([...existingChests, ...incomingChests]));

  const primary = progressRichness(incoming) >= progressRichness(existing) ? incoming : existing;
  return withDefaultShopFields({
    ...primary,
    totalXp: Math.max(Number(existing.totalXp) || 0, Number(incoming.totalXp) || 0),
    weeklyXp: Math.max(Number(existing.weeklyXp) || 0, Number(incoming.weeklyXp) || 0),
    currentStreak: Math.max(Number(existing.currentStreak) || 0, Number(incoming.currentStreak) || 0),
    longestStreak: Math.max(
      Number(existing.longestStreak) || 0,
      Number(incoming.longestStreak) || 0
    ),
    completedLessonStars: mergedStars,
    testedOutUnits: mergedTested,
    ownedItems: mergedOwned,
    claimedChestIds: mergedChests,
    saveRevision: Math.max(Number(existing.saveRevision) || 0, Number(incoming.saveRevision) || 0),
  });
}

export function createApp({ dbPath } = {}) {
  // Enforce JWT_SECRET validity on startup
  getJwtSecret();

  const db = openDatabase(dbPath);
  const app = express();
  app.set('trust proxy', 1);

  const allowedOrigins = (process.env.ALLOWED_ORIGINS || 'https://sentimentalfart.github.io,http://localhost:5173')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const realtimeHub = createRealtimeHub({ db, allowedOrigins });

  app.use(helmet());
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) return callback(null, true);
        if (allowedOrigins.includes(origin)) return callback(null, true);
        return callback(new Error('CORS origin not allowed'));
      },
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );
  app.use(express.json({ limit: '64kb' }));

  const isTest = process.env.NODE_ENV === 'test';
  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: isTest ? 1000 : 20,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
  });
  const progressLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: isTest ? 1000 : 120,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
  });

  function requireAuth(req, res, next) {
    const header = req.headers.authorization || '';
    if (!header.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    try {
      req.auth = verifyAuthToken(header.slice(7).trim());
      return next();
    } catch {
      return res.status(401).json({ error: 'Invalid or expired session token' });
    }
  }

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/auth/register', authLimiter, (req, res) => {
    const parsed = RegisterSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid registration data' });
    }

    const {
      username,
      password,
      displayName,
      gradeLevel,
      schoolId,
      activeCourseId,
      dailyGoalMinutes,
      initialProgress,
    } = parsed.data;

    const existing = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
    if (existing) {
      return res.status(409).json({ error: 'Username is already taken' });
    }

    const now = Date.now();
    const pwHash = hashPassword(password);
    const seedProgress = withDefaultShopFields({
      ...(initialProgress || {}),
      activeCourseId,
      selectedSchoolId: schoolId,
      displayName,
      gradeLevelLabel: gradeLevel,
      dailyGoalMinutes,
    });

    const insertTx = db.transaction(() => {
      const info = db
        .prepare(
          `INSERT INTO users (username, password_hash, display_name, grade_level, school_id, active_course_id, daily_goal_minutes, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(username, pwHash, displayName, gradeLevel, schoolId, activeCourseId, dailyGoalMinutes, now);

      const userId = Number(info.lastInsertRowid);
      db.prepare(
        `INSERT INTO user_progress (user_id, progress_json, total_xp, weekly_xp, current_streak, save_revision, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      ).run(
        userId,
        JSON.stringify(seedProgress),
        Number(seedProgress.totalXp) || 0,
        Number(seedProgress.weeklyXp) || 0,
        Number(seedProgress.currentStreak) || 0,
        Number(seedProgress.saveRevision) || 1,
        now
      );

      return db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
    });

    const userRow = insertTx();
    const token = signAuthToken(userRow.id, userRow.username);
    return res.status(201).json({
      token,
      user: serializeUser(userRow),
      progress: seedProgress,
    });
  });

  app.post('/api/auth/login', authLimiter, (req, res) => {
    const parsed = LoginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid username or password format' });
    }

    const { username, password } = parsed.data;
    const userRow = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
    if (!userRow || !verifyPassword(password, userRow.password_hash)) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    const progRow = db
      .prepare('SELECT progress_json FROM user_progress WHERE user_id = ?')
      .get(userRow.id);
    const progress = withDefaultShopFields(progRow ? JSON.parse(progRow.progress_json) : {});
    const token = signAuthToken(userRow.id, userRow.username);

    return res.json({
      token,
      user: serializeUser(userRow),
      progress,
    });
  });

  app.get('/api/auth/me', requireAuth, (req, res) => {
    const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(req.auth.userId);
    if (!userRow) {
      return res.status(404).json({ error: 'Account not found' });
    }
    const progRow = db
      .prepare('SELECT progress_json FROM user_progress WHERE user_id = ?')
      .get(userRow.id);
    return res.json({
      user: serializeUser(userRow),
      progress: withDefaultShopFields(progRow ? JSON.parse(progRow.progress_json) : {}),
    });
  });

  app.put('/api/progress', requireAuth, progressLimiter, (req, res) => {
    const parsed = ProgressPutSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid progress payload' });
    }

    const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(req.auth.userId);
    if (!userRow) {
      return res.status(404).json({ error: 'Account not found' });
    }

    const existingRow = db
      .prepare('SELECT progress_json FROM user_progress WHERE user_id = ?')
      .get(userRow.id);
    const existingJson = existingRow ? JSON.parse(existingRow.progress_json) : null;
    const merged = mergeProgressNonDestructive(existingJson, parsed.data.progress);
    const now = Date.now();

    const p = parsed.data.profile;
    if (p) {
      db.prepare(
        `UPDATE users
         SET display_name = COALESCE(?, display_name),
             grade_level = COALESCE(?, grade_level),
             school_id = COALESCE(?, school_id),
             active_course_id = COALESCE(?, active_course_id),
             daily_goal_minutes = COALESCE(?, daily_goal_minutes)
         WHERE id = ?`
      ).run(
        p.displayName ?? null,
        p.gradeLevel ?? null,
        p.schoolId ?? null,
        p.activeCourseId ?? null,
        p.dailyGoalMinutes ?? null,
        userRow.id
      );
    }

    db.prepare(
      `INSERT INTO user_progress (user_id, progress_json, total_xp, weekly_xp, current_streak, save_revision, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET
         progress_json = excluded.progress_json,
         total_xp = excluded.total_xp,
         weekly_xp = excluded.weekly_xp,
         current_streak = excluded.current_streak,
         save_revision = excluded.save_revision,
         updated_at = excluded.updated_at`
    ).run(
      userRow.id,
      JSON.stringify(merged),
      Number(merged.totalXp) || 0,
      Number(merged.weeklyXp) || 0,
      Number(merged.currentStreak) || 0,
      Number(merged.saveRevision) || 1,
      now
    );

    const updatedUser = db.prepare('SELECT * FROM users WHERE id = ?').get(userRow.id);
    return res.json({
      user: serializeUser(updatedUser),
      progress: merged,
    });
  });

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

  function loadAndSaveProgress(userId, mutator) {
    const row = db.prepare('SELECT progress_json FROM user_progress WHERE user_id = ?').get(userId);
    const current = withDefaultShopFields(row ? JSON.parse(row.progress_json) : {});
    const updated = withDefaultShopFields(mutator(current));
    const nextRev = Math.max(Number(current.saveRevision) || 0, Number(updated.saveRevision) || 0) + 1;
    updated.saveRevision = nextRev;
    updated.lastSavedEpochMillis = Date.now();
    db.prepare(
      `INSERT INTO user_progress (user_id, progress_json, total_xp, weekly_xp, current_streak, save_revision, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET
         progress_json = excluded.progress_json,
         total_xp = excluded.total_xp,
         weekly_xp = excluded.weekly_xp,
         current_streak = excluded.current_streak,
         save_revision = excluded.save_revision,
         updated_at = excluded.updated_at`
    ).run(
      userId,
      JSON.stringify(updated),
      Number(updated.totalXp) || 0,
      Number(updated.weeklyXp) || 0,
      Number(updated.currentStreak) || 0,
      updated.saveRevision,
      Date.now()
    );
    return updated;
  }

  app.get('/api/leaderboard', requireAuth, (req, res) => {
    const scope = req.query.scope === 'friends' ? 'friends' : 'global';
    const onlineIds = realtimeHub.getOnlineUserIds();
    const friendIds = getAcceptedFriendIds(req.auth.userId);

    const rows = db
      .prepare(
        `SELECT u.id, u.username, u.display_name, u.grade_level, p.weekly_xp, p.total_xp, p.current_streak, p.progress_json
         FROM users u
         JOIN user_progress p ON u.id = p.user_id
         ORDER BY p.weekly_xp DESC, p.total_xp DESC
         LIMIT 100`
      )
      .all();

    const filtered =
      scope === 'friends'
        ? rows.filter((r) => r.id === req.auth.userId || friendIds.has(r.id))
        : rows;

    return res.json({
      scope,
      totalPlayers: filtered.length,
      entries: filtered.map((r) => {
        let characterId = DEFAULT_EQUIPPED.characterId;
        try {
          const parsed = JSON.parse(r.progress_json || '{}');
          if (parsed.equippedCharacterId) characterId = parsed.equippedCharacterId;
        } catch {
          // ignore malformed snippet
        }
        return {
          id: `user_${r.id}`,
          userId: r.id,
          username: r.username,
          name: r.display_name,
          badgeTag: `${r.current_streak}d Streak`,
          weeklyXp: r.weekly_xp,
          totalXp: r.total_xp,
          currentStreak: r.current_streak,
          equippedCharacterId: characterId,
          isOnline: onlineIds.has(r.id),
          isFriend: friendIds.has(r.id),
          isUser: r.id === req.auth.userId,
          personality: `${r.grade_level} Scholar`,
        };
      }),
    });
  });

  // --------------------------------------------------------------------------
  // Friends API (search, request, accept/decline, list, remove)
  // --------------------------------------------------------------------------
  app.get('/api/friends', requireAuth, (req, res) => {
    const onlineIds = realtimeHub.getOnlineUserIds();
    const rows = db
      .prepare(
        `SELECT f.id AS requestId, f.requester_id, f.addressee_id, f.status, f.created_at,
                u1.username AS reqUsername, u1.display_name AS reqName, u1.grade_level AS reqGrade, p1.weekly_xp AS reqXp, p1.current_streak AS reqStreak, p1.progress_json AS reqProg,
                u2.username AS addUsername, u2.display_name AS addName, u2.grade_level AS addGrade, p2.weekly_xp AS addXp, p2.current_streak AS addStreak, p2.progress_json AS addProg
         FROM friendships f
         JOIN users u1 ON u1.id = f.requester_id
         LEFT JOIN user_progress p1 ON p1.user_id = f.requester_id
         JOIN users u2 ON u2.id = f.addressee_id
         LEFT JOIN user_progress p2 ON p2.user_id = f.addressee_id
         WHERE f.requester_id = ? OR f.addressee_id = ?
         ORDER BY f.updated_at DESC`
      )
      .all(req.auth.userId, req.auth.userId);

    const pickChar = (jsonStr) => {
      try {
        return JSON.parse(jsonStr || '{}').equippedCharacterId || DEFAULT_EQUIPPED.characterId;
      } catch {
        return DEFAULT_EQUIPPED.characterId;
      }
    };

    const friends = [];
    const incoming = [];
    const outgoing = [];

    for (const r of rows) {
      const iAmRequester = r.requester_id === req.auth.userId;
      const other = iAmRequester
        ? {
            userId: r.addressee_id,
            username: r.addUsername,
            displayName: r.addName,
            gradeLevel: r.addGrade,
            weeklyXp: r.addXp || 0,
            currentStreak: r.addStreak || 0,
            characterId: pickChar(r.addProg),
          }
        : {
            userId: r.requester_id,
            username: r.reqUsername,
            displayName: r.reqName,
            gradeLevel: r.reqGrade,
            weeklyXp: r.reqXp || 0,
            currentStreak: r.reqStreak || 0,
            characterId: pickChar(r.reqProg),
          };

      if (r.status === 'accepted') {
        friends.push({
          ...other,
          requestId: r.requestId,
          isOnline: onlineIds.has(other.userId),
        });
      } else if (!iAmRequester) {
        incoming.push({
          requestId: r.requestId,
          userId: other.userId,
          username: other.username,
          displayName: other.displayName,
          gradeLevel: other.gradeLevel,
          characterId: other.characterId,
        });
      } else {
        outgoing.push({
          requestId: r.requestId,
          userId: other.userId,
          username: other.username,
          displayName: other.displayName,
          gradeLevel: other.gradeLevel,
          characterId: other.characterId,
        });
      }
    }

    return res.json({ friends, incoming, outgoing });
  });

  app.get('/api/friends/search', requireAuth, (req, res) => {
    const q = String(req.query.q || '').trim();
    if (!q) return res.json({ results: [] });

    const like = `%${q}%`;
    const rows = db
      .prepare(
        `SELECT u.id, u.username, u.display_name, u.grade_level, COALESCE(p.weekly_xp, 0) AS weekly_xp
         FROM users u
         LEFT JOIN user_progress p ON p.user_id = u.id
         WHERE u.id != ? AND (u.username LIKE ? OR u.display_name LIKE ?)
         ORDER BY weekly_xp DESC
         LIMIT 12`
      )
      .all(req.auth.userId, like, like);

    const existing = db
      .prepare(
        `SELECT requester_id, addressee_id, status FROM friendships
         WHERE requester_id = ? OR addressee_id = ?`
      )
      .all(req.auth.userId, req.auth.userId);

    const statusByUser = new Map();
    for (const f of existing) {
      const otherId = f.requester_id === req.auth.userId ? f.addressee_id : f.requester_id;
      if (f.status === 'accepted') statusByUser.set(otherId, 'friends');
      else if (f.requester_id === req.auth.userId) statusByUser.set(otherId, 'outgoing');
      else statusByUser.set(otherId, 'incoming');
    }

    return res.json({
      results: rows.map((r) => ({
        userId: r.id,
        username: r.username,
        displayName: r.display_name,
        gradeLevel: r.grade_level,
        weeklyXp: r.weekly_xp,
        relation: statusByUser.get(r.id) || 'none',
      })),
    });
  });

  app.post('/api/friends/request', requireAuth, (req, res) => {
    const parsed = FriendRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Enter a valid username.' });
    }
    const target = db
      .prepare('SELECT id, username, display_name FROM users WHERE username = ?')
      .get(parsed.data.username);
    if (!target) {
      return res.status(404).json({ error: 'User not found.' });
    }
    if (target.id === req.auth.userId) {
      return res.status(400).json({ error: 'You cannot add yourself as a friend.' });
    }

    const existing = db
      .prepare(
        `SELECT * FROM friendships
         WHERE (requester_id = ? AND addressee_id = ?) OR (requester_id = ? AND addressee_id = ?)`
      )
      .get(req.auth.userId, target.id, target.id, req.auth.userId);

    const now = Date.now();
    if (existing) {
      if (existing.status === 'accepted') {
        return res.json({ status: 'accepted', message: `Already friends with ${target.display_name}!` });
      }
      if (existing.requester_id === target.id) {
        db.prepare(`UPDATE friendships SET status = 'accepted', updated_at = ? WHERE id = ?`).run(
          now,
          existing.id
        );
        return res.json({ status: 'accepted', message: `You and ${target.display_name} are now friends!` });
      }
      return res.json({ status: 'pending', message: `Friend request already sent to ${target.display_name}.` });
    }

    db.prepare(
      `INSERT INTO friendships (requester_id, addressee_id, status, created_at, updated_at)
       VALUES (?, ?, 'pending', ?, ?)`
    ).run(req.auth.userId, target.id, now, now);

    return res.status(201).json({
      status: 'pending',
      message: `Sent friend request to ${target.display_name}!`,
    });
  });

  app.post('/api/friends/respond', requireAuth, (req, res) => {
    const parsed = FriendRespondSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid friend response.' });
    }
    const row = db
      .prepare('SELECT * FROM friendships WHERE id = ? AND addressee_id = ?')
      .get(parsed.data.requestId, req.auth.userId);
    if (!row) {
      return res.status(404).json({ error: 'Friend request not found.' });
    }
    if (parsed.data.action === 'accept') {
      db.prepare(`UPDATE friendships SET status = 'accepted', updated_at = ? WHERE id = ?`).run(
        Date.now(),
        row.id
      );
      return res.json({ ok: true, status: 'accepted' });
    }
    db.prepare('DELETE FROM friendships WHERE id = ?').run(row.id);
    return res.json({ ok: true, status: 'declined' });
  });

  app.delete('/api/friends/:friendUserId', requireAuth, (req, res) => {
    const friendId = Number(req.params.friendUserId);
    if (!Number.isInteger(friendId) || friendId <= 0) {
      return res.status(400).json({ error: 'Invalid friend user id.' });
    }
    db.prepare(
      `DELETE FROM friendships
       WHERE (requester_id = ? AND addressee_id = ?) OR (requester_id = ? AND addressee_id = ?)`
    ).run(req.auth.userId, friendId, friendId, req.auth.userId);
    return res.json({ ok: true });
  });

  // --------------------------------------------------------------------------
  // Gem Shop API (themes, characters, 3D sleds, streak freezes)
  // --------------------------------------------------------------------------
  app.get('/api/shop/catalog', (_req, res) => {
    res.json({ items: SHOP_ITEMS });
  });

  app.post('/api/shop/purchase', requireAuth, (req, res) => {
    const parsed = ShopPurchaseSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid item id.' });
    }
    const item = SHOP_ITEM_MAP.get(parsed.data.itemId);
    if (!item) {
      return res.status(404).json({ error: 'Shop item not found.' });
    }

    const row = db.prepare('SELECT progress_json FROM user_progress WHERE user_id = ?').get(req.auth.userId);
    const current = withDefaultShopFields(row ? JSON.parse(row.progress_json) : {});

    if (item.category === 'powerup' && item.id === 'streak_freeze') {
      if (current.streakFreezes >= 2) {
        return res.status(400).json({ error: 'Streak Freeze limit is 2.' });
      }
      if (current.gems < item.cost) {
        return res.status(400).json({ error: `Need ${item.cost} Gems (you have ${current.gems}).` });
      }
      const updated = loadAndSaveProgress(req.auth.userId, (p) => ({
        ...p,
        gems: p.gems - item.cost,
        streakFreezes: Math.min(2, p.streakFreezes + 1),
      }));
      return res.json({ progress: updated });
    }

    if (current.ownedItems.includes(item.id)) {
      return res.status(400).json({ error: 'You already own this item.' });
    }
    if (current.gems < item.cost) {
      return res.status(400).json({ error: `Need ${item.cost} Gems (you have ${current.gems}).` });
    }

    const updated = loadAndSaveProgress(req.auth.userId, (p) => ({
      ...p,
      gems: p.gems - item.cost,
      ownedItems: Array.from(new Set([...p.ownedItems, item.id])),
      equippedThemeId: item.category === 'theme' ? item.id : p.equippedThemeId,
      equippedCharacterId: item.category === 'character' ? item.id : p.equippedCharacterId,
      equippedFishId: item.category === 'fish' ? item.id : p.equippedFishId,
    }));

    return res.json({ progress: updated });
  });

  app.post('/api/shop/equip', requireAuth, (req, res) => {
    const parsed = ShopEquipSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid equip request.' });
    }
    const { category, itemId } = parsed.data;
    const item = SHOP_ITEM_MAP.get(itemId);
    if (!item || item.category !== category) {
      return res.status(404).json({ error: 'Shop item not found.' });
    }

    const row = db.prepare('SELECT progress_json FROM user_progress WHERE user_id = ?').get(req.auth.userId);
    const current = withDefaultShopFields(row ? JSON.parse(row.progress_json) : {});
    if (item.cost > 0 && !current.ownedItems.includes(item.id)) {
      return res.status(403).json({ error: 'Unlock this item with Gems first.' });
    }

    const updated = loadAndSaveProgress(req.auth.userId, (p) => ({
      ...p,
      ownedItems: Array.from(new Set([...p.ownedItems, item.id])),
      equippedThemeId: category === 'theme' ? item.id : p.equippedThemeId,
      equippedCharacterId: category === 'character' ? item.id : p.equippedCharacterId,
      equippedFishId: category === 'fish' ? item.id : p.equippedFishId,
    }));

    return res.json({ progress: updated });
  });

  // --------------------------------------------------------------------------
  // Arcade 24/7 & Multiplayer Overview / High Scores
  // --------------------------------------------------------------------------
  app.get('/api/arcade/overview', requireAuth, (_req, res) => {
    res.json(realtimeHub.getOverview());
  });

  app.post('/api/arcade/score', requireAuth, progressLimiter, (req, res) => {
    const parsed = ArcadeScoreSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid arcade score payload.' });
    }
    const { gameId, score, revivesCompleted, earnedXp, earnedGems } = parsed.data;
    const now = Date.now();

    const prevScoreRow = db
      .prepare('SELECT best_score FROM game_scores WHERE user_id = ? AND game_id = ?')
      .get(req.auth.userId, gameId);
    const prevBest = prevScoreRow ? prevScoreRow.best_score : 0;

    db.prepare(
      `INSERT INTO game_scores (user_id, game_id, best_score, total_runs, total_revives, updated_at)
       VALUES (?, ?, ?, 1, ?, ?)
       ON CONFLICT(user_id, game_id) DO UPDATE SET
         best_score = MAX(game_scores.best_score, excluded.best_score),
         total_runs = game_scores.total_runs + 1,
         total_revives = game_scores.total_revives + excluded.total_revives,
         updated_at = excluded.updated_at`
    ).run(req.auth.userId, gameId, score, revivesCompleted, now);

    const bestScore = Math.max(prevBest, score);
    const updatedProgress = loadAndSaveProgress(req.auth.userId, (p) => ({
      ...p,
      totalXp: (Number(p.totalXp) || 0) + earnedXp,
      weeklyXp: (Number(p.weeklyXp) || 0) + earnedXp,
      gems: (Number(p.gems) || 0) + earnedGems,
    }));

    return res.json({
      gameId,
      bestScore,
      progress: updatedProgress,
    });
  });

  app.post('/api/arcade/spend-gems', requireAuth, progressLimiter, (req, res) => {
    const parsed = SpendGemsSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid gem spend request.' });
    }
    const { amount } = parsed.data;
    const row = db.prepare('SELECT progress_json FROM user_progress WHERE user_id = ?').get(req.auth.userId);
    const current = withDefaultShopFields(row ? JSON.parse(row.progress_json) : {});
    if (current.gems < amount) {
      return res.status(400).json({ error: `Need ${amount} Gems (you have ${current.gems}).` });
    }
    const updatedProgress = loadAndSaveProgress(req.auth.userId, (p) => ({
      ...p,
      gems: p.gems - amount,
    }));
    return res.json({ progress: updatedProgress });
  });

  app.get('/api/arcade/leaderboard/:gameId', requireAuth, (req, res) => {
    const parsed = GAME_ID_ENUM.safeParse(req.params.gameId);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid game id.' });
    }
    const entries = db
      .prepare(
        `SELECT u.id AS userId, u.username, u.display_name AS displayName, gs.best_score AS bestScore, gs.total_runs AS totalRuns
         FROM game_scores gs
         JOIN users u ON u.id = gs.user_id
         WHERE gs.game_id = ?
         ORDER BY gs.best_score DESC
         LIMIT 15`
      )
      .all(parsed.data);
    return res.json({ gameId: parsed.data, entries });
  });

  // --------------------------------------------------------------------------
  // Moderated Friendly Chat REST API (History + Fallback Send)
  // --------------------------------------------------------------------------
  app.get('/api/chat/messages', requireAuth, (req, res) => {
    const channel = req.query.channel === 'dm' ? 'dm' : 'lounge';
    let channelKey = 'lounge';
    if (channel === 'dm') {
      const friendId = Number(req.query.friendUserId);
      if (!Number.isInteger(friendId) || friendId <= 0) {
        return res.status(400).json({ error: 'Valid friendUserId required.' });
      }
      const isFriend = db
        .prepare(
          `SELECT id FROM friendships
           WHERE status = 'accepted' AND ((requester_id = ? AND addressee_id = ?) OR (requester_id = ? AND addressee_id = ?))`
        )
        .get(req.auth.userId, friendId, friendId, req.auth.userId);
      if (!isFriend) {
        return res.status(403).json({ error: 'You can only read DMs with accepted friends.' });
      }
      const low = Math.min(req.auth.userId, friendId);
      const high = Math.max(req.auth.userId, friendId);
      channelKey = `dm_${low}_${high}`;
    }

    const rows = db
      .prepare(
        `SELECT m.id, m.channel_key AS channelKey, m.sender_id AS senderId, m.recipient_id AS recipientId,
                m.body, m.created_at AS createdAt, u.username AS senderUsername, u.display_name AS senderName,
                p.progress_json AS senderProg
         FROM chat_messages m
         JOIN users u ON u.id = m.sender_id
         LEFT JOIN user_progress p ON p.user_id = m.sender_id
         WHERE m.channel_key = ?
         ORDER BY m.created_at DESC
         LIMIT 60`
      )
      .all(channelKey)
      .reverse();

    const messages = rows.map((r) => {
      let senderChar = DEFAULT_EQUIPPED.characterId;
      try {
        senderChar = JSON.parse(r.senderProg || '{}').equippedCharacterId || senderChar;
      } catch {
        // ignore
      }
      return {
        id: r.id,
        channel,
        channelKey: r.channelKey,
        senderId: r.senderId,
        recipientId: r.recipientId,
        senderUsername: r.senderUsername,
        senderName: r.senderName,
        senderChar,
        body: r.body,
        createdAt: r.createdAt,
      };
    });

    return res.json({ channel, messages });
  });

  app.post('/api/chat/send', requireAuth, progressLimiter, (req, res) => {
    const channel = req.body?.channel === 'dm' ? 'dm' : 'lounge';
    const mod = moderateChatMessage(req.body?.text);
    if (!mod.ok) {
      return res.status(400).json({ error: mod.reason });
    }

    let recipientId = null;
    let channelKey = 'lounge';
    if (channel === 'dm') {
      recipientId = Number(req.body?.friendUserId);
      if (!Number.isInteger(recipientId) || recipientId <= 0) {
        return res.status(400).json({ error: 'Valid friendUserId required.' });
      }
      const isFriend = db
        .prepare(
          `SELECT id FROM friendships
           WHERE status = 'accepted' AND ((requester_id = ? AND addressee_id = ?) OR (requester_id = ? AND addressee_id = ?))`
        )
        .get(req.auth.userId, recipientId, recipientId, req.auth.userId);
      if (!isFriend) {
        return res.status(403).json({ error: 'You can only send Direct Messages to accepted friends.' });
      }
      const low = Math.min(req.auth.userId, recipientId);
      const high = Math.max(req.auth.userId, recipientId);
      channelKey = `dm_${low}_${high}`;
    }

    const userRow = db
      .prepare(
        `SELECT u.id, u.username, u.display_name, p.progress_json
         FROM users u
         LEFT JOIN user_progress p ON p.user_id = u.id
         WHERE u.id = ?`
      )
      .get(req.auth.userId);
    if (!userRow) {
      return res.status(404).json({ error: 'Account not found.' });
    }

    const now = Date.now();
    const info = db
      .prepare(
        `INSERT INTO chat_messages (channel_key, sender_id, recipient_id, body, created_at)
         VALUES (?, ?, ?, ?, ?)`
      )
      .run(channelKey, userRow.id, recipientId, mod.cleanText, now);

    let senderChar = DEFAULT_EQUIPPED.characterId;
    try {
      senderChar = JSON.parse(userRow.progress_json || '{}').equippedCharacterId || senderChar;
    } catch {
      // ignore
    }

    return res.status(201).json({
      message: {
        id: Number(info.lastInsertRowid),
        channel,
        channelKey,
        senderId: userRow.id,
        recipientId,
        senderUsername: userRow.username,
        senderName: userRow.display_name,
        senderChar,
        body: mod.cleanText,
        createdAt: now,
      },
    });
  });

  // Clean error handler so CORS/JSON issues never leak stack traces
  app.use((err, _req, res, _next) => {
    const status = err?.message?.includes('CORS') ? 403 : 400;
    res.status(status).json({ error: err?.message || 'Bad request' });
  });

  return { app, db, realtimeHub };
}

const isEntrypoint =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isEntrypoint) {
  const port = Number(process.env.PORT) || 3002;
  const { app, realtimeHub } = createApp();
  const server = http.createServer(app);
  realtimeHub.attach(server);
  server.listen(port, '0.0.0.0', () => {
    console.log(`MiloMath API + WS listening on port ${port}`);
  });
}
