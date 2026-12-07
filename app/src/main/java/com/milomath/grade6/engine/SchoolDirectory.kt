package com.milomath.grade6.engine

import com.milomath.grade6.model.EcmsCalendarEvent
import com.milomath.grade6.model.SchoolProfile
import java.time.LocalDate
import java.time.ZoneId

/**
 * Authoritative Local School & District Calendar Directory.
 *
 * Includes East Cobb Middle School (Cobb County), Wheeler High School & STEM Magnet,
 * neighboring Cobb County schools, Metro Atlanta, and General US schedules—complete with
 * bell times, accelerated math pathways, and automatic multi-day school-break Travel Mode.
 */
object SchoolDirectory {

    val GEORGIA_ZONE: ZoneId = ZoneId.of("America/New_York")

    private val COBB_2026_2027_BREAKS: List<EcmsCalendarEvent> = listOf(
        EcmsCalendarEvent(
            id = "cobb_winter_beacon_2026",
            title = "Cobb Winter BEACON Window",
            dateRangeLabel = "Dec 2 – Dec 15, 2026",
            startEpochDay = LocalDate.of(2026, 12, 2).toEpochDay(),
            endEpochDay = LocalDate.of(2026, 12, 15).toEpochDay(),
            isNoSchool = false,
            category = "Testing"
        ),
        EcmsCalendarEvent(
            id = "cobb_winter_holidays_2026",
            title = "Cobb Winter Holidays (No School)",
            dateRangeLabel = "Dec 21, 2026 – Jan 4, 2027",
            startEpochDay = LocalDate.of(2026, 12, 21).toEpochDay(),
            endEpochDay = LocalDate.of(2027, 1, 4).toEpochDay(),
            isNoSchool = true,
            category = "Break"
        ),
        EcmsCalendarEvent(
            id = "cobb_mlk_day_2027",
            title = "MLK Jr. Day (No School)",
            dateRangeLabel = "Jan 18, 2027",
            startEpochDay = LocalDate.of(2027, 1, 18).toEpochDay(),
            endEpochDay = LocalDate.of(2027, 1, 18).toEpochDay(),
            isNoSchool = true,
            category = "Holiday"
        ),
        EcmsCalendarEvent(
            id = "cobb_feb_break_2027",
            title = "Cobb February Winter Break (No School)",
            dateRangeLabel = "Feb 15 – Feb 19, 2027",
            startEpochDay = LocalDate.of(2027, 2, 15).toEpochDay(),
            endEpochDay = LocalDate.of(2027, 2, 19).toEpochDay(),
            isNoSchool = true,
            category = "Break"
        ),
        EcmsCalendarEvent(
            id = "cobb_spring_beacon_2027",
            title = "Cobb Spring BEACON Window",
            dateRangeLabel = "Mar 3 – Mar 16, 2027",
            startEpochDay = LocalDate.of(2027, 3, 3).toEpochDay(),
            endEpochDay = LocalDate.of(2027, 3, 16).toEpochDay(),
            isNoSchool = false,
            category = "Testing"
        ),
        EcmsCalendarEvent(
            id = "cobb_spring_break_2027",
            title = "ECMS Spring Break (No School)",
            dateRangeLabel = "Apr 5 – Apr 9, 2027",
            startEpochDay = LocalDate.of(2027, 4, 5).toEpochDay(),
            endEpochDay = LocalDate.of(2027, 4, 9).toEpochDay(),
            isNoSchool = true,
            category = "Break"
        ),
        EcmsCalendarEvent(
            id = "cobb_gmas_window_2027",
            title = "Georgia Milestones EOG Window",
            dateRangeLabel = "Apr 15 – May 14, 2027",
            startEpochDay = LocalDate.of(2027, 4, 15).toEpochDay(),
            endEpochDay = LocalDate.of(2027, 5, 14).toEpochDay(),
            isNoSchool = false,
            category = "Milestones"
        ),
        EcmsCalendarEvent(
            id = "cobb_last_day_2027",
            title = "Cobb Last Day of School",
            dateRangeLabel = "May 19, 2027",
            startEpochDay = LocalDate.of(2027, 5, 19).toEpochDay(),
            endEpochDay = LocalDate.of(2027, 5, 19).toEpochDay(),
            isNoSchool = false,
            category = "Milestone"
        ),
        EcmsCalendarEvent(
            id = "cobb_summer_break_2027",
            title = "Summer Break (No School)",
            dateRangeLabel = "May 20 – Aug 1, 2027",
            startEpochDay = LocalDate.of(2027, 5, 20).toEpochDay(),
            endEpochDay = LocalDate.of(2027, 8, 1).toEpochDay(),
            isNoSchool = true,
            category = "Break"
        )
    )

    private val WHEELER_EVENTS: List<EcmsCalendarEvent> = listOf(
        EcmsCalendarEvent(
            id = "wheeler_eoc_window_2027",
            title = "Wheeler Algebra / HS EOC Window",
            dateRangeLabel = "Apr 26 – May 14, 2027 • 8:20 AM",
            startEpochDay = LocalDate.of(2027, 4, 26).toEpochDay(),
            endEpochDay = LocalDate.of(2027, 5, 14).toEpochDay(),
            isNoSchool = false,
            category = "Milestones"
        ),
        EcmsCalendarEvent(
            id = "wheeler_ap_exams_2027",
            title = "Wheeler STEM AP Math Exams",
            dateRangeLabel = "May 3 – May 14, 2027 • 8:20 AM",
            startEpochDay = LocalDate.of(2027, 5, 3).toEpochDay(),
            endEpochDay = LocalDate.of(2027, 5, 14).toEpochDay(),
            isNoSchool = false,
            category = "AP / STEM"
        )
    ) + COBB_2026_2027_BREAKS

    private val ECMS_EVENTS: List<EcmsCalendarEvent> = listOf(
        EcmsCalendarEvent(
            id = "ecms_math6_gmas_2027",
            title = "ECMS Math Milestones (9:15 AM Bell)",
            dateRangeLabel = "May 4 – May 5, 2027 • 9:15 AM",
            startEpochDay = LocalDate.of(2027, 5, 4).toEpochDay(),
            endEpochDay = LocalDate.of(2027, 5, 5).toEpochDay(),
            isNoSchool = false,
            category = "Milestones"
        )
    ) + COBB_2026_2027_BREAKS

    private val GENERAL_US_EVENTS: List<EcmsCalendarEvent> = listOf(
        EcmsCalendarEvent(
            id = "us_winter_break_2026",
            title = "Winter Break (No School)",
            dateRangeLabel = "Dec 21, 2026 – Jan 3, 2027",
            startEpochDay = LocalDate.of(2026, 12, 21).toEpochDay(),
            endEpochDay = LocalDate.of(2027, 1, 3).toEpochDay(),
            isNoSchool = true,
            category = "Break"
        ),
        EcmsCalendarEvent(
            id = "us_mlk_day_2027",
            title = "MLK Jr. Day (No School)",
            dateRangeLabel = "Jan 18, 2027",
            startEpochDay = LocalDate.of(2027, 1, 18).toEpochDay(),
            endEpochDay = LocalDate.of(2027, 1, 18).toEpochDay(),
            isNoSchool = true,
            category = "Holiday"
        ),
        EcmsCalendarEvent(
            id = "us_spring_break_2027",
            title = "Spring Break (No School)",
            dateRangeLabel = "Mar 29 – Apr 4, 2027",
            startEpochDay = LocalDate.of(2027, 3, 29).toEpochDay(),
            endEpochDay = LocalDate.of(2027, 4, 4).toEpochDay(),
            isNoSchool = true,
            category = "Break"
        ),
        EcmsCalendarEvent(
            id = "us_summer_break_2027",
            title = "Summer Break (No School)",
            dateRangeLabel = "Jun 1 – Aug 15, 2027",
            startEpochDay = LocalDate.of(2027, 6, 1).toEpochDay(),
            endEpochDay = LocalDate.of(2027, 8, 15).toEpochDay(),
            isNoSchool = true,
            category = "Break"
        )
    )

    private fun millisAt(year: Int, month: Int, day: Int, hour: Int, minute: Int): Long =
        LocalDate.of(year, month, day)
            .atTime(hour, minute)
            .atZone(GEORGIA_ZONE)
            .toInstant()
            .toEpochMilli()

    val ECMS_ACCELERATED_PATHWAY: List<String> = listOf(
        "grade_6",
        "math_6_7",
        "math_7_8",
        "enhanced_algebra",
        "wheeler_geometry",
        "wheeler_adv_algebra",
        "wheeler_precalc",
        "wheeler_ap_calc",
        "college_linear_alg",
        "college_multivar_calc"
    )

    val WHEELER_MAGNET_PATHWAY: List<String> = listOf(
        "enhanced_algebra",
        "wheeler_geometry",
        "wheeler_adv_algebra",
        "wheeler_precalc",
        "wheeler_ap_calc",
        "ap_stats",
        "college_linear_alg",
        "college_multivar_calc",
        "college_diff_eq",
        "mathematician_analysis"
    )

    val allSchools: List<SchoolProfile> = listOf(
        SchoolProfile(
            id = "ecms",
            name = "East Cobb Middle School",
            district = "Cobb County • Marietta, GA",
            shortCode = "ECMS",
            bellStartHour = 9,
            bellStartMinute = 15,
            dismissalHour = 16,
            dismissalMinute = 15,
            defaultReminderHour = 17,
            defaultExamEpochDay = LocalDate.of(2027, 5, 4).toEpochDay(),
            defaultExamTargetMillis = millisAt(2027, 5, 4, 9, 15),
            defaultExamName = "ECMS Georgia Milestones",
            calendarUrl = "https://www.cobbk12.org/eastcobb",
            defaultCourseId = "math_7_8",
            pathwayCourseIds = ECMS_ACCELERATED_PATHWAY,
            calendarEvents = ECMS_EVENTS
        ),
        SchoolProfile(
            id = "wheeler_hs",
            name = "Wheeler High School & Magnet",
            district = "Cobb County STEM Magnet • Marietta, GA",
            shortCode = "WHS",
            bellStartHour = 8,
            bellStartMinute = 20,
            dismissalHour = 15,
            dismissalMinute = 30,
            defaultReminderHour = 16,
            defaultExamEpochDay = LocalDate.of(2027, 5, 3).toEpochDay(),
            defaultExamTargetMillis = millisAt(2027, 5, 3, 8, 20),
            defaultExamName = "Wheeler EOC & AP Exams",
            calendarUrl = "https://www.cobbk12.org/wheeler",
            defaultCourseId = "wheeler_geometry",
            pathwayCourseIds = WHEELER_MAGNET_PATHWAY,
            calendarEvents = WHEELER_EVENTS
        ),
        SchoolProfile(
            id = "cobb_middle",
            name = "Other Cobb Middle School",
            district = "Dickerson, Dodgen, Hightower, Mabry, Simpson",
            shortCode = "CCSD MS",
            bellStartHour = 9,
            bellStartMinute = 15,
            dismissalHour = 16,
            dismissalMinute = 15,
            defaultReminderHour = 17,
            defaultExamEpochDay = LocalDate.of(2027, 5, 4).toEpochDay(),
            defaultExamTargetMillis = millisAt(2027, 5, 4, 9, 15),
            defaultExamName = "Cobb Georgia Milestones",
            calendarUrl = "https://www.cobbk12.org/page/calendars",
            defaultCourseId = "math_6_7",
            pathwayCourseIds = ECMS_ACCELERATED_PATHWAY,
            calendarEvents = ECMS_EVENTS
        ),
        SchoolProfile(
            id = "cobb_high",
            name = "Other Cobb High School",
            district = "Walton, Pope, Sprayberry, Kell, Lassiter",
            shortCode = "CCSD HS",
            bellStartHour = 8,
            bellStartMinute = 20,
            dismissalHour = 15,
            dismissalMinute = 30,
            defaultReminderHour = 16,
            defaultExamEpochDay = LocalDate.of(2027, 5, 3).toEpochDay(),
            defaultExamTargetMillis = millisAt(2027, 5, 3, 8, 20),
            defaultExamName = "Georgia EOC & AP Exams",
            calendarUrl = "https://www.cobbk12.org/page/calendars",
            defaultCourseId = "enhanced_algebra",
            pathwayCourseIds = WHEELER_MAGNET_PATHWAY,
            calendarEvents = WHEELER_EVENTS
        ),
        SchoolProfile(
            id = "metro_atlanta",
            name = "Metro Atlanta / Georgia Schools",
            district = "Fulton, DeKalb, Gwinnett, Marietta City",
            shortCode = "GA",
            bellStartHour = 8,
            bellStartMinute = 30,
            dismissalHour = 15,
            dismissalMinute = 45,
            defaultReminderHour = 16,
            defaultExamEpochDay = LocalDate.of(2027, 5, 5).toEpochDay(),
            defaultExamTargetMillis = millisAt(2027, 5, 5, 8, 30),
            defaultExamName = "Georgia State Math Exam",
            calendarUrl = "https://www.gadoe.org",
            defaultCourseId = "grade_6",
            pathwayCourseIds = ECMS_ACCELERATED_PATHWAY,
            calendarEvents = COBB_2026_2027_BREAKS
        ),
        SchoolProfile(
            id = "general_us",
            name = "General US / Self-Paced",
            district = "Any Grade K–12, College, or Homeschool",
            shortCode = "SELF",
            bellStartHour = 8,
            bellStartMinute = 30,
            dismissalHour = 15,
            dismissalMinute = 0,
            defaultReminderHour = 16,
            defaultExamEpochDay = LocalDate.of(2027, 5, 15).toEpochDay(),
            defaultExamTargetMillis = millisAt(2027, 5, 15, 9, 0),
            defaultExamName = "End-of-Year Final Exam",
            calendarUrl = "https://www.ixl.com/math",
            defaultCourseId = "grade_6",
            pathwayCourseIds = ECMS_ACCELERATED_PATHWAY,
            calendarEvents = GENERAL_US_EVENTS
        )
    )

    fun getSchool(id: String): SchoolProfile =
        allSchools.firstOrNull { it.id == id } ?: allSchools.first()

    /**
     * Multi-day school break (length >= 3 days, e.g., Winter Holidays, February Break,
     * Spring Break, Summer Break) used to automatically trigger Travel Mode without consuming
     * Streak Freezes!
     */
    fun getActiveBreakEvent(
        school: SchoolProfile,
        epochDay: Long,
        extraEvents: List<EcmsCalendarEvent> = emptyList()
    ): EcmsCalendarEvent? {
        return (school.calendarEvents + extraEvents)
            .firstOrNull { ev ->
                ev.isNoSchool &&
                    (ev.endEpochDay - ev.startEpochDay) >= 2L &&
                    epochDay in ev.startEpochDay..ev.endEpochDay
            }
    }

    fun getNoSchoolReason(
        school: SchoolProfile,
        epochDay: Long,
        extraEvents: List<EcmsCalendarEvent> = emptyList()
    ): String? {
        return (school.calendarEvents + extraEvents)
            .firstOrNull { it.isNoSchool && epochDay in it.startEpochDay..it.endEpochDay }
            ?.title
    }
}
