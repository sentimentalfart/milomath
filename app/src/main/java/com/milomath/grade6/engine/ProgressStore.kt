package com.milomath.grade6.engine

import android.content.Context
import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.emptyPreferences
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import com.milomath.grade6.model.PaceState
import com.milomath.grade6.model.PlacementOutcome
import com.milomath.grade6.model.SavedDrawingItem
import com.milomath.grade6.model.UnitSpec
import com.milomath.grade6.model.UserProgressSnapshot
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.flowOn
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.withContext
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import java.io.IOException
import kotlin.math.max

private val Context.miloProgressDataStore: DataStore<Preferences> by preferencesDataStore(
    name = "milo_grade6_progress"
)

/**
 * Worry-Free Offline Persistence Store backed by DataStore + Triple-Redundant [PhoneFileVault].
 *
 * - High-Water-Mark Recovery: on load, compares DataStore against all 3 phone vault mirrors and
 *   automatically recovers the richest progress snapshot.
 * - Monotonic Anti-Wipe Shield: NEVER allows any update to reduce `totalXp`, shrink
 *   `completedLessonStars` or `testedOutUnits`, or drop `longestStreak`, and NEVER exposes any
 *   reset/wipe method!
 */
class ProgressStore(context: Context) {

    private val appContext: Context = context.applicationContext

    val snapshotFlow: Flow<UserProgressSnapshot> = appContext.miloProgressDataStore.data
        .catch { exception ->
            if (exception is IOException) {
                emit(emptyPreferences())
            } else {
                throw exception
            }
        }
        .map { prefs ->
            val raw = prefs[KEY_PROGRESS_JSON]
            val dsSnapshot = if (raw.isNullOrBlank()) {
                UserProgressSnapshot()
            } else {
                runCatching { jsonCodec.decodeFromString<UserProgressSnapshot>(raw) }
                    .getOrDefault(UserProgressSnapshot())
            }
            val vaultMirrors = PhoneFileVault.readAllMirrors(appContext)
            val recovered = recoverHighestProgress(listOf(dsSnapshot) + vaultMirrors)
            normalizeForDay(recovered, PacingCalculator.currentEpochDay())
        }
        .flowOn(Dispatchers.IO)

    suspend fun getLatestSnapshot(): UserProgressSnapshot = snapshotFlow.first()

    /**
     * Heals DataStore and writes all 3 [PhoneFileVault] mirrors on startup so every backup file
     * on the phone is immediately up-to-date and verified on disk.
     */
    suspend fun ensureVaultMirrorsSynced(
        todayEpochDay: Long = PacingCalculator.currentEpochDay()
    ): UserProgressSnapshot = withContext(Dispatchers.IO) {
        var syncedSnapshot = UserProgressSnapshot()
        appContext.miloProgressDataStore.edit { prefs ->
            val raw = prefs[KEY_PROGRESS_JSON]
            val dsSnapshot = if (raw.isNullOrBlank()) {
                UserProgressSnapshot()
            } else {
                runCatching { jsonCodec.decodeFromString<UserProgressSnapshot>(raw) }
                    .getOrDefault(UserProgressSnapshot())
            }
            val vaultMirrors = PhoneFileVault.readAllMirrors(appContext)
            val best = recoverHighestProgress(listOf(dsSnapshot) + vaultMirrors)
            val normalized = normalizeForDay(best, todayEpochDay)
            val nowMs = System.currentTimeMillis()
            syncedSnapshot = if (normalized.saveRevision <= 0L) {
                normalized.copy(
                    saveRevision = 1L,
                    lastSavedEpochMillis = nowMs
                )
            } else {
                normalized
            }
            prefs[KEY_PROGRESS_JSON] = jsonCodec.encodeToString(syncedSnapshot)
        }
        PhoneFileVault.writeAllMirrors(appContext, syncedSnapshot)
        syncedSnapshot
    }

    suspend fun updateProgress(
        todayEpochDay: Long = PacingCalculator.currentEpochDay(),
        transform: (UserProgressSnapshot) -> UserProgressSnapshot
    ): UserProgressSnapshot = withContext(Dispatchers.IO) {
        var updatedSnapshot = UserProgressSnapshot()
        appContext.miloProgressDataStore.edit { prefs ->
            val raw = prefs[KEY_PROGRESS_JSON]
            val dsSnapshot = if (raw.isNullOrBlank()) {
                UserProgressSnapshot()
            } else {
                runCatching { jsonCodec.decodeFromString<UserProgressSnapshot>(raw) }
                    .getOrDefault(UserProgressSnapshot())
            }
            val vaultMirrors = PhoneFileVault.readAllMirrors(appContext)
            val baseline = recoverHighestProgress(listOf(dsSnapshot) + vaultMirrors)
            val normalized = normalizeForDay(baseline, todayEpochDay)
            val candidate = transform(normalized)
            updatedSnapshot = enforceMonotonicShield(
                previous = normalized,
                candidate = candidate,
                nowEpochMillis = System.currentTimeMillis()
            )
            prefs[KEY_PROGRESS_JSON] = jsonCodec.encodeToString(updatedSnapshot)
        }
        PhoneFileVault.writeAllMirrors(appContext, updatedSnapshot)
        updatedSnapshot
    }

    companion object {
        private val KEY_PROGRESS_JSON = stringPreferencesKey("user_progress_snapshot_json")
        private const val LEGACY_ROUND1_EXAM_DAY = 20948L
        private const val MAX_SAVED_DRAWINGS = 60

        const val FREEZE_COST_GEMS: Int = 100
        const val MAX_STREAK_FREEZES: Int = 2

        val jsonCodec: Json = Json {
            ignoreUnknownKeys = true
            encodeDefaults = true
        }

        /**
         * Selects the highest-water-mark snapshot across DataStore and all phone vault mirrors,
         * and folds monotonic mastery across every mirror so zero earned stars or XP are ever lost.
         */
        fun recoverHighestProgress(candidates: List<UserProgressSnapshot>): UserProgressSnapshot {
            if (candidates.isEmpty()) return UserProgressSnapshot()
            var winner = PhoneFileVault.selectHighestWaterMark(candidates)
            for (mirror in candidates) {
                winner = mergeMonotonicFieldsOnly(primary = winner, secondary = mirror)
            }
            return winner
        }

        /**
         * Monotonic Anti-Wipe Shield: refuses any regression in `totalXp`, `completedLessonStars`,
         * `testedOutUnits`, `unlockedBadgeIds`, or `longestStreak`, while incrementing `saveRevision`.
         */
        fun enforceMonotonicShield(
            previous: UserProgressSnapshot,
            candidate: UserProgressSnapshot,
            nowEpochMillis: Long = System.currentTimeMillis()
        ): UserProgressSnapshot {
            val guarded = mergeMonotonicFieldsOnly(primary = candidate, secondary = previous)
            val nextRevision = max(previous.saveRevision, candidate.saveRevision) + 1L
            val nextSavedAt = max(max(previous.lastSavedEpochMillis, candidate.lastSavedEpochMillis), nowEpochMillis)
            return guarded.copy(
                saveRevision = nextRevision,
                lastSavedEpochMillis = nextSavedAt
            )
        }

        private fun mergeMonotonicFieldsOnly(
            primary: UserProgressSnapshot,
            secondary: UserProgressSnapshot
        ): UserProgressSnapshot {
            val safeTotalXp = max(primary.totalXp, secondary.totalXp)
            val safeLongestStreak = max(
                max(primary.longestStreak, secondary.longestStreak),
                max(primary.currentStreak, secondary.currentStreak)
            )

            val mergedStars = if (secondary.completedLessonStars.isEmpty()) {
                primary.completedLessonStars
            } else {
                val map = primary.completedLessonStars.toMutableMap()
                secondary.completedLessonStars.forEach { (lessonId, stars) ->
                    map[lessonId] = max(map[lessonId] ?: 0, stars)
                }
                map
            }

            val mergedTestedOut = primary.testedOutUnits + secondary.testedOutUnits
            val mergedBadges = primary.unlockedBadgeIds + secondary.unlockedBadgeIds
            val mergedBestMilestones = when {
                primary.bestMilestonesPercent == null -> secondary.bestMilestonesPercent
                secondary.bestMilestonesPercent == null -> primary.bestMilestonesPercent
                else -> max(primary.bestMilestonesPercent, secondary.bestMilestonesPercent)
            }

            return primary.copy(
                totalXp = safeTotalXp,
                longestStreak = safeLongestStreak,
                completedLessonStars = mergedStars,
                testedOutUnits = mergedTestedOut,
                unlockedBadgeIds = mergedBadges,
                bestMilestonesPercent = mergedBestMilestones,
                hasCompletedPlacement = primary.hasCompletedPlacement || secondary.hasCompletedPlacement,
                activeStudyEpochDays = primary.activeStudyEpochDays + secondary.activeStudyEpochDays
            )
        }

        fun normalizeForDay(
            snapshot: UserProgressSnapshot,
            todayEpochDay: Long
        ): UserProgressSnapshot {
            val currentWeek = PacingCalculator.currentIsoEpochWeek(todayEpochDay)

            val syncedExamEpochDay = if (
                snapshot.examEpochDay == LEGACY_ROUND1_EXAM_DAY &&
                snapshot.examTargetEpochMillis == PacingCalculator.DEFAULT_EXAM_TARGET_MILLIS
            ) {
                PacingCalculator.DEFAULT_EXAM_EPOCH_DAY
            } else {
                snapshot.examEpochDay
            }

            var tripEnabled = snapshot.tripModeEnabled
            var tripEnd = snapshot.tripModeEndEpochDay
            if (tripEnabled && tripEnd != null && todayEpochDay > tripEnd) {
                tripEnabled = false
                tripEnd = null
            }

            var todayMinutes = snapshot.todayCompletedMinutes
            var streak = snapshot.currentStreak
            var freezes = snapshot.streakFreezes.coerceIn(0, MAX_STREAK_FREEZES)
            var lastCompleted = snapshot.lastCompletedEpochDay
            var isFrozen = snapshot.isMiloFrozen

            if (snapshot.todayEpochDay != todayEpochDay) {
                if (snapshot.todayEpochDay != 0L) {
                    todayMinutes = 0
                }
                if (lastCompleted != null) {
                    val gapDays = todayEpochDay - lastCompleted
                    val school = SchoolDirectory.getSchool(snapshot.selectedSchoolId)
                    val allMissedCoveredBySchoolBreak = snapshot.autoSchoolBreakTravelEnabled &&
                        gapDays > 1L &&
                        ((lastCompleted + 1L) until todayEpochDay).all { missedDay ->
                            SchoolDirectory.getActiveBreakEvent(school, missedDay) != null ||
                                PacingCalculator.isWeekendDay(missedDay)
                        }
                    when {
                        gapDays <= 1L -> {
                            if (gapDays == 0L) isFrozen = false
                        }

                        tripEnabled || allMissedCoveredBySchoolBreak -> {
                            lastCompleted = todayEpochDay - 1L
                            isFrozen = false
                        }

                        gapDays == 2L && freezes > 0 && streak > 0 -> {
                            freezes -= 1
                            lastCompleted = todayEpochDay - 1L
                            isFrozen = true
                        }

                        else -> {
                            streak = 0
                            isFrozen = false
                        }
                    }
                }
            }

            var weeklyXp = snapshot.weeklyXp
            var tierIndex = snapshot.leagueTierIndex.coerceIn(0, BotLeagueEngine.LEAGUE_NAMES.lastIndex)

            if (snapshot.weeklyEpochWeek != 0L && snapshot.weeklyEpochWeek < currentWeek) {
                if (weeklyXp > 0) {
                    val finalPrevBoard = BotLeagueEngine.buildLeaderboard(
                        userWeeklyXp = weeklyXp,
                        leagueTierIndex = tierIndex,
                        weeklyEpochWeek = snapshot.weeklyEpochWeek,
                        dayOfWeekIndex = 6,
                        hourOfDay = 23
                    )
                    if (BotLeagueEngine.isUserInPromotionZone(finalPrevBoard)) {
                        tierIndex = (tierIndex + 1).coerceAtMost(BotLeagueEngine.LEAGUE_NAMES.lastIndex)
                    }
                }
                weeklyXp = 0
            }

            return snapshot.copy(
                weeklyXp = weeklyXp,
                weeklyEpochWeek = currentWeek,
                currentStreak = streak,
                longestStreak = max(snapshot.longestStreak, streak),
                streakFreezes = freezes,
                lastCompletedEpochDay = lastCompleted,
                todayCompletedMinutes = todayMinutes,
                todayEpochDay = todayEpochDay,
                examEpochDay = syncedExamEpochDay,
                leagueTierIndex = tierIndex,
                isMiloFrozen = isFrozen,
                tripModeEnabled = tripEnabled,
                tripModeEndEpochDay = tripEnd
            )
        }

        fun applyBuyStreakFreeze(snapshot: UserProgressSnapshot): Pair<UserProgressSnapshot, Boolean> {
            val currentFreezes = snapshot.streakFreezes.coerceIn(0, MAX_STREAK_FREEZES)
            if (snapshot.gems < FREEZE_COST_GEMS || currentFreezes >= MAX_STREAK_FREEZES) {
                return snapshot.copy(streakFreezes = currentFreezes) to false
            }
            val updated = snapshot.copy(
                gems = snapshot.gems - FREEZE_COST_GEMS,
                streakFreezes = (currentFreezes + 1).coerceAtMost(MAX_STREAK_FREEZES)
            )
            return updated to true
        }

        fun applyTripMode(
            snapshot: UserProgressSnapshot,
            todayEpochDay: Long,
            enabled: Boolean,
            durationDays: Int = 7
        ): UserProgressSnapshot {
            val normalized = normalizeForDay(snapshot, todayEpochDay)
            return if (enabled) {
                normalized.copy(
                    tripModeEnabled = true,
                    tripModeEndEpochDay = todayEpochDay + durationDays.coerceIn(1, 30),
                    isMiloFrozen = false
                )
            } else {
                normalized.copy(
                    tripModeEnabled = false,
                    tripModeEndEpochDay = null
                )
            }
        }

        fun recordDailyPractice(
            normalized: UserProgressSnapshot,
            todayEpochDay: Long,
            minutesSpent: Int,
            xpEarned: Int,
            gemsEarned: Int = 0
        ): UserProgressSnapshot {
            val safeMinutes = minutesSpent.coerceAtLeast(1)
            val safeXp = xpEarned.coerceAtLeast(0)
            val safeGems = gemsEarned.coerceAtLeast(0)

            var streak = normalized.currentStreak
            val freezes = normalized.streakFreezes.coerceIn(0, MAX_STREAK_FREEZES)
            val lastCompleted = normalized.lastCompletedEpochDay

            val isFirstCompletionToday = lastCompleted != todayEpochDay
            if (isFirstCompletionToday) {
                streak = if (lastCompleted == todayEpochDay - 1L && streak > 0) {
                    streak + 1
                } else {
                    1
                }
            }

            val longest = max(normalized.longestStreak, streak)

            return normalized.copy(
                totalXp = normalized.totalXp + safeXp,
                weeklyXp = normalized.weeklyXp + safeXp,
                currentStreak = streak,
                longestStreak = longest,
                streakFreezes = freezes,
                lastCompletedEpochDay = todayEpochDay,
                todayCompletedMinutes = normalized.todayCompletedMinutes + safeMinutes,
                todayEpochDay = todayEpochDay,
                gems = normalized.gems + safeGems,
                isMiloFrozen = false,
                activeStudyEpochDays = normalized.activeStudyEpochDays + todayEpochDay
            )
        }

        fun applyPlacementOutcome(
            snapshot: UserProgressSnapshot,
            units: List<UnitSpec>,
            todayEpochDay: Long,
            outcome: PlacementOutcome,
            minutesSpent: Int,
            xpEarned: Int
        ): UserProgressSnapshot {
            val normalized = normalizeForDay(snapshot, todayEpochDay)
            val priorPace = PacingCalculator.calculate(normalized, units, todayEpochDay)
            val practiced = recordDailyPractice(
                normalized = normalized,
                todayEpochDay = todayEpochDay,
                minutesSpent = minutesSpent,
                xpEarned = xpEarned,
                gemsEarned = 25
            )

            val updatedTestedOut = practiced.testedOutUnits + outcome.masteredUnitIds
            val updatedStars = practiced.completedLessonStars.toMutableMap()

            outcome.masteredUnitIds.forEach { uId ->
                units.firstOrNull { it.id == uId }?.lessons?.forEach { lesson ->
                    updatedStars[lesson.id] = max(updatedStars[lesson.id] ?: 0, 3)
                }
            }
            outcome.fastTrackedLessonIds.forEach { lessonId ->
                updatedStars[lessonId] = max(updatedStars[lessonId] ?: 0, 2)
            }

            val updatedAcc = practiced.unitAccuracy.toMutableMap()
            val updatedLastPracticed = practiced.unitLastPracticedEpochDay.toMutableMap()
            outcome.masteredUnitIds.forEach { uId ->
                updatedAcc[uId] = max(updatedAcc[uId] ?: 0f, 1.0f)
                updatedLastPracticed[uId] = todayEpochDay
            }

            val earnedCatchUp = priorPace.state == PaceState.CATCH_UP &&
                practiced.todayCompletedMinutes >= priorPace.todayGoalMinutes

            val interim = practiced.copy(
                completedLessonStars = updatedStars,
                testedOutUnits = updatedTestedOut,
                unitAccuracy = updatedAcc,
                unitLastPracticedEpochDay = updatedLastPracticed,
                hasCompletedPlacement = true,
                placementScorePercent = outcome.scorePercent.coerceIn(0, 100),
                focusUnitIds = outcome.focusUnitIds,
                focusLessonIds = outcome.focusLessonIds
            )

            val badges = BadgeEngine.evaluateUnlockedIds(
                snapshot = interim,
                units = units,
                earnedCatchUpGoal = earnedCatchUp,
                earnedCombo10 = outcome.scorePercent >= 100
            )
            return interim.copy(unlockedBadgeIds = badges)
        }

        fun applyLessonCompletion(
            snapshot: UserProgressSnapshot,
            units: List<UnitSpec>,
            todayEpochDay: Long,
            lessonId: String,
            unitId: Int,
            stars: Int,
            accuracy: Float,
            minutesSpent: Int,
            xpEarned: Int
        ): UserProgressSnapshot {
            val normalized = normalizeForDay(snapshot, todayEpochDay)
            val priorPace = PacingCalculator.calculate(normalized, units, todayEpochDay)

            val clampedStars = stars.coerceIn(1, 3)
            val clampedAcc = accuracy.coerceIn(0f, 1f)
            val isPretestSkip = minutesSpent <= 3 && clampedStars == 3 && clampedAcc >= 0.999f
            val gemsReward = when {
                isPretestSkip -> 25
                clampedStars == 3 -> 30
                else -> 20
            }

            val practiced = recordDailyPractice(
                normalized = normalized,
                todayEpochDay = todayEpochDay,
                minutesSpent = minutesSpent,
                xpEarned = xpEarned,
                gemsEarned = gemsReward
            )

            val updatedStars = practiced.completedLessonStars.toMutableMap().apply {
                this[lessonId] = max(this[lessonId] ?: 0, clampedStars)
            }
            val updatedAcc = practiced.unitAccuracy.toMutableMap().apply {
                val prev = this[unitId]
                this[unitId] = if (prev == null) clampedAcc else ((prev * 0.5f) + (clampedAcc * 0.5f))
            }
            val updatedLessonAcc = practiced.lessonAttemptAccuracy.toMutableMap().apply {
                this[lessonId] = clampedAcc
            }
            val updatedLastPracticed = practiced.unitLastPracticedEpochDay.toMutableMap().apply {
                this[unitId] = todayEpochDay
            }

            val updatedFocusLessons = if (clampedStars >= 2 && clampedAcc >= 0.8f) {
                practiced.focusLessonIds - lessonId
            } else {
                practiced.focusLessonIds
            }

            val earnedCatchUp = priorPace.state == PaceState.CATCH_UP &&
                practiced.todayCompletedMinutes >= priorPace.todayGoalMinutes
            val interim = practiced.copy(
                completedLessonStars = updatedStars,
                unitAccuracy = updatedAcc,
                unitLastPracticedEpochDay = updatedLastPracticed,
                focusLessonIds = updatedFocusLessons,
                lessonAttemptAccuracy = updatedLessonAcc
            )
            val badges = BadgeEngine.evaluateUnlockedIds(
                snapshot = interim,
                units = units,
                earnedCatchUpGoal = earnedCatchUp,
                earnedCombo10 = clampedAcc >= 0.999f
            )
            return interim.copy(unlockedBadgeIds = badges)
        }

        fun applyUnitTestOut(
            snapshot: UserProgressSnapshot,
            units: List<UnitSpec>,
            todayEpochDay: Long,
            unitId: Int,
            passed: Boolean,
            accuracy: Float,
            minutesSpent: Int,
            xpEarned: Int
        ): UserProgressSnapshot {
            val normalized = normalizeForDay(snapshot, todayEpochDay)
            val priorPace = PacingCalculator.calculate(normalized, units, todayEpochDay)
            val practiced = recordDailyPractice(
                normalized = normalized,
                todayEpochDay = todayEpochDay,
                minutesSpent = minutesSpent,
                xpEarned = xpEarned,
                gemsEarned = if (passed) 25 else 10
            )
            val clampedAcc = accuracy.coerceIn(0f, 1f)

            val updatedTestedOut = if (passed) {
                practiced.testedOutUnits + unitId
            } else {
                practiced.testedOutUnits
            }

            val updatedStars = practiced.completedLessonStars.toMutableMap()
            var updatedFocusUnits = practiced.focusUnitIds
            var updatedFocusLessons = practiced.focusLessonIds
            if (passed) {
                val targetUnit = units.firstOrNull { it.id == unitId }
                targetUnit?.lessons?.forEach { lesson ->
                    updatedStars[lesson.id] = max(updatedStars[lesson.id] ?: 0, 3)
                    updatedFocusLessons = updatedFocusLessons - lesson.id
                }
                updatedFocusUnits = updatedFocusUnits - unitId
            }

            val updatedAcc = practiced.unitAccuracy.toMutableMap().apply {
                val prev = this[unitId]
                this[unitId] = if (prev == null) clampedAcc else max(prev, clampedAcc)
            }
            val updatedLastPracticed = practiced.unitLastPracticedEpochDay.toMutableMap().apply {
                this[unitId] = todayEpochDay
            }

            val earnedCatchUp = priorPace.state == PaceState.CATCH_UP &&
                practiced.todayCompletedMinutes >= priorPace.todayGoalMinutes
            val interim = practiced.copy(
                completedLessonStars = updatedStars,
                testedOutUnits = updatedTestedOut,
                unitAccuracy = updatedAcc,
                unitLastPracticedEpochDay = updatedLastPracticed,
                focusUnitIds = updatedFocusUnits,
                focusLessonIds = updatedFocusLessons
            )
            val badges = BadgeEngine.evaluateUnlockedIds(
                snapshot = interim,
                units = units,
                earnedCatchUpGoal = earnedCatchUp,
                earnedCombo10 = passed && clampedAcc >= 0.999f
            )
            return interim.copy(unlockedBadgeIds = badges)
        }

        fun applyQuizCompletion(
            snapshot: UserProgressSnapshot,
            units: List<UnitSpec>,
            todayEpochDay: Long,
            unitId: Int?,
            isWeeklyCumulative: Boolean,
            isMilestonesExam: Boolean,
            scorePercent: Int,
            unitBreakdown: Map<Int, Float>,
            minutesSpent: Int,
            xpEarned: Int
        ): UserProgressSnapshot {
            val normalized = normalizeForDay(snapshot, todayEpochDay)
            val priorPace = PacingCalculator.calculate(normalized, units, todayEpochDay)
            val practiced = recordDailyPractice(
                normalized = normalized,
                todayEpochDay = todayEpochDay,
                minutesSpent = minutesSpent,
                xpEarned = xpEarned,
                gemsEarned = 20
            )
            val clampedScore = scorePercent.coerceIn(0, 100)
            val overallAcc = clampedScore / 100f

            val updatedAcc = practiced.unitAccuracy.toMutableMap()
            val updatedLastPracticed = practiced.unitLastPracticedEpochDay.toMutableMap()

            if (unitId != null) {
                val prev = updatedAcc[unitId]
                updatedAcc[unitId] = if (prev == null) overallAcc else ((prev * 0.4f) + (overallAcc * 0.6f))
                updatedLastPracticed[unitId] = todayEpochDay
            }

            unitBreakdown.forEach { (uId, rawAcc) ->
                val safeAcc = rawAcc.coerceIn(0f, 1f)
                val prev = updatedAcc[uId]
                updatedAcc[uId] = if (prev == null) safeAcc else ((prev * 0.5f) + (safeAcc * 0.5f))
                updatedLastPracticed[uId] = todayEpochDay
            }

            val updatedLastWeekly = if (isWeeklyCumulative) {
                todayEpochDay
            } else {
                practiced.lastWeeklyQuizEpochDay
            }

            val updatedBestMilestones = if (isMilestonesExam) {
                max(practiced.bestMilestonesPercent ?: 0, clampedScore)
            } else {
                practiced.bestMilestonesPercent
            }

            val earnedCatchUp = priorPace.state == PaceState.CATCH_UP &&
                practiced.todayCompletedMinutes >= priorPace.todayGoalMinutes
            val interim = practiced.copy(
                unitAccuracy = updatedAcc,
                unitLastPracticedEpochDay = updatedLastPracticed,
                lastWeeklyQuizEpochDay = updatedLastWeekly,
                bestMilestonesPercent = updatedBestMilestones
            )
            val badges = BadgeEngine.evaluateUnlockedIds(
                snapshot = interim,
                units = units,
                earnedCatchUpGoal = earnedCatchUp,
                earnedCombo10 = clampedScore >= 100,
                earnedCumulativeChamp = isWeeklyCumulative && clampedScore >= 80
            )
            return interim.copy(unlockedBadgeIds = badges)
        }

        fun applyMilestonesAttempt(
            snapshot: UserProgressSnapshot,
            units: List<UnitSpec>,
            todayEpochDay: Long,
            scorePercent: Int,
            missedLessonIds: Set<String>,
            missedUnitIds: Set<Int>,
            unitBreakdown: Map<Int, Float>,
            minutesSpent: Int,
            xpEarned: Int
        ): UserProgressSnapshot {
            val normalized = normalizeForDay(snapshot, todayEpochDay)
            val priorPace = PacingCalculator.calculate(normalized, units, todayEpochDay)
            val clampedScore = scorePercent.coerceIn(0, 100)
            val practiced = recordDailyPractice(
                normalized = normalized,
                todayEpochDay = todayEpochDay,
                minutesSpent = minutesSpent,
                xpEarned = xpEarned,
                gemsEarned = if (clampedScore >= 90) 30 else 20
            )

            val updatedAcc = practiced.unitAccuracy.toMutableMap()
            val updatedLastPracticed = practiced.unitLastPracticedEpochDay.toMutableMap()
            unitBreakdown.forEach { (uId, rawAcc) ->
                val safeAcc = rawAcc.coerceIn(0f, 1f)
                val prev = updatedAcc[uId]
                updatedAcc[uId] = if (prev == null) safeAcc else ((prev * 0.4f) + (safeAcc * 0.6f))
                updatedLastPracticed[uId] = todayEpochDay
            }

            val updatedBest = max(practiced.bestMilestonesPercent ?: 0, clampedScore)
            val nextFocusLessons = if (clampedScore >= 100) emptySet() else missedLessonIds
            val nextFocusUnits = if (clampedScore >= 100) emptySet() else missedUnitIds

            val earnedCatchUp = priorPace.state == PaceState.CATCH_UP &&
                practiced.todayCompletedMinutes >= priorPace.todayGoalMinutes

            val interim = practiced.copy(
                unitAccuracy = updatedAcc,
                unitLastPracticedEpochDay = updatedLastPracticed,
                bestMilestonesPercent = updatedBest,
                focusLessonIds = nextFocusLessons,
                focusUnitIds = nextFocusUnits,
                milestonesRemediationRound = practiced.milestonesRemediationRound + 1
            )

            val badges = BadgeEngine.evaluateUnlockedIds(
                snapshot = interim,
                units = units,
                earnedCatchUpGoal = earnedCatchUp,
                earnedCombo10 = clampedScore >= 100
            )
            return interim.copy(unlockedBadgeIds = badges)
        }

        fun applyUnlimitedSession(
            snapshot: UserProgressSnapshot,
            units: List<UnitSpec>,
            todayEpochDay: Long,
            questionsAnswered: Int,
            correctCount: Int,
            minutesSpent: Int,
            lessonAccuracies: Map<String, Float>
        ): UserProgressSnapshot {
            if (questionsAnswered <= 0) return normalizeForDay(snapshot, todayEpochDay)
            val normalized = normalizeForDay(snapshot, todayEpochDay)
            val safeCorrect = correctCount.coerceIn(0, questionsAnswered)
            val xpReward = safeCorrect * 8 + 10
            val gemsReward = if (safeCorrect >= 5) {
                20 + ((safeCorrect - 5) * 2).coerceAtMost(30)
            } else {
                safeCorrect * 3
            }

            val practiced = recordDailyPractice(
                normalized = normalized,
                todayEpochDay = todayEpochDay,
                minutesSpent = minutesSpent.coerceAtLeast(1),
                xpEarned = xpReward,
                gemsEarned = gemsReward
            )

            val updatedLessonAcc = practiced.lessonAttemptAccuracy.toMutableMap()
            lessonAccuracies.forEach { (lessonId, acc) ->
                val clamped = acc.coerceIn(0f, 1f)
                val prev = updatedLessonAcc[lessonId]
                updatedLessonAcc[lessonId] = if (prev == null) clamped else ((prev * 0.4f) + (clamped * 0.6f))
            }

            val interim = practiced.copy(lessonAttemptAccuracy = updatedLessonAcc)
            val badges = BadgeEngine.evaluateUnlockedIds(
                snapshot = interim,
                units = units,
                earnedCombo10 = safeCorrect >= 10 && safeCorrect == questionsAnswered
            )
            return interim.copy(unlockedBadgeIds = badges)
        }

        fun applySaveDrawing(
            snapshot: UserProgressSnapshot,
            item: SavedDrawingItem
        ): UserProgressSnapshot {
            val filtered = snapshot.savedDrawings.filterNot { it.id == item.id }
            val updated = (listOf(item) + filtered).take(MAX_SAVED_DRAWINGS)
            return snapshot.copy(savedDrawings = updated)
        }

        fun applyDeleteDrawing(
            snapshot: UserProgressSnapshot,
            id: String
        ): UserProgressSnapshot = snapshot.copy(
            savedDrawings = snapshot.savedDrawings.filterNot { it.id == id }
        )
    }
}
