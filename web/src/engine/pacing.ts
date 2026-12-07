import type {
  CourseSpec,
  EcmsCalendarEvent,
  MiloMood,
  PaceState,
  PaceSummary,
  SchoolProfile,
  UnitSpec,
  UserProgressSnapshot,
} from '../types/models';
import { getLocalEpochDay } from './storage';

const DAY_MS = 86_400_000;

export function isCapstoneUnit(unit: UnitSpec): boolean {
  const title = unit.title.toLowerCase();
  return unit.id === 11 || title.includes('milestones') || title.includes('capstone');
}

export function isWeekendEpochDay(epochDay: number): boolean {
  // 1970-01-01 was Thursday (day 4). Sun=0, Sat=6
  const dow = (((epochDay + 4) % 7) + 7) % 7;
  return dow === 0 || dow === 6;
}

export function getActiveBreakEvent(
  school: SchoolProfile | undefined,
  epochDay: number
): EcmsCalendarEvent | null {
  if (!school) return null;
  for (const ev of school.calendarEvents) {
    if (
      ev.isNoSchool &&
      ev.endEpochDay > ev.startEpochDay &&
      epochDay >= ev.startEpochDay &&
      epochDay <= ev.endEpochDay
    ) {
      return ev;
    }
  }
  return null;
}

export function getNoSchoolReason(
  school: SchoolProfile | undefined,
  epochDay: number
): string | null {
  if (isWeekendEpochDay(epochDay)) return 'Weekend (No School)';
  if (!school) return null;
  for (const ev of school.calendarEvents) {
    if (ev.isNoSchool && epochDay >= ev.startEpochDay && epochDay <= ev.endEpochDay) {
      return ev.title;
    }
  }
  return null;
}

export function normalizeProgressForDay(
  snapshot: UserProgressSnapshot,
  school: SchoolProfile | undefined,
  todayEpochDay: number = getLocalEpochDay()
): UserProgressSnapshot {
  const updated = { ...snapshot };
  const todayWeek = Math.floor(todayEpochDay / 7);
  if (updated.weeklyEpochWeek !== todayWeek) {
    updated.weeklyXp = 0;
    updated.weeklyEpochWeek = todayWeek;
  }
  if (updated.todayEpochDay !== todayEpochDay) {
    updated.todayCompletedMinutes = 0;
    updated.todayEpochDay = todayEpochDay;
  }

  // Expire elapsed manual trip mode
  if (
    updated.tripModeEnabled &&
    updated.tripModeEndEpochDay !== null &&
    todayEpochDay > updated.tripModeEndEpochDay
  ) {
    updated.tripModeEnabled = false;
    updated.tripModeEndEpochDay = null;
  }

  // Check missed day rollover safely without wiping streak on active school breaks
  if (updated.lastCompletedEpochDay !== null && updated.currentStreak > 0) {
    const gap = todayEpochDay - updated.lastCompletedEpochDay;
    if (gap > 1) {
      const yesterday = todayEpochDay - 1;
      const breakEv = updated.autoSchoolBreakTravelEnabled
        ? getActiveBreakEvent(school, yesterday)
        : null;
      const inManualTrip =
        updated.tripModeEnabled &&
        (updated.tripModeEndEpochDay === null || yesterday <= updated.tripModeEndEpochDay);

      if (!inManualTrip && !breakEv && !updated.isMiloFrozen) {
        if (updated.streakFreezes > 0) {
          updated.streakFreezes -= 1;
          updated.isMiloFrozen = true;
        } else {
          updated.currentStreak = 0;
        }
      }
    }
  }

  return updated;
}

export function calculatePace(
  snapshot: UserProgressSnapshot,
  units: UnitSpec[],
  course: CourseSpec | undefined,
  school: SchoolProfile | undefined,
  todayEpochDay: number = getLocalEpochDay()
): PaceSummary {
  const coreUnits = units.filter((u) => !isCapstoneUnit(u));
  const targetUnits = coreUnits.length > 0 ? coreUnits : units;
  const allLessons = targetUnits.flatMap((u) => u.lessons);
  const totalLessons = allLessons.length;

  let completedLessons = 0;
  for (const u of targetUnits) {
    if (snapshot.testedOutUnits.includes(u.id)) {
      completedLessons += u.lessons.length;
    } else {
      for (const l of u.lessons) {
        if ((snapshot.completedLessonStars[l.id] || 0) > 0) {
          completedLessons += 1;
        }
      }
    }
  }

  const remainingLessons = Math.max(0, totalLessons - completedLessons);
  const daysUntilExam = Math.max(1, snapshot.examEpochDay - todayEpochDay);
  const daysUntilTargetFinish = Math.max(1, daysUntilExam - 14);

  const studyDaysCount = Math.max(1, snapshot.activeStudyEpochDays.length);
  const measuredVelocity = completedLessons > 0 ? completedLessons / studyDaysCount : 1.0;
  const velocity = Math.max(0.5, Math.min(6.0, Number(measuredVelocity.toFixed(2))));

  const noSchoolReason = getNoSchoolReason(school, todayEpochDay);
  const isWeekendBoost = Boolean(noSchoolReason);

  const activeBreak = snapshot.autoSchoolBreakTravelEnabled
    ? getActiveBreakEvent(school, todayEpochDay)
    : null;
  const isAutoSchoolBreakTravel = Boolean(activeBreak);
  const isTripMode = snapshot.tripModeEnabled || isAutoSchoolBreakTravel;
  const autoBreakReason = activeBreak
    ? `${activeBreak.title} (${activeBreak.dateRangeLabel}) — Auto Travel Shield Active`
    : null;

  const predictedDaysToFinish =
    remainingLessons === 0 ? 0 : Math.max(1, Math.ceil(remainingLessons / velocity));
  const predictedFinishEpochDay = todayEpochDay + predictedDaysToFinish;

  const expectedCompleted = Math.min(
    totalLessons,
    Math.round((totalLessons * Math.min(studyDaysCount, 60)) / Math.max(daysUntilTargetFinish, 14))
  );
  const lessonsAhead = completedLessons - expectedCompleted;
  const daysDelta = Math.round(lessonsAhead / Math.max(velocity, 0.75));

  let state: PaceState = 'ON_TRACK';
  if (lessonsAhead <= -3 || predictedDaysToFinish > daysUntilTargetFinish) {
    state = 'CATCH_UP';
  } else if (lessonsAhead >= 2 || predictedDaysToFinish + 7 < daysUntilTargetFinish) {
    state = 'AHEAD';
  }

  const baseGoal = state === 'CATCH_UP' ? 15 : state === 'ON_TRACK' ? 10 : 8;
  const todayGoalMinutes = isTripMode
    ? 5
    : isWeekendBoost && state === 'CATCH_UP'
      ? baseGoal + 6
      : baseGoal;

  const practicedToday = snapshot.lastCompletedEpochDay === todayEpochDay;
  let miloMood: MiloMood = 'TEACHING';
  if (snapshot.isMiloFrozen) miloMood = 'FROZEN';
  else if (isTripMode) miloMood = 'TRIP';
  else if (practicedToday) miloMood = 'CELEBRATING';
  else if (state === 'CATCH_UP') miloMood = 'HYPED';

  const courseName = course?.shortTitle || 'Math';
  const headline =
    remainingLessons === 0
      ? `${courseName} Complete — Mastery Mode!`
      : snapshot.isMiloFrozen
        ? 'Milo is Frozen in Ice — Thaw Today!'
        : isAutoSchoolBreakTravel
          ? `Break Guard Active • ${activeBreak?.title}`
          : isTripMode
            ? 'Travel Mode Active • Quick 5-Min Tuneup'
            : practicedToday
              ? `Today's ${courseName} Goal Crushed!`
              : state === 'CATCH_UP'
                ? `${todayGoalMinutes}-Min Catch-Up Plan Ready`
                : `Quick ${todayGoalMinutes}-Min ${courseName} Lesson`;

  const finishStr = new Date(predictedFinishEpochDay * DAY_MS).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });

  const detail =
    remainingLessons === 0
      ? `All ${totalLessons} lessons mastered! Keep sharp with Unlimited Practice or Cumulative Review.`
      : `${completedLessons}/${totalLessons} lessons done • Pace ${velocity.toFixed(1)}/day • Est. finish ${finishStr}`;

  const guiltHeadline = snapshot.isMiloFrozen
    ? `Your ${snapshot.currentStreak}d streak is frozen! Finish 1 lesson to thaw Milo.`
    : isTripMode
      ? `Traveling safe with ${snapshot.currentStreak}d streak protected.`
      : practicedToday
        ? `Streak locked at ${snapshot.currentStreak} days!`
        : `Don't break your ${snapshot.currentStreak}d streak!`;

  return {
    state,
    daysUntilExam,
    daysUntilTargetFinish,
    remainingLessons,
    completedLessons,
    totalLessons,
    todayGoalMinutes,
    todayCompletedMinutes: snapshot.todayCompletedMinutes,
    daysDelta,
    headline,
    detail,
    miloMood,
    isWeekendBoost,
    isMiloFrozen: snapshot.isMiloFrozen,
    isTripMode,
    guiltHeadline,
    predictedFinishEpochDay,
    predictedDaysToFinish,
    lessonsPerDayVelocity: velocity,
    isAutoSchoolBreakTravel,
    autoBreakReason,
  };
}
