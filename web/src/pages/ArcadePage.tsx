import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Crown,
  Dices,
  Flame,
  Gamepad2,
  Gem,
  Globe,
  Search,
  Sparkles,
  Trophy,
  UserCircle2,
  Waves,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import {
  ARCADE_CATALOG,
  DEFAULT_TRENDING_ORDER,
  TOTAL_ARCADE_GAMES,
  getCatalogEntry,
  getFeaturedLeaderboardIds,
  type ArcadeCatalogEntry,
  type ArcadeCategory,
  type ArcadeSortMode,
} from '../engine/arcadeCatalog';
import { fetchArcadeOverview, fetchGameLeaderboard, submitArcadeScore } from '../engine/apiClient';
import type { MiloRealtimeClient, WsConnectionStatus } from '../engine/realtimeClient';
import { ARCADE_STREAK_MATH_TARGET, ageDifficultyLabel, getLocalEpochDay } from '../engine/storage';
import type {
  ArcadeGameId,
  ArcadeOverview,
  GameLeaderboardEntry,
  MathQuestion,
  UserProgressSnapshot,
  WaygroundGameProgress,
} from '../types/models';
import { GameFinderQuizModal } from '../components/GameFinderQuizModal';
import { DeepReefGame } from '../components/games/DeepReefGame';
import { MathChess } from '../components/games/MathChess';
import { MathOthello } from '../components/games/MathOthello';
import { OpenSourceGameHost } from '../components/games/OpenSourceGameHost';
import { OppositeDayGame } from '../components/games/OppositeDayGame';
import {
  WAYGROUND_MODES,
  WaygroundPlayground,
  type WaygroundModeId,
} from '../components/games/WaygroundPlayground';

type ActiveGameMode = string;

const CATEGORY_STYLE: Record<
  ArcadeCatalogEntry['category'],
  { border: string; badgeCls: string; btnCls: string }
> = {
  io_action: {
    border: 'border-cyan-400/55 bg-gradient-to-br from-cyan-950/60 via-sky-950/35 to-transparent',
    badgeCls: 'bg-cyan-500/20 text-cyan-300',
    btnCls: 'border-[#0284C7] bg-[#0EA5E9] text-white',
  },
  arcade_classics: {
    border: 'border-amber-400/50 bg-gradient-to-br from-amber-950/50 to-transparent',
    badgeCls: 'bg-amber-500/20 text-amber-300',
    btnCls: 'border-[#B45309] bg-[#F59E0B] text-slate-950',
  },
  sports_racing: {
    border: 'border-blue-500/50 bg-gradient-to-br from-blue-950/55 to-transparent',
    badgeCls: 'bg-blue-500/20 text-blue-300',
    btnCls: 'border-[#1D4ED8] bg-[#2563EB] text-white',
  },
  physics_3d: {
    border: 'border-orange-400/50 bg-gradient-to-br from-orange-950/50 to-transparent',
    badgeCls: 'bg-orange-500/20 text-orange-300',
    btnCls: 'border-[#C2410C] bg-[#EA580C] text-white',
  },
  puzzles_math: {
    border: 'border-purple-500/50 bg-gradient-to-br from-purple-950/55 to-transparent',
    badgeCls: 'bg-purple-500/20 text-purple-300',
    btnCls: 'border-[#7C3AED] bg-[#8B5CF6] text-white',
  },
  board_card: {
    border: 'border-emerald-400/50 bg-gradient-to-br from-emerald-950/50 to-transparent',
    badgeCls: 'bg-emerald-500/20 text-emerald-300',
    btnCls: 'border-[#059669] bg-[#10B981] text-white',
  },
};

export function ArcadePage({
  progress,
  currentUserId,
  questionPool,
  difficultyLabel = 'Course Difficulty',
  authToken,
  realtime,
  wsStatus,
  initialMode = 'hub',
  onRecordArcadeMathSolve,
  onUpdateArcadeProfile,
  onSaveWaygroundStat,
  onSpendGems,
  onPurchaseSkin,
  onEquipSkin,
  onLocalReward,
  onSyncServerProgress,
}: {
  progress: UserProgressSnapshot;
  currentUserId: number;
  questionPool: MathQuestion[];
  difficultyLabel?: string;
  authToken: string | null;
  realtime: MiloRealtimeClient;
  wsStatus: WsConnectionStatus;
  initialMode?: ActiveGameMode;
  onRecordArcadeMathSolve?: (count?: number) => void;
  onUpdateArcadeProfile?: (gamerUsername: string, learnerAge: number | null) => void;
  onSaveWaygroundStat?: (gameId: WaygroundModeId, nextStat: WaygroundGameProgress) => void;
  onSpendGems: (amount: number, reason: string) => Promise<void>;
  onPurchaseSkin: (itemId: string) => Promise<void>;
  onEquipSkin: (itemId: string) => Promise<void>;
  onLocalReward: (xp: number, gems: number) => void;
  onSyncServerProgress: (next: UserProgressSnapshot) => void;
}) {
  const effectiveGamerTag =
    (progress.gamerUsername && progress.gamerUsername.trim()) ||
    progress.displayName ||
    'MiloGamer';

  const [activeMode, setActiveMode] = useState<ActiveGameMode>(initialMode);
  const [category, setCategory] = useState<ArcadeCategory>('all');
  const [sortMode, setSortMode] = useState<ArcadeSortMode>('trending');
  const [searchQuery, setSearchQuery] = useState('');
  const [showQuizModal, setShowQuizModal] = useState(false);
  const [showGamerPrompt, setShowGamerPrompt] = useState<boolean>(() => !progress.gamerUsername);
  const [gamerInput, setGamerInput] = useState<string>(effectiveGamerTag);
  const [ageInput, setAgeInput] = useState<string>(
    progress.learnerAge !== null && progress.learnerAge !== undefined
      ? String(progress.learnerAge)
      : ''
  );
  const [overview, setOverview] = useState<ArcadeOverview | null>(null);
  const [leaderboards, setLeaderboards] = useState<Record<string, GameLeaderboardEntry[]>>({});

  useEffect(() => {
    if (!authToken) return;
    fetchArcadeOverview(authToken)
      .then((ov) => setOverview(ov))
      .catch(() => {});

    const ids = [
      ...getFeaturedLeaderboardIds(),
      'math_othello',
      'wg_wayarena',
      'wg_codebusters',
      'wg_tugofwar',
      'wg_boardbattle',
      'wg_masterypeak',
    ];
    for (const id of ids) {
      fetchGameLeaderboard(authToken, id)
        .then((rows) => {
          setLeaderboards((prev) => ({ ...prev, [id]: rows }));
        })
        .catch(() => {});
    }
  }, [authToken]);

  const handleLeaderboardUpdate = useCallback(
    (gameId: ArcadeGameId, rows: GameLeaderboardEntry[]) => {
      setLeaderboards((prev) => ({ ...prev, [gameId]: rows }));
    },
    []
  );

  const handleArcadeReward = useCallback(
    async (payload: {
      gameId: ArcadeGameId;
      score: number;
      revivesCompleted: number;
      earnedXp: number;
      earnedGems: number;
    }) => {
      if (authToken) {
        try {
          const res = await submitArcadeScore(authToken, payload);
          onSyncServerProgress(res.progress);
          fetchGameLeaderboard(authToken, payload.gameId)
            .then((rows) => {
              setLeaderboards((prev) => ({ ...prev, [payload.gameId]: rows }));
            })
            .catch(() => {});
          return;
        } catch {
          // Fallback offline cleanly
        }
      }
      onLocalReward(payload.earnedXp, payload.earnedGems);
    },
    [authToken, onLocalReward, onSyncServerProgress]
  );

  const liveCounts = useMemo(() => overview?.liveArenaCounts ?? {}, [overview]);

  const trendingScoreMap = useMemo(() => {
    const map = new Map<string, number>();
    DEFAULT_TRENDING_ORDER.forEach((id, idx) => {
      map.set(id, (DEFAULT_TRENDING_ORDER.length - idx) * 10);
    });
    for (const stat of overview?.trendingGames ?? []) {
      const prev = map.get(stat.gameId) ?? 0;
      map.set(stat.gameId, prev + stat.livePlayers * 40 + stat.players * 8 + stat.totalRuns * 2);
    }
    return map;
  }, [overview]);

  const trendingShowcase = useMemo(() => {
    const orderedIds: string[] = [];
    const pushUnique = (id: string) => {
      if (!orderedIds.includes(id)) orderedIds.push(id);
    };
    for (const stat of overview?.trendingGames ?? []) {
      const normalized = stat.gameId === 'deep_reef_daily' ? 'deep_reef' : stat.gameId;
      pushUnique(normalized);
    }
    for (const id of DEFAULT_TRENDING_ORDER) {
      pushUnique(id);
    }
    return orderedIds.slice(0, 6).map((id) => {
      const wg = WAYGROUND_MODES.find((w) => w.id === id);
      if (wg) {
        return {
          id,
          title: wg.title,
          emoji: wg.emoji,
          badge: '24/7 WAYGROUND',
          live: liveCounts[id] ?? 0,
        };
      }
      if (id === 'opposite_day') {
        return {
          id,
          title: 'Opposite Day',
          emoji: '🙃',
          badge: 'NEW · 12 LEVELS',
          live: liveCounts['opposite_day'] ?? 0,
        };
      }
      if (id === 'minillion') {
        return {
          id,
          title: 'Minillion (Minecraft)',
          emoji: '⛏️',
          badge: 'NEW · MINECRAFT',
          live: liveCounts['minillion'] ?? 0,
        };
      }
      if (id === 'math_othello') {
        return {
          id,
          title: 'Math Othello',
          emoji: '⚫',
          badge: 'NEW · ONLINE+BOT',
          live: overview?.othelloRooms?.length ?? 0,
        };
      }
      if (id === 'deep_reef') {
        return {
          id,
          title: 'Deep Reef Trivia',
          emoji: '🐡',
          badge: 'ONLINE + BOTS',
          live: liveCounts['deep_reef_daily'] ?? overview?.pufferRooms?.length ?? 0,
        };
      }
      if (id === 'math_chess') {
        return {
          id,
          title: 'Online Math Chess',
          emoji: '♟️',
          badge: 'ONLINE + BOT',
          live: overview?.chessRooms?.length ?? 0,
        };
      }
      const cat = getCatalogEntry(id);
      return {
        id,
        title: cat?.title ?? id,
        emoji: cat?.emoji ?? '🎮',
        badge: cat?.hasBots ? 'ONLINE + BOTS' : cat?.isNew ? 'NEW' : 'HOT',
        live: liveCounts[id] ?? 0,
      };
    });
  }, [overview, liveCounts]);

  const categoryCounts = useMemo(() => {
    const counts: Record<ArcadeCategory, number> = {
      all: TOTAL_ARCADE_GAMES,
      trending: DEFAULT_TRENDING_ORDER.length,
      new_releases: 8 + ARCADE_CATALOG.filter((g) => g.isNew).length,
      online_bots: 9 + ARCADE_CATALOG.filter((g) => g.hasBots).length,
      wayground: WAYGROUND_MODES.length,
      featured: 5 + ARCADE_CATALOG.filter((g) => g.featured).length,
      io_action: 0,
      arcade_classics: 0,
      sports_racing: 0,
      physics_3d: 0,
      puzzles_math: 2, // Opposite Day + Minillion
      board_card: 1, // includes Math Othello
      multiplayer: 9,
    };
    for (const g of ARCADE_CATALOG) {
      counts[g.category] += 1;
    }
    return counts;
  }, []);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const matchesSearch = useCallback(
    (fields: string[]) => {
      if (!normalizedQuery) return true;
      return fields.some((f) => f.toLowerCase().includes(normalizedQuery));
    },
    [normalizedQuery]
  );

  const visibleWaygroundModes = useMemo(() => {
    const allowCat =
      category === 'all' ||
      category === 'wayground' ||
      category === 'trending' ||
      category === 'new_releases' ||
      category === 'online_bots' ||
      category === 'multiplayer';
    if (!allowCat) return [];
    return WAYGROUND_MODES.filter((w) =>
      matchesSearch([w.title, w.tagline, w.id, 'wayground playground 24/7 bots online'])
    );
  }, [category, matchesSearch]);

  const showOppositeDay =
    (category === 'all' ||
      category === 'featured' ||
      category === 'puzzles_math' ||
      category === 'trending' ||
      category === 'new_releases') &&
    matchesSearch(['Opposite Day', 'opposite day troll platformer puzzle trap coolmath']);

  const showMinillion =
    (category === 'all' ||
      category === 'featured' ||
      category === 'puzzles_math' ||
      category === 'multiplayer' ||
      category === 'trending' ||
      category === 'new_releases' ||
      category === 'online_bots') &&
    matchesSearch(['Minillion', 'minecraft mobs blocks biomes krillion trivia party']);

  const showOthello =
    (category === 'all' ||
      category === 'featured' ||
      category === 'board_card' ||
      category === 'multiplayer' ||
      category === 'trending' ||
      category === 'new_releases' ||
      category === 'online_bots') &&
    matchesSearch(['Math Othello', 'othello reversi board strategy online bots']);

  const showDeepReef =
    (category === 'all' ||
      category === 'featured' ||
      category === 'multiplayer' ||
      category === 'trending' ||
      category === 'online_bots') &&
    matchesSearch([
      'Deep Reef Trivia',
      'Daily Dive Puffer Party ocean fish multiplayer bots quiz trivia online',
    ]);

  const showMathChess =
    (category === 'all' ||
      category === 'featured' ||
      category === 'multiplayer' ||
      category === 'trending' ||
      category === 'online_bots') &&
    matchesSearch([
      'Online Math Chess',
      'chess friends multiplayer milo bot tactics equations bots online',
    ]);

  const filteredGames = useMemo(() => {
    if (category === 'multiplayer' || category === 'wayground') return [];
    const list = ARCADE_CATALOG.filter((game) => {
      if (category === 'featured' && !game.featured) return false;
      if (category === 'new_releases' && !game.isNew) return false;
      if (category === 'online_bots' && !game.hasBots) return false;
      if (category === 'trending' && (trendingScoreMap.get(game.id) ?? 0) <= 0) return false;
      if (
        category !== 'all' &&
        category !== 'featured' &&
        category !== 'new_releases' &&
        category !== 'online_bots' &&
        category !== 'trending' &&
        game.category !== category
      ) {
        return false;
      }
      if (!normalizedQuery) return true;
      return (
        game.title.toLowerCase().includes(normalizedQuery) ||
        game.subtitle.toLowerCase().includes(normalizedQuery) ||
        game.tag.toLowerCase().includes(normalizedQuery) ||
        game.repoAttribution.toLowerCase().includes(normalizedQuery) ||
        game.keywords.some((kw) => kw.toLowerCase().includes(normalizedQuery))
      );
    });

    return [...list].sort((a, b) => {
      if (sortMode === 'alpha') {
        return a.title.localeCompare(b.title);
      }
      if (sortMode === 'newest') {
        const an = a.isNew ? 1 : 0;
        const bn = b.isNew ? 1 : 0;
        if (bn !== an) return bn - an;
      }
      if (sortMode === 'multiplayer_first') {
        const am = a.hasBots ? 1 : 0;
        const bm = b.hasBots ? 1 : 0;
        if (bm !== am) return bm - am;
      }
      const tsDiff = (trendingScoreMap.get(b.id) ?? 0) - (trendingScoreMap.get(a.id) ?? 0);
      if (tsDiff !== 0) return tsDiff;
      return a.title.localeCompare(b.title);
    });
  }, [category, normalizedQuery, sortMode, trendingScoreMap]);

  const handleLaunchRandom = () => {
    const pool = filteredGames.length > 0 ? filteredGames : ARCADE_CATALOG;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick) setActiveMode(pick.id);
  };

  if (activeMode === 'opposite_day') {
    return (
      <OppositeDayGame
        questionPool={questionPool}
        gamerTag={effectiveGamerTag}
        difficultyLabel={difficultyLabel}
        authToken={authToken}
        onMathSolved={onRecordArcadeMathSolve}
        onCreditRewards={handleArcadeReward}
        onExit={() => setActiveMode('hub')}
      />
    );
  }

  if (activeMode === 'deep_reef' || activeMode === 'minillion') {
    return (
      <DeepReefGame
        progress={{ ...progress, displayName: effectiveGamerTag }}
        questionPool={questionPool}
        currentUserId={currentUserId}
        authToken={authToken}
        realtime={realtime}
        initialPufferRooms={overview?.pufferRooms ?? []}
        dailyLeaderboard={leaderboards['deep_reef_daily'] ?? []}
        initialSubMode={activeMode === 'minillion' ? 'minillion' : 'daily'}
        onMathSolved={onRecordArcadeMathSolve}
        onSpendGems={onSpendGems}
        onPurchaseSkin={onPurchaseSkin}
        onEquipSkin={onEquipSkin}
        onCreditRewards={async (res) => {
          await handleArcadeReward({
            gameId: res.gameId,
            score: res.score,
            revivesCompleted: 0,
            earnedXp: res.earnedXp,
            earnedGems: res.earnedGems,
          });
        }}
        onExit={() => setActiveMode('hub')}
      />
    );
  }

  if (activeMode === 'math_chess') {
    return (
      <MathChess
        questionPool={questionPool}
        userGems={progress.gems}
        currentUserId={currentUserId}
        authToken={authToken}
        realtime={realtime}
        initialChessRooms={overview?.chessRooms}
        onMathSolved={onRecordArcadeMathSolve}
        onSpendGems={onSpendGems}
        onCreditRewards={async (res) => {
          await handleArcadeReward({
            gameId: 'math_chess',
            ...res,
          });
        }}
        onExit={() => setActiveMode('hub')}
      />
    );
  }

  if (activeMode === 'math_othello') {
    return (
      <MathOthello
        questionPool={questionPool}
        userGems={progress.gems}
        currentUserId={currentUserId}
        gamerTag={effectiveGamerTag}
        difficultyLabel={difficultyLabel}
        authToken={authToken}
        realtime={realtime}
        initialOthelloRooms={overview?.othelloRooms ?? []}
        onMathSolved={onRecordArcadeMathSolve}
        onSpendGems={onSpendGems}
        onCreditRewards={async (res) => {
          await handleArcadeReward({
            gameId: 'math_othello',
            ...res,
          });
        }}
        onExit={() => setActiveMode('hub')}
      />
    );
  }

  if (activeMode.startsWith('wg_')) {
    return (
      <WaygroundPlayground
        initialMode={activeMode as WaygroundModeId}
        questionPool={questionPool}
        gamerTag={effectiveGamerTag}
        difficultyLabel={difficultyLabel}
        savedStats={progress.waygroundStats}
        authToken={authToken}
        realtime={realtime}
        userGems={progress.gems}
        onMathSolved={onRecordArcadeMathSolve}
        onSaveStat={(gid, nextStat) => onSaveWaygroundStat?.(gid, nextStat)}
        onCreditRewards={async (gid, res) => {
          await handleArcadeReward({
            gameId: gid,
            ...res,
          });
        }}
        onSpendGems={onSpendGems}
        onExit={() => setActiveMode('hub')}
      />
    );
  }

  const activeCatalogGame = activeMode !== 'hub' ? getCatalogEntry(activeMode) : undefined;
  if (activeCatalogGame) {
    return (
      <OpenSourceGameHost
        key={activeCatalogGame.id}
        gameId={activeCatalogGame.id}
        title={activeCatalogGame.title}
        subtitle={activeCatalogGame.subtitle}
        iframeSrc={activeCatalogGame.iframeSrc}
        repoAttribution={activeCatalogGame.repoAttribution}
        repoUrl={activeCatalogGame.repoUrl}
        controlsHint={activeCatalogGame.controlsHint}
        powerups={activeCatalogGame.powerups}
        instantGemLabel={activeCatalogGame.instantGemLabel}
        instantGemCost={activeCatalogGame.instantGemCost}
        questionPool={questionPool}
        userGems={progress.gems}
        leaderboard={leaderboards[activeCatalogGame.id] ?? []}
        authToken={authToken}
        realtime={realtime}
        wsStatus={wsStatus}
        currentUserId={currentUserId}
        displayName={progress.displayName}
        gamerTag={effectiveGamerTag}
        difficultyLabel={difficultyLabel}
        hasBots={activeCatalogGame.hasBots}
        multiplayerMode={activeCatalogGame.multiplayerMode}
        onMathSolved={onRecordArcadeMathSolve}
        onLeaderboardUpdate={handleLeaderboardUpdate}
        onSpendGems={onSpendGems}
        onBonusReward={(xp, gems) => onLocalReward(xp, gems)}
        onCreditRewards={(res) => handleArcadeReward({ gameId: activeCatalogGame.id, ...res })}
        onExit={() => setActiveMode('hub')}
      />
    );
  }

  const filterTabs: [ArcadeCategory, string][] = [
    ['all', `All (${categoryCounts.all})`],
    ['wayground', `🏟️ Wayground 24/7 (${categoryCounts.wayground})`],
    ['trending', `🔥 Trending (${categoryCounts.trending})`],
    ['new_releases', `✨ New (${categoryCounts.new_releases})`],
    ['online_bots', `🌐 Online + Bots (${categoryCounts.online_bots})`],
    ['featured', `Featured (${categoryCounts.featured})`],
    ['io_action', `IO & Action (${categoryCounts.io_action})`],
    ['arcade_classics', `Arcade Classics (${categoryCounts.arcade_classics})`],
    ['sports_racing', `Sports & Racing (${categoryCounts.sports_racing})`],
    ['physics_3d', `3D & Physics (${categoryCounts.physics_3d})`],
    ['puzzles_math', `Logic & Math Puzzles (${categoryCounts.puzzles_math})`],
    ['board_card', `Board & Card (${categoryCounts.board_card})`],
    ['multiplayer', `Multiplayer (${categoryCounts.multiplayer})`],
  ];

  const visibleTotal =
    filteredGames.length +
    visibleWaygroundModes.length +
    (showOppositeDay ? 1 : 0) +
    (showMinillion ? 1 : 0) +
    (showOthello ? 1 : 0) +
    (showDeepReef ? 1 : 0) +
    (showMathChess ? 1 : 0);

  const todayEpoch = getLocalEpochDay();
  const arcadeSolvedToday =
    progress.arcadeMathStreakEpochDay === todayEpoch
      ? Number(progress.arcadeMathSolvedToday) || 0
      : 0;
  const arcadeStreakPct = Math.min(
    100,
    Math.round((arcadeSolvedToday / ARCADE_STREAK_MATH_TARGET) * 100)
  );
  const arcadeStreakDone =
    arcadeSolvedToday >= ARCADE_STREAK_MATH_TARGET || progress.lastCompletedEpochDay === todayEpoch;

  return (
    <div className="space-y-5">
      {showQuizModal && (
        <GameFinderQuizModal
          onClose={() => setShowQuizModal(false)}
          onSelectGame={(id) => setActiveMode(id)}
        />
      )}

      {/* Arcade Gamer Username & Age Difficulty Prompt */}
      {showGamerPrompt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const cleanTag = gamerInput.trim().slice(0, 16) || 'MiloGamer';
              const parsedAge = ageInput ? Number(ageInput) : null;
              onUpdateArcadeProfile?.(cleanTag, parsedAge);
              setShowGamerPrompt(false);
            }}
            className="milo-card w-full max-w-md space-y-4 rounded-3xl border-cyan-400/50 bg-[#0b132b] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-2 text-xs font-extrabold tracking-wider text-cyan-400 uppercase">
                <UserCircle2 className="h-4 w-4" /> Arcade Gamer Setup
              </div>
              <button
                type="button"
                aria-label="Close prompt"
                onClick={() => setShowGamerPrompt(false)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <h2 className="text-lg font-extrabold text-white">Pick Your Gamer Username</h2>
            <p className="text-xs text-slate-300">
              Every game in MiloMath Arcade uses this Gamer Username on live arenas and
              leaderboards, and scales math questions to match your set Age!
            </p>
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-300">Gamer Username</label>
              <input
                type="text"
                maxLength={16}
                required
                value={gamerInput}
                onChange={(e) => setGamerInput(e.target.value)}
                placeholder="Enter gamer tag (e.g. TurboFox99)"
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm font-extrabold text-white focus:border-sky-400 focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-300">
                Your Age (Sets Math Difficulty in All Games)
              </label>
              <select
                value={ageInput}
                onChange={(e) => setAgeInput(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs font-bold text-white"
              >
                <option value="">Match My Active Course</option>
                {[5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22].map((a) => (
                  <option key={a} value={String(a)}>
                    {ageDifficultyLabel(a)}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="milo-tactile-btn w-full rounded-2xl border-b-4 border-[#0284C7] bg-[#0EA5E9] py-3 text-sm font-extrabold text-white"
            >
              Save &amp; Enter Arcade
            </button>
          </form>
        </div>
      )}

      {/* Stitch Studio Hero Banner + Daily Arcade Math Streak Quest */}
      <div className="milo-card space-y-4 rounded-3xl border-[#38BDF8]/45 bg-gradient-to-br from-[#2563EB]/15 via-[var(--milo-surface)] to-[var(--milo-surface)] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-wider text-cyan-400 uppercase">
              <Gamepad2 className="h-4 w-4" />
              MiloMath Stitch Arcade Studio • {TOTAL_ARCADE_GAMES} Games
            </div>
            <h1 className="mt-1 text-xl font-extrabold sm:text-2xl">
              Opposite Day, Krillion, Minillion &amp; Wayground 24/7
            </h1>
            <p className="mt-1 text-xs text-[var(--milo-text-secondary)]">
              Solve {ARCADE_STREAK_MATH_TARGET} math problems in any Arcade game to extend your
              Daily Streak automatically!
            </p>
          </div>

          <div className="min-w-[240px] rounded-2xl border border-amber-400/45 bg-amber-500/12 px-4 py-3">
            <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-amber-200">
              <span>
                {arcadeStreakDone
                  ? '🔥 Daily Streak Secured Today!'
                  : `🔥 Arcade Streak Quest: ${arcadeSolvedToday}/${ARCADE_STREAK_MATH_TARGET}`}
              </span>
              <span className="font-mono-math text-amber-300">
                Streak: {progress.currentStreak}
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-900/90">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-all duration-300"
                style={{ width: `${arcadeStreakDone ? 100 : arcadeStreakPct}%` }}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setGamerInput(effectiveGamerTag);
              setAgeInput(
                progress.learnerAge !== null && progress.learnerAge !== undefined
                  ? String(progress.learnerAge)
                  : ''
              );
              setShowGamerPrompt(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/50 bg-emerald-500/15 px-3.5 py-1.5 text-xs font-extrabold text-emerald-200 hover:bg-emerald-500/30"
          >
            🎮 {effectiveGamerTag} • {difficultyLabel}
          </button>
          <button
            type="button"
            onClick={() => setShowQuizModal(true)}
            className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/60 bg-sky-500/20 px-4 py-1.5 text-xs font-extrabold text-sky-200 transition hover:bg-sky-500/35"
          >
            <Sparkles className="h-3.5 w-3.5" /> Find My Game Quiz
          </button>
          <button
            type="button"
            onClick={handleLaunchRandom}
            className="inline-flex items-center gap-1.5 rounded-full border border-purple-400/50 bg-purple-600/25 px-3.5 py-1.5 text-xs font-extrabold text-purple-200 transition hover:bg-purple-600/40"
          >
            <Dices className="h-3.5 w-3.5" /> Surprise Me
          </button>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-extrabold text-cyan-300">
            <Gem className="h-3.5 w-3.5" /> {progress.gems} Gems
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-extrabold ${
              wsStatus === 'connected'
                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                : 'border-amber-500/40 bg-amber-500/15 text-amber-300'
            }`}
          >
            {wsStatus === 'connected' ? (
              <>
                <Wifi className="h-3.5 w-3.5" /> Online ({overview?.onlineCount ?? 1})
              </>
            ) : (
              <>
                <WifiOff className="h-3.5 w-3.5" /> {authToken ? 'Syncing...' : 'Solo'}
              </>
            )}
          </span>
        </div>
      </div>

      {/* New & Trending Live Strip */}
      <div className="milo-card space-y-3 rounded-3xl border-amber-400/35 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-wider text-amber-300 uppercase">
            <Flame className="h-4 w-4" /> Trending Now &amp; 24/7 Live Arenas
          </div>
          <button
            type="button"
            onClick={() => setCategory('wayground')}
            className="text-[11px] font-extrabold text-sky-300 hover:underline"
          >
            Open all 5 Wayground 24/7 Playground Games →
          </button>
        </div>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {trendingShowcase.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveMode(item.id)}
              className="flex flex-col justify-between gap-1.5 rounded-2xl border border-slate-700/80 bg-slate-900/85 p-3 text-left transition hover:border-amber-400/60 hover:bg-slate-800/90"
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-xl" aria-hidden="true">
                  {item.emoji}
                </span>
                <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[9px] font-extrabold text-amber-300">
                  {item.live > 0 ? `🟢 ${item.live} Live` : item.badge}
                </span>
              </div>
              <div className="truncate text-xs font-extrabold text-slate-100">{item.title}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Search + Sort + Category Filters */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search all ${TOTAL_ARCADE_GAMES} games (Agar, Othello, Wayground, 3D, Sudoku)...`}
              className="w-full rounded-2xl border border-slate-700/80 bg-slate-900/85 py-2.5 pr-10 pl-10 text-xs font-semibold text-slate-100 placeholder-slate-400 focus:border-sky-400 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchQuery('')}
                className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <select
            aria-label="Sort arcade games"
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as ArcadeSortMode)}
            className="rounded-2xl border border-slate-700/80 bg-slate-900/85 px-3 py-2.5 text-xs font-extrabold text-slate-100 focus:border-sky-400 focus:outline-none"
          >
            <option value="trending">Sort: Trending Now</option>
            <option value="newest">Sort: New Releases First</option>
            <option value="multiplayer_first">Sort: Online + Bots First</option>
            <option value="alpha">Sort: A → Z</option>
          </select>

          <span className="text-xs font-bold text-slate-400">
            Showing {visibleTotal} of {TOTAL_ARCADE_GAMES}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {filterTabs.map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setCategory(id)}
              className={`rounded-full px-3 py-1.5 text-xs font-extrabold transition ${
                category === id
                  ? 'bg-sky-500 text-slate-950 shadow-md'
                  : 'border border-slate-700/80 bg-slate-900/70 text-slate-300 hover:bg-slate-800'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Empty Search Fallback */}
      {visibleTotal === 0 && (
        <div className="milo-card rounded-3xl p-8 text-center">
          <p className="text-sm font-bold text-slate-200">
            No games matched &ldquo;{searchQuery}&rdquo;.
          </p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setCategory('all');
              }}
              className="rounded-xl bg-sky-500 px-4 py-2 text-xs font-extrabold text-slate-950"
            >
              Show All {TOTAL_ARCADE_GAMES} Games
            </button>
            <button
              type="button"
              onClick={() => setShowQuizModal(true)}
              className="rounded-xl border border-emerald-400/50 bg-emerald-500/20 px-4 py-2 text-xs font-extrabold text-emerald-200"
            >
              Take Game Finder Quiz
            </button>
          </div>
        </div>
      )}

      {/* Game Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {showOppositeDay && (
          <div className="milo-card flex flex-col justify-between gap-4 rounded-3xl border-amber-400/55 bg-gradient-to-br from-amber-950/60 to-transparent p-5">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <div className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2.5 py-1 text-[10px] font-extrabold text-amber-300">
                  NEW · 12 OPPOSITE LEVELS + MATH
                </div>
                {leaderboards['opposite_day']?.[0] && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[10px] font-extrabold text-amber-300">
                    <Trophy className="h-3 w-3" />{' '}
                    {leaderboards['opposite_day'][0].bestScore.toLocaleString()}
                  </span>
                )}
              </div>
              <h2 className="flex items-center gap-2 text-lg font-extrabold">
                <span>🙃</span> Opposite Day
              </h2>
              <p className="text-xs leading-relaxed text-[var(--milo-text-secondary)]">
                Everything the narrator tells you is a lie! Invisible bridges, trampoline spikes,
                flipped gravity, Secret Blue Cubes &amp; Truth Glasses math gates!
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveMode('opposite_day')}
              className="milo-tactile-btn w-full rounded-2xl border-b-4 border-[#B45309] bg-[#F59E0B] px-4 py-2.5 text-xs font-extrabold text-slate-950"
            >
              Play Opposite Day
            </button>
          </div>
        )}

        {showMinillion && (
          <div className="milo-card flex flex-col justify-between gap-4 rounded-3xl border-emerald-400/55 bg-gradient-to-br from-emerald-950/65 to-transparent p-5">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <div className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-1 text-[10px] font-extrabold text-emerald-300">
                  NEW · MINECRAFT REVERSE TRIVIA
                </div>
                {leaderboards['minillion']?.[0] && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-extrabold text-emerald-300">
                    <Trophy className="h-3 w-3" />{' '}
                    {leaderboards['minillion'][0].bestScore.toLocaleString()}
                  </span>
                )}
              </div>
              <h2 className="flex items-center gap-2 text-lg font-extrabold">
                <span>⛏️</span> Minillion (Minecraft)
              </h2>
              <p className="text-xs leading-relaxed text-[var(--milo-text-secondary)]">
                Name the rarest Minecraft Mobs, Blocks, Biomes, Enchantments &amp; Items to dig from
                Y=64 Grass down to The End + Redstone Math Boosts!
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveMode('minillion')}
              className="milo-tactile-btn w-full rounded-2xl border-b-4 border-[#059669] bg-[#10B981] px-4 py-2.5 text-xs font-extrabold text-slate-950"
            >
              Mine in Minillion
            </button>
          </div>
        )}

        {visibleWaygroundModes.map((wg) => {
          const stat = progress.waygroundStats?.[wg.id];
          const topScore = leaderboards[wg.id]?.[0];
          return (
            <div
              key={wg.id}
              className={`milo-card flex flex-col justify-between gap-4 rounded-3xl bg-gradient-to-br to-transparent p-5 ${wg.accent}`}
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2.5 py-1 text-[10px] font-extrabold text-amber-300">
                    WAYGROUND 24/7 • SAVES PROGRESS
                  </span>
                  {topScore && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[10px] font-extrabold text-amber-300">
                      <Trophy className="h-3 w-3" /> {topScore.bestScore.toLocaleString()}
                    </span>
                  )}
                </div>
                <h2 className="flex items-center gap-2 text-lg font-extrabold">
                  <span aria-hidden="true">{wg.emoji}</span>
                  <span>{wg.title}</span>
                </h2>
                <p className="text-xs leading-relaxed text-[var(--milo-text-secondary)]">
                  {wg.tagline}
                  {stat ? ` · Lv.${stat.level} (${stat.tierLabel})` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveMode(wg.id)}
                className="milo-tactile-btn w-full rounded-2xl border-b-4 border-[#B45309] bg-[#F59E0B] px-4 py-2.5 text-xs font-extrabold text-slate-950"
              >
                Play {wg.title}
              </button>
            </div>
          );
        })}

        {showOthello && (
          <div className="milo-card flex flex-col justify-between gap-4 rounded-3xl border-emerald-400/55 bg-gradient-to-br from-emerald-950/60 to-transparent p-5">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <div className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-1 text-[10px] font-extrabold text-emerald-300">
                  NEW · ONLINE + BOTS · OTHELLO
                </div>
                {leaderboards['math_othello']?.[0] && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[10px] font-extrabold text-amber-300">
                    <Trophy className="h-3 w-3" />{' '}
                    {leaderboards['math_othello'][0].bestScore.toLocaleString()}
                  </span>
                )}
              </div>
              <h2 className="flex items-center gap-2 text-lg font-extrabold">
                <span>⚫</span> Math Othello Arena
              </h2>
              <p className="text-xs leading-relaxed text-[var(--milo-text-secondary)]">
                Classic 8x8 Othello with Smart AI Bots, Pass &amp; Play, Online Tables, and Math
                Flip Gates every 3 moves &amp; on corners!
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveMode('math_othello')}
              className="milo-tactile-btn w-full rounded-2xl border-b-4 border-[#059669] bg-[#10B981] px-4 py-2.5 text-xs font-extrabold text-white"
            >
              Play Math Othello
            </button>
          </div>
        )}

        {showDeepReef && (
          <div className="milo-card flex flex-col justify-between gap-4 rounded-3xl border-teal-400/50 bg-gradient-to-br from-teal-950/60 to-transparent p-5">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-teal-500/20 px-2.5 py-1 text-[10px] font-extrabold text-teal-300">
                  <Waves className="h-3.5 w-3.5" /> ONLINE + BOTS • PUFFER PARTY
                </div>
                {leaderboards['deep_reef_daily']?.[0] && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[10px] font-extrabold text-amber-300">
                    <Trophy className="h-3 w-3" />{' '}
                    {leaderboards['deep_reef_daily'][0].bestScore.toLocaleString()}
                  </span>
                )}
              </div>
              <h2 className="flex items-center gap-2 text-lg font-extrabold">
                <span>🐡</span> Deep Reef Trivia
              </h2>
              <p className="text-xs leading-relaxed text-[var(--milo-text-secondary)]">
                Krillion-style 24+ everyday categories (fast food, pizza, games, movies), rebuilt{' '}
                <strong>Puffer Party</strong> bomb, <strong>Minillion</strong>,{' '}
                <strong>Unlimited</strong> &amp; <strong>Themed Packs</strong>!
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveMode('deep_reef')}
              className="milo-tactile-btn w-full rounded-2xl border-b-4 border-[#0F766E] bg-[#14B8A6] px-4 py-2.5 text-xs font-extrabold text-slate-950"
            >
              Dive Into Deep Reef
            </button>
          </div>
        )}

        {showMathChess && (
          <div className="milo-card flex flex-col justify-between gap-4 rounded-3xl border-emerald-500/50 bg-gradient-to-br from-emerald-950/60 to-transparent p-5">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-2.5 py-1 text-[10px] font-extrabold text-emerald-300">
                  <Crown className="h-3.5 w-3.5" /> ONLINE + BOT (
                  {overview?.chessRooms?.length ?? 0} OPEN)
                </div>
              </div>
              <h2 className="flex items-center gap-2 text-lg font-extrabold">
                <span>♟️</span> Online Math Chess
              </h2>
              <p className="text-xs leading-relaxed text-[var(--milo-text-secondary)]">
                Challenge friends online or battle Milo Bot with crisp Staunton pieces! Every 3
                turns unlocks an Equation Power Gate (+5 💎 &amp; +15s).
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveMode('math_chess')}
              className="milo-tactile-btn w-full rounded-2xl border-b-4 border-[#059669] bg-[#10B981] px-4 py-2.5 text-xs font-extrabold text-white"
            >
              Play Math Chess
            </button>
          </div>
        )}

        {filteredGames.map((game) => {
          const style = CATEGORY_STYLE[game.category];
          const topScore = leaderboards[game.id]?.[0];
          const liveNum = liveCounts[game.id] ?? 0;
          return (
            <div
              key={game.id}
              className={`milo-card flex flex-col justify-between gap-4 rounded-3xl p-5 ${style.border}`}
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <div className="flex flex-wrap items-center gap-1">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-extrabold ${style.badgeCls}`}
                    >
                      {game.tag}
                    </span>
                    {game.isNew && (
                      <span className="rounded-full bg-fuchsia-500/25 px-2 py-0.5 text-[9px] font-extrabold text-fuchsia-300">
                        NEW
                      </span>
                    )}
                    {game.hasBots && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[9px] font-extrabold text-emerald-300">
                        <Globe className="h-2.5 w-2.5" />
                        {liveNum > 0 ? `${liveNum} Live` : 'Online+Bots'}
                      </span>
                    )}
                  </div>
                  {topScore && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[10px] font-extrabold text-amber-300">
                      <Trophy className="h-3 w-3" /> {topScore.bestScore.toLocaleString()}
                    </span>
                  )}
                </div>
                <h2 className="flex items-center gap-2 text-lg font-extrabold">
                  <span aria-hidden="true">{game.emoji}</span>
                  <span className="truncate">{game.title}</span>
                </h2>
                <p className="line-clamp-3 text-xs leading-relaxed text-[var(--milo-text-secondary)]">
                  {game.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveMode(game.id)}
                className={`milo-tactile-btn w-full rounded-2xl border-b-4 px-4 py-2.5 text-xs font-extrabold ${style.btnCls}`}
              >
                Play {game.title}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
