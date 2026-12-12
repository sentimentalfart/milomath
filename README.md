# MiloMath

Adaptive math learning platform covering **19 complete math courses** from Kindergarten through College & Pure Mathematics—including standard middle school (6th Grade, 7th Grade, 8th Grade) and accelerated magnet pathways—available both as a **Web App** (`web/`) and a native **Android App** (`app/`).

## Key Features
- **Adaptive Pathways & Student Onboarding**: 19 courses from Kindergarten through 6th–8th Grade, Math 6/7 & 7/8, High School Magnet, and College / Pure Analysis, with personalized onboarding, local school calendars, and auto-break travel protection.
- **Smart Placement & Pretests**: Placement tests include an instant **"I don't know"** skip option so nobody has to guess, and 3-question lesson pretests unlock skipping only when at most 1 question is missed.
- **Dynamic Procedural Questions**: Freshly generated problem variations and shuffled choices mean answers can't just be memorized across retries.
- **Teach-First Examples & Show Me How**: Every lesson pairs Watch-First step-by-step worked examples with hints, a collapsible Scientific Calculator (auto-locked on no-calculator fluency skills), an interactive Scratchpad, and direct IXL practice links.
- **Invite-Only Accounts & 1-Lesson Preview**: Registration is invite-only using admin-generated single/multi-use codes (`MILO-XXXX-XXXX-XXXX`), while guests can try 1 quick 3-question preview lesson before signing in.
- **Admin Invite Manager**: The sole administrator can generate expiring/revokable invite codes from Settings and view registered member counts.
- **Real Online Accounts, Friends & Competitive Leagues**: Add classmates as friends, send requests, and compete in Global or Friends weekly leagues built to scale cleanly from 2 to unlimited players with live online status.
- **Gem Shop, Unlockable Themes, Characters & Reef Fish Skins**: Earn Gems from lessons, Path treasure chests, and games to unlock studio themes, Milo character skins, Streak Freeze Shields, and custom Reef Fish Skins.
- **MiloMath Arcade (114 Modded Open-Source MIT/BSD/Unlicense Classics + Deep Reef, Math Chess, Math Othello & 5 Wayground 24/7 Playgrounds — 122 Games Total)** — searchable with category filters, sort controls (`Trending`, `New Releases`, `Online + Bots`, `A → Z`), a **Trending Now & Live Arenas** strip, a **Gamer Username & Age-Matched Math** prompt, 45-second **Continuous Mid-Game Math Checkpoints**, and an interactive **Game Finder Quiz**:
  - **Featured Standalone Modded Hits**: **Agar.io Math Arena** (`owenashurst/agar.io-clone`, MIT — both **Solo vs Bots** and real **Online Multiplayer** with optional AI bot backfill), **Slither Math Arena** (`bibhuticoder/snake.io`, MIT — **Solo vs Bots** + real **Online Multiplayer** with optional bots), **Chrome T-Rex Dino Run** (`wayou/t-rex-runner`), **Pac-Man Math Maze** (`mumuy/pacman`), **Tetris Math Blitz** (`jakesgordon/javascript-tetris`), **Astray 3D Marble Maze** (`wwwtyro/Astray`), **Radius Raid** (`jackrugile/radius-raid-js13k`), **Underrun WebGL** (`phoboslab/underrun`), **OutRun Math Highway** (`jakesgordon/javascript-racer`), **Sky Tower Bloxx** (`iamkun/tower_game`), and **2048 Math Power** (`gabrielecirulli/2048`).
  - **57 HD LittleJS Arcade Games** (`KilledByAPixel/LittleJSArcade`, MIT — including *Astroblast*, *Brickout*, *Emoji Survivors*, *Geometry Jump*, *Mini Golf*, *Pinball*, *Pool*, *Tank Combat*, *FreeCell*, *Minesweeper*, *Sudoku*, *Wordly*, and more; AI-bot games also include an **Online + Bots Rival Lobby** switcher).
  - **36 Logic & Math Puzzles** (`medmunds/puzzles` / Simon Tatham's Portable Puzzle Collection, MIT — including *Bridges*, *Keen (KenKen)*, *Nonograms*, *Slitherlink*, *Mines*, *Solo Sudoku+*, *Shikaku*, *Skyscraper Towers*, *Planar Untangle*, and more, themed & modded with Logic Boosts & Math Solution Hints).
  - **10 LittleJS 3D & Box2D Mini-Games** (`KilledByAPixel/LittleJS`, MIT — *3D Hill Racing*, *3D Tumbling Dodge*, *3D Sokoban*, *Hill Glide*, *Neon Grapple Swing*, *Box2D Car*, *3D Raycast Maze*, and more).
  - **Deep Reef Trivia (Daily Dive & Puffer Party)** (bioluminescent ocean trivia & math fusion supporting **Solo vs Bots**, **Online + Reef Bots**, and **Pure Online**, plus unlockable Reef Fish Skins).
  - **Online Math Chess & Online Math Othello** (powered by `chess.js` and an 8x8 WebSocket Othello engine with live friend tables, Solo vs Smart Bots, Pass & Play, Equation/Corner Math Flip Gates, Gem Tactical Hints, and online leaderboards).
  - **Wayground 24/7 Playground (All 5 Always-On Modes)**: *WayArena 24/7*, *Code Busters 24/7*, *Tug of War 24/7*, *Board Battle 24/7*, and *Mastery Peak 24/7* with continuous age-matched questions, live classmate + bot rankings, persistent saved progress (`waygroundStats`), and 24/7 per-mode leaderboards.
- **Works Offline & Off Home WiFi (Resilient PWA)**: Pre-cached curriculum JSON (`sw.js`) keeps lessons, progress, and solo Arcade playable offline or behind strict school filters without logging you out, plus automatic HTTP fallback polling for Friendly Chat if WebSockets are blocked.
- **1-Hour Ephemeral Moderated Chat, Private Groups & Friend DMs**: Live-only Study Lounge, invite-only Private Friend Groups, and accepted-friend DMs showing sender names, usernames, and live expiry timers—messages expire in 1 hour with zero database storage and strict filtering against profanity, bullying, personal info, and web links.
- **Installable Web App (PWA)**: One-tap **Install MiloMath as an App** inside Settings for fullscreen launch on desktop, Chromebook, or mobile.

## Web Development (`web/`)
```bash
cd web
npm install
npm test
npm run build
```
