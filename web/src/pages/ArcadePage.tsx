import { useEffect, useState } from 'react';
import {
  Box,
  CarFront,
  CircleDot,
  Crown,
  Gamepad2,
  Gem,
  Ghost,
  Grid2x2,
  Layers,
  Rocket,
  Sparkles,
  Terminal,
  Trophy,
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
  | 'slither_io'
  | 'dino_run'
  | 'pacman'
  | 'tetris'
  | 'astray_3d'
  | 'radius_raid'
  | 'underrun'
  | 'outrun_highway'
  | 'tower_bloxx'
  | 'math_2048'
  | 'deep_reef'
  | 'math_chess';

type HubCategory = 'all' | 'io' | 'classics' | 'puzzle' | 'multiplayer';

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
  const [category, setCategory] = useState<HubCategory>('all');
  const [overview, setOverview] = useState<ArcadeOverview | null>(null);
  const [leaderboards, setLeaderboards] = useState<Record<string, GameLeaderboardEntry[]>>({});

  useEffect(() => {
    if (!authToken) return;
    fetchArcadeOverview(authToken)
      .then((ov) => setOverview(ov))
      .catch(() => {});

    const ids: ArcadeGameId[] = [
      'agar_io',
      'slither_io',
      'dino_run',
      'pacman',
      'tetris',
      'astray_3d',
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
        subtitle="Classic Agar.io cell arena (owenashurst/agar.io-clone) modded with AI bots, crowns, minimap, Math Surges & Cell Reboot"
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

  if (activeMode === 'slither_io') {
    return (
      <OpenSourceGameHost
        gameId="slither_io"
        title="Slither Math Arena"
        subtitle="High-speed glowing snake arena (bibhuticoder/snake.io) modded with Turbo Boost, Math Growth Surges & 3-Question Reboots"
        iframeSrc="./games/slither-io/index.html"
        repoAttribution="MIT · bibhuticoder/snake.io"
        repoUrl="https://github.com/bibhuticoder/snake.io"
        controlsHint="Mouse / Touch to steer • Hold Click or Space to Turbo Boost"
        powerups={[{ action: 'grow', label: 'Growth Surge +80', badge: '1 Q' }]}
        instantGemLabel="Turbo Grow +100"
        instantGemCost={10}
        questionPool={questionPool}
        userGems={progress.gems}
        leaderboard={leaderboards['slither_io'] ?? []}
        onSpendGems={onSpendGems}
        onCreditRewards={(res) => handleArcadeReward({ gameId: 'slither_io', ...res })}
        onExit={() => setActiveMode('hub')}
      />
    );
  }

  if (activeMode === 'dino_run') {
    return (
      <OpenSourceGameHost
        gameId="dino_run"
        title="Chrome T-Rex Dino Run"
        subtitle="Classic Chromium T-Rex Runner (wayou/t-rex-runner) modded with Invincibility Shields & 3-Question Dino Revives"
        iframeSrc="./games/dino-run/index.html"
        repoAttribution="BSD-3 · wayou/t-rex-runner"
        repoUrl="https://github.com/wayou/t-rex-runner"
        controlsHint="Space / Up Arrow to Jump • Down Arrow to Duck • Mobile buttons below"
        powerups={[{ action: 'shield', label: '8s Cactus Shield +150', badge: '1 Q' }]}
        instantGemLabel="10s Mega Shield"
        instantGemCost={10}
        questionPool={questionPool}
        userGems={progress.gems}
        leaderboard={leaderboards['dino_run'] ?? []}
        onSpendGems={onSpendGems}
        onCreditRewards={(res) => handleArcadeReward({ gameId: 'dino_run', ...res })}
        onExit={() => setActiveMode('hub')}
      />
    );
  }

  if (activeMode === 'pacman') {
    return (
      <OpenSourceGameHost
        gameId="pacman"
        title="Pac-Man Math Maze"
        subtitle="Authentic HTML5 Pac-Man (mumuy/pacman) modded with Math Power Pellets & 3-Question Extra Life Reboots"
        iframeSrc="./games/pacman/index.html"
        repoAttribution="MIT · mumuy/pacman"
        repoUrl="https://github.com/mumuy/pacman"
        controlsHint="Arrow Keys / WASD / D-Pad to move • Space / Enter to Start or Pause"
        powerups={[{ action: 'power_pellet', label: 'Scare Ghosts +200', badge: '1 Q' }]}
        instantGemLabel="Super Pellet"
        instantGemCost={10}
        questionPool={questionPool}
        userGems={progress.gems}
        leaderboard={leaderboards['pacman'] ?? []}
        onSpendGems={onSpendGems}
        onCreditRewards={(res) => handleArcadeReward({ gameId: 'pacman', ...res })}
        onExit={() => setActiveMode('hub')}
      />
    );
  }

  if (activeMode === 'tetris') {
    return (
      <OpenSourceGameHost
        gameId="tetris"
        title="Tetris Math Blitz"
        subtitle="Neon upgraded Tetris (jakesgordon/javascript-tetris) with Ghost Shadows, Hard Drop, Row Vaporizer & Board Rescue"
        iframeSrc="./games/tetris/index.html"
        repoAttribution="MIT · jakesgordon/javascript-tetris"
        repoUrl="https://github.com/jakesgordon/javascript-tetris"
        controlsHint="← → Move • ↑ Rotate • ↓ Drop • Space Hard Drop"
        powerups={[{ action: 'clear_rows', label: 'Vaporize 2 Rows +300', badge: '1 Q' }]}
        instantGemLabel="Gem Row Clear"
        instantGemCost={10}
        questionPool={questionPool}
        userGems={progress.gems}
        leaderboard={leaderboards['tetris'] ?? []}
        onSpendGems={onSpendGems}
        onCreditRewards={(res) => handleArcadeReward({ gameId: 'tetris', ...res })}
        onExit={() => setActiveMode('hub')}
      />
    );
  }

  if (activeMode === 'astray_3d') {
    return (
      <OpenSourceGameHost
        gameId="astray_3d"
        title="Astray 3D Marble Maze"
        subtitle="Three.js + Box2D 3D rolling ball labyrinth (wwwtyro/Astray) modded with Math Turbo & Maze Warp"
        iframeSrc="./games/astray/index.html"
        repoAttribution="Unlicense · wwwtyro/Astray"
        repoUrl="https://github.com/wwwtyro/Astray"
        controlsHint="Arrow Keys / WASD / Touch D-Pad to roll the chrome sphere through the 3D maze"
        powerups={[
          { action: 'turbo', label: '14s Turbo Roll +250', badge: '1 Q' },
          { action: 'skip_level', label: 'Warp Next Level +400', badge: '2 Q' },
        ]}
        instantGemLabel="Gem Turbo +250"
        instantGemCost={10}
        questionPool={questionPool}
        userGems={progress.gems}
        leaderboard={leaderboards['astray_3d'] ?? []}
        onSpendGems={onSpendGems}
        onCreditRewards={(res) => handleArcadeReward({ gameId: 'astray_3d', ...res })}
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

  const cards: {
    mode: ActiveGameMode;
    lbId: ArcadeGameId;
    cat: Exclude<HubCategory, 'all'>;
    tag: string;
    title: string;
    desc: string;
    btn: string;
    border: string;
    badgeCls: string;
    btnCls: string;
    icon: React.ReactNode;
  }[] = [
    {
      mode: 'agar_io',
      lbId: 'agar_io',
      cat: 'io',
      tag: 'MIT · AGAR.IO CLONE + CROWNS',
      title: 'Agar.io Math Arena',
      desc: 'Eat pellets & smaller AI cells, earn the #1 Crown, navigate the minimap, Split (Space), Eject (W), feed viruses, and solve math to Surge or Reboot!',
      btn: 'Play Agar.io Arena',
      border: 'border-cyan-400/60 bg-gradient-to-br from-cyan-950/70 via-sky-950/40 to-transparent',
      badgeCls: 'bg-cyan-500/20 text-cyan-300',
      btnCls: 'border-[#0284C7] bg-[#0EA5E9] text-white',
      icon: <CircleDot className="h-3.5 w-3.5" />,
    },
    {
      mode: 'slither_io',
      lbId: 'slither_io',
      cat: 'io',
      tag: 'MIT · SLITHER ARENA + TURBO',
      title: 'Slither Math Arena',
      desc: 'Cut off rival snakes so they burst into glowing loot! Hold Click or Space for Turbo Boost, and solve math for +80 Length or a 3-Question Reboot.',
      btn: 'Launch Slither Arena',
      border: 'border-emerald-400/55 bg-gradient-to-br from-emerald-950/65 to-transparent',
      badgeCls: 'bg-emerald-500/20 text-emerald-300',
      btnCls: 'border-[#059669] bg-[#10B981] text-white',
      icon: <Sparkles className="h-3.5 w-3.5" />,
    },
    {
      mode: 'dino_run',
      lbId: 'dino_run',
      cat: 'classics',
      tag: 'BSD · CHROME T-REX RUNNER',
      title: 'Chrome T-Rex Dino Run',
      desc: 'The iconic endless dino runner! Leap cacti, duck pterodactyls, unlock 8-second Invincibility Shields with math, and revive cleanly after crashes.',
      btn: 'Run T-Rex Dino',
      border: 'border-slate-400/55 bg-gradient-to-br from-slate-800/70 to-transparent',
      badgeCls: 'bg-slate-400/20 text-slate-200',
      btnCls: 'border-[#334155] bg-[#475569] text-white',
      icon: <Zap className="h-3.5 w-3.5" />,
    },
    {
      mode: 'pacman',
      lbId: 'pacman',
      cat: 'classics',
      tag: 'MIT · CLASSIC ARCADE MAZE',
      title: 'Pac-Man Math Maze',
      desc: 'Authentic Pac-Man mazes with smart ghost pathing, mobile D-Pad controls, Math Power Pellets that turn ghosts blue, and 3-Question Extra Lives!',
      btn: 'Play Pac-Man',
      border: 'border-yellow-400/60 bg-gradient-to-br from-yellow-950/55 to-transparent',
      badgeCls: 'bg-yellow-500/20 text-yellow-300',
      btnCls: 'border-[#CA8A04] bg-[#EAB308] text-slate-950',
      icon: <Ghost className="h-3.5 w-3.5" />,
    },
    {
      mode: 'tetris',
      lbId: 'tetris',
      cat: 'puzzle',
      tag: 'MIT · NEON TETRIS + GHOST DROP',
      title: 'Tetris Math Blitz',
      desc: 'Sleek neon Tetris with landing Ghost Shadows, Space Hard Drops, synthesized line-clear audio, Math Row Vaporizers, and Top-Out Board Rescue!',
      btn: 'Play Tetris Blitz',
      border: 'border-indigo-400/55 bg-gradient-to-br from-indigo-950/65 to-transparent',
      badgeCls: 'bg-indigo-500/20 text-indigo-300',
      btnCls: 'border-[#4338CA] bg-[#6366F1] text-white',
      icon: <Grid2x2 className="h-3.5 w-3.5" />,
    },
    {
      mode: 'astray_3d',
      lbId: 'astray_3d',
      cat: 'puzzle',
      tag: 'THREE.JS + BOX2D 3D LABYRINTH',
      title: 'Astray 3D Marble Maze',
      desc: 'Roll a real physics chrome sphere through growing 3D WebGL brick labyrinths! Unlock 14s Turbo Roll speed or Quantum Warp levels via math.',
      btn: 'Enter 3D Maze',
      border: 'border-orange-400/55 bg-gradient-to-br from-orange-950/55 to-transparent',
      badgeCls: 'bg-orange-500/20 text-orange-300',
      btnCls: 'border-[#C2410C] bg-[#EA580C] text-white',
      icon: <Box className="h-3.5 w-3.5" />,
    },
    {
      mode: 'outrun_highway',
      lbId: 'outrun_highway',
      cat: 'io',
      tag: 'MIT · PSEUDO-3D OUTRUN RACER',
      title: 'OutRun Math Highway',
      desc: 'Jake Gordon’s classic scaling-road racer with hills, curves & 200 AI cars—modded with 7s Math Nitro bursts, hit shields & Pit-Stop Reboots!',
      btn: 'Race OutRun Highway',
      border: 'border-blue-500/50 bg-gradient-to-br from-blue-950/60 to-transparent',
      badgeCls: 'bg-blue-500/20 text-blue-300',
      btnCls: 'border-[#1D4ED8] bg-[#2563EB] text-white',
      icon: <CarFront className="h-3.5 w-3.5" />,
    },
    {
      mode: 'radius_raid',
      lbId: 'radius_raid',
      cat: 'io',
      tag: 'MIT · JS13K SPACE SHOOTER',
      title: 'Radius Raid',
      desc: 'Jack Rugile’s acclaimed space shooter: 13 enemy types, retro audio, multidirectional aim, modded with Math Overdrive & 3-Question Shield Reboots!',
      btn: 'Launch Radius Raid',
      border: 'border-sky-400/50 bg-gradient-to-br from-sky-950/65 to-transparent',
      badgeCls: 'bg-sky-500/20 text-sky-300',
      btnCls: 'border-[#1D4ED8] bg-[#2563EB] text-white',
      icon: <Rocket className="h-3.5 w-3.5" />,
    },
    {
      mode: 'underrun',
      lbId: 'underrun',
      cat: 'classics',
      tag: 'MIT · WEBGL TWIN-STICK',
      title: 'Underrun WebGL',
      desc: 'PhobosLab’s cult-classic real-time lighting cyberpunk dungeon shooter! Reboot offline CPU terminals with Math Overcharge EMP + Heal.',
      btn: 'Enter Underrun',
      border: 'border-amber-500/50 bg-gradient-to-br from-amber-950/50 to-transparent',
      badgeCls: 'bg-amber-500/20 text-amber-300',
      btnCls: 'border-[#B45309] bg-[#F59E0B] text-slate-950',
      icon: <Terminal className="h-3.5 w-3.5" />,
    },
    {
      mode: 'tower_bloxx',
      lbId: 'tower_bloxx',
      cat: 'puzzle',
      tag: 'MIT · PHYSICS STACKER',
      title: 'Sky Tower Bloxx',
      desc: 'Addictive skyscraper stacker with pendulum physics, perfect-drop combos, Math Crane Stabilizer boosts, and 3-Question Crane Save revives!',
      btn: 'Build Sky Tower',
      border: 'border-rose-500/50 bg-gradient-to-br from-rose-950/50 to-transparent',
      badgeCls: 'bg-rose-500/20 text-rose-300',
      btnCls: 'border-[#BE123C] bg-[#F43F5E] text-white',
      icon: <Layers className="h-3.5 w-3.5" />,
    },
    {
      mode: 'math_2048',
      lbId: 'math_2048',
      cat: 'puzzle',
      tag: 'MIT · 2048 NUMBER PUZZLE',
      title: '2048 Math Power',
      desc: 'Gabriele Cirulli’s authentic 2048 modded with Math Undo Move, Small-Tile Zapper (clears 2s & 4s), and a 3-Question Board Rescue!',
      btn: 'Play 2048 Math',
      border: 'border-purple-500/50 bg-gradient-to-br from-purple-950/55 to-transparent',
      badgeCls: 'bg-purple-500/20 text-purple-300',
      btnCls: 'border-[#7C3AED] bg-[#8B5CF6] text-white',
      icon: <Grid2x2 className="h-3.5 w-3.5" />,
    },
    {
      mode: 'deep_reef',
      lbId: 'deep_reef_daily',
      cat: 'multiplayer',
      tag: 'DAILY DIVE • PUFFER PARTY',
      title: 'Deep Reef Trivia',
      desc: 'Find common, uncommon & abyssal answers faster than the pressure gauge, play Puffer Party with friends or bots, and unlock Reef Fish Skins!',
      btn: 'Dive Into Deep Reef',
      border: 'border-teal-400/50 bg-gradient-to-br from-teal-950/60 to-transparent',
      badgeCls: 'bg-teal-500/20 text-teal-300',
      btnCls: 'border-[#0F766E] bg-[#14B8A6] text-slate-950',
      icon: <Waves className="h-3.5 w-3.5" />,
    },
  ];

  const visibleCards = category === 'all' ? cards : cards.filter((c) => c.cat === category);

  return (
    <div className="space-y-6">
      <div className="milo-card flex flex-wrap items-center justify-between gap-4 rounded-3xl border-[#38BDF8]/40 p-5 sm:p-6">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-wider text-cyan-400 uppercase">
            <Gamepad2 className="h-4 w-4" />
            MiloMath Arcade Studio • 13 School-Safe Open-Source &amp; Multiplayer Games
          </div>
          <h1 className="mt-1 text-xl font-extrabold sm:text-2xl">
            Real GitHub MIT Classics Modded With Math Power-Ups
          </h1>
          <p className="mt-1 text-xs text-[var(--milo-text-secondary)]">
            Every game works smoothly on school WiFi &amp; offline, syncs high scores cleanly,
            rewards XP &amp; Gems, and powers revives &amp; boosts with math!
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

      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            ['all', 'All Games (13)'],
            ['io', 'IO & Action'],
            ['classics', 'Arcade Classics'],
            ['puzzle', 'Puzzle & 3D'],
            ['multiplayer', 'Multiplayer'],
          ] as [HubCategory, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setCategory(id)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold transition ${
              category === id
                ? 'bg-sky-500 text-slate-950 shadow-md'
                : 'border border-slate-700/80 bg-slate-900/70 text-slate-300 hover:bg-slate-800'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {visibleCards.map((c) => {
          const topScore = leaderboards[c.lbId]?.[0];
          return (
            <div
              key={c.mode}
              className={`milo-card flex flex-col justify-between gap-4 rounded-3xl p-5 ${c.border}`}
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-extrabold ${c.badgeCls}`}
                  >
                    {c.icon} {c.tag}
                  </div>
                  {topScore && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[10px] font-extrabold text-amber-300">
                      <Trophy className="h-3 w-3" /> {topScore.bestScore.toLocaleString()}
                    </span>
                  )}
                </div>
                <h2 className="text-xl font-extrabold">{c.title}</h2>
                <p className="text-xs leading-relaxed text-[var(--milo-text-secondary)]">
                  {c.desc}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveMode(c.mode)}
                className={`milo-tactile-btn w-full rounded-2xl border-b-4 px-4 py-3 text-xs font-extrabold ${c.btnCls}`}
              >
                {c.btn}
              </button>
            </div>
          );
        })}
      </div>

      {/* Online Math Chess Banner */}
      {(category === 'all' || category === 'multiplayer') && (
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
      )}
    </div>
  );
}
