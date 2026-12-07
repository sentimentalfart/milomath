package com.milomath.grade6.engine

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.milomath.grade6.curriculum.CourseCatalog
import com.milomath.grade6.curriculum.CurriculumRepository
import com.milomath.grade6.model.BotRival
import com.milomath.grade6.model.LessonSpec
import com.milomath.grade6.model.MathQuestion
import com.milomath.grade6.model.MiloUiState
import com.milomath.grade6.model.PlacementOutcome
import com.milomath.grade6.model.SavedDrawingItem
import com.milomath.grade6.model.UnitSpec
import com.milomath.grade6.model.UserProgressSnapshot
import com.milomath.grade6.notifications.NotificationHelper
import com.milomath.grade6.notifications.ReminderScheduler
import com.milomath.grade6.widget.WidgetUpdater
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import java.time.LocalTime

/**
 * Pure state router guaranteeing strict in-memory isolation when Demo Mode is active so real
 * progress, streaks, gems, drawings, widgets, and phone vault files are never touched during demos.
 */
internal class DemoModeSandbox(initialRealSnapshot: UserProgressSnapshot = UserProgressSnapshot()) {

    var realSnapshot: UserProgressSnapshot = initialRealSnapshot
        private set

    private val _isDemoMode = MutableStateFlow(false)
    val isDemoModeFlow: StateFlow<Boolean> = _isDemoMode.asStateFlow()

    private val _demoSnapshot = MutableStateFlow(UserProgressSnapshot())
    val demoSnapshotFlow: StateFlow<UserProgressSnapshot> = _demoSnapshot.asStateFlow()

    val isDemoMode: Boolean
        get() = _isDemoMode.value

    val activeSnapshot: UserProgressSnapshot
        get() = if (_isDemoMode.value) _demoSnapshot.value else realSnapshot

    var realWriteCount: Int = 0
        private set

    fun onRealStoreLoaded(snapshot: UserProgressSnapshot) {
        realSnapshot = snapshot
    }

    fun setDemoMode(enabled: Boolean, todayEpochDay: Long = PacingCalculator.currentEpochDay()) {
        if (enabled) {
            _demoSnapshot.value = UserProgressSnapshot(
                gems = 250,
                streakFreezes = 1,
                todayEpochDay = todayEpochDay,
                weeklyEpochWeek = PacingCalculator.currentIsoEpochWeek(todayEpochDay),
                activeCourseId = realSnapshot.activeCourseId,
                selectedSchoolId = realSnapshot.selectedSchoolId
            )
            _isDemoMode.value = true
        } else {
            _isDemoMode.value = false
            _demoSnapshot.value = UserProgressSnapshot()
        }
    }

    fun mutateDemoOnly(transform: (UserProgressSnapshot) -> UserProgressSnapshot): UserProgressSnapshot {
        val next = transform(_demoSnapshot.value)
        _demoSnapshot.value = next
        return next
    }

    suspend fun mutateWithIsolation(
        persistReal: suspend ((UserProgressSnapshot) -> UserProgressSnapshot) -> UserProgressSnapshot,
        transform: (UserProgressSnapshot) -> UserProgressSnapshot
    ): UserProgressSnapshot {
        return if (_isDemoMode.value) {
            mutateDemoOnly(transform)
        } else {
            realWriteCount++
            val persisted = persistReal(transform)
            realSnapshot = persisted
            persisted
        }
    }
}

/**
 * Central state & session orchestrator for MiloMath K–College (East Cobb & Wheeler HS Edition).
 */
class MiloViewModel(application: Application) : AndroidViewModel(application) {

    companion object {
        const val EXTRA_START_DAILY_LESSON = "extra_start_daily_lesson"
    }

    private val progressStore = ProgressStore(application)
    private val sandbox = DemoModeSandbox()
    private val _authBusy = MutableStateFlow(false)
    private val _authError = MutableStateFlow<String?>(null)
    private val _cloudLeaderboard = MutableStateFlow<List<BotRival>>(emptyList())
    private var hasBootstrappedCloud = false

    private val _uiState: MutableStateFlow<MiloUiState> = MutableStateFlow(
        composeUiState(
            snapshot = UserProgressSnapshot(),
            isLoaded = false,
            isDemoMode = false
        )
    )
    val uiState: StateFlow<MiloUiState> = _uiState.asStateFlow()

    init {
        viewModelScope.launch {
            val healed = runCatching { progressStore.ensureVaultMirrorsSynced() }.getOrNull()
            if (healed != null) {
                sandbox.onRealStoreLoaded(healed)
                if (!sandbox.isDemoMode) {
                    _uiState.value = composeUiState(
                        snapshot = healed,
                        isLoaded = true,
                        isDemoMode = false
                    )
                }
            }

            progressStore.snapshotFlow.collect { snapshot ->
                sandbox.onRealStoreLoaded(snapshot)
                if (!sandbox.isDemoMode) {
                    _uiState.value = composeUiState(
                        snapshot = snapshot,
                        isLoaded = true,
                        isDemoMode = false
                    )
                }
                if (!hasBootstrappedCloud && !snapshot.authToken.isNullOrBlank() && CloudSyncClient.isConfigured()) {
                    hasBootstrappedCloud = true
                    launchCloudRefresh(snapshot)
                }
            }
        }
    }

    private fun activeUnitsFor(snapshot: UserProgressSnapshot): List<UnitSpec> =
        CurriculumRepository.getUnitsForCourse(snapshot.activeCourseId)

    fun setDemoMode(enabled: Boolean) {
        val today = PacingCalculator.currentEpochDay()
        if (enabled) {
            sandbox.setDemoMode(true, today)
            _uiState.value = composeUiState(
                snapshot = sandbox.activeSnapshot,
                isLoaded = true,
                isDemoMode = true
            )
        } else {
            sandbox.setDemoMode(false, today)
            val restoredReal = sandbox.realSnapshot
            _uiState.value = composeUiState(
                snapshot = restoredReal,
                isLoaded = true,
                isDemoMode = false
            )
            viewModelScope.launch(Dispatchers.IO) {
                val synced = progressStore.ensureVaultMirrorsSynced(today)
                sandbox.onRealStoreLoaded(synced)
                if (!sandbox.isDemoMode) {
                    _uiState.value = composeUiState(
                        snapshot = synced,
                        isLoaded = true,
                        isDemoMode = false
                    )
                }
                syncExternalSurfaces()
            }
        }
    }

    fun selectCourse(courseId: String) {
        val today = PacingCalculator.currentEpochDay()
        val validCourseId = CourseCatalog.getCourse(courseId).id

        if (sandbox.isDemoMode) {
            val demoNext = sandbox.mutateDemoOnly { snap ->
                snap.copy(activeCourseId = validCourseId)
            }
            _uiState.value = composeUiState(demoNext, isLoaded = true, isDemoMode = true)
            return
        }

        val optimistic = sandbox.realSnapshot.copy(activeCourseId = validCourseId)
        sandbox.onRealStoreLoaded(optimistic)
        _uiState.value = composeUiState(optimistic, isLoaded = true, isDemoMode = false)

        viewModelScope.launch {
            if (sandbox.isDemoMode) return@launch
            val persisted = progressStore.updateProgress(today) { snap ->
                snap.copy(activeCourseId = validCourseId)
            }
            sandbox.onRealStoreLoaded(persisted)
            if (!sandbox.isDemoMode) {
                _uiState.value = composeUiState(persisted, isLoaded = true, isDemoMode = false)
            }
            syncExternalSurfaces()
        }
    }

    fun selectSchool(schoolId: String, applyRecommendedCourse: Boolean = false) {
        val today = PacingCalculator.currentEpochDay()
        val school = SchoolDirectory.getSchool(schoolId)

        fun applySchoolTransform(snap: UserProgressSnapshot): UserProgressSnapshot {
            val nextCourse = if (applyRecommendedCourse) school.defaultCourseId else snap.activeCourseId
            return snap.copy(
                selectedSchoolId = school.id,
                examEpochDay = school.defaultExamEpochDay,
                examTargetEpochMillis = school.defaultExamTargetMillis,
                afterSchoolReminderHour = school.defaultReminderHour,
                activeCourseId = nextCourse
            )
        }

        if (sandbox.isDemoMode) {
            val demoNext = sandbox.mutateDemoOnly(::applySchoolTransform)
            _uiState.value = composeUiState(demoNext, isLoaded = true, isDemoMode = true)
            return
        }

        val optimistic = applySchoolTransform(sandbox.realSnapshot)
        sandbox.onRealStoreLoaded(optimistic)
        _uiState.value = composeUiState(optimistic, isLoaded = true, isDemoMode = false)

        viewModelScope.launch {
            if (sandbox.isDemoMode) return@launch
            val persisted = progressStore.updateProgress(today, ::applySchoolTransform)
            sandbox.onRealStoreLoaded(persisted)
            if (!sandbox.isDemoMode) {
                _uiState.value = composeUiState(persisted, isLoaded = true, isDemoMode = false)
            }
            syncExternalSurfaces()
        }
    }

    fun setAutoSchoolBreakTravel(enabled: Boolean) {
        val today = PacingCalculator.currentEpochDay()

        if (sandbox.isDemoMode) {
            val demoNext = sandbox.mutateDemoOnly { it.copy(autoSchoolBreakTravelEnabled = enabled) }
            _uiState.value = composeUiState(demoNext, isLoaded = true, isDemoMode = true)
            return
        }

        val optimistic = sandbox.realSnapshot.copy(autoSchoolBreakTravelEnabled = enabled)
        sandbox.onRealStoreLoaded(optimistic)
        _uiState.value = composeUiState(optimistic, isLoaded = true, isDemoMode = false)

        viewModelScope.launch {
            if (sandbox.isDemoMode) return@launch
            val persisted = progressStore.updateProgress(today) { it.copy(autoSchoolBreakTravelEnabled = enabled) }
            sandbox.onRealStoreLoaded(persisted)
            if (!sandbox.isDemoMode) {
                _uiState.value = composeUiState(persisted, isLoaded = true, isDemoMode = false)
            }
            syncExternalSurfaces()
        }
    }

    fun linkEcmsCalendar(hasPermission: Boolean): Boolean {
        if (!hasPermission) return false
        val today = PacingCalculator.currentEpochDay()

        if (sandbox.isDemoMode) {
            val demoNext = sandbox.mutateDemoOnly { snap ->
                snap.copy(ecmsCalendarLinked = true, calendarSynced = true)
            }
            _uiState.value = composeUiState(demoNext, isLoaded = true, isDemoMode = true)
            return true
        }

        val current = sandbox.activeSnapshot
        val optimistic = current.copy(ecmsCalendarLinked = true, calendarSynced = true)
        sandbox.onRealStoreLoaded(optimistic)
        _uiState.value = composeUiState(optimistic, isLoaded = true, isDemoMode = false)

        viewModelScope.launch(Dispatchers.IO) {
            EcmsCalendarEngine.syncToPhoneCalendar(
                context = getApplication(),
                reminderHour = current.afterSchoolReminderHour,
                examTargetEpochMillis = current.examTargetEpochMillis
            )
            val persisted = progressStore.updateProgress(today) { snap ->
                snap.copy(ecmsCalendarLinked = true, calendarSynced = true)
            }
            sandbox.onRealStoreLoaded(persisted)
            if (!sandbox.isDemoMode) {
                _uiState.value = composeUiState(persisted, isLoaded = true, isDemoMode = false)
            }
            syncExternalSurfaces()
        }
        return true
    }

    fun buildDailySessionLessons(): List<LessonSpec> {
        val current = _uiState.value
        val snapshot = current.progress
        val units = current.units.ifEmpty { activeUnitsFor(snapshot) }

        val uncompletedCore = units
            .filter { !PacingCalculator.isCapstoneUnit(it) && it.id !in snapshot.testedOutUnits }
            .flatMap { it.lessons }
            .filter { (snapshot.completedLessonStars[it.id] ?: 0) == 0 }

        val remainingMinutesToday = (current.pace.todayGoalMinutes - snapshot.todayCompletedMinutes)
            .coerceAtLeast(PacingCalculator.BASELINE_GOAL_MINUTES)
        val desiredLessonCount = if (remainingMinutesToday >= 18) 2 else 1

        if (uncompletedCore.isNotEmpty()) {
            return uncompletedCore.take(desiredLessonCount)
        }

        val uncompletedCapstone = units
            .filter { PacingCalculator.isCapstoneUnit(it) && it.id !in snapshot.testedOutUnits }
            .flatMap { it.lessons }
            .filter { (snapshot.completedLessonStars[it.id] ?: 0) == 0 }

        if (uncompletedCapstone.isNotEmpty()) {
            return uncompletedCapstone.take(1)
        }

        val fallback = units.lastOrNull()?.lessons?.firstOrNull()
            ?: units.firstOrNull()?.lessons?.firstOrNull()
        return listOfNotNull(fallback)
    }

    fun buildPlacementQuestions(): List<MathQuestion> =
        CurriculumRepository.buildInitialPlacementTest(courseId = _uiState.value.progress.activeCourseId)

    fun completePlacementTest(
        resultsByQuestionId: Map<String, Boolean>,
        minutesSpent: Int
    ): PlacementOutcome {
        val courseId = _uiState.value.progress.activeCourseId
        val outcome = CurriculumRepository.evaluatePlacementResults(resultsByQuestionId, courseId)
        val correctCount = resultsByQuestionId.values.count { it }
        val xpEarned = 40 + correctCount * 5
        val today = PacingCalculator.currentEpochDay()
        val units = CurriculumRepository.getUnitsForCourse(courseId)

        if (sandbox.isDemoMode) {
            val demoUpdated = sandbox.mutateDemoOnly { snap ->
                ProgressStore.applyPlacementOutcome(snap, units, today, outcome, minutesSpent, xpEarned)
            }
            _uiState.value = composeUiState(demoUpdated, isLoaded = true, isDemoMode = true)
            return outcome
        }

        val optimistic = ProgressStore.applyPlacementOutcome(
            snapshot = sandbox.realSnapshot,
            units = units,
            todayEpochDay = today,
            outcome = outcome,
            minutesSpent = minutesSpent,
            xpEarned = xpEarned
        )
        sandbox.onRealStoreLoaded(optimistic)
        _uiState.value = composeUiState(optimistic, isLoaded = true, isDemoMode = false)

        viewModelScope.launch {
            if (sandbox.isDemoMode) return@launch
            val persisted = progressStore.updateProgress(today) { snapshot ->
                ProgressStore.applyPlacementOutcome(
                    snapshot = snapshot,
                    units = CurriculumRepository.getUnitsForCourse(snapshot.activeCourseId),
                    todayEpochDay = today,
                    outcome = outcome,
                    minutesSpent = minutesSpent,
                    xpEarned = xpEarned
                )
            }
            sandbox.onRealStoreLoaded(persisted)
            if (!sandbox.isDemoMode) {
                _uiState.value = composeUiState(persisted, isLoaded = true, isDemoMode = false)
            }
            syncExternalSurfaces()
        }
        return outcome
    }

    fun skipPlacementTest() {
        val today = PacingCalculator.currentEpochDay()

        if (sandbox.isDemoMode) {
            val demoUpdated = sandbox.mutateDemoOnly { it.copy(hasCompletedPlacement = true) }
            _uiState.value = composeUiState(demoUpdated, isLoaded = true, isDemoMode = true)
            return
        }

        val optimistic = sandbox.realSnapshot.copy(hasCompletedPlacement = true)
        sandbox.onRealStoreLoaded(optimistic)
        _uiState.value = composeUiState(optimistic, isLoaded = true, isDemoMode = false)

        viewModelScope.launch {
            if (sandbox.isDemoMode) return@launch
            val updated = progressStore.updateProgress(today) { snapshot ->
                snapshot.copy(hasCompletedPlacement = true)
            }
            sandbox.onRealStoreLoaded(updated)
            if (!sandbox.isDemoMode) {
                _uiState.value = composeUiState(updated, isLoaded = true, isDemoMode = false)
            }
            syncExternalSurfaces()
        }
    }

    fun buildRemediationLessons(
        missedLessonIds: Set<String>,
        missedUnitIds: Set<Int>
    ): List<LessonSpec> = CurriculumRepository.buildRemediationLessons(
        missedLessonIds = missedLessonIds,
        missedUnitIds = missedUnitIds,
        courseId = _uiState.value.progress.activeCourseId
    )

    fun buildTargetedMilestonesQuestions(): List<MathQuestion> {
        val snap = _uiState.value.progress
        return CurriculumRepository.buildTargetedMilestonesExam(
            focusUnitIds = snap.focusUnitIds,
            questionCount = 20,
            courseId = snap.activeCourseId
        )
    }

    fun recordMilestonesAttempt(
        scorePercent: Int,
        missedLessonIds: Set<String>,
        missedUnitIds: Set<Int>,
        unitBreakdown: Map<Int, Float>,
        minutesSpent: Int,
        xpEarned: Int
    ) {
        val today = PacingCalculator.currentEpochDay()

        if (sandbox.isDemoMode) {
            val demoUpdated = sandbox.mutateDemoOnly { snap ->
                ProgressStore.applyMilestonesAttempt(
                    snap, activeUnitsFor(snap), today, scorePercent, missedLessonIds, missedUnitIds, unitBreakdown, minutesSpent, xpEarned
                )
            }
            _uiState.value = composeUiState(demoUpdated, isLoaded = true, isDemoMode = true)
            return
        }

        viewModelScope.launch {
            if (sandbox.isDemoMode) return@launch
            val updated = progressStore.updateProgress(today) { snapshot ->
                ProgressStore.applyMilestonesAttempt(
                    snapshot = snapshot,
                    units = activeUnitsFor(snapshot),
                    todayEpochDay = today,
                    scorePercent = scorePercent,
                    missedLessonIds = missedLessonIds,
                    missedUnitIds = missedUnitIds,
                    unitBreakdown = unitBreakdown,
                    minutesSpent = minutesSpent,
                    xpEarned = xpEarned
                )
            }
            sandbox.onRealStoreLoaded(updated)
            if (!sandbox.isDemoMode) {
                _uiState.value = composeUiState(updated, isLoaded = true, isDemoMode = false)
            }
            syncExternalSurfaces()
        }
    }

    fun updateExamTargetMillis(examTargetEpochMillis: Long) {
        val today = PacingCalculator.currentEpochDay()
        val derivedExamEpochDay = PacingCalculator.epochDayFromTargetMillis(examTargetEpochMillis)

        if (sandbox.isDemoMode) {
            val demoUpdated = sandbox.mutateDemoOnly { snap ->
                snap.copy(examTargetEpochMillis = examTargetEpochMillis, examEpochDay = derivedExamEpochDay)
            }
            _uiState.value = composeUiState(demoUpdated, isLoaded = true, isDemoMode = true)
            return
        }

        viewModelScope.launch {
            if (sandbox.isDemoMode) return@launch
            val updated = progressStore.updateProgress(today) { snapshot ->
                snapshot.copy(
                    examTargetEpochMillis = examTargetEpochMillis,
                    examEpochDay = derivedExamEpochDay
                )
            }
            sandbox.onRealStoreLoaded(updated)
            if (!sandbox.isDemoMode) {
                _uiState.value = composeUiState(updated, isLoaded = true, isDemoMode = false)
            }
            syncExternalSurfaces()
        }
    }

    fun buyStreakFreeze(): Boolean {
        if (sandbox.isDemoMode) {
            val (demoNext, purchased) = ProgressStore.applyBuyStreakFreeze(sandbox.activeSnapshot)
            if (!purchased) return false
            sandbox.mutateDemoOnly { demoNext }
            _uiState.value = composeUiState(demoNext, isLoaded = true, isDemoMode = true)
            return true
        }

        val currentSnap = sandbox.realSnapshot
        val (optimisticSnap, purchased) = ProgressStore.applyBuyStreakFreeze(currentSnap)
        if (!purchased) return false

        sandbox.onRealStoreLoaded(optimisticSnap)
        _uiState.value = composeUiState(optimisticSnap, isLoaded = true, isDemoMode = false)

        viewModelScope.launch {
            if (sandbox.isDemoMode) return@launch
            val today = PacingCalculator.currentEpochDay()
            val persisted = progressStore.updateProgress(today) { snapshot ->
                ProgressStore.applyBuyStreakFreeze(snapshot).first
            }
            sandbox.onRealStoreLoaded(persisted)
            if (!sandbox.isDemoMode) {
                _uiState.value = composeUiState(persisted, isLoaded = true, isDemoMode = false)
            }
            syncExternalSurfaces()
        }
        return true
    }

    fun setTripMode(enabled: Boolean, durationDays: Int = 7) {
        val today = PacingCalculator.currentEpochDay()

        if (sandbox.isDemoMode) {
            val demoNext = sandbox.mutateDemoOnly { snap ->
                ProgressStore.applyTripMode(snap, today, enabled, durationDays)
            }
            _uiState.value = composeUiState(demoNext, isLoaded = true, isDemoMode = true)
            return
        }

        val optimistic = ProgressStore.applyTripMode(sandbox.realSnapshot, today, enabled, durationDays)
        sandbox.onRealStoreLoaded(optimistic)
        _uiState.value = composeUiState(optimistic, isLoaded = true, isDemoMode = false)

        viewModelScope.launch {
            if (sandbox.isDemoMode) return@launch
            val persisted = progressStore.updateProgress(today) { snapshot ->
                ProgressStore.applyTripMode(snapshot, today, enabled, durationDays)
            }
            sandbox.onRealStoreLoaded(persisted)
            if (!sandbox.isDemoMode) {
                _uiState.value = composeUiState(persisted, isLoaded = true, isDemoMode = false)
            }
            syncExternalSurfaces()
        }
    }

    fun markCalendarSynced() {
        val today = PacingCalculator.currentEpochDay()

        if (sandbox.isDemoMode) {
            val demoNext = sandbox.mutateDemoOnly { it.copy(calendarSynced = true) }
            _uiState.value = composeUiState(demoNext, isLoaded = true, isDemoMode = true)
            return
        }

        val optimistic = sandbox.realSnapshot.copy(calendarSynced = true)
        sandbox.onRealStoreLoaded(optimistic)
        _uiState.value = composeUiState(optimistic, isLoaded = true, isDemoMode = false)

        viewModelScope.launch {
            if (sandbox.isDemoMode) return@launch
            val persisted = progressStore.updateProgress(today) { snapshot ->
                snapshot.copy(calendarSynced = true)
            }
            sandbox.onRealStoreLoaded(persisted)
            if (!sandbox.isDemoMode) {
                _uiState.value = composeUiState(persisted, isLoaded = true, isDemoMode = false)
            }
        }
    }

    fun saveDrawingToCollection(item: SavedDrawingItem) {
        val today = PacingCalculator.currentEpochDay()

        if (sandbox.isDemoMode) {
            val demoNext = sandbox.mutateDemoOnly { snap ->
                ProgressStore.applySaveDrawing(snap, item)
            }
            _uiState.value = composeUiState(demoNext, isLoaded = true, isDemoMode = true)
            return
        }

        val optimistic = ProgressStore.applySaveDrawing(sandbox.realSnapshot, item)
        sandbox.onRealStoreLoaded(optimistic)
        _uiState.value = composeUiState(optimistic, isLoaded = true, isDemoMode = false)

        viewModelScope.launch {
            if (sandbox.isDemoMode) return@launch
            val persisted = progressStore.updateProgress(today) { snapshot ->
                ProgressStore.applySaveDrawing(snapshot, item)
            }
            sandbox.onRealStoreLoaded(persisted)
            if (!sandbox.isDemoMode) {
                _uiState.value = composeUiState(persisted, isLoaded = true, isDemoMode = false)
            }
        }
    }

    fun deleteSavedDrawing(id: String) {
        val today = PacingCalculator.currentEpochDay()

        if (sandbox.isDemoMode) {
            val demoNext = sandbox.mutateDemoOnly { snap ->
                ProgressStore.applyDeleteDrawing(snap, id)
            }
            _uiState.value = composeUiState(demoNext, isLoaded = true, isDemoMode = true)
            return
        }

        val optimistic = ProgressStore.applyDeleteDrawing(sandbox.realSnapshot, id)
        sandbox.onRealStoreLoaded(optimistic)
        _uiState.value = composeUiState(optimistic, isLoaded = true, isDemoMode = false)

        viewModelScope.launch {
            if (sandbox.isDemoMode) return@launch
            val persisted = progressStore.updateProgress(today) { snapshot ->
                ProgressStore.applyDeleteDrawing(snapshot, id)
            }
            sandbox.onRealStoreLoaded(persisted)
            if (!sandbox.isDemoMode) {
                _uiState.value = composeUiState(persisted, isLoaded = true, isDemoMode = false)
            }
        }
    }

    fun recordUnlimitedSession(
        questionsAnswered: Int,
        correctCount: Int,
        minutesSpent: Int,
        lessonAccuracies: Map<String, Float>
    ) {
        if (questionsAnswered <= 0) return
        val today = PacingCalculator.currentEpochDay()

        if (sandbox.isDemoMode) {
            val demoNext = sandbox.mutateDemoOnly { snap ->
                ProgressStore.applyUnlimitedSession(
                    snap, activeUnitsFor(snap), today, questionsAnswered, correctCount, minutesSpent, lessonAccuracies
                )
            }
            _uiState.value = composeUiState(demoNext, isLoaded = true, isDemoMode = true)
            return
        }

        viewModelScope.launch {
            if (sandbox.isDemoMode) return@launch
            val updated = progressStore.updateProgress(today) { snapshot ->
                ProgressStore.applyUnlimitedSession(
                    snapshot = snapshot,
                    units = activeUnitsFor(snapshot),
                    todayEpochDay = today,
                    questionsAnswered = questionsAnswered,
                    correctCount = correctCount,
                    minutesSpent = minutesSpent,
                    lessonAccuracies = lessonAccuracies
                )
            }
            sandbox.onRealStoreLoaded(updated)
            if (!sandbox.isDemoMode) {
                _uiState.value = composeUiState(updated, isLoaded = true, isDemoMode = false)
            }
            syncExternalSurfaces()
        }
    }

    fun nextUnlimitedQuestion(
        unitFilter: Int?,
        excludeIds: Set<String>,
        seedCounter: Int
    ): MathQuestion {
        val snap = _uiState.value.progress
        val weakUnits = buildSet {
            addAll(snap.focusUnitIds)
            snap.unitAccuracy.forEach { (uId, acc) ->
                if (acc < 0.78f) add(uId)
            }
            snap.lessonAttemptAccuracy.forEach { (lessonId, acc) ->
                if (acc < 0.78f) {
                    CurriculumRepository.getLesson(lessonId)?.unitId?.let { add(it) }
                }
            }
        }
        return CurriculumRepository.nextUnlimitedQuestion(
            unitFilter = unitFilter,
            weakUnitIds = weakUnits,
            excludeIds = excludeIds,
            seedCounter = seedCounter,
            courseId = snap.activeCourseId
        )
    }

    fun getWeakLessons(): List<LessonSpec> {
        val snap = _uiState.value.progress
        return CurriculumRepository.getWeakLessons(
            lessonAccuracy = snap.lessonAttemptAccuracy,
            focusLessonIds = snap.focusLessonIds,
            completedLessonStars = snap.completedLessonStars,
            courseId = snap.activeCourseId
        )
    }

    fun buildWeakSpotQuestions(count: Int = 10): List<MathQuestion> {
        val snap = _uiState.value.progress
        return CurriculumRepository.buildWeakSpotPractice(
            lessonAccuracy = snap.lessonAttemptAccuracy,
            unitAccuracy = snap.unitAccuracy,
            focusLessonIds = snap.focusLessonIds,
            focusUnitIds = snap.focusUnitIds,
            count = count,
            courseId = snap.activeCourseId
        )
    }

    fun sendPreviewGuiltNotification(style: String = "savage") {
        val current = _uiState.value
        NotificationHelper.postPreviewGuiltNotification(
            context = getApplication(),
            style = style,
            streak = current.progress.currentStreak,
            goalMinutes = current.pace.todayGoalMinutes
        )
    }

    fun buildWeeklyCumulativeQuestions(): List<MathQuestion> {
        val current = _uiState.value
        val snapshot = current.progress
        val today = PacingCalculator.currentEpochDay()

        val activeUnitIds = buildSet {
            addAll(snapshot.testedOutUnits)
            addAll(snapshot.focusUnitIds)
            current.units.forEach { unit ->
                if (unit.lessons.any { (snapshot.completedLessonStars[it.id] ?: 0) > 0 }) {
                    add(unit.id)
                }
            }
            current.recommendedLesson?.unitId?.let { add(it) }
            if (isEmpty() && current.units.isNotEmpty()) add(current.units.first().id)
        }

        return CurriculumRepository.buildWeeklyCumulativeQuiz(
            unlockedOrCompletedUnits = activeUnitIds,
            unitAccuracy = snapshot.unitAccuracy,
            unitLastPracticedEpochDay = snapshot.unitLastPracticedEpochDay,
            todayEpochDay = today,
            count = 8,
            courseId = snapshot.activeCourseId
        )
    }

    fun buildMilestonesExamQuestions(): List<MathQuestion> =
        CurriculumRepository.buildMilestonesPracticeExam(
            questionCount = 20,
            courseId = _uiState.value.progress.activeCourseId
        )

    fun checkAnswer(
        question: MathQuestion,
        primary: String,
        secondary: String? = null
    ): Boolean = CurriculumRepository.checkAnswer(
        question = question,
        primaryInput = primary,
        secondaryInput = secondary
    )

    fun completeLesson(
        lessonId: String,
        unitId: Int,
        stars: Int,
        accuracy: Float,
        minutesSpent: Int,
        xpEarned: Int
    ) {
        val today = PacingCalculator.currentEpochDay()

        if (sandbox.isDemoMode) {
            val demoUpdated = sandbox.mutateDemoOnly { snap ->
                ProgressStore.applyLessonCompletion(
                    snap, activeUnitsFor(snap), today, lessonId, unitId, stars, accuracy, minutesSpent, xpEarned
                )
            }
            _uiState.value = composeUiState(demoUpdated, isLoaded = true, isDemoMode = true)
            return
        }

        viewModelScope.launch {
            if (sandbox.isDemoMode) return@launch
            val updated = progressStore.updateProgress(today) { snapshot ->
                ProgressStore.applyLessonCompletion(
                    snapshot = snapshot,
                    units = activeUnitsFor(snapshot),
                    todayEpochDay = today,
                    lessonId = lessonId,
                    unitId = unitId,
                    stars = stars,
                    accuracy = accuracy,
                    minutesSpent = minutesSpent,
                    xpEarned = xpEarned
                )
            }
            sandbox.onRealStoreLoaded(updated)
            if (!sandbox.isDemoMode) {
                _uiState.value = composeUiState(updated, isLoaded = true, isDemoMode = false)
            }
            syncExternalSurfaces()
        }
    }

    fun completeUnitTestOut(
        unitId: Int,
        passed: Boolean,
        accuracy: Float,
        minutesSpent: Int,
        xpEarned: Int
    ) {
        val today = PacingCalculator.currentEpochDay()

        if (sandbox.isDemoMode) {
            val demoUpdated = sandbox.mutateDemoOnly { snap ->
                ProgressStore.applyUnitTestOut(
                    snap, activeUnitsFor(snap), today, unitId, passed, accuracy, minutesSpent, xpEarned
                )
            }
            _uiState.value = composeUiState(demoUpdated, isLoaded = true, isDemoMode = true)
            return
        }

        viewModelScope.launch {
            if (sandbox.isDemoMode) return@launch
            val updated = progressStore.updateProgress(today) { snapshot ->
                ProgressStore.applyUnitTestOut(
                    snapshot = snapshot,
                    units = activeUnitsFor(snapshot),
                    todayEpochDay = today,
                    unitId = unitId,
                    passed = passed,
                    accuracy = accuracy,
                    minutesSpent = minutesSpent,
                    xpEarned = xpEarned
                )
            }
            sandbox.onRealStoreLoaded(updated)
            if (!sandbox.isDemoMode) {
                _uiState.value = composeUiState(updated, isLoaded = true, isDemoMode = false)
            }
            syncExternalSurfaces()
        }
    }

    fun completeQuiz(
        unitId: Int?,
        isWeeklyCumulative: Boolean,
        isMilestonesExam: Boolean,
        scorePercent: Int,
        unitBreakdown: Map<Int, Float>,
        minutesSpent: Int,
        xpEarned: Int
    ) {
        val today = PacingCalculator.currentEpochDay()

        if (sandbox.isDemoMode) {
            val demoUpdated = sandbox.mutateDemoOnly { snap ->
                ProgressStore.applyQuizCompletion(
                    snap, activeUnitsFor(snap), today, unitId, isWeeklyCumulative, isMilestonesExam, scorePercent, unitBreakdown, minutesSpent, xpEarned
                )
            }
            _uiState.value = composeUiState(demoUpdated, isLoaded = true, isDemoMode = true)
            return
        }

        viewModelScope.launch {
            if (sandbox.isDemoMode) return@launch
            val updated = progressStore.updateProgress(today) { snapshot ->
                ProgressStore.applyQuizCompletion(
                    snapshot = snapshot,
                    units = activeUnitsFor(snapshot),
                    todayEpochDay = today,
                    unitId = unitId,
                    isWeeklyCumulative = isWeeklyCumulative,
                    isMilestonesExam = isMilestonesExam,
                    scorePercent = scorePercent,
                    unitBreakdown = unitBreakdown,
                    minutesSpent = minutesSpent,
                    xpEarned = xpEarned
                )
            }
            sandbox.onRealStoreLoaded(updated)
            if (!sandbox.isDemoMode) {
                _uiState.value = composeUiState(updated, isLoaded = true, isDemoMode = false)
            }
            syncExternalSurfaces()
        }
    }

    fun updateSettings(
        examEpochDay: Long,
        darkThemePref: Boolean?,
        notificationsEnabled: Boolean,
        afterSchoolHour: Int,
        eveningHour: Int
    ) {
        val today = PacingCalculator.currentEpochDay()

        fun applySettingsTransform(snapshot: UserProgressSnapshot): UserProgressSnapshot {
            val school = SchoolDirectory.getSchool(snapshot.selectedSchoolId)
            val updatedTargetMillis = if (examEpochDay != snapshot.examEpochDay) {
                PacingCalculator.targetMillisFromEpochDay(
                    examEpochDay = examEpochDay,
                    hour = school.bellStartHour,
                    minute = school.bellStartMinute
                )
            } else {
                snapshot.examTargetEpochMillis
            }
            return snapshot.copy(
                examEpochDay = examEpochDay,
                examTargetEpochMillis = updatedTargetMillis,
                darkThemePref = darkThemePref,
                notificationsEnabled = notificationsEnabled,
                afterSchoolReminderHour = afterSchoolHour.coerceIn(0, 23),
                eveningReminderHour = eveningHour.coerceIn(0, 23)
            )
        }

        if (sandbox.isDemoMode) {
            val demoUpdated = sandbox.mutateDemoOnly(::applySettingsTransform)
            _uiState.value = composeUiState(demoUpdated, isLoaded = true, isDemoMode = true)
            return
        }

        viewModelScope.launch {
            if (sandbox.isDemoMode) return@launch
            val updated = progressStore.updateProgress(today, ::applySettingsTransform)
            sandbox.onRealStoreLoaded(updated)
            if (!sandbox.isDemoMode) {
                _uiState.value = composeUiState(updated, isLoaded = true, isDemoMode = false)
            }
            syncExternalSurfaces()
        }
    }

    fun sendTestNotification() {
        NotificationHelper.postTestNotification(getApplication())
    }

    fun clearAuthError() {
        _authError.value = null
        refreshActiveUiState()
    }

    fun registerAccount(
        username: String,
        password: String,
        displayName: String,
        gradeLevel: String,
        schoolId: String,
        courseId: String,
        dailyGoalMinutes: Int
    ) {
        if (!CloudSyncClient.isConfigured()) {
            _authError.value = "Cloud server URL is not configured in this build. Continue offline or add MILO_API_URL in local.properties."
            refreshActiveUiState()
            return
        }
        viewModelScope.launch {
            _authBusy.value = true
            _authError.value = null
            refreshActiveUiState()

            val seed = sandbox.realSnapshot.copy(
                displayName = displayName.ifBlank { username },
                gradeLevelLabel = gradeLevel,
                selectedSchoolId = schoolId,
                activeCourseId = courseId,
                dailyGoalMinutes = dailyGoalMinutes.coerceIn(5, 60),
                hasCompletedOnboarding = true
            )
            val result = CloudSyncClient.register(
                username = username.trim(),
                password = password,
                displayName = displayName.trim().ifBlank { username.trim() },
                gradeLevel = gradeLevel,
                schoolId = schoolId,
                activeCourseId = courseId,
                dailyGoalMinutes = dailyGoalMinutes.coerceIn(5, 60),
                seedProgress = seed
            )
            _authBusy.value = false
            result.fold(
                onSuccess = { authRes ->
                    val merged = applyCloudAuthResult(authRes)
                    if (sandbox.isDemoMode) {
                        sandbox.setDemoMode(false, PacingCalculator.currentEpochDay())
                    }
                    _uiState.value = composeUiState(merged, isLoaded = true, isDemoMode = false)
                    refreshCloudLeaderboard(authRes.token)
                    syncExternalSurfaces()
                },
                onFailure = { err ->
                    _authError.value = err.message ?: "Unable to create account."
                    refreshActiveUiState()
                }
            )
        }
    }

    fun loginAccount(username: String, password: String) {
        if (!CloudSyncClient.isConfigured()) {
            _authError.value = "Cloud server URL is not configured in this build."
            refreshActiveUiState()
            return
        }
        viewModelScope.launch {
            _authBusy.value = true
            _authError.value = null
            refreshActiveUiState()

            val fallback = sandbox.realSnapshot
            val result = CloudSyncClient.login(username.trim(), password, fallback)
            _authBusy.value = false
            result.fold(
                onSuccess = { authRes ->
                    val merged = applyCloudAuthResult(authRes)
                    if (sandbox.isDemoMode) {
                        sandbox.setDemoMode(false, PacingCalculator.currentEpochDay())
                    }
                    _uiState.value = composeUiState(merged, isLoaded = true, isDemoMode = false)
                    refreshCloudLeaderboard(authRes.token)
                    syncExternalSurfaces()
                },
                onFailure = { err ->
                    _authError.value = err.message ?: "Sign in failed."
                    refreshActiveUiState()
                }
            )
        }
    }

    fun completeOfflineProfile(
        displayName: String,
        gradeLevel: String,
        schoolId: String,
        courseId: String,
        dailyGoalMinutes: Int
    ) {
        val today = PacingCalculator.currentEpochDay()
        val school = SchoolDirectory.getSchool(schoolId)
        val validCourseId = CourseCatalog.getCourse(courseId).id

        fun applyProfile(snap: UserProgressSnapshot): UserProgressSnapshot = snap.copy(
            displayName = displayName.trim().ifBlank { "Student" },
            gradeLevelLabel = gradeLevel,
            selectedSchoolId = school.id,
            activeCourseId = validCourseId,
            examEpochDay = school.defaultExamEpochDay,
            examTargetEpochMillis = school.defaultExamTargetMillis,
            afterSchoolReminderHour = school.defaultReminderHour,
            dailyGoalMinutes = dailyGoalMinutes.coerceIn(5, 60),
            hasCompletedOnboarding = true
        )

        viewModelScope.launch {
            if (sandbox.isDemoMode) {
                sandbox.setDemoMode(false, today)
            }
            val saved = progressStore.updateProgress(today, ::applyProfile)
            sandbox.onRealStoreLoaded(saved)
            _uiState.value = composeUiState(saved, isLoaded = true, isDemoMode = false)
            syncExternalSurfaces()
        }
    }

    fun signOutAccount() {
        val today = PacingCalculator.currentEpochDay()
        viewModelScope.launch {
            val updated = progressStore.updateProgress(today) { snap ->
                snap.copy(authToken = null, accountUsername = null)
            }
            sandbox.onRealStoreLoaded(updated)
            _cloudLeaderboard.value = emptyList()
            _authError.value = null
            if (!sandbox.isDemoMode) {
                _uiState.value = composeUiState(updated, isLoaded = true, isDemoMode = false)
            }
        }
    }

    private suspend fun applyCloudAuthResult(authRes: CloudAuthResult): UserProgressSnapshot {
        val today = PacingCalculator.currentEpochDay()
        val school = SchoolDirectory.getSchool(authRes.user.schoolId)
        val cloudSnap = authRes.progress.copy(
            authToken = authRes.token,
            accountUsername = authRes.user.username,
            displayName = authRes.user.displayName.ifBlank { authRes.user.username },
            gradeLevelLabel = authRes.user.gradeLevel,
            selectedSchoolId = school.id,
            activeCourseId = CourseCatalog.getCourse(authRes.user.activeCourseId).id,
            dailyGoalMinutes = authRes.user.dailyGoalMinutes.coerceIn(5, 60),
            hasCompletedOnboarding = true
        )
        val persisted = progressStore.updateProgress(today) { current ->
            val merged = ProgressStore.enforceMonotonicShield(previous = current, candidate = cloudSnap)
            merged.copy(
                authToken = authRes.token,
                accountUsername = authRes.user.username,
                displayName = cloudSnap.displayName,
                gradeLevelLabel = cloudSnap.gradeLevelLabel,
                selectedSchoolId = cloudSnap.selectedSchoolId,
                activeCourseId = cloudSnap.activeCourseId,
                dailyGoalMinutes = cloudSnap.dailyGoalMinutes,
                hasCompletedOnboarding = true
            )
        }
        sandbox.onRealStoreLoaded(persisted)
        CloudSyncClient.pushProgress(authRes.token, persisted)
        return persisted
    }

    private fun launchCloudRefresh(snapshot: UserProgressSnapshot) {
        val token = snapshot.authToken?.takeIf { it.isNotBlank() } ?: return
        viewModelScope.launch(Dispatchers.IO) {
            CloudSyncClient.fetchMe(token, snapshot).onSuccess { authRes ->
                val merged = applyCloudAuthResult(authRes)
                if (!sandbox.isDemoMode) {
                    _uiState.value = composeUiState(merged, isLoaded = true, isDemoMode = false)
                }
            }
            refreshCloudLeaderboard(token)
        }
    }

    private suspend fun refreshCloudLeaderboard(token: String) {
        CloudSyncClient.fetchLeaderboard(token).onSuccess { rows ->
            if (rows.isNotEmpty()) {
                _cloudLeaderboard.value = rows
                refreshActiveUiState()
            }
        }
    }

    private fun refreshActiveUiState() {
        val snap = sandbox.activeSnapshot
        _uiState.value = composeUiState(
            snapshot = snap,
            isLoaded = _uiState.value.isLoaded,
            isDemoMode = sandbox.isDemoMode
        )
    }

    private suspend fun syncExternalSurfaces() {
        if (sandbox.isDemoMode) return
        val app = getApplication<Application>()
        WidgetUpdater.refreshAll(app)
        ReminderScheduler.scheduleDailyReminders(app)
        val latest = sandbox.realSnapshot
        val token = latest.authToken
        if (!token.isNullOrBlank() && CloudSyncClient.isConfigured()) {
            CloudSyncClient.pushProgress(token, latest)
            refreshCloudLeaderboard(token)
        }
    }

    private fun composeUiState(
        snapshot: UserProgressSnapshot,
        isLoaded: Boolean,
        isDemoMode: Boolean
    ): MiloUiState {
        val today = PacingCalculator.currentEpochDay()
        val currentWeek = PacingCalculator.currentIsoEpochWeek(today)
        val dayOfWeek = PacingCalculator.dayOfWeekIndex(today)
        val hourOfDay = LocalTime.now().hour

        val units = activeUnitsFor(snapshot)
        val activeCourse = CourseCatalog.getCourse(snapshot.activeCourseId)
        val selectedSchool = SchoolDirectory.getSchool(snapshot.selectedSchoolId)

        val pace = PacingCalculator.calculate(snapshot, units, today, hourOfDay)
        val botLeaderboard = BotLeagueEngine.buildLeaderboard(
            userWeeklyXp = snapshot.weeklyXp,
            leagueTierIndex = snapshot.leagueTierIndex,
            weeklyEpochWeek = snapshot.weeklyEpochWeek.takeIf { it != 0L } ?: currentWeek,
            dayOfWeekIndex = dayOfWeek,
            hourOfDay = hourOfDay
        )
        val cloudRows = _cloudLeaderboard.value
        val leaderboard = if (!snapshot.authToken.isNullOrBlank() && cloudRows.isNotEmpty()) {
            cloudRows
        } else {
            botLeaderboard
        }
        val badges = BadgeEngine.buildBadges(snapshot, units)

        val lastWeeklyDay = snapshot.lastWeeklyQuizEpochDay
        val isWeeklyDue = lastWeeklyDay == null ||
            PacingCalculator.currentIsoEpochWeek(lastWeeklyDay) < currentWeek

        val recommendedLesson = findNextRecommendedLesson(snapshot, units)
        val upcomingEcms = runCatching {
            EcmsCalendarEngine.getUpcomingEvents(getApplication(), today, selectedSchool.id)
        }.getOrElse {
            EcmsCalendarEngine.getUpcomingEvents(null, today, selectedSchool.id)
        }
        val noSchoolReason = EcmsCalendarEngine.getNoSchoolReason(today, upcomingEcms, selectedSchool.id)

        return MiloUiState(
            isLoaded = isLoaded,
            progress = snapshot,
            pace = pace,
            units = units,
            leaderboard = leaderboard,
            leagueName = BotLeagueEngine.leagueNameForTier(snapshot.leagueTierIndex),
            badges = badges,
            isWeeklyQuizDue = isWeeklyDue,
            recommendedLesson = recommendedLesson,
            isDemoMode = isDemoMode,
            vaultPathLabel = PhoneFileVault.VAULT_PATH_LABEL,
            upcomingEcmsEvents = upcomingEcms,
            todayEcmsNoSchoolReason = noSchoolReason,
            activeCourse = activeCourse,
            allCourses = CourseCatalog.allCourses,
            selectedSchool = selectedSchool,
            allSchools = SchoolDirectory.allSchools,
            authBusy = _authBusy.value,
            authError = _authError.value,
            cloudLeaderboard = cloudRows
        )
    }

    private fun findNextRecommendedLesson(
        snapshot: UserProgressSnapshot,
        units: List<UnitSpec>
    ): LessonSpec? {
        val nextCore = units
            .filter { !PacingCalculator.isCapstoneUnit(it) && it.id !in snapshot.testedOutUnits }
            .flatMap { it.lessons }
            .firstOrNull { (snapshot.completedLessonStars[it.id] ?: 0) == 0 }
        if (nextCore != null) return nextCore

        val nextCapstone = units
            .filter { PacingCalculator.isCapstoneUnit(it) && it.id !in snapshot.testedOutUnits }
            .flatMap { it.lessons }
            .firstOrNull { (snapshot.completedLessonStars[it.id] ?: 0) == 0 }
        if (nextCapstone != null) return nextCapstone

        return units.lastOrNull()?.lessons?.firstOrNull()
            ?: units.firstOrNull()?.lessons?.firstOrNull()
    }
}
