import LZString from 'lz-string';
import type { UserProgressSnapshot } from '../types/models';

const COOKIE_PREFIX = 'milo_p_';
const COOKIE_COUNT = 'milo_p_n';
const LOCAL_MIRROR_KEY = 'milomath_vault_v1';
const CHUNK_SIZE = 3200;
const COOKIE_MAX_AGE = 31536000; // 1 year

export function getLocalEpochDay(date: Date = new Date()): number {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000);
}

export function createDefaultProgressSnapshot(now: Date = new Date()): UserProgressSnapshot {
  const today = getLocalEpochDay(now);
  return {
    totalXp: 0,
    weeklyXp: 0,
    weeklyEpochWeek: Math.floor(today / 7),
    currentStreak: 0,
    longestStreak: 0,
    streakFreezes: 1,
    lastCompletedEpochDay: null,
    todayCompletedMinutes: 0,
    todayEpochDay: today,
    examEpochDay: 20942, // May 4, 2027
    examTargetEpochMillis: 1809436500000, // May 4, 2027 9:15 AM EDT
    darkThemePref: null,
    completedLessonStars: {},
    testedOutUnits: [],
    unitAccuracy: {},
    lessonAttemptAccuracy: {},
    unlockedBadges: [],
    focusUnitIds: [],
    focusLessonIds: [],
    bestMilestonesPercent: null,
    lastPlacementPercent: null,
    hasCompletedPlacement: false,
    gems: 100,
    tripModeEnabled: false,
    tripModeEndEpochDay: null,
    isMiloFrozen: false,
    activeCourseId: 'math_7_8',
    selectedSchoolId: 'ecms',
    autoSchoolBreakTravelEnabled: true,
    activeStudyEpochDays: [],
    savedDrawings: [],
    saveRevision: 0,
    lastSavedEpochMillis: 0,
  };
}

export function sanitizeSnapshot(
  raw: Partial<UserProgressSnapshot> | null | undefined
): UserProgressSnapshot {
  const def = createDefaultProgressSnapshot();
  if (!raw || typeof raw !== 'object') return def;

  return {
    totalXp: Math.max(0, Number(raw.totalXp) || 0),
    weeklyXp: Math.max(0, Number(raw.weeklyXp) || 0),
    weeklyEpochWeek: Number.isFinite(raw.weeklyEpochWeek)
      ? Number(raw.weeklyEpochWeek)
      : def.weeklyEpochWeek,
    currentStreak: Math.max(0, Number(raw.currentStreak) || 0),
    longestStreak: Math.max(0, Number(raw.longestStreak) || 0),
    streakFreezes: Math.min(2, Math.max(0, raw.streakFreezes ?? def.streakFreezes)),
    lastCompletedEpochDay:
      raw.lastCompletedEpochDay === null || raw.lastCompletedEpochDay === undefined
        ? null
        : Number(raw.lastCompletedEpochDay),
    todayCompletedMinutes: Math.max(0, Number(raw.todayCompletedMinutes) || 0),
    todayEpochDay: Number.isFinite(raw.todayEpochDay)
      ? Number(raw.todayEpochDay)
      : def.todayEpochDay,
    examEpochDay: Number.isFinite(raw.examEpochDay) ? Number(raw.examEpochDay) : def.examEpochDay,
    examTargetEpochMillis: Number.isFinite(raw.examTargetEpochMillis)
      ? Number(raw.examTargetEpochMillis)
      : def.examTargetEpochMillis,
    darkThemePref: typeof raw.darkThemePref === 'boolean' ? raw.darkThemePref : null,
    completedLessonStars:
      raw.completedLessonStars && typeof raw.completedLessonStars === 'object'
        ? { ...raw.completedLessonStars }
        : {},
    testedOutUnits: Array.isArray(raw.testedOutUnits)
      ? Array.from(new Set(raw.testedOutUnits.map(Number).filter(Number.isFinite)))
      : [],
    unitAccuracy:
      raw.unitAccuracy && typeof raw.unitAccuracy === 'object' ? { ...raw.unitAccuracy } : {},
    lessonAttemptAccuracy:
      raw.lessonAttemptAccuracy && typeof raw.lessonAttemptAccuracy === 'object'
        ? { ...raw.lessonAttemptAccuracy }
        : {},
    unlockedBadges: Array.isArray(raw.unlockedBadges)
      ? Array.from(new Set(raw.unlockedBadges.map(String)))
      : [],
    focusUnitIds: Array.isArray(raw.focusUnitIds)
      ? Array.from(new Set(raw.focusUnitIds.map(Number).filter(Number.isFinite)))
      : [],
    focusLessonIds: Array.isArray(raw.focusLessonIds)
      ? Array.from(new Set(raw.focusLessonIds.map(String)))
      : [],
    bestMilestonesPercent:
      raw.bestMilestonesPercent === null || raw.bestMilestonesPercent === undefined
        ? null
        : Number(raw.bestMilestonesPercent),
    lastPlacementPercent:
      raw.lastPlacementPercent === null || raw.lastPlacementPercent === undefined
        ? null
        : Number(raw.lastPlacementPercent),
    hasCompletedPlacement: Boolean(raw.hasCompletedPlacement),
    gems: Math.max(0, raw.gems ?? def.gems),
    tripModeEnabled: Boolean(raw.tripModeEnabled),
    tripModeEndEpochDay:
      raw.tripModeEndEpochDay === null || raw.tripModeEndEpochDay === undefined
        ? null
        : Number(raw.tripModeEndEpochDay),
    isMiloFrozen: Boolean(raw.isMiloFrozen),
    activeCourseId:
      typeof raw.activeCourseId === 'string' && raw.activeCourseId
        ? raw.activeCourseId
        : def.activeCourseId,
    selectedSchoolId:
      typeof raw.selectedSchoolId === 'string' && raw.selectedSchoolId
        ? raw.selectedSchoolId
        : def.selectedSchoolId,
    autoSchoolBreakTravelEnabled:
      raw.autoSchoolBreakTravelEnabled === undefined
        ? true
        : Boolean(raw.autoSchoolBreakTravelEnabled),
    activeStudyEpochDays: Array.isArray(raw.activeStudyEpochDays)
      ? Array.from(new Set(raw.activeStudyEpochDays.map(Number).filter(Number.isFinite)))
      : [],
    savedDrawings: Array.isArray(raw.savedDrawings) ? raw.savedDrawings.slice(0, 20) : [],
    saveRevision: Math.max(0, Number(raw.saveRevision) || 0),
    lastSavedEpochMillis: Math.max(0, Number(raw.lastSavedEpochMillis) || 0),
  };
}

function progressRichness(s: UserProgressSnapshot): number {
  const starCount = Object.values(s.completedLessonStars).reduce((a, b) => a + b, 0);
  return (
    s.saveRevision * 1000 +
    starCount * 50 +
    s.testedOutUnits.length * 100 +
    s.totalXp +
    s.currentStreak * 25 +
    (s.hasCompletedPlacement ? 40 : 0)
  );
}

function readCookieMap(): Record<string, string> {
  if (typeof document === 'undefined') return {};
  const map: Record<string, string> = {};
  const parts = document.cookie ? document.cookie.split(';') : [];
  for (const part of parts) {
    const eq = part.indexOf('=');
    if (eq === -1) continue;
    const key = part.slice(0, eq).trim();
    const val = part.slice(eq + 1).trim();
    if (key) map[key] = decodeURIComponent(val);
  }
  return map;
}

function writeCookie(name: string, value: string, maxAgeSec: number): void {
  if (typeof document === 'undefined') return;
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAgeSec}; SameSite=Lax`;
}

/**
 * Strips bulky drawing bitmaps when serializing into cookies or Restore Codes
 * so cross-device cookies & codes remain ultra-compact while drawings stay in localStorage.
 */
function toCompactPayload(s: UserProgressSnapshot): Record<string, unknown> {
  return {
    v: 1,
    xp: s.totalXp,
    wx: s.weeklyXp,
    ww: s.weeklyEpochWeek,
    cs: s.currentStreak,
    ls: s.longestStreak,
    sf: s.streakFreezes,
    lcd: s.lastCompletedEpochDay,
    tcm: s.todayCompletedMinutes,
    te: s.todayEpochDay,
    ed: s.examEpochDay,
    em: s.examTargetEpochMillis,
    th: s.darkThemePref,
    cls: s.completedLessonStars,
    tou: s.testedOutUnits,
    ua: s.unitAccuracy,
    laa: s.lessonAttemptAccuracy,
    ub: s.unlockedBadges,
    fu: s.focusUnitIds,
    fl: s.focusLessonIds,
    bmp: s.bestMilestonesPercent,
    lpp: s.lastPlacementPercent,
    hcp: s.hasCompletedPlacement ? 1 : 0,
    g: s.gems,
    tm: s.tripModeEnabled ? 1 : 0,
    tme: s.tripModeEndEpochDay,
    mf: s.isMiloFrozen ? 1 : 0,
    c: s.activeCourseId,
    sc: s.selectedSchoolId,
    ab: s.autoSchoolBreakTravelEnabled ? 1 : 0,
    asd: s.activeStudyEpochDays,
    sr: s.saveRevision,
    lsms: s.lastSavedEpochMillis,
  };
}

function fromCompactPayload(p: Record<string, unknown>): UserProgressSnapshot {
  return sanitizeSnapshot({
    totalXp: p.xp as number,
    weeklyXp: p.wx as number,
    weeklyEpochWeek: p.ww as number,
    currentStreak: p.cs as number,
    longestStreak: p.ls as number,
    streakFreezes: p.sf as number,
    lastCompletedEpochDay: p.lcd as number | null,
    todayCompletedMinutes: p.tcm as number,
    todayEpochDay: p.te as number,
    examEpochDay: p.ed as number,
    examTargetEpochMillis: p.em as number,
    darkThemePref: p.th as boolean | null,
    completedLessonStars: p.cls as Record<string, number>,
    testedOutUnits: p.tou as number[],
    unitAccuracy: p.ua as Record<number, number>,
    lessonAttemptAccuracy: p.laa as Record<string, number>,
    unlockedBadges: p.ub as string[],
    focusUnitIds: p.fu as number[],
    focusLessonIds: p.fl as string[],
    bestMilestonesPercent: p.bmp as number | null,
    lastPlacementPercent: p.lpp as number | null,
    hasCompletedPlacement: Boolean(p.hcp),
    gems: p.g as number,
    tripModeEnabled: Boolean(p.tm),
    tripModeEndEpochDay: p.tme as number | null,
    isMiloFrozen: Boolean(p.mf),
    activeCourseId: p.c as string,
    selectedSchoolId: p.sc as string,
    autoSchoolBreakTravelEnabled: p.ab === undefined ? true : Boolean(p.ab),
    activeStudyEpochDays: p.asd as number[],
    saveRevision: p.sr as number,
    lastSavedEpochMillis: p.lsms as number,
  });
}

export function saveProgressToVault(snapshot: UserProgressSnapshot): {
  saved: UserProgressSnapshot;
  cookieChunks: number;
} {
  const stamped: UserProgressSnapshot = {
    ...snapshot,
    saveRevision: snapshot.saveRevision + 1,
    lastSavedEpochMillis: Date.now(),
  };

  // 1. Write full JSON (including saved canvas drawings) to localStorage mirror
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(LOCAL_MIRROR_KEY, JSON.stringify(stamped));
    }
  } catch {
    // Quota fallback still proceeds with cookie vault
  }

  // 2. Write compressed chunked cookies (<= 3200 bytes per cookie)
  const compressed = LZString.compressToEncodedURIComponent(
    JSON.stringify(toCompactPayload(stamped))
  );
  const chunkCount = Math.max(1, Math.ceil(compressed.length / CHUNK_SIZE));
  const prevMap = readCookieMap();
  const prevCount = Number(prevMap[COOKIE_COUNT] || '0');

  for (let i = 0; i < chunkCount; i++) {
    const slice = compressed.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE);
    writeCookie(`${COOKIE_PREFIX}${i}`, slice, COOKIE_MAX_AGE);
  }
  writeCookie(COOKIE_COUNT, String(chunkCount), COOKIE_MAX_AGE);

  // Clean up any leftover higher chunk cookies from a larger previous state
  for (let i = chunkCount; i < prevCount; i++) {
    writeCookie(`${COOKIE_PREFIX}${i}`, '', 0);
  }

  return { saved: stamped, cookieChunks: chunkCount };
}

export function loadProgressFromVault(): UserProgressSnapshot {
  let cookieSnapshot: UserProgressSnapshot | null = null;
  let localSnapshot: UserProgressSnapshot | null = null;

  // Read chunked cookies
  try {
    const cookies = readCookieMap();
    const count = Number(cookies[COOKIE_COUNT] || '0');
    if (count > 0) {
      let joined = '';
      let complete = true;
      for (let i = 0; i < count; i++) {
        const chunk = cookies[`${COOKIE_PREFIX}${i}`];
        if (!chunk) {
          complete = false;
          break;
        }
        joined += chunk;
      }
      if (complete && joined) {
        const decompressed = LZString.decompressFromEncodedURIComponent(joined);
        if (decompressed) {
          const parsed = JSON.parse(decompressed) as Record<string, unknown>;
          cookieSnapshot = fromCompactPayload(parsed);
        }
      }
    }
  } catch {
    cookieSnapshot = null;
  }

  // Read localStorage mirror (also holds saved drawings)
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(LOCAL_MIRROR_KEY);
      if (raw) {
        localSnapshot = sanitizeSnapshot(JSON.parse(raw) as UserProgressSnapshot);
      }
    }
  } catch {
    localSnapshot = null;
  }

  if (cookieSnapshot && localSnapshot) {
    const primary =
      progressRichness(cookieSnapshot) >= progressRichness(localSnapshot)
        ? cookieSnapshot
        : localSnapshot;
    // Always retain locally mirrored canvas drawings
    return {
      ...primary,
      savedDrawings:
        localSnapshot.savedDrawings.length > primary.savedDrawings.length
          ? localSnapshot.savedDrawings
          : primary.savedDrawings,
    };
  }

  return cookieSnapshot || localSnapshot || createDefaultProgressSnapshot();
}

function crc32Hex4(str: string): string {
  let crc = 0xffffffff;
  for (let i = 0; i < str.length; i++) {
    crc ^= str.charCodeAt(i);
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return ((crc ^ 0xffffffff) >>> 0).toString(16).toUpperCase().padStart(8, '0').slice(-4);
}

/**
 * Generates a cross-device Restore Code (`MILO1-<compressed>-<crc4>`)
 * that can be typed or pasted into any browser on another device.
 */
export function generateRestoreCode(snapshot: UserProgressSnapshot): string {
  const payload = JSON.stringify(toCompactPayload(snapshot));
  const compressed = LZString.compressToEncodedURIComponent(payload);
  const checksum = crc32Hex4(compressed);
  return `MILO1-${compressed}-${checksum}`;
}

export interface RestoreParseResult {
  ok: true;
  snapshot: UserProgressSnapshot;
  summary: {
    activeCourseId: string;
    selectedSchoolId: string;
    currentStreak: number;
    totalXp: number;
    gems: number;
    lessonsMastered: number;
    unitsTestedOut: number;
  };
}

export interface RestoreParseError {
  ok: false;
  error: string;
}

export function parseRestoreCode(rawInput: string): RestoreParseResult | RestoreParseError {
  const cleaned = rawInput.replace(/[\s\r\n]+/g, '').trim();
  if (!cleaned) {
    return { ok: false, error: 'Paste or type a MILO1-... Restore Code first.' };
  }

  const parts = cleaned.split('-');
  if (parts.length < 3 || parts[0].toUpperCase() !== 'MILO1') {
    return {
      ok: false,
      error: 'Code must begin with MILO1- and end with a 4-character check tag.',
    };
  }

  const providedCrc = parts[parts.length - 1].toUpperCase();
  const body = parts.slice(1, -1).join('-');
  const expectedCrc = crc32Hex4(body);
  if (providedCrc !== expectedCrc) {
    return {
      ok: false,
      error: 'Checksum mismatch — please double-check for a missing or mistyped character.',
    };
  }

  try {
    const jsonStr = LZString.decompressFromEncodedURIComponent(body);
    if (!jsonStr) {
      return { ok: false, error: 'Unable to unpack code data. Please copy the full code again.' };
    }
    const parsed = JSON.parse(jsonStr) as Record<string, unknown>;
    const snap = fromCompactPayload(parsed);
    return {
      ok: true,
      snapshot: snap,
      summary: {
        activeCourseId: snap.activeCourseId,
        selectedSchoolId: snap.selectedSchoolId,
        currentStreak: snap.currentStreak,
        totalXp: snap.totalXp,
        gems: snap.gems,
        lessonsMastered: Object.keys(snap.completedLessonStars).length,
        unitsTestedOut: snap.testedOutUnits.length,
      },
    };
  } catch {
    return { ok: false, error: 'Restore code could not be decoded.' };
  }
}

export function mergeProgressSnapshots(
  current: UserProgressSnapshot,
  incoming: UserProgressSnapshot
): UserProgressSnapshot {
  const mergedStars: Record<string, number> = { ...current.completedLessonStars };
  for (const [k, v] of Object.entries(incoming.completedLessonStars)) {
    mergedStars[k] = Math.max(mergedStars[k] || 0, v);
  }

  const mergedUnitAcc: Record<number, number> = { ...current.unitAccuracy };
  for (const [k, v] of Object.entries(incoming.unitAccuracy)) {
    const numK = Number(k);
    mergedUnitAcc[numK] = Math.max(mergedUnitAcc[numK] || 0, v);
  }

  const mergedLessonAcc: Record<string, number> = { ...current.lessonAttemptAccuracy };
  for (const [k, v] of Object.entries(incoming.lessonAttemptAccuracy)) {
    mergedLessonAcc[k] = Math.max(mergedLessonAcc[k] || 0, v);
  }

  return sanitizeSnapshot({
    ...incoming,
    totalXp: Math.max(current.totalXp, incoming.totalXp),
    weeklyXp: Math.max(current.weeklyXp, incoming.weeklyXp),
    currentStreak: Math.max(current.currentStreak, incoming.currentStreak),
    longestStreak: Math.max(current.longestStreak, incoming.longestStreak, current.currentStreak),
    streakFreezes: Math.min(2, Math.max(current.streakFreezes, incoming.streakFreezes)),
    gems: Math.max(current.gems, incoming.gems),
    completedLessonStars: mergedStars,
    testedOutUnits: Array.from(new Set([...current.testedOutUnits, ...incoming.testedOutUnits])),
    unitAccuracy: mergedUnitAcc,
    lessonAttemptAccuracy: mergedLessonAcc,
    unlockedBadges: Array.from(new Set([...current.unlockedBadges, ...incoming.unlockedBadges])),
    activeStudyEpochDays: Array.from(
      new Set([...current.activeStudyEpochDays, ...incoming.activeStudyEpochDays])
    ),
    bestMilestonesPercent:
      current.bestMilestonesPercent === null && incoming.bestMilestonesPercent === null
        ? null
        : Math.max(current.bestMilestonesPercent ?? 0, incoming.bestMilestonesPercent ?? 0),
    hasCompletedPlacement: current.hasCompletedPlacement || incoming.hasCompletedPlacement,
    savedDrawings: current.savedDrawings.length ? current.savedDrawings : incoming.savedDrawings,
    saveRevision: Math.max(current.saveRevision, incoming.saveRevision),
  });
}
