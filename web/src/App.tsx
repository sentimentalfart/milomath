import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ClipboardCheck,
  Clock,
  Compass,
  Dumbbell,
  Flame,
  Gem,
  KeyRound,
  Luggage,
  School,
  Settings,
  Shield,
  Snowflake,
  Trophy,
} from 'lucide-react';
import { LessonPlayer, type ActivePlayerSession } from './components/LessonPlayer';
import {
  CountdownCalendarModal,
  CourseSchoolModal,
  RestoreSyncModal,
  StreakVaultModal,
} from './components/Modals';
import {
  buildDailyLessons,
  buildFinalExamQuestions,
  buildPlacementQuestions,
  buildUnlimitedPool,
  buildWeeklyCumulativeQuestions,
  fetchCatalogAndSchools,
  fetchCourseUnits,
} from './engine/curriculumLoader';
import { calculatePace, normalizeProgressForDay } from './engine/pacing';
import {
  createDefaultProgressSnapshot,
  getLocalEpochDay,
  loadProgressFromVault,
  mergeProgressSnapshots,
  saveProgressToVault,
} from './engine/storage';
import { LeaguesPage } from './pages/LeaguesPage';
import { PathPage } from './pages/PathPage';
import { PracticePage } from './pages/PracticePage';
import { SettingsPage } from './pages/SettingsPage';
import { TestsPage } from './pages/TestsPage';
import type { CourseSpec, SchoolProfile, UnitSpec, UserProgressSnapshot } from './types/models';

type TabId = 'path' | 'practice' | 'tests' | 'leagues' | 'settings';

export function App() {
  const [realProgress, setRealProgress] = useState<UserProgressSnapshot>(() =>
    loadProgressFromVault()
  );
  const [demoProgress, setDemoProgress] = useState<UserProgressSnapshot | null>(null);
  const [cookieChunks, setCookieChunks] = useState(1);

  const [courses, setCourses] = useState<CourseSpec[]>([]);
  const [schools, setSchools] = useState<SchoolProfile[]>([]);
  const [units, setUnits] = useState<UnitSpec[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [tab, setTab] = useState<TabId>('path');
  const [activeSession, setActiveSession] = useState<ActivePlayerSession | null>(null);

  const [showCourseModal, setShowCourseModal] = useState(false);
  const [showStreakModal, setShowStreakModal] = useState(false);
  const [showRestoreModal, setShowRestoreModal] = useState(false);
  const [showCountdownModal, setShowCountdownModal] = useState(false);
  const [nowMillis, setNowMillis] = useState(() => Date.now());

  const isDemoMode = demoProgress !== null;
  const progress = demoProgress ?? realProgress;

  // Live clock tick (1s) for countdown pill
  useEffect(() => {
    const t = setInterval(() => setNowMillis(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  // Apply light/dark theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    const prefersLight =
      typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: light)').matches;
    const useLight =
      progress.darkThemePref === false || (progress.darkThemePref === null && prefersLight);
    if (useLight) root.classList.add('light');
    else root.classList.remove('light');
  }, [progress.darkThemePref]);

  // Initial load of catalog, schools, and active course units
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { courses: cList, schools: sList } = await fetchCatalogAndSchools();
        if (cancelled) return;
        setCourses(cList);
        setSchools(sList);

        const activeSchool = sList.find((s) => s.id === realProgress.selectedSchoolId) || sList[0];
        const normalized = normalizeProgressForDay(realProgress, activeSchool);
        if (
          normalized.todayEpochDay !== realProgress.todayEpochDay ||
          normalized.isMiloFrozen !== realProgress.isMiloFrozen
        ) {
          const res = saveProgressToVault(normalized);
          setRealProgress(res.saved);
          setCookieChunks(res.cookieChunks);
        }

        const cUnits = await fetchCourseUnits(normalized.activeCourseId);
        if (cancelled) return;
        setUnits(cUnits);
        setLoading(false);
      } catch (err) {
        if (!cancelled) {
          setLoadError(err instanceof Error ? err.message : 'Unable to load courses.');
          setLoading(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Reload units whenever activeCourseId changes
  useEffect(() => {
    if (courses.length === 0) return;
    let cancelled = false;
    fetchCourseUnits(progress.activeCourseId)
      .then((u) => {
        if (!cancelled) setUnits(u);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [progress.activeCourseId, courses.length]);

  const mutateProgress = useCallback(
    (updater: (prev: UserProgressSnapshot) => UserProgressSnapshot) => {
      if (isDemoMode) {
        setDemoProgress((prev) => (prev ? updater(prev) : prev));
        return;
      }
      setRealProgress((prev) => {
        const next = updater(prev);
        const { saved, cookieChunks: chunks } = saveProgressToVault(next);
        setCookieChunks(chunks);
        return saved;
      });
    },
    [isDemoMode]
  );

  const activeCourse = useMemo(
    () => courses.find((c) => c.id === progress.activeCourseId) || courses[0],
    [courses, progress.activeCourseId]
  );

  const selectedSchool = useMemo(
    () => schools.find((s) => s.id === progress.selectedSchoolId) || schools[0],
    [schools, progress.selectedSchoolId]
  );

  const pace = useMemo(
    () => calculatePace(progress, units, activeCourse, selectedSchool, getLocalEpochDay()),
    [progress, units, activeCourse, selectedSchool]
  );

  const allLessons = useMemo(() => units.flatMap((u) => u.lessons), [units]);

  // Countdown badge text
  const countdownShort = useMemo(() => {
    const rem = Math.max(0, progress.examTargetEpochMillis - nowMillis);
    const d = Math.floor(rem / 86_400_000);
    const h = Math.floor((rem % 86_400_000) / 3_600_000);
    const m = Math.floor((rem % 3_600_000) / 60_000);
    const s = Math.floor((rem % 60_000) / 1000);
    return `${d}d ${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }, [progress.examTargetEpochMillis, nowMillis]);

  const handleCompleteLesson = useCallback(
    ({
      lessonId,
      stars,
      accuracy,
      minutes,
      xp,
    }: {
      lessonId: string;
      unitId: number;
      stars: number;
      accuracy: number;
      minutes: number;
      xp: number;
    }) => {
      const today = getLocalEpochDay();
      mutateProgress((prev) => {
        const practicedBeforeToday = prev.lastCompletedEpochDay === today;
        const nextStreak = practicedBeforeToday ? prev.currentStreak : prev.currentStreak + 1;
        const prevStars = prev.completedLessonStars[lessonId] || 0;
        const focusCleaned =
          accuracy >= 0.78
            ? prev.focusLessonIds.filter((id) => id !== lessonId)
            : Array.from(new Set([...prev.focusLessonIds, lessonId]));

        return {
          ...prev,
          totalXp: prev.totalXp + xp,
          weeklyXp: prev.weeklyXp + xp,
          currentStreak: nextStreak,
          longestStreak: Math.max(prev.longestStreak, nextStreak),
          lastCompletedEpochDay: today,
          todayCompletedMinutes: prev.todayCompletedMinutes + minutes,
          todayEpochDay: today,
          isMiloFrozen: false,
          gems: prev.gems + stars * 10,
          completedLessonStars: {
            ...prev.completedLessonStars,
            [lessonId]: Math.max(prevStars, stars),
          },
          lessonAttemptAccuracy: {
            ...prev.lessonAttemptAccuracy,
            [lessonId]: accuracy,
          },
          focusLessonIds: focusCleaned,
          activeStudyEpochDays: Array.from(new Set([...prev.activeStudyEpochDays, today])),
        };
      });
    },
    [mutateProgress]
  );

  const handleCompleteAssessment = useCallback(
    ({
      scorePercent,
      xpEarned,
      unitTestOutId,
      unitMiniTestId,
      isMilestones,
    }: {
      scorePercent: number;
      xpEarned: number;
      unitTestOutId?: number;
      unitMiniTestId?: number;
      isMilestones?: boolean;
    }) => {
      const today = getLocalEpochDay();
      mutateProgress((prev) => {
        const practicedBeforeToday = prev.lastCompletedEpochDay === today;
        const nextStreak = practicedBeforeToday ? prev.currentStreak : prev.currentStreak + 1;
        const testedOut =
          unitTestOutId && scorePercent >= 80
            ? Array.from(new Set([...prev.testedOutUnits, unitTestOutId]))
            : prev.testedOutUnits;
        const unitAcc = unitMiniTestId
          ? { ...prev.unitAccuracy, [unitMiniTestId]: scorePercent / 100 }
          : prev.unitAccuracy;
        const bestMile = isMilestones
          ? Math.max(prev.bestMilestonesPercent ?? 0, scorePercent)
          : prev.bestMilestonesPercent;

        return {
          ...prev,
          totalXp: prev.totalXp + xpEarned,
          weeklyXp: prev.weeklyXp + xpEarned,
          currentStreak: nextStreak,
          longestStreak: Math.max(prev.longestStreak, nextStreak),
          lastCompletedEpochDay: today,
          todayEpochDay: today,
          isMiloFrozen: false,
          gems: prev.gems + (scorePercent >= 80 ? 25 : 10),
          testedOutUnits: testedOut,
          unitAccuracy: unitAcc,
          bestMilestonesPercent: bestMile,
          hasCompletedPlacement:
            !unitTestOutId && !unitMiniTestId && !isMilestones ? true : prev.hasCompletedPlacement,
          activeStudyEpochDays: Array.from(new Set([...prev.activeStudyEpochDays, today])),
        };
      });
    },
    [mutateProgress]
  );

  const handleBuyFreeze = useCallback(() => {
    if (progress.streakFreezes >= 2 || progress.gems < 100) return false;
    mutateProgress((prev) => {
      if (prev.streakFreezes >= 2 || prev.gems < 100) return prev;
      return {
        ...prev,
        gems: prev.gems - 100,
        streakFreezes: prev.streakFreezes + 1,
      };
    });
    return true;
  }, [progress.streakFreezes, progress.gems, mutateProgress]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--milo-bg)]">
        <div className="text-center space-y-3">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
          <p className="text-sm font-bold text-[var(--milo-text-secondary)]">
            Loading MiloMath Studio...
          </p>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--milo-bg)] p-6">
        <div className="milo-card max-w-md rounded-3xl p-6 text-center space-y-3">
          <p className="text-base font-extrabold text-rose-400">Could not load math data</p>
          <p className="text-xs text-[var(--milo-text-secondary)]">{loadError}</p>
        </div>
      </div>
    );
  }

  const navItems: { id: TabId; label: string; Icon: typeof Compass }[] = [
    { id: 'path', label: 'Path', Icon: Compass },
    { id: 'practice', label: 'Practice', Icon: Dumbbell },
    { id: 'tests', label: 'Tests', Icon: ClipboardCheck },
    { id: 'leagues', label: 'Leagues', Icon: Trophy },
    { id: 'settings', label: 'Settings', Icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[var(--milo-bg)] text-[var(--milo-text)]">
      {/* Demo Mode Top Banner */}
      {isDemoMode && (
        <div className="sticky top-0 z-40 flex items-center justify-between gap-3 bg-amber-400 px-4 py-2 text-xs font-extrabold text-slate-950">
          <span>DEMO MODE ON • Nothing is saved to cookies (Real progress is safe)</span>
          <button
            type="button"
            onClick={() => setDemoProgress(null)}
            className="rounded-full bg-slate-950 px-3 py-1 text-white"
          >
            Exit Demo
          </button>
        </div>
      )}

      {/* Modals */}
      {showCourseModal && (
        <CourseSchoolModal
          courses={courses}
          schools={schools}
          activeCourseId={progress.activeCourseId}
          selectedSchoolId={progress.selectedSchoolId}
          onSelectCourse={(cid) => mutateProgress((p) => ({ ...p, activeCourseId: cid }))}
          onSelectSchool={(sid, applyCourse) => {
            const sch = schools.find((s) => s.id === sid);
            mutateProgress((p) => ({
              ...p,
              selectedSchoolId: sid,
              activeCourseId: applyCourse && sch ? sch.defaultCourseId : p.activeCourseId,
              examEpochDay: sch ? sch.defaultExamEpochDay : p.examEpochDay,
              examTargetEpochMillis: sch ? sch.defaultExamTargetMillis : p.examTargetEpochMillis,
            }));
          }}
          onClose={() => setShowCourseModal(false)}
        />
      )}

      {showStreakModal && (
        <StreakVaultModal
          progress={progress}
          pace={pace}
          schoolName={selectedSchool?.name || 'Local School'}
          onBuyFreeze={handleBuyFreeze}
          onSetTripMode={(enabled, days) => {
            const today = getLocalEpochDay();
            mutateProgress((p) => ({
              ...p,
              tripModeEnabled: enabled,
              tripModeEndEpochDay: enabled ? today + days : null,
            }));
          }}
          onToggleAutoBreak={(enabled) =>
            mutateProgress((p) => ({ ...p, autoSchoolBreakTravelEnabled: enabled }))
          }
          onClose={() => setShowStreakModal(false)}
        />
      )}

      {showRestoreModal && (
        <RestoreSyncModal
          progress={progress}
          onRestoreSnapshot={(incoming, mode) => {
            if (isDemoMode) setDemoProgress(null);
            setRealProgress((curr) => {
              const next = mode === 'merge' ? mergeProgressSnapshots(curr, incoming) : incoming;
              const { saved, cookieChunks: chunks } = saveProgressToVault(next);
              setCookieChunks(chunks);
              return saved;
            });
          }}
          onClose={() => setShowRestoreModal(false)}
        />
      )}

      {showCountdownModal && (
        <CountdownCalendarModal
          school={selectedSchool}
          examTargetMillis={progress.examTargetEpochMillis}
          onClose={() => setShowCountdownModal(false)}
        />
      )}

      <div className="mx-auto flex max-w-6xl">
        {/* Desktop Sidebar */}
        <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-[var(--milo-border)] bg-[var(--milo-surface)] p-4 md:flex">
          <div className="flex items-center gap-2.5 px-2 py-2">
            <img
              src={`${import.meta.env.BASE_URL || './'}milo/milo_art_happy.png`}
              alt="MiloMath"
              className="h-9 w-9 rounded-xl border border-blue-400/50 object-cover"
            />
            <div>
              <div className="text-base font-extrabold tracking-tight">MiloMath</div>
              <div className="text-[11px] font-bold text-blue-400">Studio Edition</div>
            </div>
          </div>

          <nav className="mt-6 flex-1 space-y-1.5">
            {navItems.map(({ id, label, Icon }) => {
              const active = tab === id && !activeSession;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setActiveSession(null);
                    setTab(id);
                  }}
                  className={`flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-extrabold transition ${
                    active
                      ? 'bg-blue-600/20 text-blue-300 border border-blue-500/40'
                      : 'text-[var(--milo-text-secondary)] hover:bg-[var(--milo-surface-elevated)]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => setShowRestoreModal(true)}
            className="mt-auto flex items-center justify-center gap-2 rounded-2xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-2.5 text-xs font-extrabold text-emerald-300 hover:bg-emerald-500/25"
          >
            <KeyRound className="h-4 w-4" />
            Save / Restore Code
          </button>
        </aside>

        {/* Main Column */}
        <div className="flex-1 min-w-0 pb-24 md:pb-10">
          {/* Sticky Top Stat Bar */}
          <header className="sticky top-0 z-30 border-b border-[var(--milo-border)] bg-[var(--milo-surface)]/95 backdrop-blur-md">
            <div className="flex items-center justify-between gap-2 overflow-x-auto px-4 py-2.5">
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowStreakModal(true)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3 py-1 text-xs font-extrabold"
                >
                  {progress.isMiloFrozen ? (
                    <Snowflake className="h-3.5 w-3.5 text-cyan-400" />
                  ) : pace.isTripMode ? (
                    <Luggage className="h-3.5 w-3.5 text-purple-400" />
                  ) : (
                    <Flame className="h-3.5 w-3.5 text-orange-400" />
                  )}
                  {progress.currentStreak}
                </button>

                <button
                  type="button"
                  onClick={() => setShowStreakModal(true)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3 py-1 text-xs font-extrabold"
                >
                  <Gem className="h-3.5 w-3.5 text-cyan-400" />
                  {progress.gems}
                </button>

                <button
                  type="button"
                  onClick={() => setShowStreakModal(true)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3 py-1 text-xs font-extrabold"
                >
                  <Shield className="h-3.5 w-3.5 text-blue-400" />
                  {progress.streakFreezes}/2
                </button>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowCourseModal(true)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/50 bg-blue-500/15 px-3 py-1 text-xs font-extrabold text-blue-300 hover:bg-blue-500/25"
                >
                  <School className="h-3.5 w-3.5" />
                  {activeCourse?.shortTitle || 'Course'} • {selectedSchool?.shortCode || 'School'}
                </button>

                <button
                  type="button"
                  onClick={() => setShowCountdownModal(true)}
                  className="font-mono-math inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/15 px-3 py-1 text-xs font-extrabold text-amber-300"
                >
                  <Clock className="h-3.5 w-3.5" />
                  {countdownShort}
                </button>

                <button
                  type="button"
                  onClick={() => setShowRestoreModal(true)}
                  title="Cross-device Restore Code"
                  className="inline-flex items-center gap-1 rounded-full border border-emerald-500/50 bg-emerald-500/15 px-2.5 py-1 text-xs font-extrabold text-emerald-300 md:hidden"
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  Sync
                </button>
              </div>
            </div>
          </header>

          {/* Content Container */}
          <main className="mx-auto max-w-4xl p-4 sm:p-6">
            {activeSession ? (
              <LessonPlayer
                session={activeSession}
                allLessons={allLessons}
                onCompleteLesson={handleCompleteLesson}
                onCompleteAssessment={handleCompleteAssessment}
                onSaveDrawing={(drawing) =>
                  mutateProgress((p) => ({
                    ...p,
                    savedDrawings: [drawing, ...p.savedDrawings].slice(0, 20),
                  }))
                }
                onExit={() => setActiveSession(null)}
              />
            ) : (
              <>
                {tab === 'path' && (
                  <PathPage
                    course={activeCourse}
                    units={units}
                    progress={progress}
                    pace={pace}
                    onStartDailyGoal={() => {
                      const lessons = buildDailyLessons(units, progress, 2);
                      if (lessons.length > 0) {
                        setActiveSession({ kind: 'lesson', lessons, isDaily: true });
                      }
                    }}
                    onStartPlacement={() => {
                      const qs = buildPlacementQuestions(units);
                      if (qs.length > 0) {
                        setActiveSession({
                          kind: 'assessment',
                          title: `${activeCourse?.shortTitle || 'Course'} Placement`,
                          badgeText: 'PLACEMENT',
                          questions: qs,
                          isGradedTest: true,
                        });
                      }
                    }}
                    onOpenLesson={(lesson) =>
                      setActiveSession({ kind: 'lesson', lessons: [lesson], isDaily: false })
                    }
                    onStartUnitTestOut={(unit) => {
                      setActiveSession({
                        kind: 'assessment',
                        title: `Test Out: ${unit.title}`,
                        badgeText: 'TEST OUT',
                        questions: unit.testOutQuestions,
                        isGradedTest: true,
                        unitTestOutId: unit.id,
                      });
                    }}
                    onStartUnitMiniTest={(unit) => {
                      setActiveSession({
                        kind: 'assessment',
                        title: `Mini-Test: ${unit.title}`,
                        badgeText: 'MINI-TEST',
                        questions: unit.miniTestQuestions,
                        isGradedTest: false,
                        unitMiniTestId: unit.id,
                      });
                    }}
                  />
                )}

                {tab === 'practice' && (
                  <PracticePage
                    units={units}
                    progress={progress}
                    onOpenLesson={(lesson) =>
                      setActiveSession({ kind: 'lesson', lessons: [lesson], isDaily: false })
                    }
                    onStartUnlimited={(unitIdFilter) => {
                      const pool = buildUnlimitedPool(units, unitIdFilter);
                      if (pool.length > 0) {
                        setActiveSession({
                          kind: 'assessment',
                          title: 'Unlimited Practice Mix',
                          badgeText: 'UNLIMITED',
                          questions: pool.slice(0, 15),
                          isGradedTest: false,
                        });
                      }
                    }}
                  />
                )}

                {tab === 'tests' && (
                  <TestsPage
                    course={activeCourse}
                    units={units}
                    progress={progress}
                    onStartPlacement={() => {
                      const qs = buildPlacementQuestions(units);
                      if (qs.length > 0) {
                        setActiveSession({
                          kind: 'assessment',
                          title: `${activeCourse?.shortTitle || 'Course'} Placement`,
                          badgeText: 'PLACEMENT',
                          questions: qs,
                          isGradedTest: true,
                        });
                      }
                    }}
                    onStartWeeklyCumulative={() => {
                      const qs = buildWeeklyCumulativeQuestions(units, progress);
                      if (qs.length > 0) {
                        setActiveSession({
                          kind: 'assessment',
                          title: 'Weekly Cumulative Review',
                          badgeText: 'CUMULATIVE',
                          questions: qs,
                          isGradedTest: false,
                        });
                      }
                    }}
                    onStartFinalExam={() => {
                      const qs = buildFinalExamQuestions(units);
                      if (qs.length > 0) {
                        setActiveSession({
                          kind: 'assessment',
                          title: `${activeCourse?.examLabel || 'Final Exam'}`,
                          badgeText: 'EXAM',
                          questions: qs,
                          isGradedTest: true,
                          isMilestones: true,
                        });
                      }
                    }}
                    onStartUnitMiniTest={(unit) =>
                      setActiveSession({
                        kind: 'assessment',
                        title: `Mini-Test: ${unit.title}`,
                        badgeText: 'MINI-TEST',
                        questions: unit.miniTestQuestions,
                        isGradedTest: false,
                        unitMiniTestId: unit.id,
                      })
                    }
                    onStartUnitTestOut={(unit) =>
                      setActiveSession({
                        kind: 'assessment',
                        title: `Test Out: ${unit.title}`,
                        badgeText: 'TEST OUT',
                        questions: unit.testOutQuestions,
                        isGradedTest: true,
                        unitTestOutId: unit.id,
                      })
                    }
                  />
                )}

                {tab === 'leagues' && <LeaguesPage progress={progress} />}

                {tab === 'settings' && (
                  <SettingsPage
                    progress={progress}
                    course={activeCourse}
                    school={selectedSchool}
                    pace={pace}
                    cookieChunks={cookieChunks}
                    isDemoMode={isDemoMode}
                    onSetDemoMode={(enabled) =>
                      setDemoProgress(enabled ? createDefaultProgressSnapshot() : null)
                    }
                    onOpenCourseSchoolPicker={() => setShowCourseModal(true)}
                    onOpenRestoreModal={() => setShowRestoreModal(true)}
                    onToggleAutoBreak={(enabled) =>
                      mutateProgress((p) => ({ ...p, autoSchoolBreakTravelEnabled: enabled }))
                    }
                    onSetThemePref={(pref) =>
                      mutateProgress((p) => ({ ...p, darkThemePref: pref }))
                    }
                    onUpdateExamDate={(isoDate) => {
                      const [y, m, d] = isoDate.split('-').map(Number);
                      if (!y || !m || !d) return;
                      const epochDay = Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
                      const epochMs = Date.UTC(y, m - 1, d, 13, 15, 0);
                      mutateProgress((p) => ({
                        ...p,
                        examEpochDay: epochDay,
                        examTargetEpochMillis: epochMs,
                      }));
                    }}
                    onRetakePlacement={() => {
                      const qs = buildPlacementQuestions(units);
                      if (qs.length > 0) {
                        setActiveSession({
                          kind: 'assessment',
                          title: `${activeCourse?.shortTitle || 'Course'} Placement`,
                          badgeText: 'PLACEMENT',
                          questions: qs,
                          isGradedTest: true,
                        });
                      }
                    }}
                  />
                )}
              </>
            )}
          </main>
        </div>
      </div>

      {/* Mobile Bottom Nav */}
      {!activeSession && (
        <nav className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-[var(--milo-border)] bg-[var(--milo-surface)]/95 px-2 py-2 backdrop-blur-md md:hidden">
          {navItems.map(({ id, label, Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`flex flex-col items-center gap-0.5 rounded-xl px-3 py-1 text-[11px] font-extrabold ${
                  active ? 'text-blue-400' : 'text-[var(--milo-text-muted)]'
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            );
          })}
        </nav>
      )}
    </div>
  );
}
export default App;
