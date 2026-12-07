package com.milomath.grade6.curriculum

import com.milomath.grade6.model.Domain
import com.milomath.grade6.model.LessonSpec
import com.milomath.grade6.model.MathQuestion
import com.milomath.grade6.model.PlacementOutcome
import com.milomath.grade6.model.QuestionKind
import com.milomath.grade6.model.UnitSpec
import java.util.concurrent.atomic.AtomicLong
import kotlin.math.abs
import kotlin.math.roundToInt
import kotlin.random.Random

/**
 * Authoritative Cobb County School District (East Cobb Middle School, Marietta, GA) /
 * Georgia K-12 Grade 6 Mathematics curriculum repository, Watch-First worked examples,
 * IXL skill links, Weak-Spot Smart Coach, Endless Unlimited Mode, and GMAS engine.
 */
object CurriculumRepository {

    private val examGenerationCounter = AtomicLong(1L)

    val allUnits: List<UnitSpec> = listOf(
        Unit01WholeNumbers.unit,
        Unit02FractionsDecimals.unit,
        Unit03Ratios.unit,
        Unit04RatesPercentages.unit,
        Unit05Expressions.unit,
        Unit06EquationsInequalities.unit,
        Unit07Geometry.unit,
        Unit08Integers.unit,
        Unit09CoordinatePlane.unit,
        Unit10Statistics.unit,
        Unit11MilestonesCapstone.unit
    ).map(::distributeUnitChoicePositions)

    val allLessons: List<LessonSpec> = allUnits.flatMap { it.lessons }

    private val courseUnitsMap: Map<String, List<UnitSpec>> by lazy {
        CourseCatalog.allCourses.associate { course ->
            val raw = when (course.id) {
                "grade_6" -> allUnits
                "kindergarten", "grade_1_2", "grade_3_4", "grade_5" ->
                    ElementaryCourses.unitsForCourse(course.id).map(::distributeUnitChoicePositions)
                "grade_7", "grade_8", "math_6_7", "math_7_8", "enhanced_algebra" ->
                    MiddleAcceleratedCourses.unitsForCourse(course.id).map(::distributeUnitChoicePositions)
                "wheeler_geometry", "wheeler_adv_algebra", "wheeler_precalc", "wheeler_ap_calc", "ap_stats" ->
                    WheelerHighSchoolCourses.unitsForCourse(course.id).map(::distributeUnitChoicePositions)
                "college_linear_alg", "college_multivar_calc", "college_diff_eq", "mathematician_analysis" ->
                    CollegeMathematicianCourses.unitsForCourse(course.id).map(::distributeUnitChoicePositions)
                else -> allUnits
            }
            course.id to raw
        }
    }

    private val allCoursesUnits: List<UnitSpec> by lazy {
        courseUnitsMap.values.flatten()
    }

    private val unitsById: Map<Int, UnitSpec> by lazy {
        allCoursesUnits.associateBy { it.id }
    }

    private val lessonsById: Map<String, LessonSpec> by lazy {
        allCoursesUnits.flatMap { it.lessons }.associateBy { it.id }
    }

    private val placementQuestions: List<MathQuestion> =
        PlacementDiagnosticBank.rawQuestions.map { q ->
            val noCalcUnit = q.unitId in setOf(1, 2, 8)
            normalizeQuestion(if (noCalcUnit) q.copy(allowCalculator = false) else q)
        }

    private val questionUnitLookup: Map<String, Int> by lazy {
        buildMap {
            placementQuestions.forEach { put(it.id, it.unitId) }
            allCoursesUnits.forEach { unit ->
                unit.lessons.forEach { lesson ->
                    lesson.pretestQuestions.forEach { put(it.id, it.unitId) }
                    put(lesson.guidedQuestion.id, lesson.guidedQuestion.unitId)
                    lesson.practiceQuestions.forEach { put(it.id, it.unitId) }
                }
                unit.testOutQuestions.forEach { put(it.id, it.unitId) }
                unit.miniTestQuestions.forEach { put(it.id, it.unitId) }
            }
        }
    }

    fun getUnitsForCourse(courseId: String = "grade_6"): List<UnitSpec> =
        courseUnitsMap[courseId] ?: allUnits

    fun getUnit(unitId: Int): UnitSpec? = unitsById[unitId]

    fun getLesson(lessonId: String): LessonSpec? = lessonsById[lessonId]

    /**
     * Returns the diagnostic Starting Placement Test for [courseId] (20 Qs for Grade 6;
     * up to 20 Qs across all core units for any selected course).
     */
    fun buildInitialPlacementTest(courseId: String = "grade_6"): List<MathQuestion> {
        if (courseId == "grade_6") return placementQuestions
        val units = getUnitsForCourse(courseId)
        val picked = mutableListOf<MathQuestion>()
        units.forEach { unit ->
            val pool = unit.lessons.flatMap { listOf(it.guidedQuestion) + it.practiceQuestions + it.pretestQuestions }
            pool.take(3).forEachIndexed { idx, q ->
                picked += q.copy(id = "place_${courseId}_u${unit.id}_$idx")
            }
        }
        return picked.take(20)
    }

    /**
     * Evaluates the Starting Placement Test across [courseId]'s core units.
     */
    fun evaluatePlacementResults(
        resultsByQuestionId: Map<String, Boolean>,
        courseId: String = "grade_6"
    ): PlacementOutcome {
        val units = getUnitsForCourse(courseId)
        val coreUnitIds = units.map { it.id }
        val masteredUnits = linkedSetOf<Int>()
        val fastTrackedLessons = linkedSetOf<String>()
        val focusUnits = linkedSetOf<Int>()
        val focusLessons = linkedSetOf<String>()
        val zeroScoreUnits = mutableListOf<Int>()

        val coursePlacement = buildInitialPlacementTest(courseId)
        var totalCorrect = 0
        for (unit in units) {
            val unitId = unit.id
            if (courseId == "grade_6" && unitId == 11) continue
            val defaultPool = coursePlacement.filter { it.unitId == unitId }
            val customEntriesForUnit = resultsByQuestionId.entries.filter { (qId, _) ->
                resolveUnitIdForQuestionId(qId) == unitId
            }

            val correctInUnit = if (customEntriesForUnit.isNotEmpty() &&
                customEntriesForUnit.none { (qId, _) -> defaultPool.any { it.id == qId } }
            ) {
                customEntriesForUnit.count { it.value }
            } else {
                defaultPool.count { resultsByQuestionId[it.id] == true }
            }
            val expectedCount = defaultPool.size.coerceAtLeast(2)

            totalCorrect += correctInUnit

            when {
                correctInUnit >= expectedCount -> {
                    masteredUnits.add(unitId)
                }
                correctInUnit >= 1 -> {
                    val splitIdx = (unit.lessons.size / 2).coerceAtLeast(1)
                    unit.lessons.take(splitIdx).forEach { fastTrackedLessons.add(it.id) }
                    unit.lessons.drop(splitIdx).forEach { focusLessons.add(it.id) }
                    focusUnits.add(unitId)
                }
                else -> {
                    zeroScoreUnits.add(unitId)
                    if (unitId in coreUnitIds.take(4)) {
                        focusUnits.add(unitId)
                    }
                }
            }
        }

        if (focusUnits.isEmpty() && zeroScoreUnits.isNotEmpty() && masteredUnits.isNotEmpty()) {
            focusUnits.add(zeroScoreUnits.first())
        }

        val denominator = if (resultsByQuestionId.isNotEmpty() &&
            resultsByQuestionId.keys.none { k -> coursePlacement.any { it.id == k } }
        ) {
            resultsByQuestionId.size.coerceAtLeast(1)
        } else {
            coursePlacement.size.coerceAtLeast(1)
        }
        val rawCorrectCount = if (denominator == coursePlacement.size) {
            totalCorrect
        } else {
            resultsByQuestionId.values.count { it }
        }
        val scorePct = ((rawCorrectCount * 100.0) / denominator.toDouble()).roundToInt().coerceIn(0, 100)

        return PlacementOutcome(
            scorePercent = scorePct,
            masteredUnitIds = masteredUnits,
            fastTrackedLessonIds = fastTrackedLessons,
            focusUnitIds = focusUnits,
            focusLessonIds = focusLessons
        )
    }

    /**
     * Returns up to 4 focused [LessonSpec]s matching [missedLessonIds] (falling back to key lessons
     * from [missedUnitIds]) ordered in natural curriculum sequence.
     */
    fun buildRemediationLessons(
        missedLessonIds: Set<String>,
        missedUnitIds: Set<Int>,
        courseId: String = "grade_6"
    ): List<LessonSpec> {
        val chosen = LinkedHashMap<String, LessonSpec>()
        val courseUnits = getUnitsForCourse(courseId)
        val courseUnitMap = courseUnits.associateBy { it.id }

        val directLessons = missedLessonIds
            .mapNotNull { lessonsById[it] }
            .sortedWith(compareBy<LessonSpec> { it.unitId }.thenBy { it.orderIndex })

        for (lesson in directLessons) {
            if (chosen.size >= 4) break
            chosen[lesson.id] = lesson
        }

        if (chosen.size < 4 && missedUnitIds.isNotEmpty()) {
            val sortedUnits = missedUnitIds.sorted()
            for (uId in sortedUnits) {
                if (chosen.size >= 4) break
                if (chosen.values.any { it.unitId == uId }) continue
                val unit = courseUnitMap[uId] ?: unitsById[uId] ?: continue
                val keyLesson = unit.lessons.lastOrNull() ?: unit.lessons.firstOrNull()
                if (keyLesson != null) {
                    chosen[keyLesson.id] = keyLesson
                }
            }
            if (chosen.size < 4) {
                for (uId in sortedUnits) {
                    if (chosen.size >= 4) break
                    val unit = courseUnitMap[uId] ?: unitsById[uId] ?: continue
                    for (lesson in unit.lessons) {
                        if (chosen.size >= 4) break
                        chosen.putIfAbsent(lesson.id, lesson)
                    }
                }
            }
        }

        if (chosen.isEmpty() && courseUnits.isNotEmpty()) {
            courseUnits.first().lessons.firstOrNull()?.let { chosen[it.id] = it }
        }

        return chosen.values
            .sortedWith(compareBy<LessonSpec> { it.unitId }.thenBy { it.orderIndex })
            .take(4)
    }

    /**
     * Identifies lessons where the student needs coaching based on [lessonAccuracy] (< 85%),
     * explicit [focusLessonIds], or < 3 stars in [completedLessonStars], ordered worst-first.
     */
    fun getWeakLessons(
        lessonAccuracy: Map<String, Float>,
        focusLessonIds: Set<String>,
        completedLessonStars: Map<String, Int>,
        courseId: String = "grade_6"
    ): List<LessonSpec> {
        data class ScoredLesson(val lesson: LessonSpec, val priorityScore: Float)

        val courseUnits = getUnitsForCourse(courseId)
        val courseLessons = courseUnits.flatMap { it.lessons }

        val candidates = mutableListOf<ScoredLesson>()
        for (lesson in courseLessons) {
            if (courseId == "grade_6" && lesson.unitId == 11) continue
            val rawAcc = lessonAccuracy[lesson.id]
            val normAcc = rawAcc?.let { if (it > 1f) (it / 100f).coerceIn(0f, 1f) else it.coerceIn(0f, 1f) }
            val stars = completedLessonStars[lesson.id]
            val inFocus = lesson.id in focusLessonIds

            val isLowAcc = normAcc != null && normAcc < 0.85f
            val isLowStars = stars != null && stars in 1..2

            if (inFocus || isLowAcc || isLowStars) {
                var score = 0f
                if (isLowAcc && normAcc != null) score += (1.0f - normAcc) * 100f
                if (inFocus) score += 40f
                if (stars == 1) score += 30f else if (stars == 2) score += 15f
                candidates.add(ScoredLesson(lesson, score))
            }
        }

        if (candidates.isNotEmpty()) {
            return candidates
                .sortedWith(
                    compareByDescending<ScoredLesson> { it.priorityScore }
                        .thenBy { it.lesson.unitId }
                        .thenBy { it.lesson.orderIndex }
                )
                .map { it.lesson }
                .take(8)
        }

        if (courseId == "grade_6") {
            return listOfNotNull(
                lessonsById["u3_l1"],
                lessonsById["u2_l2"],
                lessonsById["u6_l1"]
            )
        }
        return courseLessons.take(3)
    }

    /**
     * Builds a targeted Weak-Spot Practice set prioritizing low-accuracy lessons & units.
     */
    fun buildWeakSpotPractice(
        lessonAccuracy: Map<String, Float>,
        unitAccuracy: Map<Int, Float>,
        focusLessonIds: Set<String>,
        focusUnitIds: Set<Int>,
        count: Int = 10,
        courseId: String = "grade_6"
    ): List<MathQuestion> {
        if (count <= 0) return emptyList()

        val serial = examGenerationCounter.getAndIncrement()
        val rng = Random(System.nanoTime() xor serial)
        val courseUnits = getUnitsForCourse(courseId)
        val validUnitIds = courseUnits.map { it.id }.toSet()

        val weakLessons = getWeakLessons(
            lessonAccuracy = lessonAccuracy,
            focusLessonIds = focusLessonIds,
            completedLessonStars = emptyMap(),
            courseId = courseId
        )

        val weakUnitSet = buildSet {
            addAll(focusUnitIds.filter { it in validUnitIds })
            unitAccuracy.forEach { (uId, raw) ->
                val norm = if (raw > 1f) raw / 100f else raw
                if (uId in validUnitIds && norm < 0.85f) add(uId)
            }
            weakLessons.forEach { add(it.unitId) }
            if (isEmpty()) {
                if (courseId == "grade_6") {
                    add(3); add(2); add(6)
                } else {
                    addAll(courseUnits.take(3).map { it.id })
                }
            }
        }

        val chosen = LinkedHashMap<String, MathQuestion>()

        for (lesson in weakLessons) {
            val lessonPool = (listOf(lesson.guidedQuestion) + lesson.practiceQuestions + lesson.pretestQuestions)
                .shuffled(rng)
            for (q in lessonPool.take(3)) {
                if (chosen.size >= (count * 0.7f).roundToInt().coerceAtLeast(1)) break
                chosen.putIfAbsent(q.id, q)
            }
        }

        if (courseId == "grade_6") {
            val weakUnitList = weakUnitSet.filter { it in 1..10 }.ifEmpty { listOf(3, 2, 6) }
            var procIdx = 0
            while (chosen.size < count && procIdx < count * 2) {
                val uId = weakUnitList[procIdx % weakUnitList.size]
                val pq = UnlimitedQuestionGenerator.generateProceduralForUnit(
                    unitId = uId,
                    rng = rng,
                    uniqueSuffix = "ws_${serial}_$procIdx"
                )
                chosen.putIfAbsent(pq.id, pq)
                procIdx++
            }
        } else {
            val extraPool = courseUnits
                .filter { it.id in weakUnitSet }
                .flatMap { u ->
                    u.lessons.flatMap { listOf(it.guidedQuestion) + it.practiceQuestions + it.pretestQuestions } +
                        u.miniTestQuestions
                }.shuffled(rng)
            for (q in extraPool) {
                if (chosen.size >= count) break
                chosen.putIfAbsent(q.id, q)
            }
            val fallbackAll = courseUnits.flatMap { u -> u.lessons.flatMap { it.practiceQuestions } }.shuffled(rng)
            for (q in fallbackAll) {
                if (chosen.size >= count) break
                chosen.putIfAbsent(q.id, q)
            }
        }

        return chosen.values.toList().take(count).shuffled(rng)
    }

    /**
     * Endless Rapid-Fire Unlimited Mode stream across any course & unit filter.
     */
    fun nextUnlimitedQuestion(
        unitFilter: Int? = null,
        weakUnitIds: Set<Int> = emptySet(),
        excludeIds: Set<String> = emptySet(),
        seedCounter: Int = 0,
        courseId: String = "grade_6"
    ): MathQuestion {
        val courseUnits = getUnitsForCourse(courseId)
        val validIds = courseUnits.map { it.id }

        val targetUnits: List<Int> = when {
            unitFilter != null && unitFilter in validIds -> listOf(unitFilter)
            unitFilter == -1 -> weakUnitIds.filter { it in validIds }.sorted().ifEmpty { validIds }
            else -> if (courseId == "grade_6") (1..10).toList() else validIds
        }

        val rng = Random(
            (seedCounter.toLong() * -7046029254386353131L) xor
                (excludeIds.size.toLong() * 0x5DEECE66DL) xor
                (unitFilter?.toLong() ?: 97L)
        )

        val curatedPool = targetUnits.flatMap { uId ->
            val u = unitsById[uId] ?: return@flatMap emptyList()
            buildList {
                u.lessons.forEach { lesson ->
                    add(lesson.guidedQuestion)
                    addAll(lesson.practiceQuestions)
                    addAll(lesson.pretestQuestions)
                }
                addAll(u.miniTestQuestions)
                addAll(u.testOutQuestions)
            }
        }

        val unseenCurated = curatedPool.filter { it.id !in excludeIds }
        if (unseenCurated.isNotEmpty() && (courseId != "grade_6" || seedCounter % 2 == 0)) {
            return unseenCurated[rng.nextInt(unseenCurated.size)]
        }

        if (courseId == "grade_6") {
            val proceduralUnits = targetUnits.map { if (it == 11) (rng.nextInt(10) + 1) else it }
            var attempt = 0
            while (true) {
                val chosenUnit = proceduralUnits[(seedCounter.coerceAtLeast(0) + attempt) % proceduralUnits.size]
                val suffix = "${seedCounter}_${excludeIds.size}_$attempt"
                val generated = UnlimitedQuestionGenerator.generateProceduralForUnit(
                    unitId = chosenUnit,
                    rng = rng,
                    uniqueSuffix = suffix
                )
                if (generated.id !in excludeIds) {
                    return generated
                }
                attempt++
            }
        }

        // For non-Grade-6 courses once curated items have cycled, synthesize fresh variations
        val basePool = curatedPool.ifEmpty {
            allUnits.first().lessons.first().practiceQuestions
        }
        val base = basePool[(seedCounter.coerceAtLeast(0) + excludeIds.size) % basePool.size]
        return base.copy(id = "${base.id}_unlim_${seedCounter}_${excludeIds.size}")
    }

    /**
     * Builds a targeted Practice Exam prioritizing [focusUnitIds].
     */
    fun buildTargetedMilestonesExam(
        focusUnitIds: Set<Int>,
        questionCount: Int = 20,
        courseId: String = "grade_6"
    ): List<MathQuestion> {
        if (questionCount <= 0) return emptyList()
        if (courseId != "grade_6") {
            val courseUnits = getUnitsForCourse(courseId)
            val validFocus = focusUnitIds.filter { id -> courseUnits.any { it.id == id } }.toSet()
            val allQ = courseUnits.flatMap { u ->
                u.lessons.flatMap { listOf(it.guidedQuestion) + it.practiceQuestions + it.pretestQuestions } +
                    u.miniTestQuestions
            }.distinctBy { it.id }
            val rng = Random(System.nanoTime() xor examGenerationCounter.getAndIncrement())
            val focusPool = allQ.filter { it.unitId in validFocus }.shuffled(rng)
            val otherPool = allQ.filter { it.unitId !in validFocus }.shuffled(rng)
            val picked = (focusPool.take((questionCount * 0.6f).roundToInt()) + otherPool).distinctBy { it.id }.take(questionCount)
            return picked.shuffled(rng)
        }

        val validFocusUnits = focusUnitIds.filter { it in 1..10 }.toSet()
        if (validFocusUnits.isEmpty()) {
            return buildMilestonesPracticeExam(questionCount, courseId)
        }

        val serial = examGenerationCounter.getAndIncrement()
        val rng = Random(System.nanoTime() xor (serial * 0x9E3779B97F4A7C15UL.toLong()))
        val tag = "tgt$serial"

        val dynamicAll = DynamicGmasTemplates.generateAllDynamicQuestions(rng, tag)
            .map(::enrichExplanationSteps)

        val staticAll = allUnits.flatMap { unit ->
            buildList {
                unit.lessons.forEach { lesson ->
                    add(lesson.guidedQuestion)
                    addAll(lesson.practiceQuestions)
                    addAll(lesson.pretestQuestions)
                }
                addAll(unit.testOutQuestions)
                addAll(unit.miniTestQuestions)
            }
        }

        val focusTarget = (questionCount * 0.60f).roundToInt().coerceIn(1, questionCount)
        val retentionTarget = (questionCount - focusTarget).coerceAtLeast(0)

        val focusDynamic = dynamicAll.filter { it.unitId in validFocusUnits }.shuffled(rng)
        val focusStatic = staticAll.filter {
            it.unitId in validFocusUnits || (it.unitId == 11 && lessonsById[it.lessonId]?.unitId in validFocusUnits)
        }.shuffled(rng)

        val otherDynamic = dynamicAll.filter { it.unitId !in validFocusUnits }.shuffled(rng)
        val otherStatic = staticAll.filter { it.unitId !in validFocusUnits && it.unitId in 1..11 }.shuffled(rng)

        val chosen = LinkedHashMap<String, MathQuestion>()

        for (q in (focusDynamic + focusStatic)) {
            if (chosen.size >= focusTarget) break
            chosen.putIfAbsent(q.id, q)
        }

        val minMultiPart = minOf(3, questionCount)
        val multiNeeded = (minMultiPart - chosen.values.count { it.kind == QuestionKind.MULTI_PART }).coerceAtLeast(0)

        val retentionMulti = (otherDynamic + otherStatic).filter { it.kind == QuestionKind.MULTI_PART }
        var addedMulti = 0
        for (mp in retentionMulti) {
            if (addedMulti >= multiNeeded || chosen.size >= focusTarget + retentionTarget) break
            if (chosen.putIfAbsent(mp.id, mp) == null) {
                addedMulti++
            }
        }

        for (q in (otherDynamic + otherStatic)) {
            if (chosen.size >= questionCount) break
            chosen.putIfAbsent(q.id, q)
        }

        for (q in (focusStatic + staticAll.shuffled(rng))) {
            if (chosen.size >= questionCount) break
            chosen.putIfAbsent(q.id, q)
        }

        return chosen.values.toList().shuffled(rng)
    }

    /**
     * Builds a spaced-retrieval cumulative quiz across [unlockedOrCompletedUnits].
     */
    fun buildWeeklyCumulativeQuiz(
        unlockedOrCompletedUnits: Set<Int>,
        unitAccuracy: Map<Int, Float>,
        unitLastPracticedEpochDay: Map<Int, Long>,
        todayEpochDay: Long,
        count: Int = 8,
        courseId: String = "grade_6"
    ): List<MathQuestion> {
        if (count <= 0) return emptyList()

        val courseUnits = getUnitsForCourse(courseId)
        val defaultUnitId = courseUnits.firstOrNull()?.id ?: 1
        val activeUnitIds = unlockedOrCompletedUnits
            .filter { unitsById.containsKey(it) }
            .sorted()
            .ifEmpty { listOf(defaultUnitId) }

        val rng = Random(System.nanoTime() xor todayEpochDay)

        val unitWeights: Map<Int, Double> = activeUnitIds.associateWith { unitId ->
            val rawAcc = unitAccuracy[unitId]
            val normAcc = when {
                rawAcc == null -> 0.65f
                rawAcc > 1.0f -> (rawAcc / 100f).coerceIn(0f, 1f)
                else -> rawAcc.coerceIn(0f, 1f)
            }
            val weakness = (1.0f - normAcc).toDouble()

            val lastDay = unitLastPracticedEpochDay[unitId]
            val daysSincePractice = if (lastDay == null) {
                14L
            } else {
                (todayEpochDay - lastDay).coerceAtLeast(0L)
            }
            val staleness = (daysSincePractice.coerceAtMost(35L).toDouble()) / 10.0

            0.20 + (weakness * 4.0) + (staleness * 1.25)
        }

        val unitPools: Map<Int, MutableList<MathQuestion>> = activeUnitIds.associateWith { uId ->
            val u = unitsById.getValue(uId)
            val combined = buildList {
                u.lessons.forEach { lesson ->
                    add(lesson.guidedQuestion)
                    addAll(lesson.practiceQuestions)
                }
                addAll(u.miniTestQuestions)
                addAll(u.testOutQuestions)
            }
            combined.shuffled(rng).toMutableList()
        }

        val totalWeight = unitWeights.values.sum().coerceAtLeast(1e-6)
        val exactQuotas = activeUnitIds.associateWith { uId ->
            (unitWeights.getValue(uId) / totalWeight) * count.toDouble()
        }

        val allocations = activeUnitIds.associateWith { uId ->
            exactQuotas.getValue(uId).toInt().coerceAtMost(unitPools.getValue(uId).size)
        }.toMutableMap()

        var remaining = count - allocations.values.sum()
        val byRemainderDesc = activeUnitIds.sortedWith(
            compareByDescending<Int> { uId -> exactQuotas.getValue(uId) - exactQuotas.getValue(uId).toInt() }
                .thenByDescending { uId -> unitWeights.getValue(uId) }
        )

        for (uId in byRemainderDesc) {
            if (remaining <= 0) break
            if (allocations.getValue(uId) < unitPools.getValue(uId).size) {
                allocations[uId] = allocations.getValue(uId) + 1
                remaining -= 1
            }
        }

        val selected = mutableListOf<MathQuestion>()
        for (uId in activeUnitIds) {
            val takeCount = allocations.getValue(uId)
            val pool = unitPools.getValue(uId)
            repeat(takeCount.coerceAtMost(pool.size)) {
                selected.add(pool.removeAt(0))
            }
        }

        if (selected.size < count) {
            val leftover = unitPools.values.flatten().shuffled(rng)
            for (q in leftover) {
                if (selected.size >= count) break
                selected.add(q)
            }
        }
        var copyIndex = 1
        while (selected.size < count && selected.isNotEmpty()) {
            val base = selected[(copyIndex - 1) % selected.size]
            selected.add(base.copy(id = "${base.id}_rep$copyIndex"))
            copyIndex++
        }

        return selected.shuffled(rng)
    }

    /**
     * Builds a Georgia Milestones (GMAS) Grade 6 EOG practice exam (50% NR / 38% PAR / 12% GSR).
     */
    fun buildMilestonesPracticeExam(
        questionCount: Int = 20,
        courseId: String = "grade_6"
    ): List<MathQuestion> {
        if (questionCount <= 0) return emptyList()
        if (courseId != "grade_6") {
            val rng = Random(System.nanoTime() xor examGenerationCounter.getAndIncrement())
            val courseUnits = getUnitsForCourse(courseId)
            val pool = courseUnits.flatMap { u ->
                u.lessons.flatMap { listOf(it.guidedQuestion) + it.practiceQuestions + it.pretestQuestions } +
                    u.miniTestQuestions
            }.distinctBy { it.id }.shuffled(rng)
            if (pool.size >= questionCount) return pool.take(questionCount)
            val padded = pool.toMutableList()
            var rep = 1
            while (padded.size < questionCount && pool.isNotEmpty()) {
                val base = pool[(rep - 1) % pool.size]
                padded += base.copy(id = "${base.id}_exam$rep")
                rep++
            }
            return padded.shuffled(rng)
        }

        val serial = examGenerationCounter.getAndIncrement()
        val rng = Random(System.nanoTime() xor (serial * 0x9E3779B97F4A7C15UL.toLong()))
        val tag = serial.toString()

        val gsrTarget = (questionCount * Domain.GEOMETRIC_SPATIAL.gmasWeight).roundToInt()
            .coerceAtLeast(if (questionCount >= 5) 1 else 0)
            .coerceAtMost(questionCount)
        val nrTarget = (questionCount * Domain.NUMERICAL_REASONING.gmasWeight).roundToInt()
            .coerceAtMost(questionCount - gsrTarget)
        val parTarget = (questionCount - nrTarget - gsrTarget).coerceAtLeast(0)

        val dynNr = DynamicGmasTemplates.generateNumericalReasoningPool(rng, tag)
            .map(::enrichExplanationSteps)
        val dynPar = DynamicGmasTemplates.generateAlgebraicReasoningPool(rng, tag)
            .map(::enrichExplanationSteps)
        val dynGsr = DynamicGmasTemplates.generateGeometricReasoningPool(rng, tag)
            .map(::enrichExplanationSteps)

        val staticQuestions = allUnits.flatMap { unit ->
            buildList {
                unit.lessons.forEach { lesson ->
                    add(lesson.guidedQuestion)
                    addAll(lesson.practiceQuestions)
                }
                addAll(unit.testOutQuestions)
                addAll(unit.miniTestQuestions)
            }
        }

        val staticNr = staticQuestions.filter { it.domain == Domain.NUMERICAL_REASONING }.shuffled(rng)
        val staticPar = staticQuestions.filter { it.domain == Domain.PATTERNING_ALGEBRAIC }.shuffled(rng)
        val staticGsr = staticQuestions.filter { it.domain == Domain.GEOMETRIC_SPATIAL }.shuffled(rng)

        fun pickDomainSlice(
            target: Int,
            dynamicPool: List<MathQuestion>,
            staticPool: List<MathQuestion>,
            minMultiPart: Int
        ): List<MathQuestion> {
            if (target <= 0) return emptyList()
            val chosen = LinkedHashMap<String, MathQuestion>()

            val multiParts = (dynamicPool.filter { it.kind == QuestionKind.MULTI_PART }.shuffled(rng) +
                staticPool.filter { it.kind == QuestionKind.MULTI_PART }.shuffled(rng))
            for (mp in multiParts) {
                if (chosen.size >= minMultiPart.coerceAtMost(target)) break
                chosen[mp.id] = mp
            }

            for (dq in dynamicPool.shuffled(rng)) {
                if (chosen.size >= target) break
                chosen.putIfAbsent(dq.id, dq)
            }
            for (sq in staticPool) {
                if (chosen.size >= target) break
                chosen.putIfAbsent(sq.id, sq)
            }
            return chosen.values.toList()
        }

        val minTotalMultiPart = minOf(3, questionCount)
        val nrMultiGoal = if (nrTarget >= 2 && minTotalMultiPart >= 1) minOf(2, nrTarget, minTotalMultiPart) else 0
        val parMultiGoal = if (parTarget >= 1 && minTotalMultiPart >= 2) 1 else 0
        val gsrMultiGoal = if (gsrTarget >= 1 && minTotalMultiPart >= 3) 1 else 0

        val picked = mutableListOf<MathQuestion>()
        picked.addAll(pickDomainSlice(nrTarget, dynNr, staticNr, nrMultiGoal))
        picked.addAll(pickDomainSlice(parTarget, dynPar, staticPar, parMultiGoal))
        picked.addAll(pickDomainSlice(gsrTarget, dynGsr, staticGsr, gsrMultiGoal))

        var currentMultiCount = picked.count { it.kind == QuestionKind.MULTI_PART }
        if (currentMultiCount < minTotalMultiPart) {
            val usedIds = picked.map { it.id }.toMutableSet()
            val extraMultiPool = (dynNr + dynPar + dynGsr + staticQuestions)
                .filter { it.kind == QuestionKind.MULTI_PART && it.id !in usedIds }
            for (mp in extraMultiPool) {
                if (currentMultiCount >= minTotalMultiPart) break
                val replaceIdx = picked.indexOfFirst {
                    it.kind != QuestionKind.MULTI_PART && it.domain == mp.domain
                }.takeIf { it >= 0 } ?: picked.indexOfFirst { it.kind != QuestionKind.MULTI_PART }

                if (replaceIdx >= 0) {
                    picked[replaceIdx] = mp
                    usedIds.add(mp.id)
                    currentMultiCount++
                }
            }
        }

        return picked.shuffled(rng)
    }

    /**
     * Checks learner answers with whitespace/comma/currency/percent trimming,
     * fraction/decimal/mixed-number numeric equivalence, normalized coordinate pairs,
     * number-line inequality equivalence, and 2-part MULTI_PART verification.
     */
    fun checkAnswer(
        question: MathQuestion,
        primaryInput: String,
        secondaryInput: String? = null
    ): Boolean {
        if (primaryInput.isBlank()) return false

        return when (question.kind) {
            QuestionKind.MULTI_PART -> {
                val secExpected = question.secondaryCorrectAnswer ?: return false
                val secActual = secondaryInput ?: return false
                if (secActual.isBlank()) return false
                matchesSingleValue(question.correctAnswer, primaryInput, QuestionKind.MULTIPLE_CHOICE) &&
                    matchesSingleValue(secExpected, secActual, QuestionKind.MULTIPLE_CHOICE)
            }

            QuestionKind.COORDINATE_TAP -> {
                matchesCoordinatePair(question.correctAnswer, primaryInput)
            }

            QuestionKind.NUMBER_LINE_PICK -> {
                if (containsInequalityOperator(question.correctAnswer)) {
                    matchesInequality(question.correctAnswer, primaryInput)
                } else {
                    matchesSingleValue(question.correctAnswer, primaryInput, QuestionKind.NUMERIC_INPUT)
                }
            }

            QuestionKind.MULTIPLE_CHOICE,
            QuestionKind.NUMERIC_INPUT -> {
                matchesSingleValue(question.correctAnswer, primaryInput, question.kind)
            }
        }
    }

    private fun resolveUnitIdForQuestionId(questionId: String): Int? {
        questionUnitLookup[questionId]?.let { return it }
        val match = Regex("""(?:place_|unlim_)?u(\d+)_""").find(questionId)
        return match?.groupValues?.getOrNull(1)?.toIntOrNull()
    }

    private fun normalizeQuestion(q: MathQuestion): MathQuestion {
        val rng = Random(q.id.hashCode())
        val newPrimary = if (q.choices.size > 1) q.choices.shuffled(rng) else q.choices
        val newSecondary = if (q.secondaryChoices.size > 1) q.secondaryChoices.shuffled(rng) else q.secondaryChoices
        return enrichExplanationSteps(
            q.copy(choices = newPrimary, secondaryChoices = newSecondary)
        )
    }

    private fun distributeUnitChoicePositions(unit: UnitSpec): UnitSpec {
        val unitIsNoCalc = unit.id in setOf(1, 2, 8)
        return unit.copy(
            lessons = unit.lessons.map { rawLesson ->
                val withCoach = LessonWatchAndIxlCatalog.applyToLesson(rawLesson)
                withCoach.copy(
                    pretestQuestions = withCoach.pretestQuestions.map(::normalizeQuestion),
                    guidedQuestion = normalizeQuestion(withCoach.guidedQuestion),
                    practiceQuestions = withCoach.practiceQuestions.map(::normalizeQuestion)
                )
            },
            testOutQuestions = unit.testOutQuestions.map { q ->
                val flagged = if (unitIsNoCalc) q.copy(allowCalculator = false) else q
                normalizeQuestion(flagged)
            },
            miniTestQuestions = unit.miniTestQuestions.map { q ->
                val flagged = if (unitIsNoCalc) q.copy(allowCalculator = false) else q
                normalizeQuestion(flagged)
            }
        )
    }

    /**
     * Ensures every question has 4 crystal-clear Show-Me-How steps explaining:
     * (1) Strategy / What's asked, (2) Rule / Why, (3) Step-by-step math, and (4) Sanity check & verified answer.
     */
    internal fun enrichExplanationSteps(q: MathQuestion): MathQuestion {
        val base = q.stepByStepExplanation.map { it.trim() }.filter { it.isNotEmpty() }
        if (base.size == 4) return q
        if (base.size > 4) return q.copy(stepByStepExplanation = base.take(4))

        val verificationLine = if (q.kind == QuestionKind.MULTI_PART && q.secondaryCorrectAnswer != null) {
            "Sanity check & final answer: Part A is ${q.correctAnswer} and Part B is ${q.secondaryCorrectAnswer}."
        } else {
            "Sanity check & verified answer: ${q.correctAnswer}."
        }

        val enriched = when (base.size) {
            3 -> listOf(
                "Goal & strategy: ${q.hint1.trim()}",
                base[0],
                "${base[1]} → ${base[2]}",
                verificationLine
            )
            2 -> listOf(
                "Goal & strategy: ${q.hint1.trim()}",
                base[0],
                base[1],
                verificationLine
            )
            1 -> listOf(
                "Goal & strategy: ${q.hint1.trim()}",
                "Key move: ${q.hint2.trim()}",
                base[0],
                verificationLine
            )
            else -> listOf(
                "Goal & strategy: ${q.hint1.trim()}",
                "Key move: ${q.hint2.trim()}",
                "Apply the Grade 6 ${q.standardCode} rule carefully.",
                verificationLine
            )
        }
        return q.copy(stepByStepExplanation = enriched)
    }

    private fun normalizeSymbols(raw: String): String = raw
        .trim()
        .replace('\u2212', '-')
        .replace('\u2013', '-')
        .replace('\u2014', '-')
        .replace("≤", "<=")
        .replace("≥", ">=")
        .replace(Regex("\\s+"), " ")

    private fun matchesSingleValue(
        expectedRaw: String,
        actualRaw: String,
        kind: QuestionKind
    ): Boolean {
        val normExpected = normalizeSymbols(expectedRaw)
        val normActual = normalizeSymbols(actualRaw)
        if (normExpected.isEmpty() || normActual.isEmpty()) return false

        if (normExpected.equals(normActual, ignoreCase = true)) return true
        if (normExpected.replace(" ", "").equals(normActual.replace(" ", ""), ignoreCase = true)) return true

        if (looksLikeCoordinatePair(normExpected)) {
            return matchesCoordinatePair(normExpected, normActual)
        }

        if (containsInequalityOperator(normExpected) && containsInequalityOperator(normActual)) {
            if (matchesInequality(normExpected, normActual)) return true
        }

        val expectedNum = parseMathNumber(normExpected)
        val actualNum = parseMathNumber(normActual)
        if (expectedNum != null && actualNum != null) {
            return abs(expectedNum - actualNum) <= 1e-6
        }

        return kind != QuestionKind.MULTIPLE_CHOICE && false
    }

    private fun looksLikeCoordinatePair(s: String): Boolean {
        val trimmed = s.trim()
        val coordRegex = Regex("""^\(?\s*-?\d+(?:\.\d+)?(?:/\d+)?\s*,\s*-?\d+(?:\.\d+)?(?:/\d+)?\s*\)?$""")
        if (!coordRegex.matches(trimmed)) return false
        if (!trimmed.startsWith("(") && Regex("""^-?\d{1,3},\d{3}$""").matches(trimmed)) {
            return false
        }
        return true
    }

    private fun matchesCoordinatePair(expectedRaw: String, actualRaw: String): Boolean {
        val exp = parseCoordinatePair(expectedRaw) ?: return false
        val act = parseCoordinatePair(actualRaw) ?: return false
        return abs(exp.first - act.first) <= 1e-6 && abs(exp.second - act.second) <= 1e-6
    }

    private fun parseCoordinatePair(raw: String): Pair<Double, Double>? {
        val cleaned = normalizeSymbols(raw)
            .removePrefix("(")
            .removeSuffix(")")
            .trim()
        val parts = cleaned.split(",")
        if (parts.size != 2) return null
        val x = parseMathNumber(parts[0]) ?: return null
        val y = parseMathNumber(parts[1]) ?: return null
        return Pair(x, y)
    }

    private data class ParsedInequality(val op: String, val boundary: Double)

    private fun containsInequalityOperator(s: String): Boolean {
        val norm = normalizeSymbols(s)
        return norm.contains("<=") || norm.contains(">=") || norm.contains("<") || norm.contains(">")
    }

    private fun matchesInequality(expectedRaw: String, actualRaw: String): Boolean {
        val exp = parseInequality(expectedRaw) ?: return false
        val act = parseInequality(actualRaw) ?: return false
        return exp.op == act.op && abs(exp.boundary - act.boundary) <= 1e-6
    }

    private fun parseInequality(raw: String): ParsedInequality? {
        val norm = normalizeSymbols(raw).lowercase()

        if (!containsInequalityOperator(norm)) {
            val isLeft = norm.contains("left")
            val isRight = norm.contains("right")
            val isClosed = norm.contains("closed") || norm.contains("solid") || norm.contains("inclusive")
            val isOpen = norm.contains("open") || norm.contains("hollow") || norm.contains("exclusive")
            val numMatch = Regex("""-?\d+(?:\.\d+)?""").find(norm)?.value?.toDoubleOrNull()
            if (numMatch != null && (isLeft || isRight) && (isClosed || isOpen)) {
                val op = when {
                    isRight && isClosed -> ">="
                    isRight -> ">"
                    isClosed -> "<="
                    else -> "<"
                }
                return ParsedInequality(op, numMatch)
            }
            return null
        }

        val op = when {
            norm.contains("<=") -> "<="
            norm.contains(">=") -> ">="
            norm.contains("<") -> "<"
            norm.contains(">") -> ">"
            else -> return null
        }

        val sides = norm.split(op, limit = 2)
        if (sides.size != 2) return null
        val leftNum = parseMathNumber(sides[0])
        val rightNum = parseMathNumber(sides[1])

        if (leftNum == null && rightNum != null) {
            return ParsedInequality(op, rightNum)
        }
        if (leftNum != null && rightNum == null) {
            val flippedOp = when (op) {
                "<=" -> ">="
                ">=" -> "<="
                "<" -> ">"
                ">" -> "<"
                else -> op
            }
            return ParsedInequality(flippedOp, leftNum)
        }
        return null
    }

    internal fun parseMathNumber(raw: String): Double? {
        var s = normalizeSymbols(raw)
        if (s.isEmpty()) return null

        val assignMatch = Regex("""^[a-zA-Z]\s*=\s*(.+)$""").matchEntire(s)
        if (assignMatch != null) {
            s = assignMatch.groupValues[1].trim()
        }

        s = s.replace("$", "")
            .replace("%", "")
            .replace(",", "")
            .trim()

        if (s.isEmpty()) return null

        val mixedMatch = Regex("""^(-?)(\d+)\s+(\d+)\s*/\s*(\d+)$""").matchEntire(s)
        if (mixedMatch != null) {
            val sign = if (mixedMatch.groupValues[1] == "-") -1.0 else 1.0
            val whole = mixedMatch.groupValues[2].toDoubleOrNull() ?: return null
            val num = mixedMatch.groupValues[3].toDoubleOrNull() ?: return null
            val den = mixedMatch.groupValues[4].toDoubleOrNull() ?: return null
            if (den == 0.0) return null
            val result = sign * (whole + (num / den))
            return result.takeIf { it.isFinite() }
        }

        val fracMatch = Regex("""^(-?(?:\d+\.?\d*|\.\d+))\s*/\s*(-?(?:\d+\.?\d*|\.\d+))$""").matchEntire(s)
        if (fracMatch != null) {
            val num = fracMatch.groupValues[1].toDoubleOrNull() ?: return null
            val den = fracMatch.groupValues[2].toDoubleOrNull() ?: return null
            if (den == 0.0) return null
            val result = num / den
            return result.takeIf { it.isFinite() }
        }

        if (Regex("""^-?(?:\d+\.?\d*|\.\d+)$""").matches(s)) {
            return s.toDoubleOrNull()?.takeIf { it.isFinite() }
        }

        return null
    }
}
