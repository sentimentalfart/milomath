package com.milomath.grade6.ui.components

import android.Manifest
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.provider.CalendarContract
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.OpenInNew
import androidx.compose.material.icons.rounded.AcUnit
import androidx.compose.material.icons.rounded.CalendarMonth
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.Diamond
import androidx.compose.material.icons.rounded.EventAvailable
import androidx.compose.material.icons.rounded.Luggage
import androidx.compose.material.icons.rounded.Shield
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.content.ContextCompat
import com.milomath.grade6.model.CourseSpec
import com.milomath.grade6.model.EcmsCalendarEvent
import com.milomath.grade6.model.GradeBand
import com.milomath.grade6.model.MiloMood
import com.milomath.grade6.model.MiloUiState
import com.milomath.grade6.model.SchoolProfile
import com.milomath.grade6.model.UserProgressSnapshot
import com.milomath.grade6.ui.theme.MiloTheme
import java.time.LocalDate
import java.time.LocalDateTime
import java.time.LocalTime
import java.time.ZoneId

const val ECMS_OFFICIAL_CALENDAR_URL = "https://www.cobbk12.org/eastcobb"

/**
 * Opens an exact direct IXL skill URL or local school calendar URL directly in the browser.
 */
fun openIxlUrl(context: Context, url: String, skillName: String? = null) {
    val safeUrl = url.ifBlank { "https://www.ixl.com/math/grade-7" }
    runCatching {
        val intent = Intent(Intent.ACTION_VIEW, Uri.parse(safeUrl)).apply {
            addCategory(Intent.CATEGORY_BROWSABLE)
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        if (!skillName.isNullOrBlank()) {
            android.widget.Toast.makeText(context, "Opening $skillName", android.widget.Toast.LENGTH_SHORT).show()
        }
        context.startActivity(intent)
    }
}

/**
 * Fallback Google Calendar / Android Calendar insert intent when direct calendar permission is declined.
 */
fun launchDailyCalendarSyncIntent(context: Context, reminderHour24: Int): Boolean {
    return runCatching {
        val zone = ZoneId.systemDefault()
        val startDate = LocalDate.now()
        val startLdt = LocalDateTime.of(startDate, LocalTime.of(reminderHour24.coerceIn(0, 23), 0))
        val beginMillis = startLdt.atZone(zone).toInstant().toEpochMilli()
        val endMillis = beginMillis + 15L * 60_000L

        val intent = Intent(Intent.ACTION_INSERT).apply {
            data = CalendarContract.Events.CONTENT_URI
            putExtra(CalendarContract.Events.TITLE, "Do Your MiloMath (ECMS 6th Grade Math)")
            putExtra(
                CalendarContract.Events.DESCRIPTION,
                "10–15 min daily Grade 6 Math streak for East Cobb Middle School Georgia Milestones!"
            )
            putExtra(CalendarContract.EXTRA_EVENT_BEGIN_TIME, beginMillis)
            putExtra(CalendarContract.EXTRA_EVENT_END_TIME, endMillis)
            putExtra(CalendarContract.Events.RRULE, "FREQ=DAILY;UNTIL=20270504T131500Z")
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        context.startActivity(intent)
        true
    }.getOrDefault(false)
}

/**
 * Reusable East Cobb Middle School (ECMS) Calendar Link + Upcoming Academic/Testing Events Card!
 * Requests READ_CALENDAR + WRITE_CALENDAR to directly sync with the phone's primary calendar,
 * with seamless Intent(ACTION_INSERT) fallback if permission is declined.
 */
@Composable
fun EcmsCalendarLinkCard(
    uiState: MiloUiState,
    onLinkEcmsCalendar: (hasPermission: Boolean) -> Boolean,
    onMarkCalendarSynced: () -> Unit,
    modifier: Modifier = Modifier
) {
    val palette = MiloTheme.colors
    val context = LocalContext.current
    val progress = uiState.progress
    val isLinked = progress.ecmsCalendarLinked || progress.calendarSynced

    var statusFeedback by remember { mutableStateOf<String?>(null) }

    val calendarPermissionLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.RequestMultiplePermissions()
    ) { grants ->
        val readGranted = grants[Manifest.permission.READ_CALENDAR] == true
        val writeGranted = grants[Manifest.permission.WRITE_CALENDAR] == true
        if (readGranted && writeGranted) {
            val syncedOk = onLinkEcmsCalendar(true)
            statusFeedback = if (syncedOk) {
                "Linked to Phone & ECMS Calendar ✓ Daily MiloMath & ECMS Milestones dates synced!"
            } else {
                "ECMS Calendar linked! Opened fallback Calendar insert as backup."
            }
            if (!syncedOk) {
                launchDailyCalendarSyncIntent(context, progress.afterSchoolReminderHour)
            }
        } else {
            val opened = launchDailyCalendarSyncIntent(context, progress.afterSchoolReminderHour)
            onMarkCalendarSynced()
            statusFeedback = if (opened) {
                "Opened Google Calendar! Tap Save in Calendar to add your daily ECMS study block."
            } else {
                "Calendar marked synced!"
            }
        }
    }

    TactileCard(
        modifier = modifier.fillMaxWidth(),
        containerColor = palette.cardSurface,
        borderColor = if (isLinked) palette.emerald else palette.cobalt,
        lipColor = if (isLinked) palette.emeraldLip else palette.cobaltLip,
        cornerRadius = 20.dp,
        contentPadding = PaddingValues(16.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(
                    imageVector = if (isLinked) Icons.Rounded.CheckCircle else Icons.Rounded.CalendarMonth,
                    contentDescription = null,
                    tint = if (isLinked) palette.emeraldText else palette.cobaltText,
                    modifier = Modifier.size(20.dp)
                )
                Spacer(modifier = Modifier.width(7.dp))
                Text(
                    text = "${uiState.selectedSchool.shortCode} CALENDAR LINK",
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.ExtraBold,
                    color = if (isLinked) palette.emeraldText else palette.cobaltText
                )
            }

            if (isLinked) {
                Surface(
                    shape = CircleShape,
                    color = palette.emeraldSoft
                ) {
                    Text(
                        text = "Linked ✓",
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.ExtraBold,
                        color = palette.emeraldText,
                        modifier = Modifier.padding(horizontal = 9.dp, vertical = 3.dp)
                    )
                }
            }
        }

        Spacer(modifier = Modifier.height(6.dp))

        Text(
            text = "Sync ${uiState.selectedSchool.name} Breaks & Daily Math",
            style = MaterialTheme.typography.titleMedium,
            fontWeight = FontWeight.ExtraBold,
            color = palette.textPrimary
        )
        Text(
            text = "Links MiloMath with your phone calendar & ${uiState.selectedSchool.name}'s schedule (auto-activating Travel Mode & extra break pacing on No-School breaks!).",
            style = MaterialTheme.typography.bodySmall,
            color = palette.textSecondary
        )

        // Active No-School Holiday/Break Banner if today is an ECMS Break!
        val noSchoolToday = uiState.todayEcmsNoSchoolReason
        if (!noSchoolToday.isNullOrBlank()) {
            Spacer(modifier = Modifier.height(10.dp))
            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(12.dp),
                color = palette.amberSoft,
                border = BorderStroke(1.5.dp, palette.amber)
            ) {
                Text(
                    text = "ECMS No School Today ($noSchoolToday) • Flexible Holiday Pacing Active!",
                    style = MaterialTheme.typography.bodySmall,
                    fontWeight = FontWeight.ExtraBold,
                    color = palette.amberText,
                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp)
                )
            }
        }

        // Upcoming Official ECMS 2026-2027 Dates List
        if (uiState.upcomingEcmsEvents.isNotEmpty()) {
            Spacer(modifier = Modifier.height(12.dp))
            Text(
                text = "UPCOMING OFFICIAL ECMS 2026–2027 DATES:",
                style = MaterialTheme.typography.labelSmall,
                fontWeight = FontWeight.ExtraBold,
                color = palette.textSecondary
            )
            Spacer(modifier = Modifier.height(6.dp))
            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                uiState.upcomingEcmsEvents.take(6).forEach { ev ->
                    EcmsEventRow(ev)
                }
            }
        }

        if (statusFeedback != null) {
            Spacer(modifier = Modifier.height(10.dp))
            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(12.dp),
                color = palette.emeraldSoft,
                border = BorderStroke(1.dp, palette.emerald)
            ) {
                Text(
                    text = statusFeedback.orEmpty(),
                    style = MaterialTheme.typography.bodySmall,
                    fontWeight = FontWeight.Bold,
                    color = palette.emeraldText,
                    modifier = Modifier.padding(10.dp)
                )
            }
        }

        Spacer(modifier = Modifier.height(12.dp))

        TactileButton(
            text = if (progress.ecmsCalendarLinked) {
                "Linked to Phone & ECMS Calendar ✓ (Re-Sync)"
            } else {
                "Link & Sync with My ECMS / Phone Calendar"
            },
            containerColor = if (progress.ecmsCalendarLinked) palette.emerald else palette.cobalt,
            lipColor = if (progress.ecmsCalendarLinked) palette.emeraldLip else palette.cobaltLip,
            cornerRadius = 14.dp,
            modifier = Modifier.fillMaxWidth(),
            leadingIcon = {
                Icon(
                    imageVector = Icons.Rounded.EventAvailable,
                    contentDescription = null,
                    tint = Color.White,
                    modifier = Modifier.size(18.dp)
                )
            },
            onClick = {
                val hasRead = ContextCompat.checkSelfPermission(
                    context,
                    Manifest.permission.READ_CALENDAR
                ) == PackageManager.PERMISSION_GRANTED
                val hasWrite = ContextCompat.checkSelfPermission(
                    context,
                    Manifest.permission.WRITE_CALENDAR
                ) == PackageManager.PERMISSION_GRANTED

                if (hasRead && hasWrite) {
                    val ok = onLinkEcmsCalendar(true)
                    statusFeedback = if (ok) {
                        "Linked to Phone & ECMS Calendar ✓ Daily MiloMath & ECMS dates synced!"
                    } else {
                        launchDailyCalendarSyncIntent(context, progress.afterSchoolReminderHour)
                        "Opened Calendar sync!"
                    }
                } else {
                    calendarPermissionLauncher.launch(
                        arrayOf(
                            Manifest.permission.READ_CALENDAR,
                            Manifest.permission.WRITE_CALENDAR
                        )
                    )
                }
            }
        )

        Spacer(modifier = Modifier.height(8.dp))

        TactileButton(
            text = "Open ${uiState.selectedSchool.shortCode} Calendar Online ↗",
            onClick = { openIxlUrl(context, uiState.selectedSchool.calendarUrl) },
            containerColor = palette.subtleSurface,
            lipColor = palette.cardLip,
            borderColor = palette.cardBorder,
            contentColor = palette.textPrimary,
            cornerRadius = 12.dp,
            lipHeight = 2.dp,
            contentPadding = PaddingValues(vertical = 10.dp),
            modifier = Modifier.fillMaxWidth(),
            leadingIcon = {
                Icon(
                    imageVector = Icons.AutoMirrored.Rounded.OpenInNew,
                    contentDescription = null,
                    tint = palette.cobaltText,
                    modifier = Modifier.size(16.dp)
                )
            }
        )
    }
}

@Composable
private fun EcmsEventRow(event: EcmsCalendarEvent) {
    val palette = MiloTheme.colors
    Surface(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(10.dp),
        color = palette.subtleSurface,
        border = BorderStroke(1.dp, palette.cardBorder)
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 10.dp, vertical = 8.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = event.title,
                    style = MaterialTheme.typography.labelMedium,
                    fontWeight = FontWeight.Bold,
                    color = palette.textPrimary
                )
                Text(
                    text = event.dateRangeLabel,
                    style = MaterialTheme.typography.bodySmall,
                    fontSize = 11.sp,
                    color = palette.textSecondary
                )
            }

            Spacer(modifier = Modifier.width(8.dp))

            val pillBg = when {
                event.category.contains("Milestone", ignoreCase = true) -> palette.cobaltSoft
                event.isNoSchool -> palette.amberSoft
                else -> palette.purpleSoft
            }
            val pillFg = when {
                event.category.contains("Milestone", ignoreCase = true) -> palette.cobaltText
                event.isNoSchool -> palette.amberText
                else -> palette.purpleText
            }
            Surface(
                shape = CircleShape,
                color = pillBg
            ) {
                Text(
                    text = if (event.isNoSchool) "NO SCHOOL" else event.category.uppercase(),
                    style = MaterialTheme.typography.labelSmall,
                    fontSize = 9.5.sp,
                    fontWeight = FontWeight.ExtraBold,
                    color = pillFg,
                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)
                )
            }
        }
    }
}

/**
 * Gem Shop, Streak Freeze Shield (strict max 2), Frozen-in-Ice Alert & Trip Mode Sheet.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun StreakGemAndTripSheet(
    progress: UserProgressSnapshot,
    selectedSchoolName: String = "East Cobb Middle School",
    autoBreakReason: String? = null,
    onBuyStreakFreeze: () -> Boolean,
    onSetTripMode: (enabled: Boolean, durationDays: Int) -> Unit,
    onSetAutoSchoolBreakTravel: (enabled: Boolean) -> Unit = {},
    onDismiss: () -> Unit
) {
    val palette = MiloTheme.colors
    val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
    var statusNote by remember { mutableStateOf<String?>(null) }
    var selectedTripDays by remember { mutableIntStateOf(7) }

    ModalBottomSheet(
        onDismissRequest = onDismiss,
        sheetState = sheetState,
        containerColor = palette.cardSurface,
        contentColor = palette.textPrimary
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 20.dp)
                .padding(bottom = 28.dp)
                .navigationBarsPadding(),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column {
                    Text(
                        text = "Streak Shields & Gems",
                        style = MaterialTheme.typography.headlineSmall,
                        fontWeight = FontWeight.ExtraBold,
                        color = palette.textPrimary
                    )
                    Text(
                        text = "Current Streak: ${progress.currentStreak} Days • Best: ${progress.longestStreak}d",
                        style = MaterialTheme.typography.bodySmall,
                        color = palette.textSecondary
                    )
                }

                Surface(
                    shape = CircleShape,
                    color = palette.iceCyanSoft,
                    border = BorderStroke(1.5.dp, palette.iceCyan)
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.Diamond,
                            contentDescription = null,
                            tint = palette.iceCyan,
                            modifier = Modifier.size(16.dp)
                        )
                        Spacer(modifier = Modifier.width(5.dp))
                        Text(
                            text = "${progress.gems} Gems",
                            style = MaterialTheme.typography.labelMedium,
                            fontWeight = FontWeight.ExtraBold,
                            color = palette.textPrimary
                        )
                    }
                }
            }

            if (statusNote != null) {
                Surface(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(12.dp),
                    color = palette.emeraldSoft,
                    border = BorderStroke(1.5.dp, palette.emerald)
                ) {
                    Text(
                        text = statusNote.orEmpty(),
                        style = MaterialTheme.typography.bodySmall,
                        fontWeight = FontWeight.Bold,
                        color = palette.textPrimary,
                        modifier = Modifier.padding(12.dp)
                    )
                }
            }

            if (progress.isMiloFrozen) {
                TactileCard(
                    containerColor = palette.iceCyanSoft,
                    borderColor = palette.iceCyan,
                    lipColor = palette.iceCyanLip,
                    cornerRadius = 18.dp,
                    contentPadding = PaddingValues(14.dp)
                ) {
                    MiloMascot(
                        mood = MiloMood.FROZEN,
                        size = 68.dp,
                        speechTitle = "MILO IS ENCASED IN ICE",
                        speechBubble = "A Streak Freeze saved your ${progress.currentStreak}-day streak yesterday, leaving me frozen solid! Complete 1 lesson today to thaw me out!"
                    )
                }
            }

            TactileCard(
                cornerRadius = 20.dp,
                contentPadding = PaddingValues(16.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "STREAK FREEZE SHIELDS",
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.ExtraBold,
                        color = palette.iceCyan
                    )
                    Text(
                        text = "${progress.streakFreezes.coerceIn(0, 2)} / 2 EQUIPPED",
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.ExtraBold,
                        color = palette.textSecondary
                    )
                }

                Spacer(modifier = Modifier.height(10.dp))

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    for (slot in 1..2) {
                        val equipped = progress.streakFreezes >= slot
                        Column(
                            modifier = Modifier
                                .weight(1f)
                                .clip(RoundedCornerShape(16.dp))
                                .background(if (equipped) palette.iceCyanSoft else palette.subtleSurface)
                                .border(
                                    width = 2.dp,
                                    color = if (equipped) palette.iceCyan else palette.cardBorder,
                                    shape = RoundedCornerShape(16.dp)
                                )
                                .padding(vertical = 14.dp, horizontal = 10.dp),
                            horizontalAlignment = Alignment.CenterHorizontally
                        ) {
                            Icon(
                                imageVector = if (equipped) Icons.Rounded.Shield else Icons.Rounded.AcUnit,
                                contentDescription = null,
                                tint = if (equipped) palette.iceCyan else palette.textMuted,
                                modifier = Modifier.size(28.dp)
                            )
                            Spacer(modifier = Modifier.height(6.dp))
                            Text(
                                text = if (equipped) "Shield #$slot Ready" else "Empty Slot #$slot",
                                style = MaterialTheme.typography.labelMedium,
                                fontWeight = FontWeight.ExtraBold,
                                color = if (equipped) palette.textPrimary else palette.textMuted,
                                textAlign = TextAlign.Center
                            )
                        }
                    }
                }

                Spacer(modifier = Modifier.height(12.dp))

                val atMax = progress.streakFreezes >= 2
                val canAfford = progress.gems >= 100
                val buyLabel = when {
                    atMax -> "Max 2 Streak Freezes Equipped"
                    !canAfford -> "Need 100 Gems (${progress.gems}/100)"
                    else -> "Buy Streak Freeze (100 Gems)"
                }

                TactileButton(
                    text = buyLabel,
                    enabled = !atMax && canAfford,
                    containerColor = palette.iceCyan,
                    lipColor = palette.iceCyanLip,
                    cornerRadius = 14.dp,
                    modifier = Modifier.fillMaxWidth(),
                    onClick = {
                        val bought = onBuyStreakFreeze()
                        statusNote = if (bought) {
                            "Equipped +1 Ice Shield! Your streak is protected."
                        } else {
                            "Unable to buy shield (check Gems or 2/2 cap)."
                        }
                    }
                )
            }

            TactileCard(
                containerColor = if (progress.tripModeEnabled) palette.purpleSoft else palette.cardSurface,
                borderColor = if (progress.tripModeEnabled) palette.purple else palette.cardBorder,
                lipColor = if (progress.tripModeEnabled) palette.purpleLip else palette.cardLip,
                cornerRadius = 20.dp,
                contentPadding = PaddingValues(16.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        modifier = Modifier.weight(1f)
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.Luggage,
                            contentDescription = null,
                            tint = palette.purple,
                            modifier = Modifier.size(22.dp)
                        )
                        Spacer(modifier = Modifier.width(8.dp))
                        Column {
                            Text(
                                text = "Vacation / Trip Mode",
                                style = MaterialTheme.typography.titleMedium,
                                fontWeight = FontWeight.ExtraBold,
                                color = palette.textPrimary
                            )
                            Text(
                                text = "Protects your streak without burning shields",
                                style = MaterialTheme.typography.bodySmall,
                                color = palette.textSecondary
                            )
                        }
                    }
                    Switch(
                        checked = progress.tripModeEnabled,
                        onCheckedChange = { enabled ->
                            onSetTripMode(enabled, selectedTripDays)
                            statusNote = if (enabled) {
                                "Trip Mode ON for $selectedTripDays days! (Milo packed his dramatic suitcase.)"
                            } else {
                                "Welcome back from your trip!"
                            }
                        },
                        colors = SwitchDefaults.colors(
                            checkedThumbColor = Color.White,
                            checkedTrackColor = palette.purple
                        )
                    )
                }

                Spacer(modifier = Modifier.height(10.dp))

                MiloMascot(
                    mood = MiloMood.TRIP,
                    size = 64.dp,
                    speechBubble = "Going out of town? I'll guard your streak without using freezes... though I'll still send dramatic postcards so you don't forget me!"
                )

                Spacer(modifier = Modifier.height(10.dp))

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    listOf(3, 7, 14).forEach { days ->
                        val active = selectedTripDays == days
                        Surface(
                            modifier = Modifier
                                .weight(1f)
                                .clip(RoundedCornerShape(10.dp))
                                .clickable {
                                    selectedTripDays = days
                                    if (progress.tripModeEnabled) {
                                        onSetTripMode(true, days)
                                    }
                                },
                            shape = RoundedCornerShape(10.dp),
                            color = if (active) palette.purple else palette.subtleSurface,
                            border = BorderStroke(1.5.dp, if (active) palette.purple else palette.cardBorder)
                        ) {
                            Text(
                                text = "$days Days",
                                style = MaterialTheme.typography.labelMedium,
                                fontWeight = FontWeight.ExtraBold,
                                color = if (active) Color.White else palette.textPrimary,
                                textAlign = TextAlign.Center,
                                modifier = Modifier.padding(vertical = 8.dp)
                            )
                        }
                    }
                }

                Spacer(modifier = Modifier.height(12.dp))
                HorizontalDivider(color = palette.cardBorder)
                Spacer(modifier = Modifier.height(10.dp))

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "Auto-Trigger on School Breaks",
                            style = MaterialTheme.typography.titleSmall,
                            fontWeight = FontWeight.ExtraBold,
                            color = palette.textPrimary
                        )
                        Text(
                            text = if (!autoBreakReason.isNullOrBlank()) {
                                "Active now ($autoBreakReason) for $selectedSchoolName!"
                            } else {
                                "Auto-protects streak during $selectedSchoolName multi-day breaks."
                            },
                            style = MaterialTheme.typography.bodySmall,
                            color = if (!autoBreakReason.isNullOrBlank()) palette.emeraldText else palette.textSecondary
                        )
                    }
                    Switch(
                        checked = progress.autoSchoolBreakTravelEnabled,
                        onCheckedChange = { onSetAutoSchoolBreakTravel(it) },
                        colors = SwitchDefaults.colors(
                            checkedThumbColor = Color.White,
                            checkedTrackColor = palette.emerald
                        )
                    )
                }
            }
        }
    }
}

/**
 * Interactive Course (Kindergarten -> Mathematician) & Local School (ECMS, Wheeler HS, Cobb, GA, US)
 * Picker Sheet, showcasing the student's accelerated pathway + bell schedules + auto-break calendar!
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CourseAndSchoolPickerSheet(
    uiState: MiloUiState,
    onSelectCourse: (courseId: String) -> Unit,
    onSelectSchool: (schoolId: String, applyRecommendedCourse: Boolean) -> Unit,
    onDismiss: () -> Unit
) {
    val palette = MiloTheme.colors
    val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
    var activeTab by remember { mutableIntStateOf(0) } // 0 = Course, 1 = Local School

    val courseById = remember(uiState.allCourses) { uiState.allCourses.associateBy { it.id } }

    ModalBottomSheet(
        onDismissRequest = onDismiss,
        sheetState = sheetState,
        containerColor = palette.cardSurface,
        contentColor = palette.textPrimary
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 20.dp)
                .padding(bottom = 28.dp)
                .navigationBarsPadding(),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            Text(
                text = "Course & Local School",
                style = MaterialTheme.typography.headlineSmall,
                fontWeight = FontWeight.ExtraBold,
                color = palette.textPrimary
            )
            Text(
                text = "Pick any grade from Kindergarten to College Mathematician, and sync your local school's bell times, breaks & pacing.",
                style = MaterialTheme.typography.bodySmall,
                color = palette.textSecondary
            )

            // Sleek 2-tab switcher
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                listOf(0 to "Math Courses (K–College)", 1 to "Local Schools").forEach { (idx, title) ->
                    val selected = activeTab == idx
                    Surface(
                        modifier = Modifier
                            .weight(1f)
                            .clip(RoundedCornerShape(12.dp))
                            .clickable { activeTab = idx },
                        shape = RoundedCornerShape(12.dp),
                        color = if (selected) palette.cobalt else palette.subtleSurface,
                        border = BorderStroke(1.5.dp, if (selected) palette.cobalt else palette.cardBorder)
                    ) {
                        Text(
                            text = title,
                            style = MaterialTheme.typography.labelMedium,
                            fontWeight = FontWeight.ExtraBold,
                            color = if (selected) Color.White else palette.textPrimary,
                            textAlign = TextAlign.Center,
                            modifier = Modifier.padding(vertical = 10.dp, horizontal = 6.dp)
                        )
                    }
                }
            }

            if (activeTab == 0) {
                // Recommended Pathway for selected school (e.g. ECMS -> Wheeler HS -> GT!)
                val pathway = uiState.selectedSchool.pathwayCourseIds.mapNotNull { courseById[it] }
                if (pathway.isNotEmpty()) {
                    Text(
                        text = "${uiState.selectedSchool.shortCode} RECOMMENDED PATHWAY",
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.ExtraBold,
                        color = palette.amberText
                    )
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        pathway.forEach { course ->
                            CourseSelectionRow(
                                course = course,
                                isSelected = course.id == uiState.activeCourse.id,
                                badgeText = if (course.isAccelerated) "ACCELERATED" else null,
                                onClick = {
                                    onSelectCourse(course.id)
                                    onDismiss()
                                }
                            )
                        }
                    }
                    HorizontalDivider(color = palette.cardBorder)
                }

                // All Grade Bands (Kindergarten -> Mathematician)
                GradeBand.entries.forEach { band ->
                    val bandCourses = uiState.allCourses.filter { it.band == band }
                    if (bandCourses.isNotEmpty()) {
                        Text(
                            text = band.label.uppercase(),
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.ExtraBold,
                            color = palette.cobaltText
                        )
                        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            bandCourses.forEach { course ->
                                CourseSelectionRow(
                                    course = course,
                                    isSelected = course.id == uiState.activeCourse.id,
                                    badgeText = if (course.isAccelerated) "HONORS / AP" else null,
                                    onClick = {
                                        onSelectCourse(course.id)
                                        onDismiss()
                                    }
                                )
                            }
                        }
                    }
                }
            } else {
                // Local Schools Directory
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    uiState.allSchools.forEach { school ->
                        val isSelected = school.id == uiState.selectedSchool.id
                        TactileCard(
                            containerColor = if (isSelected) palette.cobaltSoft else palette.subtleSurface,
                            borderColor = if (isSelected) palette.cobalt else palette.cardBorder,
                            lipColor = if (isSelected) palette.cobaltLip else palette.cardLip,
                            cornerRadius = 16.dp,
                            lipHeight = 3.dp,
                            contentPadding = PaddingValues(14.dp),
                            onClick = {
                                onSelectSchool(school.id, false)
                                onDismiss()
                            }
                        ) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(
                                        text = school.name,
                                        style = MaterialTheme.typography.titleSmall,
                                        fontWeight = FontWeight.ExtraBold,
                                        color = palette.textPrimary
                                    )
                                    Text(
                                        text = school.district,
                                        style = MaterialTheme.typography.bodySmall,
                                        color = palette.textSecondary
                                    )
                                    Spacer(modifier = Modifier.height(4.dp))
                                    Text(
                                        text = "Bell ${school.bellStartHour}:${String.format("%02d", school.bellStartMinute)} AM – ${school.dismissalHour - 12}:${String.format("%02d", school.dismissalMinute)} PM • Auto-Break Travel Sync",
                                        style = MaterialTheme.typography.labelSmall,
                                        color = palette.cobaltText
                                    )
                                }
                                if (isSelected) {
                                    Surface(shape = CircleShape, color = palette.cobalt) {
                                        Text(
                                            text = "ACTIVE",
                                            style = MaterialTheme.typography.labelSmall,
                                            fontSize = 9.5.sp,
                                            fontWeight = FontWeight.ExtraBold,
                                            color = Color.White,
                                            modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)
                                        )
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun CourseSelectionRow(
    course: CourseSpec,
    isSelected: Boolean,
    badgeText: String?,
    onClick: () -> Unit
) {
    val palette = MiloTheme.colors
    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(14.dp))
            .clickable { onClick() },
        shape = RoundedCornerShape(14.dp),
        color = if (isSelected) palette.emeraldSoft else palette.subtleSurface,
        border = BorderStroke(1.5.dp, if (isSelected) palette.emerald else palette.cardBorder)
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 12.dp, vertical = 10.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = course.title,
                    style = MaterialTheme.typography.titleSmall,
                    fontWeight = FontWeight.ExtraBold,
                    color = palette.textPrimary
                )
                Text(
                    text = course.subtitle,
                    style = MaterialTheme.typography.bodySmall,
                    color = palette.textSecondary
                )
            }
            Spacer(modifier = Modifier.width(8.dp))
            if (isSelected) {
                Surface(shape = CircleShape, color = palette.emerald) {
                    Text(
                        text = "ACTIVE",
                        style = MaterialTheme.typography.labelSmall,
                        fontSize = 9.5.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = Color.White,
                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)
                    )
                }
            } else if (badgeText != null) {
                Surface(shape = CircleShape, color = palette.purpleSoft) {
                    Text(
                        text = badgeText,
                        style = MaterialTheme.typography.labelSmall,
                        fontSize = 9.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = palette.purpleText,
                        modifier = Modifier.padding(horizontal = 7.dp, vertical = 3.dp)
                    )
                }
            }
        }
    }
}

/**
 * East Cobb Middle School Live Milestones Countdown & Official ECMS Calendar Link Sheet.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CalendarAndCountdownSheet(
    uiState: MiloUiState,
    onLinkEcmsCalendar: (hasPermission: Boolean) -> Boolean,
    onMarkCalendarSynced: () -> Unit,
    onDismiss: () -> Unit
) {
    val palette = MiloTheme.colors
    val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)

    ModalBottomSheet(
        onDismissRequest = onDismiss,
        sheetState = sheetState,
        containerColor = palette.cardSurface,
        contentColor = palette.textPrimary
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 20.dp)
                .padding(bottom = 28.dp)
                .navigationBarsPadding(),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            Text(
                text = "East Cobb Milestones & ECMS Calendar",
                style = MaterialTheme.typography.headlineSmall,
                fontWeight = FontWeight.ExtraBold,
                color = palette.textPrimary
            )
            Text(
                text = "Target: May 4, 2027 • 9:15 AM Morning Bell (Cobb County EOG Window Apr 15 – May 14). Milo schedules all 10 core units to finish 2 weeks early!",
                style = MaterialTheme.typography.bodySmall,
                color = palette.textSecondary
            )

            LiveMilestonesCountdownCard(targetEpochMillis = uiState.progress.examTargetEpochMillis)

            HorizontalDivider(color = palette.cardBorder)

            EcmsCalendarLinkCard(
                uiState = uiState,
                onLinkEcmsCalendar = onLinkEcmsCalendar,
                onMarkCalendarSynced = onMarkCalendarSynced
            )
        }
    }
}
