package com.milomath.grade6.engine

import com.milomath.grade6.model.MiloMood
import com.milomath.grade6.model.PaceState
import com.milomath.grade6.model.PaceSummary
import com.milomath.grade6.model.UnitSpec
import com.milomath.grade6.model.UserProgressSnapshot
import java.time.DayOfWeek
import java.time.Instant
import java.time.LocalDate
import java.time.LocalTime
import java.time.ZoneId
import kotlin.math.ceil
import kotlin.math.roundToInt

/**
 * Adaptive School-Day vs. Weekend / Local School Break Pacing + Velocity Finish-Date Predictor.
 */
object PacingCalculator {

    val ECMS_ZONE: ZoneId = ZoneId.of("America/New_York")

    /** East Cobb Middle School expected Milestones date: 2027-05-04 (20942). */
    const val DEFAULT_EXAM_EPOCH_DAY: Long = 20942L

    /** May 4, 2027 09:15:00 AM EDT (East Cobb MS 1st period bell). */
    const val DEFAULT_EXAM_TARGET_MILLIS: Long = 1809436500000L

    /** 2-week final Milestones review & remediation buffer before exam day. */
    const val REVIEW_BUFFER_DAYS: Long = 14L

    const val CORE_UNIT_MAX_ID: Int = 10
    const val CAPSTONE_UNIT_ID: Int = 11

    const val BASELINE_GOAL_MINUTES: Int = 10
    const val MIN_SCHOOL_CATCH_UP_MINUTES: Int = 12
    const val MAX_SCHOOL_CATCH_UP_MINUTES: Int = 17
    const val MIN_CATCH_UP_MINUTES: Int = 12
    const val MIN_WEEKEND_CATCH_UP_MINUTES: Int = 18
    const val MAX_CATCH_UP_MINUTES: Int = 25

    fun isCapstoneUnit(unit: UnitSpec): Boolean =
        unit.standardCodes.equals("GMAS", ignoreCase = true) ||
            unit.standardCodes.equals("CAPSTONE", ignoreCase = true) ||
            unit.standardCodes.equals("EOC", ignoreCase = true) ||
            unit.id == CAPSTONE_UNIT_ID

    fun currentEpochDay(zoneId: ZoneId = ZoneId.systemDefault()): Long =
        LocalDate.now(zoneId).toEpochDay()

    fun isWeekendDay(epochDay: Long): Boolean {
        val dow = LocalDate.ofEpochDay(epochDay).dayOfWeek
        return dow == DayOfWeek.SATURDAY || dow == DayOfWeek.SUNDAY
    }

    fun epochDayFromTargetMillis(
        examTargetEpochMillis: Long,
        zoneId: ZoneId = ECMS_ZONE
    ): Long = Instant.ofEpochMilli(examTargetEpochMillis)
        .atZone(zoneId)
        .toLocalDate()
        .toEpochDay()

    fun targetMillisFromEpochDay(
        examEpochDay: Long,
        hour: Int = 9,
        minute: Int = 15,
        zoneId: ZoneId = ECMS_ZONE
    ): Long = LocalDate.ofEpochDay(examEpochDay)
        .atTime(hour.coerceIn(0, 23), minute.coerceIn(0, 59))
        .atZone(zoneId)
        .toInstant()
        .toEpochMilli()

    fun currentIsoEpochWeek(epochDay: Long): Long =
        Math.floorDiv(epochDay + 3L, 7L)

    fun dayOfWeekIndex(epochDay: Long): Int =
        Math.floorMod(epochDay + 3L, 7L).toInt()

    fun calculate(
        snapshot: UserProgressSnapshot,
        units: List<UnitSpec>,
        todayEpochDay: Long = currentEpochDay(),
        currentHour: Int = LocalTime.now().hour
    ): PaceSummary {
        val school = SchoolDirectory.getSchool(snapshot.selectedSchoolId)
        val examEpochDay = snapshot.examEpochDay
        val daysUntilExam = (examEpochDay - todayEpochDay).toInt().coerceAtLeast(0)
        val targetFinishEpochDay = examEpochDay - REVIEW_BUFFER_DAYS
        val daysUntilTargetFinish = (targetFinishEpochDay - todayEpochDay).toInt().coerceAtLeast(1)

        val isWeekend = isWeekendDay(todayEpochDay)
        val noSchoolReason = SchoolDirectory.getNoSchoolReason(school, todayEpochDay)
        val activeBreakEvent = if (snapshot.autoSchoolBreakTravelEnabled) {
            SchoolDirectory.getActiveBreakEvent(school, todayEpochDay)
        } else {
            null
        }
        val isAutoBreakTravel = activeBreakEvent != null
        val effectiveTripMode = snapshot.tripModeEnabled || isAutoBreakTravel
        val isOffSchoolDay = isWeekend || noSchoolReason != null

        val nonCapstone = units.filterNot { isCapstoneUnit(it) }
        val coreUnits = if (nonCapstone.isNotEmpty()) nonCapstone else units
        val totalLessons = coreUnits.sumOf { it.lessons.size }
        val completedLessons = coreUnits.sumOf { unit ->
            if (unit.id in snapshot.testedOutUnits) {
                unit.lessons.size
            } else {
                unit.lessons.count { lesson ->
                    (snapshot.completedLessonStars[lesson.id] ?: 0) > 0
                }
            }
        }
        val remainingLessons = (totalLessons - completedLessons).coerceAtLeast(0)
        val hasStartedProgress = completedLessons > 0 || snapshot.testedOutUnits.isNotEmpty()
        val todayDone = snapshot.todayCompletedMinutes.coerceAtLeast(0)

        // Dynamic velocity predictor: adapts finish-time projection when user moves faster!
        val activeDaysCount = snapshot.activeStudyEpochDays.size.coerceAtLeast(1)
        val velocity = if (completedLessons > 0) {
            (completedLessons.toFloat() / activeDaysCount.toFloat()).coerceIn(0.5f, 8.0f)
        } else {
            1.0f
        }
        val predictedDaysToFinish = if (remainingLessons == 0) {
            0
        } else {
            ceil(remainingLessons.toDouble() / velocity.toDouble()).toInt().coerceAtLeast(1)
        }
        val predictedFinishEpochDay = todayEpochDay + predictedDaysToFinish.toLong()
        val velocityLabel = String.format(java.util.Locale.US, "%.1f", velocity)

        if (totalLessons == 0) {
            val mood = resolveMood(
                todayDone = todayDone,
                todayGoalMinutes = BASELINE_GOAL_MINUTES,
                state = PaceState.ON_TRACK,
                isFrozen = snapshot.isMiloFrozen,
                isTrip = effectiveTripMode,
                currentHour = currentHour
            )
            return PaceSummary(
                state = PaceState.ON_TRACK,
                daysUntilExam = daysUntilExam,
                daysUntilTargetFinish = daysUntilTargetFinish,
                remainingLessons = 0,
                completedLessons = 0,
                totalLessons = 0,
                todayGoalMinutes = BASELINE_GOAL_MINUTES,
                todayCompletedMinutes = todayDone,
                daysDelta = 0,
                headline = "Right On Track for ${school.shortCode} Goals",
                detail = "10 minutes a day builds rock-solid math confidence.",
                miloMood = mood,
                isWeekendBoost = false,
                isMiloFrozen = snapshot.isMiloFrozen,
                isTripMode = effectiveTripMode,
                guiltHeadline = buildGuiltHeadline(mood, snapshot.currentStreak, BASELINE_GOAL_MINUTES, false, activeBreakEvent?.title),
                predictedFinishEpochDay = todayEpochDay,
                predictedDaysToFinish = 0,
                lessonsPerDayVelocity = velocity,
                isAutoSchoolBreakTravel = isAutoBreakTravel,
                autoBreakReason = activeBreakEvent?.title
            )
        }

        val state: PaceState
        val todayGoalMinutes: Int
        val daysDelta: Int
        val headline: String
        val detail: String
        var offSchoolBoost = false

        when {
            remainingLessons == 0 -> {
                state = PaceState.AHEAD
                todayGoalMinutes = BASELINE_GOAL_MINUTES
                daysDelta = daysUntilTargetFinish
                headline = "Course Mastered! Final Review Mode"
                detail = "Every core unit is complete! Crush targeted review exams before test day."
            }

            (predictedDaysToFinish + 3 < daysUntilTargetFinish && hasStartedProgress) ||
                (remainingLessons < daysUntilTargetFinish - 3 && hasStartedProgress) -> {
                state = PaceState.AHEAD
                todayGoalMinutes = BASELINE_GOAL_MINUTES
                daysDelta = (daysUntilTargetFinish - predictedDaysToFinish).coerceAtLeast(1)
                headline = if (velocity >= 1.3f) {
                    "Fast Pace ($velocityLabel/day) • Done in ${predictedDaysToFinish}d!"
                } else {
                    "Ahead of Schedule by $daysDelta Days!"
                }
                detail = "At $velocityLabel lessons/day you finish in $predictedDaysToFinish days ($remainingLessons lessons left)."
            }

            remainingLessons <= daysUntilTargetFinish -> {
                state = PaceState.ON_TRACK
                daysDelta = daysUntilTargetFinish - remainingLessons
                if (isOffSchoolDay && remainingLessons > 6) {
                    todayGoalMinutes = 15
                    offSchoolBoost = true
                    headline = if (noSchoolReason != null) {
                        "${school.shortCode} Break Boost: 15m"
                    } else {
                        "Weekend Boost: 15m Power Session"
                    }
                    detail = if (noSchoolReason != null) {
                        "$noSchoolReason — no classes today! 15m builds an extra buffer (est. ${predictedDaysToFinish}d to finish)."
                    } else {
                        "No school today! A 15-min weekend session keeps you cruising (est. ${predictedDaysToFinish}d to finish)."
                    }
                } else {
                    todayGoalMinutes = BASELINE_GOAL_MINUTES
                    headline = "On Track • Est. Finish in ${predictedDaysToFinish}d"
                    detail = "$BASELINE_GOAL_MINUTES min today keeps your ${school.shortCode} pace strong ($remainingLessons lessons left)."
                }
            }

            else -> {
                state = PaceState.CATCH_UP
                daysDelta = -(remainingLessons - daysUntilTargetFinish)
                val schoolDayCatchUp = ((remainingLessons.toFloat() / daysUntilTargetFinish.coerceAtLeast(1)) * 10f)
                    .roundToInt()
                    .coerceIn(MIN_SCHOOL_CATCH_UP_MINUTES, MAX_SCHOOL_CATCH_UP_MINUTES)

                if (isOffSchoolDay) {
                    todayGoalMinutes = (schoolDayCatchUp + 6)
                        .coerceIn(MIN_WEEKEND_CATCH_UP_MINUTES, MAX_CATCH_UP_MINUTES)
                    offSchoolBoost = true
                    headline = if (noSchoolReason != null) {
                        "${school.shortCode} Break Catch-Up: ${todayGoalMinutes}m"
                    } else {
                        "Weekend Catch-Up: ${todayGoalMinutes}m Today"
                    }
                    detail = if (noSchoolReason != null) {
                        "$noSchoolReason — no classes today! ${todayGoalMinutes}m melts ${-daysDelta}d of backlog."
                    } else {
                        "No school today! ${todayGoalMinutes}m (+6m weekend boost) melts ${-daysDelta}d of backlog fast."
                    }
                } else {
                    todayGoalMinutes = schoolDayCatchUp
                    headline = "After-School Catch-Up: ${todayGoalMinutes}m"
                    detail = "School-day gentle catch-up (${todayGoalMinutes}m) — or pretest out of topics you already know!"
                }
            }
        }

        val miloMood = resolveMood(
            todayDone = todayDone,
            todayGoalMinutes = todayGoalMinutes,
            state = state,
            isFrozen = snapshot.isMiloFrozen,
            isTrip = effectiveTripMode,
            currentHour = currentHour
        )

        val guiltHeadline = buildGuiltHeadline(
            mood = miloMood,
            streak = snapshot.currentStreak,
            goalMinutes = todayGoalMinutes,
            isOffSchoolBoost = offSchoolBoost,
            autoBreakReason = activeBreakEvent?.title
        )

        return PaceSummary(
            state = state,
            daysUntilExam = daysUntilExam,
            daysUntilTargetFinish = daysUntilTargetFinish,
            remainingLessons = remainingLessons,
            completedLessons = completedLessons,
            totalLessons = totalLessons,
            todayGoalMinutes = todayGoalMinutes,
            todayCompletedMinutes = todayDone,
            daysDelta = daysDelta,
            headline = headline,
            detail = detail,
            miloMood = miloMood,
            isWeekendBoost = offSchoolBoost,
            isMiloFrozen = snapshot.isMiloFrozen,
            isTripMode = effectiveTripMode,
            guiltHeadline = guiltHeadline,
            predictedFinishEpochDay = predictedFinishEpochDay,
            predictedDaysToFinish = predictedDaysToFinish,
            lessonsPerDayVelocity = velocity,
            isAutoSchoolBreakTravel = isAutoBreakTravel,
            autoBreakReason = activeBreakEvent?.title
        )
    }

    private fun resolveMood(
        todayDone: Int,
        todayGoalMinutes: Int,
        state: PaceState,
        isFrozen: Boolean,
        isTrip: Boolean,
        currentHour: Int
    ): MiloMood = when {
        todayDone >= todayGoalMinutes -> MiloMood.CELEBRATING
        isFrozen && todayDone == 0 -> MiloMood.FROZEN
        isTrip && todayDone == 0 -> MiloMood.TRIP
        todayDone == 0 && currentHour >= 19 -> MiloMood.SAVAGE
        state == PaceState.CATCH_UP && todayDone == 0 -> MiloMood.PLEADING
        else -> MiloMood.HYPED
    }

    private fun buildGuiltHeadline(
        mood: MiloMood,
        streak: Int,
        goalMinutes: Int,
        isOffSchoolBoost: Boolean,
        autoBreakReason: String?
    ): String = when (mood) {
        MiloMood.CELEBRATING -> "Safe... until tomorrow. $streak-day flame locked in!"
        MiloMood.FROZEN -> "Brrr! Your Streak Freeze saved day $streak — thaw me out right now!"
        MiloMood.TRIP -> if (autoBreakReason != null) {
            "Auto-Travel Mode active ($autoBreakReason) — your streak is safe, don't forget me!"
        } else {
            "Oh, having fun on your trip without me? I'll just wait here..."
        }
        MiloMood.SAVAGE -> "Ignoring me won't ace May exams. Even the bots passed you."
        MiloMood.PLEADING -> "Don't let our $streak-day streak die tonight! Just ${goalMinutes}m saves us."
        else -> if (isOffSchoolBoost) {
            "No school today! Knock out ${goalMinutes}m and surge ahead for your exam."
        } else {
            "Got ${goalMinutes} minutes after school? Let's crush today's math goal!"
        }
    }
}
