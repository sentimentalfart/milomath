import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Anchor,
  ArrowLeft,
  Bomb,
  Box,
  Check,
  Fish,
  Flame,
  Gem,
  Heart,
  Infinity as InfinityIcon,
  Layers,
  Lightbulb,
  Play,
  Plus,
  Send,
  Sparkles,
  Timer,
  Trophy,
  Users,
  Waves,
  Zap,
} from 'lucide-react';
import { checkQuestionAnswer } from '../../engine/answerChecker';
import { fetchGameLeaderboard } from '../../engine/apiClient';
import { generateFreshQuestions } from '../../engine/dynamicQuestions';
import {
  ALL_REEF_CATEGORIES,
  buildDiveSchedule,
  buildMinillionSchedule,
  buildPackSchedule,
  evaluateReefAnswer,
  getCategoriesForPack,
  normalizeReefAnswer,
  REEF_CATEGORIES,
  type DiveRoundItem,
  type ReefPackId,
  type ReefPromptCategory,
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

export type DeepReefTabId = 'daily' | 'puffer' | 'minillion' | 'unlimited' | 'packs' | 'skins';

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

function PufferBombSvg({ fuseLeft, maxFuse = 16 }: { fuseLeft: number; maxFuse?: number }) {
  const ratio = Math.max(0, Math.min(1, 1 - fuseLeft / maxFuse));
  const scale = 0.85 + ratio * 0.42;
  const danger = fuseLeft <= 5;
  const warn = fuseLeft <= 9 && !danger;
  const bodyColor = danger ? '#ef4444' : warn ? '#f59e0b' : '#06b6d4';
  const strokeColor = danger ? '#fecaca' : warn ? '#fef08a' : '#cffafe';
  return (
    <div
      className={`relative flex items-center justify-center transition-transform duration-300 ${
        danger ? 'milo-puffer-shake' : ''
      }`}
      style={{ transform: `scale(${scale.toFixed(2)})` }}
    >
      <svg width="88" height="88" viewBox="0 0 80 80" className="drop-shadow-xl">
        <polygon points="40,4 45,16 35,16" fill="#fde047" />
        <polygon points="40,76 45,64 35,64" fill="#fde047" />
        <polygon points="4,40 16,35 16,45" fill="#fde047" />
        <polygon points="76,40 64,35 64,45" fill="#fde047" />
        <polygon points="14,14 24,20 19,25" fill="#fde047" />
        <polygon points="66,14 56,20 61,25" fill="#fde047" />
        <polygon points="14,66 24,60 19,55" fill="#fde047" />
        <polygon points="66,66 56,60 61,55" fill="#fde047" />
        <circle cx="40" cy="40" r="24" fill={bodyColor} stroke={strokeColor} strokeWidth="3.5" />
        <circle cx="31" cy="35" r="4" fill="#0f172a" />
        <circle cx="49" cy="35" r="4" fill="#0f172a" />
        <circle cx="32" cy="34" r="1.4" fill="#ffffff" />
        <circle cx="50" cy="34" r="1.4" fill="#ffffff" />
        {danger ? (
          <circle cx="40" cy="49" r="5" fill="#0f172a" />
        ) : (
          <ellipse cx="40" cy="48" rx="6" ry="3.5" fill="#0f172a" />
        )}
      </svg>
    </div>
  );
}

function getOceanZoneLabel(depth: number): { name: string; gradient: string } {
  if (depth >= 8500) {
    return {
      name: 'One in a Krillion (Hadal Trench)',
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

function getMinillionLayerLabel(depth: number): { name: string; gradient: string } {
  if (depth >= 8000) {
    return {
      name: 'End Cities & Void Islands (One in a Minillion!)',
      gradient: 'from-purple-950 via-fuchsia-950 to-slate-950',
    };
  }
  if (depth >= 5000) {
    return {
      name: 'The Nether & Ancient Debris Layer',
      gradient: 'from-rose-950 via-amber-950 to-slate-950',
    };
  }
  if (depth >= 2500) {
    return {
      name: 'Y = -58 Deepslate Diamond Veins',
      gradient: 'from-cyan-950 via-slate-900 to-black',
    };
  }
  if (depth >= 900) {
    return {
      name: 'Stone & Lush Dripstone Caves',
      gradient: 'from-emerald-950 via-slate-900 to-slate-950',
    };
  }
  return {
    name: 'Overworld Spawn (Y = 64 Grass)',
    gradient: 'from-emerald-900/80 via-green-950 to-slate-950',
  };
}

function currentTimestampMs(): number {
  return Date.now();
}

function pickRandomIndex(len: number): number {
  return Math.floor(Math.random() * Math.max(1, len));
}

function pickRandomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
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
    prompt: `Turbo Boost Math: ${a} × ${b} = ?`,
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

const PACK_OPTIONS: { id: ReefPackId; label: string; emoji: string; desc: string }[] = [
  {
    id: 'classic',
    label: 'Krillion Classic Mix',
    emoji: '🌊',
    desc: 'All 24 Krillion everyday, food, pop & science prompts!',
  },
  {
    id: 'minillion',
    label: 'Minillion (Minecraft)',
    emoji: '⛏️',
    desc: 'Mobs, blocks, biomes, enchants, potions & redstone!',
  },
  {
    id: 'food',
    label: 'Food & Snacks',
    emoji: '🍕',
    desc: 'Fast food chains, pizza toppings, fruits, ice cream & candy!',
  },
  {
    id: 'pop',
    label: 'Pop Culture & Games',
    emoji: '🎮',
    desc: 'Video games, superheroes, movies & board games!',
  },
  {
    id: 'science',
    label: 'STEM & Space',
    emoji: '🧪',
    desc: 'Planets, elements, weather, math & minerals!',
  },
  {
    id: 'world',
    label: 'World & Nature',
    emoji: '🦖',
    desc: 'Countries, U.S. states, dinosaurs, birds & mythical creatures!',
  },
];

export function DeepReefGame({
  progress,
  questionPool,
  currentUserId,
  authToken,
  realtime,
  initialPufferRooms,
  dailyLeaderboard,
  initialSubMode = 'daily',
  onSpendGems,
  onPurchaseSkin,
  onEquipSkin,
  onCreditRewards,
  onMathSolved,
  onExit,
}: {
  progress: UserProgressSnapshot;
  questionPool: MathQuestion[];
  currentUserId: number;
  authToken: string | null;
  realtime: MiloRealtimeClient;
  initialPufferRooms: PufferRoomSummary[];
  dailyLeaderboard: GameLeaderboardEntry[];
  initialSubMode?: DeepReefTabId;
  onSpendGems: (amount: number, reason: string) => Promise<void>;
  onPurchaseSkin: (itemId: string) => Promise<void>;
  onEquipSkin: (itemId: string) => Promise<void>;
  onCreditRewards: (payload: {
    gameId: string;
    score: number;
    earnedXp: number;
    earnedGems: number;
  }) => Promise<void>;
  onMathSolved?: (count?: number) => void;
  onExit: () => void;
}) {
  const [subMode, setSubMode] = useState<DeepReefTabId>(initialSubMode);
  const todayEpoch = getLocalEpochDay();
  const effectivePlayerName = progress.gamerUsername || progress.displayName || 'You';

  // ---------------- Daily Dive State ----------------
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

  // ---------------- Minillion (Minecraft Trivia) State ----------------
  const [miniOffset, setMiniOffset] = useState(0);
  const miniSchedule = useMemo(
    () => buildMinillionSchedule(todayEpoch, miniOffset),
    [todayEpoch, miniOffset]
  );
  const [miniIdx, setMiniIdx] = useState(0);
  const [miniDepth, setMiniDepth] = useState(0);
  const [miniSeconds, setMiniSeconds] = useState(25);
  const [miniStarted, setMiniStarted] = useState(false);
  const [miniFinished, setMiniFinished] = useState(false);
  const [miniInput, setMiniInput] = useState('');
  const [miniResultMsg, setMiniResultMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [miniClue, setMiniClue] = useState<string | null>(null);
  const [miniMathQ, setMiniMathQ] = useState<MathQuestion>(() =>
    pickMathDiveQuestion(questionPool)
  );
  const [miniLb, setMiniLb] = useState<GameLeaderboardEntry[]>([]);

  // ---------------- Krillion Unlimited Streak Mode ----------------
  const [unlimActive, setUnlimActive] = useState(false);
  const [unlimOver, setUnlimOver] = useState(false);
  const [unlimHearts, setUnlimHearts] = useState(3);
  const [unlimStreak, setUnlimStreak] = useState(0);
  const [unlimScore, setUnlimScore] = useState(0);
  const [unlimRound, setUnlimRound] = useState(1);
  const [unlimCat, setUnlimCat] = useState<ReefPromptCategory>(() => REEF_CATEGORIES[0]);
  const [unlimMathQ, setUnlimMathQ] = useState<MathQuestion>(() =>
    pickMathDiveQuestion(questionPool)
  );
  const [unlimInput, setUnlimInput] = useState('');
  const [unlimMsg, setUnlimMsg] = useState<string | null>(null);
  const [unlimLb, setUnlimLb] = useState<GameLeaderboardEntry[]>([]);

  // ---------------- Themed Pack Sprint ----------------
  const [selectedPack, setSelectedPack] = useState<ReefPackId>('food');
  const [packOffset, setPackOffset] = useState(0);
  const packSchedule = useMemo(
    () => buildPackSchedule(selectedPack, packOffset),
    [selectedPack, packOffset]
  );
  const [packIdx, setPackIdx] = useState(0);
  const [packScore, setPackScore] = useState(0);
  const [packStarted, setPackStarted] = useState(false);
  const [packFinished, setPackFinished] = useState(false);
  const [packInput, setPackInput] = useState('');
  const [packMsg, setPackMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [packMathQ, setPackMathQ] = useState<MathQuestion>(() =>
    pickMathDiveQuestion(questionPool)
  );

  // ---------------- Overhauled Puffer Party State ----------------
  const [pufferPack, setPufferPack] = useState<ReefPackId>('classic');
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
    lastTierBadge: string | null;
    freeHintUsedThisRound: boolean;
    packId: ReefPackId;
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
  const [pufferBoostModal, setPufferBoostModal] = useState<MathQuestion | null>(null);
  const [pufferBoostAns, setPufferBoostAns] = useState('');
  const [pufferHintText, setPufferHintText] = useState<string | null>(null);
  const [pufferJoinCode, setPufferJoinCode] = useState('');
  const [pufferErr, setPufferErr] = useState<string | null>(null);
  const [onlineFuseLeft, setOnlineFuseLeft] = useState(16);

  // Fish Wardrobe Status
  const [skinNotice, setSkinNotice] = useState<string | null>(null);

  const currentRound = diveSchedule[diveIdx];
  const zoneInfo = getOceanZoneLabel(diveDepth);
  const miniRound = miniSchedule[miniIdx];
  const miniZone = getMinillionLayerLabel(miniDepth);
  const packRound = packSchedule[packIdx];

  useEffect(() => {
    if (!authToken) return;
    fetchGameLeaderboard(authToken, 'minillion')
      .then(setMiniLb)
      .catch(() => {});
    fetchGameLeaderboard(authToken, 'deep_reef_unlimited')
      .then(setUnlimLb)
      .catch(() => {});
  }, [authToken]);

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
        setPufferHintText(null);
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

  // Minillion 25s Timer
  useEffect(() => {
    if (subMode !== 'minillion' || !miniStarted || miniFinished || miniResultMsg) return;
    const t = window.setInterval(() => {
      setMiniSeconds((s) => {
        if (s <= 1) {
          soundFx.playShieldBreak();
          setMiniResultMsg({ text: "Time's up! Keep mining next layer.", ok: false });
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [subMode, miniStarted, miniFinished, miniResultMsg]);

  // Online Puffer Party Fuse Clock + Pop Trigger
  useEffect(() => {
    if (!activePuffer || activePuffer.status !== 'playing') return;
    const t = window.setInterval(() => {
      const rem = Math.max(0, Math.ceil((activePuffer.fuseEndsAt - currentTimestampMs()) / 1000));
      setOnlineFuseLeft(rem);
      if (rem === 0 && activePuffer.activeUserId === currentUserId) {
        soundFx.playCrash();
        realtime.send({ type: 'puffer:pop', code: activePuffer.code });
      }
    }, 350);
    return () => window.clearInterval(t);
  }, [activePuffer, currentUserId, realtime]);

  // Solo Bot Puffer Party Fuse Clock + Lively Smart Fish Bots
  useEffect(() => {
    if (!soloParty || soloParty.status !== 'playing' || pufferBoostModal) return;
    const activePlayer = soloParty.players[soloParty.activeIdx];

    if (activePlayer && activePlayer.userId < 0) {
      const botTimer = window.setTimeout(() => {
        setSoloParty((prev) => {
          if (!prev || prev.status !== 'playing') return prev;
          const cur = prev.players[prev.activeIdx];
          if (!cur || cur.userId >= 0) return prev;

          const botFails = prev.passCount > 11 && Math.random() < 0.25;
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
                lastTierBadge: null,
              };
            }
            const nextAliveIdx = updatedPlayers.findIndex((p) => p.lives > 0);
            return {
              ...prev,
              roundIndex: prev.roundIndex + 1,
              usedAnswers: [],
              players: updatedPlayers,
              activeIdx: nextAliveIdx,
              fuseLeft: 15,
              freeHintUsedThisRound: false,
              lastEvent: `💥 POP on ${cur.displayName}! Fresh prompt loaded!`,
              lastTierBadge: null,
            };
          }

          const cats = getCategoriesForPack(prev.packId);
          const cat = cats[prev.roundIndex % cats.length];
          const isBotMath = (prev.passCount + 1) % 3 === 0;
          let passDisplay = 'Math Defused!';
          let tierTag = '⚡ Math Pass';
          const nextUsed = [...prev.usedAnswers];

          if (!isBotMath) {
            const pool = [...cat.common, ...cat.uncommon, ...cat.rare].filter(
              (w) => !prev.usedAnswers.includes(normalizeReefAnswer(w))
            );
            const chosen = pickRandomItem(pool.length > 0 ? pool : cat.common);
            passDisplay = chosen;
            const evalRes = evaluateReefAnswer(cat, chosen);
            tierTag =
              evalRes.tier === 'rare'
                ? '🦈 RARE!'
                : evalRes.tier === 'uncommon'
                  ? '🐠 UNCOMMON'
                  : '🫧 COMMON';
            nextUsed.push(normalizeReefAnswer(chosen));
          }

          let nextIdx = (prev.activeIdx + 1) % prev.players.length;
          while (prev.players[nextIdx].lives <= 0) {
            nextIdx = (nextIdx + 1) % prev.players.length;
          }
          soundFx.playChessMove();
          return {
            ...prev,
            passCount: prev.passCount + 1,
            usedAnswers: nextUsed,
            activeIdx: nextIdx,
            fuseLeft: Math.max(8, 16 - Math.floor(prev.passCount * 0.35)),
            lastEvent: `${cur.displayName} played "${passDisplay}"!`,
            lastTierBadge: tierTag,
          };
        });
      }, 1350);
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
              lastTierBadge: null,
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
            fuseLeft: 15,
            freeHintUsedThisRound: false,
            lastEvent: `💥 Puffer popped on ${holder.displayName}!`,
            lastTierBadge: null,
          };
        }
        return { ...prev, fuseLeft: prev.fuseLeft - 1 };
      });
    }, 1000);
    return () => window.clearInterval(tick);
  }, [soloParty, pufferBoostModal]);

  // ---------------- Daily Dive Handlers ----------------
  const handleSubmitDiveRound = (chosen?: string) => {
    if (!currentRound || diveResultMsg) return;
    const ans = (chosen ?? diveInput).trim();
    if (!ans) return;

    if (currentRound.kind === 'math') {
      const ok = checkQuestionAnswer(roundMathQ, ans);
      if (ok) {
        soundFx.playGift();
        onMathSolved?.(1);
        setDiveDepth((d) => d + 1600);
        setDiveResultMsg({
          text: '⚡ MATH TURBO BOOST! +1,600m deeper & Streak progress!',
          ok: true,
        });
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
        setDiveResultMsg({ text: ev.label, ok: false });
      }
    }
  };

  const handleNextDiveRound = async () => {
    if (diveIdx + 1 >= diveSchedule.length) {
      setDiveFinished(true);
      soundFx.playVictory();
      const earnedGems = Math.min(45, 8 + Math.floor(diveDepth / 450));
      const earnedXp = Math.min(180, 25 + Math.floor(diveDepth / 100));
      await onCreditRewards({ gameId: 'deep_reef_daily', score: diveDepth, earnedXp, earnedGems });
      return;
    }
    setDiveIdx((i) => i + 1);
    setDiveSeconds(25);
    setDiveInput('');
    setDiveResultMsg(null);
    setSonarClue(null);
    setRoundMathQ(pickMathDiveQuestion(questionPool));
  };

  const handleBuySonarHint = async (
    targetCat: ReefPromptCategory | undefined,
    setClue: (s: string) => void
  ) => {
    if (!targetCat) return;
    try {
      await onSpendGems(15, 'Deep Reef Sonar Hint');
      soundFx.playGemSpend();
      const rarePick = pickRandomItem(targetCat.rare);
      setClue(
        `Rare Radar: starts with "${rarePick[0].toUpperCase()}" (${rarePick.length} letters)`
      );
    } catch (err) {
      setClue(err instanceof Error ? err.message : 'Need 15 Gems.');
    }
  };

  // ---------------- Minillion Handlers ----------------
  const handleSubmitMinillion = (chosen?: string) => {
    if (!miniRound || miniResultMsg) return;
    const ans = (chosen ?? miniInput).trim();
    if (!ans) return;

    if (miniRound.kind === 'math') {
      const ok = checkQuestionAnswer(miniMathQ, ans);
      if (ok) {
        soundFx.playGift();
        onMathSolved?.(1);
        setMiniDepth((d) => d + 1700);
        setMiniResultMsg({
          text: '⛏️ REDSTONE TURBO PICKAXE! +1,700m & Streak progress!',
          ok: true,
        });
      } else {
        soundFx.playShieldBreak();
        setMiniResultMsg({
          text: `Redstone check was ${miniMathQ.correctAnswer}. (+200m)`,
          ok: false,
        });
        setMiniDepth((d) => d + 200);
      }
      return;
    }

    if (miniRound.category) {
      const ev = evaluateReefAnswer(miniRound.category, ans);
      if (ev.valid) {
        soundFx.playGift();
        setMiniDepth((d) => d + ev.depthMeters);
        setMiniResultMsg({ text: ev.label.replace('KRILLION', 'MINILLION'), ok: true });
      } else {
        soundFx.playShieldBreak();
        setMiniResultMsg({
          text: 'Not in Minecraft Codex yet—try another mob/block/biome!',
          ok: false,
        });
      }
    }
  };

  const handleNextMinillionRound = async () => {
    if (miniIdx + 1 >= miniSchedule.length) {
      setMiniFinished(true);
      soundFx.playVictory();
      const earnedGems = Math.min(45, 10 + Math.floor(miniDepth / 450));
      const earnedXp = Math.min(180, 30 + Math.floor(miniDepth / 100));
      await onCreditRewards({ gameId: 'minillion', score: miniDepth, earnedXp, earnedGems });
      if (authToken)
        fetchGameLeaderboard(authToken, 'minillion')
          .then(setMiniLb)
          .catch(() => {});
      return;
    }
    setMiniIdx((i) => i + 1);
    setMiniSeconds(25);
    setMiniInput('');
    setMiniResultMsg(null);
    setMiniClue(null);
    setMiniMathQ(pickMathDiveQuestion(questionPool));
  };

  // ---------------- Krillion Unlimited Handlers ----------------
  const startUnlimited = () => {
    setUnlimActive(true);
    setUnlimOver(false);
    setUnlimHearts(3);
    setUnlimStreak(0);
    setUnlimScore(0);
    setUnlimRound(1);
    setUnlimCat(pickRandomItem(ALL_REEF_CATEGORIES));
    setUnlimMathQ(pickMathDiveQuestion(questionPool));
    setUnlimInput('');
    setUnlimMsg('Krillion Unlimited active! Every 3rd prompt is a Math Surge!');
  };

  const handleSubmitUnlimited = async (chosen?: string) => {
    if (!unlimActive || unlimOver) return;
    const val = (chosen ?? unlimInput).trim();
    if (!val) return;
    const isMathTurn = unlimRound % 3 === 0;

    if (isMathTurn) {
      const ok = checkQuestionAnswer(unlimMathQ, val);
      if (ok) {
        soundFx.playSuccess();
        onMathSolved?.(1);
        const pts = 450 + unlimStreak * 80;
        setUnlimScore((s) => s + pts);
        setUnlimStreak((st) => st + 1);
        setUnlimMsg(`⚡ Math Surge Cleared! +${pts} pts!`);
      } else {
        soundFx.playError();
        const rem = unlimHearts - 1;
        setUnlimHearts(rem);
        setUnlimStreak(0);
        setUnlimMsg(`Answer was ${unlimMathQ.correctAnswer} (-1 Heart)`);
        if (rem <= 0) {
          setUnlimOver(true);
          await onCreditRewards({
            gameId: 'deep_reef_unlimited',
            score: unlimScore,
            earnedXp: 35,
            earnedGems: 12,
          });
          if (authToken)
            fetchGameLeaderboard(authToken, 'deep_reef_unlimited')
              .then(setUnlimLb)
              .catch(() => {});
          return;
        }
      }
    } else {
      const ev = evaluateReefAnswer(unlimCat, val);
      if (ev.valid) {
        soundFx.playGift();
        const mult = 1 + Math.min(2, unlimStreak * 0.25);
        const pts = Math.round((ev.depthMeters / 2) * mult);
        setUnlimScore((s) => s + pts);
        setUnlimStreak((st) => st + 1);
        setUnlimMsg(`${ev.label} • +${pts} pts!`);
      } else {
        soundFx.playCrash();
        const rem = unlimHearts - 1;
        setUnlimHearts(rem);
        setUnlimStreak(0);
        setUnlimMsg(`Unrecognized for "${unlimCat.title}" (-1 Heart)`);
        if (rem <= 0) {
          setUnlimOver(true);
          await onCreditRewards({
            gameId: 'deep_reef_unlimited',
            score: unlimScore,
            earnedXp: 35,
            earnedGems: 12,
          });
          if (authToken)
            fetchGameLeaderboard(authToken, 'deep_reef_unlimited')
              .then(setUnlimLb)
              .catch(() => {});
          return;
        }
      }
    }

    setUnlimRound((r) => r + 1);
    setUnlimCat(pickRandomItem(ALL_REEF_CATEGORIES));
    setUnlimMathQ(pickMathDiveQuestion(questionPool));
    setUnlimInput('');
  };

  // ---------------- Themed Pack Sprint Handlers ----------------
  const handleSubmitPack = async (chosen?: string) => {
    if (!packRound || packMsg) return;
    const ans = (chosen ?? packInput).trim();
    if (!ans) return;

    if (packRound.kind === 'math') {
      const ok = checkQuestionAnswer(packMathQ, ans);
      if (ok) {
        soundFx.playSuccess();
        onMathSolved?.(1);
        setPackScore((s) => s + 1500);
        setPackMsg({ text: '⚡ Pack Math Bonus! +1,500 pts & Streak progress!', ok: true });
      } else {
        soundFx.playError();
        setPackMsg({ text: `Math answer: ${packMathQ.correctAnswer}. (+250 pts)`, ok: false });
        setPackScore((s) => s + 250);
      }
      return;
    }

    if (packRound.category) {
      const ev = evaluateReefAnswer(packRound.category, ans);
      if (ev.valid) {
        soundFx.playGift();
        setPackScore((s) => s + ev.depthMeters);
        setPackMsg({ text: ev.label, ok: true });
      } else {
        soundFx.playShieldBreak();
        setPackMsg({ text: ev.label, ok: false });
      }
    }
  };

  const handleNextPackRound = async () => {
    if (packIdx + 1 >= packSchedule.length) {
      setPackFinished(true);
      soundFx.playVictory();
      await onCreditRewards({
        gameId: 'deep_reef_daily',
        score: packScore,
        earnedXp: 40,
        earnedGems: 14,
      });
      return;
    }
    setPackIdx((i) => i + 1);
    setPackInput('');
    setPackMsg(null);
    setPackMathQ(pickMathDiveQuestion(questionPool));
  };

  // ---------------- Puffer Party Helpers & Pass ----------------
  const activePartyPackCats = useMemo(
    () => getCategoriesForPack(soloParty?.packId || pufferPack),
    [soloParty?.packId, pufferPack]
  );
  const pufferCategoryIdx = activePuffer
    ? activePuffer.roundIndex % ALL_REEF_CATEGORIES.length
    : soloParty
      ? soloParty.roundIndex % activePartyPackCats.length
      : 0;
  const pufferIsMathRound = activePuffer
    ? (activePuffer.passCount + 1) % 3 === 0
    : soloParty
      ? (soloParty.passCount + 1) % 3 === 0
      : false;
  const pufferCat = activePuffer
    ? ALL_REEF_CATEGORIES[pufferCategoryIdx]
    : activePartyPackCats[pufferCategoryIdx];

  const handleFreeFirstLetterHint = () => {
    const used = activePuffer?.usedAnswers || soloParty?.usedAnswers || [];
    const pool = [...pufferCat.uncommon, ...pufferCat.common, ...pufferCat.rare].filter(
      (w) => !used.includes(normalizeReefAnswer(w))
    );
    const pick = pickRandomItem(pool.length > 0 ? pool : pufferCat.common);
    setPufferHintText(
      `💡 Hint: Try a ${pick.length}-letter answer starting with "${pick[0].toUpperCase()}"!`
    );
    if (soloParty) {
      setSoloParty({ ...soloParty, freeHintUsedThisRound: true });
    }
  };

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
      onMathSolved?.(1);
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
    setPufferHintText(null);
    setPufferInput('');

    if (activePuffer) {
      const ev = pufferIsMathRound ? null : evaluateReefAnswer(pufferCat, val);
      realtime.send({
        type: 'puffer:pass',
        code: activePuffer.code,
        answerText: pufferIsMathRound ? 'Math Defused!' : val,
        meterGain: pufferIsMathRound ? 35 : (ev?.meterGain ?? 20),
        isMathPass: pufferIsMathRound,
      });
      return;
    }

    if (soloParty) {
      const ev = pufferIsMathRound ? null : evaluateReefAnswer(pufferCat, val);
      setSoloParty((prev) => {
        if (!prev) return prev;
        const gain = pufferIsMathRound ? 35 : (ev?.meterGain ?? 20);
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
          fuseLeft: Math.max(8, 16 - Math.floor(prev.passCount * 0.35)),
          lastEvent: pufferIsMathRound ? '⚡ You defused the Math Puffer!' : `You passed "${val}"!`,
          lastTierBadge: pufferIsMathRound
            ? '⚡ Math +35%'
            : ev?.rarityPercent
              ? `${ev.rarityPercent} rarity`
              : null,
        };
      });
      setPufferMathQ(pickMathDiveQuestion(questionPool));
    }
  };

  const handleStartSoloParty = useCallback(() => {
    setActivePuffer(null);
    setPufferErr(null);
    setPufferHintText(null);
    setPufferMathQ(pickMathDiveQuestion(questionPool));
    const cats = getCategoriesForPack(pufferPack);
    setSoloParty({
      status: 'playing',
      roundIndex: pickRandomIndex(cats.length),
      passCount: 0,
      activeIdx: 0,
      fuseLeft: 16,
      usedAnswers: [],
      winnerName: null,
      lastEvent: `Solo Puffer Party (${pufferPack.toUpperCase()}) started! Pass fast before POP!`,
      lastTierBadge: null,
      freeHintUsedThisRound: false,
      packId: pufferPack,
      players: [
        {
          userId: 1,
          displayName: effectivePlayerName,
          fishId: progress.equippedFishId || 'fish_clown',
          lives: 3,
          rarityMeter: 0,
        },
        ...BOT_DIVERS.map((b) => ({ ...b, lives: 3, rarityMeter: 0 })),
      ],
    });
  }, [effectivePlayerName, progress.equippedFishId, pufferPack, questionPool]);

  const fishSkins = SHOP_CATALOG.filter((i) => i.category === 'fish');

  return (
    <div className="space-y-4">
      {/* Header Navigation Pills (Stitch Design System) */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onExit}
          className="milo-tactile-btn inline-flex items-center gap-1.5 rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface)] px-3 py-2 text-xs font-extrabold hover:border-cyan-400"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Arcade
        </button>

        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'daily' as const, label: 'Daily Dive', Icon: Anchor },
            { id: 'puffer' as const, label: 'Puffer Party', Icon: Users },
            { id: 'minillion' as const, label: 'Minillion (MC)', Icon: Box },
            { id: 'unlimited' as const, label: 'Unlimited', Icon: InfinityIcon },
            { id: 'packs' as const, label: 'Themed Packs', Icon: Layers },
            { id: 'skins' as const, label: 'Fish Skins', Icon: Fish },
          ].map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setSubMode(id)}
              className={`milo-tactile-btn inline-flex items-center gap-1.5 rounded-xl border-b-2 px-3 py-2 text-xs font-extrabold transition ${
                subMode === id
                  ? id === 'minillion'
                    ? 'border-emerald-700 bg-emerald-500 text-slate-950'
                    : 'border-[#0284C7] bg-[#0EA5E9] text-white'
                  : 'border-[var(--milo-border)] bg-[var(--milo-surface)] text-[var(--milo-text-secondary)] hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5" /> {label}
            </button>
          ))}
        </div>
      </div>

      {/* MODE 1: KRILLION DAILY DIVE */}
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
                    <Waves className="mr-1 inline h-3.5 w-3.5" /> {zoneInfo.name}
                  </div>
                  <div className="font-mono-math text-2xl font-extrabold text-white">
                    {diveDepth.toLocaleString()} m deep
                  </div>
                </div>
              </div>

              {diveStarted && !diveFinished && (
                <div className="flex items-center gap-2">
                  <span className="font-mono-math rounded-full bg-slate-950/70 px-3 py-1 text-xs font-extrabold text-amber-300">
                    <Timer className="mr-1 inline h-3.5 w-3.5" /> {diveSeconds}s
                  </span>
                  <span className="rounded-full bg-cyan-500/20 px-3 py-1 text-xs font-extrabold text-cyan-200">
                    Dive {diveIdx + 1}/7
                  </span>
                </div>
              )}
            </div>

            {!diveStarted ? (
              <div className="mt-5 space-y-3 rounded-2xl bg-slate-950/60 p-5 text-center">
                <h2 className="text-xl font-extrabold text-white">
                  Krillion Deep Reef: Daily Dive
                </h2>
                <p className="mx-auto max-w-lg text-xs text-cyan-100">
                  Same reverse-trivia thrill across 24 real-world Krillion categories (fast food,
                  pizza, movies, games, states, space) + Math Turbo boosts! Type the{' '}
                  <strong>rarest valid answer</strong> to sink deeper!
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
              <div className="mt-5 space-y-3 rounded-2xl bg-slate-950/70 p-5 text-center">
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
                    Play Fresh Seed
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
                        onClick={() => void handleBuySonarHint(currentRound.category, setSonarClue)}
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

      {/* MODE 2: REBUILT PUFFER PARTY */}
      {subMode === 'puffer' && (
        <div className="space-y-4">
          {pufferErr && (
            <div className="rounded-2xl border border-rose-500/40 bg-rose-500/15 px-4 py-2 text-xs font-bold text-rose-300">
              {pufferErr}
            </div>
          )}

          {!activePuffer && !soloParty && (
            <div className="milo-card space-y-4 rounded-3xl border-cyan-400/40 p-5">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-base font-extrabold text-white">
                  <Bomb className="h-5 w-5 text-amber-400" /> Puffer Party — Fast-Pass Hot Potato
                </div>
                <p className="text-xs text-[var(--milo-text-secondary)]">
                  Pick a question pack, keep passing rare unused answers or solving Math Defuses
                  before the inflating pufferfish explodes!
                </p>
              </div>

              {/* Pack Selector */}
              <div className="grid gap-2 sm:grid-cols-3">
                {PACK_OPTIONS.map((pk) => (
                  <button
                    key={pk.id}
                    type="button"
                    onClick={() => setPufferPack(pk.id)}
                    className={`rounded-2xl border p-3 text-left transition ${
                      pufferPack === pk.id
                        ? 'border-cyan-400 bg-cyan-500/15 ring-1 ring-cyan-400/50'
                        : 'border-[var(--milo-border)] bg-[var(--milo-surface-elevated)]'
                    }`}
                  >
                    <div className="text-xs font-extrabold">
                      {pk.emoji} {pk.label}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[var(--milo-text-muted)]">
                      {pk.desc}
                    </div>
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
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
            <div className="milo-card space-y-4 rounded-3xl border-cyan-400/50 bg-gradient-to-b from-cyan-950/65 to-slate-950 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-extrabold text-cyan-300">
                  <span>
                    {activePuffer
                      ? `ONLINE REEF CODE: ${activePuffer.code}`
                      : `PUFFER PARTY • ${soloParty?.packId.toUpperCase()} PACK`}
                  </span>
                  {soloParty?.lastTierBadge && (
                    <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[10px] text-amber-200">
                      {soloParty.lastTierBadge}
                    </span>
                  )}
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
                  Leave Party
                </button>
              </div>

              {/* Animated Visual Puffer Bomb Centerpiece */}
              {(activePuffer?.status === 'playing' || soloParty?.status === 'playing') && (
                <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-cyan-500/25 bg-slate-950/55 py-4">
                  <PufferBombSvg
                    fuseLeft={activePuffer ? onlineFuseLeft : (soloParty?.fuseLeft ?? 15)}
                  />
                  <div className="font-mono-math text-sm font-extrabold text-amber-300">
                    FUSE: {activePuffer ? onlineFuseLeft : (soloParty?.fuseLeft ?? 15)}s
                  </div>
                  {soloParty && (
                    <button
                      type="button"
                      onClick={() => {
                        setPufferBoostModal(pickMathDiveQuestion(questionPool));
                        setPufferBoostAns('');
                      }}
                      className="inline-flex items-center gap-1 rounded-full border border-emerald-400/50 bg-emerald-500/15 px-3 py-1 text-[11px] font-extrabold text-emerald-200"
                    >
                      <Zap className="h-3 w-3" /> Math Fuse Boost (+4s &amp; Streak!)
                    </button>
                  )}
                </div>
              )}

              {/* Players Grid */}
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                {(activePuffer?.players || soloParty?.players || []).map((p, idx) => {
                  const isActive = activePuffer
                    ? activePuffer.activeUserId === p.userId && activePuffer.status === 'playing'
                    : soloParty?.activeIdx === idx && soloParty.status === 'playing';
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
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Used Answers Chips */}
              {(activePuffer?.usedAnswers.length || soloParty?.usedAnswers.length || 0) > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-black text-slate-400 uppercase">Used:</span>
                  {(activePuffer?.usedAnswers || soloParty?.usedAnswers || []).map((w) => (
                    <span
                      key={w}
                      className="rounded-full border border-slate-700 bg-slate-900 px-2.5 py-0.5 text-[10px] font-bold text-slate-300"
                    >
                      {w}
                    </span>
                  ))}
                </div>
              )}

              {/* Waiting Lobby */}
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

              {/* Active Pass Input */}
              {((activePuffer &&
                activePuffer.status === 'playing' &&
                activePuffer.activeUserId === currentUserId) ||
                (soloParty && soloParty.status === 'playing' && soloParty.activeIdx === 0)) && (
                <div className="space-y-3 rounded-2xl border-2 border-amber-400 bg-slate-950/85 p-4">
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
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="text-xs font-extrabold text-cyan-300 uppercase">
                          🐡 PASS THE PUFFER: {pufferCat.title}
                        </div>
                        <button
                          type="button"
                          disabled={Boolean(soloParty?.freeHintUsedThisRound)}
                          onClick={handleFreeFirstLetterHint}
                          className="inline-flex items-center gap-1 rounded-lg border border-sky-500/40 bg-sky-500/15 px-2.5 py-1 text-[10px] font-extrabold text-sky-200 disabled:opacity-40"
                        >
                          <Lightbulb className="h-3 w-3" /> Free Letter Hint
                        </button>
                      </div>
                      {pufferHintText && (
                        <div className="rounded-lg bg-sky-500/15 px-3 py-1.5 text-xs font-bold text-sky-200">
                          {pufferHintText}
                        </div>
                      )}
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
                <div className="space-y-2 rounded-2xl border border-amber-400/50 bg-amber-500/15 p-4 text-center">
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
                        score: 120,
                        earnedXp: 35,
                        earnedGems: 14,
                      });
                      setSoloParty(null);
                      setActivePuffer(null);
                    }}
                    className="milo-tactile-btn rounded-xl border-b-4 border-[#059669] bg-[#10B981] px-4 py-2 text-xs font-extrabold text-white"
                  >
                    Claim +14 💎 &amp; Play Again
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Math Fuse Boost Modal */}
          {pufferBoostModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm">
              <div className="milo-card w-full max-w-md space-y-4 rounded-3xl border-emerald-400/50 p-6">
                <div className="text-xs font-black text-emerald-300 uppercase">
                  ⚡ Math Fuse Boost (+4s + Daily Streak Progress!)
                </div>
                <p className="text-base font-extrabold text-white">{pufferBoostModal.prompt}</p>
                {pufferBoostModal.choices.length > 0 ? (
                  <div className="grid gap-2">
                    {pufferBoostModal.choices.map((c, idx) => (
                      <button
                        key={`${pufferBoostModal.id}_${idx}`}
                        type="button"
                        onClick={() => {
                          if (checkQuestionAnswer(pufferBoostModal, c)) {
                            soundFx.playSuccess();
                            onMathSolved?.(1);
                            setSoloParty((p) => (p ? { ...p, fuseLeft: p.fuseLeft + 4 } : p));
                            setPufferBoostModal(null);
                          } else {
                            soundFx.playError();
                            setPufferBoostModal(pickMathDiveQuestion(questionPool));
                          }
                        }}
                        className="rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] px-3 py-2 text-left text-xs font-bold hover:border-emerald-400"
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (checkQuestionAnswer(pufferBoostModal, pufferBoostAns)) {
                        soundFx.playSuccess();
                        onMathSolved?.(1);
                        setSoloParty((p) => (p ? { ...p, fuseLeft: p.fuseLeft + 4 } : p));
                        setPufferBoostModal(null);
                      } else {
                        soundFx.playError();
                        setPufferBoostAns('');
                        setPufferBoostModal(pickMathDiveQuestion(questionPool));
                      }
                    }}
                    className="flex gap-2"
                  >
                    <input
                      type="text"
                      value={pufferBoostAns}
                      onChange={(e) => setPufferBoostAns(e.target.value)}
                      autoFocus
                      className="font-mono-math flex-1 rounded-xl border border-[var(--milo-border)] bg-slate-900 px-3 py-2 text-sm font-bold text-white"
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-extrabold text-slate-950"
                    >
                      Boost
                    </button>
                  </form>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODE 3: MINILLION (MINECRAFT REVERSE TRIVIA) */}
      {subMode === 'minillion' && (
        <div className="space-y-4">
          <div
            className={`milo-card relative overflow-hidden rounded-3xl border-emerald-400/50 bg-gradient-to-b p-5 sm:p-6 ${miniZone.gradient}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-extrabold text-emerald-300 uppercase">
                  ⛏️ {miniZone.name}
                </div>
                <div className="font-mono-math text-2xl font-extrabold text-white">
                  {miniDepth.toLocaleString()} blocks deep
                </div>
              </div>
              {miniStarted && !miniFinished && (
                <div className="flex items-center gap-2">
                  <span className="font-mono-math rounded-full bg-slate-950/70 px-3 py-1 text-xs font-extrabold text-amber-300">
                    <Timer className="mr-1 inline h-3.5 w-3.5" /> {miniSeconds}s
                  </span>
                  <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-extrabold text-emerald-200">
                    Layer {miniIdx + 1}/7
                  </span>
                </div>
              )}
            </div>

            {!miniStarted ? (
              <div className="mt-5 space-y-3 rounded-2xl bg-slate-950/65 p-5 text-center">
                <h2 className="text-xl font-extrabold text-white">
                  ⛏️ Minillion: Minecraft Trivia
                </h2>
                <p className="mx-auto max-w-lg text-xs text-emerald-100">
                  Name the{' '}
                  <strong>
                    rarest Minecraft Mobs, Blocks, Biomes, Enchantments, Items &amp; Structures
                  </strong>
                  ! Common picks like &quot;zombie&quot; dig 350 blocks—rare picks like
                  &quot;warden&quot;, &quot;heavy core&quot;, or &quot;ancient city&quot; send you
                  straight to The End + Redstone Math boosts!
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setMiniStarted(true);
                    setMiniIdx(0);
                    setMiniDepth(0);
                    setMiniSeconds(25);
                    setMiniFinished(false);
                    setMiniResultMsg(null);
                    setMiniMathQ(pickMathDiveQuestion(questionPool));
                  }}
                  className="milo-tactile-btn inline-flex items-center gap-2 rounded-2xl border-b-4 border-emerald-700 bg-emerald-500 px-6 py-3 text-sm font-extrabold text-slate-950"
                >
                  <Play className="h-4 w-4 fill-current" /> Start 7-Layer Minillion Dig
                </button>
              </div>
            ) : miniFinished ? (
              <div className="mt-5 space-y-3 rounded-2xl bg-slate-950/75 p-5 text-center">
                <Trophy className="mx-auto h-10 w-10 text-emerald-400" />
                <h2 className="text-2xl font-extrabold text-white">
                  Dug {miniDepth.toLocaleString()} Blocks!
                </h2>
                <p className="text-xs font-bold text-emerald-200">{miniZone.name}</p>
                <button
                  type="button"
                  onClick={() => {
                    setMiniOffset((o) => o + 1);
                    setMiniIdx(0);
                    setMiniDepth(0);
                    setMiniSeconds(25);
                    setMiniFinished(false);
                    setMiniResultMsg(null);
                    setMiniInput('');
                  }}
                  className="milo-tactile-btn rounded-2xl border-b-4 border-emerald-700 bg-emerald-500 px-5 py-2.5 text-xs font-extrabold text-slate-950"
                >
                  Dig Fresh Seed
                </button>
              </div>
            ) : (
              <div className="mt-5 space-y-3 rounded-2xl bg-slate-950/70 p-5">
                {miniRound.kind === 'math' ? (
                  <>
                    <div className="text-xs font-extrabold text-rose-400 uppercase">
                      🔴 REDSTONE MATH DOOR (+1,700 blocks)
                    </div>
                    <p className="text-base font-extrabold text-white">{miniMathQ.prompt}</p>
                    {miniMathQ.choices.length > 0 ? (
                      <div className="grid gap-2 sm:grid-cols-2">
                        {miniMathQ.choices.map((c, idx) => (
                          <button
                            key={`${miniMathQ.id}_${idx}`}
                            type="button"
                            disabled={Boolean(miniResultMsg)}
                            onClick={() => handleSubmitMinillion(c)}
                            className="rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface)] px-4 py-2.5 text-left text-xs font-extrabold hover:border-emerald-400"
                          >
                            {c}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          handleSubmitMinillion();
                        }}
                        className="flex gap-2"
                      >
                        <input
                          type="text"
                          value={miniInput}
                          disabled={Boolean(miniResultMsg)}
                          onChange={(e) => setMiniInput(e.target.value)}
                          autoFocus
                          className="font-mono-math flex-1 rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface)] px-3.5 py-2.5 text-sm font-bold"
                        />
                        <button
                          type="submit"
                          className="rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950"
                        >
                          Power!
                        </button>
                      </form>
                    )}
                  </>
                ) : (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-emerald-300 uppercase">
                        ⛏️ {miniRound.category?.hintLabel}
                      </span>
                      <button
                        type="button"
                        disabled={Boolean(miniClue) || progress.gems < 15}
                        onClick={() => void handleBuySonarHint(miniRound.category, setMiniClue)}
                        className="inline-flex items-center gap-1 rounded-xl border border-amber-400/50 bg-amber-500/15 px-3 py-1 text-[11px] font-extrabold text-amber-200 disabled:opacity-45"
                      >
                        <Sparkles className="h-3 w-3" /> Rare Hint (15 💎)
                      </button>
                    </div>
                    <h3 className="text-lg font-extrabold text-white">
                      {miniRound.category?.title}
                    </h3>
                    {miniClue && (
                      <div className="rounded-xl bg-emerald-500/20 px-3 py-1.5 text-xs font-bold text-emerald-200">
                        {miniClue}
                      </div>
                    )}
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleSubmitMinillion();
                      }}
                      className="flex gap-2"
                    >
                      <input
                        type="text"
                        value={miniInput}
                        disabled={Boolean(miniResultMsg)}
                        onChange={(e) => setMiniInput(e.target.value)}
                        placeholder="e.g. axolotl, crying obsidian, warden, deep dark..."
                        autoFocus
                        className="flex-1 rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface)] px-3.5 py-2.5 text-sm font-bold"
                      />
                      <button
                        type="submit"
                        disabled={!miniInput.trim() || Boolean(miniResultMsg)}
                        className="rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-extrabold text-slate-950"
                      >
                        Mine!
                      </button>
                    </form>
                  </>
                )}

                {miniResultMsg && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-400/40 bg-slate-900 px-3 py-2.5 text-xs font-extrabold">
                    <span>{miniResultMsg.text}</span>
                    {miniResultMsg.ok || miniSeconds === 0 || miniRound.kind === 'math' ? (
                      <button
                        type="button"
                        onClick={handleNextMinillionRound}
                        className="rounded-xl bg-emerald-500 px-4 py-1.5 text-xs font-extrabold text-slate-950"
                      >
                        {miniIdx + 1 >= miniSchedule.length ? 'Finish Dig' : 'Dig Deeper ->'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setMiniResultMsg(null)}
                        className="rounded-xl bg-slate-800 px-3 py-1.5 text-xs font-extrabold text-white"
                      >
                        Retry Word
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {miniLb.length > 0 && (
            <div className="milo-card space-y-2 rounded-3xl p-4">
              <div className="text-xs font-extrabold text-emerald-400 uppercase">
                Minillion Global Top Miners
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {miniLb.slice(0, 6).map((r, i) => (
                  <div
                    key={r.userId}
                    className="flex items-center justify-between rounded-xl bg-[var(--milo-surface-elevated)] px-3 py-2 text-xs font-bold"
                  >
                    <span>
                      #{i + 1} {r.displayName}
                    </span>
                    <span className="font-mono-math text-emerald-300">
                      {r.bestScore.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODE 4: KRILLION UNLIMITED ENDLESS STREAK */}
      {subMode === 'unlimited' && (
        <div className="milo-card space-y-4 rounded-3xl border-purple-400/40 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold">♾️ Krillion Unlimited Streak</h2>
              <p className="text-xs text-[var(--milo-text-secondary)]">
                Non-stop prompts across all {ALL_REEF_CATEGORIES.length} Krillion &amp; Minillion
                categories with a Math Surge every 3rd prompt!
              </p>
            </div>
            {unlimActive && (
              <div className="flex items-center gap-2 text-xs font-extrabold">
                <span className="text-rose-400">{'❤️'.repeat(Math.max(0, unlimHearts))}</span>
                <span className="rounded-full bg-amber-500/20 px-3 py-1 text-amber-300">
                  <Flame className="mr-1 inline h-3 w-3" /> {unlimStreak}
                </span>
                <span className="font-mono-math rounded-full bg-purple-500/20 px-3 py-1 text-purple-200">
                  {unlimScore.toLocaleString()} pts
                </span>
              </div>
            )}
          </div>

          {!unlimActive || unlimOver ? (
            <div className="space-y-3 rounded-2xl bg-slate-950/60 p-5 text-center">
              {unlimOver && (
                <div className="text-lg font-extrabold text-amber-300">
                  Run Complete: {unlimScore.toLocaleString()} pts (+35 XP &amp; +12 💎!)
                </div>
              )}
              <button
                type="button"
                onClick={startUnlimited}
                className="milo-tactile-btn rounded-2xl border-b-4 border-purple-700 bg-purple-500 px-6 py-3 text-sm font-extrabold text-white"
              >
                {unlimOver ? 'Play Unlimited Again' : 'Start Unlimited Run'}
              </button>
            </div>
          ) : (
            <div className="space-y-3 rounded-2xl bg-slate-950/65 p-5">
              {unlimMsg && (
                <div className="rounded-xl bg-purple-500/15 px-3 py-2 text-xs font-bold text-purple-200">
                  {unlimMsg}
                </div>
              )}
              {unlimRound % 3 === 0 ? (
                <>
                  <div className="text-xs font-extrabold text-amber-300 uppercase">
                    ⚡ ROUND {unlimRound}: MATH SURGE!
                  </div>
                  <p className="text-base font-extrabold text-white">{unlimMathQ.prompt}</p>
                  {unlimMathQ.choices.length > 0 ? (
                    <div className="grid gap-2 sm:grid-cols-2">
                      {unlimMathQ.choices.map((c, idx) => (
                        <button
                          key={`${unlimMathQ.id}_${idx}`}
                          type="button"
                          onClick={() => void handleSubmitUnlimited(c)}
                          className="rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface)] px-4 py-2.5 text-left text-xs font-bold hover:border-amber-400"
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        void handleSubmitUnlimited();
                      }}
                      className="flex gap-2"
                    >
                      <input
                        type="text"
                        value={unlimInput}
                        onChange={(e) => setUnlimInput(e.target.value)}
                        autoFocus
                        className="font-mono-math flex-1 rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface)] px-3 py-2 text-sm font-bold"
                      />
                      <button
                        type="submit"
                        className="rounded-xl bg-amber-500 px-4 py-2 text-xs font-extrabold text-slate-950"
                      >
                        Submit
                      </button>
                    </form>
                  )}
                </>
              ) : (
                <>
                  <div className="text-xs font-extrabold text-cyan-300 uppercase">
                    Round {unlimRound} • {unlimCat.hintLabel}
                  </div>
                  <h3 className="text-lg font-extrabold text-white">{unlimCat.title}</h3>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      void handleSubmitUnlimited();
                    }}
                    className="flex gap-2"
                  >
                    <input
                      type="text"
                      value={unlimInput}
                      onChange={(e) => setUnlimInput(e.target.value)}
                      placeholder="Type a rare valid answer..."
                      autoFocus
                      className="flex-1 rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface)] px-3.5 py-2.5 text-sm font-bold"
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-purple-500 px-5 py-2.5 text-xs font-extrabold text-white"
                    >
                      Submit
                    </button>
                  </form>
                </>
              )}
            </div>
          )}

          {unlimLb.length > 0 && (
            <div className="grid gap-2 sm:grid-cols-3">
              {unlimLb.slice(0, 6).map((r, i) => (
                <div
                  key={r.userId}
                  className="flex items-center justify-between rounded-xl bg-[var(--milo-surface-elevated)] px-3 py-2 text-xs font-bold"
                >
                  <span>
                    #{i + 1} {r.displayName}
                  </span>
                  <span className="font-mono-math text-purple-300">
                    {r.bestScore.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MODE 5: THEMED PACK SPRINT */}
      {subMode === 'packs' && (
        <div className="milo-card space-y-4 rounded-3xl border-amber-400/40 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-extrabold">🗂️ Themed Krillion Pack Sprint (5 Rounds)</h2>
              <p className="text-xs text-[var(--milo-text-secondary)]">
                Choose a specialized Krillion deck for a fast 5-round challenge + Math Bonus!
              </p>
            </div>
            <span className="font-mono-math rounded-full bg-amber-500/20 px-3 py-1 text-xs font-extrabold text-amber-300">
              {packScore.toLocaleString()} pts
            </span>
          </div>

          <div className="grid gap-2 sm:grid-cols-3">
            {PACK_OPTIONS.map((pk) => (
              <button
                key={pk.id}
                type="button"
                onClick={() => {
                  setSelectedPack(pk.id);
                  setPackStarted(false);
                  setPackFinished(false);
                  setPackScore(0);
                  setPackIdx(0);
                  setPackMsg(null);
                }}
                className={`rounded-2xl border p-3 text-left ${
                  selectedPack === pk.id
                    ? 'border-amber-400 bg-amber-500/15'
                    : 'border-[var(--milo-border)] bg-[var(--milo-surface-elevated)]'
                }`}
              >
                <div className="text-xs font-extrabold">
                  {pk.emoji} {pk.label}
                </div>
                <div className="text-[11px] text-[var(--milo-text-muted)]">{pk.desc}</div>
              </button>
            ))}
          </div>

          {!packStarted ? (
            <button
              type="button"
              onClick={() => {
                setPackStarted(true);
                setPackFinished(false);
                setPackIdx(0);
                setPackScore(0);
                setPackMsg(null);
              }}
              className="milo-tactile-btn rounded-2xl border-b-4 border-amber-600 bg-amber-400 px-6 py-2.5 text-xs font-extrabold text-slate-950"
            >
              Launch 5-Round {selectedPack.toUpperCase()} Sprint
            </button>
          ) : packFinished ? (
            <div className="space-y-2 rounded-2xl bg-slate-950/70 p-4 text-center">
              <div className="text-lg font-extrabold text-amber-300">
                Pack Complete: {packScore.toLocaleString()} pts! (+40 XP &amp; +14 💎)
              </div>
              <button
                type="button"
                onClick={() => {
                  setPackOffset((o) => o + 1);
                  setPackIdx(0);
                  setPackScore(0);
                  setPackFinished(false);
                  setPackMsg(null);
                }}
                className="rounded-xl bg-amber-400 px-4 py-2 text-xs font-extrabold text-slate-950"
              >
                Next Set
              </button>
            </div>
          ) : (
            <div className="space-y-3 rounded-2xl bg-slate-950/65 p-5">
              {packRound.kind === 'math' ? (
                <>
                  <div className="text-xs font-extrabold text-amber-300 uppercase">
                    ⚡ PACK MATH BONUS (+1,500 pts)
                  </div>
                  <p className="text-base font-extrabold text-white">{packMathQ.prompt}</p>
                  {packMathQ.choices.length > 0 ? (
                    <div className="grid gap-2 sm:grid-cols-2">
                      {packMathQ.choices.map((c, idx) => (
                        <button
                          key={`${packMathQ.id}_${idx}`}
                          type="button"
                          disabled={Boolean(packMsg)}
                          onClick={() => void handleSubmitPack(c)}
                          className="rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface)] px-4 py-2.5 text-left text-xs font-bold"
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        void handleSubmitPack();
                      }}
                      className="flex gap-2"
                    >
                      <input
                        type="text"
                        value={packInput}
                        onChange={(e) => setPackInput(e.target.value)}
                        autoFocus
                        className="font-mono-math flex-1 rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface)] px-3 py-2 text-sm font-bold"
                      />
                      <button
                        type="submit"
                        className="rounded-xl bg-amber-400 px-4 py-2 text-xs font-extrabold text-slate-950"
                      >
                        Go
                      </button>
                    </form>
                  )}
                </>
              ) : (
                <>
                  <div className="text-xs font-extrabold text-amber-300 uppercase">
                    Round {packIdx + 1}/5 • {packRound.category?.hintLabel}
                  </div>
                  <h3 className="text-lg font-extrabold text-white">{packRound.category?.title}</h3>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      void handleSubmitPack();
                    }}
                    className="flex gap-2"
                  >
                    <input
                      type="text"
                      value={packInput}
                      disabled={Boolean(packMsg)}
                      onChange={(e) => setPackInput(e.target.value)}
                      placeholder="Type a rare valid answer..."
                      autoFocus
                      className="flex-1 rounded-xl border border-[var(--milo-border)] bg-[var(--milo-surface)] px-3.5 py-2.5 text-sm font-bold"
                    />
                    <button
                      type="submit"
                      disabled={!packInput.trim() || Boolean(packMsg)}
                      className="rounded-xl bg-amber-400 px-5 py-2.5 text-xs font-extrabold text-slate-950"
                    >
                      Lock In
                    </button>
                  </form>
                </>
              )}

              {packMsg && (
                <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold">
                  <span>{packMsg.text}</span>
                  <button
                    type="button"
                    onClick={handleNextPackRound}
                    className="rounded-lg bg-amber-400 px-3 py-1 text-xs font-extrabold text-slate-950"
                  >
                    {packIdx + 1 >= packSchedule.length ? 'Finish' : 'Next ->'}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* MODE 6: UNLOCKABLE REEF FISH SKINS WARDROBE */}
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
