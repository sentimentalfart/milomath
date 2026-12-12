import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bot,
  Crown,
  Flame,
  Gem,
  Grid3x3,
  KeyRound,
  Mountain,
  Shield,
  Sparkles,
  Swords,
  Trophy,
  Zap,
} from 'lucide-react';
import { checkQuestionAnswer } from '../../engine/answerChecker';
import { fetchGameLeaderboard } from '../../engine/apiClient';
import { generateFreshQuestions } from '../../engine/dynamicQuestions';
import type { MiloRealtimeClient } from '../../engine/realtimeClient';
import { soundFx } from '../../engine/soundFx';
import type { GameLeaderboardEntry, MathQuestion, WaygroundGameProgress } from '../../types/models';

export type WaygroundModeId =
  'wg_wayarena' | 'wg_codebusters' | 'wg_tugofwar' | 'wg_boardbattle' | 'wg_masterypeak';

interface WaygroundModeSpec {
  id: WaygroundModeId;
  title: string;
  emoji: string;
  tagline: string;
  accent: string;
}

export const WAYGROUND_MODES: WaygroundModeSpec[] = [
  {
    id: 'wg_wayarena',
    title: 'WayArena 24/7',
    emoji: '⚔️',
    tagline: 'Answer fast to charge Fireballs, Shields & Lightning in a 24/7 Wizard Royale!',
    accent: 'border-rose-400/50 from-rose-950/55',
  },
  {
    id: 'wg_codebusters',
    title: 'Code Busters 24/7',
    emoji: '🔐',
    tagline: 'Crack classmate & bot vaults while fortifying your own 24/7 treasure vault!',
    accent: 'border-amber-400/50 from-amber-950/50',
  },
  {
    id: 'wg_tugofwar',
    title: 'Tug of War 24/7',
    emoji: '🪢',
    tagline: 'Build rapid-fire streak multipliers to pull the rope past rivals!',
    accent: 'border-cyan-400/50 from-cyan-950/50',
  },
  {
    id: 'wg_boardbattle',
    title: 'Board Battle 24/7',
    emoji: '🎲',
    tagline: 'Flip mystery 5x5 grid tiles hiding 2x multipliers, shields & coin chests!',
    accent: 'border-purple-400/50 from-purple-950/55',
  },
  {
    id: 'wg_masterypeak',
    title: 'Mastery Peak 24/7',
    emoji: '🏔️',
    tagline: 'Climb endless altitude gates while striking 24/7 Boss Raid & Gold Rush!',
    accent: 'border-emerald-400/50 from-emerald-950/55',
  },
];

const BOT_RIVALS = ['NovaBot', 'VectorBot', 'BlazeBot', 'PixelBot'];

function computeTier(solved: number): string {
  if (solved >= 80) return 'Grandmaster';
  if (solved >= 45) return 'Legend';
  if (solved >= 20) return 'Contender';
  if (solved >= 8) return 'Challenger';
  return 'Rookie';
}

function pickRandomTileReward(): 'gold' | 'mult' | 'shield' {
  const rewardKinds: ('gold' | 'mult' | 'shield')[] = ['gold', 'mult', 'shield'];
  return rewardKinds[Math.floor(Math.random() * rewardKinds.length)];
}

function currentTimestampMs(): number {
  return Date.now();
}

export function WaygroundPlayground({
  initialMode = 'wg_wayarena',
  questionPool,
  gamerTag,
  difficultyLabel,
  savedStats = {},
  authToken,
  realtime,
  userGems,
  onSaveStat,
  onMathSolved,
  onCreditRewards,
  onSpendGems,
  onExit,
}: {
  initialMode?: WaygroundModeId;
  questionPool: MathQuestion[];
  gamerTag: string;
  difficultyLabel: string;
  savedStats?: Record<string, WaygroundGameProgress>;
  authToken: string | null;
  realtime: MiloRealtimeClient;
  userGems: number;
  onSaveStat: (gameId: WaygroundModeId, nextStat: WaygroundGameProgress) => void;
  onMathSolved?: (count?: number) => void;
  onCreditRewards: (
    gameId: WaygroundModeId,
    payload: { score: number; revivesCompleted: number; earnedXp: number; earnedGems: number }
  ) => Promise<void>;
  onSpendGems: (amount: number, reason: string) => Promise<void>;
  onExit: () => void;
}) {
  const [mode, setMode] = useState<WaygroundModeId>(initialMode);
  const [question, setQuestion] = useState<MathQuestion>(() => {
    const usable = questionPool.filter(
      (q) => q.kind === 'MULTIPLE_CHOICE' || q.kind === 'NUMERIC_INPUT'
    );
    const chosen = usable[0] || questionPool[0];
    return generateFreshQuestions([chosen])[0];
  });
  const [textAns, setTextAns] = useState('');
  const [runScore, setRunScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [solvedInRun, setSolvedInRun] = useState(0);
  const [banner, setBanner] = useState(
    'Always-on 24/7 Playground active! Answer to score & rank up!'
  );
  const [leaderboard, setLeaderboard] = useState<GameLeaderboardEntry[]>([]);
  const [liveClassmates, setLiveClassmates] = useState<
    { userId: number; nick: string; score: number }[]
  >([]);

  // Mode-specific gameplay states
  const [arenaHp, setArenaHp] = useState(100);
  const [enemyHp, setEnemyHp] = useState(100);
  const [arenaCharge, setArenaCharge] = useState(0);
  const [vaultGold, setVaultGold] = useState(120);
  const [vaultTier, setVaultTier] = useState(1);
  const [ropePos, setRopePos] = useState(50); // 0 bot win -> 100 player win
  const [boardTiles, setBoardTiles] = useState<('hidden' | 'gold' | 'mult' | 'shield')[]>(() =>
    Array(25).fill('hidden')
  );
  const [selectedTileIdx, setSelectedTileIdx] = useState<number | null>(null);
  const [peakMeters, setPeakMeters] = useState(0);

  const curSaved = useMemo(
    () =>
      savedStats[mode] || {
        level: 1,
        wins: 0,
        bestScore: 0,
        totalSolved: 0,
        bestStreak: 0,
        tierLabel: 'Rookie',
        updatedAt: 0,
      },
    [savedStats, mode]
  );

  const nextQuestion = useCallback(() => {
    const usable = questionPool.filter(
      (q) => q.kind === 'MULTIPLE_CHOICE' || q.kind === 'NUMERIC_INPUT'
    );
    const pick = usable[Math.floor(Math.random() * usable.length)] || questionPool[0];
    setQuestion(generateFreshQuestions([pick])[0]);
    setTextAns('');
  }, [questionPool]);

  // Fetch per-mode 24/7 Leaderboard & join realtime arena presence for live classmates
  useEffect(() => {
    if (authToken) {
      fetchGameLeaderboard(authToken, mode)
        .then(setLeaderboard)
        .catch(() => {});
    }
    realtime.send({
      type: 'arena:join',
      gameId: mode,
      nick: gamerTag,
      hue: 195,
      includeBots: true,
      state: { mode, score: 0 },
    });
    const unsub = realtime.subscribe((ev) => {
      if ((ev.type === 'arena:joined' || ev.type === 'arena:snapshot') && ev.gameId === mode) {
        const players = Array.isArray(ev.players)
          ? (ev.players as { userId: number; nick: string; displayName: string; score: number }[])
          : [];
        setLiveClassmates(
          players.map((p) => ({
            userId: p.userId,
            nick: p.nick || p.displayName,
            score: Number(p.score) || 0,
          }))
        );
      }
    });
    return () => {
      unsub();
      realtime.send({ type: 'arena:leave', gameId: mode });
    };
  }, [mode, authToken, gamerTag, realtime]);

  const persistProgressAndLeaderboard = useCallback(
    async (newScore: number, wonRound: boolean, newTotalSolved: number, newStreak: number) => {
      const nextBestScore = Math.max(curSaved.bestScore, newScore);
      const nextWins = curSaved.wins + (wonRound ? 1 : 0);
      const nextLevel = Math.max(1, Math.floor(newTotalSolved / 6) + 1);
      const stat: WaygroundGameProgress = {
        level: nextLevel,
        wins: nextWins,
        bestScore: nextBestScore,
        totalSolved: newTotalSolved,
        bestStreak: Math.max(curSaved.bestStreak, newStreak),
        tierLabel: computeTier(newTotalSolved),
        updatedAt: currentTimestampMs(),
      };
      onSaveStat(mode, stat);
      realtime.send({
        type: 'arena:state',
        gameId: mode,
        score: newScore,
        state: { mode, score: newScore },
      });
      await onCreditRewards(mode, {
        score: nextBestScore,
        revivesCompleted: wonRound ? 1 : 0,
        earnedXp: wonRound ? 35 : 15,
        earnedGems: wonRound ? 12 : 4,
      });
      if (authToken) {
        fetchGameLeaderboard(authToken, mode)
          .then(setLeaderboard)
          .catch(() => {});
      }
    },
    [authToken, curSaved, mode, onCreditRewards, onSaveStat, realtime]
  );

  const handleSolveAttempt = async (ans: string) => {
    const ok = checkQuestionAnswer(question, ans);
    if (!ok) {
      soundFx.playError();
      setStreak(0);
      setBanner(`Not quite (Answer: ${question.correctAnswer}). Try the fresh problem!`);
      if (mode === 'wg_wayarena') setArenaHp((h) => Math.max(20, h - 12));
      if (mode === 'wg_tugofwar') setRopePos((p) => Math.max(10, p - 10));
      nextQuestion();
      return;
    }

    soundFx.playSuccess();
    onMathSolved?.(1);
    const nextStreak = streak + 1;
    const nextSolved = solvedInRun + 1;
    const totalSolvedAll = curSaved.totalSolved + 1;
    setStreak(nextStreak);
    setSolvedInRun(nextSolved);

    const mult = 1 + Math.min(3, Math.floor(nextStreak / 3)) * 0.5;
    let deltaPts = Math.round(110 * mult);
    let wonRound = false;

    if (mode === 'wg_wayarena') {
      const dmg = Math.round(28 * mult);
      setArenaCharge((c) => Math.min(100, c + 35));
      if (enemyHp - dmg <= 0) {
        wonRound = true;
        deltaPts += 250;
        setEnemyHp(100);
        setArenaHp(100);
        setBanner(`⚔️ Wizard Defeated! +${deltaPts} pts & +12 Gems!`);
      } else {
        setEnemyHp(enemyHp - dmg);
        setBanner(`🔥 Direct Spell Hit (-${dmg} HP)! Streak x${nextStreak}`);
      }
    } else if (mode === 'wg_codebusters') {
      const heist = Math.round(65 * mult);
      const nextGold = vaultGold + heist;
      setVaultGold(nextGold);
      if (nextSolved % 4 === 0) {
        wonRound = true;
        deltaPts += 220;
        setVaultTier((t) => t + 1);
        setBanner(`🔐 Vault Cracked! +${heist} Vault Gold & +220 Heist Bonus!`);
      } else {
        setBanner(`🔑 Vault Pin Unlocked (+${heist} Gold)!`);
      }
    } else if (mode === 'wg_tugofwar') {
      const pull = Math.round(14 * mult);
      const nextRope = Math.min(100, ropePos + pull);
      if (nextRope >= 100) {
        wonRound = true;
        deltaPts += 240;
        setRopePos(50);
        setBanner(`🪢 Tug of War Victory! +${deltaPts} pts & +12 Gems!`);
      } else {
        setRopePos(nextRope);
        setBanner(`💪 Pulled +${pull}% toward victory! (${nextRope}%)`);
      }
    } else if (mode === 'wg_boardbattle') {
      const idx =
        selectedTileIdx !== null ? selectedTileIdx : boardTiles.findIndex((t) => t === 'hidden');
      const kind = pickRandomTileReward();
      if (idx >= 0) {
        const nextTiles = [...boardTiles];
        nextTiles[idx] = kind;
        setBoardTiles(nextTiles);
        if (kind === 'mult') deltaPts = Math.round(deltaPts * 1.8);
        if (nextTiles.filter((t) => t !== 'hidden').length % 5 === 0) wonRound = true;
      }
      setSelectedTileIdx(null);
      setBanner(`🎲 Tile Revealed (${kind.toUpperCase()})! +${deltaPts} pts`);
    } else if (mode === 'wg_masterypeak') {
      const climb = Math.round(140 * mult);
      setPeakMeters((m) => m + climb);
      realtime.send({ type: 'boss:hit', correct: true, damage: Math.round(24 * mult) });
      realtime.send({ type: 'goldrush:score', deltaGold: 25 });
      if (nextSolved % 5 === 0) wonRound = true;
      setBanner(`🏔️ Climbed +${climb}m & struck the 24/7 Boss Raid!`);
    }

    const updatedScore = runScore + deltaPts;
    setRunScore(updatedScore);
    if (wonRound || nextSolved % 3 === 0) {
      await persistProgressAndLeaderboard(updatedScore, wonRound, totalSolvedAll, nextStreak);
    } else {
      onSaveStat(mode, {
        ...curSaved,
        totalSolved: totalSolvedAll,
        bestScore: Math.max(curSaved.bestScore, updatedScore),
        bestStreak: Math.max(curSaved.bestStreak, nextStreak),
        tierLabel: computeTier(totalSolvedAll),
        updatedAt: currentTimestampMs(),
      });
    }
    nextQuestion();
  };

  const handleCastGemPower = async () => {
    if (userGems < 10) {
      setBanner('Need 10 Gems for a Playground Super Power!');
      return;
    }
    try {
      await onSpendGems(10, `Wayground ${mode} Super Power`);
      const nextScore = runScore + 200;
      setRunScore(nextScore);
      if (mode === 'wg_wayarena') {
        setArenaHp(100);
        setEnemyHp((hp) => Math.max(10, hp - 45));
      } else if (mode === 'wg_tugofwar') {
        setRopePos((p) => Math.min(95, p + 25));
      } else if (mode === 'wg_codebusters') {
        setVaultGold((g) => g + 150);
      } else if (mode === 'wg_masterypeak') {
        setPeakMeters((m) => m + 300);
      }
      setBanner('💎 Super Power Unleashed! +200 Score!');
      await persistProgressAndLeaderboard(nextScore, false, curSaved.totalSolved, streak);
    } catch (err) {
      setBanner(err instanceof Error ? err.message : 'Unable to spend Gems.');
    }
  };

  const modeSpec = useMemo(
    () => WAYGROUND_MODES.find((m) => m.id === mode) || WAYGROUND_MODES[0],
    [mode]
  );

  return (
    <div className="space-y-4">
      {/* Header + 5 Mode Switcher Tabs */}
      <div
        className={`milo-card space-y-4 rounded-3xl bg-gradient-to-br to-transparent p-5 ${modeSpec.accent}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-bold text-slate-200 hover:bg-slate-800"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Arcade
            </button>
            <div>
              <h1 className="text-lg font-extrabold sm:text-xl">
                {modeSpec.emoji} {modeSpec.title}
              </h1>
              <p className="text-xs text-[var(--milo-text-secondary)]">
                Gamer: <strong>{gamerTag}</strong> • {difficultyLabel} • Saved Level{' '}
                <strong>{curSaved.level}</strong> ({curSaved.tierLabel})
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full border border-sky-500/40 bg-sky-500/15 px-3 py-1 text-xs font-extrabold text-sky-300">
              <Trophy className="h-3.5 w-3.5" /> Run: {runScore.toLocaleString()}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/15 px-3 py-1 text-xs font-extrabold text-amber-300">
              <Flame className="h-3.5 w-3.5" /> Streak: {streak}
            </span>
            <button
              type="button"
              onClick={() => void handleCastGemPower()}
              className="inline-flex items-center gap-1 rounded-xl border border-amber-400/50 bg-amber-500/20 px-3 py-1.5 text-xs font-extrabold text-amber-200"
            >
              <Gem className="h-3.5 w-3.5" /> Super Power (-10 💎)
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {WAYGROUND_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setMode(m.id);
                setBanner(`${m.title}: ${m.tagline}`);
                nextQuestion();
              }}
              className={`inline-flex items-center gap-1.5 rounded-2xl px-3.5 py-2 text-xs font-extrabold transition ${
                mode === m.id
                  ? 'bg-sky-500 text-slate-950 shadow-md'
                  : 'border border-slate-700 bg-slate-900/80 text-slate-200 hover:bg-slate-800'
              }`}
            >
              <span>{m.emoji}</span>
              <span>{m.title}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Arena Stage + 24/7 Live Leaderboard */}
      <div className="grid gap-4 lg:grid-cols-[1fr_290px]">
        <div className="space-y-4">
          {/* Interactive Mode Visualizers */}
          <div className="milo-card space-y-3 rounded-3xl p-5">
            {mode === 'wg_wayarena' && (
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-sky-500/40 bg-sky-950/30 p-3">
                  <div className="flex items-center justify-between text-xs font-extrabold">
                    <span>🧙 {gamerTag}</span>
                    <span className="text-sky-300">{arenaHp}/100 HP</span>
                  </div>
                  <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-800">
                    <div className="h-full bg-sky-400" style={{ width: `${arenaHp}%` }} />
                  </div>
                  <div className="mt-2 flex items-center gap-2 text-[11px] font-bold text-amber-300">
                    <Swords className="h-3.5 w-3.5" /> Mana Charge: {arenaCharge}%
                  </div>
                </div>
                <div className="rounded-2xl border border-rose-500/40 bg-rose-950/30 p-3">
                  <div className="flex items-center justify-between text-xs font-extrabold">
                    <span>👾 {BOT_RIVALS[curSaved.wins % BOT_RIVALS.length]}</span>
                    <span className="text-rose-300">{enemyHp}/100 HP</span>
                  </div>
                  <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-800">
                    <div className="h-full bg-rose-500" style={{ width: `${enemyHp}%` }} />
                  </div>
                  <div className="mt-2 text-[11px] text-slate-400">
                    Wins Saved: {curSaved.wins} • Best Score: {curSaved.bestScore.toLocaleString()}
                  </div>
                </div>
              </div>
            )}

            {mode === 'wg_codebusters' && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/40 bg-amber-950/25 p-4">
                <div className="flex items-center gap-3">
                  <KeyRound className="h-7 w-7 text-amber-300" />
                  <div>
                    <div className="text-sm font-extrabold text-amber-200">
                      Vault Security Level {vaultTier} • {vaultGold.toLocaleString()} Gold
                    </div>
                    <div className="text-xs text-slate-400">
                      Crack every 4 math pins to loot rival vaults!
                    </div>
                  </div>
                </div>
                <div className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-extrabold text-emerald-300">
                  <Shield className="h-3.5 w-3.5" /> {curSaved.wins} Heists Won
                </div>
              </div>
            )}

            {mode === 'wg_tugofwar' && (
              <div className="space-y-2 rounded-2xl border border-cyan-500/40 bg-cyan-950/25 p-4">
                <div className="flex justify-between text-xs font-extrabold">
                  <span className="text-rose-300">🤖 Bot Team ({100 - ropePos}%)</span>
                  <span className="text-cyan-300">
                    🪢 {gamerTag} ({ropePos}%)
                  </span>
                </div>
                <div className="relative h-4 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full bg-gradient-to-r from-rose-500 via-amber-400 to-cyan-400 transition-all"
                    style={{ width: `${ropePos}%` }}
                  />
                </div>
              </div>
            )}

            {mode === 'wg_boardbattle' && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-extrabold text-purple-300">
                  <span className="inline-flex items-center gap-1">
                    <Grid3x3 className="h-3.5 w-3.5" /> Tap a Mystery Tile (or answer directly
                    below)
                  </span>
                  <span>Revealed: {boardTiles.filter((t) => t !== 'hidden').length}/25</span>
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {boardTiles.map((tile, idx) => (
                    <button
                      key={idx}
                      type="button"
                      disabled={tile !== 'hidden'}
                      onClick={() => setSelectedTileIdx(idx)}
                      className={`rounded-xl py-2 text-xs font-extrabold transition ${
                        selectedTileIdx === idx
                          ? 'border-2 border-amber-300 bg-purple-600/50 text-white'
                          : tile === 'hidden'
                            ? 'border border-slate-700 bg-slate-900 text-slate-300 hover:border-purple-400'
                            : 'border border-emerald-500/40 bg-emerald-500/20 text-emerald-200'
                      }`}
                    >
                      {tile === 'hidden'
                        ? `#${idx + 1}`
                        : tile === 'mult'
                          ? '2x'
                          : tile === 'shield'
                            ? '🛡️'
                            : '🪙'}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {mode === 'wg_masterypeak' && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-500/40 bg-emerald-950/25 p-4">
                <div className="flex items-center gap-3">
                  <Mountain className="h-7 w-7 text-emerald-300" />
                  <div>
                    <div className="text-sm font-extrabold text-emerald-200">
                      Altitude: {peakMeters.toLocaleString()}m Peak Climb
                    </div>
                    <div className="text-xs text-slate-400">
                      Every correct answer also hits the live 24/7 Boss Raid &amp; Gold Rush!
                    </div>
                  </div>
                </div>
                <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-extrabold text-emerald-300">
                  Tier: {curSaved.tierLabel}
                </span>
              </div>
            )}

            <div className="rounded-xl bg-slate-900/90 px-3 py-2 text-xs font-bold text-cyan-200">
              {banner}
            </div>
          </div>

          {/* Continuous Question Panel */}
          <div className="milo-card space-y-4 rounded-3xl border-sky-500/40 p-5">
            <div className="flex items-center justify-between text-xs font-extrabold text-sky-300 uppercase">
              <span className="inline-flex items-center gap-1.5">
                <Zap className="h-4 w-4" /> Solve to Power Move
              </span>
              <span className="rounded-full bg-purple-500/20 px-2.5 py-0.5 text-[10px] text-purple-200">
                {difficultyLabel}
              </span>
            </div>

            <h2 className="text-lg font-extrabold">{question.prompt}</h2>

            {question.choices.length > 0 ? (
              <div className="grid gap-2.5 sm:grid-cols-2">
                {question.choices.map((c, i) => (
                  <button
                    key={`${question.id}_${i}`}
                    type="button"
                    onClick={() => void handleSolveAttempt(c)}
                    className="rounded-2xl border border-slate-700 bg-slate-900 px-4 py-3 text-left text-xs font-extrabold text-slate-100 hover:border-sky-400 hover:bg-slate-800"
                  >
                    {c}
                  </button>
                ))}
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleSolveAttempt(textAns);
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={textAns}
                  onChange={(e) => setTextAns(e.target.value)}
                  placeholder="Type your answer..."
                  className="flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-bold text-white"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-sky-500 px-4 py-2 text-xs font-extrabold text-slate-950"
                >
                  Submit
                </button>
              </form>
            )}
          </div>
        </div>

        {/* 24/7 Leaderboard + Live Players & Bots */}
        <div className="space-y-4">
          <div className="milo-card space-y-3 rounded-3xl p-4">
            <div className="flex items-center gap-2 text-xs font-extrabold tracking-wider text-amber-400 uppercase">
              <Crown className="h-4 w-4" /> {modeSpec.title} Ranks
            </div>
            {leaderboard.length === 0 ? (
              <p className="text-xs text-[var(--milo-text-secondary)]">
                Solve a few problems to post the first 24/7 record!
              </p>
            ) : (
              <div className="space-y-1.5">
                {leaderboard.slice(0, 8).map((row, idx) => (
                  <div
                    key={`${row.userId}-${idx}`}
                    className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2 text-xs"
                  >
                    <span className="truncate font-bold">
                      <strong className="mr-1.5 text-amber-400">#{idx + 1}</strong>
                      {row.displayName}
                    </span>
                    <span className="font-mono font-extrabold text-cyan-300">
                      {row.bestScore.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="milo-card space-y-2 rounded-3xl p-4">
            <div className="flex items-center gap-2 text-xs font-extrabold tracking-wider text-emerald-300 uppercase">
              <Sparkles className="h-4 w-4" /> 24/7 Active Players &amp; Bots
            </div>
            <div className="space-y-1.5 text-xs">
              {liveClassmates.map((p) => (
                <div
                  key={p.userId}
                  className="flex items-center justify-between rounded-xl bg-emerald-500/15 px-2.5 py-1.5 font-bold text-emerald-200"
                >
                  <span>🌐 {p.nick}</span>
                  <span>{p.score.toLocaleString()}</span>
                </div>
              ))}
              {BOT_RIVALS.slice(0, Math.max(1, 4 - liveClassmates.length)).map((b, bi) => (
                <div
                  key={b}
                  className="flex items-center justify-between rounded-xl bg-slate-900/80 px-2.5 py-1.5 font-semibold text-slate-300"
                >
                  <span className="inline-flex items-center gap-1">
                    <Bot className="h-3 w-3 text-sky-400" /> {b}
                  </span>
                  <span>{(220 + bi * 140 + solvedInRun * 40).toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
