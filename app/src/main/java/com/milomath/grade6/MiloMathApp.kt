package com.milomath.grade6

import android.app.Application
import com.milomath.grade6.notifications.NotificationHelper
import com.milomath.grade6.notifications.ReminderScheduler

class MiloMathApp : Application() {
    override fun onCreate() {
        super.onCreate()
        NotificationHelper.createChannels(this)
        ReminderScheduler.scheduleDailyReminders(this)
    }
}
