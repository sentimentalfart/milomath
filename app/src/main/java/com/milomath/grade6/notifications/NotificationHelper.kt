package com.milomath.grade6.notifications

import android.Manifest
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import com.milomath.grade6.MainActivity
import com.milomath.grade6.R
import com.milomath.grade6.engine.MiloViewModel
import com.milomath.grade6.model.PaceState

object NotificationHelper {

    const val CHANNEL_DAILY_REMINDERS = "milo_daily_reminders"

    const val SLOT_AFTER_SCHOOL = "after_school"
    const val SLOT_BOT_GUILT = "bot_guilt"
    const val SLOT_EVENING_PLEADING = "evening_pleading"
    const val SLOT_SAVAGE_FINAL = "savage_final"

    private const val NOTIFICATION_ID_AFTER_SCHOOL = 6101
    private const val NOTIFICATION_ID_BOT_GUILT = 6102
    private const val NOTIFICATION_ID_EVENING_SAVER = 6103
    private const val NOTIFICATION_ID_SAVAGE_FINAL = 6104
    private const val NOTIFICATION_ID_PREVIEW = 6105

    fun createChannels(context: Context) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_DAILY_REMINDERS,
                "Milo Daily Streak & Guilt Alerts",
                NotificationManager.IMPORTANCE_HIGH
            ).apply {
                description = "Milo's Duolingo-style streak reminders, ice alerts, and Trip Mode postcards."
            }
            val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager
            manager?.createNotificationChannel(channel)
        }
    }

    fun postEscalatingReminder(
        context: Context,
        slot: String,
        streak: Int,
        goalMinutes: Int,
        paceState: PaceState,
        isMiloFrozen: Boolean,
        isTripMode: Boolean
    ) {
        if (!canPostNotifications(context)) return
        createChannels(context)

        val (title, body, artResId, notifId) = when {
            isMiloFrozen -> Quad(
                "🥶 Milo is FROZEN solid in ice!",
                "Your Streak Freeze saved your ${streak.coerceAtLeast(1)}-day streak, but Milo can't feel his ears. Do $goalMinutes min right now to thaw him out!",
                R.drawable.milo_art_frozen,
                NOTIFICATION_ID_EVENING_SAVER
            )

            isTripMode -> Quad(
                "🧳 Postcard from Milo (Left Behind)",
                "Hope your trip is SO fun without me... Your ${streak.coerceAtLeast(1)}-day streak is safe, even though you forgot about math today.",
                R.drawable.milo_art_trip,
                NOTIFICATION_ID_BOT_GUILT
            )

            slot == SLOT_SAVAGE_FINAL -> Quad(
                "😒 Ignoring me won't pass May Milestones.",
                "It's 9:45 PM. Your $streak-day streak is on life support and Maya M. just passed you in League. $goalMinutes minutes. Now.",
                R.drawable.milo_art_savage,
                NOTIFICATION_ID_SAVAGE_FINAL
            )

            slot == SLOT_EVENING_PLEADING -> Quad(
                "🥺 Don't let our $streak-day streak die tonight!",
                "Milo is sitting in the dark holding your tiny streak ember. Knock out $goalMinutes min before bed!",
                R.drawable.milo_art_guilt,
                NOTIFICATION_ID_EVENING_SAVER
            )

            slot == SLOT_BOT_GUILT -> Quad(
                "👀 Even Leo K. & Zoe R. finished math today...",
                "Just saying — the bots are climbing the leaderboard while your ${goalMinutes}m lesson sits untouched.",
                R.drawable.milo_art_guilt,
                NOTIFICATION_ID_BOT_GUILT
            )

            else -> {
                val t = if (paceState == PaceState.CATCH_UP) {
                    "⚡ $goalMinutes-min Catch-Up — Milo is waiting!"
                } else {
                    "🦊 School's out! Knock out $goalMinutes min with Milo"
                }
                val b = "Keep your $streak-day streak safe early so Milo doesn't have to glare at you tonight."
                Quad(t, b, R.drawable.milo_art_guilt, NOTIFICATION_ID_AFTER_SCHOOL)
            }
        }

        deliverIllustratedNotification(
            context = context,
            notificationId = notifId,
            title = title,
            body = body,
            artResId = artResId
        )
    }

    fun postReminder(
        context: Context,
        isEveningStreakSaver: Boolean,
        streak: Int,
        goalMinutes: Int,
        paceState: PaceState
    ) {
        postEscalatingReminder(
            context = context,
            slot = if (isEveningStreakSaver) SLOT_EVENING_PLEADING else SLOT_AFTER_SCHOOL,
            streak = streak,
            goalMinutes = goalMinutes,
            paceState = paceState,
            isMiloFrozen = false,
            isTripMode = false
        )
    }

    fun postPreviewGuiltNotification(
        context: Context,
        style: String,
        streak: Int,
        goalMinutes: Int
    ) {
        if (!canPostNotifications(context)) return
        createChannels(context)

        val safeStreak = streak.coerceAtLeast(5)
        val (title, body, artResId) = when (style.lowercase()) {
            "frozen" -> Triple(
                "🥶 BRRR! Milo is Frozen in Ice!",
                "You burned a Streak Freeze! Knock out $goalMinutes min right now to break Milo out of the ice block.",
                R.drawable.milo_art_frozen
            )

            "trip" -> Triple(
                "🧳 Milo Packed His Tiny Suitcase...",
                "Trip Mode kept your $safeStreak-day streak alive, but Milo is dramatically staring out the window waiting for you.",
                R.drawable.milo_art_trip
            )

            "guilt" -> Triple(
                "🥺 Are you really leaving Milo in the dark?",
                "Your $safeStreak-day flame is flickering out... just $goalMinutes minutes saves us tonight!",
                R.drawable.milo_art_guilt
            )

            else -> Triple(
                "😒 Ignoring me won't pass East Cobb Milestones.",
                "Even the bots finished their ratios today. Tap here and give me $goalMinutes minutes. Right now.",
                R.drawable.milo_art_savage
            )
        }

        deliverIllustratedNotification(
            context = context,
            notificationId = NOTIFICATION_ID_PREVIEW,
            title = title,
            body = body,
            artResId = artResId
        )
    }

    fun postTestNotification(context: Context) {
        postPreviewGuiltNotification(
            context = context,
            style = "savage",
            streak = 12,
            goalMinutes = 10
        )
    }

    private fun deliverIllustratedNotification(
        context: Context,
        notificationId: Int,
        title: String,
        body: String,
        artResId: Int
    ) {
        val pendingIntent = buildLaunchLessonPendingIntent(context, notificationId)
        val smallIcon = context.applicationInfo.icon.takeIf { it != 0 }
            ?: android.R.drawable.ic_dialog_info

        val artBitmap: Bitmap? = runCatching {
            BitmapFactory.decodeResource(context.resources, artResId)
        }.getOrNull()

        val builder = NotificationCompat.Builder(context, CHANNEL_DAILY_REMINDERS)
            .setSmallIcon(smallIcon)
            .setContentTitle(title)
            .setContentText(body)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setContentIntent(pendingIntent)
            .setAutoCancel(true)

        if (artBitmap != null) {
            builder.setLargeIcon(artBitmap)
            builder.setStyle(
                NotificationCompat.BigPictureStyle()
                    .bigPicture(artBitmap)
                    .bigLargeIcon(null as Bitmap?)
                    .setSummaryText(body)
            )
        } else {
            builder.setStyle(NotificationCompat.BigTextStyle().bigText(body))
        }

        runCatching {
            NotificationManagerCompat.from(context).notify(notificationId, builder.build())
        }
    }

    private fun buildLaunchLessonPendingIntent(context: Context, requestCode: Int): PendingIntent {
        val intent = Intent(context, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or
                Intent.FLAG_ACTIVITY_CLEAR_TOP or
                Intent.FLAG_ACTIVITY_SINGLE_TOP
            putExtra(MiloViewModel.EXTRA_START_DAILY_LESSON, true)
        }
        return PendingIntent.getActivity(
            context,
            requestCode,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
    }

    private fun canPostNotifications(context: Context): Boolean {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            val granted = ContextCompat.checkSelfPermission(
                context,
                Manifest.permission.POST_NOTIFICATIONS
            ) == PackageManager.PERMISSION_GRANTED
            if (!granted) return false
        }
        return NotificationManagerCompat.from(context).areNotificationsEnabled()
    }

    private data class Quad(
        val title: String,
        val body: String,
        val artResId: Int,
        val id: Int
    )
}
