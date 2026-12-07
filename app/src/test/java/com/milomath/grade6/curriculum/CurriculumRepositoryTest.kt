package com.milomath.grade6.curriculum

import com.milomath.grade6.model.Domain
import com.milomath.grade6.model.MathQuestion
import com.milomath.grade6.model.QuestionKind
import com.milomath.grade6.model.VisualToolType
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class CurriculumRepositoryTest {

    @Test
    fun allElevenUnitsAndFortyOneLessonsPresentWithOfficialCobbScope() {
        val units = CurriculumRepository.allUnits
        assertEquals(11, units.size)
        assertEquals((1..11).toList(), units.map { it.id })

        assertEquals(4, CurriculumRepository.getUnit(1)!!.lessons.size)
        assertEquals(4, CurriculumRepository.getUnit(2)!!.lessons.size)
        assertEquals(4, CurriculumRepository.getUnit(3)!!.lessons.size)
        assertEquals(4, CurriculumRepository.getUnit(4)!!.lessons.size)
        assertEquals(4, CurriculumRepository.getUnit(5)!!.lessons.size)
        assertEquals(4, CurriculumRepository.getUnit(6)!!.lessons.size)
        assertEquals(4, CurriculumRepository.getUnit(7)!!.lessons.size)
        assertEquals(4, CurriculumRepository.getUnit(8)!!.lessons.size)
        assertEquals(3, CurriculumRepository.getUnit(9)!!.lessons.size)
        assertEquals(4, CurriculumRepository.getUnit(10)!!.lessons.size)
        assertEquals(2, CurriculumRepository.getUnit(11)!!.lessons.size)

        assertEquals(41, CurriculumRepository.allLessons.size)

        units.forEach { unit ->
            assertEquals("Unit ${unit.id} must have 5 testOutQuestions", 5, unit.testOutQuestions.size)
            assertEquals("Unit ${unit.id} must have 8 miniTestQuestions", 8, unit.miniTestQuestions.size)
        }

        assertEquals(VisualToolType.RATIO_TAPE, CurriculumRepository.getUnit(3)!!.visualType)
        assertEquals(VisualToolType.RATIO_TAPE, CurriculumRepository.getUnit(4)!!.visualType)
        assertEquals(VisualToolType.EXPRESSION_TILES, CurriculumRepository.getUnit(5)!!.visualType)
        assertEquals(VisualToolType.BALANCE_SCALE, CurriculumRepository.getUnit(6)!!.visualType)
        assertEquals(VisualToolType.POLYGON_NET, CurriculumRepository.getUnit(7)!!.visualType)
        assertEquals(VisualToolType.INTEGER_NUMBER_LINE, CurriculumRepository.getUnit(8)!!.visualType)
        assertEquals(VisualToolType.COORDINATE_PLANE, CurriculumRepository.getUnit(9)!!.visualType)
        assertEquals(VisualToolType.DOT_PLOT_MEAN, CurriculumRepository.getUnit(10)!!.visualType)

        assertNull(CurriculumRepository.getUnit(99))
        assertNull(CurriculumRepository.getLesson("missing_lesson"))
        assertNotNull(CurriculumRepository.getLesson("u3_l4"))
        assertNotNull(CurriculumRepository.getLesson("u10_l4"))
    }

    @Test
    fun allFortyOneLessonsHaveIxlLinksWatchExamplesMiloTipsAndPretests() {
        val seenIds = mutableSetOf<String>()

        CurriculumRepository.allUnits.forEach { unit ->
            val lessonQuestionPrompts = mutableSetOf<String>()

            unit.lessons.forEach { lesson ->
                assertTrue("Lesson ${lesson.id} must have non-empty ixlSkillName", lesson.ixlSkillName.isNotBlank())
                assertTrue(
                    "Lesson ${lesson.id} ixlUrl must start with https://www.ixl.com/",
                    lesson.ixlUrl.startsWith("https://www.ixl.com/")
                )
                assertTrue("Lesson ${lesson.id} must have non-empty miloTipSpeech", lesson.miloTipSpeech.isNotBlank())
                assertTrue("Lesson ${lesson.id} must have non-empty watchExampleTitle", lesson.watchExampleTitle.isNotBlank())
                assertTrue(
                    "Lesson ${lesson.id} must have >= 3 watchExampleSteps",
                    lesson.watchExampleSteps.size >= 3
                )
                lesson.watchExampleSteps.forEach { ws ->
                    assertTrue(ws.mathLine.isNotBlank())
                    assertTrue(ws.coachSpeech.isNotBlank())
                }

                assertTrue("Lesson ${lesson.id} must have 2-3 teachSteps", lesson.teachSteps.size in 2..3)
                assertEquals("Lesson ${lesson.id} must have 3 pretestQuestions", 3, lesson.pretestQuestions.size)
                assertTrue("Lesson ${lesson.id} must have >= 5 practiceQuestions", lesson.practiceQuestions.size >= 5)

                lesson.pretestQuestions.forEach { pq -> validateQuestionIntegrity(pq, seenIds) }
                val coreLessonQs = listOf(lesson.guidedQuestion) + lesson.practiceQuestions
                coreLessonQs.forEach { q ->
                    validateQuestionIntegrity(q, seenIds)
                    lessonQuestionPrompts.add(q.prompt)
                }
            }

            unit.testOutQuestions.forEach { q ->
                validateQuestionIntegrity(q, seenIds)
                assertFalse(
                    "Test-out question ${q.id} should be distinct from lesson prompts",
                    q.prompt in lessonQuestionPrompts
                )
            }
            unit.miniTestQuestions.forEach { q -> validateQuestionIntegrity(q, seenIds) }
        }

        CurriculumRepository.buildInitialPlacementTest().forEach { q ->
            validateQuestionIntegrity(q, seenIds)
        }
    }

    @Test
    fun weakSpotPracticeWeakLessonsAndUnlimitedModeOverOneHundredConsecutiveQuestions() {
        val weakLessons = CurriculumRepository.getWeakLessons(
            lessonAccuracy = mapOf("u3_l4" to 0.35f, "u1_l1" to 0.96f),
            focusLessonIds = setOf("u6_l2"),
            completedLessonStars = mapOf("u1_l1" to 3, "u4_l3" to 1)
        )
        val weakIds = weakLessons.map { it.id }
        assertTrue("u3_l4" in weakIds)
        assertTrue("u6_l2" in weakIds)
        assertTrue("u4_l3" in weakIds)
        assertFalse("Mastered u1_l1 should not appear in weak lessons", "u1_l1" in weakIds)
        assertEquals("Lowest accuracy u3_l4 should rank first", "u3_l4", weakIds.first())

        val weakPractice = CurriculumRepository.buildWeakSpotPractice(
            lessonAccuracy = mapOf("u3_l4" to 0.35f),
            unitAccuracy = mapOf(3 to 0.40f, 1 to 0.98f),
            focusLessonIds = setOf("u3_l4"),
            focusUnitIds = setOf(3),
            count = 10
        )
        assertEquals(10, weakPractice.size)
        assertEquals(10, weakPractice.map { it.id }.toSet().size)
        assertTrue("Weak spot practice should emphasize Unit 3", weakPractice.count { it.unitId == 3 } >= 5)

        // Verify 120 consecutive nextUnlimitedQuestion calls on a single unit (Unit 3: Ratios) never run dry!
        val usedRatioIds = mutableSetOf<String>()
        for (i in 0 until 120) {
            val q = CurriculumRepository.nextUnlimitedQuestion(
                unitFilter = 3,
                weakUnitIds = emptySet(),
                excludeIds = usedRatioIds,
                seedCounter = i
            )
            assertEquals("Unit filter 3 must return Unit 3 questions", 3, q.unitId)
            validateQuestionIntegrity(q, usedRatioIds)
        }
        assertEquals(120, usedRatioIds.size)

        // Verify weak-spot (-1) and all-unit (null) filters across 60 more consecutive calls
        val usedMixedIds = mutableSetOf<String>()
        for (i in 0 until 60) {
            val filter = if (i < 30) -1 else null
            val q = CurriculumRepository.nextUnlimitedQuestion(
                unitFilter = filter,
                weakUnitIds = setOf(4, 9),
                excludeIds = usedMixedIds,
                seedCounter = i
            )
            if (filter == -1) {
                assertTrue("Weak filter -1 should draw from weakUnitIds {4, 9}", q.unitId in setOf(4, 9))
            } else {
                assertTrue(q.unitId in 1..10)
            }
            validateQuestionIntegrity(q, usedMixedIds)
        }
        assertEquals(60, usedMixedIds.size)
    }

    @Test
    fun initialPlacementTestAndRemediationAndTargetedMilestonesWork() {
        val placement = CurriculumRepository.buildInitialPlacementTest()
        assertEquals(20, placement.size)

        val results = placement.associate { q ->
            val isCorrect = when (q.unitId) {
                1, 3 -> true
                4 -> q.id.endsWith("q1")
                else -> false
            }
            q.id to isCorrect
        }

        val outcome = CurriculumRepository.evaluatePlacementResults(results)
        assertEquals(25, outcome.scorePercent)
        assertEquals(setOf(1, 3), outcome.masteredUnitIds)
        assertEquals(setOf("u4_l1", "u4_l2"), outcome.fastTrackedLessonIds)
        assertEquals(setOf("u4_l3", "u4_l4"), outcome.focusLessonIds)
        assertTrue(4 in outcome.focusUnitIds)
        assertTrue(2 in outcome.focusUnitIds)

        val remLessons = CurriculumRepository.buildRemediationLessons(
            missedLessonIds = setOf("u3_l4", "u6_l2"),
            missedUnitIds = setOf(3, 6, 7, 9, 10)
        )
        assertEquals(4, remLessons.size)
        assertTrue(remLessons.any { it.id == "u3_l4" })

        val targeted = CurriculumRepository.buildTargetedMilestonesExam(
            focusUnitIds = setOf(3, 4),
            questionCount = 20
        )
        assertEquals(20, targeted.size)
        val focusCount = targeted.count {
            it.unitId in setOf(3, 4) ||
                (it.unitId == 11 && CurriculumRepository.getLesson(it.lessonId)?.unitId in setOf(3, 4))
        }
        assertTrue(focusCount in 10..14)
    }

    @Test
    fun weeklyCumulativeQuizAndStandardMilestonesBlueprintAndAnswerCheckerWork() {
        val weighted = CurriculumRepository.buildWeeklyCumulativeQuiz(
            unlockedOrCompletedUnits = setOf(1, 3),
            unitAccuracy = mapOf(1 to 0.98f, 3 to 0.30f),
            unitLastPracticedEpochDay = mapOf(1 to 20900L, 3 to 20875L),
            todayEpochDay = 20900L,
            count = 8
        )
        assertTrue(weighted.count { it.unitId == 3 } > weighted.count { it.unitId == 1 })

        val exam1 = CurriculumRepository.buildMilestonesPracticeExam(20)
        assertEquals(20, exam1.size)
        assertEquals(10, exam1.count { it.domain == Domain.NUMERICAL_REASONING })
        assertEquals(8, exam1.count { it.domain == Domain.PATTERNING_ALGEBRAIC })
        assertEquals(2, exam1.count { it.domain == Domain.GEOMETRIC_SPATIAL })
        assertTrue(exam1.count { it.kind == QuestionKind.MULTI_PART } >= 3)

        val halfQ = numQ("chk_half", 2, "u2_l2", "6.NR.1", Domain.NUMERICAL_REASONING, "Half", "0.5", "h1", "h2", listOf("a", "b", "c", "d"))
        assertTrue(CurriculumRepository.checkAnswer(halfQ, ".5"))
        assertTrue(CurriculumRepository.checkAnswer(halfQ, "1/2"))
        assertTrue(CurriculumRepository.checkAnswer(halfQ, "2/4"))
        assertTrue(CurriculumRepository.checkAnswer(halfQ.copy(correctAnswer = "5"), "x = 5"))

        val coord = coordQ("chk_coord", 9, "u9_l1", "6.PAR.8", "Plot", "-3,4", "h1", "h2", listOf("a", "b", "c", "d"))
        assertTrue(CurriculumRepository.checkAnswer(coord, "(-3, 4)"))
        assertFalse(CurriculumRepository.checkAnswer(coord, "4,-3"))

        val ineq = ineqQ("chk_ineq", 6, "u6_l3", "6.PAR.7", "Graph", "x <= -2", "h1", "h2", listOf("a", "b", "c", "d"))
        assertTrue(CurriculumRepository.checkAnswer(ineq, "x ≤ −2"))
        assertTrue(CurriculumRepository.checkAnswer(ineq, "-2 >= x"))
    }

    @Test
    fun allSeventeenCoursesUseDirectIxlLinksUniqueUnitIdsAndCalculatorRules() {
        val allCourses = CourseCatalog.allCourses
        assertEquals(17, allCourses.size)
        val seenUnitIds = mutableSetOf<Int>()

        allCourses.forEach { course ->
            val courseUnits = CurriculumRepository.getUnitsForCourse(course.id)
            assertTrue("Course ${course.id} must have units", courseUnits.isNotEmpty())
            courseUnits.forEach { unit ->
                assertTrue("Duplicate unit ID ${unit.id} in ${course.id}", seenUnitIds.add(unit.id))
                unit.lessons.forEach { lesson ->
                    assertFalse(
                        "Lesson ${lesson.id} must not use /search?q= URL: ${lesson.ixlUrl}",
                        lesson.ixlUrl.contains("/search?q=")
                    )
                    assertTrue(
                        "Lesson ${lesson.id} must have valid HTTPS URL: ${lesson.ixlUrl}",
                        lesson.ixlUrl.startsWith("https://")
                    )
                    assertEquals(3, lesson.pretestQuestions.size)
                }
            }
        }

        // No-calculator enforcement on mental/fluency Grade 6 skills & elementary courses
        assertFalse(CurriculumRepository.getLesson("u1_l1")!!.allowCalculator)
        assertFalse(CurriculumRepository.getLesson("u1_l2")!!.allowCalculator)
        assertFalse(CurriculumRepository.getLesson("u2_l1")!!.allowCalculator)
        assertFalse(CurriculumRepository.getLesson("u8_l1")!!.allowCalculator)
        assertTrue(CurriculumRepository.getUnitsForCourse("kindergarten").all { u -> u.lessons.all { !it.allowCalculator } })
        assertTrue(CurriculumRepository.getUnitsForCourse("grade_5").all { u -> u.lessons.all { !it.allowCalculator } })
    }

    private fun validateQuestionIntegrity(q: MathQuestion, seenIds: MutableSet<String>) {
        assertTrue("Duplicate question ID: ${q.id}", seenIds.add(q.id))
        assertTrue("Blank prompt in ${q.id}", q.prompt.isNotBlank())
        assertTrue("Blank hint1 in ${q.id}", q.hint1.isNotBlank())
        assertTrue("Blank hint2 in ${q.id}", q.hint2.isNotBlank())
        assertEquals(
            "Question ${q.id} should have 4 Show-Me-How explanation lines",
            4,
            q.stepByStepExplanation.size
        )
        assertTrue(q.stepByStepExplanation.all { it.isNotBlank() })

        when (q.kind) {
            QuestionKind.MULTIPLE_CHOICE -> {
                assertTrue("MCQ ${q.id} must have >= 4 choices", q.choices.size >= 4)
                assertTrue(
                    "MCQ ${q.id} correctAnswer '${q.correctAnswer}' missing from choices ${q.choices}",
                    q.correctAnswer in q.choices
                )
                assertTrue(CurriculumRepository.checkAnswer(q, q.correctAnswer))
            }
            QuestionKind.MULTI_PART -> {
                assertEquals("MULTI_PART ${q.id} should be worth 2 points", 2, q.points)
                assertTrue(q.correctAnswer in q.choices)
                assertNotNull(q.secondaryPrompt)
                assertNotNull(q.secondaryCorrectAnswer)
                assertTrue(q.secondaryCorrectAnswer in q.secondaryChoices)
                assertTrue(CurriculumRepository.checkAnswer(q, q.correctAnswer, q.secondaryCorrectAnswer))
            }
            else -> {
                assertTrue(
                    "Question ${q.id} failed checkAnswer on its own correctAnswer '${q.correctAnswer}'",
                    CurriculumRepository.checkAnswer(q, q.correctAnswer)
                )
            }
        }
    }
}
