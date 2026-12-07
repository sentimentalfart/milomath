import { useEffect, useState } from 'react';
import { Coins, Gamepad2, Snowflake, Swords, Users, Wifi, WifiOff } from 'lucide-react';
import { fetchArcadeOverview, submitArcadeScore } from '../engine/apiClient';
import type { MiloRealtimeClient, WsConnectionStatus } from '../engine/realtimeClient';
import type {
  ArcadeOverview,
  CourseSpec,
  MathQuestion,
  UnitSpec,
  UserProgressSnapshot,
} from '../types/models';
import { MultiplayerRoom } from '../components/games/MultiplayerRoom';
import { SnowRider3D } from '../components/games/SnowRider3D';
import { WaygroundArena247 } from '../components/games/WaygroundArena247';

type ActiveGameMode = 'hub' | 'snow_rider' | 'multiplayer' | 'boss_247' | 'gold_247';

export function ArcadePage({
  course,
  units,
  progress,
  questionPool,
  authToken,
  realtime,
  wsStatus,
  initialMode = 'hub',
  onLocalReward,
  onSyncServerProgress,
}: {
  course: CourseSpec | undefined;
  units: UnitSpec[];
  progress: UserProgressSnapshot;
  questionPool: MathQuestion[];
  authToken: string | null;
  realtime: MiloRealtimeClient;
  wsStatus: WsConnectionStatus;
  initialMode?: ActiveGameMode;
  onLocalReward: (xp: number, gems: number) => void;
  onSyncServerProgress: (next: UserProgressSnapshot) => void;
}) {
  const [activeMode, setActiveMode] = useState<ActiveGameMode>(initialMode);
  const [overview, setOverview] = useState<ArcadeOverview | null>(null);

  useEffect(() => {
    if (!authToken) return;
    fetchArcadeOverview(authToken)
      .then((ov) => setOverview(ov))
      .catch(() => {});
  }, [authToken]);

  const handleArcadeReward = async (payload: {
    gameId: 'snow_rider_3d' | 'boss_raid' | 'gold_rush' | 'multiplayer_arena';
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
        // Fallback locally if temporarily offline
      }
    }
    onLocalReward(payload.earnedXp, payload.earnedGems);
  };

  if (activeMode === 'snow_rider') {
    return (
      <SnowRider3D
        questionPool={questionPool}
        equippedSledId={progress.equippedSledId}
        snowSlope={overview?.snowSlope}
        onReportLiveDistance={(dist) => {
          if (authToken) realtime.send({ type: 'snow:progress', distance: dist });
        }}
        onSubmitRun={async (run) => {
          await handleArcadeReward({
            gameId: 'snow_rider_3d',
            score: run.score,
            revivesCompleted: run.revivesCompleted,
            earnedXp: run.earnedXp,
            earnedGems: run.earnedGems,
          });
        }}
        onExit={() => {
          realtime.send({ type: 'snow:leave' });
          setActiveMode('hub');
        }}
      />
    );
  }

  if (activeMode === 'multiplayer') {
    return (
      <MultiplayerRoom
        units={units}
        course={course}
        questionPool={questionPool}
        authToken={authToken}
        realtime={realtime}
        publicRooms={overview?.publicRooms || []}
        onCompleteMatch={async (match) => {
          await handleArcadeReward({
            gameId: 'multiplayer_arena',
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

  if (activeMode === 'boss_247' || activeMode === 'gold_247') {
    return (
      <WaygroundArena247
        initialMode={activeMode === 'boss_247' ? 'boss' : 'goldrush'}
        questionPool={questionPool}
        authToken={authToken}
        realtime={realtime}
        initialBoss={overview?.boss}
        initialGoldRush={overview?.goldRush}
        onCreditRewards={handleArcadeReward}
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
            MiloMath Live Arcade &amp; 24/7 Worlds
          </div>
          <h1 className="mt-1 text-xl font-extrabold sm:text-2xl">
            Play 3D &amp; Online Math Modes
          </h1>
          <p className="mt-1 text-xs text-[var(--milo-text-secondary)]">
            School-appropriate practice games with live multiplayer rooms, persistent 24/7
            Wayground-style worlds, and 5-question math revives!
          </p>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-extrabold ${
            wsStatus === 'connected'
              ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
              : 'border-amber-500/40 bg-amber-500/15 text-amber-300'
          }`}
        >
          {wsStatus === 'connected' ? (
            <>
              <Wifi className="h-3.5 w-3.5" /> Server Live ({overview?.onlineCount ?? 1} online)
            </>
          ) : (
            <>
              <WifiOff className="h-3.5 w-3.5" /> {authToken ? 'Reconnecting...' : 'Solo Offline'}
            </>
          )}
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {/* 1. Snow Rider 3D */}
        <div className="milo-card flex flex-col justify-between gap-4 rounded-3xl border-sky-400/50 p-5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/20 px-3 py-1 text-[11px] font-extrabold text-sky-300">
              <Snowflake className="h-3.5 w-3.5" /> 3D WEBGL + 5-Q MATH REVIVE
            </div>
            <h2 className="text-lg font-extrabold">Snow Rider 3D</h2>
            <p className="text-xs leading-relaxed text-[var(--milo-text-secondary)]">
              Steer your unlocked sled down an endless alpine slope, launch off wooden ramps, and
              grab gifts. Crash? Solve 5 dynamic math questions to revive!
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveMode('snow_rider')}
            className="milo-tactile-btn w-full rounded-2xl border-b-4 border-[#0284C7] bg-[#0EA5E9] px-4 py-3 text-xs font-extrabold text-white"
          >
            Play Snow Rider 3D
          </button>
        </div>

        {/* 2. Online Multiplayer Practice */}
        <div className="milo-card flex flex-col justify-between gap-4 rounded-3xl border-blue-500/50 p-5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/20 px-3 py-1 text-[11px] font-extrabold text-blue-300">
              <Users className="h-3.5 w-3.5" /> LIVE ROOMS ({overview?.publicRooms.length ?? 0}{' '}
              OPEN)
            </div>
            <h2 className="text-lg font-extrabold">Online Multiplayer Practice</h2>
            <p className="text-xs leading-relaxed text-[var(--milo-text-secondary)]">
              Create or join a live 4-letter room code to race friends through synchronized math
              problems with real-time progress bars.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveMode('multiplayer')}
            className="milo-tactile-btn w-full rounded-2xl border-b-4 border-[#1D4ED8] bg-[#2563EB] px-4 py-3 text-xs font-extrabold text-white"
          >
            Open Multiplayer Rooms
          </button>
        </div>

        {/* 3. Wayground 24/7 Boss Raid */}
        <div className="milo-card flex flex-col justify-between gap-4 rounded-3xl border-rose-500/50 p-5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/20 px-3 py-1 text-[11px] font-extrabold text-rose-300">
              <Swords className="h-3.5 w-3.5" /> 24/7 SERVER BOSS • LVL {overview?.boss.level ?? 1}
            </div>
            <h2 className="text-lg font-extrabold">
              24/7 Math Boss Raid ({overview?.boss.name ?? 'Glacier Golem'})
            </h2>
            <p className="text-xs leading-relaxed text-[var(--milo-text-secondary)]">
              Persistent world boss running 24/7 on the server! Team up with anyone online to drain
              shared Boss HP—if shockwaves break your shield, solve 5 questions to revive.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveMode('boss_247')}
            className="milo-tactile-btn w-full rounded-2xl border-b-4 border-[#B91C1C] bg-[#EF4444] px-4 py-3 text-xs font-extrabold text-white"
          >
            Join 24/7 Boss Raid
          </button>
        </div>

        {/* 4. Wayground 24/7 Gold Rush Blitz */}
        <div className="milo-card flex flex-col justify-between gap-4 rounded-3xl border-amber-500/50 p-5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-3 py-1 text-[11px] font-extrabold text-amber-300">
              <Coins className="h-3.5 w-3.5" /> 24/7 ROLLING ROUNDS • #
              {overview?.goldRush.roundId ?? 1}
            </div>
            <h2 className="text-lg font-extrabold">24/7 Gold Rush Blitz</h2>
            <p className="text-xs leading-relaxed text-[var(--milo-text-secondary)]">
              Continuous 3-minute live rounds! Move across the arena grabbing Math Vaults while
              dodging Ice Whirlwinds (knockouts trigger the 5-question revive).
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveMode('gold_247')}
            className="milo-tactile-btn w-full rounded-2xl border-b-4 border-[#B45309] bg-[#F59E0B] px-4 py-3 text-xs font-extrabold text-slate-950"
          >
            Enter 24/7 Gold Rush
          </button>
        </div>
      </div>
    </div>
  );
}
