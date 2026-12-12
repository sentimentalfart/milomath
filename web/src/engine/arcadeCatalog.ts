import type { OssPowerupAction } from '../components/games/OpenSourceGameHost';

export type ArcadeCategory =
  | 'all'
  | 'trending'
  | 'new_releases'
  | 'online_bots'
  | 'wayground'
  | 'featured'
  | 'io_action'
  | 'arcade_classics'
  | 'sports_racing'
  | 'physics_3d'
  | 'puzzles_math'
  | 'board_card'
  | 'multiplayer';

export type ArcadeSortMode = 'trending' | 'newest' | 'multiplayer_first' | 'alpha';

export interface ArcadeCatalogEntry {
  id: string;
  title: string;
  emoji: string;
  category: Exclude<
    ArcadeCategory,
    'all' | 'trending' | 'new_releases' | 'online_bots' | 'wayground' | 'featured' | 'multiplayer'
  >;
  featured?: boolean;
  hasBots?: boolean;
  multiplayerMode?: 'live_arena' | 'online_rival_lobby' | 'solo';
  isNew?: boolean;
  defaultTrendingRank?: number;
  tag: string;
  subtitle: string;
  iframeSrc: string;
  repoAttribution: string;
  repoUrl: string;
  controlsHint: string;
  powerups: OssPowerupAction[];
  instantGemLabel: string;
  instantGemCost: number;
  keywords: string[];
}

const FEATURED_STANDALONE_GAMES: ArcadeCatalogEntry[] = [
  {
    id: 'agar_io',
    title: 'Agar.io Math Arena',
    emoji: '🟢',
    category: 'io_action',
    featured: true,
    tag: 'MIT · AGAR.IO + CROWNS',
    subtitle:
      'Eat pellets & smaller AI cells, earn the #1 Crown, use the minimap, Split (Space), Eject (W), and solve math to Surge or Reboot!',
    iframeSrc: './games/agar-io/index.html',
    repoAttribution: 'MIT · owenashurst/agar.io-clone',
    repoUrl: 'https://github.com/owenashurst/agar.io-clone',
    controlsHint: 'Mouse / Touch drag to move • Space Split • W Eject Mass • T Light/Dark Grid',
    powerups: [
      { action: 'mass_surge', label: 'Mass Surge +50', badge: '1 Q' },
      { action: 'recombine', label: 'Instant Recombine', badge: '1 Q' },
    ],
    instantGemLabel: 'Mega Mass +65',
    instantGemCost: 10,
    keywords: ['agar', 'agario', 'cells', 'bots', 'split', 'arena', 'io'],
  },
  {
    id: 'slither_io',
    title: 'Slither Math Arena',
    emoji: '🐍',
    category: 'io_action',
    featured: true,
    tag: 'MIT · SLITHER + TURBO',
    subtitle:
      'Cut off rival snakes so they burst into glowing loot! Hold Click or Space for Turbo Boost, and solve math for +80 Length or Reboots.',
    iframeSrc: './games/slither-io/index.html',
    repoAttribution: 'MIT · bibhuticoder/snake.io',
    repoUrl: 'https://github.com/bibhuticoder/snake.io',
    controlsHint: 'Mouse / Touch to steer • Hold Click or Space to Turbo Boost',
    powerups: [{ action: 'grow', label: 'Growth Surge +80', badge: '1 Q' }],
    instantGemLabel: 'Turbo Grow +100',
    instantGemCost: 10,
    keywords: ['slither', 'snake', 'io', 'turbo', 'worms', 'arena'],
  },
  {
    id: 'dino_run',
    title: 'Chrome T-Rex Dino Run',
    emoji: '🦖',
    category: 'arcade_classics',
    featured: true,
    tag: 'BSD · CHROME DINO RUNNER',
    subtitle:
      'The iconic endless dino runner! Leap cacti, duck pterodactyls, unlock 8s Invincibility Shields with math, and revive cleanly after crashes.',
    iframeSrc: './games/dino-run/index.html',
    repoAttribution: 'BSD-3 · wayou/t-rex-runner',
    repoUrl: 'https://github.com/wayou/t-rex-runner',
    controlsHint: 'Space / Up Arrow to Jump • Down Arrow to Duck • Mobile buttons below',
    powerups: [{ action: 'shield', label: '8s Cactus Shield +150', badge: '1 Q' }],
    instantGemLabel: '10s Mega Shield',
    instantGemCost: 10,
    keywords: ['dino', 'chrome', 'trex', 'runner', 'offline', 'jump'],
  },
  {
    id: 'pacman',
    title: 'Pac-Man Math Maze',
    emoji: '🟡',
    category: 'arcade_classics',
    featured: true,
    tag: 'MIT · CLASSIC MAZE',
    subtitle:
      'Authentic HTML5 Pac-Man mazes with smart ghost pathing, mobile D-Pad, Math Power Pellets that scare ghosts, and 3-Question Extra Lives!',
    iframeSrc: './games/pacman/index.html',
    repoAttribution: 'MIT · mumuy/pacman',
    repoUrl: 'https://github.com/mumuy/pacman',
    controlsHint: 'Arrow Keys / WASD / D-Pad to move • Space / Enter to Start or Pause',
    powerups: [{ action: 'power_pellet', label: 'Scare Ghosts +200', badge: '1 Q' }],
    instantGemLabel: 'Super Pellet',
    instantGemCost: 10,
    keywords: ['pacman', 'ghosts', 'maze', 'arcade', 'retro'],
  },
  {
    id: 'tetris',
    title: 'Tetris Math Blitz',
    emoji: '🟪',
    category: 'puzzles_math',
    featured: true,
    tag: 'MIT · NEON TETRIS',
    subtitle:
      'Sleek neon Tetris with landing Ghost Shadows, Space Hard Drops, synthesized line-clear audio, Math Row Vaporizers, and Board Rescue!',
    iframeSrc: './games/tetris/index.html',
    repoAttribution: 'MIT · jakesgordon/javascript-tetris',
    repoUrl: 'https://github.com/jakesgordon/javascript-tetris',
    controlsHint: '← → Move • ↑ Rotate • ↓ Drop • Space Hard Drop',
    powerups: [{ action: 'clear_rows', label: 'Vaporize 2 Rows +300', badge: '1 Q' }],
    instantGemLabel: 'Gem Row Clear',
    instantGemCost: 10,
    keywords: ['tetris', 'blocks', 'puzzle', 'drop', 'neon'],
  },
  {
    id: 'astray_3d',
    title: 'Astray 3D Marble Maze',
    emoji: '🔮',
    category: 'physics_3d',
    featured: true,
    tag: 'THREE.JS + BOX2D 3D',
    subtitle:
      'Roll a real physics chrome sphere through growing 3D WebGL brick labyrinths! Unlock 14s Turbo Roll speed or Warp levels via math.',
    iframeSrc: './games/astray/index.html',
    repoAttribution: 'Unlicense · wwwtyro/Astray',
    repoUrl: 'https://github.com/wwwtyro/Astray',
    controlsHint: 'Arrow Keys / WASD / Touch D-Pad to roll the chrome sphere through the 3D maze',
    powerups: [
      { action: 'turbo', label: '14s Turbo Roll +250', badge: '1 Q' },
      { action: 'skip_level', label: 'Warp Next Level +400', badge: '2 Q' },
    ],
    instantGemLabel: 'Gem Turbo +250',
    instantGemCost: 10,
    keywords: ['3d', 'marble', 'maze', 'webgl', 'threejs', 'physics'],
  },
  {
    id: 'outrun_highway',
    title: 'OutRun Math Highway',
    emoji: '🏎️',
    category: 'sports_racing',
    featured: true,
    tag: 'MIT · OUTRUN RACER',
    subtitle:
      'Jake Gordon’s classic scaling-road racer with hills, curves & AI cars—modded with 7s Math Nitro bursts, hit shields & Pit-Stop Reboots!',
    iframeSrc: './games/outrun/index.html',
    repoAttribution: 'MIT · jakesgordon/javascript-racer',
    repoUrl: 'https://github.com/jakesgordon/javascript-racer',
    controlsHint:
      'Arrows / WASD to steer & accelerate • N for Math Nitro • Touch buttons on mobile',
    powerups: [{ action: 'nitro', label: 'Math Nitro (7s Turbo)', badge: '1 Q' }],
    instantGemLabel: 'Gem Nitro',
    instantGemCost: 10,
    keywords: ['racing', 'car', 'outrun', 'highway', 'speed'],
  },
  {
    id: 'radius_raid',
    title: 'Radius Raid',
    emoji: '🚀',
    category: 'io_action',
    featured: true,
    tag: 'MIT · JS13K SPACE SHOOTER',
    subtitle:
      'Jack Rugile’s acclaimed space shooter: 13 enemy types, retro audio, multidirectional aim, modded with Math Overdrive & Shield Reboots!',
    iframeSrc: './games/radius-raid/index.html',
    repoAttribution: 'MIT · jackrugile/radius-raid-js13k',
    repoUrl: 'https://github.com/jackrugile/radius-raid-js13k',
    controlsHint: 'WASD / Arrows to fly • Mouse to aim & fire • P Pause • F Autofire',
    powerups: [{ action: 'powerup', label: 'Math Overdrive Weapon', badge: '1 Q' }],
    instantGemLabel: 'Instant Weapon',
    instantGemCost: 10,
    keywords: ['space', 'shooter', 'js13k', 'arcade', 'laser'],
  },
  {
    id: 'underrun',
    title: 'Underrun WebGL',
    emoji: '💻',
    category: 'io_action',
    tag: 'MIT · WEBGL DUNGEON',
    subtitle:
      'PhobosLab’s cult-classic real-time lighting cyberpunk dungeon crawler! Reboot offline CPU terminals with Math Overcharge EMP + Heal.',
    iframeSrc: './games/underrun/index.html',
    repoAttribution: 'MIT · phoboslab/underrun',
    repoUrl: 'https://github.com/phoboslab/underrun',
    controlsHint: 'Click terminal to boot • WASD / Arrows move • Mouse aim & click to fire',
    powerups: [{ action: 'overcharge', label: 'Overcharge Heal + EMP', badge: '1 Q' }],
    instantGemLabel: 'Instant EMP Heal',
    instantGemCost: 10,
    keywords: ['webgl', 'dungeon', 'cyberpunk', 'twin stick'],
  },
  {
    id: 'tower_bloxx',
    title: 'Sky Tower Bloxx',
    emoji: '🏙️',
    category: 'physics_3d',
    tag: 'MIT · PHYSICS STACKER',
    subtitle:
      'Addictive skyscraper stacker with pendulum physics, perfect-drop combos, Math Crane Stabilizer boosts, and Crane Save revives!',
    iframeSrc: './games/tower-bloxx/index.html',
    repoAttribution: 'MIT · iamkun/tower_game',
    repoUrl: 'https://github.com/iamkun/tower_game',
    controlsHint: 'Click / Tap / Spacebar / Down Arrow to drop floors neatly on the stack',
    powerups: [{ action: 'stabilize', label: 'Stabilize Crane +250', badge: '1 Q' }],
    instantGemLabel: 'Calm Crane',
    instantGemCost: 10,
    keywords: ['tower', 'stacker', 'building', 'physics', 'timing'],
  },
  {
    id: 'math_2048',
    title: '2048 Math Power',
    emoji: '🔢',
    category: 'puzzles_math',
    featured: true,
    tag: 'MIT · 2048 MERGE',
    subtitle:
      'Gabriele Cirulli’s authentic 2048 modded with Math Undo Move, Small-Tile Zapper (clears 2s & 4s), and a 3-Question Board Rescue!',
    iframeSrc: './games/2048/index.html',
    repoAttribution: 'MIT · gabrielecirulli/2048',
    repoUrl: 'https://github.com/gabrielecirulli/2048',
    controlsHint: 'Arrow Keys / WASD / Swipe to merge matching powers of 2',
    powerups: [
      { action: 'undo', label: 'Math Undo Move', badge: '1 Q' },
      { action: 'zap', label: 'Zap 2s & 4s', badge: '2 Q' },
    ],
    instantGemLabel: 'Gem Tile Zap',
    instantGemCost: 10,
    keywords: ['2048', 'powers of 2', 'merge', 'numbers', 'math puzzle'],
  },
];

const LJS_REPO = 'https://github.com/KilledByAPixel/LittleJSArcade';
const LJS_ATTR = 'MIT · KilledByAPixel/LittleJSArcade';

type LjsTuple = [
  fileSlug: string,
  title: string,
  emoji: string,
  cat: ArcadeCatalogEntry['category'],
  desc: string,
  controls: string,
  keywords: string[],
];

const LITTLEJS_ARCADE_SPECS: LjsTuple[] = [
  [
    'astroblast',
    'Astroblast',
    '🌑',
    'io_action',
    'Thrust and blast space rocks in classic vector-arcade action.',
    'Arrows / WASD thrust & turn • Space / Z shoot',
    ['asteroids', 'space', 'rocks'],
  ],
  [
    'blastman',
    'Blastman',
    '💣',
    'io_action',
    'Drop timed bombs to clear mazes and outsmart baddies.',
    'Arrows / WASD move • Space / Z place bomb',
    ['bomberman', 'maze', 'bombs'],
  ],
  [
    'bobblePop',
    'Bobble Pop',
    '🎈',
    'puzzles_math',
    'Aim and fire colored bubbles to pop matching clusters.',
    'Mouse / Left-Right aim • Click / Space fire',
    ['bubble shooter', 'puzzle bobble', 'match'],
  ],
  [
    'boomer',
    'Boomer',
    '🎩',
    'arcade_classics',
    'Catch every falling sparkler bomb before they detonate.',
    'Mouse / Arrows slide buckets fast',
    ['kaboom', 'catcher', 'reflex'],
  ],
  [
    'brickout',
    'Brickout',
    '🧱',
    'arcade_classics',
    'Bounce the energy ball across neon brick formations.',
    'Mouse / Arrows paddle • Click / Space launch',
    ['breakout', 'arkanoid', 'paddle'],
  ],
  [
    'captureGo',
    'Capture Go',
    '⭕',
    'board_card',
    'Atari Go: surround opposing stones—first capture wins!',
    'Click intersection to place stone',
    ['atari go', 'board', 'strategy'],
  ],
  [
    'centibug',
    'Centibug',
    '🐛',
    'arcade_classics',
    'Zap the winding centipede through a mushroom garden.',
    'Arrows / Mouse move • Space / Click fire',
    ['centipede', 'arcade', 'bugs'],
  ],
  [
    'checkers',
    'Checkers',
    '🔴',
    'board_card',
    'Jump and crown pieces to defeat your rival across the board.',
    'Click piece then highlighted destination square',
    ['draughts', 'board', 'strategy'],
  ],
  [
    'complements',
    'Complements',
    '🌈',
    'puzzles_math',
    'Match color wheels by aiming gems at complementary colors.',
    'Mouse / Arrows aim • Click shoot gem',
    ['color wheel', 'match', 'puzzle'],
  ],
  [
    'connect4',
    'Drop Four',
    '🟡',
    'board_card',
    'Drop colored discs into columns to connect four in a row.',
    'Click column (1-7) to drop disc',
    ['connect four', 'strategy', 'board'],
  ],
  [
    'dominoes',
    'Dominoes',
    '🁣',
    'board_card',
    'Match pip counts end to end to play your tiles first.',
    'Click domino tile then matching board end',
    ['domino', 'pip math', 'board'],
  ],
  [
    'drPill',
    'Dr. Pill',
    '💊',
    'puzzles_math',
    'Rotate two-color capsules to clear matching chains of 4.',
    'Arrows move • Up / Z rotate • Down fast drop',
    ['dr mario', 'match 4', 'falling puzzle'],
  ],
  [
    'emojiSurvivors',
    'Emoji Survivors',
    '🧛',
    'io_action',
    'Collect gems, level up auto-weapons & outlast emoji waves.',
    'WASD / Arrows / Mouse move • Auto-attack',
    ['survivors', 'horde', 'roguelite'],
  ],
  [
    'floppyBird',
    'Floppy Bird',
    '🐦',
    'arcade_classics',
    'Tap rhythmically to soar cleanly between narrow pipes.',
    'Space / Click / Tap flap wings',
    ['flappy', 'tap', 'endless'],
  ],
  [
    'freeThrow',
    'Free Throw',
    '🏀',
    'sports_racing',
    'Line up arc & power to sink hoop streaks before time runs out.',
    'Mouse / Drag or Spacebar hold & release shot',
    ['basketball', 'hoops', 'sports'],
  ],
  [
    'freecell',
    'FreeCell Solitaire',
    '🃏',
    'board_card',
    'Use 4 free cells wisely to sort all 52 cards to foundations.',
    'Drag or click cards to move stacks',
    ['solitaire', 'cards', 'strategy'],
  ],
  [
    'froggit',
    'Froggit',
    '🐸',
    'arcade_classics',
    'Time traffic gaps and ride river logs safely across.',
    'Arrow Keys / WASD / Swipe hop grid',
    ['frogger', 'crossy', 'arcade'],
  ],
  [
    'gemFighter',
    'Gem Fighter',
    '💢',
    'puzzles_math',
    'Drop twin gems & trigger crash gems for massive chain combos.',
    'Arrows move • Up rotate • Down fast drop',
    ['puzzle fighter', 'match', 'combos'],
  ],
  [
    'geometryJump',
    'Geometry Jump',
    '🔺',
    'arcade_classics',
    'Sprint and leap hazards synced to a high-tempo arcade beat.',
    'Space / Click / Up Arrow hold or tap jump',
    ['geometry dash', 'runner', 'rhythm'],
  ],
  [
    'go',
    'Go (9x9)',
    '⚪',
    'board_card',
    'Classic Go strategy on a fast 9x9 territory board.',
    'Click grid intersection to place stone',
    ['go', 'baduk', 'weiqi', 'strategy'],
  ],
  [
    'homerDerby',
    'Home Run Derby',
    '⚾',
    'sports_racing',
    'Time your swing cleanly to smash pitches out of the park.',
    'Space / Click swing bat when pitch arrives',
    ['baseball', 'sports', 'timing'],
  ],
  [
    'jetdash',
    'Jetdash',
    '🪂',
    'arcade_classics',
    'Thrust through obstacle courses grabbing coins and shields.',
    'Hold Space / Click thrust upward',
    ['jetpack', 'runner', 'flyer'],
  ],
  [
    'jouster',
    'Jouster',
    '🦅',
    'arcade_classics',
    'Flap higher than rival flyers to win aerial joust clashes.',
    'Arrows steer • Space / Up flap wings',
    ['joust', 'balloon fight', 'retro'],
  ],
  [
    'jumpman',
    'Jumpman',
    '🍄',
    'arcade_classics',
    'Run, leap over hazards, smash blocks & collect coins!',
    'Arrows / WASD move • Space / Up jump',
    ['platformer', 'mario', 'retro'],
  ],
  [
    'klondike',
    'Klondike Solitaire',
    '🏔️',
    'board_card',
    'Build alternating tableau runs and sort suits Ace to King.',
    'Click or drag cards between piles',
    ['solitaire', 'cards', 'classic'],
  ],
  [
    'matchThree',
    'Match Three',
    '💠',
    'puzzles_math',
    'Swap glowing gems to build 3+ lines and cascade multipliers.',
    'Click or drag adjacent gems to swap',
    ['bejeweled', 'match 3', 'gems'],
  ],
  [
    'microRacer',
    'Micro Racer',
    '🏎️',
    'sports_racing',
    'Whip tiny racers around tight hairpin turns to win laps.',
    'Arrows / WASD accelerate & steer',
    ['micro machines', 'racing', 'top down'],
  ],
  [
    'minesweeper',
    'Minesweeper',
    '🚩',
    'puzzles_math',
    'Use number clues to deduce every safe square and flag mines.',
    'Left click reveal • Right click flag',
    ['mines', 'logic', 'deduction'],
  ],
  [
    'miniGolf',
    'Mini Golf',
    '⛳',
    'sports_racing',
    'Aim Bank shots & Box2D physics putts across clever greens.',
    'Click & drag back from ball to putt',
    ['golf', 'physics', 'putt'],
  ],
  [
    'missileDefense',
    'Missile Defense',
    '🏙️',
    'arcade_classics',
    'Click targets to intercept incoming meteors and save cities.',
    'Mouse aim • Click launch interceptors',
    ['missile command', 'arcade', 'defense'],
  ],
  [
    'moonLander',
    'Moon Lander',
    '🌙',
    'physics_3d',
    'Balance fuel & gravity to land softly on rocky lunar pads.',
    'Up / W thrust • Left / Right rotate',
    ['lunar lander', 'gravity', 'physics'],
  ],
  [
    'moonbuggy',
    'Moonbuggy',
    '🌔',
    'arcade_classics',
    'Jump lunar craters & clear rolling obstacles on a moon rover.',
    'Space / Up jump • Z / Click clear rocks',
    ['moon patrol', 'rover', 'arcade'],
  ],
  [
    'mrDrill',
    'Drillman',
    '⛏️',
    'arcade_classics',
    'Drill deep through color blocks while grabbing air capsules.',
    'Arrows move/drill • Avoid falling blocks',
    ['mr driller', 'dig', 'arcade'],
  ],
  [
    'musicSequencer',
    'Music Sequencer',
    '🎹',
    'puzzles_math',
    'Program beat patterns, synths & tempo on an interactive grid.',
    'Click grid cells to toggle notes • Play/Stop',
    ['music', 'rhythm', 'synth', 'patterns'],
  ],
  [
    'orbitswarm',
    'OrbitSwarm',
    '🪐',
    'io_action',
    'Build fleets around planets and capture the star cluster.',
    'Mouse drag from your planet to send fleets',
    ['strategy', 'planets', 'galcon'],
  ],
  [
    'pegball',
    'Pegball',
    '🟢',
    'physics_3d',
    'Aim high-angle shots with Box2D bounces to clear every orange peg.',
    'Mouse aim angle • Click launch ball',
    ['peggle', 'physics', 'bounce'],
  ],
  [
    'pillars',
    'Pillars',
    '💎',
    'puzzles_math',
    'Rotate tri-color jewel columns and match 3+ in any line.',
    'Arrows move • Up cycle colors • Down drop',
    ['columns', 'puzzle', 'jewels'],
  ],
  [
    'pinball',
    'Pinball',
    '⚪',
    'physics_3d',
    'Real Box2D pinball table with slingshots, bumpers & ramps.',
    'Left/Right Arrows or Z/M flippers • Space launch',
    ['pinball', 'box2d', 'arcade'],
  ],
  [
    'plinko',
    'Plinker',
    '🔵',
    'physics_3d',
    'Drop Box2D discs through peg pyramids into high multipliers.',
    'Mouse position • Click drop disc',
    ['plinko', 'physics', 'probability'],
  ],
  [
    'pong',
    'Pong',
    '🏓',
    'sports_racing',
    'Classic high-speed arcade paddle battle vs AI or 2-player.',
    'W/S & Up/Down (or Mouse) move paddle',
    ['pong', 'tennis', 'classic'],
  ],
  [
    'pool',
    'Pool (Box2D)',
    '🎱',
    'sports_racing',
    'Cue up smooth Box2D billiards shots and pocket all balls.',
    'Drag cue stick backward to aim & shoot',
    ['pool', 'billiards', '8-ball', 'physics'],
  ],
  [
    'powerwing',
    'Powerwing',
    '🚀',
    'io_action',
    'Side-scrolling space adventure with weapon pods and upgrades.',
    'Arrows fly • Space / Z shoot • X upgrade',
    ['gradius', 'shmup', 'space'],
  ],
  [
    'protector',
    'Protector',
    '🛸',
    'io_action',
    'Patrol wrapping alien skies and rescue stranded astronauts.',
    'Arrows fly • Space / Z blast targets',
    ['defender', 'arcade', 'space'],
  ],
  [
    'reversi',
    'Reversi',
    '⚫',
    'board_card',
    'Outflank opponent discs horizontally, vertically & diagonally.',
    'Click valid square to flip lines',
    ['othello', 'board', 'strategy'],
  ],
  [
    'riverStrike',
    'River Strike',
    '✈️',
    'io_action',
    'Fly over canyons, watch your fuel gauge & clear river patrols.',
    'Arrows steer/speed • Space fire',
    ['river raid', 'jet', 'retro'],
  ],
  [
    'roboRescue',
    'Robo Rescue',
    '🤖',
    'io_action',
    'Twin-stick arcade bot arena—rescue allies & dodge sparks.',
    'WASD move • Arrows / Mouse shoot',
    ['robotron', 'twin stick', 'arcade'],
  ],
  [
    'skiing',
    'Alpine Skiing',
    '⛷️',
    'sports_racing',
    'Carve fast slalom turns between flags and trees down slopes.',
    'Left / Right Arrows carve turns • Down tuck',
    ['ski', 'slalom', 'snow', 'racing'],
  ],
  [
    'skyhop',
    'Skyhop',
    '🦘',
    'arcade_classics',
    'Bounce endlessly up floating ledges and spring pads.',
    'Left / Right Arrows steer mid-air',
    ['doodle jump', 'jumper', 'vertical'],
  ],
  [
    'snake',
    'LittleJS Snake',
    '🐍',
    'arcade_classics',
    'Clean HD arcade snake with combo speed and tight turns.',
    'Arrow Keys / WASD steer snake',
    ['snake', 'nokia', 'classic'],
  ],
  [
    'sokoban',
    'Sokoban',
    '📦',
    'puzzles_math',
    'Plan ahead to push every warehouse crate onto target pads.',
    'Arrows / WASD move • Z undo • R restart',
    ['sokoban', 'logic', 'boxes'],
  ],
  [
    'spaceIntruders',
    'Space Intruders',
    '👾',
    'arcade_classics',
    'Defend your shields against descending waves of retro aliens.',
    'Left / Right move • Space / Z laser',
    ['space invaders', 'retro', 'aliens'],
  ],
  [
    'speedway',
    'Speedway',
    '🏁',
    'sports_racing',
    'Weave through traffic in a classic scaling-road Grand Prix.',
    'Arrows steer, brake & accelerate',
    ['pole position', 'racing', 'grand prix'],
  ],
  [
    'spyDriver',
    'Spy Driver',
    '🕵️',
    'sports_racing',
    'Weave down multi-lane highways dodging hazards at top speed.',
    'Arrows steer & boost • Space activate gadget',
    ['spy hunter', 'highway', 'driving'],
  ],
  [
    'sudoku',
    'Sudoku',
    '9️⃣',
    'puzzles_math',
    'Fill every 3x3 box, row, and column with digits 1 through 9.',
    'Click cell then press 1-9 (Shift for notes)',
    ['sudoku', 'numbers', '9x9', 'logic'],
  ],
  [
    'tankCombat',
    'Tank Combat',
    '🎖️',
    'io_action',
    'Ricochet shells off maze walls to outmaneuver rival tanks.',
    'WASD move • Mouse aim & click bounce shot',
    ['wii tanks', 'ricochet', 'geometry'],
  ],
  [
    'wordly',
    'Wordly',
    '🅰️',
    'puzzles_math',
    'Deduce the hidden 5-letter word in six color-coded tries.',
    'Type letters on keyboard + Enter submit',
    ['wordle', 'words', 'deduction'],
  ],
  [
    'zoomi',
    'Zoomi',
    '🔮',
    'puzzles_math',
    'Fire colored marbles into rolling chains to trigger matches.',
    'Mouse aim • Click shoot marble • Space swap',
    ['zuma', 'marble', 'puzzle'],
  ],
];

const LITTLEJS_GAMES: ArcadeCatalogEntry[] = LITTLEJS_ARCADE_SPECS.map(
  ([slug, title, emoji, category, desc, controlsHint, keywords]) => ({
    id: `ljs_${slug.toLowerCase()}`,
    title,
    emoji,
    category,
    tag: 'MIT · LITTLEJS HD',
    subtitle: `${desc} Modded with Math Score Surge & 2x Challenge.`,
    iframeSrc: `./games/littlejs/games/${slug}.html`,
    repoAttribution: LJS_ATTR,
    repoUrl: LJS_REPO,
    controlsHint,
    powerups: [
      { action: 'score_boost', label: 'Math Score +250', badge: '1 Q' },
      { action: 'mega_boost', label: 'Mega Boost +600', badge: '2 Q' },
    ],
    instantGemLabel: 'Gem Turbo +450',
    instantGemCost: 10,
    keywords: [slug.toLowerCase(), ...keywords, 'littlejs'],
  })
);

const PUZ_REPO = 'https://github.com/medmunds/puzzles';
const PUZ_ATTR = 'MIT · Simon Tatham Puzzles';

type PuzzleTuple = [slug: string, title: string, emoji: string, desc: string, keywords: string[]];

const SIMON_TATHAM_SPECS: PuzzleTuple[] = [
  [
    'blackbox',
    'Black Box',
    '⬛',
    'Fire laser rays into a hidden grid to deduce atom positions.',
    ['lasers', 'atoms', 'deduction'],
  ],
  [
    'bridges',
    'Bridges (Hashi)',
    '🌉',
    'Connect islands with 1 or 2 bridges matching each island count.',
    ['hashi', 'graphs', 'counting'],
  ],
  [
    'cube',
    'Rolling Cube',
    '🎲',
    'Roll a cube over blue squares to pick them up on all 6 faces.',
    ['3d spatial', 'dice', 'geometry'],
  ],
  [
    'dominosa',
    'Dominosa',
    '🁢',
    'Pair adjacent digits to reconstruct a complete domino set.',
    ['dominoes', 'pairs', 'logic'],
  ],
  [
    'fifteen',
    'Fifteen Slide',
    '🔢',
    'Slide 15 numbered tiles back into ascending 1–15 order.',
    ['15 puzzle', 'sliding', 'parity'],
  ],
  [
    'filling',
    'Filling (Polyomino)',
    '🟦',
    'Fill empty cells with numbers matching the size of their connected region.',
    ['areas', 'regions', 'numbers'],
  ],
  [
    'flip',
    'Lights Flip',
    '💡',
    'Toggle matrix squares to flip neighbors until every tile is white.',
    ['lights out', 'linear algebra', 'grid'],
  ],
  [
    'galaxies',
    'Spiral Galaxies',
    '🌀',
    'Partition the grid into rotationally symmetric polyomino regions.',
    ['symmetry', 'geometry', 'partition'],
  ],
  [
    'guess',
    'Mastermind Guess',
    '🎯',
    'Crack the secret color sequence using exact & partial peg feedback.',
    ['mastermind', 'codebreaker', 'deduction'],
  ],
  [
    'inertia',
    'Inertia Slide',
    '🧊',
    'Slide across frictionless ice picking up every gem safely.',
    ['ice', 'pathfinding', 'maze'],
  ],
  [
    'keen',
    'Keen (KenKen)',
    '➗',
    'Latin square arithmetic cages using +, -, ×, and ÷ targets!',
    ['kenken', 'arithmetic', 'latin square'],
  ],
  [
    'lightup',
    'Light Up (Akari)',
    '🔆',
    'Place bulbs so every corridor is lit without illuminating another bulb.',
    ['akari', 'logic', 'visibility'],
  ],
  [
    'loopy',
    'Loopy (Slitherlink)',
    '➰',
    'Trace one single continuous loop matching every cell side clue.',
    ['slitherlink', 'loop', 'topology'],
  ],
  [
    'magnets',
    'Magnets (+/-)',
    '🧲',
    'Place + and - poles satisfying row/column counts without touching likes.',
    ['polarity', 'counting', 'logic'],
  ],
  [
    'map',
    'Four-Color Map',
    '🗺️',
    'Color adjacent regions using just four colors with no touching pairs.',
    ['graph coloring', 'topology'],
  ],
  [
    'mines',
    'Solvable Mines',
    '💣',
    'Pure-deduction Minesweeper guaranteed solvable with zero guessing.',
    ['minesweeper', 'logic', 'deduction'],
  ],
  [
    'net',
    'Netwalk Rotate',
    '🔌',
    'Rotate network segments until every terminal links to the central server.',
    ['network', 'tree', 'rotation'],
  ],
  [
    'netslide',
    'NetSlide Toroid',
    '🔄',
    'Slide rows & columns on a wrap-around grid to wire every node.',
    ['torus', 'network', 'sliding'],
  ],
  [
    'pattern',
    'Nonogram Pattern',
    '🖼️',
    'Shade grid cells matching row & column run-length clues to reveal art.',
    ['nonogram', 'picross', 'counting'],
  ],
  [
    'pearl',
    'Masyu Pearl Loop',
    '⚪',
    'Thread a closed loop cleanly through black & white pearl turn rules.',
    ['masyu', 'loop', 'logic'],
  ],
  [
    'pegs',
    'Peg Solitaire',
    '📍',
    'Jump pegs over neighbors to leave just a single winning peg.',
    ['solitaire', 'jumps', 'spatial'],
  ],
  [
    'range',
    'Kurodoko Range',
    '🔭',
    'Shade blocks so each clue sees the exact total visible white cells.',
    ['visibility', 'counting', 'kurodoko'],
  ],
  [
    'rect',
    'Rectangles (Shikaku)',
    '📐',
    'Slice the grid into exact rectangles matching each area number.',
    ['shikaku', 'area', 'multiplication'],
  ],
  [
    'samegame',
    'SameGame Clear',
    '🟩',
    'Pop connected color groups for quadratic chain-bonus scores.',
    ['blocks', 'strategy', 'quadratic'],
  ],
  [
    'signpost',
    'Signpost Chain',
    '🧭',
    'Link numbers 1..N along directional arrows across the entire board.',
    ['vectors', 'arrows', 'hamiltonian'],
  ],
  [
    'singles',
    'Hitori Singles',
    '🚫',
    'Shade duplicate numbers so no number repeats and whites stay linked.',
    ['hitori', 'latin', 'logic'],
  ],
  [
    'sixteen',
    'Sixteen Torus',
    '🔁',
    'Shift whole rows & columns on a wrap-around grid to sort 1–16.',
    ['torus', 'permutations', 'sort'],
  ],
  [
    'slant',
    'Slant Diagonals',
    '╱',
    'Draw diagonals avoiding closed loops while matching vertex degree clues.',
    ['gokigen', 'graph', 'cycles'],
  ],
  [
    'solo',
    'Solo Sudoku+',
    '9️⃣',
    'Classic, Jigsaw & Killer Sudoku puzzles generated mathematically.',
    ['sudoku', 'x-sudoku', 'jigsaw'],
  ],
  [
    'tents',
    'Tents & Trees',
    '⛺',
    'Pair every tree with an adjacent tent matching row/column totals.',
    ['logic', 'pairing', 'grid'],
  ],
  [
    'towers',
    'Skyscraper Towers',
    '🏢',
    'Fill heights 1..N matching how many towers are visible from each edge.',
    ['skyscrapers', 'latin square', 'perspective'],
  ],
  [
    'twiddle',
    'Twiddle Rotator',
    '☸️',
    'Rotate overlapping 2x2 or 3x3 blocks to restore numeric order.',
    ['permutation', 'rotations', 'group theory'],
  ],
  [
    'undead',
    'Mirror Hall Logic',
    '🪞',
    'Place classic puzzle tokens along angled mirrors using line-of-sight counts.',
    ['mirrors', 'reflection', 'counting'],
  ],
  [
    'unequal',
    'Futoshiki Unequal',
    '⚖️',
    'Solve Latin squares obeying every greater-than / less-than sign.',
    ['futoshiki', 'inequalities', 'algebra'],
  ],
  [
    'unruly',
    'Unruly Binary',
    '🌗',
    'Fill B/W squares with equal row/col counts and no three-in-a-row.',
    ['binairo', 'binary', 'balance'],
  ],
  [
    'untangle',
    'Planar Untangle',
    '🕸️',
    'Drag graph vertices until zero edges cross—planar graph geometry!',
    ['planar graph', 'geometry', 'nodes'],
  ],
];

const PUZZLE_GAMES: ArcadeCatalogEntry[] = SIMON_TATHAM_SPECS.map(
  ([slug, title, emoji, desc, keywords]) => ({
    id: `puz_${slug}`,
    title,
    emoji,
    category: 'puzzles_math',
    tag: 'MIT · MATH & LOGIC',
    subtitle: `${desc} Solve puzzles for +500 Score + XP & Gems!`,
    iframeSrc: `./games/puzzles/${slug}.html`,
    repoAttribution: PUZ_ATTR,
    repoUrl: PUZ_REPO,
    controlsHint: 'Click / Drag cells & edges • Use Pencil button for notes • Undo/Redo anytime',
    powerups: [
      { action: 'score_boost', label: 'Logic Boost +200', badge: '1 Q' },
      { action: 'puzzle_solve', label: 'Reveal Solution +150', badge: '2 Q' },
    ],
    instantGemLabel: 'Gem Solution +300',
    instantGemCost: 10,
    keywords: [slug, 'simon tatham', 'logic', 'brain', ...keywords],
  })
);

const SHORTS_REPO = 'https://github.com/KilledByAPixel/LittleJS';
const SHORTS_ATTR = 'MIT · KilledByAPixel/LittleJS';

type ShortTuple = [
  slug: string,
  title: string,
  emoji: string,
  desc: string,
  controls: string,
  keywords: string[],
];

const LITTLEJS_SHORTS_SPECS: ShortTuple[] = [
  [
    'render3dRacingGame',
    '3D Hill Racing',
    '🏁',
    'Race fast laps around a rolling 3D terrain circuit with chase cam.',
    'WASD / Arrows accelerate, brake & steer',
    ['3d', 'racing', 'terrain'],
  ],
  [
    'render3dDodgeGame',
    '3D Tumbling Dodge',
    '🧊',
    'Weave across a lit 3D arena dodging tumbling blocks from every side.',
    'WASD / Arrows / Mouse steer around cubes',
    ['3d', 'dodge', 'arcade'],
  ],
  [
    'render3dPuzzleGame',
    '3D Sokoban Push',
    '📦',
    'Push glowing crates onto target pads inside crisp orthographic 3D.',
    'Arrow Keys / WASD push blocks',
    ['3d', 'sokoban', 'orthographic'],
  ],
  [
    'hillGlideGame',
    'Hill Glide Flyer',
    '🦅',
    'Dive down hills to build speed and soar cleanly through the sky.',
    'Hold Space / Click to dive fast on slopes',
    ['tiny wings', 'physics', 'slopes'],
  ],
  [
    'grappleGame',
    'Neon Grapple Swing',
    '🪝',
    'Swing from glowing grapple anchors using momentum and arc timing.',
    'Hold Space / Mouse button to grapple',
    ['grapple', 'swing', 'pendulum'],
  ],
  [
    'ballTrackGame',
    '3D Horizon Ball Track',
    '⚽',
    'Jump gaps cleanly along a blazing pseudo-3D horizon track.',
    'Space / Click / Up Arrow jump • Left/Right steer',
    ['3d', 'runner', 'horizon'],
  ],
  [
    'box2dCar',
    'Box2D Suspension Racer',
    '🚙',
    'Drive a spring-suspended Box2D buggy over random hills.',
    'Left / Right Arrows or Mouse buttons drive',
    ['box2d', 'physics', 'car'],
  ],
  [
    'box2dPlatformer',
    'Box2D Conveyor Jumper',
    '⚙️',
    'Hop across moving Box2D conveyors and one-way spring ledges.',
    'WASD / Arrows move & jump',
    ['box2d', 'platformer', 'physics'],
  ],
  [
    'slidingPuzzle',
    'LittleJS Slide Grid',
    '🧩',
    'Smoothly slide animated numbered pieces across the canvas.',
    'Click tile beside the blank gap to slide',
    ['sliding', 'grid', 'tiles'],
  ],
  [
    'raycastingGame',
    '3D Raycast Maze',
    '🏛️',
    'Navigate a fast classic 3D raycast labyrinth powered by LittleJS.',
    'WASD / Arrows explore corridors',
    ['raycast', '3d', 'maze'],
  ],
];

const SHORTS_GAMES: ArcadeCatalogEntry[] = LITTLEJS_SHORTS_SPECS.map(
  ([slug, title, emoji, desc, controlsHint, keywords]) => ({
    id: `ljs3d_${slug.toLowerCase()}`,
    title,
    emoji,
    category: 'physics_3d',
    tag: 'MIT · LITTLEJS 3D / BOX2D',
    subtitle: `${desc} Modded with Math Score Surge & 2x Challenge.`,
    iframeSrc: `./games/littlejs/shorts/${slug}.html`,
    repoAttribution: SHORTS_ATTR,
    repoUrl: SHORTS_REPO,
    controlsHint,
    powerups: [
      { action: 'score_boost', label: 'Math Score +250', badge: '1 Q' },
      { action: 'mega_boost', label: 'Mega Boost +600', badge: '2 Q' },
    ],
    instantGemLabel: 'Gem Turbo +450',
    instantGemCost: 10,
    keywords: [slug.toLowerCase(), '3d', 'physics', ...keywords],
  })
);

const LIVE_ARENA_IDS = new Set(['agar_io', 'slither_io']);

const BOT_RIVAL_LOBBY_IDS = new Set([
  'ljs_pong',
  'ljs_checkers',
  'ljs_connect4',
  'ljs_reversi',
  'ljs_go',
  'ljs_capturego',
  'ljs_dominoes',
  'ljs_tankcombat',
  'ljs_microracer',
  'ljs_speedway',
  'ljs_pool',
  'ljs_orbitswarm',
  'ljs_jouster',
]);

const NEW_RELEASE_IDS = new Set([
  'agar_io',
  'slither_io',
  'ljs_astroblast',
  'ljs_emojisurvivors',
  'ljs_geometryjump',
  'ljs_minigolf',
  'ljs_pinball',
  'ljs_pool',
  'ljs_tankcombat',
  'ljs_wordly',
  'ljs3d_render3dracinggame',
  'ljs3d_render3ddodgegame',
  'ljs3d_grapplegame',
  'ljs3d_box2dcar',
  'puz_bridges',
  'puz_keen',
  'puz_pattern',
  'puz_solo',
  'puz_untangle',
]);

export const DEFAULT_TRENDING_ORDER = [
  'opposite_day',
  'agar_io',
  'slither_io',
  'minillion',
  'deep_reef',
  'math_othello',
  'wg_wayarena',
  'wg_codebusters',
  'wg_tugofwar',
  'wg_boardbattle',
  'wg_masterypeak',
  'math_chess',
  'tetris',
  'pacman',
  'dino_run',
  'ljs_geometryjump',
  'ljs_emojisurvivors',
  'ljs3d_render3dracinggame',
  'puz_bridges',
  'puz_keen',
  'ljs_pinball',
  'outrun_highway',
  'radius_raid',
  'ljs_minigolf',
];

const RAW_CATALOG: ArcadeCatalogEntry[] = [
  ...FEATURED_STANDALONE_GAMES,
  ...LITTLEJS_GAMES,
  ...PUZZLE_GAMES,
  ...SHORTS_GAMES,
];

export const ARCADE_CATALOG: ArcadeCatalogEntry[] = RAW_CATALOG.map((entry) => {
  const isLive = LIVE_ARENA_IDS.has(entry.id);
  const isBotLobby = BOT_RIVAL_LOBBY_IDS.has(entry.id);
  const rankIdx = DEFAULT_TRENDING_ORDER.indexOf(entry.id);
  const hasBots = isLive || isBotLobby;
  const multiplayerMode: ArcadeCatalogEntry['multiplayerMode'] = isLive
    ? 'live_arena'
    : isBotLobby
      ? 'online_rival_lobby'
      : 'solo';
  return {
    ...entry,
    hasBots,
    multiplayerMode,
    isNew: NEW_RELEASE_IDS.has(entry.id),
    defaultTrendingRank: rankIdx === -1 ? 999 : rankIdx,
    keywords: hasBots ? [...entry.keywords, 'bots', 'multiplayer', 'online'] : entry.keywords,
  };
});

export const SPECIAL_MULTIPLAYER_GAMES_COUNT = 10; // Deep Reef + Minillion + Opposite Day + Math Chess + Math Othello + 5 Wayground 24/7 games
export const TOTAL_ARCADE_GAMES = ARCADE_CATALOG.length + SPECIAL_MULTIPLAYER_GAMES_COUNT;

export function getCatalogEntry(id: string): ArcadeCatalogEntry | undefined {
  return ARCADE_CATALOG.find((entry) => entry.id === id);
}

export function getFeaturedLeaderboardIds(): string[] {
  return ['agar_io', 'slither_io', 'dino_run', 'pacman', 'tetris', 'deep_reef_daily'];
}

export interface GameQuizAnswers {
  mood: 'action' | 'puzzle' | 'sports_racing' | 'strategy_board';
  social: 'online_bots' | 'solo_bots' | 'either';
  pace: 'fast_reflex' | 'chill_brain' | 'physics_3d';
  style: 'modern_arena' | 'retro_classic' | 'number_logic';
}

export interface QuizRecommendation {
  id: string;
  title: string;
  emoji: string;
  matchPercent: number;
  reason: string;
  tag: string;
  isBotOnline: boolean;
}

export function recommendGamesFromQuiz(answers: GameQuizAnswers): QuizRecommendation[] {
  const specialCandidates = [
    {
      id: 'opposite_day',
      title: 'Opposite Day',
      emoji: '🙃',
      category: 'puzzles_math' as const,
      tag: 'NEW · 12 TROLL LEVELS + MATH',
      hasBots: false,
      isLive: false,
      isNew: true,
      keywords: ['opposite', 'troll', 'platformer', 'puzzle', 'coolmath', 'traps'],
    },
    {
      id: 'minillion',
      title: 'Minillion (Minecraft Trivia)',
      emoji: '⛏️',
      category: 'puzzles_math' as const,
      tag: 'NEW · MINECRAFT REVERSE TRIVIA',
      hasBots: true,
      isLive: true,
      isNew: true,
      keywords: ['minillion', 'minecraft', 'mobs', 'blocks', 'biomes', 'krillion'],
    },
    {
      id: 'deep_reef',
      title: 'Deep Reef Trivia',
      emoji: '🐡',
      category: 'multiplayer' as const,
      tag: 'ONLINE + BOTS · TRIVIA',
      hasBots: true,
      isLive: true,
      isNew: false,
      keywords: ['trivia', 'party', 'multiplayer', 'bots', 'online', 'quick'],
    },
    {
      id: 'math_chess',
      title: 'Online Math Chess',
      emoji: '♟️',
      category: 'board_card' as const,
      tag: 'ONLINE + MILO BOT · CHESS',
      hasBots: true,
      isLive: true,
      isNew: false,
      keywords: ['chess', 'strategy', 'board', 'multiplayer', 'bots', 'brain'],
    },
    {
      id: 'math_othello',
      title: 'Math Othello Arena',
      emoji: '⚫',
      category: 'board_card' as const,
      tag: 'ONLINE + BOT · OTHELLO',
      hasBots: true,
      isLive: true,
      isNew: true,
      keywords: ['othello', 'reversi', 'strategy', 'board', 'multiplayer', 'bots'],
    },
    {
      id: 'wg_wayarena',
      title: 'WayArena 24/7',
      emoji: '⚔️',
      category: 'multiplayer' as const,
      tag: 'WAYGROUND 24/7 · SPELLS',
      hasBots: true,
      isLive: true,
      isNew: true,
      keywords: ['wayground', 'arena', 'spells', 'battle', 'royale', '24/7'],
    },
    {
      id: 'wg_codebusters',
      title: 'Code Busters 24/7',
      emoji: '🔐',
      category: 'multiplayer' as const,
      tag: 'WAYGROUND 24/7 · VAULTS',
      hasBots: true,
      isLive: true,
      isNew: true,
      keywords: ['wayground', 'vault', 'heist', 'code', '24/7'],
    },
    {
      id: 'wg_tugofwar',
      title: 'Tug of War 24/7',
      emoji: '🪢',
      category: 'io_action' as const,
      tag: 'WAYGROUND 24/7 · DUEL',
      hasBots: true,
      isLive: true,
      isNew: true,
      keywords: ['wayground', 'tug', 'duel', 'fast', '24/7'],
    },
    {
      id: 'wg_boardbattle',
      title: 'Board Battle 24/7',
      emoji: '🎲',
      category: 'puzzles_math' as const,
      tag: 'WAYGROUND 24/7 · TILES',
      hasBots: true,
      isLive: true,
      isNew: true,
      keywords: ['wayground', 'board', 'tiles', 'mystery', '24/7'],
    },
    {
      id: 'wg_masterypeak',
      title: 'Mastery Peak 24/7',
      emoji: '🏔️',
      category: 'sports_racing' as const,
      tag: 'WAYGROUND 24/7 · CLIMB',
      hasBots: true,
      isLive: true,
      isNew: true,
      keywords: ['wayground', 'climb', 'boss', 'mountain', '24/7'],
    },
  ];

  const allCandidates = [
    ...specialCandidates.map((s) => ({
      id: s.id,
      title: s.title,
      emoji: s.emoji,
      category: s.category,
      tag: s.tag,
      hasBots: s.hasBots,
      isLive: s.isLive,
      isNew: s.isNew,
      keywords: s.keywords,
    })),
    ...ARCADE_CATALOG.map((g) => ({
      id: g.id,
      title: g.title,
      emoji: g.emoji,
      category: g.category,
      tag: g.tag,
      hasBots: Boolean(g.hasBots),
      isLive: g.multiplayerMode === 'live_arena' || g.multiplayerMode === 'online_rival_lobby',
      isNew: Boolean(g.isNew),
      keywords: g.keywords,
    })),
  ];

  const scored = allCandidates.map((item) => {
    let score = 52;
    const reasons: string[] = [];

    if (
      answers.mood === 'action' &&
      (item.category === 'io_action' || item.category === 'multiplayer')
    ) {
      score += 24;
      reasons.push('Fast arena action');
    } else if (answers.mood === 'puzzle' && item.category === 'puzzles_math') {
      score += 24;
      reasons.push('Smart puzzle design');
    } else if (
      answers.mood === 'sports_racing' &&
      (item.category === 'sports_racing' || item.category === 'physics_3d')
    ) {
      score += 24;
      reasons.push('High-speed physics & sports');
    } else if (
      answers.mood === 'strategy_board' &&
      (item.category === 'board_card' || item.keywords.includes('strategy'))
    ) {
      score += 24;
      reasons.push('Deep strategy matchup');
    }

    if (answers.social === 'online_bots') {
      if (item.isLive || item.hasBots) {
        score += 22;
        reasons.push('Online + Bots Multiplayer');
      } else {
        score -= 6;
      }
    } else if (answers.social === 'solo_bots') {
      if (item.hasBots || !item.isLive) score += 12;
      if (item.hasBots) reasons.push('Smart AI Bots');
    } else {
      score += 8;
    }

    if (
      answers.pace === 'fast_reflex' &&
      (item.category === 'io_action' ||
        item.category === 'arcade_classics' ||
        item.category === 'sports_racing')
    ) {
      score += 14;
      reasons.push('Quick reflexes');
    } else if (
      answers.pace === 'chill_brain' &&
      (item.category === 'puzzles_math' || item.category === 'board_card')
    ) {
      score += 14;
      reasons.push('Think at your own pace');
    } else if (answers.pace === 'physics_3d' && item.category === 'physics_3d') {
      score += 18;
      reasons.push('3D & Box2D physics');
    }

    if (
      answers.style === 'modern_arena' &&
      (item.id === 'agar_io' || item.id === 'slither_io' || item.id === 'deep_reef' || item.isNew)
    ) {
      score += 12;
    } else if (answers.style === 'retro_classic' && item.category === 'arcade_classics') {
      score += 12;
      reasons.push('Iconic arcade feel');
    } else if (
      answers.style === 'number_logic' &&
      (item.category === 'puzzles_math' || item.id === 'math_2048')
    ) {
      score += 12;
      reasons.push('Logic & numbers focus');
    }

    const rankIdx = DEFAULT_TRENDING_ORDER.indexOf(item.id);
    if (rankIdx !== -1 && rankIdx < 10) score += 4;

    return {
      id: item.id,
      title: item.title,
      emoji: item.emoji,
      matchPercent: Math.max(62, Math.min(99, Math.round(score))),
      reason: reasons.slice(0, 2).join(' · ') || 'Great all-around math mod',
      tag: item.tag,
      isBotOnline: item.hasBots || item.isLive,
    };
  });

  scored.sort((a, b) => b.matchPercent - a.matchPercent);
  return scored.slice(0, 6);
}
