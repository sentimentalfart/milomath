import { useEffect, useState } from 'react';
import {
  Crown,
  Flame,
  Gamepad2,
  Gem,
  Shield,
  Swords,
  Waves,
  Wifi,
  WifiOff,
  Zap,
} from 'lucide-react';
import { fetchArcadeOverview, fetchGameLeaderboard, submitArcadeScore } from '../engine/apiClient';
import type { MiloRealtimeClient, WsConnectionStatus } from '../engine/realtimeClient';
import type {
  ArcadeGameId,
  ArcadeOverview,
  CourseSpec,
  GameLeaderboardEntry,
  MathQuestion,
  UnitSpec,
  UserProgressSnapshot,
} from '../types/models';
import { DeepReefGame } from '../components/games/DeepReefGame';
import { MathChess } from '../components/games/MathChess';
import { MathGrandPrix } from '../components/games/MathGrandPrix';
import { MathTowerDefense } from '../components/games/MathTowerDefense';
import { MiloQuestRPG } from '../components/games/MiloQuestRPG';
import { NeonSurvivorsGame } from '../components/games/NeonSurvivorsGame';

type ActiveGameMode =
  | 'hub'
  | 'neon_survivors'
  | 'deep_reef'
  | 'milo_quest'
  | 'math_chess'
  | 'tower_defense'
  | 'multiplayer';

export function ArcadePage({
  course,
  units,
  progress,
  currentUserId,
  questionPool,
  authToken,
  realtime,
  wsStatus,
  initialMode = 'hub',
  onSpendGems,
  onPurchaseSkin,
  onEquipSkin,
  onLocalReward,
  onSyncServerProgress,
}: {
  course: CourseSpec | undefined;
  units: UnitSpec[];
  progress: UserProgressSnapshot;
  currentUserId: number;
  questionPool: MathQuestion[];
  authToken: string | null;
  realtime: MiloRealtimeClient;
  wsStatus: WsConnectionStatus;
  initialMode?: ActiveGameMode;
  onSpendGems: (amount: number, reason: string) => Promise<void>;
  onPurchaseSkin: (itemId: string) => Promise<void>;
  onEquipSkin: (itemId: string) => Promise<void>;
  onLocalReward: (xp: number, gems: number) => void;
  onSyncServerProgress: (next: UserProgressSnapshot) => void;
}) {
  const [activeMode, setActiveMode] = useState<ActiveGameMode>(initialMode);
  const [overview, setOverview] = useState<ArcadeOverview | null>(null);
  const [tdLeaderboard, setTdLeaderboard] = useState<GameLeaderboardEntry[]>([]);
  const [deepDailyLeaderboard, setDeepDailyLeaderboard] = useState<GameLeaderboardEntry[]>([]);
  const [survivorsLeaderboard, setSurvivorsLeaderboard] = useState<GameLeaderboardEntry[]>([]);

  useEffect(() => {
    if (!authToken) return;
    fetchArcadeOverview(authToken)
      .then((ov) => setOverview(ov))
      .catch(() => {});
    fetchGameLeaderboard(authToken, 'tower_defense')
      .then((rows) => setTdLeaderboard(rows))
      .catch(() => {});
    fetchGameLeaderboard(authToken, 'deep_reef_daily')
      .then((rows) => setDeepDailyLeaderboard(rows))
      .catch(() => {});
    fetchGameLeaderboard(authToken, 'neon_survivors')
      .then((rows) => setSurvivorsLeaderboard(rows))
      .catch(() => {});
  }, [authToken]);

  const handleArcadeReward = async (payload: {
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
        return;
      } catch {
        // Fallback offline cleanly
      }
    }
    onLocalReward(payload.earnedXp, payload.earnedGems);
  };

  if (activeMode === 'neon_survivors') {
    return (
      <NeonSurvivorsGame
        questionPool={questionPool}
        userGems={progress.gems}
        leaderboard={survivorsLeaderboard}
        onSpendGems={onSpendGems}
        onCreditRewards={async (res) => {
          await handleArcadeReward({
            gameId: 'neon_survivors',
            ...res,
          });
        }}
        onExit={() => setActiveMode('hub')}
      />
    );
  }

  if (activeMode === 'deep_reef') {
    return (
      <DeepReefGame
        progress={progress}
        questionPool={questionPool}
        currentUserId={currentUserId}
        authToken={authToken}
        realtime={realtime}
        initialPufferRooms={overview?.pufferRooms ?? []}
        dailyLeaderboard={deepDailyLeaderboard}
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

  if (activeMode === 'milo_quest') {
    return (
      <MiloQuestRPG
        questionPool={questionPool}
        userGems={progress.gems}
        currentUserId={currentUserId}
        authToken={authToken}
        realtime={realtime}
        initialBoss={overview?.boss}
        initialDuelRooms={overview?.duelRooms}
        onSpendGems={onSpendGems}
        onCreditRewards={async (res) => {
          await handleArcadeReward({
            gameId: 'milo_quest',
            ...res,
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

  if (activeMode === 'tower_defense') {
    return (
      <MathTowerDefense
        questionPool={questionPool}
        userGems={progress.gems}
        leaderboard={tdLeaderboard}
        onSpendGems={onSpendGems}
        onCreditRewards={async (res) => {
          await handleArcadeReward({
            gameId: 'tower_defense',
            ...res,
          });
        }}
        onExit={() => setActiveMode('hub')}
      />
    );
  }

  if (activeMode === 'multiplayer') {
    return (
      <MathGrandPrix
        units={units}
        course={course}
        questionPool={questionPool}
        authToken={authToken}
        userGems={progress.gems}
        realtime={realtime}
        publicRooms={overview?.publicRooms || []}
        onSpendGems={onSpendGems}
        onCompleteMatch={async (match) => {
          await handleArcadeReward({
            gameId: 'grand_prix',
            score: match.score,
            revivesCompleted: 0,
            earnedXp: match.earnedXp,
            earnedGems: match.earnedGems,
          });
        }}
        onExit={() => setActiveMode('hub')}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="milo-card flex flex-wrap items-center justify-between gap-4 rounded-3xl border-[#38BDF8]/40 p-5 sm:p-6">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-wider text-cyan-400 uppercase">
            <Gamepad2 className="h-4 w-4" />
            MiloMath Arcade Studio • 6 Action &amp; Strategy Worlds
          </div>
          <h1 className="mt-1 text-xl font-extrabold sm:text-2xl">
            Play, Battle, Race &amp; Earn Gems
          </h1>
          <p className="mt-1 text-xs text-[var(--milo-text-secondary)]">
            Spend Gems inside games for shields, pets, hints, and nitro boosts—every crash or
            knockout unlocks a 5-question math revive!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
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

      {/* Flagship Games Responsive Grid */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {/* 1. Neon Swarm: Math Survivors */}
        <div className="milo-card flex flex-col justify-between gap-4 rounded-3xl border-sky-400/50 bg-gradient-to-br from-sky-950/65 to-transparent p-5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/20 px-3 py-1 text-[11px] font-extrabold text-sky-300">
              <Zap className="h-3.5 w-3.5" /> 60FPS ARENA SURVIVOR • DASH • UPGRADES
            </div>
            <h2 className="text-xl font-extrabold">Neon Swarm Survivors</h2>
            <p className="text-xs leading-relaxed text-[var(--milo-text-secondary)]">
              Glide, dash, and outmaneuver escalating neon swarms &amp; wave bosses! Auto-fire Pulse
              Blasters, Orbiting Blades &amp; Chain Lightning, collect XP crystals to level up, and
              solve Math Overdrive questions for 2× upgrades!
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveMode('neon_survivors')}
            className="milo-tactile-btn w-full rounded-2xl border-b-4 border-[#1D4ED8] bg-[#2563EB] px-4 py-3 text-xs font-extrabold text-white"
          >
            Launch Neon Swarm
          </button>
        </div>

        {/* 2. Deep Reef: Daily Dive & Puffer Party */}
        <div className="milo-card flex flex-col justify-between gap-4 rounded-3xl border-cyan-400/50 bg-gradient-to-br from-cyan-950/60 to-transparent p-5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/20 px-3 py-1 text-[11px] font-extrabold text-cyan-300">
              <Waves className="h-3.5 w-3.5" /> DAILY DIVE • PUFFER PARTY • FISH SKINS
            </div>
            <h2 className="text-xl font-extrabold">Deep Reef Trivia</h2>
            <p className="text-xs leading-relaxed text-[var(--milo-text-secondary)]">
              Name common, uncommon, and rare answers faster than the pressure meter, pass the
              glowing pufferfish in Puffer Party ({overview?.pufferRooms?.length ?? 0} rooms), clear
              Math Defuse turbo rounds, and unlock Reef Fish Skins!
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveMode('deep_reef')}
            className="milo-tactile-btn w-full rounded-2xl border-b-4 border-[#0284C7] bg-[#0EA5E9] px-4 py-3 text-xs font-extrabold text-white"
          >
            Dive Into Deep Reef
          </button>
        </div>

        {/* 2. Milo Quest RPG (Prodigy-Style Online Spell Arena) */}
        <div className="milo-card flex flex-col justify-between gap-4 rounded-3xl border-purple-500/50 bg-gradient-to-br from-purple-950/60 to-transparent p-5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-purple-500/20 px-3 py-1 text-[11px] font-extrabold text-purple-300">
              <Swords className="h-3.5 w-3.5" /> PRODIGY-STYLE RPG • 24/7 BOSS • 1V1 DUELS
            </div>
            <h2 className="text-xl font-extrabold">Milo Quest: Spell Arena</h2>
            <p className="text-xs leading-relaxed text-[var(--milo-text-secondary)]">
              Cast Frost Bolts, Solar Flares, and Astral Beams across Adventure Quests, 24/7 Server
              World Boss Raids, or 1v1 Friend Duels! Summon Battle Pets and drink Elixirs using
              Gems.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveMode('milo_quest')}
            className="milo-tactile-btn w-full rounded-2xl border-b-4 border-[#7C3AED] bg-[#8B5CF6] px-4 py-3 text-xs font-extrabold text-white"
          >
            Enter Spell Arena
          </button>
        </div>

        {/* 3. Online Math Chess */}
        <div className="milo-card flex flex-col justify-between gap-4 rounded-3xl border-emerald-500/50 bg-gradient-to-br from-emerald-950/50 to-transparent p-5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-[11px] font-extrabold text-emerald-300">
              <Crown className="h-3.5 w-3.5" /> ONLINE TABLES ({overview?.chessRooms?.length ?? 0}{' '}
              OPEN) + MILO BOT
            </div>
            <h2 className="text-xl font-extrabold">Online Math Chess</h2>
            <p className="text-xs leading-relaxed text-[var(--milo-text-secondary)]">
              Challenge friends online or battle Milo Bot with crisp Staunton pieces! Every 3 turns
              unlocks a quick Equation Power Gate (+5 💎 &amp; +15s), plus spend Gems for Tactical
              Hints.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveMode('math_chess')}
            className="milo-tactile-btn w-full rounded-2xl border-b-4 border-[#059669] bg-[#10B981] px-4 py-3 text-xs font-extrabold text-white"
          >
            Play Math Chess
          </button>
        </div>

        {/* 4. Bastion Math Tower Defense */}
        <div className="milo-card flex flex-col justify-between gap-4 rounded-3xl border-amber-500/50 bg-gradient-to-br from-amber-950/45 to-transparent p-5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-3 py-1 text-[11px] font-extrabold text-amber-300">
              <Shield className="h-3.5 w-3.5" /> STRATEGY TD • 24/7 WAVE RECORDS
            </div>
            <h2 className="text-xl font-extrabold">Bastion Tower Defense</h2>
            <p className="text-xs leading-relaxed text-[var(--milo-text-secondary)]">
              Build &amp; upgrade Archer, Frost, Tesla, and Mortar towers along the alpine valley!
              Trigger Math Supply Drops for Gold, unleash Freeze Novas with Gems, and solve 5
              problems on breach.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveMode('tower_defense')}
            className="milo-tactile-btn w-full rounded-2xl border-b-4 border-[#B45309] bg-[#F59E0B] px-4 py-3 text-xs font-extrabold text-slate-950"
          >
            Defend the Bastion
          </button>
        </div>
      </div>

      {/* 5. Featured Wide Banner: Turbo Math Grand Prix */}
      <div className="milo-card flex flex-wrap items-center justify-between gap-4 rounded-3xl border-blue-500/50 bg-gradient-to-r from-blue-950/70 via-slate-900 to-cyan-950/50 p-5 sm:p-6">
        <div className="max-w-xl space-y-1.5">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/20 px-3 py-1 text-[11px] font-extrabold text-blue-300">
            <Flame className="h-3.5 w-3.5 text-orange-400" /> LIVE HIGHWAY MULTIPLAYER •{' '}
            {overview?.publicRooms.length ?? 0} TRACKS OPEN
          </div>
          <h2 className="text-xl font-extrabold">Turbo Math Grand Prix</h2>
          <p className="text-xs leading-relaxed text-[var(--milo-text-secondary)]">
            Race friends live across 4 neon lanes or challenge AI pace cars! Chain fast answers to
            ignite Hyper Nitro flames, or load a Nitro Booster Tank with Gems.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setActiveMode('multiplayer')}
          className="milo-tactile-btn rounded-2xl border-b-4 border-[#1D4ED8] bg-[#2563EB] px-6 py-3.5 text-xs font-extrabold text-white"
        >
          Launch Grand Prix
        </button>
      </div>
    </div>
  );
}
