package com.milomath.grade6.notifications

import android.content.Context
import androidx.work.CoroutineWorker
import androidx.work.ExistingWorkPolicy
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.WorkerParameters
import androidx.work.workDataOf
import com.milomath.grade6.curriculum.CurriculumRepository
import com.milomath.grade6.engine.EcmsCalendarEngine
import com.milomath.grade6.engine.PacingCalculator
import com.milomath.grade6.engine.ProgressStore
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch
import java.time.Duration
import java.time.ZonedDateTime
import java.util.concurrent.TimeUnit

class DailyReminderWorker(
    appContext: Context,
    params: WorkerParameters
) : CoroutineWorker(appContext, params) {

    override suspend fun doWork(): Result {
        val slot = inputData.getString(ReminderScheduler.KEY_REMINDER_SLOT)
            ?: NotificationHelper.SLOT_AFTER_SCHOOL
        val snapshot = ProgressStore(applicationContext).getLatestSnapshot()
        val courseUnits = CurriculumRepository.getUnitsForCourse(snapshot.activeCourseId)
        val pace = PacingCalculator.calculate(
            snapshot = snapshot,
            units = courseUnits
        )

        if (shouldPostReminder(
                notificationsEnabled = snapshot.notificationsEnabled,
                todayCompletedMinutes = snapshot.todayCompletedMinutes,
                todayGoalMinutes = pace.todayGoalMinutes
            )
        ) {
            NotificationHelper.postEscalatingReminder(
                context = applicationContext,
                slot = slot,
                streak = snapshot.currentStreak,
                goalMinutes = pace.todayGoalMinutes,
                paceState = pace.state,
                isMiloFrozen = snapshot.isMiloFrozen,
                isTripMode = pace.isTripMode
            )
        }

        ReminderScheduler.scheduleDailyReminders(applicationContext)
        return Result.success()
    }

    companion object {
        fun shouldPostReminder(
            notificationsEnabled: Boolean,
            todayCompletedMinutes: Int,
            todayGoalMinutes: Int
        ): Boolean = notificationsEnabled && todayCompletedMinutes < todayGoalMinutes
    }
}

object ReminderScheduler {

    const val KEY_REMINDER_SLOT = "key_reminder_slot"

    private const val WORK_SLOT_1_AFTER_SCHOOL = "milo_slot_1_after_school"
    private const val WORK_SLOT_2_BOT_GUILT = "milo_slot_2_bot_guilt"
    private const val WORK_SLOT_3_EVENING_PLEAD = "milo_slot_3_evening_pleading"
    private const val WORK_SLOT_4_SAVAGE_FINAL = "milo_slot_4_savage_final"

    private val schedulerScope = CoroutineScope(SupervisorJob() + Dispatchers.IO)

    fun scheduleDailyReminders(context: Context) {
        val appContext = context.applicationContext
        schedulerScope.launch {
            runCatching {
                val snapshot = ProgressStore(appContext).getLatestSnapshot()
                val workManager = WorkManager.getInstance(appContext)

                if (!snapshot.notificationsEnabled) {
                    workManager.cancelUniqueWork(WORK_SLOT_1_AFTER_SCHOOL)
                    workManager.cancelUniqueWork(WORK_SLOT_2_BOT_GUILT)
                    workManager.cancelUniqueWork(WORK_SLOT_3_EVENING_PLEAD)
                    workManager.cancelUniqueWork(WORK_SLOT_4_SAVAGE_FINAL)
                    return@runCatching
                }

                val now = ZonedDateTime.now()
                val todayEpochDay = now.toLocalDate().toEpochDay()
                val isOffSchoolToday = EcmsCalendarEngine.isNoSchoolOrWeekend(
                    epochDay = todayEpochDay,
                    schoolId = snapshot.selectedSchoolId
                )
                val firstSlotHour = if (isOffSchoolToday) {
                    11
                } else {
                    snapshot.afterSchoolReminderHour.coerceIn(0, 23)
                }
                val eveningPleadHour = snapshot.eveningReminderHour.coerceIn(0, 23)

                // 1. After-School (17:00 Mon–Fri, or 11:00 AM on Sat/Sun & ECMS No-School Breaks!)
                enqueueSlot(
                    workManager = workManager,
                    uniqueWorkName = WORK_SLOT_1_AFTER_SCHOOL,
                    slot = NotificationHelper.SLOT_AFTER_SCHOOL,
                    targetHour = firstSlotHour,
                    targetMinute = 0,
                    now = now
                )

                // 2. 19:00 Bot-Passed-You Guilt
                enqueueSlot(
                    workManager = workManager,
                    uniqueWorkName = WORK_SLOT_2_BOT_GUILT,
                    slot = NotificationHelper.SLOT_BOT_GUILT,
                    targetHour = 19,
                    targetMinute = 0,
                    now = now
                )

                // 3. 20:30 Dying-Streak Pleading
                enqueueSlot(
                    workManager = workManager,
                    uniqueWorkName = WORK_SLOT_3_EVENING_PLEAD,
                    slot = NotificationHelper.SLOT_EVENING_PLEADING,
                    targetHour = eveningPleadHour,
                    targetMinute = 30,
                    now = now
                )

                // 4. 21:45 Savage Final Call
                enqueueSlot(
                    workManager = workManager,
                    uniqueWorkName = WORK_SLOT_4_SAVAGE_FINAL,
                    slot = NotificationHelper.SLOT_SAVAGE_FINAL,
                    targetHour = 21,
                    targetMinute = 45,
                    now = now
                )
            }
        }
    }

    internal fun computeInitialDelayMillis(
        now: ZonedDateTime,
        targetHour: Int,
        targetMinute: Int = 0
    ): Long {
        val safeHour = targetHour.coerceIn(0, 23)
        val safeMinute = targetMinute.coerceIn(0, 59)
        var nextRun = now
            .withHour(safeHour)
            .withMinute(safeMinute)
            .withSecond(0)
            .withNano(0)
        if (!nextRun.isAfter(now.plusSeconds(5))) {
            nextRun = nextRun.plusDays(1)
        }
        return Duration.between(now, nextRun).toMillis().coerceAtLeast(60_000L)
    }

    private fun enqueueSlot(
        workManager: WorkManager,
        uniqueWorkName: String,
        slot: String,
        targetHour: Int,
        targetMinute: Int,
        now: ZonedDateTime
    ) {
        val delayMs = computeInitialDelayMillis(now, targetHour, targetMinute)
        val request = OneTimeWorkRequestBuilder<DailyReminderWorker>()
            .setInitialDelay(delayMs, TimeUnit.MILLISECONDS)
            .setInputData(workDataOf(KEY_REMINDER_SLOT to slot))
            .build()

        workManager.enqueueUniqueWork(
            uniqueWorkName,
            ExistingWorkPolicy.REPLACE,
            request
        )
    }
}
