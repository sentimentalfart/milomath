package com.milomath.grade6.engine

import com.milomath.grade6.model.BadgeSpec
import com.milomath.grade6.model.UnitSpec
import com.milomath.grade6.model.UserProgressSnapshot

/**
 * Evaluates and builds MiloMath's 10 milestone & habit badges across all 10 Cobb County core units.
 */
object BadgeEngine {

    const val BADGE_FIRST_LESSON = "first_lesson"
    const val BADGE_STREAK_3 = "streak_3"
    const val BADGE_STREAK_7 = "streak_7"
    const val BADGE_TEST_OUT_ACE = "test_out_ace"
    const val BADGE_CATCH_UP_HERO = "catch_up_hero"
    const val BADGE_UNIT_MASTER = "unit_master"
    const val BADGE_COMBO_10 = "combo_10"
    const val BADGE_CUMULATIVE_CHAMP = "cumulative_champ"
    const val BADGE_MILESTONES_PROFICIENT = "milestones_proficient"
    const val BADGE_MILESTONES_DISTINGUISHED = "milestones_distinguished"

    private data class BadgeDefinition(
        val id: String,
        val title: String,
        val description: String,
        val iconName: String
    )

    private val DEFINITIONS: List<BadgeDefinition> = listOf(
        BadgeDefinition(
            id = BADGE_FIRST_LESSON,
            title = "First Step",
            description = "Complete your very first 6th grade math lesson.",
            iconName = "rocket_launch"
        ),
        BadgeDefinition(
            id = BADGE_STREAK_3,
            title = "3-Day Spark",
            description = "Keep your daily math streak glowing for 3 days.",
            iconName = "local_fire_department"
        ),
        BadgeDefinition(
            id = BADGE_STREAK_7,
            title = "Full-Week Flame",
            description = "Reach a 7-day math streak without missing a beat.",
            iconName = "whatshot"
        ),
        BadgeDefinition(
            id = BADGE_TEST_OUT_ACE,
            title = "Test-Out Ace",
            description = "Master a unit via Placement or a 5-Q Unit Test-Out.",
            iconName = "bolt"
        ),
        BadgeDefinition(
            id = BADGE_CATCH_UP_HERO,
            title = "Catch-Up Hero",
            description = "Crush an elevated Catch-Up daily goal (14+ min).",
            iconName = "trending_up"
        ),
        BadgeDefinition(
            id = BADGE_UNIT_MASTER,
            title = "Unit Master",
            description = "Master every lesson in a Cobb County math unit.",
            iconName = "workspace_premium"
        ),
        BadgeDefinition(
            id = BADGE_COMBO_10,
            title = "10x Precision",
            description = "Hit a 10-answer streak or 100% accuracy session.",
            iconName = "auto_awesome"
        ),
        BadgeDefinition(
            id = BADGE_CUMULATIVE_CHAMP,
            title = "Cumulative Champ",
            description = "Score 80%+ on a Weekly Everything-So-Far Quiz.",
            iconName = "psychology"
        ),
        BadgeDefinition(
            id = BADGE_MILESTONES_PROFICIENT,
            title = "Milestones Proficient",
            description = "Score 68%+ (Proficient) on a Georgia Milestones Exam.",
            iconName = "military_tech"
        ),
        BadgeDefinition(
            id = BADGE_MILESTONES_DISTINGUISHED,
            title = "Distinguished Scholar",
            description = "Score 85%+ (Distinguished) on a Georgia Milestones Exam.",
            iconName = "emoji_events"
        )
    )

    fun evaluateUnlockedIds(
        snapshot: UserProgressSnapshot,
        units: List<UnitSpec>,
        earnedCatchUpGoal: Boolean = false,
        earnedCombo10: Boolean = false,
        earnedCumulativeChamp: Boolean = false
    ): Set<String> {
        val unlocked = snapshot.unlockedBadgeIds.toMutableSet()

        if (snapshot.completedLessonStars.any { it.value > 0 }) {
            unlocked += BADGE_FIRST_LESSON
        }
        if (snapshot.currentStreak >= 3 || snapshot.longestStreak >= 3) {
            unlocked += BADGE_STREAK_3
        }
        if (snapshot.currentStreak >= 7 || snapshot.longestStreak >= 7) {
            unlocked += BADGE_STREAK_7
        }
        if (snapshot.testedOutUnits.isNotEmpty()) {
            unlocked += BADGE_TEST_OUT_ACE
        }
        if (earnedCatchUpGoal || snapshot.todayCompletedMinutes >= PacingCalculator.MIN_CATCH_UP_MINUTES) {
            unlocked += BADGE_CATCH_UP_HERO
        }

        val anyUnitMastered = snapshot.testedOutUnits.isNotEmpty() || units.any { unit ->
            !PacingCalculator.isCapstoneUnit(unit) &&
                unit.lessons.isNotEmpty() &&
                unit.lessons.all { lesson -> (snapshot.completedLessonStars[lesson.id] ?: 0) > 0 }
        }
        if (anyUnitMastered) {
            unlocked += BADGE_UNIT_MASTER
        }

        if (earnedCombo10) {
            unlocked += BADGE_COMBO_10
        }
        if (earnedCumulativeChamp) {
            unlocked += BADGE_CUMULATIVE_CHAMP
        }

        val bestGmas = snapshot.bestMilestonesPercent ?: 0
        if (bestGmas >= 68) {
            unlocked += BADGE_MILESTONES_PROFICIENT
        }
        if (bestGmas >= 85) {
            unlocked += BADGE_MILESTONES_DISTINGUISHED
        }

        return unlocked
    }

    fun buildBadges(
        snapshot: UserProgressSnapshot,
        units: List<UnitSpec>
    ): List<BadgeSpec> {
        val unlockedIds = evaluateUnlockedIds(snapshot, units)
        return DEFINITIONS.map { def ->
            BadgeSpec(
                id = def.id,
                title = def.title,
                description = def.description,
                iconName = def.iconName,
                unlocked = def.id in unlockedIds
            )
        }
    }
}
