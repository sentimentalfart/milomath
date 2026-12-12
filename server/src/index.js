import http from 'node:http';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { openDatabase } from './db.js';
import {
  generateInviteCode,
  getJwtSecret,
  hashInviteCode,
  hashPassword,
  maskInviteCode,
  safeEqualStrings,
  signAuthToken,
  verifyAuthToken,
  verifyPasswordConstantTime,
} from './auth.js';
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
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
  inviteCode: z.string().trim().min(6, 'Valid invite code is required').max(64),
  displayName: z.string().trim().min(1).max(32),
  gradeLevel: z.string().trim().min(1).max(32),
  schoolId: z.string().trim().min(1).max(32).regex(/^[a-zA-Z0-9_-]+$/),
  activeCourseId: z.string().trim().min(1).max(40).regex(/^[a-zA-Z0-9_-]+$/),
  dailyGoalMinutes: z.number().int().min(5).max(60).default(10),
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

const AdminCreateInviteSchema = z.object({
  note: z.string().trim().max(40).default(''),
  maxUses: z.number().int().min(1).max(10).default(1),
  expiresInHours: z.number().int().min(1).max(720).default(168),
});

const CreateChatGroupSchema = z.object({
  name: z.string().trim().min(2).max(32),
  memberUserIds: z.array(z.number().int().positive()).max(11).default([]),
});

const AddGroupMemberSchema = z.object({
  friendUserId: z.number().int().positive(),
});

const GAME_ID_ENUM = z.string().regex(/^[a-z0-9_]{2,40}$/);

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

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function stripDangerousKeys(value, depth = 0) {
  if (depth > 12 || value === null || typeof value !== 'object') {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => stripDangerousKeys(item, depth + 1));
  }
  const clean = {};
  for (const [k, v] of Object.entries(value)) {
    if (FORBIDDEN_KEYS.has(k)) continue;
    clean[k] = stripDangerousKeys(v, depth + 1);
  }
  return clean;
}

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

  const themeId = mergedOwned.includes(base.equippedThemeId)
    ? base.equippedThemeId
    : DEFAULT_EQUIPPED.themeId;
  const charId = mergedOwned.includes(base.equippedCharacterId)
    ? base.equippedCharacterId
    : DEFAULT_EQUIPPED.characterId;
  const fishId = mergedOwned.includes(base.equippedFishId)
    ? base.equippedFishId
    : DEFAULT_EQUIPPED.fishId;

  return {
    ...base,
    gems: base.gems !== undefined ? Math.max(0, Number(base.gems) || 0) : 100,
    streakFreezes: Math.min(2, Math.max(0, base.streakFreezes ?? 1)),
    ownedItems: mergedOwned,
    claimedChestIds: claimed,
    equippedThemeId: themeId,
    equippedCharacterId: charId,
    equippedFishId: fishId,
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
    isAdmin: Boolean(row.is_admin),
  };
}

function mergeProgressHardened(existingRaw, incomingRaw) {
  const existing = withDefaultShopFields(existingRaw || {});
  const incoming = incomingRaw && typeof incomingRaw === 'object' ? incomingRaw : {};

  // Non-destructive star & tested-unit merge (bounded types)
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
    if (!/^[a-z0-9_.-]{1,48}$/i.test(k)) continue;
    const clampedStars = Math.min(3, Math.max(0, Math.round(Number(v) || 0)));
    mergedStars[k] = Math.max(Number(mergedStars[k]) || 0, clampedStars);
  }

  const existingTested = Array.isArray(existing.testedOutUnits) ? existing.testedOutUnits : [];
  const incomingTested = Array.isArray(incoming.testedOutUnits) ? incoming.testedOutUnits : [];
  const mergedTested = Array.from(
    new Set(
      [...existingTested, ...incomingTested]
        .map(Number)
        .filter((n) => Number.isInteger(n) && n > 0 && n < 100_000)
    )
  ).slice(0, 300);

  // Server-authoritative item ownership & equip check
  const authoritativeOwned = existing.ownedItems;
  const nextThemeId = authoritativeOwned.includes(String(incoming.equippedThemeId || ''))
    ? String(incoming.equippedThemeId)
    : existing.equippedThemeId;
  const nextCharacterId = authoritativeOwned.includes(String(incoming.equippedCharacterId || ''))
    ? String(incoming.equippedCharacterId)
    : existing.equippedCharacterId;
  const nextFishId = authoritativeOwned.includes(String(incoming.equippedFishId || ''))
    ? String(incoming.equippedFishId)
    : existing.equippedFishId;

  // Allow max +2 newly claimed valid chest IDs per sync
  const existingChests = new Set(Array.isArray(existing.claimedChestIds) ? existing.claimedChestIds : []);
  const incomingChests = Array.isArray(incoming.claimedChestIds) ? incoming.claimedChestIds : [];
  let newlyAddedChests = 0;
  for (const rawId of incomingChests) {
    const cid = String(rawId || '').trim();
    if (!/^chest_[a-z0-9_]{3,60}$/i.test(cid)) continue;
    if (!existingChests.has(cid) && newlyAddedChests < 2) {
      existingChests.add(cid);
      newlyAddedChests += 1;
    }
  }

  // Strictly cap per-sync XP, Gem, and Streak deltas; streakFreezes cannot increase via PUT
  const curTotalXp = Math.max(0, Number(existing.totalXp) || 0);
  const reqTotalXp = Number.isFinite(Number(incoming.totalXp)) ? Number(incoming.totalXp) : curTotalXp;
  const nextTotalXp = Math.max(curTotalXp, Math.min(curTotalXp + 250, Math.round(reqTotalXp)));

  const curWeeklyXp = Math.max(0, Number(existing.weeklyXp) || 0);
  const reqWeeklyXp = Number.isFinite(Number(incoming.weeklyXp))
    ? Number(incoming.weeklyXp)
    : curWeeklyXp;
  const nextWeeklyXp = Math.max(curWeeklyXp, Math.min(curWeeklyXp + 250, Math.round(reqWeeklyXp)));

  const curGems = Math.max(0, Number(existing.gems) || 0);
  const reqGems = Number.isFinite(Number(incoming.gems)) ? Number(incoming.gems) : curGems;
  const nextGems = Math.max(0, Math.min(curGems + 80, Math.round(reqGems)));

  const curStreak = Math.max(0, Number(existing.currentStreak) || 0);
  const reqStreak = Number.isFinite(Number(incoming.currentStreak))
    ? Number(incoming.currentStreak)
    : curStreak;
  const nextStreak = Math.max(0, Math.min(curStreak + 1, Math.round(reqStreak)));
  const nextLongestStreak = Math.max(
    Math.max(0, Number(existing.longestStreak) || 0),
    nextStreak
  );

  const curFreezes = Math.min(2, Math.max(0, Number(existing.streakFreezes ?? 1)));
  const reqFreezes = Number.isFinite(Number(incoming.streakFreezes))
    ? Math.max(0, Math.round(Number(incoming.streakFreezes)))
    : curFreezes;
  const nextFreezes = Math.min(curFreezes, reqFreezes);

  const incomingStudyDays = Array.isArray(incoming.activeStudyEpochDays)
    ? incoming.activeStudyEpochDays
    : existing.activeStudyEpochDays || [];
  const mergedStudyDays = Array.from(
    new Set(
      [...(existing.activeStudyEpochDays || []), ...incomingStudyDays]
        .map(Number)
        .filter((d) => Number.isInteger(d) && d > 18_000 && d < 50_000)
    )
  ).slice(-365);

  const nextRev =
    Math.max(Number(existing.saveRevision) || 0, Number(incoming.saveRevision) || 0) + 1;

  return withDefaultShopFields({
    ...existing,
    activeCourseId:
      typeof incoming.activeCourseId === 'string' && incoming.activeCourseId
        ? incoming.activeCourseId.slice(0, 40)
        : existing.activeCourseId,
    selectedSchoolId:
      typeof incoming.selectedSchoolId === 'string' && incoming.selectedSchoolId
        ? incoming.selectedSchoolId.slice(0, 32)
        : existing.selectedSchoolId,
    displayName:
      typeof incoming.displayName === 'string' &&
      incoming.displayName &&
      moderateChatMessage(incoming.displayName).ok
        ? incoming.displayName.slice(0, 32)
        : existing.displayName,
    gradeLevelLabel:
      typeof incoming.gradeLevelLabel === 'string' && incoming.gradeLevelLabel
        ? incoming.gradeLevelLabel.slice(0, 32)
        : existing.gradeLevelLabel,
    gamerUsername: (() => {
      if (incoming.gamerUsername === null) return null;
      if (typeof incoming.gamerUsername === 'string' && incoming.gamerUsername.trim()) {
        const cleanTag = incoming.gamerUsername.trim().slice(0, 16);
        if (moderateChatMessage(cleanTag).ok) return cleanTag;
      }
      return existing.gamerUsername || null;
    })(),
    learnerAge:
      incoming.learnerAge === null
        ? null
        : Number.isFinite(Number(incoming.learnerAge)) &&
            Number(incoming.learnerAge) >= 5 &&
            Number(incoming.learnerAge) <= 99
          ? Math.round(Number(incoming.learnerAge))
          : existing.learnerAge ?? null,
    waygroundStats: (() => {
      const merged = { ...(existing.waygroundStats && typeof existing.waygroundStats === 'object' ? existing.waygroundStats : {}) };
      const inc = incoming.waygroundStats && typeof incoming.waygroundStats === 'object' ? incoming.waygroundStats : {};
      for (const [gid, rawStat] of Object.entries(inc).slice(0, 10)) {
        if (!/^wg_[a-z0-9_]{2,24}$/.test(gid)) continue;
        if (!rawStat || typeof rawStat !== 'object' || Array.isArray(rawStat)) continue;
        const prev = merged[gid] || {};
        merged[gid] = {
          level: Math.min(999, Math.max(Number(prev.level) || 1, Math.round(Number(rawStat.level) || 1))),
          wins: Math.min(100_000, Math.max(Number(prev.wins) || 0, Math.round(Number(rawStat.wins) || 0))),
          bestScore: Math.min(1_000_000, Math.max(Number(prev.bestScore) || 0, Math.round(Number(rawStat.bestScore) || 0))),
          totalSolved: Math.min(100_000, Math.max(Number(prev.totalSolved) || 0, Math.round(Number(rawStat.totalSolved) || 0))),
          bestStreak: Math.min(10_000, Math.max(Number(prev.bestStreak) || 0, Math.round(Number(rawStat.bestStreak) || 0))),
          tierLabel: typeof rawStat.tierLabel === 'string' ? rawStat.tierLabel.slice(0, 24) : prev.tierLabel || 'Rookie',
          updatedAt: Number(rawStat.updatedAt) || Date.now(),
        };
      }
      return merged;
    })(),
    arcadeMathSolvedToday: Number.isFinite(Number(incoming.arcadeMathSolvedToday))
      ? Math.min(500, Math.max(0, Math.round(Number(incoming.arcadeMathSolvedToday))))
      : Math.max(0, Number(existing.arcadeMathSolvedToday) || 0),
    arcadeMathStreakEpochDay: Number.isFinite(Number(incoming.arcadeMathStreakEpochDay))
      ? Math.min(100_000, Math.max(0, Math.round(Number(incoming.arcadeMathStreakEpochDay))))
      : Math.max(0, Number(existing.arcadeMathStreakEpochDay) || 0),
    dailyGoalMinutes: Number.isFinite(Number(incoming.dailyGoalMinutes))
      ? Math.min(60, Math.max(5, Math.round(Number(incoming.dailyGoalMinutes))))
      : existing.dailyGoalMinutes,
    darkThemePref:
      incoming.darkThemePref === undefined
        ? existing.darkThemePref
        : incoming.darkThemePref === null
          ? null
          : Boolean(incoming.darkThemePref),
    autoSchoolBreakTravelEnabled:
      incoming.autoSchoolBreakTravelEnabled === undefined
        ? existing.autoSchoolBreakTravelEnabled
        : Boolean(incoming.autoSchoolBreakTravelEnabled),
    tripModeEnabled: Boolean(incoming.tripModeEnabled ?? existing.tripModeEnabled),
    tripModeEndEpochDay:
      incoming.tripModeEndEpochDay === undefined
        ? existing.tripModeEndEpochDay
        : incoming.tripModeEndEpochDay,
    isMiloFrozen: Boolean(incoming.isMiloFrozen ?? existing.isMiloFrozen),
    examEpochDay: Number.isFinite(Number(incoming.examEpochDay))
      ? Number(incoming.examEpochDay)
      : existing.examEpochDay,
    examTargetEpochMillis: Number.isFinite(Number(incoming.examTargetEpochMillis))
      ? Number(incoming.examTargetEpochMillis)
      : existing.examTargetEpochMillis,
    todayCompletedMinutes: Math.min(
      180,
      Math.max(0, Number(incoming.todayCompletedMinutes ?? existing.todayCompletedMinutes) || 0)
    ),
    todayEpochDay: Number.isFinite(Number(incoming.todayEpochDay))
      ? Number(incoming.todayEpochDay)
      : existing.todayEpochDay,
    lastCompletedEpochDay:
      incoming.lastCompletedEpochDay === undefined
        ? existing.lastCompletedEpochDay
        : incoming.lastCompletedEpochDay,
    hasCompletedPlacement: Boolean(
      existing.hasCompletedPlacement || incoming.hasCompletedPlacement
    ),
    lastPlacementPercent:
      incoming.lastPlacementPercent === undefined
        ? existing.lastPlacementPercent
        : incoming.lastPlacementPercent,
    bestMilestonesPercent:
      existing.bestMilestonesPercent == null && incoming.bestMilestonesPercent == null
        ? null
        : Math.max(
            Number(existing.bestMilestonesPercent) || 0,
            Number(incoming.bestMilestonesPercent) || 0
          ),
    focusUnitIds: Array.isArray(incoming.focusUnitIds)
      ? incoming.focusUnitIds.map(Number).filter(Number.isFinite).slice(0, 30)
      : existing.focusUnitIds || [],
    focusLessonIds: Array.isArray(incoming.focusLessonIds)
      ? incoming.focusLessonIds.map(String).slice(0, 40)
      : existing.focusLessonIds || [],
    unitAccuracy: (() => {
      const src =
        incoming.unitAccuracy && typeof incoming.unitAccuracy === 'object'
          ? incoming.unitAccuracy
          : existing.unitAccuracy || {};
      const clean = {};
      for (const [k, v] of Object.entries(src).slice(0, 150)) {
        if (!/^\d{1,6}$/.test(k)) continue;
        clean[k] = Math.min(1, Math.max(0, Number(v) || 0));
      }
      return clean;
    })(),
    lessonAttemptAccuracy: (() => {
      const src =
        incoming.lessonAttemptAccuracy && typeof incoming.lessonAttemptAccuracy === 'object'
          ? incoming.lessonAttemptAccuracy
          : existing.lessonAttemptAccuracy || {};
      const clean = {};
      for (const [k, v] of Object.entries(src).slice(0, 250)) {
        if (!/^[a-z0-9_.-]{1,48}$/i.test(k)) continue;
        clean[k] = Math.min(1, Math.max(0, Number(v) || 0));
      }
      return clean;
    })(),
    savedDrawings: (() => {
      const src = Array.isArray(incoming.savedDrawings)
        ? incoming.savedDrawings
        : existing.savedDrawings || [];
      return src
        .slice(0, 8)
        .filter((d) => d && typeof d === 'object' && JSON.stringify(d).length <= 12_000);
    })(),
    activeStudyEpochDays: mergedStudyDays,
    completedLessonStars: mergedStars,
    testedOutUnits: mergedTested,
    ownedItems: authoritativeOwned,
    equippedThemeId: nextThemeId,
    equippedCharacterId: nextCharacterId,
    equippedFishId: nextFishId,
    claimedChestIds: Array.from(existingChests),
    totalXp: nextTotalXp,
    weeklyXp: nextWeeklyXp,
    gems: nextGems,
    currentStreak: nextStreak,
    longestStreak: nextLongestStreak,
    streakFreezes: nextFreezes,
    saveRevision: nextRev,
    lastSavedEpochMillis: Date.now(),
  });
}

export function createApp({ dbPath } = {}) {
  // Enforce JWT_SECRET validity on startup
  getJwtSecret();

  const db = openDatabase(dbPath);
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  const allowedOrigins = (
    process.env.ALLOWED_ORIGINS || 'https://sentimentalfart.github.io,http://localhost:5173'
  )
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const realtimeHub = createRealtimeHub({ db, allowedOrigins });

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      crossOriginOpenerPolicy: false,
      contentSecurityPolicy: false,
    })
  );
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

  // Strip prototype-pollution keys on all incoming JSON payloads
  app.use((req, _res, next) => {
    if (req.body && typeof req.body === 'object') {
      req.body = stripDangerousKeys(req.body);
    }
    next();
  });

  function noStore(_req, res, next) {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('Pragma', 'no-cache');
    next();
  }

  const relaxLimits =
    process.env.NODE_ENV === 'test' && process.env.ENFORCE_RATE_LIMITS !== '1';

  const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: relaxLimits ? 1000 : 15,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
  });
  const registerLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: relaxLimits ? 1000 : 8,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
  });
  const adminLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: relaxLimits ? 1000 : 40,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
  });
  const chatLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: relaxLimits ? 1000 : 25,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
  });
  const progressLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: relaxLimits ? 1000 : 120,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
  });
  const scoreLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: relaxLimits ? 1000 : 30,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
  });

  const lastScoreAtByUser = new Map();

  function requireAuth(req, res, next) {
    const header = req.headers.authorization || '';
    if (!header.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    try {
      const auth = verifyAuthToken(header.slice(7).trim());
      const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(auth.userId);
      if (!userRow) {
        return res.status(401).json({ error: 'Account unavailable or session expired' });
      }
      req.auth = auth;
      req.userRow = userRow;
      return next();
    } catch {
      return res.status(401).json({ error: 'Invalid or expired session token' });
    }
  }

  function requireAdmin(req, res, next) {
    if (!req.userRow || req.userRow.is_admin !== 1) {
      return res.status(403).json({ error: 'Admin access required.' });
    }
    return next();
  }

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // --------------------------------------------------------------------------
  // Invite-Gated Registration & Hardened Authentication
  // --------------------------------------------------------------------------
  app.post('/api/auth/register', noStore, registerLimiter, (req, res) => {
    const parsed = RegisterSchema.safeParse(req.body);
    if (!parsed.success) {
      return res
        .status(400)
        .json({ error: parsed.error.issues[0]?.message || 'Invalid registration data' });
    }

    const {
      username,
      password,
      inviteCode,
      displayName,
      gradeLevel,
      schoolId,
      activeCourseId,
      dailyGoalMinutes,
    } = parsed.data;

    const nameCheck = moderateChatMessage(displayName);
    if (!nameCheck.ok) {
      return res.status(400).json({ error: 'Display name must keep MiloMath friendly.' });
    }

    const now = Date.now();
    const pwHash = hashPassword(password);
    const seedProgress = withDefaultShopFields({
      activeCourseId,
      selectedSchoolId: schoolId,
      displayName,
      gradeLevelLabel: gradeLevel,
      dailyGoalMinutes,
      gems: 100,
      streakFreezes: 1,
      totalXp: 0,
      weeklyXp: 0,
      currentStreak: 0,
      longestStreak: 0,
      saveRevision: 1,
      hasCompletedOnboarding: true,
    });

    const outcome = db.transaction(() => {
      const countRow = db.prepare('SELECT COUNT(*) AS total FROM users').get();
      const totalUsers = countRow?.total || 0;

      let grantAdmin = 0;
      let matchedInviteId = null;

      if (totalUsers === 0) {
        const bootstrapCode = process.env.ADMIN_BOOTSTRAP_CODE || '';
        if (bootstrapCode.length < 24 || !safeEqualStrings(inviteCode, bootstrapCode)) {
          return {
            status: 403,
            error: 'Invalid or missing invite code.',
          };
        }
        grantAdmin = 1;
      } else {
        const codeHash = hashInviteCode(inviteCode);
        const inviteRow = db
          .prepare(
            `SELECT * FROM invite_codes
             WHERE code_hash = ?
               AND revoked_at IS NULL
               AND uses_count < max_uses
               AND (expires_at IS NULL OR expires_at > ?)`
          )
          .get(codeHash, now);

        if (!inviteRow) {
          return {
            status: 403,
            error: 'Invalid, expired, or already-used invite code.',
          };
        }
        matchedInviteId = inviteRow.id;
      }

      // Check username ONLY after invite verification (prevents username enumeration)
      const existing = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
      if (existing) {
        return {
          status: 409,
          error: 'Username is already taken',
        };
      }

      const info = db
        .prepare(
          `INSERT INTO users (username, password_hash, display_name, grade_level, school_id, active_course_id, daily_goal_minutes, is_admin, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          username,
          pwHash,
          displayName,
          gradeLevel,
          schoolId,
          activeCourseId,
          dailyGoalMinutes,
          grantAdmin,
          now
        );

      const userId = Number(info.lastInsertRowid);

      if (matchedInviteId !== null) {
        const upd = db
          .prepare(
            `UPDATE invite_codes
             SET uses_count = uses_count + 1,
                 used_by_user_id = ?
             WHERE id = ?
               AND revoked_at IS NULL
               AND uses_count < max_uses
               AND (expires_at IS NULL OR expires_at > ?)`
          )
          .run(userId, matchedInviteId, now);
        if (upd.changes !== 1) {
          throw new Error('Invite code consumption conflict');
        }
      }

      db.prepare(
        `INSERT INTO user_progress (user_id, progress_json, total_xp, weekly_xp, current_streak, save_revision, updated_at)
         VALUES (?, ?, 0, 0, 0, 1, ?)`
      ).run(userId, JSON.stringify(seedProgress), now);

      const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
      return { status: 201, userRow };
    })();

    if (outcome.status !== 201) {
      return res.status(outcome.status).json({ error: outcome.error });
    }

    const token = signAuthToken(outcome.userRow.id, outcome.userRow.username);
    return res.status(201).json({
      token,
      user: serializeUser(outcome.userRow),
      progress: seedProgress,
    });
  });

  app.post('/api/auth/login', noStore, loginLimiter, (req, res) => {
    const parsed = LoginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid username or password format' });
    }

    const { username, password } = parsed.data;
    const userRow = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
    const valid = verifyPasswordConstantTime(password, userRow?.password_hash);
    if (!userRow || !valid) {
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

  app.get('/api/auth/me', noStore, requireAuth, (req, res) => {
    const progRow = db
      .prepare('SELECT progress_json FROM user_progress WHERE user_id = ?')
      .get(req.userRow.id);
    return res.json({
      user: serializeUser(req.userRow),
      progress: withDefaultShopFields(progRow ? JSON.parse(progRow.progress_json) : {}),
    });
  });

  // --------------------------------------------------------------------------
  // Single-Admin Invite Management Endpoints
  // --------------------------------------------------------------------------
  app.get('/api/admin/invites', noStore, requireAuth, requireAdmin, adminLimiter, (_req, res) => {
    const invites = db
      .prepare(
        `SELECT ic.id, ic.code_preview AS codePreview, ic.note, ic.max_uses AS maxUses,
                ic.uses_count AS usesCount, ic.expires_at AS expiresAt,
                ic.revoked_at AS revokedAt, ic.created_at AS createdAt,
                u.username AS usedByUsername
         FROM invite_codes ic
         LEFT JOIN users u ON u.id = ic.used_by_user_id
         ORDER BY ic.created_at DESC
         LIMIT 50`
      )
      .all();

    const users = db
      .prepare(
        `SELECT id, username, display_name AS displayName, grade_level AS gradeLevel,
                is_admin AS isAdmin, created_at AS createdAt
         FROM users
         ORDER BY id ASC
         LIMIT 100`
      )
      .all()
      .map((u) => ({
        ...u,
        isAdmin: Boolean(u.isAdmin),
      }));

    return res.json({ invites, users });
  });

  app.post('/api/admin/invites', noStore, requireAuth, requireAdmin, adminLimiter, (req, res) => {
    const parsed = AdminCreateInviteSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid invite options' });
    }
    const { note, maxUses, expiresInHours } = parsed.data;
    const now = Date.now();
    const expiresAt = now + expiresInHours * 3_600_000;
    const rawCode = generateInviteCode();
    const codeHash = hashInviteCode(rawCode);
    const codePreview = maskInviteCode(rawCode);

    const info = db
      .prepare(
        `INSERT INTO invite_codes (code_hash, code_preview, note, created_by, max_uses, uses_count, expires_at, created_at)
         VALUES (?, ?, ?, ?, ?, 0, ?, ?)`
      )
      .run(codeHash, codePreview, note, req.userRow.id, maxUses, expiresAt, now);

    return res.status(201).json({
      code: rawCode,
      invite: {
        id: Number(info.lastInsertRowid),
        codePreview,
        note,
        maxUses,
        usesCount: 0,
        expiresAt,
        revokedAt: null,
        createdAt: now,
        usedByUsername: null,
      },
    });
  });

  app.delete('/api/admin/invites/:id', noStore, requireAuth, requireAdmin, adminLimiter, (req, res) => {
    const inviteId = Number(req.params.id);
    if (!Number.isInteger(inviteId) || inviteId <= 0) {
      return res.status(400).json({ error: 'Invalid invite id.' });
    }
    const info = db
      .prepare('UPDATE invite_codes SET revoked_at = ? WHERE id = ? AND revoked_at IS NULL')
      .run(Date.now(), inviteId);
    if (info.changes === 0) {
      return res.status(404).json({ error: 'Active invite code not found.' });
    }
    return res.json({ ok: true });
  });

  // --------------------------------------------------------------------------
  // Hardened User Progress & Profile Endpoint
  // --------------------------------------------------------------------------
  app.put('/api/progress', noStore, requireAuth, progressLimiter, (req, res) => {
    const parsed = ProgressPutSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid progress payload' });
    }

    const existingRow = db
      .prepare('SELECT progress_json FROM user_progress WHERE user_id = ?')
      .get(req.userRow.id);
    const existingJson = existingRow ? JSON.parse(existingRow.progress_json) : null;
    const merged = mergeProgressHardened(existingJson, parsed.data.progress);
    const now = Date.now();

    const p = parsed.data.profile;
    if (p) {
      if (p.displayName) {
        const nameMod = moderateChatMessage(p.displayName);
        if (!nameMod.ok) {
          return res.status(400).json({ error: 'Display name must keep MiloMath friendly.' });
        }
      }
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
        req.userRow.id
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
      req.userRow.id,
      JSON.stringify(merged),
      Number(merged.totalXp) || 0,
      Number(merged.weeklyXp) || 0,
      Number(merged.currentStreak) || 0,
      Number(merged.saveRevision) || 1,
      now
    );

    const updatedUser = db.prepare('SELECT * FROM users WHERE id = ?').get(req.userRow.id);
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
    const nextRev =
      Math.max(Number(current.saveRevision) || 0, Number(updated.saveRevision) || 0) + 1;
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
    const rawQ = String(req.query.q || '').trim().slice(0, 32);
    if (!rawQ) return res.json({ results: [] });

    const escaped = rawQ.replace(/[\\%_]/g, '\\$&');
    const like = `%${escaped}%`;
    const rows = db
      .prepare(
        `SELECT u.id, u.username, u.display_name, u.grade_level, COALESCE(p.weekly_xp, 0) AS weekly_xp
         FROM users u
         LEFT JOIN user_progress p ON p.user_id = u.id
         WHERE u.id != ? AND (u.username LIKE ? ESCAPE '\\' OR u.display_name LIKE ? ESCAPE '\\')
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
        return res.json({
          status: 'accepted',
          message: `Already friends with ${target.display_name}!`,
        });
      }
      if (existing.requester_id === target.id) {
        db.prepare(`UPDATE friendships SET status = 'accepted', updated_at = ? WHERE id = ?`).run(
          now,
          existing.id
        );
        return res.json({
          status: 'accepted',
          message: `You and ${target.display_name} are now friends!`,
        });
      }
      return res.json({
        status: 'pending',
        message: `Friend request already sent to ${target.display_name}.`,
      });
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
  // Gem Shop API (Authenticated — themes, characters, fish skins, streak freezes)
  // --------------------------------------------------------------------------
  app.get('/api/shop/catalog', requireAuth, (_req, res) => {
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

    const row = db
      .prepare('SELECT progress_json FROM user_progress WHERE user_id = ?')
      .get(req.auth.userId);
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

    const row = db
      .prepare('SELECT progress_json FROM user_progress WHERE user_id = ?')
      .get(req.auth.userId);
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
    const overview = realtimeHub.getOverview();
    const liveCounts = overview.liveArenaCounts || {};
    const scoreRows = db
      .prepare(
        `SELECT game_id AS gameId,
                COUNT(DISTINCT user_id) AS players,
                COALESCE(SUM(total_runs), 0) AS totalRuns,
                MAX(updated_at) AS lastPlayedAt
         FROM game_scores
         GROUP BY game_id
         ORDER BY (COUNT(DISTINCT user_id) * 5 + COALESCE(SUM(total_runs), 0)) DESC, lastPlayedAt DESC
         LIMIT 24`
      )
      .all();

    const byGame = new Map();
    for (const row of scoreRows) {
      byGame.set(row.gameId, {
        gameId: row.gameId,
        players: Number(row.players) || 0,
        totalRuns: Number(row.totalRuns) || 0,
        livePlayers: Number(liveCounts[row.gameId]) || 0,
      });
    }
    for (const [gameId, livePlayers] of Object.entries(liveCounts)) {
      if (!byGame.has(gameId)) {
        byGame.set(gameId, {
          gameId,
          players: 0,
          totalRuns: 0,
          livePlayers: Number(livePlayers) || 0,
        });
      }
    }

    const trendingGames = Array.from(byGame.values())
      .sort(
        (a, b) =>
          b.livePlayers * 20 +
          b.players * 5 +
          b.totalRuns -
          (a.livePlayers * 20 + a.players * 5 + a.totalRuns)
      )
      .slice(0, 18);

    res.json({
      ...overview,
      trendingGames,
    });
  });

  app.post('/api/arcade/score', requireAuth, scoreLimiter, (req, res) => {
    const now = Date.now();
    const minCooldownMs = relaxLimits ? 0 : 8000;
    const lastAt = lastScoreAtByUser.get(req.auth.userId) || 0;
    if (minCooldownMs > 0 && now - lastAt < minCooldownMs) {
      return res.status(429).json({ error: 'Please wait a few seconds between score submissions.' });
    }
    lastScoreAtByUser.set(req.auth.userId, now);

    const parsed = ArcadeScoreSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid arcade score payload.' });
    }
    const { gameId, score, revivesCompleted, earnedXp, earnedGems } = parsed.data;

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
    const row = db
      .prepare('SELECT progress_json FROM user_progress WHERE user_id = ?')
      .get(req.auth.userId);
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
  // 1-Hour Volatile Moderated Chat & Private Friend Groups (Zero DB Message Storage)
  // --------------------------------------------------------------------------
  function serializeChatGroup(groupId) {
    const g = db
      .prepare('SELECT id, name, created_by AS createdBy, created_at AS createdAt FROM chat_groups WHERE id = ?')
      .get(groupId);
    if (!g) return null;
    const onlineIds = realtimeHub.getOnlineUserIds();
    const members = db
      .prepare(
        `SELECT u.id AS userId, u.username, u.display_name AS displayName
         FROM chat_group_members gm
         JOIN users u ON u.id = gm.user_id
         WHERE gm.group_id = ?
         ORDER BY gm.joined_at ASC`
      )
      .all(groupId)
      .map((m) => ({
        ...m,
        isOnline: onlineIds.has(m.userId),
      }));
    return { ...g, members };
  }

  app.get('/api/chat/groups', noStore, requireAuth, (req, res) => {
    const groupRows = db
      .prepare(
        `SELECT gm.group_id AS id
         FROM chat_group_members gm
         JOIN chat_groups cg ON cg.id = gm.group_id
         WHERE gm.user_id = ?
         ORDER BY cg.created_at DESC
         LIMIT 25`
      )
      .all(req.userRow.id);

    const groups = groupRows.map((r) => serializeChatGroup(r.id)).filter(Boolean);
    return res.json({ groups });
  });

  app.post('/api/chat/groups', noStore, requireAuth, chatLimiter, (req, res) => {
    const parsed = CreateChatGroupSchema.safeParse(req.body);
    if (!parsed.success) {
      return res
        .status(400)
        .json({ error: parsed.error.issues[0]?.message || 'Invalid group details.' });
    }
    const nameMod = moderateChatMessage(parsed.data.name);
    if (!nameMod.ok) {
      return res.status(400).json({ error: nameMod.reason });
    }

    const ownedCount = db
      .prepare('SELECT COUNT(*) AS total FROM chat_groups WHERE created_by = ?')
      .get(req.userRow.id);
    if ((ownedCount?.total || 0) >= 10) {
      return res.status(400).json({ error: 'Private group limit (10) reached.' });
    }

    const friendIds = getAcceptedFriendIds(req.userRow.id);
    const uniqueOtherIds = Array.from(
      new Set(parsed.data.memberUserIds.filter((uid) => uid !== req.userRow.id))
    );
    for (const uid of uniqueOtherIds) {
      if (!friendIds.has(uid)) {
        return res
          .status(403)
          .json({ error: 'Private groups can only include accepted friends.' });
      }
    }

    const now = Date.now();
    const createdGroupId = db.transaction(() => {
      const info = db
        .prepare('INSERT INTO chat_groups (name, created_by, created_at) VALUES (?, ?, ?)')
        .run(nameMod.cleanText, req.userRow.id, now);
      const gid = Number(info.lastInsertRowid);
      const insertMember = db.prepare(
        'INSERT INTO chat_group_members (group_id, user_id, joined_at) VALUES (?, ?, ?)'
      );
      insertMember.run(gid, req.userRow.id, now);
      for (const uid of uniqueOtherIds) {
        insertMember.run(gid, uid, now);
      }
      return gid;
    })();

    return res.status(201).json({ group: serializeChatGroup(createdGroupId) });
  });

  app.post('/api/chat/groups/:groupId/members', noStore, requireAuth, chatLimiter, (req, res) => {
    const groupId = Number(req.params.groupId);
    if (!Number.isInteger(groupId) || groupId <= 0) {
      return res.status(400).json({ error: 'Invalid group id.' });
    }
    const parsed = AddGroupMemberSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Valid friendUserId required.' });
    }
    const groupRow = db.prepare('SELECT * FROM chat_groups WHERE id = ?').get(groupId);
    if (!groupRow) {
      return res.status(404).json({ error: 'Group not found.' });
    }
    if (groupRow.created_by !== req.userRow.id) {
      return res.status(403).json({ error: 'Only the group creator can add friends.' });
    }
    const friendIds = getAcceptedFriendIds(req.userRow.id);
    if (!friendIds.has(parsed.data.friendUserId)) {
      return res.status(403).json({ error: 'You can only add accepted friends to a group.' });
    }
    const memberCount = db
      .prepare('SELECT COUNT(*) AS c FROM chat_group_members WHERE group_id = ?')
      .get(groupId);
    if ((memberCount?.c || 0) >= 12) {
      return res.status(400).json({ error: 'Private group is full (max 12 members).' });
    }
    db.prepare(
      'INSERT OR IGNORE INTO chat_group_members (group_id, user_id, joined_at) VALUES (?, ?, ?)'
    ).run(groupId, parsed.data.friendUserId, Date.now());
    return res.json({ group: serializeChatGroup(groupId) });
  });

  app.delete('/api/chat/groups/:groupId/leave', noStore, requireAuth, (req, res) => {
    const groupId = Number(req.params.groupId);
    if (!Number.isInteger(groupId) || groupId <= 0) {
      return res.status(400).json({ error: 'Invalid group id.' });
    }
    const membership = db
      .prepare('SELECT 1 FROM chat_group_members WHERE group_id = ? AND user_id = ?')
      .get(groupId, req.userRow.id);
    if (!membership) {
      return res.status(404).json({ error: 'You are not in this group.' });
    }

    db.transaction(() => {
      db.prepare('DELETE FROM chat_group_members WHERE group_id = ? AND user_id = ?').run(
        groupId,
        req.userRow.id
      );
      const remaining = db
        .prepare(
          'SELECT user_id FROM chat_group_members WHERE group_id = ? ORDER BY joined_at ASC'
        )
        .all(groupId);
      if (remaining.length === 0) {
        db.prepare('DELETE FROM chat_groups WHERE id = ?').run(groupId);
        realtimeHub.purgeChannelMessages(`group_${groupId}`);
      } else {
        const g = db.prepare('SELECT created_by FROM chat_groups WHERE id = ?').get(groupId);
        if (g && g.created_by === req.userRow.id) {
          db.prepare('UPDATE chat_groups SET created_by = ? WHERE id = ?').run(
            remaining[0].user_id,
            groupId
          );
        }
      }
    })();

    return res.json({ ok: true });
  });

  app.get('/api/chat/messages', noStore, requireAuth, (req, res) => {
    const channel =
      req.query.channel === 'dm'
        ? 'dm'
        : req.query.channel === 'group'
          ? 'group'
          : req.query.channel === 'friends'
            ? 'friends'
            : 'lounge';
    let channelKey = 'lounge';

    if (channel === 'friends') {
      const messages = realtimeHub.getFriendsFeedMessages(req.userRow.id);
      return res.json({
        channel: 'friends',
        ttlMs: 3_600_000,
        serverNow: Date.now(),
        messages,
      });
    }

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
        .get(req.userRow.id, friendId, friendId, req.userRow.id);
      if (!isFriend) {
        return res.status(403).json({ error: 'You can only read DMs with accepted friends.' });
      }
      const low = Math.min(req.userRow.id, friendId);
      const high = Math.max(req.userRow.id, friendId);
      channelKey = `dm_${low}_${high}`;
    } else if (channel === 'group') {
      const groupId = Number(req.query.groupId);
      if (!Number.isInteger(groupId) || groupId <= 0) {
        return res.status(400).json({ error: 'Valid groupId required.' });
      }
      const membership = db
        .prepare('SELECT 1 FROM chat_group_members WHERE group_id = ? AND user_id = ?')
        .get(groupId, req.userRow.id);
      if (!membership) {
        return res.status(403).json({ error: 'You are not a member of this private group.' });
      }
      channelKey = `group_${groupId}`;
    }

    const messages = realtimeHub.getVolatileChatMessages(channelKey);
    return res.json({
      channel,
      ttlMs: 3_600_000,
      serverNow: Date.now(),
      messages,
    });
  });

  app.post('/api/chat/send', noStore, requireAuth, chatLimiter, (req, res) => {
    const channel =
      req.body?.channel === 'dm'
        ? 'dm'
        : req.body?.channel === 'group'
          ? 'group'
          : req.body?.channel === 'friends'
            ? 'friends'
            : 'lounge';
    const mod = moderateChatMessage(req.body?.text);
    if (!mod.ok) {
      return res.status(400).json({ error: mod.reason });
    }

    const progRow = db
      .prepare('SELECT progress_json FROM user_progress WHERE user_id = ?')
      .get(req.userRow.id);
    let characterId = DEFAULT_EQUIPPED.characterId;
    try {
      characterId = JSON.parse(progRow?.progress_json || '{}').equippedCharacterId || characterId;
    } catch {
      // ignore
    }

    const relayed = realtimeHub.relayChatMessage({
      senderProfile: {
        userId: req.userRow.id,
        username: req.userRow.username,
        displayName: req.userRow.display_name,
        characterId,
      },
      channel,
      friendUserId: req.body?.friendUserId,
      groupId: req.body?.groupId,
      cleanText: mod.cleanText,
    });

    if (!relayed.ok) {
      return res.status(relayed.status || 400).json({ error: relayed.error });
    }

    return res.status(201).json({
      message: relayed.message,
      serverNow: Date.now(),
      ephemeral: true,
      expiresInMs: 3_600_000,
    });
  });

  // Clean JSON 404 handler
  app.use((_req, res) => {
    res.status(404).json({ error: 'Not found' });
  });

  // Safe error handler: never expose stack traces or raw internal errors in production
  app.use((err, _req, res, _next) => {
    const isCors = Boolean(err?.message?.includes('CORS'));
    const status = isCors ? 403 : err?.status || 400;
    const message =
      status >= 500 && process.env.NODE_ENV === 'production'
        ? 'Internal server error'
        : isCors
          ? 'Origin not allowed'
          : err?.message || 'Bad request';
    res.status(status).json({ error: message });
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
