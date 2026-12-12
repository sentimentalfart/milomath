import { useEffect, useState } from 'react';
import {
  CarFront,
  CircleDot,
  Crown,
  Gamepad2,
  Gem,
  Grid2x2,
  Layers,
  Rocket,
  Terminal,
  Waves,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { fetchArcadeOverview, fetchGameLeaderboard, submitArcadeScore } from '../engine/apiClient';
import type { MiloRealtimeClient, WsConnectionStatus } from '../engine/realtimeClient';
import type {
  ArcadeGameId,
  ArcadeOverview,
  GameLeaderboardEntry,
  MathQuestion,
  UserProgressSnapshot,
} from '../types/models';
import { DeepReefGame } from '../components/games/DeepReefGame';
import { MathChess } from '../components/games/MathChess';
import { OpenSourceGameHost } from '../components/games/OpenSourceGameHost';

type ActiveGameMode =
  | 'hub'
  | 'agar_io'
  | 'radius_raid'
  | 'underrun'
  | 'outrun_highway'
  | 'tower_bloxx'
  | 'math_2048'
  | 'deep_reef'
  | 'math_chess';

export function ArcadePage({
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
  const [leaderboards, setLeaderboards] = useState<Record<string, GameLeaderboardEntry[]>>({});

  useEffect(() => {
    if (!authToken) return;
    fetchArcadeOverview(authToken)
      .then((ov) => setOverview(ov))
      .catch(() => {});

    const ids: ArcadeGameId[] = [
      'agar_io',
      'radius_raid',
      'underrun',
      'outrun_highway',
      'tower_bloxx',
      'math_2048',
      'deep_reef_daily',
    ];
    for (const id of ids) {
      fetchGameLeaderboard(authToken, id)
        .then((rows) => {
          setLeaderboards((prev) => ({ ...prev, [id]: rows }));
        })
        .catch(() => {});
    }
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
  };

  if (activeMode === 'agar_io') {
    return (
      <OpenSourceGameHost
        gameId="agar_io"
        title="Agar.io Math Arena"
        subtitle="Classic Agar.io cell arena (owenashurst/agar.io-clone) modded with AI bots, Math Surges & Cell Reboot"
        iframeSrc="./games/agar-io/index.html"
        repoAttribution="MIT · owenashurst/agar.io-clone"
        repoUrl="https://github.com/owenashurst/agar.io-clone"
        controlsHint="Mouse / Touch drag to move • Space Split • W Eject Mass • T Light/Dark Grid"
        powerups={[
          { action: 'mass_surge', label: 'Mass Surge +50', badge: '1 Q' },
          { action: 'recombine', label: 'Instant Recombine', badge: '1 Q' },
        ]}
        instantGemLabel="Mega Mass +65"
        instantGemCost={10}
        questionPool={questionPool}
        userGems={progress.gems}
        leaderboard={leaderboards['agar_io'] ?? []}
        onSpendGems={onSpendGems}
        onCreditRewards={(res) => handleArcadeReward({ gameId: 'agar_io', ...res })}
        onExit={() => setActiveMode('hub')}
      />
    );
  }

  if (activeMode === 'radius_raid') {
    return (
      <OpenSourceGameHost
        gameId="radius_raid"
        title="Radius Raid"
        subtitle="Classic JS13K space shooter modded with Math Overdrive & 3-Question Shield Reboot"
        iframeSrc="./games/radius-raid/index.html"
        repoAttribution="MIT · jackrugile/radius-raid-js13k"
        repoUrl="https://github.com/jackrugile/radius-raid-js13k"
        controlsHint="WASD / Arrows to fly • Mouse to aim & fire • P Pause • F Autofire"
        powerups={[{ action: 'powerup', label: 'Math Overdrive Weapon', badge: '1 Q' }]}
        instantGemLabel="Instant Weapon"
        instantGemCost={10}
        questionPool={questionPool}
        userGems={progress.gems}
        leaderboard={leaderboards['radius_raid'] ?? []}
        onSpendGems={onSpendGems}
        onCreditRewards={(res) => handleArcadeReward({ gameId: 'radius_raid', ...res })}
        onExit={() => setActiveMode('hub')}
      />
    );
  }

  if (activeMode === 'underrun') {
    return (
      <OpenSourceGameHost
        gameId="underrun"
        title="Underrun WebGL"
        subtitle="Real-time WebGL twin-stick cyberpunk dungeon crawler modded with Math Overcharge"
        iframeSrc="./games/underrun/index.html"
        repoAttribution="MIT · phoboslab/underrun"
        repoUrl="https://github.com/phoboslab/underrun"
        controlsHint="Click terminal to boot • WASD / Arrows move • Mouse aim & click to shoot"
        powerups={[{ action: 'overcharge', label: 'Overcharge Heal + EMP', badge: '1 Q' }]}
        instantGemLabel="Instant EMP Heal"
        instantGemCost={10}
        questionPool={questionPool}
        userGems={progress.gems}
        leaderboard={leaderboards['underrun'] ?? []}
        onSpendGems={onSpendGems}
        onCreditRewards={(res) => handleArcadeReward({ gameId: 'underrun', ...res })}
        onExit={() => setActiveMode('hub')}
      />
    );
  }

  if (activeMode === 'outrun_highway') {
    return (
      <OpenSourceGameHost
        gameId="outrun_highway"
        title="OutRun Math Highway"
        subtitle="Classic pseudo-3D OutRun racer modded with Math Nitro Boost & Pit-Stop Revive"
        iframeSrc="./games/outrun/index.html"
        repoAttribution="MIT · jakesgordon/javascript-racer"
        repoUrl="https://github.com/jakesgordon/javascript-racer"
        controlsHint="Arrows / WASD to steer & accelerate • N for Math Nitro • Touch buttons on mobile"
        powerups={[{ action: 'nitro', label: 'Math Nitro (7s Turbo)', badge: '1 Q' }]}
        instantGemLabel="Gem Nitro"
        instantGemCost={10}
        questionPool={questionPool}
        userGems={progress.gems}
        leaderboard={leaderboards['outrun_highway'] ?? []}
        onSpendGems={onSpendGems}
        onCreditRewards={(res) => handleArcadeReward({ gameId: 'outrun_highway', ...res })}
        onExit={() => setActiveMode('hub')}
      />
    );
  }

  if (activeMode === 'tower_bloxx') {
    return (
      <OpenSourceGameHost
        gameId="tower_bloxx"
        title="Sky Tower Bloxx"
        subtitle="Precision physics crane stacking game modded with Math Crane Stabilizer & Save"
        iframeSrc="./games/tower-bloxx/index.html"
        repoAttribution="MIT · iamkun/tower_game"
        repoUrl="https://github.com/iamkun/tower_game"
        controlsHint="Click / Tap / Spacebar / Down Arrow to drop floors neatly on the stack"
        powerups={[{ action: 'stabilize', label: 'Stabilize Crane +250', badge: '1 Q' }]}
        instantGemLabel="Calm Crane"
        instantGemCost={10}
        questionPool={questionPool}
        userGems={progress.gems}
        leaderboard={leaderboards['tower_bloxx'] ?? []}
        onSpendGems={onSpendGems}
        onCreditRewards={(res) => handleArcadeReward({ gameId: 'tower_bloxx', ...res })}
        onExit={() => setActiveMode('hub')}
      />
    );
  }

  if (activeMode === 'math_2048') {
    return (
      <OpenSourceGameHost
        gameId="math_2048"
        title="2048 Math Power"
        subtitle="Original 2048 puzzle modded with Math Undo, 2 & 4 Tile Zapper & Board Rescue"
        iframeSrc="./games/2048/index.html"
        repoAttribution="MIT · gabrielecirulli/2048"
        repoUrl="https://github.com/gabrielecirulli/2048"
        controlsHint="Arrow Keys / WASD / Swipe to merge matching powers of 2"
        powerups={[
          { action: 'undo', label: 'Math Undo Move', badge: '1 Q' },
          { action: 'zap', label: 'Zap 2s & 4s', badge: '2 Q' },
        ]}
        instantGemLabel="Gem Tile Zap"
        instantGemCost={10}
        questionPool={questionPool}
        userGems={progress.gems}
        leaderboard={leaderboards['math_2048'] ?? []}
        onSpendGems={onSpendGems}
        onCreditRewards={(res) => handleArcadeReward({ gameId: 'math_2048', ...res })}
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
        dailyLeaderboard={leaderboards['deep_reef_daily'] ?? []}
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

  return (
    <div className="space-y-6">
      <div className="milo-card flex flex-wrap items-center justify-between gap-4 rounded-3xl border-[#38BDF8]/40 p-5 sm:p-6">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-wider text-cyan-400 uppercase">
            <Gamepad2 className="h-4 w-4" />
            MiloMath Arcade • Open-Source Classics + Math Mods
          </div>
          <h1 className="mt-1 text-xl font-extrabold sm:text-2xl">
            Real GitHub MIT Games Modded With Math Power-Ups
          </h1>
          <p className="mt-1 text-xs text-[var(--milo-text-secondary)]">
            Every open-source arcade game runs offline &amp; online, tracks high scores, awards XP
            &amp; Gems, and lets you solve math to unlock power-ups and revives!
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

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {/* 1. Agar.io Math Arena */}
        <div className="milo-card flex flex-col justify-between gap-4 rounded-3xl border-cyan-400/60 bg-gradient-to-br from-cyan-950/70 via-sky-950/50 to-transparent p-5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/20 px-3 py-1 text-[11px] font-extrabold text-cyan-300">
              <CircleDot className="h-3.5 w-3.5" /> OPEN-SOURCE MIT • AGAR.IO ARENA
            </div>
            <h2 className="text-xl font-extrabold">Agar.io Math Arena</h2>
            <p className="text-xs leading-relaxed text-[var(--milo-text-secondary)]">
              Grow your cell by eating glowing pellets &amp; smaller rival bots, split-attack with
              Space, feed spiky green viruses, and solve math for Mass Surges or 3-Question Cell
              Reboots!
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveMode('agar_io')}
            className="milo-tactile-btn w-full rounded-2xl border-b-4 border-[#0284C7] bg-[#0EA5E9] px-4 py-3 text-xs font-extrabold text-white"
          >
            Play Agar.io Arena
          </button>
        </div>

        {/* 2. Radius Raid */}
        <div className="milo-card flex flex-col justify-between gap-4 rounded-3xl border-sky-400/50 bg-gradient-to-br from-sky-950/65 to-transparent p-5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/20 px-3 py-1 text-[11px] font-extrabold text-sky-300">
              <Rocket className="h-3.5 w-3.5" /> OPEN-SOURCE MIT • SPACE SHOOTER
            </div>
            <h2 className="text-xl font-extrabold">Radius Raid</h2>
            <p className="text-xs leading-relaxed text-[var(--milo-text-secondary)]">
              Jack Rugile&apos;s acclaimed JS13K space shooter: 13 enemy types, retro jsfxr audio,
              multidirectional aim, modded with Math Overdrive power-ups &amp; 3-Question Shield
              Reboots!
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveMode('radius_raid')}
            className="milo-tactile-btn w-full rounded-2xl border-b-4 border-[#1D4ED8] bg-[#2563EB] px-4 py-3 text-xs font-extrabold text-white"
          >
            Launch Radius Raid
          </button>
        </div>

        {/* 2. Underrun WebGL */}
        <div className="milo-card flex flex-col justify-between gap-4 rounded-3xl border-amber-500/50 bg-gradient-to-br from-amber-950/50 to-transparent p-5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-3 py-1 text-[11px] font-extrabold text-amber-300">
              <Terminal className="h-3.5 w-3.5" /> OPEN-SOURCE MIT • WEBGL TWIN-STICK
            </div>
            <h2 className="text-xl font-extrabold">Underrun WebGL</h2>
            <p className="text-xs leading-relaxed text-[var(--milo-text-secondary)]">
              PhobosLab&apos;s cult-classic real-time WebGL lighting dungeon shooter! Reboot offline
              CPU terminals while fighting spider swarms, with Math Overcharge &amp; Terminal Reboot
              revives.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveMode('underrun')}
            className="milo-tactile-btn w-full rounded-2xl border-b-4 border-[#B45309] bg-[#F59E0B] px-4 py-3 text-xs font-extrabold text-slate-950"
          >
            Enter Underrun
          </button>
        </div>

        {/* 3. OutRun Math Highway */}
        <div className="milo-card flex flex-col justify-between gap-4 rounded-3xl border-blue-500/50 bg-gradient-to-br from-blue-950/60 to-transparent p-5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/20 px-3 py-1 text-[11px] font-extrabold text-blue-300">
              <CarFront className="h-3.5 w-3.5" /> OPEN-SOURCE MIT • PSEUDO-3D RACER
            </div>
            <h2 className="text-xl font-extrabold">OutRun Math Highway</h2>
            <p className="text-xs leading-relaxed text-[var(--milo-text-secondary)]">
              Jake Gordon&apos;s classic OutRun scaling-road racer with hills, curves &amp; 200 AI
              cars—modded with 7-second Math Nitro bursts, shield collisions, and Pit-Stop Reboots!
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveMode('outrun_highway')}
            className="milo-tactile-btn w-full rounded-2xl border-b-4 border-[#0284C7] bg-[#0EA5E9] px-4 py-3 text-xs font-extrabold text-white"
          >
            Race OutRun Highway
          </button>
        </div>

        {/* 4. Sky Tower Bloxx */}
        <div className="milo-card flex flex-col justify-between gap-4 rounded-3xl border-rose-500/50 bg-gradient-to-br from-rose-950/50 to-transparent p-5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/20 px-3 py-1 text-[11px] font-extrabold text-rose-300">
              <Layers className="h-3.5 w-3.5" /> OPEN-SOURCE MIT • PHYSICS STACKER
            </div>
            <h2 className="text-xl font-extrabold">Sky Tower Bloxx</h2>
            <p className="text-xs leading-relaxed text-[var(--milo-text-secondary)]">
              Addictive arcade skyscraper stacker with pendulum physics, perfect-drop combos, Math
              Crane Stabilizer boosts, and 3-Question Crane Save revives!
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveMode('tower_bloxx')}
            className="milo-tactile-btn w-full rounded-2xl border-b-4 border-[#BE123C] bg-[#F43F5E] px-4 py-3 text-xs font-extrabold text-white"
          >
            Build Sky Tower
          </button>
        </div>

        {/* 5. 2048 Math Power */}
        <div className="milo-card flex flex-col justify-between gap-4 rounded-3xl border-purple-500/50 bg-gradient-to-br from-purple-950/55 to-transparent p-5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-purple-500/20 px-3 py-1 text-[11px] font-extrabold text-purple-300">
              <Grid2x2 className="h-3.5 w-3.5" /> OPEN-SOURCE MIT • 2048 NUMBER PUZZLE
            </div>
            <h2 className="text-xl font-extrabold">2048 Math Power</h2>
            <p className="text-xs leading-relaxed text-[var(--milo-text-secondary)]">
              Gabriele Cirulli&apos;s authentic 2048 modded with Math Undo Move, Small-Tile Zapper
              (clears 2s &amp; 4s), and a 3-Question Board Rescue when locked out!
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveMode('math_2048')}
            className="milo-tactile-btn w-full rounded-2xl border-b-4 border-[#7C3AED] bg-[#8B5CF6] px-4 py-3 text-xs font-extrabold text-white"
          >
            Play 2048 Math
          </button>
        </div>

        {/* 6. Deep Reef Trivia */}
        <div className="milo-card flex flex-col justify-between gap-4 rounded-3xl border-cyan-400/50 bg-gradient-to-br from-cyan-950/60 to-transparent p-5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/20 px-3 py-1 text-[11px] font-extrabold text-cyan-300">
              <Waves className="h-3.5 w-3.5" /> DAILY DIVE • PUFFER PARTY • FISH SKINS
            </div>
            <h2 className="text-xl font-extrabold">Deep Reef Trivia</h2>
            <p className="text-xs leading-relaxed text-[var(--milo-text-secondary)]">
              Name common, uncommon, and rare answers faster than the pressure meter, pass the
              glowing pufferfish in Puffer Party ({overview?.pufferRooms?.length ?? 0} rooms), and
              unlock Reef Fish Skins!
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
      </div>

      {/* Online Math Chess Banner */}
      <div className="milo-card flex flex-wrap items-center justify-between gap-4 rounded-3xl border-emerald-500/50 bg-gradient-to-r from-emerald-950/60 via-slate-900 to-teal-950/50 p-5 sm:p-6">
        <div className="max-w-xl space-y-1.5">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-[11px] font-extrabold text-emerald-300">
            <Crown className="h-3.5 w-3.5" /> CHESS.JS • ONLINE TABLES (
            {overview?.chessRooms?.length ?? 0} OPEN) + MILO BOT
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
          className="milo-tactile-btn rounded-2xl border-b-4 border-[#059669] bg-[#10B981] px-6 py-3.5 text-xs font-extrabold text-white"
        >
          Play Math Chess
        </button>
      </div>
    </div>
  );
}
