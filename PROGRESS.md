# MiloMath — Flagship Overhaul Progress

## Phase 1: Multi-Course Models, Local School Directory, Velocity Predictor & Auto-Break Travel Mode — DONE
- [x] `Models.kt`: Added `GradeBand`, `CourseSpec`, `SchoolProfile`, `allowCalculator` on `LessonSpec` & `MathQuestion`, `predictedFinishEpochDay`/`predictedDaysToFinish`/`lessonsPerDayVelocity`/`isAutoSchoolBreakTravel`/`autoBreakReason` on `PaceSummary`, `activeCourseId` (default `"math_7_8"`), `selectedSchoolId` (`"ecms"`), `autoSchoolBreakTravelEnabled`, `activeStudyEpochDays` on `UserProgressSnapshot`, and `activeCourse`/`allCourses`/`selectedSchool`/`allSchools` on `MiloUiState`.
- [x] `SchoolDirectory.kt`: Created authoritative local school directory covering East Cobb Middle School (`ecms`), Wheeler High School & STEM Magnet (`wheeler_hs`), Other Cobb Middle/High, Metro Atlanta, and General US/Self-Paced with official 2026–2027 break dates, bell schedules, and accelerated math pathways.
- [x] `PacingCalculator.kt`, `ProgressStore.kt`, `EcmsCalendarEngine.kt`, `BadgeEngine.kt`, `ReminderScheduler.kt`, `MiloViewModel.kt`: Added dynamic learning-velocity finish-date prediction, automatic multi-day school-break Travel Mode protection on rollover, `selectCourse`, `selectSchool`, `setAutoSchoolBreakTravel`, and generalized `isCapstoneUnit` across all courses.

## Phase 2: K → College/Mathematician Curriculum, Direct IXL Skill URLs, & Calculator Rules — DONE
- [x] Direct IXL Skill URLs across `LessonWatchAndIxlCatalog.kt` and all 17 K–Pure Math courses (`CourseCatalog.kt`, `ElementaryCourses.kt`, `MiddleAcceleratedCourses.kt`, `WheelerHighSchoolCourses.kt`, `CollegeMathematicianCourses.kt`), eliminating dashboard `/search?q=` redirects.
- [x] `allowCalculator` flags enforced on mental/fluency lessons and questions (long division, prime factorization, GCF/LCM, fraction/decimal ops, powers/PEMDAS, integers, K–5), while keeping Scratchpad open.
- [x] Removed 9 dead Round 1 unit files and verified `CurriculumRepositoryTest` passes across all 17 courses.

## Phase 3: Studio Flagship UI/UX, Pretest "Teach Me" Button, & School/Course Picker — DONE
- [x] `MiloTheme.kt` upgraded with layered obsidian-slate dark & crisp `#F6F8FC` light surfaces.
- [x] `LessonPlayerScreen.kt`: Added `"I don't know this yet — Teach me!"` button & header `Teach Me` chip in 3-question Pretests, replaced 5-chip header bar with ONE crisp active stage pill, enforced `allowCalculator` across all workspace toolbars/panels, and passed direct `ixlSkillName` hints.
- [x] `HomePathScreen.kt`, `PracticeHubScreen.kt`, `MiloSheets.kt`, `TactileComponents.kt`, `SettingsScreen.kt`, `MiloMathRoot.kt`: Added top Course & School Switcher Pill, `CourseAndSchoolPickerSheet`, velocity/predicted-finish banner, Auto School-Break Travel Mode toggle, and 4-Widget Home Screen Gallery (with zero reset/delete buttons).

## Phase 4: 4 Non-Squished Native XML `RemoteViews` Widgets — DONE
- [x] Created 7 rounded gradient / translucent pill XML backgrounds (`widget_bg_{happy,guilt,savage,frozen,trip,clock}.xml`, `widget_pill_bg.xml`).
- [x] Created 4 native XML widget layouts (`milo_widget_layout.xml`, `widget_clock_layout.xml`, `widget_goal_layout.xml`, `widget_mini_layout.xml`) and 4 provider metadata files (`milo_widget_info.xml`, `widget_clock_info.xml`, `widget_goal_info.xml`, `widget_mini_info.xml`) with zero `fitXY` distortion.
- [x] Updated `MiloAppWidget.kt` (using `220×220` square-cropped rounded Milo portraits + `MiloViewModel.EXTRA_START_DAILY_LESSON` tap action), `MiloAppWidgetReceiver.kt` (all 4 receivers + course-aware `WidgetUpdater.refreshAll`), `AndroidManifest.xml`, and `strings.xml`.

## Phase 5: Unit Tests, Lint, APK Build, Pixel 11 Pro Flash & Live Visual Audit — DONE
- [x] Expanded `CurriculumRepositoryTest.kt` (all 17 courses, unique unit IDs, zero `/search?q=` IXL URLs, `allowCalculator` rules) and `EngineTest.kt` (all 6 local school profiles, ECMS Winter Break auto-Travel protection, velocity finish prediction).
- [x] Verified `.\gradlew.bat testDebugUnitTest lintDebug assembleDebug`: **BUILD SUCCESSFUL**, `CurriculumRepositoryTest` (6/6 passed), `EngineTest` (8/8 passed), zero lint errors, APK built.
- [x] Flashed `app-debug.apk` to connected `Pixel_11_Pro` (`69040DLKX000JP`) via `adb install -r` (preserving all existing progress data), launched `MainActivity` with 0 `AndroidRuntime:E` crashes, and confirmed all 4 widget providers registered in `dumpsys appwidget` (`views_bitmap_memory=193600` square portrait).
