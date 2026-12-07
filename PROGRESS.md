# MiloMath — Full-Stack Upgrade Progress

## Phase A: Hardened Docker Backend + Linux Server + GitHub Secret — DONE
- [x] Built `server/` (Express + SQLite WAL + `scrypt` password hashing + JWT auth + Helmet + strict `ALLOWED_ORIGINS` CORS + Zod validation + rate limiting + zero debug/admin backdoors).
- [x] Containerized via multi-stage Alpine `Dockerfile` & hardened `docker-compose.yml` (`USER node`, `read_only: true`, `cap_drop: [ALL]`, `no-new-privileges:true`, resource limits) and deployed live to Linux server with zero disruption to existing apps.
- [x] Stored `MILOMATH_API_URL` securely inside GitHub Actions Secrets (`deploy-web.yml`).

## Phase B: Standard Middle School Courses + Dynamic Procedural Questions — DONE
- [x] Added standard **7th Grade Math (`grade_7`)** and **8th Grade Math (`grade_8`)** courses (19 total courses K → Pure Math) in `CourseCatalog.kt`, `MiddleAcceleratedCourses.kt`, and `CurriculumRepository.kt`.
- [x] Built `DynamicQuestionMutator.kt` and `web/src/engine/dynamicQuestions.ts` so prompts, operands, distractors, choice order, and explanations procedurally refresh every session.
- [x] Re-exported all 19 courses and 6 schools into `web/public/data/`.

## Phase C: Duolingo Stitch Web Redesign, Real Accounts & Onboarding — DONE
- [x] Removed Restore Codes completely; wired real Sign In / Create Account onboarding (`AuthOnboarding.tsx`) and `apiClient.ts` cloud sync + live leaderboard (`LeaguesPage.tsx`).
- [x] Added Placement **"I don't know"** button and enforced Pretest **`<= 1 wrong`** skip rule (`LessonPlayer.tsx`).
- [x] Upgraded `PathPage.tsx` with Duolingo winding S-curve node track, bouncing `START` pill, and shiny progress bar from `.stitch/*.html`.
- [x] Verified `web/` (`npm.cmd test`, `npm.cmd run lint`, `npm.cmd run build`).

## Phase D: Android App Parity & Build — DONE
- [x] Added `CloudSyncClient.kt`, `AccountOnboardingSheet.kt`, dynamic procedural question generation (`DynamicQuestionMutator.kt`), Placement `"I don't know"`, and Pretest `<= 1 wrong` skip rule.
- [x] Wired cloud sync, onboarding dialog, and Settings Account & Profile card across `MiloViewModel.kt`, `MiloMathRoot.kt`, and `SettingsScreen.kt`.
- [x] Verified `.\gradlew.bat testDebugUnitTest lintDebug assembleDebug` green (`app-debug.apk` built cleanly).

## Phase E: OPSEC Audit, GitHub Push & Live Deploy — DONE
- [x] Audited tracked/staged files for secrets/OPSEC hygiene, pushed to `origin main`, and verified GitHub Pages deployment + cloud backend health.
