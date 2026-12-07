package com.milomath.grade6.curriculum

import com.milomath.grade6.model.CourseSpec
import com.milomath.grade6.model.Domain
import com.milomath.grade6.model.GradeBand
import com.milomath.grade6.model.LessonSpec
import com.milomath.grade6.model.MathQuestion
import com.milomath.grade6.model.TeachStep
import com.milomath.grade6.model.UnitSpec
import com.milomath.grade6.model.VisualToolType
import com.milomath.grade6.model.WatchExampleStep

/**
 * Complete K -> College / Mathematician Course Directory aligned with East Cobb Middle School
 * and Wheeler High School (Cobb County STEM Magnet) accelerated math progressions.
 */
object CourseCatalog {

    val allCourses: List<CourseSpec> = listOf(
        // Elementary (K–5)
        CourseSpec(
            id = "kindergarten",
            title = "Kindergarten Foundations",
            shortTitle = "Grade K",
            subtitle = "Counting, Shapes, Comparing Numbers & Making 10",
            band = GradeBand.ELEMENTARY,
            nextCourseId = "grade_1_2",
            examLabel = "Kindergarten Check",
            ixlGradeSlug = "kindergarten"
        ),
        CourseSpec(
            id = "grade_1_2",
            title = "Grades 1–2 Arithmetic",
            shortTitle = "Grades 1–2",
            subtitle = "Place Value, Regrouping, Mental Math, Time & Money",
            band = GradeBand.ELEMENTARY,
            nextCourseId = "grade_3_4",
            examLabel = "Grades 1–2 Mastery",
            ixlGradeSlug = "grade-2"
        ),
        CourseSpec(
            id = "grade_3_4",
            title = "Grades 3–4 Multiplication & Fractions",
            shortTitle = "Grades 3–4",
            subtitle = "Times Tables, Long Division, Equivalent Fractions & Area",
            band = GradeBand.ELEMENTARY,
            nextCourseId = "grade_5",
            examLabel = "Grades 3–4 Milestones",
            ixlGradeSlug = "grade-4"
        ),
        CourseSpec(
            id = "grade_5",
            title = "Grade 5 Core Math",
            shortTitle = "Grade 5",
            subtitle = "Decimal Place Value, Fraction Ops, Volume & First-Quadrant Grid",
            band = GradeBand.ELEMENTARY,
            nextCourseId = "grade_6",
            examLabel = "Grade 5 Milestones",
            ixlGradeSlug = "grade-5"
        ),

        // Middle School (6–8) — Cobb County / ECMS
        CourseSpec(
            id = "grade_6",
            title = "Grade 6 Math (Cobb County)",
            shortTitle = "Grade 6",
            subtitle = "Factors, Fractions, Ratios, Percents, Expressions, Equations & Stats",
            band = GradeBand.MIDDLE,
            nextCourseId = "grade_7",
            examLabel = "Grade 6 Milestones",
            ixlGradeSlug = "grade-6"
        ),
        CourseSpec(
            id = "grade_7",
            title = "Grade 7 Math (Standard Middle School)",
            shortTitle = "Grade 7",
            subtitle = "Signed Rational Ops, Proportions, 2-Step Equations, Scale & Probability",
            band = GradeBand.MIDDLE,
            nextCourseId = "grade_8",
            examLabel = "Grade 7 Milestones",
            ixlGradeSlug = "grade-7"
        ),
        CourseSpec(
            id = "grade_8",
            title = "Grade 8 Math (Standard Pre-Algebra)",
            shortTitle = "Grade 8",
            subtitle = "Exponents, Linear Slope & y = mx + b, Systems, Pythagorean & Functions",
            band = GradeBand.MIDDLE,
            nextCourseId = "enhanced_algebra",
            examLabel = "Grade 8 Milestones",
            ixlGradeSlug = "grade-8"
        ),
        CourseSpec(
            id = "math_6_7",
            title = "Math 6/7 (Accelerated 6th)",
            shortTitle = "Math 6/7",
            subtitle = "6th Foundations + 7th Negative Rational Arithmetic & Proportions",
            band = GradeBand.MIDDLE,
            nextCourseId = "math_7_8",
            isAccelerated = true,
            examLabel = "ECMS Math 6/7 Milestones",
            ixlGradeSlug = "grade-7"
        ),
        CourseSpec(
            id = "math_7_8",
            title = "Math 7/8 (ECMS Accelerated 7th–8th)",
            shortTitle = "Math 7/8",
            subtitle = "Rational Ops, Exponents, Proportions, Multi-Step Equations, Linear Functions & Geometry",
            band = GradeBand.MIDDLE,
            nextCourseId = "enhanced_algebra",
            isAccelerated = true,
            examLabel = "ECMS Math 7/8 Milestones",
            ixlGradeSlug = "grade-8"
        ),
        CourseSpec(
            id = "enhanced_algebra",
            title = "Enhanced Algebra: Concepts & Connections (Math 8/9)",
            shortTitle = "Enhanced Alg",
            subtitle = "8th Grade High-School Credit: Linear Systems, Quadratics & Exponentials",
            band = GradeBand.MIDDLE,
            nextCourseId = "wheeler_geometry",
            isAccelerated = true,
            examLabel = "Georgia Algebra EOC",
            ixlGradeSlug = "algebra-1"
        ),

        // High School (9–12) — Wheeler High School & STEM Magnet
        CourseSpec(
            id = "wheeler_geometry",
            title = "Honors Geometry (Wheeler 9th)",
            shortTitle = "Geometry",
            subtitle = "Proofs, Congruence, Similarity, Right-Triangle Trig & Circles",
            band = GradeBand.HIGH_SCHOOL,
            nextCourseId = "wheeler_adv_algebra",
            isAccelerated = true,
            examLabel = "Wheeler Geometry Final",
            ixlGradeSlug = "geometry"
        ),
        CourseSpec(
            id = "wheeler_adv_algebra",
            title = "Honors Advanced Algebra (Algebra II)",
            shortTitle = "Adv Algebra",
            subtitle = "Complex Numbers, Polynomials, Rationals, Logs & Matrices",
            band = GradeBand.HIGH_SCHOOL,
            nextCourseId = "wheeler_precalc",
            isAccelerated = true,
            examLabel = "Wheeler Adv Alg Final",
            ixlGradeSlug = "algebra-2"
        ),
        CourseSpec(
            id = "wheeler_precalc",
            title = "AP Precalculus (Wheeler STEM)",
            shortTitle = "AP Precalc",
            subtitle = "Unit Circle, Trig Identities, Vectors, Polar & Intro Limits",
            band = GradeBand.HIGH_SCHOOL,
            nextCourseId = "wheeler_ap_calc",
            isAccelerated = true,
            examLabel = "AP Precalculus Exam",
            ixlGradeSlug = "precalculus"
        ),
        CourseSpec(
            id = "wheeler_ap_calc",
            title = "AP Calculus AB / BC (Wheeler STEM)",
            shortTitle = "AP Calc BC",
            subtitle = "Limits, Derivatives, Optimization, Integrals, FTC & Taylor Series",
            band = GradeBand.HIGH_SCHOOL,
            nextCourseId = "college_linear_alg",
            isAccelerated = true,
            examLabel = "AP Calculus BC Exam",
            ixlGradeSlug = "calculus"
        ),
        CourseSpec(
            id = "ap_stats",
            title = "AP Statistics (Wheeler STEM)",
            shortTitle = "AP Stats",
            subtitle = "Z-Scores, Sampling, Probability Models & Hypothesis Testing",
            band = GradeBand.HIGH_SCHOOL,
            nextCourseId = "college_linear_alg",
            isAccelerated = true,
            examLabel = "AP Statistics Exam",
            ixlGradeSlug = "grade-8"
        ),

        // College & Mathematician Track (Georgia Tech Distance Math + Pure Math)
        CourseSpec(
            id = "college_linear_alg",
            title = "Linear Algebra (Georgia Tech MATH 1554)",
            shortTitle = "Linear Alg",
            subtitle = "Vector Spaces, RREF, Matrix Inverses, Determinants & Eigenvalues",
            band = GradeBand.COLLEGE_MATHEMATICIAN,
            nextCourseId = "college_multivar_calc",
            isAccelerated = true,
            examLabel = "GT MATH 1554 Final",
            ixlGradeSlug = "precalculus"
        ),
        CourseSpec(
            id = "college_multivar_calc",
            title = "Multivariable Calculus (GT MATH 2551)",
            shortTitle = "Multivar Calc",
            subtitle = "Partial Derivatives, Gradients, Multiple & Line Integrals",
            band = GradeBand.COLLEGE_MATHEMATICIAN,
            nextCourseId = "college_diff_eq",
            isAccelerated = true,
            examLabel = "GT MATH 2551 Final",
            ixlGradeSlug = "calculus"
        ),
        CourseSpec(
            id = "college_diff_eq",
            title = "Differential Equations & Combinatorics",
            shortTitle = "Diff Eq",
            subtitle = "ODEs, Characteristic Roots, Laplace Transforms & Graph Theory",
            band = GradeBand.COLLEGE_MATHEMATICIAN,
            nextCourseId = "mathematician_analysis",
            isAccelerated = true,
            examLabel = "GT MATH 2552 Final",
            ixlGradeSlug = "calculus"
        ),
        CourseSpec(
            id = "mathematician_analysis",
            title = "Pure Math: Real Analysis & Abstract Algebra",
            shortTitle = "Pure Math",
            subtitle = "Epsilon-Delta Proofs, Induction, Groups, Rings & Number Theory",
            band = GradeBand.COLLEGE_MATHEMATICIAN,
            nextCourseId = null,
            isAccelerated = true,
            examLabel = "Mathematician Mastery",
            ixlGradeSlug = "calculus"
        )
    )

    fun getCourse(courseId: String): CourseSpec =
        allCourses.firstOrNull { it.id == courseId }
            ?: allCourses.first { it.id == "math_7_8" }
}

/**
 * Shared concise lesson/unit builder for K–College courses so every single course features
 * 3-Q Pretests, 4-step Watch-First animated worked examples, Milo Speech Bubbles, 4-step
 * Show-Me-How explanations, direct IXL URLs, and accurate No-Calc vs. Calculator flags.
 */
internal data class QuickQSpec(
    val prompt: String,
    val correct: String,
    val wrongs: List<String>,
    val hint1: String,
    val hint2: String,
    val steps: List<String>,
    val isNumeric: Boolean = false,
    val visualType: VisualToolType = VisualToolType.NONE,
    val visualConfig: Map<String, String> = emptyMap()
)

internal fun buildCourseLesson(
    id: String,
    unitId: Int,
    orderIndex: Int,
    title: String,
    subtitle: String,
    standardCode: String,
    domain: Domain,
    ixlSkillName: String,
    ixlUrl: String,
    miloTip: String,
    allowCalculator: Boolean,
    watchTitle: String,
    watchSteps: List<WatchExampleStep>,
    teachSteps: List<TeachStep>,
    pretest: List<QuickQSpec>,
    guided: QuickQSpec,
    practice: List<QuickQSpec>
): LessonSpec {
    fun toQuestion(qId: String, spec: QuickQSpec): MathQuestion {
        return if (spec.isNumeric) {
            MathQuestion(
                id = qId,
                unitId = unitId,
                lessonId = id,
                standardCode = standardCode,
                domain = domain,
                prompt = spec.prompt,
                kind = com.milomath.grade6.model.QuestionKind.NUMERIC_INPUT,
                correctAnswer = spec.correct,
                hint1 = spec.hint1,
                hint2 = spec.hint2,
                stepByStepExplanation = spec.steps,
                visualType = spec.visualType,
                visualConfig = spec.visualConfig,
                allowCalculator = allowCalculator
            )
        } else {
            MathQuestion(
                id = qId,
                unitId = unitId,
                lessonId = id,
                standardCode = standardCode,
                domain = domain,
                prompt = spec.prompt,
                kind = com.milomath.grade6.model.QuestionKind.MULTIPLE_CHOICE,
                choices = listOf(spec.correct) + spec.wrongs,
                correctAnswer = spec.correct,
                hint1 = spec.hint1,
                hint2 = spec.hint2,
                stepByStepExplanation = spec.steps,
                visualType = spec.visualType,
                visualConfig = spec.visualConfig,
                allowCalculator = allowCalculator
            )
        }
    }

    return LessonSpec(
        id = id,
        unitId = unitId,
        orderIndex = orderIndex,
        title = title,
        subtitle = subtitle,
        standardCode = standardCode,
        estimatedMinutes = 10,
        teachSteps = teachSteps,
        guidedQuestion = toQuestion("${id}_g", guided),
        practiceQuestions = practice.mapIndexed { idx, spec -> toQuestion("${id}_p${idx + 1}", spec) },
        pretestQuestions = pretest.mapIndexed { idx, spec -> toQuestion("${id}_pre${idx + 1}", spec) },
        ixlSkillName = ixlSkillName,
        ixlUrl = ixlUrl,
        watchExampleTitle = watchTitle,
        watchExampleSteps = watchSteps,
        miloTipSpeech = miloTip,
        allowCalculator = allowCalculator
    )
}

internal fun buildCourseUnit(
    id: Int,
    title: String,
    subtitle: String,
    standardCodes: String,
    domain: Domain,
    accentHex: Long,
    visualType: VisualToolType,
    lessons: List<LessonSpec>
): UnitSpec {
    val testOutPool = lessons.flatMapIndexed { idx, l ->
        listOf(
            l.practiceQuestions.firstOrNull()?.copy(id = "u${id}_to_${idx}a") ?: l.guidedQuestion.copy(id = "u${id}_to_${idx}a"),
            l.practiceQuestions.getOrNull(1)?.copy(id = "u${id}_to_${idx}b") ?: l.pretestQuestions.first().copy(id = "u${id}_to_${idx}b")
        )
    }.take(5)

    val miniPool = lessons.flatMapIndexed { idx, l ->
        (listOf(l.guidedQuestion) + l.practiceQuestions + l.pretestQuestions).mapIndexed { qIdx, q ->
            q.copy(id = "u${id}_mt_${idx}_$qIdx")
        }
    }.take(8)

    return UnitSpec(
        id = id,
        title = title,
        subtitle = subtitle,
        standardCodes = standardCodes,
        domain = domain,
        accentHex = accentHex,
        visualType = visualType,
        lessons = lessons,
        testOutQuestions = testOutPool,
        miniTestQuestions = miniPool
    )
}
