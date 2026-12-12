# MiloMath — Invite-Gated Security, Single-Admin & Ephemeral Chat Progress

## Phase 1: Single-Admin Invite Gate & Server Hardening (`server/`) — DONE
- [x] Added invite-code hashing/generation (`server/src/auth.js`), constant-time password verification, 14-day JWT sessions with DB existence enforcement, and constant-time bootstrap comparison.
- [x] Added `is_admin` role + `invite_codes` table (`server/src/db.js`) with atomic one-time migration so only the existing registered account is admin, and removed `chat_messages` table completely.
- [x] Hardened WebSocket hub (`server/src/realtime.js`) with strict origin checks, first-frame auth (no URL tokens), per-socket flood throttling, room caps, and IDOR checks across all multiplayer rooms.
- [x] Hardened `server/src/index.js` with `x-powered-by` removal, `no-store` cache headers, prototype-pollution stripping, admin invite endpoints (`/api/admin/invites`), auth-locked `/api/shop/catalog`, bounded `PUT /api/progress`, and zero-storage ephemeral `POST /api/chat/send`.

## Phase 2: Frontend Invite Gate, Admin UI & 1-Lesson Demo (`web/`) — DONE
- [x] Updated `AuthOnboarding.tsx` and `App.tsx` so unauthenticated users can only try 1 short 3-question preview lesson or enter an admin invite code to register.
- [x] Removed full-app Demo Mode bypass (`SettingsPage.tsx`) and added an **Admin Invite Generator** panel visible only to the admin account.
- [x] Updated `FriendlyChat.tsx` and `realtimeClient.ts` for first-frame WebSocket auth and volatile in-memory-only chat messages (`Live Only • Never Saved`).

## Phase 3: Iterative Penetration Testing & Verification — DONE
- [x] Expanded `server/src/__tests__/api.test.js` and created `server/src/__tests__/pentest.test.js` (`9/9` passing across invite races, privilege escalation, JWT tampering, economy tampering, prototype pollution, chat moderation/ephemerality, WS IDOR/flooding, and HTTP 429 rate limits).
- [x] Verified `web/` (`prettier`, `vitest` 8/8 passing, `eslint` 0 errors, `tsc -b && vite build`).

## Phase 4: OPSEC Audit, Live Server Verification & Deploy — DONE
- [x] Audited tracked repo and GitHub Secrets (zero personal/server credentials stored), redeployed hardened Docker API, verified live DB migration + live non-destructive security checks, and deployed GitHub Pages.
- [x] Upgraded Friendly Chat with 1-hour volatile RAM expiry (zero DB message storage), always-visible sender display names & `@usernames`, and Private Friend Groups alongside DMs and Study Lounge.

## Phase 5: Off-Home-WiFi Resilience & Arcade Studio Overhaul — DONE
- [x] Fixed false session logouts on restricted/external networks (`web/src/engine/apiClient.ts` `ApiError` + `10s` timeout + `checkCloudHealth()`, `web/src/App.tsx` offline-safe session restore, `web/src/components/AuthOnboarding.tsx` server reachability warning).
- [x] Set `crossOriginResourcePolicy: { policy: 'cross-origin' }` on the API (`server/src/index.js`), upgraded `web/public/sw.js` (`milomath-shell-v2`) to pre-cache curriculum JSON for full offline solo study, and added 4s HTTP chat fallback polling (`FriendlyChat.tsx`).
- [x] Added **Neon Math Swarm** (`NeonSurvivorsGame.tsx`) and overhauled **Bastion Math Tower Defense**, **Turbo Math Grand Prix**, and **Milo Quest RPG**.
- [x] Replaced the custom AI arcade games with **5 MIT-licensed open-source GitHub games** vendored locally in `web/public/games/` (**Radius Raid**, **Underrun WebGL**, **OutRun Math Highway**, **Sky Tower Bloxx**, and **2048 Math Power**) modded with a strict same-origin `postMessage` math bridge (`OpenSourceGameHost.tsx` + `milo-bridge.js`) for live score/XP/Gem syncing, Math Power-Ups, and 3-question revives alongside **Deep Reef Trivia** and **Online Math Chess**.
- [x] Added **Agar.io Math Arena** (`owenashurst/agar.io-clone`, MIT) running 100% in-browser with 16 smart AI bots, `#1` leader crown, live minimap, Web Audio pop/gulp SFX, mouse/touch controls, Split (`Space`), Eject Mass (`W`), spiky green viruses, **Mass Surge +50** / **Instant Recombine** math power-ups, and **3-Question Cell Reboot** revives.
- [x] Added 5 more school-appropriate open-source GitHub games (**Chrome T-Rex Dino Run**, **Pac-Man Math Maze**, **Tetris Math Blitz** with Ghost Drop + Hard Drop, **Astray 3D Marble Maze**, and **Slither Math Arena**), added **Wide View** mode in `OpenSourceGameHost.tsx`, added Arcade category filters & top-score badges (`13` games total), and verified `server` (`9/9`) + `web` (`8/8` + `eslint` + `vite build`).
- [x] Added **103 more real MIT open-source games** (`116` total school-appropriate games in MiloMath Arcade!): **57 HD games** from `KilledByAPixel/LittleJSArcade`, **36 logic & math puzzles** from Simon Tatham's Portable Puzzle Collection (`medmunds/puzzles`), and **10 3D/Box2D physics mini-games** from `KilledByAPixel/LittleJS`, all modded with `milo-bridge.js`, math score surges, 2x challenges, and solution hints with zero external CDNs or trackers. Upgraded `ArcadePage.tsx` with instant search, category filter counts, "Surprise Me" launcher, and on-demand per-game online leaderboard syncing (`server/src/index.js` regex `GAME_ID_ENUM`).
- [x] Added **Online Multiplayer + Solo vs Bots modes** across **Agar.io Math Arena**, **Slither Math Arena**, **Deep Reef Puffer Party** (`withBots` AI reef bots in online rooms), and all LittleJS AI-bot games via an **Online + Bots Live Match** switcher (`server/src/realtime.js` live shared `arena:*` WebSocket relay, `milo-bridge.js`, `OpenSourceGameHost.tsx`). Also added a 4-question **Game Finder Quiz** (`GameFinderQuizModal.tsx`), a **Trending Now & Live Arenas** showcase backed by `/api/arcade/overview`, sort modes (`Trending`, `New Releases`, `Online + Bots`, `A → Z`), and `Trending` / `New` / `Online + Bots` filter tabs.
