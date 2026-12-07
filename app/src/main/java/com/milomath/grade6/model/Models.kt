package com.milomath.grade6.model

import kotlinx.serialization.Serializable

@Serializable
enum class Domain(val code: String, val title: String, val gmasWeight: Float) {
    NUMERICAL_REASONING("NR", "Numerical Reasoning", 0.50f),
    PATTERNING_ALGEBRAIC("PAR", "Patterning & Algebraic Reasoning", 0.38f),
    GEOMETRIC_SPATIAL("GSR", "Geometric & Spatial Reasoning", 0.12f)
}

@Serializable
enum class VisualToolType {
    NONE,
    DOT_PLOT_MEAN,
    FRACTION_BAR,
    RATIO_TAPE,
    EXPRESSION_TILES,
    BALANCE_SCALE,
    NUMBER_LINE_INEQUALITY,
    POLYGON_NET,
    INTEGER_NUMBER_LINE,
    COORDINATE_PLANE
}

@Serializable
enum class QuestionKind {
    MULTIPLE_CHOICE,
    NUMERIC_INPUT,
    COORDINATE_TAP,
    NUMBER_LINE_PICK,
    MULTI_PART
}

@Serializable
enum class MiloMood {
    HYPED,
    TEACHING,
    CELEBRATING,
    THINKING,
    PLEADING,
    FROZEN,
    SAVAGE,
    TRIP
}

@Serializable
enum class PaceState {
    AHEAD,
    ON_TRACK,
    CATCH_UP
}

@Serializable
enum class MilestonesBand(val label: String, val minPercent: Int) {
    BEGINNING("Beginning Learner", 0),
    DEVELOPING("Developing Learner", 50),
    PROFICIENT("Proficient Learner", 68),
    DISTINGUISHED("Distinguished Learner", 85);

    companion object {
        fun fromPercent(percent: Int): MilestonesBand = when {
            percent >= DISTINGUISHED.minPercent -> DISTINGUISHED
            percent >= PROFICIENT.minPercent -> PROFICIENT
            percent >= DEVELOPING.minPercent -> DEVELOPING
            else -> BEGINNING
        }
    }
}

@Serializable
data class TeachStep(
    val headline: String,
    val body: String,
    val highlightFormula: String? = null,
    val visualType: VisualToolType = VisualToolType.NONE,
    val visualConfig: Map<String, String> = emptyMap()
)

@Serializable
data class WatchExampleStep(
    val mathLine: String,
    val coachSpeech: String,
    val highlightNote: String? = null
)

@Serializable
enum class GradeBand(val label: String) {
    ELEMENTARY("Elementary (K–5)"),
    MIDDLE("Middle School (6–8)"),
    HIGH_SCHOOL("High School (9–12)"),
    COLLEGE_MATHEMATICIAN("College & Mathematician")
}

@Serializable
data class CourseSpec(
    val id: String,
    val title: String,
    val shortTitle: String,
    val subtitle: String,
    val band: GradeBand,
    val nextCourseId: String? = null,
    val isAccelerated: Boolean = false,
    val examLabel: String = "Final Exam",
    val ixlGradeSlug: String = "grade-6"
)

@Serializable
data class SchoolProfile(
    val id: String,
    val name: String,
    val district: String,
    val shortCode: String,
    val bellStartHour: Int,
    val bellStartMinute: Int,
    val dismissalHour: Int,
    val dismissalMinute: Int,
    val defaultReminderHour: Int,
    val defaultExamEpochDay: Long,
    val defaultExamTargetMillis: Long,
    val defaultExamName: String,
    val calendarUrl: String,
    val defaultCourseId: String,
    val pathwayCourseIds: List<String>,
    val calendarEvents: List<EcmsCalendarEvent>
)

@Serializable
data class MathQuestion(
    val id: String,
    val unitId: Int,
    val lessonId: String,
    val standardCode: String,
    val domain: Domain,
    val prompt: String,
    val kind: QuestionKind = QuestionKind.MULTIPLE_CHOICE,
    val choices: List<String> = emptyList(),
    val correctAnswer: String,
    val secondaryPrompt: String? = null,
    val secondaryChoices: List<String> = emptyList(),
    val secondaryCorrectAnswer: String? = null,
    val hint1: String,
    val hint2: String,
    val stepByStepExplanation: List<String>,
    val visualType: VisualToolType = VisualToolType.NONE,
    val visualConfig: Map<String, String> = emptyMap(),
    val points: Int = 1,
    val allowCalculator: Boolean = true
)

@Serializable
data class LessonSpec(
    val id: String,
    val unitId: Int,
    val orderIndex: Int,
    val title: String,
    val subtitle: String,
    val standardCode: String,
    val estimatedMinutes: Int = 10,
    val teachSteps: List<TeachStep>,
    val guidedQuestion: MathQuestion,
    val practiceQuestions: List<MathQuestion>,
    val pretestQuestions: List<MathQuestion> = emptyList(),
    val ixlSkillName: String = "",
    val ixlUrl: String = "https://www.ixl.com/math/grade-6",
    val watchExampleTitle: String = "",
    val watchExampleSteps: List<WatchExampleStep> = emptyList(),
    val miloTipSpeech: String = "",
    val allowCalculator: Boolean = true
)

@Serializable
data class UnitSpec(
    val id: Int,
    val title: String,
    val subtitle: String,
    val standardCodes: String,
    val domain: Domain,
    val accentHex: Long,
    val visualType: VisualToolType,
    val lessons: List<LessonSpec>,
    val testOutQuestions: List<MathQuestion>,
    val miniTestQuestions: List<MathQuestion>
)

@Serializable
data class PlacementOutcome(
    val scorePercent: Int,
    val masteredUnitIds: Set<Int>,
    val fastTrackedLessonIds: Set<String>,
    val focusUnitIds: Set<Int>,
    val focusLessonIds: Set<String>
)

@Serializable
data class StrokePoint(val x: Float, val y: Float)

@Serializable
data class DrawStroke(
    val points: List<StrokePoint>,
    val colorHex: Long,
    val widthPx: Float
)

@Serializable
data class CalcNoteStamp(
    val text: String,
    val xFraction: Float = 0.06f,
    val yFraction: Float = 0.10f
)

@Serializable
data class SavedDrawingItem(
    val id: String,
    val questionPrompt: String,
    val lessonTitle: String,
    val savedEpochMillis: Long,
    val strokes: List<DrawStroke>,
    val calcNotes: List<CalcNoteStamp>
)

@Serializable
data class EcmsCalendarEvent(
    val id: String,
    val title: String,
    val dateRangeLabel: String,
    val startEpochDay: Long,
    val endEpochDay: Long,
    val isNoSchool: Boolean,
    val category: String
)

@Serializable
data class PaceSummary(
    val state: PaceState,
    val daysUntilExam: Int,
    val daysUntilTargetFinish: Int,
    val remainingLessons: Int,
    val completedLessons: Int,
    val totalLessons: Int,
    val todayGoalMinutes: Int,
    val todayCompletedMinutes: Int,
    val daysDelta: Int,
    val headline: String,
    val detail: String,
    val miloMood: MiloMood,
    val isWeekendBoost: Boolean = false,
    val isMiloFrozen: Boolean = false,
    val isTripMode: Boolean = false,
    val guiltHeadline: String = "",
    val predictedFinishEpochDay: Long = 0L,
    val predictedDaysToFinish: Int = 0,
    val lessonsPerDayVelocity: Float = 1.0f,
    val isAutoSchoolBreakTravel: Boolean = false,
    val autoBreakReason: String? = null
)

@Serializable
data class BotRival(
    val id: String,
    val name: String,
    val avatarEmoji: String,
    val weeklyXp: Int,
    val isUser: Boolean = false,
    val personality: String = ""
)

@Serializable
data class BadgeSpec(
    val id: String,
    val title: String,
    val description: String,
    val iconName: String,
    val unlocked: Boolean
)

@Serializable
data class UserProgressSnapshot(
    val totalXp: Int = 0,
    val weeklyXp: Int = 0,
    val weeklyEpochWeek: Long = 0L,
    val currentStreak: Int = 0,
    val longestStreak: Int = 0,
    val streakFreezes: Int = 1,
    val lastCompletedEpochDay: Long? = null,
    val todayCompletedMinutes: Int = 0,
    val todayEpochDay: Long = 0L,
    val examEpochDay: Long = 20942L,
    val darkThemePref: Boolean? = null,
    val afterSchoolReminderHour: Int = 17,
    val eveningReminderHour: Int = 20,
    val notificationsEnabled: Boolean = true,
    val leagueTierIndex: Int = 0,
    val completedLessonStars: Map<String, Int> = emptyMap(),
    val testedOutUnits: Set<Int> = emptySet(),
    val unitAccuracy: Map<Int, Float> = emptyMap(),
    val unitLastPracticedEpochDay: Map<Int, Long> = emptyMap(),
    val lastWeeklyQuizEpochDay: Long? = null,
    val bestMilestonesPercent: Int? = null,
    val unlockedBadgeIds: Set<String> = emptySet(),
    val hasCompletedPlacement: Boolean = false,
    val placementScorePercent: Int? = null,
    val focusUnitIds: Set<Int> = emptySet(),
    val focusLessonIds: Set<String> = emptySet(),
    val examTargetEpochMillis: Long = 1809436500000L,
    val milestonesRemediationRound: Int = 0,
    val gems: Int = 150,
    val isMiloFrozen: Boolean = false,
    val tripModeEnabled: Boolean = false,
    val tripModeEndEpochDay: Long? = null,
    val calendarSynced: Boolean = false,
    val lessonAttemptAccuracy: Map<String, Float> = emptyMap(),
    val savedDrawings: List<SavedDrawingItem> = emptyList(),
    val ecmsCalendarLinked: Boolean = false,
    val saveRevision: Long = 0L,
    val lastSavedEpochMillis: Long = 0L,
    val activeCourseId: String = "math_7_8",
    val selectedSchoolId: String = "ecms",
    val autoSchoolBreakTravelEnabled: Boolean = true,
    val activeStudyEpochDays: Set<Long> = emptySet(),
    val displayName: String = "Milo Scholar",
    val gradeLevelLabel: String = "7th Grade",
    val dailyGoalMinutes: Int = 10,
    val hasCompletedOnboarding: Boolean = false,
    val accountUsername: String? = null,
    val authToken: String? = null
)

data class MiloUiState(
    val isLoaded: Boolean = false,
    val progress: UserProgressSnapshot = UserProgressSnapshot(),
    val pace: PaceSummary = PaceSummary(
        state = PaceState.ON_TRACK,
        daysUntilExam = 150,
        daysUntilTargetFinish = 136,
        remainingLessons = 21,
        completedLessons = 0,
        totalLessons = 21,
        todayGoalMinutes = 10,
        todayCompletedMinutes = 0,
        daysDelta = 0,
        headline = "Ready for Math 7/8!",
        detail = "10 minutes a day keeps you ahead for East Cobb Milestones!",
        miloMood = MiloMood.HYPED
    ),
    val units: List<UnitSpec> = emptyList(),
    val leaderboard: List<BotRival> = emptyList(),
    val leagueName: String = "Bronze League",
    val badges: List<BadgeSpec> = emptyList(),
    val isWeeklyQuizDue: Boolean = false,
    val recommendedLesson: LessonSpec? = null,
    val isDemoMode: Boolean = false,
    val vaultPathLabel: String = "Documents/MiloMath/milomath_progress_vault.json",
    val upcomingEcmsEvents: List<EcmsCalendarEvent> = emptyList(),
    val todayEcmsNoSchoolReason: String? = null,
    val activeCourse: CourseSpec = CourseSpec(
        id = "math_7_8",
        title = "Math 7/8 (Enhanced 7th & 8th)",
        shortTitle = "Math 7/8",
        subtitle = "Cobb County Accelerated Track → Enhanced Algebra → Wheeler HS",
        band = GradeBand.MIDDLE,
        nextCourseId = "enhanced_algebra",
        isAccelerated = true,
        examLabel = "ECMS Math 7/8 Milestones",
        ixlGradeSlug = "grade-8"
    ),
    val allCourses: List<CourseSpec> = emptyList(),
    val selectedSchool: SchoolProfile = SchoolProfile(
        id = "ecms",
        name = "East Cobb Middle School",
        district = "Cobb County School District",
        shortCode = "ECMS",
        bellStartHour = 9,
        bellStartMinute = 15,
        dismissalHour = 16,
        dismissalMinute = 15,
        defaultReminderHour = 17,
        defaultExamEpochDay = 20942L,
        defaultExamTargetMillis = 1809436500000L,
        defaultExamName = "ECMS Georgia Milestones",
        calendarUrl = "https://www.cobbk12.org/eastcobb",
        defaultCourseId = "math_7_8",
        pathwayCourseIds = listOf(
            "grade_6", "math_6_7", "math_7_8", "enhanced_algebra",
            "wheeler_geometry", "wheeler_adv_algebra", "wheeler_precalc",
            "wheeler_ap_calc", "college_linear_alg", "college_multivar_calc"
        ),
        calendarEvents = emptyList()
    ),
    val allSchools: List<SchoolProfile> = emptyList(),
    val authBusy: Boolean = false,
    val authError: String? = null,
    val cloudLeaderboard: List<BotRival>? = null
)
