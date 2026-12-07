package com.milomath.grade6.widget

import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.PorterDuff
import android.graphics.PorterDuffXfermode
import android.graphics.Rect
import android.graphics.RectF
import android.os.Bundle
import android.os.SystemClock
import android.widget.RemoteViews
import androidx.annotation.DrawableRes
import com.milomath.grade6.MainActivity
import com.milomath.grade6.R
import com.milomath.grade6.curriculum.CourseCatalog
import com.milomath.grade6.engine.MiloViewModel
import com.milomath.grade6.engine.SchoolDirectory
import com.milomath.grade6.model.PaceSummary
import com.milomath.grade6.model.UserProgressSnapshot
import java.time.Instant
import java.time.LocalDate
import java.time.LocalTime
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.util.Locale

enum class WidgetVisualMood {
    HAPPY_DONE,
    NUDGE_LATE,
    GUILT_URGENT,
    FROZEN_IN_ICE,
    TRIP_MODE
}

data class WidgetVisualSpec(
    val mood: WidgetVisualMood,
    @DrawableRes val artDrawableRes: Int,
    @DrawableRes val bgDrawableRes: Int,
    val streakTitle: String,
    val statusLine: String,
    val miniTag: String
)

/**
 * Pure native XML RemoteViews widget builder for all 4 MiloMath widgets.
 * Uses crisp native TextView + Chronometer + square-cropped rounded Milo portraits
 * with ZERO fitXY full-canvas stretch so nothing ever squishes on Pixel or Galaxy launchers.
 */
object MiloWidgetRenderer {

    private const val DAY_MILLIS = 86_400_000L

    fun resolveVisualSpec(
        snapshot: UserProgressSnapshot,
        pace: PaceSummary,
        nowEpochMillis: Long = System.currentTimeMillis()
    ): WidgetVisualSpec {
        val zone = ZoneId.systemDefault()
        val today = LocalDate.now(zone)
        val practicedToday = snapshot.lastCompletedEpochDay == today.toEpochDay()
        val hour = LocalTime.now(zone).hour
        val streak = snapshot.currentStreak
        val course = CourseCatalog.getCourse(snapshot.activeCourseId)
        val estLessons = (pace.todayGoalMinutes / 10).coerceAtLeast(1)

        return when {
            snapshot.isMiloFrozen -> WidgetVisualSpec(
                mood = WidgetVisualMood.FROZEN_IN_ICE,
                artDrawableRes = R.drawable.milo_art_frozen,
                bgDrawableRes = R.drawable.widget_bg_frozen,
                streakTitle = "❄️ ${streak}d Streak Frozen",
                statusLine = "Saved by Freeze • Thaw me today!",
                miniTag = "❄️ Frozen • Practice to thaw"
            )

            pace.isTripMode -> WidgetVisualSpec(
                mood = WidgetVisualMood.TRIP_MODE,
                artDrawableRes = R.drawable.milo_art_trip,
                bgDrawableRes = R.drawable.widget_bg_trip,
                streakTitle = "🧳 ${streak}d Travel Safe",
                statusLine = pace.autoBreakReason ?: "Trip guard on • Tap 5-min tuneup",
                miniTag = "🧳 Travel Mode Safe"
            )

            practicedToday -> WidgetVisualSpec(
                mood = WidgetVisualMood.HAPPY_DONE,
                artDrawableRes = R.drawable.milo_art_happy,
                bgDrawableRes = R.drawable.widget_bg_happy,
                streakTitle = "🔥 ${streak}d Streak Safe!",
                statusLine = "${course.shortTitle} • Crushed today!",
                miniTag = "✓ Done today"
            )

            hour >= 19 -> WidgetVisualSpec(
                mood = WidgetVisualMood.GUILT_URGENT,
                artDrawableRes = R.drawable.milo_art_savage,
                bgDrawableRes = R.drawable.widget_bg_savage,
                streakTitle = "😤 Don't lose ${streak}d!",
                statusLine = "Milo is glaring • ${pace.todayGoalMinutes}m left!",
                miniTag = "😤 Do ${pace.todayGoalMinutes}m now!"
            )

            else -> WidgetVisualSpec(
                mood = WidgetVisualMood.NUDGE_LATE,
                artDrawableRes = R.drawable.milo_art_guilt,
                bgDrawableRes = R.drawable.widget_bg_guilt,
                streakTitle = "⏰ ${streak}d Streak Waiting",
                statusLine = "$estLessons lesson${if (estLessons == 1) "" else "s"} (${pace.todayGoalMinutes}m) today",
                miniTag = "⏰ ${pace.todayGoalMinutes}m waiting"
            )
        }
    }

    /**
     * 1. Classic Milo Streak & Mood Widget (2x1)
     */
    fun buildRemoteViews(
        context: Context,
        snapshot: UserProgressSnapshot,
        pace: PaceSummary,
        options: Bundle? = null,
        nowEpochMillis: Long = System.currentTimeMillis()
    ): RemoteViews {
        val spec = resolveVisualSpec(snapshot, pace, nowEpochMillis)
        val views = RemoteViews(context.packageName, R.layout.milo_widget_layout)

        views.setInt(R.id.widget_root, "setBackgroundResource", spec.bgDrawableRes)
        views.setTextViewText(R.id.widget_streak_title, spec.streakTitle)
        views.setTextViewText(R.id.widget_status_line, spec.statusLine)

        val portrait = createRoundedSquareBitmap(context, spec.artDrawableRes, sizePx = 220, radiusPx = 38f)
        if (portrait != null) {
            views.setImageViewBitmap(R.id.widget_avatar, portrait)
        } else {
            views.setImageViewResource(R.id.widget_avatar, spec.artDrawableRes)
        }

        val (daysText, chronometerBase) = computeCountdownParts(snapshot.examTargetEpochMillis, nowEpochMillis)
        views.setTextViewText(R.id.widget_days_text, daysText)
        views.setChronometerCountDown(R.id.widget_live_timer, true)
        views.setChronometer(R.id.widget_live_timer, chronometerBase, null, true)

        views.setOnClickPendingIntent(R.id.widget_root, buildLaunchPendingIntent(context, requestCode = 101))
        return views
    }

    /**
     * 2. Live Exam Countdown Clock Widget (2x1)
     */
    fun buildClockWidgetViews(
        context: Context,
        snapshot: UserProgressSnapshot,
        pace: PaceSummary,
        nowEpochMillis: Long = System.currentTimeMillis()
    ): RemoteViews {
        val course = CourseCatalog.getCourse(snapshot.activeCourseId)
        val school = SchoolDirectory.getSchool(snapshot.selectedSchoolId)
        val views = RemoteViews(context.packageName, R.layout.widget_clock_layout)

        val (daysText, chronometerBase) = computeCountdownParts(snapshot.examTargetEpochMillis, nowEpochMillis)
        val targetDateStr = runCatching {
            Instant.ofEpochMilli(snapshot.examTargetEpochMillis)
                .atZone(ZoneId.of("America/New_York"))
                .format(DateTimeFormatter.ofPattern("MMM d • h:mm a", Locale.US))
        }.getOrDefault("May 4 • 9:15 AM")

        views.setTextViewText(
            R.id.widget_clock_header,
            "${school.shortCode} • ${course.shortTitle.uppercase(Locale.US)} COUNTDOWN"
        )
        views.setTextViewText(R.id.widget_clock_days, daysText.trim())
        views.setChronometerCountDown(R.id.widget_clock_timer, true)
        views.setChronometer(R.id.widget_clock_timer, chronometerBase, null, true)
        views.setTextViewText(
            R.id.widget_clock_footer,
            "${course.examLabel} • $targetDateStr"
        )

        views.setOnClickPendingIntent(R.id.widget_clock_root, buildLaunchPendingIntent(context, requestCode = 102))
        return views
    }

    /**
     * 3. Daily Goal & Pace Dashboard Widget (2x2)
     */
    fun buildGoalWidgetViews(
        context: Context,
        snapshot: UserProgressSnapshot,
        pace: PaceSummary,
        nowEpochMillis: Long = System.currentTimeMillis()
    ): RemoteViews {
        val spec = resolveVisualSpec(snapshot, pace, nowEpochMillis)
        val course = CourseCatalog.getCourse(snapshot.activeCourseId)
        val school = SchoolDirectory.getSchool(snapshot.selectedSchoolId)
        val views = RemoteViews(context.packageName, R.layout.widget_goal_layout)

        views.setInt(R.id.widget_goal_root, "setBackgroundResource", spec.bgDrawableRes)
        val portrait = createRoundedSquareBitmap(context, spec.artDrawableRes, sizePx = 220, radiusPx = 38f)
        if (portrait != null) {
            views.setImageViewBitmap(R.id.widget_goal_avatar, portrait)
        } else {
            views.setImageViewResource(R.id.widget_goal_avatar, spec.artDrawableRes)
        }

        views.setTextViewText(R.id.widget_goal_course, "${course.shortTitle} • ${school.shortCode}")
        views.setTextViewText(
            R.id.widget_goal_streak,
            "${snapshot.currentStreak}d Streak • ${snapshot.gems} Gems"
        )
        val estLessons = (pace.todayGoalMinutes / 10).coerceAtLeast(1)
        views.setTextViewText(
            R.id.widget_goal_headline,
            "Today: ${pace.todayGoalMinutes} min • $estLessons lesson${if (estLessons == 1) "" else "s"}"
        )

        val finishLabel = runCatching {
            LocalDate.ofEpochDay(pace.predictedFinishEpochDay)
                .format(DateTimeFormatter.ofPattern("MMM d", Locale.US))
        }.getOrDefault("Apr")
        val paceStatus = pace.state.name.replace('_', ' ').lowercase(Locale.US)
            .replaceFirstChar { it.uppercase() }
        val paceLine = if (pace.isAutoSchoolBreakTravel) {
            pace.autoBreakReason ?: "Break Travel Shield Active"
        } else {
            "$paceStatus • Est. Finish $finishLabel"
        }
        views.setTextViewText(R.id.widget_goal_velocity, paceLine)

        val (daysText, chronometerBase) = computeCountdownParts(snapshot.examTargetEpochMillis, nowEpochMillis)
        views.setTextViewText(R.id.widget_goal_days, "Exam: $daysText")
        views.setChronometerCountDown(R.id.widget_goal_timer, true)
        views.setChronometer(R.id.widget_goal_timer, chronometerBase, null, true)

        views.setOnClickPendingIntent(R.id.widget_goal_root, buildLaunchPendingIntent(context, requestCode = 103))
        return views
    }

    /**
     * 4. Mini Streak Pill Widget (2x1)
     */
    fun buildMiniWidgetViews(
        context: Context,
        snapshot: UserProgressSnapshot,
        pace: PaceSummary,
        nowEpochMillis: Long = System.currentTimeMillis()
    ): RemoteViews {
        val spec = resolveVisualSpec(snapshot, pace, nowEpochMillis)
        val course = CourseCatalog.getCourse(snapshot.activeCourseId)
        val views = RemoteViews(context.packageName, R.layout.widget_mini_layout)

        views.setInt(R.id.widget_mini_root, "setBackgroundResource", spec.bgDrawableRes)
        val portrait = createRoundedSquareBitmap(context, spec.artDrawableRes, sizePx = 192, radiusPx = 34f)
        if (portrait != null) {
            views.setImageViewBitmap(R.id.widget_mini_avatar, portrait)
        } else {
            views.setImageViewResource(R.id.widget_mini_avatar, spec.artDrawableRes)
        }

        views.setTextViewText(R.id.widget_mini_streak, "${snapshot.currentStreak}d Streak")
        views.setTextViewText(R.id.widget_mini_tag, "${course.shortTitle} • ${spec.miniTag}")

        views.setOnClickPendingIntent(R.id.widget_mini_root, buildLaunchPendingIntent(context, requestCode = 104))
        return views
    }

    private fun computeCountdownParts(targetEpochMillis: Long, nowEpochMillis: Long): Pair<String, Long> {
        val remainingMillis = (targetEpochMillis - nowEpochMillis).coerceAtLeast(0L)
        val days = remainingMillis / DAY_MILLIS
        val withinDayMillis = remainingMillis % DAY_MILLIS
        val chronometerBase = SystemClock.elapsedRealtime() + withinDayMillis
        return "${days}d " to chronometerBase
    }

    private fun buildLaunchPendingIntent(context: Context, requestCode: Int): PendingIntent {
        val launchIntent = Intent(context, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
            putExtra(MiloViewModel.EXTRA_START_DAILY_LESSON, true)
        }
        return PendingIntent.getActivity(
            context,
            requestCode,
            launchIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
    }

    private fun createRoundedSquareBitmap(
        context: Context,
        @DrawableRes drawableRes: Int,
        sizePx: Int,
        radiusPx: Float
    ): Bitmap? {
        return runCatching {
            val raw = BitmapFactory.decodeResource(context.resources, drawableRes) ?: return null
            val minSide = minOf(raw.width, raw.height)
            val cropX = (raw.width - minSide) / 2
            val cropY = (raw.height - minSide) / 2
            val square = Bitmap.createBitmap(raw, cropX, cropY, minSide, minSide)
            val scaled = if (square.width != sizePx) {
                Bitmap.createScaledBitmap(square, sizePx, sizePx, true).also {
                    if (square !== raw && square !== it) square.recycle()
                }
            } else {
                square
            }

            val output = Bitmap.createBitmap(sizePx, sizePx, Bitmap.Config.ARGB_8888)
            val canvas = Canvas(output)
            val paint = Paint(Paint.ANTI_ALIAS_FLAG)
            val rect = Rect(0, 0, sizePx, sizePx)
            val rectF = RectF(0f, 0f, sizePx.toFloat(), sizePx.toFloat())

            canvas.drawRoundRect(rectF, radiusPx, radiusPx, paint)
            paint.xfermode = PorterDuffXfermode(PorterDuff.Mode.SRC_IN)
            canvas.drawBitmap(scaled, rect, rect, paint)

            if (scaled !== raw) scaled.recycle()
            if (!raw.isRecycled) raw.recycle()
            output
        }.getOrNull()
    }
}
