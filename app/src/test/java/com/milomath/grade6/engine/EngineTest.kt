package com.milomath.grade6.engine

import com.milomath.grade6.model.CalcNoteStamp
import com.milomath.grade6.model.Domain
import com.milomath.grade6.model.DrawStroke
import com.milomath.grade6.model.LessonSpec
import com.milomath.grade6.model.MathQuestion
import com.milomath.grade6.model.MiloMood
import com.milomath.grade6.model.PaceState
import com.milomath.grade6.model.PlacementOutcome
import com.milomath.grade6.model.QuestionKind
import com.milomath.grade6.model.SavedDrawingItem
import com.milomath.grade6.model.StrokePoint
import com.milomath.grade6.model.TeachStep
import com.milomath.grade6.model.UnitSpec
import com.milomath.grade6.model.UserProgressSnapshot
import com.milomath.grade6.model.VisualToolType
import com.milomath.grade6.notifications.DailyReminderWorker
import com.milomath.grade6.notifications.ReminderScheduler
import kotlinx.coroutines.runBlocking
import kotlinx.serialization.encodeToString
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import java.io.File
import java.nio.file.Files
import java.time.LocalDate
import java.time.ZoneId
import java.time.ZonedDateTime

class EngineTest {

    private fun sampleQuestion(id: String, unitId: Int, lessonId: String): MathQuestion =
        MathQuestion(
            id = id,
            unitId = unitId,
            lessonId = lessonId,
            standardCode = "6.NR.2",
            domain = Domain.NUMERICAL_REASONING,
            prompt = "What is 6 + 6?",
            kind = QuestionKind.NUMERIC_INPUT,
            correctAnswer = "12",
            hint1 = "Add 6 and 6.",
            hint2 = "Double 6.",
            stepByStepExplanation = listOf("Start at 6", "Add 6 to get 12", "Answer: 12")
        )

    private fun buildMockCurriculum(): List<UnitSpec> {
        val coreUnits = (1..10).map { unitId ->
            val lessons = (1..4).map { index ->
                val lessonId = "u${unitId}_l$index"
                LessonSpec(
                    id = lessonId,
                    unitId = unitId,
                    orderIndex = index,
                    title = "Unit $unitId Lesson $index",
                    subtitle = "Core Grade 6 Skill",
                    standardCode = "6.NR.$unitId",
                    estimatedMinutes = 10,
                    teachSteps = listOf(TeachStep("Concept", "Body")),
                    guidedQuestion = sampleQuestion("${lessonId}_g", unitId, lessonId),
                    practiceQuestions = listOf(sampleQuestion("${lessonId}_p1", unitId, lessonId)),
                    pretestQuestions = listOf(sampleQuestion("${lessonId}_pre1", unitId, lessonId))
                )
            }
            UnitSpec(
                id = unitId,
                title = "Unit $unitId",
                subtitle = "Subtitle $unitId",
                standardCodes = "6.NR.$unitId",
                domain = Domain.NUMERICAL_REASONING,
                accentHex = 0xFF2563EB,
                visualType = VisualToolType.DOT_PLOT_MEAN,
                lessons = lessons,
                testOutQuestions = emptyList(),
                miniTestQuestions = emptyList()
            )
        }

        val capstoneLesson = LessonSpec(
            id = "u11_l1",
            unitId = 11,
            orderIndex = 1,
            title = "Capstone",
            subtitle = "GMAS Synthesis",
            standardCode = "GMAS",
            teachSteps = listOf(TeachStep("Synthesis", "Body")),
            guidedQuestion = sampleQuestion("u11_l1_g", 11, "u11_l1"),
            practiceQuestions = listOf(sampleQuestion("u11_l1_p1", 11, "u11_l1")),
            pretestQuestions = emptyList()
        )
        val capstoneUnit = UnitSpec(
            id = 11,
            title = "Milestones Capstone",
            subtitle = "GMAS Prep",
            standardCodes = "GMAS",
            domain = Domain.NUMERICAL_REASONING,
            accentHex = 0xFFEAB308,
            visualType = VisualToolType.BALANCE_SCALE,
            lessons = listOf(capstoneLesson),
            testOutQuestions = emptyList(),
            miniTestQuestions = emptyList()
        )
        return coreUnits + capstoneUnit
    }

    @Test
    fun demoModeIsolation_leaves100PercentOfRealProgressUntouchedAndRestoresImmediately() = runBlocking {
        val units = buildMockCurriculum()
        val today = LocalDate.of(2027, 2, 10).toEpochDay()

        val prizedRealProgress = UserProgressSnapshot(
            totalXp = 1420,
            weeklyXp = 310,
            currentStreak = 19,
            longestStreak = 19,
            streakFreezes = 2,
            gems = 540,
            darkThemePref = true,
            completedLessonStars = mapOf("u1_l1" to 3, "u1_l2" to 3, "u3_l1" to 3),
            testedOutUnits = setOf(1, 2),
            hasCompletedPlacement = true,
            ecmsCalendarLinked = true,
            saveRevision = 12L
        )

        val sandbox = DemoModeSandbox(initialRealSnapshot = prizedRealProgress)
        assertFalse(sandbox.isDemoMode)
        assertEquals(prizedRealProgress, sandbox.activeSnapshot)

        // Flip Demo Mode ON -> fresh guest sandbox state, real progress untouched
        sandbox.setDemoMode(enabled = true, todayEpochDay = today)
        assertTrue(sandbox.isDemoMode)
        assertEquals(0, sandbox.activeSnapshot.totalXp)
        assertEquals(250, sandbox.activeSnapshot.gems)
        assertTrue(sandbox.activeSnapshot.completedLessonStars.isEmpty())

        // Guest completes lessons, buys a freeze, changes theme, and saves a drawing inside Demo Mode
        sandbox.mutateWithIsolation(
            persistReal = { error("Should NEVER write to real store in Demo Mode!") }
        ) { demoSnap ->
            val afterLesson = ProgressStore.applyLessonCompletion(
                demoSnap, units, today, "u4_l1", 4, stars = 2, accuracy = 0.7f, minutesSpent = 10, xpEarned = 25
            )
            val (afterFreeze, _) = ProgressStore.applyBuyStreakFreeze(afterLesson)
            val guestDrawing = SavedDrawingItem(
                id = "guest_draw",
                questionPrompt = "Guest scratch",
                lessonTitle = "Unit Rates",
                savedEpochMillis = 999L,
                strokes = emptyList(),
                calcNotes = listOf(CalcNoteStamp("12 / 4 = 3"))
            )
            ProgressStore.applySaveDrawing(afterFreeze.copy(darkThemePref = false), guestDrawing)
        }

        assertEquals(0, sandbox.realWriteCount)
        assertEquals(170, sandbox.activeSnapshot.gems) // 250 + 20 lesson - 100 freeze
        assertEquals(1, sandbox.activeSnapshot.savedDrawings.size)

        // Flip Demo Mode OFF -> 100% of real progress is restored immediately!
        sandbox.setDemoMode(enabled = false, todayEpochDay = today)
        assertFalse(sandbox.isDemoMode)
        assertEquals(prizedRealProgress, sandbox.activeSnapshot)
        assertEquals(1420, sandbox.activeSnapshot.totalXp)
        assertEquals(19, sandbox.activeSnapshot.currentStreak)
        assertEquals(540, sandbox.activeSnapshot.gems)
        assertEquals(2, sandbox.activeSnapshot.streakFreezes)
        assertEquals(true, sandbox.activeSnapshot.darkThemePref)
        assertTrue(sandbox.activeSnapshot.savedDrawings.isEmpty())
    }

    @Test
    fun phoneFileVaultAndMonotonicShield_recoversHighestMirrorAndRefusesProgressWipe() {
        val tempDir = Files.createTempDirectory("milo_vault_test").toFile()
        try {
            val vaultFile = File(tempDir, "milomath_progress.json")
            val richSnapshot = UserProgressSnapshot(
                totalXp = 880,
                longestStreak = 14,
                currentStreak = 14,
                gems = 390,
                completedLessonStars = mapOf("u1_l1" to 3, "u3_l1" to 3, "u3_l2" to 2),
                testedOutUnits = setOf(1),
                unlockedBadgeIds = setOf(BadgeEngine.BADGE_FIRST_LESSON, BadgeEngine.BADGE_STREAK_7),
                bestMilestonesPercent = 85,
                hasCompletedPlacement = true,
                saveRevision = 5L,
                lastSavedEpochMillis = 100_000L
            )

            // Write rev 5, then rev 6 so `.bak` holds rev 5 and primary holds rev 6
            PhoneFileVault.writeAtomicFileWithBackup(
                vaultFile,
                ProgressStore.jsonCodec.encodeToString(richSnapshot)
            )
            val rev6 = richSnapshot.copy(totalXp = 910, saveRevision = 6L)
            PhoneFileVault.writeAtomicFileWithBackup(
                vaultFile,
                ProgressStore.jsonCodec.encodeToString(rev6)
            )

            val readClean = PhoneFileVault.readAtomicFileOrBackup(vaultFile)
            assertNotNull(readClean)
            assertEquals(910, readClean!!.totalXp)
            assertEquals(6L, readClean.saveRevision)

            // Simulate corrupted primary `.json` -> `.bak` seamlessly recovers 880 XP snapshot!
            vaultFile.writeText("{corrupted_json!!", Charsets.UTF_8)
            val recoveredFromBak = PhoneFileVault.readAtomicFileOrBackup(vaultFile)
            assertNotNull(recoveredFromBak)
            assertEquals(880, recoveredFromBak!!.totalXp)

            // High-Water-Mark recovery picks rich vault mirror over blank DataStore
            val blankDataStore = UserProgressSnapshot()
            val winner = ProgressStore.recoverHighestProgress(listOf(blankDataStore, rev6))
            assertEquals(910, winner.totalXp)
            assertEquals(setOf(1), winner.testedOutUnits)
            assertEquals(3, winner.completedLessonStars["u3_l1"])

            // Monotonic Anti-Wipe Shield refuses an accidental wipe / empty snapshot regression!
            val attemptedWipe = UserProgressSnapshot(
                totalXp = 0,
                longestStreak = 0,
                completedLessonStars = emptyMap(),
                testedOutUnits = emptySet(),
                unlockedBadgeIds = emptySet(),
                bestMilestonesPercent = null,
                hasCompletedPlacement = false
            )
            val shielded = ProgressStore.enforceMonotonicShield(
                previous = rev6,
                candidate = attemptedWipe,
                nowEpochMillis = 200_000L
            )
            assertEquals(910, shielded.totalXp)
            assertEquals(14, shielded.longestStreak)
            assertEquals(3, shielded.completedLessonStars["u3_l1"])
            assertEquals(setOf(1), shielded.testedOutUnits)
            assertEquals(85, shielded.bestMilestonesPercent)
            assertTrue(shielded.hasCompletedPlacement)
            assertEquals(7L, shielded.saveRevision)
        } finally {
            tempDir.deleteRecursively()
        }
    }

    @Test
    fun ecmsCalendarEngine_detectsWinterFebSpringBreaksAndBoostsPacing() {
        val units = buildMockCurriculum()
        val examDay = 20942L // May 4, 2027

        val winterBreakWed = LocalDate.of(2026, 12, 23).toEpochDay() // Wednesday in ECMS Winter Holidays
        val mlkMonday = LocalDate.of(2027, 1, 18).toEpochDay() // Monday MLK Jr. Day
        val febBreakWed = LocalDate.of(2027, 2, 17).toEpochDay() // Wednesday in ECMS Feb Break
        val springBreakWed = LocalDate.of(2027, 4, 7).toEpochDay() // Wednesday in ECMS Spring Break
        val regularSchoolWed = LocalDate.of(2027, 2, 10).toEpochDay() // Regular ECMS Wednesday

        assertNotNull(EcmsCalendarEngine.getNoSchoolReason(winterBreakWed))
        assertNotNull(EcmsCalendarEngine.getNoSchoolReason(mlkMonday))
        assertNotNull(EcmsCalendarEngine.getNoSchoolReason(febBreakWed))
        assertEquals(
            "ECMS Spring Break (No School)",
            EcmsCalendarEngine.getNoSchoolReason(springBreakWed)
        )
        assertNull(EcmsCalendarEngine.getNoSchoolReason(regularSchoolWed))

        // Regular school Wednesday ON_TRACK -> 10m; ECMS Winter/Feb Break Wednesday ON_TRACK -> 15m Boost!
        val regularPace = PacingCalculator.calculate(
            UserProgressSnapshot(examEpochDay = examDay),
            units,
            todayEpochDay = regularSchoolWed,
            currentHour = 16
        )
        assertEquals(10, regularPace.todayGoalMinutes)
        assertFalse(regularPace.isWeekendBoost)

        val febBreakPace = PacingCalculator.calculate(
            UserProgressSnapshot(examEpochDay = examDay),
            units,
            todayEpochDay = febBreakWed,
            currentHour = 11
        )
        assertEquals(15, febBreakPace.todayGoalMinutes)
        assertTrue(febBreakPace.isWeekendBoost)

        // Behind schedule during ECMS Spring Break Wednesday (Apr 7 -> 13 days to Apr 20 targetFinish, 40 lessons)
        // School-day cap would be 17m, but ECMS Spring Break adds +6m -> 23m!
        val springBreakCatchUp = PacingCalculator.calculate(
            UserProgressSnapshot(examEpochDay = examDay),
            units,
            todayEpochDay = springBreakWed,
            currentHour = 11
        )
        assertEquals(PaceState.CATCH_UP, springBreakCatchUp.state)
        assertEquals(23, springBreakCatchUp.todayGoalMinutes)
        assertTrue(springBreakCatchUp.isWeekendBoost)

        val upcoming = EcmsCalendarEngine.getUpcomingEvents(null, LocalDate.of(2026, 12, 5).toEpochDay())
        assertTrue(upcoming.any { it.id == "ecms_math6_gmas_2027" })
    }

    @Test
    fun scientificCalculator_evaluatesExpressionsFunctionsDegreesAndExactFractions() {
        val rFrac = ScientificCalculatorEngine.evaluate("3 ÷ 4")
        assertFalse(rFrac.isError)
        assertEquals("0.75", rFrac.formattedDecimal)
        assertEquals("3/4", rFrac.exactFraction)

        val rImproper = ScientificCalculatorEngine.evaluate("1 + 1/4")
        assertEquals("1.25", rImproper.formattedDecimal)
        assertEquals("5/4", rImproper.exactFraction)

        val rPercent = ScientificCalculatorEngine.evaluate("25% × 80")
        assertEquals("20", rPercent.formattedDecimal)
        assertNull(rPercent.exactFraction)

        val rImplicitAndPow = ScientificCalculatorEngine.evaluate("2(3 + 4) + 2^3")
        assertEquals("22", rImplicitAndPow.formattedDecimal)

        val rRootsAndAbs = ScientificCalculatorEngine.evaluate("√(81) + |-5 - 7|")
        assertEquals("21", rRootsAndAbs.formattedDecimal)

        val rTrig = ScientificCalculatorEngine.evaluate("sin(30) + cos(60) + tan(45)")
        assertEquals("2", rTrig.formattedDecimal)

        val rAns = ScientificCalculatorEngine.evaluate("2 * ans", lastAns = 1.5)
        assertEquals("3", rAns.formattedDecimal)

        assertTrue(ScientificCalculatorEngine.evaluate("12 / 0").isError)
        assertTrue(ScientificCalculatorEngine.evaluate("sqrt(-9)").isError)
    }

    @Test
    fun gemsAndStreakFreezes_enforcesStrictMax2AndFrozenInIceThawing() {
        val units = buildMockCurriculum()
        var snap = UserProgressSnapshot(gems = 350, streakFreezes = 1)

        val (afterFirstBuy, bought1) = ProgressStore.applyBuyStreakFreeze(snap)
        assertTrue(bought1)
        assertEquals(2, afterFirstBuy.streakFreezes)
        assertEquals(250, afterFirstBuy.gems)

        val (afterSecondBuy, bought2) = ProgressStore.applyBuyStreakFreeze(afterFirstBuy)
        assertFalse(bought2)
        assertEquals(2, afterSecondBuy.streakFreezes)

        snap = afterSecondBuy
        for (day in 100L..105L) {
            snap = ProgressStore.applyLessonCompletion(
                snap, units, day, "u1_l1", 1, stars = 3, accuracy = 0.95f, minutesSpent = 10, xpEarned = 30
            )
        }
        assertEquals(6, snap.currentStreak)
        assertEquals(2, snap.streakFreezes)

        val frozenDay107 = ProgressStore.normalizeForDay(snap, 107L)
        assertEquals(6, frozenDay107.currentStreak)
        assertEquals(1, frozenDay107.streakFreezes)
        assertTrue(frozenDay107.isMiloFrozen)

        val thawed = ProgressStore.applyLessonCompletion(
            frozenDay107, units, 107L, "u1_l2", 1, stars = 3, accuracy = 1.0f, minutesSpent = 10, xpEarned = 35
        )
        assertFalse(thawed.isMiloFrozen)
        assertEquals(7, thawed.currentStreak)
    }

    @Test
    fun tripMode_protectsStreakAcrossVacationWithoutConsumingFreezesAndExpiresCleanly() {
        val units = buildMockCurriculum()
        var snap = UserProgressSnapshot(gems = 150, streakFreezes = 2)
        snap = ProgressStore.applyLessonCompletion(snap, units, 200L, "u1_l1", 1, 3, 1.0f, 10, 30)

        snap = ProgressStore.applyTripMode(snap, todayEpochDay = 200L, enabled = true, durationDays = 5)
        val midTrip = ProgressStore.normalizeForDay(snap, 204L)
        assertEquals(1, midTrip.currentStreak)
        assertEquals(2, midTrip.streakFreezes)
        assertFalse(midTrip.isMiloFrozen)

        val backFromTrip = ProgressStore.applyLessonCompletion(midTrip, units, 205L, "u1_l2", 1, 3, 1.0f, 10, 30)
        assertEquals(2, backFromTrip.currentStreak)

        val postTrip = ProgressStore.normalizeForDay(backFromTrip, 206L)
        assertFalse(postTrip.tripModeEnabled)
        assertNull(postTrip.tripModeEndEpochDay)
    }

    @Test
    fun placementRemediationAndNotifications_verifyEndToEndContracts() {
        val units = buildMockCurriculum()
        val outcome = PlacementOutcome(
            scorePercent = 65,
            masteredUnitIds = setOf(1, 2),
            fastTrackedLessonIds = setOf("u3_l1", "u3_l2"),
            focusUnitIds = setOf(3, 4),
            focusLessonIds = setOf("u3_l3", "u3_l4", "u4_l1")
        )
        var snap = ProgressStore.applyPlacementOutcome(
            UserProgressSnapshot(), units, 20793L, outcome, 12, 105
        )
        assertTrue(snap.hasCompletedPlacement)
        assertEquals(3, snap.completedLessonStars["u1_l1"])
        assertEquals(2, snap.completedLessonStars["u3_l1"])

        snap = ProgressStore.applyMilestonesAttempt(
            snap, units, 20920L, 100, emptySet(), emptySet(), mapOf(3 to 1.0f), 14, 120
        )
        assertEquals(100, snap.bestMilestonesPercent)
        assertTrue(snap.focusLessonIds.isEmpty())

        assertTrue(DailyReminderWorker.shouldPostReminder(true, 0, 10))
        assertFalse(DailyReminderWorker.shouldPostReminder(true, 10, 10))
        val evening = ZonedDateTime.of(2026, 12, 5, 20, 0, 0, 0, ZoneId.of("America/New_York"))
        assertEquals(105L * 60L * 1000L, ReminderScheduler.computeInitialDelayMillis(evening, 21, 45))
    }

    @Test
    fun schoolDirectoryAndVelocityPredictor_autoTriggerBreakTravelAndUpdateFinishDate() {
        assertEquals(6, SchoolDirectory.allSchools.size)
        val ecms = SchoolDirectory.getSchool("ecms")
        assertEquals("math_7_8", ecms.defaultCourseId)
        assertTrue(ecms.pathwayCourseIds.contains("wheeler_geometry"))
        val wheeler = SchoolDirectory.getSchool("wheeler_hs")
        assertEquals("wheeler_geometry", wheeler.defaultCourseId)
        assertTrue(wheeler.pathwayCourseIds.contains("wheeler_ap_calc"))

        val winterBreakDay = LocalDate.of(2026, 12, 24).toEpochDay()
        val snap = UserProgressSnapshot(
            activeCourseId = "math_7_8",
            selectedSchoolId = "ecms",
            autoSchoolBreakTravelEnabled = true,
            streakFreezes = 2
        )
        val units = buildMockCurriculum()
        val paceBreak = PacingCalculator.calculate(
            snapshot = snap,
            units = units,
            todayEpochDay = winterBreakDay
        )
        assertTrue(paceBreak.isAutoSchoolBreakTravel)
        assertTrue(paceBreak.isTripMode)
        assertNotNull(paceBreak.autoBreakReason)

        val schoolDay = LocalDate.of(2027, 1, 14).toEpochDay()
        val fastSnap = snap.copy(
            completedLessonStars = mapOf(
                "u1_l1" to 3,
                "u1_l2" to 3,
                "u2_l1" to 3,
                "u2_l2" to 3
            ),
            activeStudyEpochDays = setOf(schoolDay - 1, schoolDay)
        )
        val paceFast = PacingCalculator.calculate(
            snapshot = fastSnap,
            units = units,
            todayEpochDay = schoolDay
        )
        assertTrue(paceFast.lessonsPerDayVelocity >= 2.0f)
        assertTrue(paceFast.predictedDaysToFinish in 1..20)
    }
}
