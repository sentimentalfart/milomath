import { useEffect, useMemo, useState } from 'react';
import {
  Anchor,
  ArrowLeft,
  Check,
  Fish,
  Gem,
  Heart,
  Play,
  Plus,
  Send,
  Sparkles,
  Timer,
  Trophy,
  Users,
  Waves,
} from 'lucide-react';
import { checkQuestionAnswer } from '../../engine/answerChecker';
import { generateFreshQuestions } from '../../engine/dynamicQuestions';
import {
  buildDiveSchedule,
  evaluateReefAnswer,
  normalizeReefAnswer,
  REEF_CATEGORIES,
  type DiveRoundItem,
} from '../../engine/reefPrompts';
import type { MiloRealtimeClient } from '../../engine/realtimeClient';
import { SHOP_CATALOG } from '../../engine/shopCatalog';
import { soundFx } from '../../engine/soundFx';
import { getLocalEpochDay } from '../../engine/storage';
import type {
  GameLeaderboardEntry,
  MathQuestion,
  PufferRoomState,
  PufferRoomSummary,
  UserProgressSnapshot,
} from '../../types/models';

export function FishAvatarSvg({ fishId, size = 48 }: { fishId: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className="shrink-0 drop-shadow-md select-none"
      aria-label={fishId}
    >
      {fishId === 'fish_puffer' && (
        <g>
          <polygon points="32,4 37,13 27,13" fill="#fde047" />
          <polygon points="32,60 37,51 27,51" fill="#fde047" />
          <polygon points="6,32 15,27 15,37" fill="#fde047" />
          <polygon points="58,32 49,27 49,37" fill="#fde047" />
          <circle cx="32" cy="32" r="19" fill="#06b6d4" stroke="#cffafe" strokeWidth="3" />
          <circle cx="24" cy="28" r="3.5" fill="#0f172a" />
          <circle cx="40" cy="28" r="3.5" fill="#0f172a" />
          <ellipse cx="32" cy="38" rx="6" ry="3.5" fill="#f43f5e" />
        </g>
      )}
      {fishId === 'fish_jelly' && (
        <g>
          <path d="M12,32 C12,12 52,12 52,32 Z" fill="#ec4899" stroke="#f9a8d4" strokeWidth="2.5" />
          <path
            d="M18,32 Q14,46 20,56"
            stroke="#c084fc"
            strokeWidth="3.5"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M28,32 Q26,48 31,58"
            stroke="#f472b6"
            strokeWidth="3.5"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M38,32 Q42,46 36,56"
            stroke="#c084fc"
            strokeWidth="3.5"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M46,32 Q50,45 45,54"
            stroke="#f472b6"
            strokeWidth="3.5"
            fill="none"
            strokeLinecap="round"
          />
          <circle cx="26" cy="24" r="3" fill="#ffffff" />
          <circle cx="38" cy="24" r="3" fill="#ffffff" />
        </g>
      )}
      {fishId === 'fish_angler' && (
        <g>
          <path d="M34,14 Q44,2 50,12" stroke="#38bdf8" strokeWidth="2.5" fill="none" />
          <circle cx="51" cy="14" r="4.5" fill="#fef08a" />
          <polygon points="8,24 22,32 8,40" fill="#1d4ed8" />
          <ellipse
            cx="33"
            cy="34"
            rx="18"
            ry="15"
            fill="#1e3a8a"
            stroke="#38bdf8"
            strokeWidth="2.5"
          />
          <circle cx="41" cy="29" r="3.5" fill="#facc15" />
          <path
            d="M27,41 L32,37 L37,41 L42,37 L47,41"
            stroke="#ffffff"
            strokeWidth="2.5"
            fill="none"
          />
        </g>
      )}
      {fishId === 'fish_orca' && (
        <g>
          <polygon points="8,22 20,32 8,42" fill="#0f172a" />
          <polygon points="28,10 38,22 26,24" fill="#0f172a" />
          <ellipse
            cx="35"
            cy="34"
            rx="20"
            ry="13"
            fill="#0f172a"
            stroke="#38bdf8"
            strokeWidth="2"
          />
          <ellipse cx="39" cy="40" rx="12" ry="6" fill="#f8fafc" />
          <ellipse cx="44" cy="28" rx="4.5" ry="2.5" fill="#f8fafc" />
        </g>
      )}
      {fishId === 'fish_dragon' && (
        <g>
          <path
            d="M12,38 Q24,18 38,24 Q50,14 54,28 Q48,46 28,44 Z"
            fill="#10b981"
            stroke="#fde047"
            strokeWidth="2.5"
          />
          <polygon points="24,14 30,22 20,24" fill="#f59e0b" />
          <polygon points="35,12 40,20 31,20" fill="#f59e0b" />
          <circle cx="46" cy="27" r="3.5" fill="#fef08a" />
          <circle cx="47" cy="27" r="1.5" fill="#0f172a" />
        </g>
      )}
      {(fishId === 'fish_clown' ||
        !['fish_puffer', 'fish_jelly', 'fish_angler', 'fish_orca', 'fish_dragon'].includes(
          fishId
        )) && (
        <g>
          <polygon points="7,21 21,32 7,43" fill="#fb923c" stroke="#ffffff" strokeWidth="2" />
          <ellipse
            cx="36"
            cy="32"
            rx="19"
            ry="14"
            fill="#f97316"
            stroke="#ffedd5"
            strokeWidth="2.5"
          />
          <rect x="27" y="19" width="6" height="26" rx="3" fill="#ffffff" />
          <rect x="40" y="21" width="5" height="22" rx="2.5" fill="#ffffff" />
          <circle cx="48" cy="29" r="3.2" fill="#0f172a" />
          <circle cx="49" cy="28" r="1.2" fill="#ffffff" />
        </g>
      )}
    </svg>
  );
}

function getOceanZoneLabel(depth: number): { name: string; gradient: string } {
  if (depth >= 8500) {
    return {
      name: 'One in a Reef Legend (Hadal Trench)',
      gradient: 'from-fuchsia-950 via-purple-950 to-slate-950',
    };
  }
  if (depth >= 5500) {
    return {
      name: 'Abyssal Bioluminescent Trench',
      gradient: 'from-indigo-950 via-slate-950 to-black',
    };
  }
  if (depth >= 3000) {
    return { name: 'Midnight Coral Canyon', gradient: 'from-blue-950 via-indigo-950 to-slate-950' };
  }
  if (depth >= 1200) {
    return { name: 'Twilight Kelp Forest', gradient: 'from-cyan-950 via-blue-950 to-slate-950' };
  }
  return { name: 'Sunlit Shallow Lagoon', gradient: 'from-teal-900/80 via-cyan-950 to-slate-950' };
}

function pickMathDiveQuestion(pool: MathQuestion[]): MathQuestion {
  const usable = pool.filter((q) => q.kind === 'MULTIPLE_CHOICE' || q.kind === 'NUMERIC_INPUT');
  if (usable.length > 0) {
    return generateFreshQuestions([usable[Math.floor(Math.random() * usable.length)]])[0];
  }
  const a = 6 + Math.floor(Math.random() * 8);
  const b = 5 + Math.floor(Math.random() * 9);
  return {
    id: `reef_m_${Date.now()}`,
    unitId: 1,
    lessonId: 'deep_reef',
    standardCode: 'MATH.REEF',
    domain: 'NUMERICAL_REASONING',
    prompt: `Turbo Dive Boost: ${a} × ${b} = ?`,
    kind: 'MULTIPLE_CHOICE',
    choices: [String(a * b), String(a * b + 5), String(a * b - 4), String((a + 1) * b)].sort(
      () => Math.random() - 0.5
    ),
    correctAnswer: String(a * b),
    secondaryChoices: [],
    hint1: 'Multiply cleanly to surge deeper!',
    hint2: `Close to ${a * b}.`,
    stepByStepExplanation: [`${a} × ${b} = ${a * b}.`],
    visualType: 'NONE',
    visualConfig: {},
    points: 20,
    allowCalculator: false,
  };
}

const BOT_DIVERS = [
  { userId: -1, displayName: 'CoralFin', fishId: 'fish_orca' },
  { userId: -2, displayName: 'BubblesBot', fishId: 'fish_jelly' },
  { userId: -3, displayName: 'TrenchKing', fishId: 'fish_angler' },
];

export function DeepReefGame({
  progress,
  questionPool,
  currentUserId,
  authToken,
  realtime,
  initialPufferRooms,
  dailyLeaderboard,
  onSpendGems,
  onPurchaseSkin,
  onEquipSkin,
  onCreditRewards,
  onExit,
}: {
  progress: UserProgressSnapshot;
  questionPool: MathQuestion[];
  currentUserId: number;
  authToken: string | null;
  realtime: MiloRealtimeClient;
  initialPufferRooms: PufferRoomSummary[];
  dailyLeaderboard: GameLeaderboardEntry[];
  onSpendGems: (amount: number, reason: string) => Promise<void>;
  onPurchaseSkin: (itemId: string) => Promise<void>;
  onEquipSkin: (itemId: string) => Promise<void>;
  onCreditRewards: (payload: {
    gameId: 'deep_reef_daily' | 'puffer_party';
    score: number;
    earnedXp: number;
    earnedGems: number;
  }) => Promise<void>;
  onExit: () => void;
}) {
  const [subMode, setSubMode] = useState<'daily' | 'puffer' | 'skins'>('daily');
  const todayEpoch = getLocalEpochDay();

  // ---------------- Daily / Endless Dive State ----------------
  const [seedOffset, setSeedOffset] = useState(0);
  const diveSchedule: DiveRoundItem[] = useMemo(
    () => buildDiveSchedule(todayEpoch, seedOffset),
    [todayEpoch, seedOffset]
  );
  const [diveIdx, setDiveIdx] = useState(0);
  const [diveDepth, setDiveDepth] = useState(0);
  const [diveSeconds, setDiveSeconds] = useState(25);
  const [diveStarted, setDiveStarted] = useState(false);
  const [diveFinished, setDiveFinished] = useState(false);
  const [diveInput, setDiveInput] = useState('');
  const [diveResultMsg, setDiveResultMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [sonarClue, setSonarClue] = useState<string | null>(null);
  const [roundMathQ, setRoundMathQ] = useState<MathQuestion>(() =>
    pickMathDiveQuestion(questionPool)
  );

  // ---------------- Puffer Party State ----------------
  const [pufferRooms, setPufferRooms] = useState<PufferRoomSummary[]>(initialPufferRooms);
  const [activePuffer, setActivePuffer] = useState<PufferRoomState | null>(null);
  const [soloParty, setSoloParty] = useState<{
    status: 'playing' | 'finished';
    roundIndex: number;
    passCount: number;
    activeIdx: number;
    fuseLeft: number;
    usedAnswers: string[];
    winnerName: string | null;
    lastEvent: string;
    players: {
      userId: number;
      displayName: string;
      fishId: string;
      lives: number;
      rarityMeter: number;
    }[];
  } | null>(null);
  const [pufferInput, setPufferInput] = useState('');
  const [pufferMathQ, setPufferMathQ] = useState<MathQuestion>(() =>
    pickMathDiveQuestion(questionPool)
  );
  const [pufferJoinCode, setPufferJoinCode] = useState('');
  const [pufferErr, setPufferErr] = useState<string | null>(null);
  const [onlineFuseLeft, setOnlineFuseLeft] = useState(16);

  // Fish Wardrobe Status
  const [skinNotice, setSkinNotice] = useState<string | null>(null);

  const currentRound = diveSchedule[diveIdx];
  const zoneInfo = getOceanZoneLabel(diveDepth);

  // Realtime WebSocket events for Online Puffer Party
  useEffect(() => {
    const unsub = realtime.subscribe((ev) => {
      if (ev.type === 'hello' && ev.overview) {
        const ov = ev.overview as { pufferRooms?: PufferRoomSummary[] };
        if (ov.pufferRooms) setPufferRooms(ov.pufferRooms);
      }
      if (ev.type === 'puffer:list' && Array.isArray(ev.rooms)) {
        setPufferRooms(ev.rooms as PufferRoomSummary[]);
      }
      if (ev.type === 'puffer:state' && ev.room) {
        setActivePuffer(ev.room as PufferRoomState);
        setPufferErr(null);
        setPufferInput('');
        setPufferMathQ(pickMathDiveQuestion(questionPool));
      }
      if (ev.type === 'puffer:error' && typeof ev.error === 'string') {
        setPufferErr(ev.error);
      }
    });
    if (authToken) realtime.send({ type: 'puffer:list' });
    return () => {
      unsub();
      realtime.send({ type: 'puffer:leave' });
    };
  }, [realtime, authToken, questionPool]);

  // Daily Dive 25s Timer
  useEffect(() => {
    if (subMode !== 'daily' || !diveStarted || diveFinished || diveResultMsg) return;
    const t = window.setInterval(() => {
      setDiveSeconds((s) => {
        if (s <= 1) {
          soundFx.playShieldBreak();
          setDiveResultMsg({ text: "Time's up! +0m on this depth check.", ok: false });
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [subMode, diveStarted, diveFinished, diveResultMsg]);

  // Online Puffer Party Fuse Clock + Pop Trigger
  useEffect(() => {
    if (!activePuffer || activePuffer.status !== 'playing') return;
    const t = window.setInterval(() => {
      const rem = Math.max(0, Math.ceil((activePuffer.fuseEndsAt - Date.now()) / 1000));
      setOnlineFuseLeft(rem);
      if (rem === 0 && activePuffer.activeUserId === currentUserId) {
        soundFx.playCrash();
        realtime.send({ type: 'puffer:pop', code: activePuffer.code });
      }
    }, 350);
    return () => window.clearInterval(t);
  }, [activePuffer, currentUserId, realtime]);

  // Solo Bot Puffer Party Fuse Clock + Bot AI Passes
  useEffect(() => {
    if (!soloParty || soloParty.status !== 'playing') return;
    const activePlayer = soloParty.players[soloParty.activeIdx];

    if (activePlayer && activePlayer.userId < 0) {
      const botTimer = window.setTimeout(() => {
        setSoloParty((prev) => {
          if (!prev || prev.status !== 'playing') return prev;
          const cur = prev.players[prev.activeIdx];
          if (!cur || cur.userId >= 0) return prev;

          const botFails = prev.passCount > 10 && Math.random() < 0.24;
          if (botFails) {
            soundFx.playCrash();
            const updatedPlayers = prev.players.map((p, idx) =>
              idx === prev.activeIdx ? { ...p, lives: Math.max(0, p.lives - 1) } : p
            );
            const alive = updatedPlayers.filter((p) => p.lives > 0);
            if (alive.length <= 1) {
              soundFx.playVictory();
              return {
                ...prev,
                status: 'finished',
                players: updatedPlayers,
                winnerName: alive[0]?.displayName || 'You',
                lastEvent: `💥 POP! ${alive[0]?.displayName || 'You'} wins Puffer Party!`,
              };
            }
            const nextAliveIdx = updatedPlayers.findIndex((p) => p.lives > 0);
            return {
              ...prev,
              roundIndex: prev.roundIndex + 1,
              usedAnswers: [],
              players: updatedPlayers,
              activeIdx: nextAliveIdx,
              fuseLeft: 14,
              lastEvent: `💥 POP on ${cur.displayName}! Next round!`,
            };
          }

          const cat = REEF_CATEGORIES[prev.roundIndex % REEF_CATEGORIES.length];
          const pool = [...cat.common, ...cat.uncommon, ...cat.rare].filter(
            (w) => !prev.usedAnswers.includes(w)
          );
          const pickWord = pool[Math.floor(Math.random() * Math.max(1, pool.length))] || 'star';
          let nextIdx = (prev.activeIdx + 1) % prev.players.length;
          while (prev.players[nextIdx].lives <= 0) {
            nextIdx = (nextIdx + 1) % prev.players.length;
          }
          soundFx.playChessMove();
          return {
            ...prev,
            passCount: prev.passCount + 1,
            usedAnswers: [...prev.usedAnswers, pickWord],
            activeIdx: nextIdx,
            fuseLeft: Math.max(7, 15 - Math.floor(prev.passCount * 0.4)),
            lastEvent: `${cur.displayName} passed "${pickWord}"!`,
          };
        });
      }, 1450);
      return () => window.clearTimeout(botTimer);
    }

    const tick = window.setInterval(() => {
      setSoloParty((prev) => {
        if (!prev || prev.status !== 'playing') return prev;
        if (prev.fuseLeft <= 1) {
          soundFx.playCrash();
          const holder = prev.players[prev.activeIdx];
          const updatedPlayers = prev.players.map((p, idx) =>
            idx === prev.activeIdx ? { ...p, lives: Math.max(0, p.lives - 1) } : p
          );
          const alive = updatedPlayers.filter((p) => p.lives > 0);
          if (alive.length <= 1) {
            soundFx.playVictory();
            return {
              ...prev,
              status: 'finished',
              players: updatedPlayers,
              winnerName: alive[0]?.displayName || 'Bot',
              lastEvent: `💥 POP! ${alive[0]?.displayName || 'Diver'} wins Puffer Party!`,
            };
          }
          let nextIdx = (prev.activeIdx + 1) % updatedPlayers.length;
          while (updatedPlayers[nextIdx].lives <= 0) {
            nextIdx = (nextIdx + 1) % updatedPlayers.length;
          }
          return {
            ...prev,
            roundIndex: prev.roundIndex + 1,
            usedAnswers: [],
            players: updatedPlayers,
            activeIdx: nextIdx,
            fuseLeft: 14,
            lastEvent: `💥 Puffer popped on ${holder.displayName}!`,
          };
        }
        return { ...prev, fuseLeft: prev.fuseLeft - 1 };
      });
    }, 1000);
    return () => window.clearInterval(tick);
  }, [soloParty]);

  const handleSubmitDiveRound = (chosen?: string) => {
    if (!currentRound || diveResultMsg) return;
    const ans = (chosen ?? diveInput).trim();
    if (!ans) return;

    if (currentRound.kind === 'math') {
      const ok = checkQuestionAnswer(roundMathQ, ans);
      if (ok) {
        soundFx.playGift();
        setDiveDepth((d) => d + 1600);
        setDiveResultMsg({ text: 'MATH TURBO! +1,600m deeper!', ok: true });
      } else {
        soundFx.playShieldBreak();
        setDiveResultMsg({ text: `Answer: ${roundMathQ.correctAnswer}. (+200m drift)`, ok: false });
        setDiveDepth((d) => d + 200);
      }
      return;
    }

    if (currentRound.category) {
      const ev = evaluateReefAnswer(currentRound.category, ans);
      if (ev.valid) {
        soundFx.playGift();
        setDiveDepth((d) => d + ev.depthMeters);
        setDiveResultMsg({ text: ev.label, ok: true });
      } else {
        soundFx.playShieldBreak();
        setDiveResultMsg({ text: 'Try another valid answer from the category!', ok: false });
      }
    }
  };

  const handleNextDiveRound = async () => {
    if (diveIdx + 1 >= diveSchedule.length) {
      setDiveFinished(true);
      soundFx.playVictory();
      const earnedGems = Math.min(45, 8 + Math.floor(diveDepth / 450));
      const earnedXp = Math.min(180, 25 + Math.floor(diveDepth / 100));
      await onCreditRewards({
        gameId: 'deep_reef_daily',
        score: diveDepth,
        earnedXp,
        earnedGems,
      });
      return;
    }
    setDiveIdx((i) => i + 1);
    setDiveSeconds(25);
    setDiveInput('');
    setDiveResultMsg(null);
    setSonarClue(null);
    setRoundMathQ(pickMathDiveQuestion(questionPool));
  };

  const handleBuySonarHint = async () => {
    if (!currentRound?.category || sonarClue) return;
    try {
      await onSpendGems(15, 'Deep Reef Sonar Hint');
      soundFx.playGemSpend();
      const rarePick =
        currentRound.category.rare[Math.floor(Math.random() * currentRound.category.rare.length)];
      setSonarClue(
        `Rare Radar: starts with "${rarePick[0].toUpperCase()}" (${rarePick.length} letters)`
      );
    } catch (err) {
      setSonarClue(err instanceof Error ? err.message : 'Need 15 Gems.');
    }
  };

  const pufferCategoryIdx = activePuffer
    ? activePuffer.roundIndex % REEF_CATEGORIES.length
    : soloParty
      ? soloParty.roundIndex % REEF_CATEGORIES.length
      : 0;
  const pufferIsMathRound = activePuffer
    ? (activePuffer.passCount + 1) % 3 === 0
    : soloParty
      ? (soloParty.passCount + 1) % 3 === 0
      : false;
  const pufferCat = REEF_CATEGORIES[pufferCategoryIdx];

  const handlePassPuffer = (chosen?: string) => {
    const val = (chosen ?? pufferInput).trim();
    if (!val) return;

    if (pufferIsMathRound) {
      const ok = checkQuestionAnswer(pufferMathQ, val);
      if (!ok) {
        soundFx.playShieldBreak();
        setPufferErr(`Not quite (${pufferMathQ.correctAnswer})—try this next defuse!`);
        setPufferMathQ(pickMathDiveQuestion(questionPool));
        setPufferInput('');
        return;
      }
      soundFx.playNitro();
    } else {
      const used = activePuffer?.usedAnswers || soloParty?.usedAnswers || [];
      if (used.includes(normalizeReefAnswer(val))) {
        setPufferErr('Already used this round! Pick a different answer!');
        return;
      }
      const ev = evaluateReefAnswer(pufferCat, val);
      if (!ev.valid) {
        setPufferErr('Not recognized for this category—try another valid word!');
        return;
      }
      soundFx.playGift();
    }

    setPufferErr(null);
    setPufferInput('');

    if (activePuffer) {
      realtime.send({
        type: 'puffer:pass',
        code: activePuffer.code,
        answerText: pufferIsMathRound ? 'Math Defused!' : val,
        meterGain: pufferIsMathRound ? 35 : evaluateReefAnswer(pufferCat, val).meterGain,
        isMathPass: pufferIsMathRound,
      });
      return;
    }

    if (soloParty) {
      setSoloParty((prev) => {
        if (!prev) return prev;
        const gain = pufferIsMathRound ? 35 : evaluateReefAnswer(pufferCat, val).meterGain;
        const updatedPlayers = prev.players.map((p, idx) => {
          if (idx !== prev.activeIdx) return p;
          const nextMeter = p.rarityMeter + gain;
          const bonusLife = nextMeter >= 100 && p.lives < 4 ? 1 : 0;
          return {
            ...p,
            lives: p.lives + bonusLife,
            rarityMeter: bonusLife ? nextMeter - 100 : nextMeter,
          };
        });
        let nextIdx = (prev.activeIdx + 1) % updatedPlayers.length;
        while (updatedPlayers[nextIdx].lives <= 0) {
          nextIdx = (nextIdx + 1) % updatedPlayers.length;
        }
        return {
          ...prev,
          passCount: prev.passCount + 1,
          usedAnswers: pufferIsMathRound
            ? prev.usedAnswers
            : [...prev.usedAnswers, normalizeReefAnswer(val)],
          players: updatedPlayers,
          activeIdx: nextIdx,
          fuseLeft: Math.max(7, 15 - Math.floor(prev.passCount * 0.4)),
          lastEvent: `You passed "${pufferIsMathRound ? 'Math Defuse!' : val}"!`,
        };
      });
      setPufferMathQ(pickMathDiveQuestion(questionPool));
    }
  };

  const handleStartSoloParty = () => {
    setActivePuffer(null);
    setPufferErr(null);
    setPufferMathQ(pickMathDiveQuestion(questionPool));
    setSoloParty({
      status: 'playing',
      roundIndex: Math.floor(Math.random() * REEF_CATEGORIES.length),
      passCount: 0,
      activeIdx: 0,
      fuseLeft: 16,
      usedAnswers: [],
      winnerName: null,
      lastEvent: 'Solo Reef Puffer Party started! Your turn first!',
      players: [
        {
          userId: 1,
          displayName: progress.displayName || 'You',
          fishId: progress.equippedFishId || 'fish_clown',
          lives: 3,
          rarityMeter: 0,
        },
        ...BOT_DIVERS.map((b) => ({ ...b, lives: 3, rarityMeter: 0 })),
      ],
    });
  };

  const fishSkins = SHOP_CATALOG.filter((i) => i.category === 'fish');

  return (
    <div className="space-y-4">
      {/* Header Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface)] px-3 py-2 text-xs font-extrabold"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Arcade
        </button>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'daily' as const, label: 'Daily Dive', Icon: Anchor },
            { id: 'puffer' as const, label: 'Puffer Party', Icon: Users },
            { id: 'skins' as const, label: 'Fish Skins', Icon: Fish },
          ].map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setSubMode(id)}
              className={`milo-tactile-btn inline-flex items-center gap-1.5 rounded-xl border-b-2 px-3.5 py-2 text-xs font-extrabold ${
                subMode === id
                  ? 'border-[#0284C7] bg-[#0EA5E9] text-white'
                  : 'border-[var(--milo-border)] bg-[var(--milo-surface)]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" /> {label}
            </button>
          ))}
        </div>
      </div>

      {/* MODE 1: DAILY DIVE + MATH TURBO */}
      {subMode === 'daily' && (
        <div className="space-y-4">
          <div
            className={`milo-card relative overflow-hidden rounded-3xl border-cyan-400/40 bg-gradient-to-b p-5 sm:p-6 ${zoneInfo.gradient}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <FishAvatarSvg fishId={progress.equippedFishId || 'fish_clown'} size={56} />
                <div>
                  <div className="text-xs font-extrabold text-cyan-300 uppercase">
                    <Waves className="mr-1 inline h-3.5 w-3.5" />
                    {zoneInfo.name}
                  </div>
                  <div className="font-mono-math text-2xl font-extrabold text-white">
                    {diveDepth.toLocaleString()} m deep
                  </div>
                </div>
              </div>

              {diveStarted && !diveFinished && (
                <div className="flex items-center gap-2">
                  <span className="font-mono-math rounded-full bg-slate-950/60 px-3 py-1 text-xs font-extrabold text-amber-300">
                    <Timer className="mr-1 inline h-3.5 w-3.5" /> {diveSeconds}s
                  </span>
                  <span className="rounded-full bg-cyan-500/20 px-3 py-1 text-xs font-extrabold text-cyan-200">
                    Dive {diveIdx + 1}/7
                  </span>
                </div>
              )}
            </div>

            {!diveStarted ? (
              <div className="mt-5 space-y-3 rounded-2xl bg-slate-950/55 p-5 text-center">
                <h2 className="text-xl font-extrabold text-white">Deep Reef: Daily Dive</h2>
                <p className="mx-auto max-w-lg text-xs text-cyan-100">
                  Sink as deep into the ocean as possible across 7 rounds! Think of the{' '}
                  <strong>rarest valid answer</strong> on 5 category prompts + solve 2 Math Turbo
                  boosts to hit the abyss!
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setDiveStarted(true);
                    setDiveIdx(0);
                    setDiveDepth(0);
                    setDiveSeconds(25);
                    setDiveFinished(false);
                    setDiveResultMsg(null);
                    setRoundMathQ(pickMathDiveQuestion(questionPool));
                  }}
                  className="milo-tactile-btn inline-flex items-center gap-2 rounded-2xl border-b-4 border-[#059669] bg-[#10B981] px-6 py-3 text-sm font-extrabold text-white"
                >
                  <Play className="h-4 w-4 fill-current" /> Start 7-Round Daily Dive
                </button>
              </div>
            ) : diveFinished ? (
              <div className="mt-5 space-y-3 rounded-2xl bg-slate-950/65 p-5 text-center">
                <Trophy className="mx-auto h-10 w-10 text-amber-400" />
                <h2 className="text-2xl font-extrabold text-white">
                  Reached {diveDepth.toLocaleString()}m!
                </h2>
                <p className="text-xs font-bold text-cyan-200">
                  {zoneInfo.name} • Earned +{Math.min(45, 8 + Math.floor(diveDepth / 450))} 💎
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setSeedOffset((s) => s + 1);
                      setDiveIdx(0);
                      setDiveDepth(0);
                      setDiveSeconds(25);
                      setDiveFinished(false);
                      setDiveResultMsg(null);
                      setDiveInput('');
                    }}
                    className="milo-tactile-btn rounded-2xl border-b-4 border-[#0284C7] bg-[#0EA5E9] px-5 py-2.5 text-xs font-extrabold text-white"
                  >
                    Unlimited Fresh Dive
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubMode('puffer')}
                    className="milo-tactile-btn rounded-2xl border-b-4 border-[#7C3AED] bg-[#8B5CF6] px-5 py-2.5 text-xs font-extrabold text-white"
                  >
                    Play Puffer Party
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-5 space-y-3 rounded-2xl bg-slate-950/65 p-5">
                {currentRound.kind === 'math' ? (
                  <>
                    <div className="text-xs font-extrabold text-amber-300 uppercase">
                      ⚡ MATH TURBO DIVE BOOST (+1,600m)
                    </div>
                    <p className="text-base font-extrabold text-white">{roundMathQ.prompt}</p>
                    {roundMathQ.choices.length > 0 ? (
                      <div className="grid gap-2 sm:grid-cols-2">
                        {roundMathQ.choices.map((c, idx) => (
                          <button
                            key={`${roundMathQ.id}_${idx}`}
                            type="button"
                            disabled={Boolean(diveResultMsg)}
                            onClick={() => handleSubmitDiveRound(c)}
                            className="milo-tactile-btn rounded-xl border-2 border-b-4 border-[var(--milo-border)] bg-[var(--milo-surface)] px-4 py-2.5 text-left text-xs font-extrabold hover:border-cyan-400"
                          >
                            {c}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          handleSubmitDiveRound();
                        }}
                        className="flex gap-2"
                      >
                        <input
                          type="text"
                          value={diveInput}
                          disabled={Boolean(diveResultMsg)}
                          onChange={(e) => setDiveInput(e.target.value)}
                          placeholder="Type math answer..."
                          autoFocus
                          className="font-mono-math flex-1 rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface)] px-3.5 py-2.5 text-sm font-bold"
                        />
                        <button
                          type="submit"
                          className="rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-extrabold text-slate-950"
                        >
                          Boost!
                        </button>
                      </form>
                    )}
                  </>
                ) : (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-cyan-300 uppercase">
                        🌊 {currentRound.category?.hintLabel}
                      </span>
                      <button
                        type="button"
                        disabled={Boolean(sonarClue) || progress.gems < 15}
                        onClick={handleBuySonarHint}
                        className="inline-flex items-center gap-1 rounded-xl border border-amber-400/50 bg-amber-500/15 px-3 py-1 text-[11px] font-extrabold text-amber-200 disabled:opacity-45"
                      >
                        <Sparkles className="h-3 w-3" /> Sonar Hint (15 💎)
                      </button>
                    </div>
                    <h3 className="text-lg font-extrabold text-white">
                      {currentRound.category?.title}
                    </h3>
                    {sonarClue && (
                      <div className="rounded-xl bg-cyan-500/20 px-3 py-1.5 text-xs font-bold text-cyan-200">
                        {sonarClue}
                      </div>
                    )}
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleSubmitDiveRound();
                      }}
                      className="flex gap-2"
                    >
                      <input
                        type="text"
                        value={diveInput}
                        disabled={Boolean(diveResultMsg)}
                        onChange={(e) => setDiveInput(e.target.value)}
                        placeholder="Type a rare valid answer..."
                        autoFocus
                        className="flex-1 rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface)] px-3.5 py-2.5 text-sm font-bold"
                      />
                      <button
                        type="submit"
                        disabled={!diveInput.trim() || Boolean(diveResultMsg)}
                        className="milo-tactile-btn rounded-xl border-b-4 border-[#0284C7] bg-[#0EA5E9] px-5 py-2.5 text-xs font-extrabold text-white disabled:opacity-45"
                      >
                        Dive!
                      </button>
                    </form>
                  </>
                )}

                {diveResultMsg && (
                  <div
                    className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3 text-xs font-extrabold ${
                      diveResultMsg.ok
                        ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                        : 'border-amber-400/50 bg-amber-500/20 text-amber-200'
                    }`}
                  >
                    <span>{diveResultMsg.text}</span>
                    {diveResultMsg.ok || diveSeconds === 0 || currentRound.kind === 'math' ? (
                      <button
                        type="button"
                        onClick={handleNextDiveRound}
                        className="rounded-xl bg-emerald-500 px-4 py-1.5 text-xs font-extrabold text-white"
                      >
                        {diveIdx + 1 >= diveSchedule.length ? 'Finish Dive' : 'Sink Deeper ->'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setDiveResultMsg(null)}
                        className="rounded-xl bg-slate-800 px-3 py-1.5 text-xs font-extrabold text-white"
                      >
                        Try Another Word
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {dailyLeaderboard.length > 0 && (
            <div className="milo-card space-y-2 rounded-3xl p-4">
              <div className="text-xs font-extrabold text-cyan-400 uppercase">
                24/7 Deepest Daily Dive Standings
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {dailyLeaderboard.slice(0, 6).map((r, i) => (
                  <div
                    key={r.userId}
                    className="flex items-center justify-between rounded-xl bg-[var(--milo-surface-elevated)] px-3 py-2 text-xs font-bold"
                  >
                    <span>
                      #{i + 1} {r.displayName}
                    </span>
                    <span className="font-mono-math text-cyan-300">
                      {r.bestScore.toLocaleString()}m
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODE 2: PUFFER PARTY */}
      {subMode === 'puffer' && (
        <div className="space-y-4">
          {pufferErr && (
            <div className="rounded-2xl border border-rose-500/40 bg-rose-500/15 px-4 py-2 text-xs font-bold text-rose-300">
              {pufferErr}
            </div>
          )}

          {!activePuffer && !soloParty && (
            <div className="milo-card space-y-4 rounded-3xl border-cyan-400/40 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={!authToken}
                    onClick={() => realtime.send({ type: 'puffer:create', isPublic: true })}
                    className="milo-tactile-btn inline-flex items-center gap-1.5 rounded-2xl border-b-4 border-[#0284C7] bg-[#0EA5E9] px-4 py-2.5 text-xs font-extrabold text-white disabled:opacity-45"
                  >
                    <Plus className="h-4 w-4" /> Host Online Puffer Party
                  </button>
                  <button
                    type="button"
                    onClick={handleStartSoloParty}
                    className="milo-tactile-btn inline-flex items-center gap-1.5 rounded-2xl border-b-4 border-[#059669] bg-[#10B981] px-4 py-2.5 text-xs font-extrabold text-white"
                  >
                    <Play className="h-4 w-4 fill-current" /> Instant Solo vs 3 Fish Bots
                  </button>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (pufferJoinCode.trim()) {
                      realtime.send({
                        type: 'puffer:join',
                        code: pufferJoinCode.trim().toUpperCase(),
                      });
                    }
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="text"
                    value={pufferJoinCode}
                    onChange={(e) => setPufferJoinCode(e.target.value.toUpperCase())}
                    placeholder="4-letter code..."
                    className="font-mono-math w-36 rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3 py-1.5 text-xs font-bold uppercase"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 rounded-xl bg-[#2563EB] px-3 py-1.5 text-xs font-extrabold text-white"
                  >
                    <Send className="h-3.5 w-3.5" /> Join
                  </button>
                </form>
              </div>

              {pufferRooms.length > 0 && (
                <div className="grid gap-2 sm:grid-cols-2">
                  {pufferRooms.map((r) => (
                    <button
                      key={r.code}
                      type="button"
                      onClick={() => realtime.send({ type: 'puffer:join', code: r.code })}
                      className="flex items-center justify-between rounded-2xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] p-3 text-left text-xs font-bold hover:border-cyan-400"
                    >
                      <span>
                        🐡 {r.hostName}&apos;s Reef [{r.code}] • {r.playerCount} fish
                      </span>
                      <span className="text-cyan-300">Join</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {(activePuffer || soloParty) && (
            <div className="milo-card space-y-4 rounded-3xl border-cyan-400/50 bg-gradient-to-b from-cyan-950/60 to-slate-950 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-extrabold text-cyan-300">
                  {activePuffer
                    ? `ONLINE REEF CODE: ${activePuffer.code}`
                    : 'BOT REEF PUFFER PARTY'}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    realtime.send({ type: 'puffer:leave' });
                    setActivePuffer(null);
                    setSoloParty(null);
                  }}
                  className="rounded-xl border border-[var(--milo-border)] px-3 py-1 text-xs font-bold"
                >
                  Leave Reef
                </button>
              </div>

              {/* Players + Pulsing Puffer Holder */}
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                {(activePuffer?.players || soloParty?.players || []).map((p, idx) => {
                  const isActive = activePuffer
                    ? activePuffer.activeUserId === p.userId && activePuffer.status === 'playing'
                    : soloParty?.activeIdx === idx && soloParty.status === 'playing';
                  const fuse = activePuffer ? onlineFuseLeft : (soloParty?.fuseLeft ?? 15);
                  return (
                    <div
                      key={p.userId}
                      className={`flex items-center gap-3 rounded-2xl border-2 p-3 transition ${
                        isActive
                          ? 'border-amber-400 bg-amber-500/15 ring-2 ring-amber-400/40'
                          : p.lives <= 0
                            ? 'border-slate-800 bg-slate-950/50 opacity-45'
                            : 'border-[var(--milo-border)] bg-[var(--milo-surface-elevated)]'
                      }`}
                    >
                      <FishAvatarSvg fishId={p.fishId} size={42} />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-xs font-extrabold">{p.displayName}</div>
                        <div className="flex items-center gap-0.5 text-[11px] text-rose-400">
                          {Array.from({ length: p.lives }).map((_, hi) => (
                            <Heart key={hi} className="h-3 w-3 fill-current" />
                          ))}
                          {p.lives === 0 && <span className="text-slate-400">Eliminated</span>}
                        </div>
                        {isActive && (
                          <div className="mt-0.5 font-mono-math animate-pulse text-[11px] font-extrabold text-amber-300">
                            🐡 FUSE: {fuse}s
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Waiting Lobby Start Button */}
              {activePuffer?.status === 'waiting' && (
                <div className="space-y-3 rounded-2xl bg-slate-900/80 p-4 text-center">
                  <p className="text-xs text-cyan-200">
                    Share code <strong>{activePuffer.code}</strong> with friends, or launch right
                    now with AI Reef Bots!
                  </p>
                  <div className="flex flex-wrap justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        realtime.send({
                          type: 'puffer:start',
                          code: activePuffer.code,
                          withBots: true,
                        })
                      }
                      className="milo-tactile-btn inline-flex items-center gap-2 rounded-2xl border-b-4 border-[#0284C7] bg-[#0EA5E9] px-5 py-2.5 text-xs font-extrabold text-white"
                    >
                      <Play className="h-4 w-4 fill-current" /> Start Online + Reef Bots
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        realtime.send({
                          type: 'puffer:start',
                          code: activePuffer.code,
                          withBots: false,
                        })
                      }
                      className="milo-tactile-btn inline-flex items-center gap-2 rounded-2xl border-b-4 border-[#059669] bg-[#10B981] px-5 py-2.5 text-xs font-extrabold text-white"
                    >
                      <Play className="h-4 w-4 fill-current" /> Start Pure Online
                    </button>
                  </div>
                </div>
              )}

              {/* Active Pass Prompt / Math Defuse */}
              {((activePuffer &&
                activePuffer.status === 'playing' &&
                activePuffer.activeUserId === currentUserId) ||
                (soloParty && soloParty.status === 'playing' && soloParty.activeIdx === 0)) && (
                <div className="space-y-3 rounded-2xl border-2 border-amber-400 bg-slate-950/80 p-4">
                  {pufferIsMathRound ? (
                    <>
                      <div className="text-xs font-extrabold text-amber-300 uppercase">
                        ⚡ MATH PUFFER DEFUSE! SOLVE TO PASS!
                      </div>
                      <p className="text-base font-extrabold text-white">{pufferMathQ.prompt}</p>
                      {pufferMathQ.choices.length > 0 ? (
                        <div className="grid grid-cols-2 gap-2">
                          {pufferMathQ.choices.map((c, idx) => (
                            <button
                              key={`${pufferMathQ.id}_${idx}`}
                              type="button"
                              onClick={() => handlePassPuffer(c)}
                              className="rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface)] px-3 py-2 text-left text-xs font-extrabold hover:border-amber-400"
                            >
                              {c}
                            </button>
                          ))}
                        </div>
                      ) : (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            handlePassPuffer();
                          }}
                          className="flex gap-2"
                        >
                          <input
                            type="text"
                            value={pufferInput}
                            onChange={(e) => setPufferInput(e.target.value)}
                            autoFocus
                            className="font-mono-math flex-1 rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface)] px-3 py-2 text-sm font-bold"
                          />
                          <button
                            type="submit"
                            className="rounded-xl bg-amber-500 px-4 py-2 text-xs font-extrabold text-slate-950"
                          >
                            Pass!
                          </button>
                        </form>
                      )}
                    </>
                  ) : (
                    <>
                      <div className="text-xs font-extrabold text-cyan-300 uppercase">
                        🐡 PASS THE PUFFER: {pufferCat.title}
                      </div>
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          handlePassPuffer();
                        }}
                        className="flex gap-2"
                      >
                        <input
                          type="text"
                          value={pufferInput}
                          onChange={(e) => setPufferInput(e.target.value)}
                          placeholder="Type an unused answer fast!"
                          autoFocus
                          className="flex-1 rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface)] px-3.5 py-2.5 text-sm font-bold"
                        />
                        <button
                          type="submit"
                          className="milo-tactile-btn rounded-xl border-b-4 border-[#059669] bg-[#10B981] px-5 py-2.5 text-xs font-extrabold text-white"
                        >
                          Pass!
                        </button>
                      </form>
                    </>
                  )}
                </div>
              )}

              <div className="rounded-xl bg-slate-950/60 px-3 py-2 text-xs font-bold text-cyan-200">
                {activePuffer?.lastEvent || soloParty?.lastEvent}
              </div>

              {(activePuffer?.status === 'finished' || soloParty?.status === 'finished') && (
                <div className="rounded-2xl border border-amber-400/50 bg-amber-500/15 p-4 text-center space-y-2">
                  <Trophy className="mx-auto h-8 w-8 text-amber-400" />
                  <div className="text-base font-extrabold">
                    {soloParty
                      ? `${soloParty.winnerName} Wins Puffer Party!`
                      : 'Puffer Party Complete!'}
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await onCreditRewards({
                        gameId: 'puffer_party',
                        score: 100,
                        earnedXp: 30,
                        earnedGems: 12,
                      });
                      setSoloParty(null);
                      setActivePuffer(null);
                    }}
                    className="milo-tactile-btn rounded-xl border-b-4 border-[#059669] bg-[#10B981] px-4 py-2 text-xs font-extrabold text-white"
                  >
                    Claim +12 💎 &amp; Play Again
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* MODE 3: UNLOCKABLE REEF FISH SKINS WARDROBE */}
      {subMode === 'skins' && (
        <div className="space-y-3">
          {skinNotice && (
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-xs font-extrabold text-emerald-300">
              {skinNotice}
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {fishSkins.map((skin) => {
              const owned = skin.cost === 0 || progress.ownedItems.includes(skin.id);
              const equipped = progress.equippedFishId === skin.id;
              return (
                <div
                  key={skin.id}
                  className={`milo-card flex flex-col justify-between gap-3 rounded-3xl p-4 ${
                    equipped ? 'border-cyan-400 ring-2 ring-cyan-500/30' : ''
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <FishAvatarSvg fishId={skin.id} size={52} />
                    <div>
                      <div className="text-sm font-extrabold">{skin.name}</div>
                      <p className="text-[11px] text-[var(--milo-text-secondary)]">
                        {skin.description}
                      </p>
                    </div>
                  </div>
                  {equipped ? (
                    <span className="inline-flex items-center justify-center gap-1 rounded-xl border border-emerald-500/40 bg-emerald-500/15 py-2 text-xs font-extrabold text-emerald-300">
                      <Check className="h-3.5 w-3.5" /> Swimming Now
                    </span>
                  ) : owned ? (
                    <button
                      type="button"
                      onClick={async () => {
                        await onEquipSkin(skin.id);
                        setSkinNotice(`Equipped ${skin.name}!`);
                      }}
                      className="milo-tactile-btn rounded-xl border-b-4 border-[#059669] bg-[#10B981] py-2 text-xs font-extrabold text-white"
                    >
                      Equip
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={progress.gems < skin.cost}
                      onClick={async () => {
                        try {
                          await onPurchaseSkin(skin.id);
                          soundFx.playVictory();
                          setSkinNotice(`Unlocked & equipped ${skin.name}!`);
                        } catch (err) {
                          setSkinNotice(err instanceof Error ? err.message : 'Not enough Gems.');
                        }
                      }}
                      className="milo-tactile-btn inline-flex items-center justify-center gap-1 rounded-xl border-b-4 border-[#B45309] bg-[#F59E0B] py-2 text-xs font-extrabold text-slate-950 disabled:opacity-45"
                    >
                      <Gem className="h-3.5 w-3.5" /> Unlock ({skin.cost})
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
