package com.milomath.grade6.engine

import android.Manifest
import android.content.ContentUris
import android.content.ContentValues
import android.content.Context
import android.content.pm.PackageManager
import android.provider.CalendarContract
import androidx.core.content.ContextCompat
import com.milomath.grade6.model.EcmsCalendarEvent
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId
import java.time.ZoneOffset
import java.util.TimeZone

/**
 * Official 2026–2027 East Cobb Middle School (ECMS) / Cobb County School District Academic &
 * Testing Calendar + Two-Way Android Phone Calendar Sync.
 */
object EcmsCalendarEngine {

    private val ECMS_KEYWORDS = listOf("ecms", "east cobb", "cobb", "milestones", "no school")
    private val NO_SCHOOL_KEYWORDS = listOf("no school", "holiday", "break")
    private const val DAILY_REMINDER_TITLE = "Do Your MiloMath (ECMS 6th Grade Math)"

    val officialEvents: List<EcmsCalendarEvent> = listOf(
        EcmsCalendarEvent(
            id = "ecms_winter_beacon_2026",
            title = "ECMS Winter BEACON Assessment",
            dateRangeLabel = "Dec 2 – Dec 15, 2026",
            startEpochDay = LocalDate.of(2026, 12, 2).toEpochDay(),
            endEpochDay = LocalDate.of(2026, 12, 15).toEpochDay(),
            isNoSchool = false,
            category = "Testing"
        ),
        EcmsCalendarEvent(
            id = "ecms_winter_holidays_2026",
            title = "ECMS Winter Holidays (No School)",
            dateRangeLabel = "Dec 21, 2026 – Jan 4, 2027",
            startEpochDay = LocalDate.of(2026, 12, 21).toEpochDay(),
            endEpochDay = LocalDate.of(2027, 1, 4).toEpochDay(),
            isNoSchool = true,
            category = "Break"
        ),
        EcmsCalendarEvent(
            id = "ecms_mlk_day_2027",
            title = "MLK Jr. Day (ECMS Holiday)",
            dateRangeLabel = "Jan 18, 2027",
            startEpochDay = LocalDate.of(2027, 1, 18).toEpochDay(),
            endEpochDay = LocalDate.of(2027, 1, 18).toEpochDay(),
            isNoSchool = true,
            category = "Holiday"
        ),
        EcmsCalendarEvent(
            id = "ecms_feb_break_2027",
            title = "ECMS February Winter Break (No School)",
            dateRangeLabel = "Feb 15 – Feb 19, 2027",
            startEpochDay = LocalDate.of(2027, 2, 15).toEpochDay(),
            endEpochDay = LocalDate.of(2027, 2, 19).toEpochDay(),
            isNoSchool = true,
            category = "Break"
        ),
        EcmsCalendarEvent(
            id = "ecms_spring_beacon_2027",
            title = "ECMS Spring BEACON Window",
            dateRangeLabel = "Mar 3 – Mar 16, 2027",
            startEpochDay = LocalDate.of(2027, 3, 3).toEpochDay(),
            endEpochDay = LocalDate.of(2027, 3, 16).toEpochDay(),
            isNoSchool = false,
            category = "Testing"
        ),
        EcmsCalendarEvent(
            id = "ecms_spring_break_2027",
            title = "ECMS Spring Break (No School)",
            dateRangeLabel = "Apr 5 – Apr 9, 2027",
            startEpochDay = LocalDate.of(2027, 4, 5).toEpochDay(),
            endEpochDay = LocalDate.of(2027, 4, 9).toEpochDay(),
            isNoSchool = true,
            category = "Break"
        ),
        EcmsCalendarEvent(
            id = "ecms_gmas_window_2027",
            title = "ECMS Georgia Milestones EOG Window",
            dateRangeLabel = "Apr 15 – May 14, 2027",
            startEpochDay = LocalDate.of(2027, 4, 15).toEpochDay(),
            endEpochDay = LocalDate.of(2027, 5, 14).toEpochDay(),
            isNoSchool = false,
            category = "Milestones"
        ),
        EcmsCalendarEvent(
            id = "ecms_math6_gmas_2027",
            title = "ECMS 6th Grade Math Milestones (9:15 AM)",
            dateRangeLabel = "May 4 – May 5, 2027 • 9:15 AM",
            startEpochDay = LocalDate.of(2027, 5, 4).toEpochDay(),
            endEpochDay = LocalDate.of(2027, 5, 5).toEpochDay(),
            isNoSchool = false,
            category = "Milestones"
        ),
        EcmsCalendarEvent(
            id = "ecms_last_day_2027",
            title = "ECMS Last Day of School",
            dateRangeLabel = "May 19, 2027",
            startEpochDay = LocalDate.of(2027, 5, 19).toEpochDay(),
            endEpochDay = LocalDate.of(2027, 5, 19).toEpochDay(),
            isNoSchool = false,
            category = "Milestone"
        )
    )

    fun getNoSchoolReason(
        epochDay: Long,
        extraEvents: List<EcmsCalendarEvent> = emptyList(),
        schoolId: String = "ecms"
    ): String? {
        val school = SchoolDirectory.getSchool(schoolId)
        return SchoolDirectory.getNoSchoolReason(school, epochDay, extraEvents)
    }

    fun isNoSchoolOrWeekend(
        epochDay: Long,
        extraEvents: List<EcmsCalendarEvent> = emptyList(),
        schoolId: String = "ecms"
    ): Boolean = PacingCalculator.isWeekendDay(epochDay) || getNoSchoolReason(epochDay, extraEvents, schoolId) != null

    fun getUpcomingEvents(
        context: Context? = null,
        todayEpochDay: Long = PacingCalculator.currentEpochDay(),
        schoolId: String = "ecms"
    ): List<EcmsCalendarEvent> {
        val school = SchoolDirectory.getSchool(schoolId)
        val baseUpcoming = school.calendarEvents.filter { it.endEpochDay >= todayEpochDay }
        if (context == null || !hasReadCalendarPermission(context)) {
            return baseUpcoming.sortedWith(compareBy<EcmsCalendarEvent> { it.startEpochDay }.thenBy { it.endEpochDay })
        }

        val phoneEvents = readMatchingPhoneCalendarEvents(context, todayEpochDay)
        val existingKeys = baseUpcoming.map { "${it.title.lowercase()}_${it.startEpochDay}" }.toMutableSet()
        val merged = baseUpcoming.toMutableList()
        for (ev in phoneEvents) {
            val key = "${ev.title.lowercase()}_${ev.startEpochDay}"
            if (existingKeys.add(key)) {
                merged += ev
            }
        }
        return merged.sortedWith(compareBy<EcmsCalendarEvent> { it.startEpochDay }.thenBy { it.endEpochDay })
    }

    fun syncToPhoneCalendar(
        context: Context,
        reminderHour: Int,
        examTargetEpochMillis: Long
    ): Boolean {
        if (!hasReadCalendarPermission(context) || !hasWriteCalendarPermission(context)) {
            return false
        }

        return runCatching {
            val calendarId = findPrimaryWritableCalendarId(context) ?: return@runCatching true
            val zone = ZoneId.systemDefault()
            val tzId = zone.id

            // 1. Upsert daily recurring MiloMath study reminder until May 4, 2027
            val today = LocalDate.now(zone)
            val startMillis = today
                .atTime(reminderHour.coerceIn(0, 23), 0)
                .atZone(zone)
                .toInstant()
                .toEpochMilli()

            upsertCalendarEvent(
                context = context,
                calendarId = calendarId,
                title = DAILY_REMINDER_TITLE,
                description = "Daily 6th Grade Math session with Milo (East Cobb Middle School Georgia Milestones prep).",
                dtStart = startMillis,
                dtEnd = null,
                duration = "PT15M",
                rrule = "FREQ=DAILY;UNTIL=20270504T131500Z",
                allDay = false,
                timeZoneId = tzId
            )

            // 2. Upsert timed ECMS 6th Grade Math Georgia Milestones @ 9:15 AM
            upsertCalendarEvent(
                context = context,
                calendarId = calendarId,
                title = "ECMS 6th Grade Math Georgia Milestones @ 9:15 AM",
                description = "East Cobb Middle School 6th Grade Mathematics EOG Assessment (9:15 AM morning bell).",
                dtStart = examTargetEpochMillis,
                dtEnd = examTargetEpochMillis + 7_200_000L,
                duration = null,
                rrule = null,
                allDay = false,
                timeZoneId = PacingCalculator.ECMS_ZONE.id
            )

            // 3. Upsert key official ECMS breaks & Milestones window open
            val milestonesToSync = officialEvents.filter {
                it.id in setOf(
                    "ecms_winter_holidays_2026",
                    "ecms_feb_break_2027",
                    "ecms_spring_break_2027",
                    "ecms_gmas_window_2027"
                )
            }
            for (ev in milestonesToSync) {
                val allDayStartUtc = LocalDate.ofEpochDay(ev.startEpochDay)
                    .atStartOfDay(ZoneOffset.UTC)
                    .toInstant()
                    .toEpochMilli()
                val allDayEndExclusiveUtc = LocalDate.ofEpochDay(ev.endEpochDay + 1L)
                    .atStartOfDay(ZoneOffset.UTC)
                    .toInstant()
                    .toEpochMilli()

                upsertCalendarEvent(
                    context = context,
                    calendarId = calendarId,
                    title = ev.title,
                    description = "Official East Cobb Middle School (Cobb County) 2026–2027 Calendar — synced by MiloMath.",
                    dtStart = allDayStartUtc,
                    dtEnd = allDayEndExclusiveUtc,
                    duration = null,
                    rrule = null,
                    allDay = true,
                    timeZoneId = TimeZone.getTimeZone("UTC").id
                )
            }
            true
        }.getOrDefault(false)
    }

    private fun readMatchingPhoneCalendarEvents(
        context: Context,
        todayEpochDay: Long
    ): List<EcmsCalendarEvent> = runCatching {
        val zone = ZoneId.systemDefault()
        val windowStartMs = LocalDate.ofEpochDay(todayEpochDay)
            .atStartOfDay(zone)
            .toInstant()
            .toEpochMilli()
        val windowEndMs = LocalDate.ofEpochDay(todayEpochDay + 240L)
            .atStartOfDay(zone)
            .toInstant()
            .toEpochMilli()

        val projection = arrayOf(
            CalendarContract.Events._ID,
            CalendarContract.Events.TITLE,
            CalendarContract.Events.DTSTART,
            CalendarContract.Events.DTEND,
            CalendarContract.Events.ALL_DAY,
            CalendarContract.Events.CALENDAR_DISPLAY_NAME
        )
        val selection = "${CalendarContract.Events.DTSTART} >= ? AND ${CalendarContract.Events.DTSTART} <= ? AND ${CalendarContract.Events.DELETED} = 0"
        val args = arrayOf(windowStartMs.toString(), windowEndMs.toString())

        val found = mutableListOf<EcmsCalendarEvent>()
        context.contentResolver.query(
            CalendarContract.Events.CONTENT_URI,
            projection,
            selection,
            args,
            "${CalendarContract.Events.DTSTART} ASC"
        )?.use { cursor ->
            while (cursor.moveToNext()) {
                val id = cursor.getLong(0)
                val title = cursor.getString(1)?.trim().orEmpty()
                if (title.isBlank() || title.equals(DAILY_REMINDER_TITLE, ignoreCase = true)) continue
                val dtStart = cursor.getLong(2)
                val dtEnd = cursor.getLong(3).takeIf { it > dtStart } ?: dtStart
                val allDay = cursor.getInt(4) == 1
                val calName = cursor.getString(5).orEmpty()

                val combinedText = "$title $calName".lowercase()
                if (ECMS_KEYWORDS.none { it in combinedText }) continue

                val evZone = if (allDay) ZoneOffset.UTC else zone
                val startDay = Instant.ofEpochMilli(dtStart).atZone(evZone).toLocalDate().toEpochDay()
                val rawEndDay = Instant.ofEpochMilli(dtEnd).atZone(evZone).toLocalDate().toEpochDay()
                val endDay = if (allDay && rawEndDay > startDay) rawEndDay - 1L else maxOf(startDay, rawEndDay)
                val isNoSchool = NO_SCHOOL_KEYWORDS.any { it in title.lowercase() }

                found += EcmsCalendarEvent(
                    id = "phone_cal_$id",
                    title = title,
                    dateRangeLabel = formatEpochRange(startDay, endDay),
                    startEpochDay = startDay,
                    endEpochDay = endDay,
                    isNoSchool = isNoSchool,
                    category = if (isNoSchool) "Break" else "Phone ECMS"
                )
            }
        }
        found
    }.getOrDefault(emptyList())

    private fun findPrimaryWritableCalendarId(context: Context): Long? {
        val projection = arrayOf(
            CalendarContract.Calendars._ID,
            CalendarContract.Calendars.IS_PRIMARY,
            CalendarContract.Calendars.CALENDAR_ACCESS_LEVEL,
            CalendarContract.Calendars.VISIBLE
        )
        var fallbackId: Long? = null
        context.contentResolver.query(
            CalendarContract.Calendars.CONTENT_URI,
            projection,
            "${CalendarContract.Calendars.VISIBLE} = 1",
            null,
            null
        )?.use { cursor ->
            while (cursor.moveToNext()) {
                val id = cursor.getLong(0)
                val isPrimary = cursor.getInt(1) == 1
                val access = cursor.getInt(2)
                if (access >= CalendarContract.Calendars.CAL_ACCESS_CONTRIBUTOR) {
                    if (isPrimary) return id
                    if (fallbackId == null) fallbackId = id
                }
            }
        }
        return fallbackId
    }

    private fun upsertCalendarEvent(
        context: Context,
        calendarId: Long,
        title: String,
        description: String,
        dtStart: Long,
        dtEnd: Long?,
        duration: String?,
        rrule: String?,
        allDay: Boolean,
        timeZoneId: String
    ) {
        val resolver = context.contentResolver
        var existingId: Long? = null
        resolver.query(
            CalendarContract.Events.CONTENT_URI,
            arrayOf(CalendarContract.Events._ID),
            "${CalendarContract.Events.CALENDAR_ID} = ? AND ${CalendarContract.Events.TITLE} = ? AND ${CalendarContract.Events.DELETED} = 0",
            arrayOf(calendarId.toString(), title),
            null
        )?.use { c ->
            if (c.moveToFirst()) {
                existingId = c.getLong(0)
            }
        }

        val values = ContentValues().apply {
            put(CalendarContract.Events.CALENDAR_ID, calendarId)
            put(CalendarContract.Events.TITLE, title)
            put(CalendarContract.Events.DESCRIPTION, description)
            put(CalendarContract.Events.DTSTART, dtStart)
            if (dtEnd != null) {
                put(CalendarContract.Events.DTEND, dtEnd)
                putNull(CalendarContract.Events.DURATION)
            } else if (duration != null) {
                put(CalendarContract.Events.DURATION, duration)
                putNull(CalendarContract.Events.DTEND)
            }
            if (rrule != null) {
                put(CalendarContract.Events.RRULE, rrule)
            }
            put(CalendarContract.Events.ALL_DAY, if (allDay) 1 else 0)
            put(CalendarContract.Events.EVENT_TIMEZONE, timeZoneId)
        }

        val targetId = existingId
        if (targetId != null) {
            val updateUri = ContentUris.withAppendedId(CalendarContract.Events.CONTENT_URI, targetId)
            resolver.update(updateUri, values, null, null)
        } else {
            resolver.insert(CalendarContract.Events.CONTENT_URI, values)
        }
    }

    private fun formatEpochRange(startEpochDay: Long, endEpochDay: Long): String {
        val s = LocalDate.ofEpochDay(startEpochDay)
        val e = LocalDate.ofEpochDay(endEpochDay)
        return if (startEpochDay == endEpochDay) {
            "${s.month.name.take(3).lowercase().replaceFirstChar { it.uppercase() }} ${s.dayOfMonth}, ${s.year}"
        } else {
            val sm = s.month.name.take(3).lowercase().replaceFirstChar { it.uppercase() }
            val em = e.month.name.take(3).lowercase().replaceFirstChar { it.uppercase() }
            "$sm ${s.dayOfMonth} – $em ${e.dayOfMonth}, ${e.year}"
        }
    }

    private fun hasReadCalendarPermission(context: Context): Boolean =
        ContextCompat.checkSelfPermission(
            context,
            Manifest.permission.READ_CALENDAR
        ) == PackageManager.PERMISSION_GRANTED

    private fun hasWriteCalendarPermission(context: Context): Boolean =
        ContextCompat.checkSelfPermission(
            context,
            Manifest.permission.WRITE_CALENDAR
        ) == PackageManager.PERMISSION_GRANTED
}
