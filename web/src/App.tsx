import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ClipboardCheck,
  Clock,
  Cloud,
  Compass,
  Dumbbell,
  Flame,
  Gamepad2,
  Gem,
  Luggage,
  School,
  Settings,
  Shield,
  ShoppingBag,
  Snowflake,
  Trophy,
} from 'lucide-react';
import { AuthOnboarding } from './components/AuthOnboarding';
import { LessonPlayer, type ActivePlayerSession } from './components/LessonPlayer';
import { CountdownCalendarModal, CourseSchoolModal, StreakVaultModal } from './components/Modals';
import {
  equipShopItem,
  fetchMe,
  isCloudConfigured,
  loginAccount,
  purchaseShopItem,
  pushProgressToCloud,
  registerAccount,
  spendArcadeGems,
} from './engine/apiClient';
import { MiloRealtimeClient, type WsConnectionStatus } from './engine/realtimeClient';
import { getShopItem } from './engine/shopCatalog';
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
  clearStoredAuthToken,
  createDefaultProgressSnapshot,
  getLocalEpochDay,
  getStoredAuthToken,
  loadProgressFromVault,
  mergeProgressSnapshots,
  saveProgressToVault,
  setStoredAuthToken,
} from './engine/storage';
import { ArcadePage } from './pages/ArcadePage';
import { LeaguesPage } from './pages/LeaguesPage';
import { PathPage } from './pages/PathPage';
import { PracticePage } from './pages/PracticePage';
import { SettingsPage } from './pages/SettingsPage';
import { ShopPage } from './pages/ShopPage';
import { TestsPage } from './pages/TestsPage';
import type { CourseSpec, SchoolProfile, UnitSpec, UserProgressSnapshot } from './types/models';

type TabId = 'path' | 'practice' | 'arcade' | 'tests' | 'leagues' | 'shop' | 'settings';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function App() {
  const [realProgress, setRealProgress] = useState<UserProgressSnapshot>(() =>
    loadProgressFromVault()
  );
  const [demoProgress, setDemoProgress] = useState<UserProgressSnapshot | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(() => getStoredAuthToken());
  const [currentUserId, setCurrentUserId] = useState<number>(0);
  const [showAuthScreen, setShowAuthScreen] = useState<boolean>(() => !getStoredAuthToken());

  const [courses, setCourses] = useState<CourseSpec[]>([]);
  const [schools, setSchools] = useState<SchoolProfile[]>([]);
  const [units, setUnits] = useState<UnitSpec[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [tab, setTab] = useState<TabId>('path');
  const [arcadeInitialMode, setArcadeInitialMode] = useState<
    'hub' | 'snow_rider' | 'milo_quest' | 'math_chess' | 'tower_defense' | 'multiplayer'
  >('hub');
  const [activeSession, setActiveSession] = useState<ActivePlayerSession | null>(null);

  const [showCourseModal, setShowCourseModal] = useState(false);
  const [showStreakModal, setShowStreakModal] = useState(false);
  const [showCountdownModal, setShowCountdownModal] = useState(false);
  const [nowMillis, setNowMillis] = useState(() => Date.now());

  const [deferredInstallPrompt, setDeferredInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalledPwa, setIsInstalledPwa] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return Boolean(window.matchMedia?.('(display-mode: standalone)').matches);
  });

  const realtime = useMemo(() => new MiloRealtimeClient(), []);
  const [wsStatus, setWsStatus] = useState<WsConnectionStatus>('offline');

  const isDemoMode = demoProgress !== null;
  const progress = demoProgress ?? realProgress;
  const cloudConfigured = isCloudConfigured();

  // Live 1s countdown clock tick
  useEffect(() => {
    const t = setInterval(() => setNowMillis(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  // PWA install prompt listener
  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredInstallPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setIsInstalledPwa(true);
      setDeferredInstallPrompt(null);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  // Connect live WebSocket whenever signed in
  useEffect(() => {
    const unsub = realtime.subscribeStatus(setWsStatus);
    if (authToken && !isDemoMode && cloudConfigured) {
      realtime.connect(authToken);
    } else {
      realtime.disconnect();
    }
    return () => {
      unsub();
    };
  }, [realtime, authToken, isDemoMode, cloudConfigured]);

  // Theme class + unlocked Gem Shop theme attribute
  useEffect(() => {
    const root = document.documentElement;
    const prefersLight =
      typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: light)').matches;
    const useLight =
      progress.darkThemePref === false || (progress.darkThemePref === null && prefersLight);
    if (useLight) root.classList.add('light');
    else root.classList.remove('light');
    root.dataset.miloTheme = progress.equippedThemeId || 'midnight_cobalt';
  }, [progress.darkThemePref, progress.equippedThemeId]);

  // Initial load: catalog, schools, cloud account check, and course units
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { courses: cList, schools: sList } = await fetchCatalogAndSchools();
        if (cancelled) return;
        setCourses(cList);
        setSchools(sList);

        let working = realProgress;
        const storedTok = getStoredAuthToken();
        if (storedTok && cloudConfigured) {
          try {
            const me = await fetchMe(storedTok);
            if (!cancelled) {
              setCurrentUserId(me.user.id);
              working = saveProgressToVault(mergeProgressSnapshots(working, me.progress));
              setRealProgress(working);
              setShowAuthScreen(false);
            }
          } catch {
            // Token expired or invalid: prompt sign in calmly
            if (!cancelled) {
              clearStoredAuthToken();
              setAuthToken(null);
              setShowAuthScreen(true);
            }
          }
        }

        const activeSchool = sList.find((s) => s.id === working.selectedSchoolId) || sList[0];
        const normalized = normalizeProgressForDay(working, activeSchool);
        if (
          normalized.todayEpochDay !== working.todayEpochDay ||
          normalized.isMiloFrozen !== working.isMiloFrozen
        ) {
          working = saveProgressToVault(normalized);
          if (!cancelled) setRealProgress(working);
        }

        const cUnits = await fetchCourseUnits(working.activeCourseId);
        if (!cancelled) {
          setUnits(cUnits);
          setLoading(false);
        }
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
        const saved = saveProgressToVault(next);
        if (authToken && cloudConfigured) {
          pushProgressToCloud(authToken, saved)
            .then((cloudRes) => {
              setRealProgress((curr) =>
                curr.saveRevision <= cloudRes.progress.saveRevision
                  ? saveProgressToVault(mergeProgressSnapshots(curr, cloudRes.progress))
                  : curr
              );
            })
            .catch(() => {});
        }
        return saved;
      });
    },
    [isDemoMode, authToken, cloudConfigured]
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
  const arcadePool = useMemo(() => buildUnlimitedPool(units, null), [units]);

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
      isPlacement,
    }: {
      scorePercent: number;
      xpEarned: number;
      unitTestOutId?: number;
      unitMiniTestId?: number;
      isMilestones?: boolean;
      isPlacement?: boolean;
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
          hasCompletedPlacement: isPlacement ? true : prev.hasCompletedPlacement,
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
        <div className="space-y-3 text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#2563EB] border-t-transparent" />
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
        <div className="milo-card max-w-md space-y-3 rounded-3xl p-6 text-center">
          <p className="text-base font-extrabold text-[#EF4444]">Could not load math data</p>
          <p className="text-xs text-[var(--milo-text-secondary)]">{loadError}</p>
        </div>
      </div>
    );
  }

  if (showAuthScreen && !isDemoMode) {
    return (
      <AuthOnboarding
        courses={courses}
        schools={schools}
        cloudAvailable={cloudConfigured}
        onLogin={async (username, password) => {
          const auth = await loginAccount(username, password);
          setStoredAuthToken(auth.token);
          setAuthToken(auth.token);
          setCurrentUserId(auth.user.id);
          const merged = saveProgressToVault(auth.progress);
          setRealProgress(merged);
          setShowAuthScreen(false);
        }}
        onRegister={async (payload) => {
          const auth = await registerAccount({
            ...payload,
            initialProgress: realProgress,
          });
          setStoredAuthToken(auth.token);
          setAuthToken(auth.token);
          setCurrentUserId(auth.user.id);
          const merged = saveProgressToVault(auth.progress);
          setRealProgress(merged);
          setShowAuthScreen(false);
        }}
        onStartDemo={() => {
          setDemoProgress(createDefaultProgressSnapshot());
          setShowAuthScreen(false);
        }}
      />
    );
  }

  const navItems: { id: TabId; label: string; Icon: typeof Compass }[] = [
    { id: 'path', label: 'Path', Icon: Compass },
    { id: 'practice', label: 'Practice', Icon: Dumbbell },
    { id: 'arcade', label: 'Arcade', Icon: Gamepad2 },
    { id: 'tests', label: 'Tests', Icon: ClipboardCheck },
    { id: 'leagues', label: 'Leagues', Icon: Trophy },
    { id: 'shop', label: 'Shop', Icon: ShoppingBag },
    { id: 'settings', label: 'Settings', Icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[var(--milo-bg)] text-[var(--milo-text)]">
      {isDemoMode && (
        <div className="sticky top-0 z-40 flex items-center justify-between gap-3 bg-[#F59E0B] px-4 py-2 text-xs font-extrabold text-slate-950">
          <span>DEMO MODE ON • Nothing is saved to your account</span>
          <button
            type="button"
            onClick={() => {
              setDemoProgress(null);
              if (!authToken) setShowAuthScreen(true);
            }}
            className="rounded-full bg-slate-950 px-3 py-1 text-white"
          >
            Exit Demo
          </button>
        </div>
      )}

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
              className="h-9 w-9 rounded-xl border border-[#38BDF8]/50 object-cover"
            />
            <div>
              <div className="text-base font-extrabold tracking-tight">MiloMath</div>
              <div className="text-[11px] font-bold text-[#38BDF8]">
                {progress.displayName || 'Studio'}
              </div>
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
                    if (id === 'arcade') setArcadeInitialMode('hub');
                    setTab(id);
                  }}
                  className={`flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-extrabold transition ${
                    active
                      ? 'border border-[#2563EB]/40 bg-[#2563EB]/20 text-[#93C5FD]'
                      : 'text-[var(--milo-text-secondary)] hover:bg-[var(--milo-surface-elevated)]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </button>
              );
            })}
          </nav>

          <div className="mt-auto rounded-2xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3 py-2.5 text-xs font-bold">
            <div className="flex items-center gap-1.5 text-[#34D399]">
              <Cloud className="h-3.5 w-3.5" />
              {authToken ? `@${progress.accountUsername || 'synced'}` : 'Guest Demo'}
            </div>
          </div>
        </aside>

        {/* Main Column */}
        <div className="min-w-0 flex-1 pb-24 md:pb-10">
          <header className="sticky top-0 z-30 border-b border-[var(--milo-border)] bg-[var(--milo-surface)]/95 backdrop-blur-md">
            <div className="flex items-center justify-between gap-2 overflow-x-auto px-4 py-2.5">
              <div className="flex shrink-0 items-center gap-2">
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
                  onClick={() => {
                    setActiveSession(null);
                    setTab('shop');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3 py-1 text-xs font-extrabold hover:border-cyan-400"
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

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowCourseModal(true)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#2563EB]/50 bg-[#2563EB]/15 px-3 py-1 text-xs font-extrabold text-[#93C5FD] hover:bg-[#2563EB]/25"
                >
                  <School className="h-3.5 w-3.5" />
                  {activeCourse?.shortTitle || 'Course'} • {selectedSchool?.shortCode || 'School'}
                </button>

                <button
                  type="button"
                  onClick={() => setShowCountdownModal(true)}
                  className="font-mono-math inline-flex items-center gap-1.5 rounded-full border border-[#F59E0B]/40 bg-[#F59E0B]/15 px-3 py-1 text-xs font-extrabold text-[#FCD34D]"
                >
                  <Clock className="h-3.5 w-3.5" />
                  {countdownShort}
                </button>
              </div>
            </div>
          </header>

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
                          isPlacement: true,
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
                    onClaimChest={(chestId, gems) => {
                      mutateProgress((p) => {
                        if (p.claimedChestIds.includes(chestId)) return p;
                        return {
                          ...p,
                          gems: p.gems + gems,
                          claimedChestIds: [...p.claimedChestIds, chestId],
                        };
                      });
                    }}
                  />
                )}

                {tab === 'arcade' && (
                  <ArcadePage
                    key={arcadeInitialMode}
                    course={activeCourse}
                    units={units}
                    progress={progress}
                    currentUserId={currentUserId}
                    questionPool={arcadePool}
                    authToken={isDemoMode ? null : authToken}
                    realtime={realtime}
                    wsStatus={wsStatus}
                    initialMode={arcadeInitialMode}
                    onLocalReward={(xp, gems) =>
                      mutateProgress((p) => ({
                        ...p,
                        totalXp: p.totalXp + xp,
                        weeklyXp: p.weeklyXp + xp,
                        gems: p.gems + gems,
                      }))
                    }
                    onSyncServerProgress={(next) => {
                      const saved = saveProgressToVault(next);
                      setRealProgress(saved);
                    }}
                    onSpendGems={async (amount, reason) => {
                      if (progress.gems < amount) {
                        throw new Error(`Need ${amount} Gems (you have ${progress.gems}).`);
                      }
                      if (authToken && !isDemoMode && cloudConfigured) {
                        const updated = await spendArcadeGems(authToken, amount, reason);
                        const saved = saveProgressToVault(updated);
                        setRealProgress(saved);
                        return;
                      }
                      mutateProgress((p) => {
                        if (p.gems < amount) return p;
                        return { ...p, gems: p.gems - amount };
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
                          isPlacement: true,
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

                {tab === 'leagues' && (
                  <LeaguesPage
                    progress={progress}
                    authToken={isDemoMode ? null : authToken}
                    onJumpToMultiplayer={() => {
                      setArcadeInitialMode('multiplayer');
                      setTab('arcade');
                    }}
                  />
                )}

                {tab === 'shop' && (
                  <ShopPage
                    progress={progress}
                    isSignedIn={Boolean(authToken)}
                    isDemoMode={isDemoMode}
                    onPurchaseItem={async (itemId) => {
                      if (authToken && !isDemoMode && cloudConfigured) {
                        const updated = await purchaseShopItem(authToken, itemId);
                        const saved = saveProgressToVault(updated);
                        setRealProgress(saved);
                        return;
                      }
                      const item = getShopItem(itemId);
                      if (!item) throw new Error('Item not found.');
                      if (progress.gems < item.cost) {
                        throw new Error(`Need ${item.cost} Gems (you have ${progress.gems}).`);
                      }
                      mutateProgress((p) => {
                        if (item.category === 'powerup' && item.id === 'streak_freeze') {
                          if (p.streakFreezes >= 2) return p;
                          return {
                            ...p,
                            gems: p.gems - item.cost,
                            streakFreezes: p.streakFreezes + 1,
                          };
                        }
                        if (p.ownedItems.includes(item.id) || p.gems < item.cost) return p;
                        return {
                          ...p,
                          gems: p.gems - item.cost,
                          ownedItems: [...p.ownedItems, item.id],
                          equippedThemeId: item.category === 'theme' ? item.id : p.equippedThemeId,
                          equippedCharacterId:
                            item.category === 'character' ? item.id : p.equippedCharacterId,
                          equippedSledId: item.category === 'sled' ? item.id : p.equippedSledId,
                        };
                      });
                    }}
                    onEquipItem={async (category, itemId) => {
                      if (authToken && !isDemoMode && cloudConfigured) {
                        const updated = await equipShopItem(authToken, category, itemId);
                        const saved = saveProgressToVault(updated);
                        setRealProgress(saved);
                        return;
                      }
                      mutateProgress((p) => ({
                        ...p,
                        equippedThemeId: category === 'theme' ? itemId : p.equippedThemeId,
                        equippedCharacterId:
                          category === 'character' ? itemId : p.equippedCharacterId,
                        equippedSledId: category === 'sled' ? itemId : p.equippedSledId,
                      }));
                    }}
                  />
                )}

                {tab === 'settings' && (
                  <SettingsPage
                    progress={progress}
                    course={activeCourse}
                    school={selectedSchool}
                    pace={pace}
                    isDemoMode={isDemoMode}
                    isSignedIn={Boolean(authToken)}
                    onSetDemoMode={(enabled) =>
                      setDemoProgress(enabled ? createDefaultProgressSnapshot() : null)
                    }
                    onSignOut={() => {
                      clearStoredAuthToken();
                      setAuthToken(null);
                      setDemoProgress(null);
                      setShowAuthScreen(true);
                    }}
                    onUpdateProfile={(displayName, gradeLevelLabel, dailyGoalMinutes) =>
                      mutateProgress((p) => ({
                        ...p,
                        displayName,
                        gradeLevelLabel,
                        dailyGoalMinutes,
                      }))
                    }
                    onOpenCourseSchoolPicker={() => setShowCourseModal(true)}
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
                          isPlacement: true,
                        });
                      }
                    }}
                    canInstallPwa={Boolean(deferredInstallPrompt)}
                    isInstalledPwa={isInstalledPwa}
                    onInstallPwa={async () => {
                      if (!deferredInstallPrompt) return;
                      await deferredInstallPrompt.prompt();
                      const res = await deferredInstallPrompt.userChoice;
                      if (res.outcome === 'accepted') {
                        setIsInstalledPwa(true);
                        setDeferredInstallPrompt(null);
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
        <nav className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around overflow-x-auto border-t border-[var(--milo-border)] bg-[var(--milo-surface)]/95 px-1 py-1.5 backdrop-blur-md md:hidden">
          {navItems.map(({ id, label, Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  if (id === 'arcade') setArcadeInitialMode('hub');
                  setTab(id);
                }}
                className={`flex shrink-0 flex-col items-center gap-0.5 rounded-xl px-2 py-1 text-[10px] font-extrabold ${
                  active ? 'text-[#38BDF8]' : 'text-[var(--milo-text-muted)]'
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
