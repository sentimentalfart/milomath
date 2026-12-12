import type { UserProgressSnapshot, WaygroundGameProgress } from '../types/models';

const LOCAL_CACHE_KEY = 'milomath_vault_v1';
const AUTH_TOKEN_KEY = 'milomath_auth_token_v1';
export const ARCADE_STREAK_MATH_TARGET = 5;

export function courseIdForAge(age: number): string {
  const clean = Math.max(5, Math.min(99, Math.round(Number(age) || 13)));
  if (clean <= 6) return 'kindergarten';
  if (clean <= 8) return 'grade_1_2';
  if (clean <= 10) return 'grade_3_4';
  if (clean === 11) return 'grade_5';
  if (clean === 12) return 'grade_6';
  if (clean === 13) return 'grade_7';
  if (clean === 14) return 'grade_8';
  if (clean === 15) return 'enhanced_algebra';
  if (clean === 16) return 'wheeler_geometry';
  if (clean === 17) return 'wheeler_adv_algebra';
  if (clean === 18) return 'wheeler_precalc';
  if (clean === 19) return 'wheeler_ap_calc';
  if (clean === 20) return 'college_linear_alg';
  if (clean === 21) return 'college_multivar_calc';
  return 'mathematician_analysis';
}

export function ageDifficultyLabel(
  age: number | null | undefined,
  fallbackCourseTitle?: string
): string {
  if (!Number.isFinite(Number(age)) || age === null || age === undefined) {
    return fallbackCourseTitle || 'Course Difficulty';
  }
  const clean = Math.max(5, Math.min(99, Math.round(Number(age))));
  if (clean <= 6) return `Age ${clean} (Kindergarten)`;
  if (clean <= 8) return `Age ${clean} (Grades 1–2)`;
  if (clean <= 10) return `Age ${clean} (Grades 3–4)`;
  if (clean === 11) return `Age ${clean} (5th Grade)`;
  if (clean === 12) return `Age ${clean} (6th Grade)`;
  if (clean === 13) return `Age ${clean} (7th Grade)`;
  if (clean === 14) return `Age ${clean} (8th Pre-Algebra)`;
  if (clean === 15) return `Age ${clean} (Algebra I)`;
  if (clean === 16) return `Age ${clean} (Geometry)`;
  if (clean === 17) return `Age ${clean} (Algebra II)`;
  if (clean === 18) return `Age ${clean} (AP Precalc)`;
  if (clean === 19) return `Age ${clean} (AP Calculus)`;
  if (clean === 20) return `Age ${clean} (Linear Algebra)`;
  if (clean === 21) return `Age ${clean} (Multivar Calc)`;
  return `Age ${clean}+ (Pure Analysis)`;
}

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
    examTargetEpochMillis: 1809436500000,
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
    displayName: 'Milo Scholar',
    gradeLevelLabel: '7th Grade',
    dailyGoalMinutes: 10,
    hasCompletedOnboarding: false,
    accountUsername: null,
    gamerUsername: null,
    learnerAge: null,
    arcadeMathSolvedToday: 0,
    arcadeMathStreakEpochDay: today,
    waygroundStats: {},
    ownedItems: ['midnight_cobalt', 'milo_classic', 'fish_clown'],
    equippedThemeId: 'midnight_cobalt',
    equippedCharacterId: 'milo_classic',
    equippedFishId: 'fish_clown',
    claimedChestIds: [],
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
    displayName:
      typeof raw.displayName === 'string' && raw.displayName ? raw.displayName : def.displayName,
    gradeLevelLabel:
      typeof raw.gradeLevelLabel === 'string' && raw.gradeLevelLabel
        ? raw.gradeLevelLabel
        : def.gradeLevelLabel,
    dailyGoalMinutes:
      Number.isFinite(raw.dailyGoalMinutes) && Number(raw.dailyGoalMinutes) >= 5
        ? Number(raw.dailyGoalMinutes)
        : def.dailyGoalMinutes,
    hasCompletedOnboarding: Boolean(raw.hasCompletedOnboarding),
    accountUsername: typeof raw.accountUsername === 'string' ? raw.accountUsername : null,
    gamerUsername:
      typeof raw.gamerUsername === 'string' && raw.gamerUsername.trim()
        ? raw.gamerUsername.trim().slice(0, 16)
        : null,
    learnerAge:
      Number.isFinite(Number(raw.learnerAge)) &&
      Number(raw.learnerAge) >= 5 &&
      Number(raw.learnerAge) <= 99
        ? Math.round(Number(raw.learnerAge))
        : null,
    arcadeMathSolvedToday: Math.max(0, Math.round(Number(raw.arcadeMathSolvedToday) || 0)),
    arcadeMathStreakEpochDay: Math.max(0, Math.round(Number(raw.arcadeMathStreakEpochDay) || 0)),
    waygroundStats: (() => {
      const src =
        raw.waygroundStats && typeof raw.waygroundStats === 'object' ? raw.waygroundStats : {};
      const out: Record<string, WaygroundGameProgress> = {};
      for (const [gid, st] of Object.entries(src).slice(0, 10)) {
        if (!st || typeof st !== 'object') continue;
        out[gid] = {
          level: Math.max(1, Math.round(Number(st.level) || 1)),
          wins: Math.max(0, Math.round(Number(st.wins) || 0)),
          bestScore: Math.max(0, Math.round(Number(st.bestScore) || 0)),
          totalSolved: Math.max(0, Math.round(Number(st.totalSolved) || 0)),
          bestStreak: Math.max(0, Math.round(Number(st.bestStreak) || 0)),
          tierLabel: typeof st.tierLabel === 'string' ? st.tierLabel.slice(0, 24) : 'Rookie',
          updatedAt: Number(st.updatedAt) || 0,
        };
      }
      return out;
    })(),
    ownedItems: Array.isArray(raw.ownedItems)
      ? Array.from(
          new Set(['midnight_cobalt', 'milo_classic', 'fish_clown', ...raw.ownedItems.map(String)])
        )
      : [...def.ownedItems],
    equippedThemeId:
      typeof raw.equippedThemeId === 'string' && raw.equippedThemeId
        ? raw.equippedThemeId
        : def.equippedThemeId,
    equippedCharacterId:
      typeof raw.equippedCharacterId === 'string' && raw.equippedCharacterId
        ? raw.equippedCharacterId
        : def.equippedCharacterId,
    equippedFishId:
      typeof raw.equippedFishId === 'string' && raw.equippedFishId
        ? raw.equippedFishId
        : def.equippedFishId,
    claimedChestIds: Array.isArray(raw.claimedChestIds)
      ? Array.from(new Set(raw.claimedChestIds.map(String)))
      : [],
  };
}

export function progressRichness(s: UserProgressSnapshot): number {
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

export function saveProgressToVault(snapshot: UserProgressSnapshot): UserProgressSnapshot {
  const stamped: UserProgressSnapshot = {
    ...snapshot,
    saveRevision: snapshot.saveRevision + 1,
    lastSavedEpochMillis: Date.now(),
  };

  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(stamped));
    }
  } catch {
    // Cloud sync still persists progress remotely
  }

  return stamped;
}

export function loadProgressFromVault(): UserProgressSnapshot {
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(LOCAL_CACHE_KEY);
      if (raw) {
        return sanitizeSnapshot(JSON.parse(raw) as UserProgressSnapshot);
      }
    }
  } catch {
    // Fallback to default snapshot
  }
  return createDefaultProgressSnapshot();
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

  const primary = progressRichness(incoming) >= progressRichness(current) ? incoming : current;

  return sanitizeSnapshot({
    ...primary,
    totalXp: Math.max(current.totalXp, incoming.totalXp),
    weeklyXp: Math.max(current.weeklyXp, incoming.weeklyXp),
    currentStreak: Math.max(current.currentStreak, incoming.currentStreak),
    longestStreak: Math.max(current.longestStreak, incoming.longestStreak, current.currentStreak),
    streakFreezes: Math.min(2, Math.max(current.streakFreezes, incoming.streakFreezes)),
    gems: primary.gems,
    completedLessonStars: mergedStars,
    testedOutUnits: Array.from(new Set([...current.testedOutUnits, ...incoming.testedOutUnits])),
    unitAccuracy: mergedUnitAcc,
    lessonAttemptAccuracy: mergedLessonAcc,
    unlockedBadges: Array.from(new Set([...current.unlockedBadges, ...incoming.unlockedBadges])),
    ownedItems: Array.from(new Set([...current.ownedItems, ...incoming.ownedItems])),
    claimedChestIds: Array.from(new Set([...current.claimedChestIds, ...incoming.claimedChestIds])),
    activeStudyEpochDays: Array.from(
      new Set([...current.activeStudyEpochDays, ...incoming.activeStudyEpochDays])
    ),
    bestMilestonesPercent:
      current.bestMilestonesPercent === null && incoming.bestMilestonesPercent === null
        ? null
        : Math.max(current.bestMilestonesPercent ?? 0, incoming.bestMilestonesPercent ?? 0),
    hasCompletedPlacement: current.hasCompletedPlacement || incoming.hasCompletedPlacement,
    hasCompletedOnboarding: current.hasCompletedOnboarding || incoming.hasCompletedOnboarding,
    gamerUsername: incoming.gamerUsername || current.gamerUsername || null,
    learnerAge: incoming.learnerAge ?? current.learnerAge ?? null,
    arcadeMathStreakEpochDay: Math.max(
      current.arcadeMathStreakEpochDay || 0,
      incoming.arcadeMathStreakEpochDay || 0
    ),
    arcadeMathSolvedToday: (() => {
      const cDay = current.arcadeMathStreakEpochDay || 0;
      const iDay = incoming.arcadeMathStreakEpochDay || 0;
      if (iDay > cDay) return incoming.arcadeMathSolvedToday || 0;
      if (cDay > iDay) return current.arcadeMathSolvedToday || 0;
      return Math.max(current.arcadeMathSolvedToday || 0, incoming.arcadeMathSolvedToday || 0);
    })(),
    waygroundStats: (() => {
      const merged: Record<string, WaygroundGameProgress> = { ...(current.waygroundStats || {}) };
      for (const [k, v] of Object.entries(incoming.waygroundStats || {})) {
        const prev = merged[k];
        merged[k] = !prev
          ? v
          : {
              level: Math.max(prev.level, v.level),
              wins: Math.max(prev.wins, v.wins),
              bestScore: Math.max(prev.bestScore, v.bestScore),
              totalSolved: Math.max(prev.totalSolved, v.totalSolved),
              bestStreak: Math.max(prev.bestStreak, v.bestStreak),
              tierLabel: v.bestScore >= prev.bestScore ? v.tierLabel : prev.tierLabel,
              updatedAt: Math.max(prev.updatedAt, v.updatedAt),
            };
      }
      return merged;
    })(),
    savedDrawings: current.savedDrawings.length ? current.savedDrawings : incoming.savedDrawings,
    saveRevision: Math.max(current.saveRevision, incoming.saveRevision),
  });
}

export function getStoredAuthToken(): string | null {
  try {
    if (typeof localStorage !== 'undefined') {
      return localStorage.getItem(AUTH_TOKEN_KEY);
    }
  } catch {
    return null;
  }
  return null;
}

export function setStoredAuthToken(token: string): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(AUTH_TOKEN_KEY, token);
    }
  } catch {
    // Ignore
  }
}

export function clearStoredAuthToken(): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(AUTH_TOKEN_KEY);
      localStorage.removeItem(LOCAL_CACHE_KEY);
    }
  } catch {
    // Ignore
  }
}
