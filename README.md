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
- **AAA Game Studio (6 Flagship Modes + Gems In-Game)**:
  - **Neon Math Swarm** (60fps Vampire-Survivors-style arena survival with WASD/touch movement, dash bursts, auto-firing pulse/orbit/lightning/cryo weapons, wave bosses, Math Overdrive 2x upgrades, Gem EMPs/Shields, and 5-question Core Reboot revives).
  - **Deep Reef Trivia (Daily Dive & Puffer Party)** (original bioluminescent ocean trivia & math fusion: dive deeper by finding common, uncommon, and abyssal answers, play Puffer Party live with friends or Fish Bots with Math Defuse turbo rounds, and unlock custom Fish Skins).
  - **Milo Quest: Spell Arena** (Prodigy-style animated 2D Canvas spell combat with arcane wizard & boss art, combo multipliers, Adventure Quests, 24/7 World Boss Raids, 1v1 Friend Duels, and summonable Gem Battle Pets).
  - **Online Math Chess** (powered by `chess.js` with friend tables, Milo Bot AI, crisp Staunton SVGs, an Equation Power Lock every 3 turns, and Gem Tactical Hints).
  - **Bastion Math Tower Defense** (interactive click-to-inspect strategy TD with Lv 1–4 upgrades, First/Strong/Close targeting, rotating turrets, mortar AoE, chain lightning, 1x/2x/3x speed toggle, and 5-question Math Revive).
  - **Turbo Math Grand Prix** (3D OutRun-style highway racing with lane switching, boost pads, cone hazards, live online multiplayer, and Nitro streaks).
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
