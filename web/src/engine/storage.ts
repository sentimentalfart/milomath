import type { UserProgressSnapshot } from '../types/models';

const LOCAL_CACHE_KEY = 'milomath_vault_v1';
const AUTH_TOKEN_KEY = 'milomath_auth_token_v1';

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
    ownedItems: ['midnight_cobalt', 'milo_classic', 'sled_classic'],
    equippedThemeId: 'midnight_cobalt',
    equippedCharacterId: 'milo_classic',
    equippedSledId: 'sled_classic',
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
    ownedItems: Array.isArray(raw.ownedItems)
      ? Array.from(
          new Set([
            'midnight_cobalt',
            'milo_classic',
            'sled_classic',
            ...raw.ownedItems.map(String),
          ])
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
    equippedSledId:
      typeof raw.equippedSledId === 'string' && raw.equippedSledId
        ? raw.equippedSledId
        : def.equippedSledId,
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
    }
  } catch {
    // Ignore
  }
}
