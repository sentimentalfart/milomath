import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ClipboardCheck,
  Clock,
  Cloud,
  Compass,
  Download,
  Dumbbell,
  Flame,
  Gamepad2,
  Gem,
  Luggage,
  Menu,
  MessageCircle,
  RefreshCw,
  School,
  Settings,
  Shield,
  ShoppingBag,
  Snowflake,
  Trophy,
  WifiOff,
  X,
} from 'lucide-react';
import { AuthOnboarding } from './components/AuthOnboarding';
import { type ChatTarget } from './components/FriendlyChat';
import { LessonPlayer, type ActivePlayerSession } from './components/LessonPlayer';
import { CountdownCalendarModal, CourseSchoolModal, StreakVaultModal } from './components/Modals';
import {
  ApiError,
  equipShopItem,
  fetchChatMessages,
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
import { soundFx } from './engine/soundFx';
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
  ageDifficultyLabel,
  ARCADE_STREAK_MATH_TARGET,
  clearStoredAuthToken,
  courseIdForAge,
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
import type {
  ChatMessageItem,
  CourseSpec,
  LessonSpec,
  SchoolProfile,
  UnitSpec,
  UserProgressSnapshot,
  WaygroundGameProgress,
} from './types/models';

type TabId = 'path' | 'practice' | 'arcade' | 'tests' | 'leagues' | 'shop' | 'settings';

const DEMO_LESSON: LessonSpec = {
  id: 'demo_preview_1',
  unitId: 0,
  orderIndex: 1,
  title: 'MiloMath Preview: Two-Step Equations',
  subtitle: 'Try 1 short 3-question preview before signing in with an invite code.',
  standardCode: 'DEMO.7.EE.4',
  estimatedMinutes: 2,
  ixlSkillName: 'Solve two-step equations',
  ixlUrl: 'https://www.ixl.com/math',
  allowCalculator: false,
  watchExampleTitle: 'Watch First: Solve 2x + 3 = 11',
  watchExampleSteps: [
    {
      mathLine: '2x + 3 = 11',
      coachSpeech: 'We want x by itself. First undo + 3 by subtracting 3 from both sides.',
      highlightNote: 'Subtract 3',
    },
    {
      mathLine: '2x = 8',
      coachSpeech: 'Next undo multiplying by 2—divide both sides by 2!',
      highlightNote: 'x = 4',
    },
  ],
  miloTipSpeech: 'Undo adding or subtracting first, then divide cleanly!',
  teachSteps: [
    {
      headline: 'Two-Step Equations in Reverse Order',
      body: 'Peel away the loose constant (+ or -) first, then divide or multiply the coefficient.',
      highlightFormula: 'ax + b = c -> ax = c - b -> x = (c - b) / a',
      visualType: 'NONE',
      visualConfig: {},
    },
  ],
  pretestQuestions: [],
  guidedQuestion: {
    id: 'demo_q1',
    unitId: 0,
    lessonId: 'demo_preview_1',
    standardCode: 'DEMO.7.EE.4',
    domain: 'PATTERNING_ALGEBRAIC',
    prompt: 'Solve for x: 3x + 4 = 19',
    kind: 'MULTIPLE_CHOICE',
    choices: ['3', '5', '6', '15'],
    correctAnswer: '5',
    secondaryChoices: [],
    hint1: 'Subtract 4 from 19 first.',
    hint2: '3x = 15, now divide by 3.',
    stepByStepExplanation: ['3x + 4 - 4 = 19 - 4', '3x = 15', 'x = 15 / 3 = 5'],
    visualType: 'NONE',
    visualConfig: {},
    points: 10,
    allowCalculator: false,
  },
  practiceQuestions: [
    {
      id: 'demo_q2',
      unitId: 0,
      lessonId: 'demo_preview_1',
      standardCode: 'DEMO.7.EE.4',
      domain: 'PATTERNING_ALGEBRAIC',
      prompt: 'Solve for y: 4y - 5 = 15',
      kind: 'MULTIPLE_CHOICE',
      choices: ['4', '5', '10', '20'],
      correctAnswer: '5',
      secondaryChoices: [],
      hint1: 'Add 5 to both sides first.',
      hint2: '4y = 20, then divide by 4.',
      stepByStepExplanation: ['4y = 15 + 5 = 20', 'y = 20 / 4 = 5'],
      visualType: 'NONE',
      visualConfig: {},
      points: 10,
      allowCalculator: false,
    },
    {
      id: 'demo_q3',
      unitId: 0,
      lessonId: 'demo_preview_1',
      standardCode: 'DEMO.7.EE.4',
      domain: 'PATTERNING_ALGEBRAIC',
      prompt: 'What is the value of x in 5x + 2 = 27?',
      kind: 'MULTIPLE_CHOICE',
      choices: ['3', '4', '5', '7'],
      correctAnswer: '5',
      secondaryChoices: [],
      hint1: 'Subtract 2 from 27.',
      hint2: 'Divide 25 by 5.',
      stepByStepExplanation: ['5x = 25', 'x = 5'],
      visualType: 'NONE',
      visualConfig: {},
      points: 10,
      allowCalculator: false,
    },
  ],
};

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function App() {
  const [realProgress, setRealProgress] = useState<UserProgressSnapshot>(() =>
    loadProgressFromVault()
  );
  const [demoLessonState, setDemoLessonState] = useState<'idle' | 'playing' | 'completed'>('idle');
  const [authToken, setAuthToken] = useState<string | null>(() => getStoredAuthToken());
  const [currentUserId, setCurrentUserId] = useState<number>(0);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [showAuthScreen, setShowAuthScreen] = useState<boolean>(() => !getStoredAuthToken());
  const [cloudOffline, setCloudOffline] = useState<boolean>(false);
  const [retryingSync, setRetryingSync] = useState<boolean>(false);

  const [courses, setCourses] = useState<CourseSpec[]>([]);
  const [schools, setSchools] = useState<SchoolProfile[]>([]);
  const [units, setUnits] = useState<UnitSpec[]>([]);
  const [ageUnits, setAgeUnits] = useState<UnitSpec[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [tab, setTab] = useState<TabId>('path');
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const [arcadeInitialMode, setArcadeInitialMode] = useState<string>('hub');
  const [activeSession, setActiveSession] = useState<ActivePlayerSession | null>(null);

  const [showCourseModal, setShowCourseModal] = useState(false);
  const [showStreakModal, setShowStreakModal] = useState(false);
  const [showCountdownModal, setShowCountdownModal] = useState(false);
  const [arcadeStreakToast, setArcadeStreakToast] = useState<string | null>(null);
  const [unreadFriendMsgs, setUnreadFriendMsgs] = useState<number>(0);
  const [pendingChatTarget, setPendingChatTarget] = useState<ChatTarget | null>(null);
  const [chatToast, setChatToast] = useState<{
    id: string;
    senderName: string;
    senderUsername: string;
    channelLabel: string;
    preview: string;
    target: ChatTarget;
  } | null>(null);
  const seenNotifIdsRef = useRef<Set<string>>(new Set());
  const pollPrimedRef = useRef<boolean>(false);
  const tabRef = useRef<TabId>('path');
  const [nowMillis, setNowMillis] = useState(() => Date.now());

  const [deferredInstallPrompt, setDeferredInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalledPwa, setIsInstalledPwa] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return Boolean(window.matchMedia?.('(display-mode: standalone)').matches);
  });

  const realtime = useMemo(() => new MiloRealtimeClient(), []);
  const [wsStatus, setWsStatus] = useState<WsConnectionStatus>('offline');

  const progress = realProgress;
  const cloudConfigured = isCloudConfigured();

  // Live 1s countdown clock tick
  useEffect(() => {
    const t = setInterval(() => setNowMillis(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    tabRef.current = tab;
  }, [tab]);

  useEffect(() => {
    if (!arcadeStreakToast) return;
    const t = setTimeout(() => setArcadeStreakToast(null), 5000);
    return () => clearTimeout(t);
  }, [arcadeStreakToast]);

  useEffect(() => {
    if (!chatToast) return;
    const t = setTimeout(() => setChatToast(null), 6500);
    return () => clearTimeout(t);
  }, [chatToast]);

  const notifyFriendMessage = useCallback(
    (msg: ChatMessageItem) => {
      if (!msg || !msg.id) return;
      if (currentUserId > 0 && msg.senderId === currentUserId) return;
      if (msg.channel !== 'dm' && msg.channel !== 'friends' && msg.channel !== 'group') return;

      const mid = String(msg.id);
      if (seenNotifIdsRef.current.has(mid)) return;
      seenNotifIdsRef.current.add(mid);
      if (seenNotifIdsRef.current.size > 300) {
        const first = seenNotifIdsRef.current.values().next().value;
        if (first) seenNotifIdsRef.current.delete(first);
      }

      const isCurrentlyReadingChat =
        tabRef.current === 'leagues' && (typeof document === 'undefined' || !document.hidden);
      if (isCurrentlyReadingChat) return;

      const msgTarget: ChatTarget =
        msg.channel === 'dm'
          ? { kind: 'dm', friendUserId: msg.senderId }
          : msg.channel === 'group' && msg.groupId
            ? { kind: 'group', groupId: Number(msg.groupId) }
            : { kind: 'friends' };
      const channelLabel =
        msg.channel === 'dm'
          ? 'Direct Message'
          : msg.channel === 'group'
            ? 'Private Group'
            : 'Friends-Only Chat';

      soundFx.playChatPing();
      setUnreadFriendMsgs((n) => n + 1);
      setChatToast({
        id: mid,
        senderName: msg.senderName || msg.senderUsername || 'Friend',
        senderUsername: msg.senderUsername || 'friend',
        channelLabel,
        preview: String(msg.body || '').slice(0, 95),
        target: msgTarget,
      });

      const alertsWanted = (() => {
        try {
          return (
            typeof localStorage === 'undefined' ||
            localStorage.getItem('milomath_friend_alerts_v1') !== '0'
          );
        } catch {
          return true;
        }
      })();

      if (
        alertsWanted &&
        typeof window !== 'undefined' &&
        typeof Notification !== 'undefined' &&
        Notification.permission === 'granted' &&
        (typeof document === 'undefined' || document.hidden || tabRef.current !== 'leagues')
      ) {
        try {
          const notif = new Notification(`💬 ${msg.senderName} (${channelLabel})`, {
            body: String(msg.body || '').slice(0, 140),
            icon: `${import.meta.env.BASE_URL || './'}milo/milo_art_happy.png`,
            tag: `milomath_chat_${msg.channelKey}`,
          });
          notif.onclick = () => {
            window.focus();
            setActiveSession(null);
            setPendingChatTarget(msgTarget);
            setUnreadFriendMsgs(0);
            setTab('leagues');
            setChatToast(null);
            notif.close();
          };
        } catch {
          // ignore notification error on unsupported browsers
        }
      }
    },
    [currentUserId]
  );

  // Global real-time listener for incoming friend messages across every screen
  useEffect(() => {
    if (!authToken) return;
    const unsub = realtime.subscribe((ev) => {
      if (ev.type === 'chat:message' && ev.message) {
        notifyFriendMessage(ev.message as ChatMessageItem);
      }
    });
    return unsub;
  }, [realtime, authToken, notifyFriendMessage]);

  // Fallback 15s Friends-Only Chat poll when WebSockets are offline & away from Chat tab
  useEffect(() => {
    if (!authToken || !cloudConfigured || wsStatus === 'connected') return;
    const checkFriendsFeed = () => {
      if (tabRef.current === 'leagues') return;
      fetchChatMessages(authToken, { channel: 'friends' })
        .then(({ messages }) => {
          if (!pollPrimedRef.current) {
            for (const m of messages) seenNotifIdsRef.current.add(String(m.id));
            pollPrimedRef.current = true;
            return;
          }
          for (const m of messages) {
            notifyFriendMessage(m);
          }
        })
        .catch(() => {});
    };
    checkFriendsFeed();
    const t = window.setInterval(checkFriendsFeed, 15_000);
    return () => window.clearInterval(t);
  }, [authToken, cloudConfigured, wsStatus, notifyFriendMessage]);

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
    if (authToken && cloudConfigured) {
      realtime.connect(authToken);
    } else {
      realtime.disconnect();
    }
    return () => {
      unsub();
    };
  }, [realtime, authToken, cloudConfigured]);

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
              setIsAdmin(Boolean(me.user.isAdmin));
              setCloudOffline(false);
              working = saveProgressToVault(mergeProgressSnapshots(working, me.progress));
              setRealProgress(working);
              setShowAuthScreen(false);
            }
          } catch (err) {
            if (!cancelled) {
              const isUnauthorized = err instanceof ApiError && err.status === 401;
              if (isUnauthorized) {
                clearStoredAuthToken();
                setAuthToken(null);
                setCurrentUserId(0);
                setIsAdmin(false);
                setCloudOffline(false);
                setShowAuthScreen(true);
              } else {
                // Network/firewall/school-WiFi unreachable: keep cached session working offline!
                setCloudOffline(true);
                setShowAuthScreen(false);
              }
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

  const retryCloudSync = useCallback(async () => {
    if (!authToken || !cloudConfigured) return;
    setRetryingSync(true);
    try {
      const me = await fetchMe(authToken);
      setCurrentUserId(me.user.id);
      setIsAdmin(Boolean(me.user.isAdmin));
      const merged = saveProgressToVault(mergeProgressSnapshots(realProgress, me.progress));
      const pushed = await pushProgressToCloud(authToken, merged);
      setRealProgress(saveProgressToVault(mergeProgressSnapshots(merged, pushed.progress)));
      setCloudOffline(false);
      realtime.connect(authToken);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        clearStoredAuthToken();
        setAuthToken(null);
        setCurrentUserId(0);
        setIsAdmin(false);
        setCloudOffline(false);
        setShowAuthScreen(true);
      } else {
        setCloudOffline(true);
      }
    } finally {
      setRetryingSync(false);
    }
  }, [authToken, cloudConfigured, realProgress, realtime]);

  useEffect(() => {
    const onOnline = () => {
      if (authToken && cloudConfigured) {
        void retryCloudSync();
      }
    };
    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
  }, [authToken, cloudConfigured, retryCloudSync]);

  const mutateProgress = useCallback(
    (updater: (prev: UserProgressSnapshot) => UserProgressSnapshot) => {
      setRealProgress((prev) => {
        const next = updater(prev);
        const saved = saveProgressToVault(next);
        if (authToken && cloudConfigured) {
          pushProgressToCloud(authToken, saved)
            .then((cloudRes) => {
              setCloudOffline(false);
              setRealProgress((curr) =>
                curr.saveRevision <= cloudRes.progress.saveRevision
                  ? saveProgressToVault(mergeProgressSnapshots(curr, cloudRes.progress))
                  : curr
              );
            })
            .catch((err) => {
              if (!(err instanceof ApiError && err.status === 401)) {
                setCloudOffline(true);
              }
            });
        }
        return saved;
      });
    },
    [authToken, cloudConfigured]
  );

  const activeCourse = useMemo(
    () => courses.find((c) => c.id === progress.activeCourseId) || courses[0],
    [courses, progress.activeCourseId]
  );

  // Load age-specific math units whenever learnerAge is set so game math matches the player's age difficulty
  useEffect(() => {
    const age = progress.learnerAge;
    if (age === null || age === undefined || !Number.isFinite(Number(age))) {
      return;
    }
    const targetCourseId = courseIdForAge(Number(age));
    if (targetCourseId === progress.activeCourseId) {
      return;
    }
    let cancelled = false;
    fetchCourseUnits(targetCourseId)
      .then((u) => {
        if (!cancelled) setAgeUnits(u);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [progress.learnerAge, progress.activeCourseId]);

  const effectiveArcadeCourseId = useMemo(() => {
    const age = progress.learnerAge;
    if (age !== null && age !== undefined && Number.isFinite(Number(age))) {
      return courseIdForAge(Number(age));
    }
    return progress.activeCourseId;
  }, [progress.learnerAge, progress.activeCourseId]);

  const effectiveArcadeUnits = useMemo(() => {
    const age = progress.learnerAge;
    if (age !== null && age !== undefined && Number.isFinite(Number(age))) {
      const targetCourseId = courseIdForAge(Number(age));
      if (targetCourseId !== progress.activeCourseId && ageUnits && ageUnits.length > 0) {
        return ageUnits;
      }
    }
    return units;
  }, [progress.learnerAge, progress.activeCourseId, ageUnits, units]);

  const difficultyLabel = ageDifficultyLabel(progress.learnerAge, activeCourse?.shortTitle);

  const selectedSchool = useMemo(
    () => schools.find((s) => s.id === progress.selectedSchoolId) || schools[0],
    [schools, progress.selectedSchoolId]
  );

  const pace = useMemo(
    () => calculatePace(progress, units, activeCourse, selectedSchool, getLocalEpochDay()),
    [progress, units, activeCourse, selectedSchool]
  );

  const allLessons = useMemo(() => units.flatMap((u) => u.lessons), [units]);
  const arcadePool = useMemo(
    () => buildUnlimitedPool(effectiveArcadeUnits, null, effectiveArcadeCourseId),
    [effectiveArcadeUnits, effectiveArcadeCourseId]
  );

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

  const handleRecordArcadeMathSolve = useCallback(
    (count = 1) => {
      const today = getLocalEpochDay();
      const delta = Math.max(1, Math.round(count));
      const curToday =
        progress.arcadeMathStreakEpochDay === today
          ? Number(progress.arcadeMathSolvedToday) || 0
          : 0;
      const unlockedTodayStreak =
        curToday + delta >= ARCADE_STREAK_MATH_TARGET && progress.lastCompletedEpochDay !== today;
      mutateProgress((prev) => {
        const prevToday =
          prev.arcadeMathStreakEpochDay === today ? Number(prev.arcadeMathSolvedToday) || 0 : 0;
        const nextCount = prevToday + delta;
        const practicedBeforeToday = prev.lastCompletedEpochDay === today;
        const hitTarget = nextCount >= ARCADE_STREAK_MATH_TARGET;
        const shouldIncrementStreak = hitTarget && !practicedBeforeToday;
        const nextStreak = shouldIncrementStreak ? prev.currentStreak + 1 : prev.currentStreak;
        return {
          ...prev,
          arcadeMathSolvedToday: nextCount,
          arcadeMathStreakEpochDay: today,
          currentStreak: nextStreak,
          longestStreak: Math.max(prev.longestStreak, nextStreak),
          lastCompletedEpochDay: shouldIncrementStreak ? today : prev.lastCompletedEpochDay,
          isMiloFrozen: shouldIncrementStreak ? false : prev.isMiloFrozen,
          activeStudyEpochDays: shouldIncrementStreak
            ? Array.from(new Set([...prev.activeStudyEpochDays, today]))
            : prev.activeStudyEpochDays,
        };
      });
      if (unlockedTodayStreak) {
        soundFx.playVictory();
        setArcadeStreakToast(
          `🔥 Daily Streak Secured! You solved ${ARCADE_STREAK_MATH_TARGET}+ Arcade math problems today!`
        );
      }
    },
    [
      mutateProgress,
      progress.arcadeMathSolvedToday,
      progress.arcadeMathStreakEpochDay,
      progress.lastCompletedEpochDay,
    ]
  );

  const handlePurchaseShopItem = useCallback(
    async (itemId: string) => {
      if (authToken && cloudConfigured) {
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
          equippedCharacterId: item.category === 'character' ? item.id : p.equippedCharacterId,
          equippedFishId: item.category === 'fish' ? item.id : p.equippedFishId,
        };
      });
    },
    [authToken, cloudConfigured, progress.gems, mutateProgress]
  );

  const handleBuyFreeze = useCallback(() => {
    if (progress.streakFreezes >= 2 || progress.gems < 100) return false;
    void handlePurchaseShopItem('streak_freeze');
    return true;
  }, [progress.streakFreezes, progress.gems, handlePurchaseShopItem]);

  const handleEquipShopItem = useCallback(
    async (category: 'theme' | 'character' | 'fish', itemId: string) => {
      if (authToken && cloudConfigured) {
        const updated = await equipShopItem(authToken, category, itemId);
        const saved = saveProgressToVault(updated);
        setRealProgress(saved);
        return;
      }
      mutateProgress((p) => ({
        ...p,
        equippedThemeId: category === 'theme' ? itemId : p.equippedThemeId,
        equippedCharacterId: category === 'character' ? itemId : p.equippedCharacterId,
        equippedFishId: category === 'fish' ? itemId : p.equippedFishId,
      }));
    },
    [authToken, cloudConfigured, mutateProgress]
  );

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

  if (!authToken || showAuthScreen) {
    if (demoLessonState === 'playing') {
      return (
        <div className="min-h-screen bg-[var(--milo-bg)] text-[var(--milo-text)]">
          <div className="sticky top-0 z-40 flex items-center justify-between gap-3 bg-[#F59E0B] px-4 py-2 text-xs font-extrabold text-slate-950">
            <span>1-LESSON PREVIEW • Sign in or redeem an invite code for full access</span>
            <button
              type="button"
              onClick={() => setDemoLessonState('idle')}
              className="rounded-full bg-slate-950 px-3 py-1 text-white"
            >
              Back to Sign In
            </button>
          </div>
          <main className="mx-auto max-w-4xl px-4 py-6">
            <LessonPlayer
              session={{ kind: 'lesson', lessons: [DEMO_LESSON], isDaily: false }}
              allLessons={[DEMO_LESSON]}
              onCompleteLesson={() => setDemoLessonState('completed')}
              onCompleteAssessment={() => setDemoLessonState('completed')}
              onSaveDrawing={() => {}}
              onExit={() => setDemoLessonState('idle')}
            />
          </main>
        </div>
      );
    }

    if (demoLessonState === 'completed') {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[var(--milo-bg)] p-6 text-[var(--milo-text)]">
          <div className="milo-card max-w-md space-y-4 rounded-3xl p-6 text-center shadow-2xl">
            <img
              src={`${import.meta.env.BASE_URL || './'}milo/milo_art_happy.png`}
              alt="Milo Celebrating"
              className="mx-auto h-20 w-20 rounded-2xl border-2 border-[#38BDF8] object-cover"
            />
            <h2 className="text-xl font-extrabold">Nice work! Demo Lesson Complete</h2>
            <p className="text-xs leading-relaxed text-[var(--milo-text-secondary)]">
              You finished the 1-lesson math preview. To unlock all 19 courses, Practice Studio,
              Deep Reef Trivia, Math Chess, and Friendly Chat, ask the admin for an invite code!
            </p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={() => setDemoLessonState('idle')}
                className="milo-tactile-btn flex-1 rounded-2xl border-b-4 border-[#1D4ED8] bg-[#2563EB] px-4 py-3 text-xs font-extrabold text-white"
              >
                Sign In / Enter Invite Code
              </button>
              <button
                type="button"
                onClick={() => setDemoLessonState('playing')}
                className="rounded-2xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-4 py-3 text-xs font-extrabold"
              >
                Replay Demo
              </button>
            </div>
          </div>
        </div>
      );
    }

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
          setIsAdmin(Boolean(auth.user.isAdmin));
          const merged = saveProgressToVault(auth.progress);
          setRealProgress(merged);
          setDemoLessonState('idle');
          setShowAuthScreen(false);
        }}
        onRegister={async (payload) => {
          const auth = await registerAccount(payload);
          setStoredAuthToken(auth.token);
          setAuthToken(auth.token);
          setCurrentUserId(auth.user.id);
          setIsAdmin(Boolean(auth.user.isAdmin));
          const merged = saveProgressToVault(auth.progress);
          setRealProgress(merged);
          setDemoLessonState('idle');
          setShowAuthScreen(false);
        }}
        onStartDemo={() => setDemoLessonState('playing')}
      />
    );
  }

  const navItems: { id: TabId; label: string; Icon: typeof Compass }[] = [
    { id: 'path', label: 'Path', Icon: Compass },
    { id: 'practice', label: 'Practice', Icon: Dumbbell },
    { id: 'arcade', label: 'Arcade', Icon: Gamepad2 },
    { id: 'tests', label: 'Tests', Icon: ClipboardCheck },
    { id: 'leagues', label: 'Social & Chat', Icon: Trophy },
    { id: 'shop', label: 'Shop', Icon: ShoppingBag },
    { id: 'settings', label: 'Settings', Icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[var(--milo-bg)] text-[var(--milo-text)]">
      {arcadeStreakToast && (
        <div className="fixed right-4 top-16 z-50 flex max-w-sm items-center gap-3 rounded-2xl border-2 border-amber-400/70 bg-slate-950/95 px-4 py-3 text-xs font-extrabold text-amber-100 shadow-2xl backdrop-blur-md">
          <span className="text-xl">🔥</span>
          <span className="flex-1">{arcadeStreakToast}</span>
          <button
            type="button"
            onClick={() => setArcadeStreakToast(null)}
            className="rounded-lg p-1 text-slate-400 hover:text-white"
            aria-label="Dismiss streak notice"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
      {chatToast && (
        <div
          className={`fixed right-4 z-50 flex max-w-sm items-start gap-3 rounded-2xl border-2 border-sky-400/75 bg-slate-950/95 p-3.5 text-xs text-slate-100 shadow-2xl backdrop-blur-md ${
            arcadeStreakToast ? 'top-36' : 'top-16'
          }`}
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sky-500/20 text-sky-300">
            <MessageCircle className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 font-extrabold text-sky-300">
              <span className="truncate">{chatToast.senderName}</span>
              <span className="rounded-full bg-sky-500/20 px-1.5 py-0.5 text-[9px] text-sky-200">
                {chatToast.channelLabel}
              </span>
            </div>
            <p className="mt-0.5 line-clamp-2 text-[11px] font-semibold text-slate-200">
              {chatToast.preview}
            </p>
            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setActiveSession(null);
                  setPendingChatTarget(chatToast.target);
                  setUnreadFriendMsgs(0);
                  setTab('leagues');
                  setChatToast(null);
                }}
                className="milo-tactile-btn rounded-lg bg-[#2563EB] px-2.5 py-1 text-[10px] font-extrabold text-white"
              >
                Reply
              </button>
              <button
                type="button"
                onClick={() => setChatToast(null)}
                className="text-[10px] font-bold text-slate-400 hover:text-white"
              >
                Dismiss
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setChatToast(null)}
            className="rounded-lg p-1 text-slate-400 hover:text-white"
            aria-label="Close message alert"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
      {cloudOffline && (
        <div className="sticky top-0 z-40 flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/40 bg-amber-500/15 px-4 py-2 text-xs font-bold text-amber-200 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <WifiOff className="h-4 w-4 shrink-0 text-amber-400" />
            <span>
              Offline / Network Restricted — Courses, Lessons &amp; Solo Arcade work normally and
              save locally until cloud reconnects.
            </span>
          </div>
          <button
            type="button"
            disabled={retryingSync}
            onClick={() => void retryCloudSync()}
            className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-3 py-1 text-[11px] font-extrabold text-slate-950 disabled:opacity-50"
          >
            <RefreshCw className={`h-3 w-3 ${retryingSync ? 'animate-spin' : ''}`} />
            {retryingSync ? 'Syncing…' : 'Retry Sync'}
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

      <div className="flex min-h-screen w-full">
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
                    if (id === 'leagues') {
                      setUnreadFriendMsgs(0);
                      setChatToast(null);
                    }
                    setTab(id);
                  }}
                  className={`flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-extrabold transition ${
                    active
                      ? 'border border-[#38BDF8]/45 bg-gradient-to-r from-[#2563EB]/25 to-[#0EA5E9]/10 text-[#93C5FD] shadow-sm'
                      : 'text-[var(--milo-text-secondary)] hover:bg-[var(--milo-surface-elevated)]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="flex-1 text-left">{label}</span>
                  {id === 'leagues' && unreadFriendMsgs > 0 && (
                    <span className="rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-black text-white shadow">
                      {unreadFriendMsgs > 9 ? '9+' : unreadFriendMsgs}
                    </span>
                  )}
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
        <div className="flex min-w-0 flex-1 flex-col pb-24 md:pb-10">
          <header className="sticky top-0 z-30 border-b border-[var(--milo-border)] bg-[var(--milo-surface)]/95 backdrop-blur-md">
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 lg:px-8">
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowStreakModal(true)}
                  className="milo-tactile-btn inline-flex items-center gap-1.5 rounded-full border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3 py-1 text-xs font-extrabold hover:border-orange-400/60"
                >
                  {progress.isMiloFrozen ? (
                    <Snowflake className="h-3.5 w-3.5 text-cyan-400" />
                  ) : pace.isTripMode ? (
                    <Luggage className="h-3.5 w-3.5 text-purple-400" />
                  ) : (
                    <Flame className="h-3.5 w-3.5 text-orange-400" />
                  )}
                  <span>{progress.currentStreak}</span>
                  {progress.lastCompletedEpochDay !== getLocalEpochDay() && (
                    <span className="rounded-full bg-amber-500/20 px-1.5 py-0.5 text-[10px] text-amber-300">
                      {progress.arcadeMathStreakEpochDay === getLocalEpochDay()
                        ? Math.min(ARCADE_STREAK_MATH_TARGET, progress.arcadeMathSolvedToday || 0)
                        : 0}
                      /{ARCADE_STREAK_MATH_TARGET}
                    </span>
                  )}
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

          <main className="w-full min-w-0 flex-1 px-4 py-5 sm:px-6 lg:px-8">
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
                    progress={progress}
                    currentUserId={currentUserId}
                    questionPool={arcadePool}
                    difficultyLabel={difficultyLabel}
                    authToken={authToken}
                    realtime={realtime}
                    wsStatus={wsStatus}
                    initialMode={arcadeInitialMode}
                    onRecordArcadeMathSolve={handleRecordArcadeMathSolve}
                    onUpdateArcadeProfile={(gamerUsername, learnerAge) =>
                      mutateProgress((p) => ({
                        ...p,
                        gamerUsername: gamerUsername.trim().slice(0, 16) || null,
                        learnerAge,
                      }))
                    }
                    onSaveWaygroundStat={(gameId, nextStat: WaygroundGameProgress) =>
                      mutateProgress((p) => ({
                        ...p,
                        waygroundStats: {
                          ...(p.waygroundStats || {}),
                          [gameId]: nextStat,
                        },
                      }))
                    }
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
                      if (authToken && cloudConfigured) {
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
                    onPurchaseSkin={handlePurchaseShopItem}
                    onEquipSkin={(itemId) => handleEquipShopItem('fish', itemId)}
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
                      const pool = buildUnlimitedPool(units, unitIdFilter, progress.activeCourseId);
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
                      const qs = buildWeeklyCumulativeQuestions(
                        units,
                        progress,
                        progress.activeCourseId
                      );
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
                      const qs = buildFinalExamQuestions(units, progress.activeCourseId);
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
                    currentUserId={currentUserId}
                    authToken={authToken}
                    realtime={realtime}
                    initialChatTarget={pendingChatTarget}
                    onConsumeChatTarget={() => setPendingChatTarget(null)}
                    onJumpToMultiplayer={() => {
                      setArcadeInitialMode('math_chess');
                      setTab('arcade');
                    }}
                  />
                )}

                {tab === 'shop' && (
                  <ShopPage
                    progress={progress}
                    isSignedIn={Boolean(authToken)}
                    isDemoMode={false}
                    onPurchaseItem={handlePurchaseShopItem}
                    onEquipItem={handleEquipShopItem}
                  />
                )}

                {tab === 'settings' && (
                  <SettingsPage
                    progress={progress}
                    course={activeCourse}
                    school={selectedSchool}
                    pace={pace}
                    isSignedIn={Boolean(authToken)}
                    isAdmin={isAdmin}
                    authToken={authToken}
                    onSignOut={() => {
                      clearStoredAuthToken();
                      realtime.disconnect();
                      setAuthToken(null);
                      setCurrentUserId(0);
                      setIsAdmin(false);
                      setRealProgress(createDefaultProgressSnapshot());
                      setDemoLessonState('idle');
                      setShowAuthScreen(true);
                    }}
                    onUpdateProfile={(
                      displayName,
                      gradeLevelLabel,
                      dailyGoalMinutes,
                      gamerUsername,
                      learnerAge
                    ) =>
                      mutateProgress((p) => ({
                        ...p,
                        displayName,
                        gradeLevelLabel,
                        dailyGoalMinutes,
                        gamerUsername:
                          gamerUsername !== undefined
                            ? gamerUsername.trim().slice(0, 16) || null
                            : p.gamerUsername,
                        learnerAge: learnerAge !== undefined ? learnerAge : p.learnerAge,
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

      {/* Mobile More Drawer Sheet */}
      {!activeSession && mobileMoreOpen && (
        <div
          className="fixed inset-0 z-40 flex items-end bg-black/65 backdrop-blur-xs md:hidden"
          onClick={() => setMobileMoreOpen(false)}
        >
          <div
            className="w-full space-y-3 rounded-t-3xl border-t border-[var(--milo-border)] bg-[var(--milo-surface)] p-5 pb-24 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-black">All MiloMath Features</span>
              <button
                type="button"
                onClick={() => setMobileMoreOpen(false)}
                className="rounded-xl border border-[var(--milo-border)] p-1.5 text-[var(--milo-text-secondary)]"
                aria-label="Close menu"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {(
                [
                  ['practice', 'Practice Studio', Dumbbell],
                  ['tests', 'Tests & Placement', ClipboardCheck],
                  ['settings', 'Settings & Profile', Settings],
                ] as const
              ).map(([targetTab, label, Icon]) => (
                <button
                  key={targetTab}
                  type="button"
                  onClick={() => {
                    setTab(targetTab);
                    setMobileMoreOpen(false);
                  }}
                  className={`flex items-center gap-2 rounded-2xl border p-3 text-left text-xs font-extrabold ${
                    tab === targetTab
                      ? 'border-[#2563EB] bg-[#2563EB]/20 text-[#93C5FD]'
                      : 'border-[var(--milo-border)] bg-[var(--milo-surface-elevated)]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0 text-[#38BDF8]" />
                  {label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileMoreOpen(false);
                  setShowCourseModal(true);
                }}
                className="flex items-center gap-2 rounded-2xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] p-3 text-left text-xs font-extrabold"
              >
                <School className="h-4 w-4 shrink-0 text-blue-400" />
                Course &amp; School
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMoreOpen(false);
                  setShowStreakModal(true);
                }}
                className="flex items-center gap-2 rounded-2xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] p-3 text-left text-xs font-extrabold"
              >
                <Flame className="h-4 w-4 shrink-0 text-orange-400" />
                Streak Vault
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMoreOpen(false);
                  setShowCountdownModal(true);
                }}
                className="flex items-center gap-2 rounded-2xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] p-3 text-left text-xs font-extrabold"
              >
                <Clock className="h-4 w-4 shrink-0 text-amber-400" />
                Exam Countdown
              </button>
              <button
                type="button"
                onClick={async () => {
                  setMobileMoreOpen(false);
                  if (deferredInstallPrompt) {
                    await deferredInstallPrompt.prompt();
                    const res = await deferredInstallPrompt.userChoice;
                    if (res.outcome === 'accepted') {
                      setIsInstalledPwa(true);
                      setDeferredInstallPrompt(null);
                    }
                  } else {
                    setTab('settings');
                  }
                }}
                className="col-span-2 flex items-center justify-center gap-2 rounded-2xl border border-emerald-500/40 bg-emerald-500/15 p-3 text-xs font-extrabold text-emerald-300"
              >
                <Download className="h-4 w-4 shrink-0" />
                {isInstalledPwa ? 'App Installed' : 'Install MiloMath as App'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Nav (Spacious 5-Button Bar + More Drawer) */}
      {!activeSession && (
        <nav className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-5 border-t border-[var(--milo-border)] bg-[var(--milo-surface)]/95 px-1 py-1.5 backdrop-blur-md md:hidden">
          {(
            [
              { id: 'path', label: 'Path', Icon: Compass },
              { id: 'arcade', label: 'Arcade', Icon: Gamepad2 },
              { id: 'leagues', label: 'Social', Icon: Trophy },
              { id: 'shop', label: 'Shop', Icon: ShoppingBag },
            ] as const
          ).map(({ id, label, Icon }) => {
            const active = tab === id && !mobileMoreOpen;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  if (id === 'arcade') setArcadeInitialMode('hub');
                  if (id === 'leagues') {
                    setUnreadFriendMsgs(0);
                    setChatToast(null);
                  }
                  setMobileMoreOpen(false);
                  setTab(id);
                }}
                className={`relative flex flex-col items-center gap-0.5 rounded-xl py-1 text-[10px] font-extrabold ${
                  active ? 'text-[#38BDF8]' : 'text-[var(--milo-text-muted)]'
                }`}
              >
                <Icon className="h-4 w-4" />
                {id === 'leagues' && unreadFriendMsgs > 0 && (
                  <span className="absolute top-0.5 right-3 rounded-full bg-rose-500 px-1 text-[9px] font-black text-white">
                    {unreadFriendMsgs > 9 ? '9+' : unreadFriendMsgs}
                  </span>
                )}
                {label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setMobileMoreOpen((o) => !o)}
            className={`flex flex-col items-center gap-0.5 rounded-xl py-1 text-[10px] font-extrabold ${
              mobileMoreOpen || tab === 'practice' || tab === 'tests' || tab === 'settings'
                ? 'text-[#38BDF8]'
                : 'text-[var(--milo-text-muted)]'
            }`}
          >
            {mobileMoreOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            More
          </button>
        </nav>
      )}
    </div>
  );
}
export default App;
