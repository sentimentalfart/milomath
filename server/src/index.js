import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { openDatabase } from './db.js';
import { getJwtSecret, hashPassword, signAuthToken, verifyAuthToken, verifyPassword } from './auth.js';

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

  const primary = progressRichness(incoming) >= progressRichness(existing) ? incoming : existing;
  return {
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
    saveRevision: Math.max(Number(existing.saveRevision) || 0, Number(incoming.saveRevision) || 0),
  };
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

  app.use(helmet());
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) return callback(null, true);
        if (allowedOrigins.includes(origin)) return callback(null, true);
        return callback(new Error('CORS origin not allowed'));
      },
      methods: ['GET', 'POST', 'PUT', 'OPTIONS'],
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
    const seedProgress = {
      ...(initialProgress || {}),
      activeCourseId,
      selectedSchoolId: schoolId,
      displayName,
      gradeLevelLabel: gradeLevel,
      dailyGoalMinutes,
    };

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
    const progress = progRow ? JSON.parse(progRow.progress_json) : {};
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
      progress: progRow ? JSON.parse(progRow.progress_json) : {},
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

  app.get('/api/leaderboard', requireAuth, (req, res) => {
    const rows = db
      .prepare(
        `SELECT u.id, u.display_name, u.grade_level, p.weekly_xp, p.current_streak
         FROM users u
         JOIN user_progress p ON u.id = p.user_id
         ORDER BY p.weekly_xp DESC, p.total_xp DESC
         LIMIT 25`
      )
      .all();

    return res.json({
      entries: rows.map((r) => ({
        id: `user_${r.id}`,
        name: r.display_name,
        badgeTag: `${r.current_streak}d Streak`,
        weeklyXp: r.weekly_xp,
        isUser: r.id === req.auth.userId,
        personality: `${r.grade_level} Scholar`,
      })),
    });
  });

  // Clean error handler so CORS/JSON issues never leak stack traces
  app.use((err, _req, res, _next) => {
    const status = err?.message?.includes('CORS') ? 403 : 400;
    res.status(status).json({ error: err?.message || 'Bad request' });
  });

  return { app, db };
}

const isEntrypoint =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isEntrypoint) {
  const port = Number(process.env.PORT) || 3002;
  const { app } = createApp();
  app.listen(port, '0.0.0.0', () => {
    console.log(`MiloMath API listening on port ${port}`);
  });
}
