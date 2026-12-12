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
- **MiloMath Arcade (11 Modded Open-Source MIT/BSD Classics + Deep Reef & Math Chess — 13 Games Total)**:
  - **Agar.io Math Arena** (`owenashurst/agar.io-clone`, MIT — AI bots, minimap, `#1` leader crown, Split/Eject/Virus mechanics, Math Surges & Cell Reboots).
  - **Slither Math Arena** (`bibhuticoder/snake.io`, MIT — 60fps glowing snake arena with Turbo Boost, Growth Surges & 3-Question Reboots).
  - **Chrome T-Rex Dino Run** (`wayou/t-rex-runner`, BSD-3 — modded with 8s Cactus Shields & 3-Question Dino Revives).
  - **Pac-Man Math Maze** (`mumuy/pacman`, MIT — classic arcade maze with mobile D-pad, Math Power Pellets & Extra Life Reboots).
  - **Tetris Math Blitz** (`jakesgordon/javascript-tetris`, MIT — neon blocks, Ghost Drop Shadows, Hard Drop, Row Vaporizer & Board Rescue).
  - **Astray 3D Marble Maze** (`wwwtyro/Astray`, Unlicense — Three.js + Box2D 3D rolling ball labyrinth with Turbo Roll & Quantum Maze Warp).
  - **Radius Raid** (`jackrugile/radius-raid-js13k`, MIT — modded with Math Overdrive power-ups & 3-question Shield Reboots).
  - **Underrun WebGL** (`phoboslab/underrun`, MIT — modded with live scoring, Math Overcharge EMP + Heal, and Terminal Reboot revives).
  - **OutRun Math Highway** (`jakesgordon/javascript-racer`, MIT — modded with 7-second Math Nitro boosts, shields, touch controls, and Pit-Stop Reboots).
  - **Sky Tower Bloxx** (`iamkun/tower_game`, MIT — modded with Math Crane Stabilizer boosts & 3-question Crane Save revives).
  - **2048 Math Power** (`gabrielecirulli/2048`, MIT — modded with Math Undo Move, Small-Tile Zapper, and 3-question Board Rescue).
  - **Deep Reef Trivia (Daily Dive & Puffer Party)** (bioluminescent ocean trivia & math fusion with multiplayer rooms & unlockable Reef Fish Skins).
  - **Online Math Chess** (powered by `chess.js` with friend tables, Milo Bot AI, crisp Staunton SVGs, an Equation Power Lock every 3 turns, and Gem Tactical Hints).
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
