package com.milomath.grade6.widget

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.os.Bundle
import com.milomath.grade6.curriculum.CurriculumRepository
import com.milomath.grade6.engine.PacingCalculator
import com.milomath.grade6.engine.ProgressStore
import com.milomath.grade6.model.UserProgressSnapshot
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch

/**
 * 1. Milo Streak & Mood Widget (2x1)
 */
class MiloAppWidgetReceiver : AppWidgetProvider() {

    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        val pendingResult = goAsync()
        val appContext = context.applicationContext
        receiverScope.launch {
            try {
                WidgetUpdater.refreshAll(appContext)
            } finally {
                pendingResult.finish()
            }
        }
    }

    override fun onAppWidgetOptionsChanged(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetId: Int,
        newOptions: Bundle
    ) {
        val pendingResult = goAsync()
        val appContext = context.applicationContext
        receiverScope.launch {
            try {
                WidgetUpdater.refreshSingle(appContext, appWidgetManager, appWidgetId, newOptions)
            } finally {
                pendingResult.finish()
            }
        }
    }

    companion object {
        internal val receiverScope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    }
}

/**
 * 2. Live School Exam Countdown Clock Widget (2x1)
 */
class MilestonesClockWidgetReceiver : AppWidgetProvider() {
    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        val pendingResult = goAsync()
        val appContext = context.applicationContext
        MiloAppWidgetReceiver.receiverScope.launch {
            try {
                WidgetUpdater.refreshAll(appContext)
            } finally {
                pendingResult.finish()
            }
        }
    }
}

/**
 * 3. Daily Goal & Velocity Dashboard Widget (2x2)
 */
class MiloGoalWidgetReceiver : AppWidgetProvider() {
    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        val pendingResult = goAsync()
        val appContext = context.applicationContext
        MiloAppWidgetReceiver.receiverScope.launch {
            try {
                WidgetUpdater.refreshAll(appContext)
            } finally {
                pendingResult.finish()
            }
        }
    }
}

/**
 * 4. Mini Streak Pill Widget (2x1)
 */
class MiloMiniWidgetReceiver : AppWidgetProvider() {
    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        val pendingResult = goAsync()
        val appContext = context.applicationContext
        MiloAppWidgetReceiver.receiverScope.launch {
            try {
                WidgetUpdater.refreshAll(appContext)
            } finally {
                pendingResult.finish()
            }
        }
    }
}

object WidgetUpdater {

    suspend fun refreshAll(context: Context) {
        runCatching {
            val appContext = context.applicationContext
            val manager = AppWidgetManager.getInstance(appContext) ?: return
            val snapshot = runCatching { ProgressStore(appContext).getLatestSnapshot() }
                .getOrDefault(UserProgressSnapshot())
            val pace = PacingCalculator.calculate(
                snapshot = snapshot,
                units = CurriculumRepository.getUnitsForCourse(snapshot.activeCourseId)
            )
            val nowMillis = System.currentTimeMillis()

            // 1. Milo Streak & Mood (2x1)
            val mainIds = manager.getAppWidgetIds(ComponentName(appContext, MiloAppWidgetReceiver::class.java))
            for (id in mainIds) {
                val options = runCatching { manager.getAppWidgetOptions(id) }.getOrNull()
                val views = MiloWidgetRenderer.buildRemoteViews(
                    context = appContext,
                    snapshot = snapshot,
                    pace = pace,
                    options = options,
                    nowEpochMillis = nowMillis
                )
                manager.updateAppWidget(id, views)
            }

            // 2. Exam Live Countdown (2x1)
            val clockIds = manager.getAppWidgetIds(ComponentName(appContext, MilestonesClockWidgetReceiver::class.java))
            if (clockIds.isNotEmpty()) {
                val clockViews = MiloWidgetRenderer.buildClockWidgetViews(
                    context = appContext,
                    snapshot = snapshot,
                    pace = pace,
                    nowEpochMillis = nowMillis
                )
                for (id in clockIds) {
                    manager.updateAppWidget(id, clockViews)
                }
            }

            // 3. Daily Goal & Pace (2x2)
            val goalIds = manager.getAppWidgetIds(ComponentName(appContext, MiloGoalWidgetReceiver::class.java))
            if (goalIds.isNotEmpty()) {
                val goalViews = MiloWidgetRenderer.buildGoalWidgetViews(
                    context = appContext,
                    snapshot = snapshot,
                    pace = pace,
                    nowEpochMillis = nowMillis
                )
                for (id in goalIds) {
                    manager.updateAppWidget(id, goalViews)
                }
            }

            // 4. Mini Streak Pill (2x1)
            val miniIds = manager.getAppWidgetIds(ComponentName(appContext, MiloMiniWidgetReceiver::class.java))
            if (miniIds.isNotEmpty()) {
                val miniViews = MiloWidgetRenderer.buildMiniWidgetViews(
                    context = appContext,
                    snapshot = snapshot,
                    pace = pace,
                    nowEpochMillis = nowMillis
                )
                for (id in miniIds) {
                    manager.updateAppWidget(id, miniViews)
                }
            }
        }
    }

    internal suspend fun refreshSingle(
        context: Context,
        manager: AppWidgetManager,
        appWidgetId: Int,
        options: Bundle?
    ) {
        runCatching {
            val appContext = context.applicationContext
            val snapshot = runCatching { ProgressStore(appContext).getLatestSnapshot() }
                .getOrDefault(UserProgressSnapshot())
            val pace = PacingCalculator.calculate(
                snapshot = snapshot,
                units = CurriculumRepository.getUnitsForCourse(snapshot.activeCourseId)
            )
            val views = MiloWidgetRenderer.buildRemoteViews(
                context = appContext,
                snapshot = snapshot,
                pace = pace,
                options = options
            )
            manager.updateAppWidget(appWidgetId, views)
        }
    }
}
