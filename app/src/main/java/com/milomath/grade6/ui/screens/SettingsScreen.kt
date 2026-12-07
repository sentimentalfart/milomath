package com.milomath.grade6.ui.screens

import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Context
import android.os.Build
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Person
import androidx.compose.material.icons.rounded.School
import androidx.compose.material.icons.rounded.Science
import androidx.compose.material.icons.rounded.VerifiedUser
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.milomath.grade6.model.MiloMood
import com.milomath.grade6.model.MiloUiState
import com.milomath.grade6.ui.components.CourseAndSchoolPickerSheet
import com.milomath.grade6.ui.components.EcmsCalendarLinkCard
import com.milomath.grade6.ui.components.LiveMilestonesCountdownCard
import com.milomath.grade6.ui.components.MiloMascot
import com.milomath.grade6.ui.components.TactileButton
import com.milomath.grade6.ui.components.TactileCard
import com.milomath.grade6.ui.theme.MiloTheme
import java.time.Instant
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.util.Locale

@Composable
fun SettingsScreen(
    uiState: MiloUiState,
    onSetDemoMode: (Boolean) -> Unit,
    onLinkEcmsCalendar: (Boolean) -> Boolean,
    onUpdateExamTargetMillis: (Long) -> Unit,
    onUpdateSettings: (
        examEpochDay: Long,
        darkThemePref: Boolean?,
        notificationsEnabled: Boolean,
        afterSchoolHour: Int,
        eveningHour: Int
    ) -> Unit,
    onMarkCalendarSynced: () -> Unit,
    onRetakePlacementTest: () -> Unit,
    onSendPreviewGuiltNotification: (style: String) -> Unit,
    onSelectCourse: (String) -> Unit,
    onSelectSchool: (String, Boolean) -> Unit,
    onSetAutoSchoolBreakTravel: (Boolean) -> Unit,
    onOpenAccountDialog: () -> Unit,
    onSignOutAccount: () -> Unit,
    modifier: Modifier = Modifier
) {
    val palette = MiloTheme.colors
    val context = LocalContext.current
    val progress = uiState.progress

    var feedbackBanner by remember { mutableStateOf<String?>(null) }
    var showCourseSchoolSheet by remember { mutableStateOf(false) }

    if (showCourseSchoolSheet) {
        CourseAndSchoolPickerSheet(
            uiState = uiState,
            onSelectCourse = onSelectCourse,
            onSelectSchool = onSelectSchool,
            onDismiss = { showCourseSchoolSheet = false }
        )
    }

    val ecmsPresets = remember {
        listOf(
            1807794900000L to "Apr 15, 9:15 AM (Window Opens)",
            1809436500000L to "May 4, 9:15 AM (ECMS Expected 6th Math)",
            1809954900000L to "May 10, 9:15 AM (Late Window)",
            1810300500000L to "May 14, 9:15 AM (Window Closes)"
        )
    }

    val formattedExamDateTime = remember(progress.examTargetEpochMillis) {
        try {
            Instant.ofEpochMilli(progress.examTargetEpochMillis)
                .atZone(ZoneId.of("America/New_York"))
                .format(DateTimeFormatter.ofPattern("EEEE, MMM d, yyyy • h:mm a z", Locale.US))
        } catch (_: Throwable) {
            "Tuesday, May 4, 2027 • 9:15 AM EDT"
        }
    }

    val formattedLastSaved = remember(progress.lastSavedEpochMillis) {
        if (progress.lastSavedEpochMillis <= 0L) {
            "Auto-Protected"
        } else {
            try {
                Instant.ofEpochMilli(progress.lastSavedEpochMillis)
                    .atZone(ZoneId.systemDefault())
                    .format(DateTimeFormatter.ofPattern("MMM d, h:mm:ss a", Locale.US))
            } catch (_: Throwable) {
                "Auto-Protected"
            }
        }
    }

    Column(
        modifier = modifier
            .fillMaxSize()
            .background(palette.background)
    ) {
        Surface(
            color = palette.cardSurface,
            modifier = Modifier.fillMaxWidth()
        ) {
            Column {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 18.dp, vertical = 14.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "Profile & Settings",
                            style = MaterialTheme.typography.titleLarge,
                            fontWeight = FontWeight.ExtraBold,
                            color = palette.textPrimary
                        )
                        Text(
                            text = "Demo Mode • ECMS Calendar • File Vault • 1×2 Widget",
                            style = MaterialTheme.typography.bodySmall,
                            color = palette.textSecondary
                        )
                    }
                    MiloMascot(mood = MiloMood.HYPED, size = 46.dp)
                }
                HorizontalDivider(thickness = 1.5.dp, color = palette.cardBorder)
            }
        }

        LazyColumn(
            modifier = Modifier.fillMaxSize(),
            contentPadding = PaddingValues(horizontal = 16.dp, vertical = 14.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            if (feedbackBanner != null) {
                item(key = "feedback_banner") {
                    TactileCard(
                        containerColor = palette.emeraldSoft,
                        borderColor = palette.emerald,
                        lipColor = palette.emeraldLip,
                        cornerRadius = 16.dp,
                        contentPadding = PaddingValues(13.dp)
                    ) {
                        Text(
                            text = feedbackBanner.orEmpty(),
                            style = MaterialTheme.typography.bodyMedium,
                            fontWeight = FontWeight.Bold,
                            color = palette.textPrimary
                        )
                    }
                }
            }

            // 0. CLOUD ACCOUNT & STUDENT PROFILE CARD (Syncs across Android & Web; zero wipe buttons)
            item(key = "cloud_account_card") {
                val signedInUser = progress.accountUsername
                val profileName = progress.displayName.ifBlank { signedInUser ?: "Student" }
                TactileCard(
                    containerColor = if (signedInUser != null) palette.cobaltSoft else palette.cardSurface,
                    borderColor = palette.cobalt,
                    lipColor = palette.cobaltLip,
                    cornerRadius = 20.dp
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.Person,
                            contentDescription = null,
                            tint = palette.cobaltText,
                            modifier = Modifier.size(22.dp)
                        )
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = if (signedInUser != null) {
                                    "$profileName (@$signedInUser)"
                                } else {
                                    "$profileName • Cloud Sync Optional"
                                },
                                style = MaterialTheme.typography.titleSmall,
                                fontWeight = FontWeight.ExtraBold,
                                color = palette.textPrimary
                            )
                            Text(
                                text = "${progress.gradeLevelLabel} • ${uiState.selectedSchool.name} • ${progress.dailyGoalMinutes}m goal",
                                style = MaterialTheme.typography.bodySmall,
                                color = palette.textSecondary
                            )
                        }
                    }
                    Spacer(modifier = Modifier.height(10.dp))
                    if (signedInUser != null) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            TactileButton(
                                text = "Edit Profile",
                                onClick = onOpenAccountDialog,
                                containerColor = palette.cardSurface,
                                lipColor = palette.cardLip,
                                borderColor = palette.cobalt,
                                contentColor = palette.cobaltText,
                                modifier = Modifier.weight(1f)
                            )
                            TactileButton(
                                text = "Sign Out",
                                onClick = {
                                    onSignOutAccount()
                                    feedbackBanner = "Signed out cleanly. Local progress stays saved on your phone."
                                },
                                containerColor = palette.cardSurface,
                                lipColor = palette.cardLip,
                                borderColor = palette.cardBorder,
                                contentColor = palette.textSecondary,
                                modifier = Modifier.weight(1f)
                            )
                        }
                    } else {
                        TactileButton(
                            text = "Sign In or Create Cloud Account",
                            onClick = onOpenAccountDialog,
                            containerColor = palette.cobalt,
                            lipColor = palette.cobaltLip,
                            modifier = Modifier.fillMaxWidth()
                        )
                    }
                }
            }

            // 1. DEMO MODE CARD (Isolated Guest Sandbox — Real Progress 100% Untouched!)
            item(key = "demo_mode_card") {
                TactileCard(
                    containerColor = if (uiState.isDemoMode) palette.amberSoft else palette.cardSurface,
                    borderColor = if (uiState.isDemoMode) palette.amber else palette.purple,
                    lipColor = if (uiState.isDemoMode) palette.amberLip else palette.purpleLip,
                    cornerRadius = 20.dp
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
                                imageVector = Icons.Rounded.Science,
                                contentDescription = null,
                                tint = if (uiState.isDemoMode) palette.amberText else palette.purpleText,
                                modifier = Modifier.size(22.dp)
                            )
                            Spacer(modifier = Modifier.width(8.dp))
                            Column {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                                ) {
                                    Text(
                                        text = "Demo Mode",
                                        style = MaterialTheme.typography.titleMedium,
                                        fontWeight = FontWeight.ExtraBold,
                                        color = palette.textPrimary
                                    )
                                    if (uiState.isDemoMode) {
                                        Surface(
                                            shape = CircleShape,
                                            color = palette.amber
                                        ) {
                                            Text(
                                                text = "ACTIVE",
                                                style = MaterialTheme.typography.labelSmall,
                                                fontSize = 9.5.sp,
                                                fontWeight = FontWeight.ExtraBold,
                                                color = Color.White,
                                                modifier = Modifier.padding(horizontal = 7.dp, vertical = 2.dp)
                                            )
                                        }
                                    }
                                }
                                Text(
                                    text = "Isolated guest sandbox — zero saves",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = if (uiState.isDemoMode) palette.amberText else palette.textSecondary
                                )
                            }
                        }

                        Switch(
                            checked = uiState.isDemoMode,
                            onCheckedChange = { enabled ->
                                onSetDemoMode(enabled)
                                feedbackBanner = if (enabled) {
                                    "Demo Mode ON! Nothing done now will be saved. Flip off anytime to restore your real streak & progress."
                                } else {
                                    "Demo Mode OFF — 100% of your real streak, XP, gems & progress restored!"
                                }
                            },
                            colors = SwitchDefaults.colors(
                                checkedThumbColor = Color.White,
                                checkedTrackColor = palette.amber
                            )
                        )
                    }

                    Spacer(modifier = Modifier.height(8.dp))

                    Text(
                        text = "Let friends or family try MiloMath! Nothing done in Demo Mode is saved, and flipping this switch back off brings back 100% of your real streak and progress.",
                        style = MaterialTheme.typography.bodySmall,
                        color = palette.textSecondary
                    )
                }
            }

            // 2. WORRY-FREE TRIPLE-REDUNDANT PHONE FILE VAULT CARD
            item(key = "phone_file_vault_card") {
                TactileCard(
                    containerColor = palette.emeraldSoft,
                    borderColor = palette.emerald,
                    lipColor = palette.emeraldLip,
                    cornerRadius = 20.dp
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(
                                imageVector = Icons.Rounded.VerifiedUser,
                                contentDescription = null,
                                tint = palette.emeraldText,
                                modifier = Modifier.size(20.dp)
                            )
                            Spacer(modifier = Modifier.width(7.dp))
                            Text(
                                text = "Phone File Vault: Worry-Free Auto-Save ✓",
                                style = MaterialTheme.typography.titleSmall,
                                fontWeight = FontWeight.ExtraBold,
                                color = palette.emeraldText
                            )
                        }

                        Surface(
                            shape = CircleShape,
                            color = palette.cardSurface.copy(alpha = 0.78f)
                        ) {
                            Text(
                                text = "Rev #${progress.saveRevision}",
                                fontFamily = FontFamily.Monospace,
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.ExtraBold,
                                color = palette.emeraldText,
                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)
                            )
                        }
                    }

                    Spacer(modifier = Modifier.height(6.dp))

                    Text(
                        text = "Your streak, XP, gems, badges, and course mastery are automatically backed up in triple redundancy directly to your phone's files with monotonic anti-wipe protection — so your progress never resets or wipes.",
                        style = MaterialTheme.typography.bodySmall,
                        color = palette.textPrimary
                    )

                    Spacer(modifier = Modifier.height(8.dp))

                    Surface(
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(10.dp),
                        color = palette.cardSurface.copy(alpha = 0.85f),
                        border = BorderStroke(1.dp, palette.emerald.copy(alpha = 0.5f))
                    ) {
                        Column(modifier = Modifier.padding(horizontal = 10.dp, vertical = 7.dp)) {
                            Text(
                                text = uiState.vaultPathLabel,
                                fontFamily = FontFamily.Monospace,
                                fontSize = 11.sp,
                                fontWeight = FontWeight.ExtraBold,
                                color = palette.textPrimary
                            )
                            Text(
                                text = "Last synced: $formattedLastSaved",
                                style = MaterialTheme.typography.bodySmall,
                                fontSize = 11.sp,
                                color = palette.textSecondary
                            )
                        }
                    }
                }
            }

            // 2B. MATH COURSE, LOCAL SCHOOL & AUTO BREAK TRAVEL CARD
            item(key = "course_and_school_card") {
                val breakStatusText = uiState.pace.autoBreakReason
                TactileCard(
                    borderColor = palette.cobalt,
                    lipColor = palette.cobaltLip,
                    cornerRadius = 20.dp
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.School,
                            contentDescription = null,
                            tint = palette.cobaltText,
                            modifier = Modifier.size(20.dp)
                        )
                        Text(
                            text = "COURSE & LOCAL SCHOOL",
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.ExtraBold,
                            color = palette.cobaltText
                        )
                    }
                    Spacer(modifier = Modifier.height(6.dp))
                    Text(
                        text = "${uiState.activeCourse.title} (${uiState.activeCourse.shortTitle})",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.ExtraBold,
                        color = palette.textPrimary
                    )
                    Text(
                        text = "${uiState.selectedSchool.name} • ${uiState.selectedSchool.district}",
                        style = MaterialTheme.typography.bodySmall,
                        color = palette.textSecondary
                    )
                    Spacer(modifier = Modifier.height(6.dp))
                    Text(
                        text = "Pace: ${String.format(Locale.US, "%.1f", uiState.pace.lessonsPerDayVelocity)} lessons/day • Est. ${uiState.pace.predictedDaysToFinish}d to complete",
                        style = MaterialTheme.typography.labelMedium,
                        fontWeight = FontWeight.Bold,
                        color = palette.cobaltText
                    )
                    Spacer(modifier = Modifier.height(10.dp))
                    TactileButton(
                        text = "Switch Course (K–Pure Math) or Local School",
                        onClick = { showCourseSchoolSheet = true },
                        containerColor = palette.cobalt,
                        lipColor = palette.cobaltLip,
                        cornerRadius = 14.dp,
                        modifier = Modifier.fillMaxWidth()
                    )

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
                                text = "Auto School-Break Travel Mode",
                                style = MaterialTheme.typography.titleSmall,
                                fontWeight = FontWeight.ExtraBold,
                                color = palette.textPrimary
                            )
                            Text(
                                text = breakStatusText
                                    ?: "Automatically protects your streak on multi-day breaks for ${uiState.selectedSchool.shortCode}.",
                                style = MaterialTheme.typography.bodySmall,
                                color = if (breakStatusText != null) palette.purpleText else palette.textSecondary
                            )
                        }
                        Spacer(modifier = Modifier.width(8.dp))
                        Switch(
                            checked = progress.autoSchoolBreakTravelEnabled,
                            onCheckedChange = { enabled ->
                                onSetAutoSchoolBreakTravel(enabled)
                                feedbackBanner = if (enabled) {
                                    "Auto School-Break Travel Mode enabled for ${uiState.selectedSchool.shortCode}!"
                                } else {
                                    "Auto School-Break Travel Mode turned off."
                                }
                            },
                            colors = SwitchDefaults.colors(
                                checkedThumbColor = Color.White,
                                checkedTrackColor = palette.purple
                            )
                        )
                    }
                }
            }

            // 3. LOCAL SCHOOL CALENDAR LINK CARD
            item(key = "ecms_calendar_link_card") {
                EcmsCalendarLinkCard(
                    uiState = uiState,
                    onLinkEcmsCalendar = onLinkEcmsCalendar,
                    onMarkCalendarSynced = onMarkCalendarSynced
                )
            }

            // 4. 4-WIDGET HOME SCREEN GALLERY (Zero Squish Native RemoteViews)
            item(key = "widget_pin_card") {
                val widgetSpecs = listOf(
                    Triple(
                        "Milo Streak & Mood (2×1)",
                        "Crisp illustrated Milo avatar + streak count, status pill & live clock.",
                        "com.milomath.grade6.widget.MiloAppWidgetReceiver"
                    ),
                    Triple(
                        "Exam Live Countdown (2×1)",
                        "Clean Days / Hours / Mins / Secs clock for your school's exam target.",
                        "com.milomath.grade6.widget.MilestonesClockWidgetReceiver"
                    ),
                    Triple(
                        "Daily Goal & Pace (2×2)",
                        "Shows Milo mood, today's lesson goal, XP velocity & next finish date.",
                        "com.milomath.grade6.widget.MiloGoalWidgetReceiver"
                    ),
                    Triple(
                        "Mini Streak Pill (2×1)",
                        "Ultra-clean compact streak & mood bar with instant daily launch.",
                        "com.milomath.grade6.widget.MiloMiniWidgetReceiver"
                    )
                )
                TactileCard(
                    borderColor = palette.amber,
                    lipColor = palette.amberLip,
                    cornerRadius = 20.dp
                ) {
                    Text(
                        text = "HOME SCREEN WIDGET GALLERY (4 STYLES)",
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.ExtraBold,
                        color = palette.amberText
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = "Pick Your Favorite Non-Squished Milo Widgets",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.ExtraBold,
                        color = palette.textPrimary
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = "Each widget uses crisp native XML layout spacing and square-cropped Milo portraits so nothing stretches or squishes on Pixel & Android launchers.",
                        style = MaterialTheme.typography.bodySmall,
                        color = palette.textSecondary
                    )

                    Spacer(modifier = Modifier.height(12.dp))

                    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        widgetSpecs.forEach { (wTitle, wDesc, receiverClass) ->
                            Surface(
                                modifier = Modifier.fillMaxWidth(),
                                shape = RoundedCornerShape(14.dp),
                                color = palette.subtleSurface,
                                border = BorderStroke(1.dp, palette.cardBorder)
                            ) {
                                Column(modifier = Modifier.padding(11.dp)) {
                                    Text(
                                        text = wTitle,
                                        style = MaterialTheme.typography.titleSmall,
                                        fontWeight = FontWeight.ExtraBold,
                                        color = palette.textPrimary
                                    )
                                    Text(
                                        text = wDesc,
                                        style = MaterialTheme.typography.bodySmall,
                                        color = palette.textSecondary
                                    )
                                    Spacer(modifier = Modifier.height(8.dp))
                                    TactileButton(
                                        text = "Add $wTitle",
                                        containerColor = palette.amber,
                                        lipColor = palette.amberLip,
                                        cornerRadius = 12.dp,
                                        lipHeight = 3.dp,
                                        contentPadding = PaddingValues(vertical = 8.dp),
                                        modifier = Modifier.fillMaxWidth(),
                                        onClick = {
                                            val pinned = requestPinMiloWidget(context, receiverClass)
                                            feedbackBanner = if (pinned) {
                                                "Widget prompt opened for $wTitle! Tap 'Add' on your home screen."
                                            } else {
                                                "Long-press Home Screen → Widgets → MiloMath → $wTitle!"
                                            }
                                        }
                                    )
                                }
                            }
                        }
                    }
                }
            }

            // 5. Appearance / Theme Toggle
            item(key = "theme_card") {
                TactileCard(cornerRadius = 20.dp) {
                    Text(
                        text = "APPEARANCE THEME",
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.ExtraBold,
                        color = palette.cobaltText
                    )
                    Spacer(modifier = Modifier.height(8.dp))
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        PresetOptionChip(
                            label = "System",
                            selected = progress.darkThemePref == null,
                            modifier = Modifier.weight(1f),
                            onClick = {
                                onUpdateSettings(
                                    progress.examEpochDay,
                                    null,
                                    progress.notificationsEnabled,
                                    progress.afterSchoolReminderHour,
                                    progress.eveningReminderHour
                                )
                            }
                        )
                        PresetOptionChip(
                            label = "Light",
                            selected = progress.darkThemePref == false,
                            modifier = Modifier.weight(1f),
                            onClick = {
                                onUpdateSettings(
                                    progress.examEpochDay,
                                    false,
                                    progress.notificationsEnabled,
                                    progress.afterSchoolReminderHour,
                                    progress.eveningReminderHour
                                )
                            }
                        )
                        PresetOptionChip(
                            label = "Dark",
                            selected = progress.darkThemePref == true,
                            modifier = Modifier.weight(1f),
                            onClick = {
                                onUpdateSettings(
                                    progress.examEpochDay,
                                    true,
                                    progress.notificationsEnabled,
                                    progress.afterSchoolReminderHour,
                                    progress.eveningReminderHour
                                )
                            }
                        )
                    }
                }
            }

            // 6. Escalating Savage / Frozen / Trip Notifications & Preview Buttons
            item(key = "notifications_card") {
                TactileCard(cornerRadius = 20.dp) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = "ESCALATING MILO REMINDERS",
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.ExtraBold,
                                color = palette.cobaltText
                            )
                            Text(
                                text = "School days after 4:15 PM bell • Weekends & ECMS holidays +5–8m boost!",
                                style = MaterialTheme.typography.bodySmall,
                                color = palette.textSecondary
                            )
                        }
                        Switch(
                            checked = progress.notificationsEnabled,
                            onCheckedChange = { enabled ->
                                onUpdateSettings(
                                    progress.examEpochDay,
                                    progress.darkThemePref,
                                    enabled,
                                    progress.afterSchoolReminderHour,
                                    progress.eveningReminderHour
                                )
                            },
                            colors = SwitchDefaults.colors(
                                checkedThumbColor = Color.White,
                                checkedTrackColor = palette.emerald
                            )
                        )
                    }

                    Spacer(modifier = Modifier.height(12.dp))

                    HourPickerRow(
                        title = "After-School Nudge",
                        hour24 = progress.afterSchoolReminderHour,
                        enabled = progress.notificationsEnabled,
                        onHourChange = { newHour ->
                            onUpdateSettings(
                                progress.examEpochDay,
                                progress.darkThemePref,
                                progress.notificationsEnabled,
                                newHour,
                                progress.eveningReminderHour
                            )
                        }
                    )

                    Spacer(modifier = Modifier.height(8.dp))

                    HourPickerRow(
                        title = "Evening Streak-Saver",
                        hour24 = progress.eveningReminderHour,
                        enabled = progress.notificationsEnabled,
                        onHourChange = { newHour ->
                            onUpdateSettings(
                                progress.examEpochDay,
                                progress.darkThemePref,
                                progress.notificationsEnabled,
                                progress.afterSchoolReminderHour,
                                newHour
                            )
                        }
                    )

                    Spacer(modifier = Modifier.height(12.dp))

                    Text(
                        text = "Preview Big-Picture Milo Notifications:",
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.Bold,
                        color = palette.textSecondary
                    )
                    Spacer(modifier = Modifier.height(8.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        TactileButton(
                            text = "Savage",
                            containerColor = palette.coral,
                            lipColor = palette.coralLip,
                            cornerRadius = 11.dp,
                            lipHeight = 3.dp,
                            contentPadding = PaddingValues(vertical = 9.dp),
                            modifier = Modifier.weight(1f),
                            onClick = {
                                onSendPreviewGuiltNotification("savage")
                                feedbackBanner = "Sent Savage Milo notification! Check your notification shade."
                            }
                        )
                        TactileButton(
                            text = "Frozen",
                            containerColor = palette.iceCyan,
                            lipColor = palette.iceCyanLip,
                            cornerRadius = 11.dp,
                            lipHeight = 3.dp,
                            contentPadding = PaddingValues(vertical = 9.dp),
                            modifier = Modifier.weight(1f),
                            onClick = {
                                onSendPreviewGuiltNotification("frozen")
                                feedbackBanner = "Sent Frozen-in-Ice Milo notification!"
                            }
                        )
                        TactileButton(
                            text = "Trip",
                            containerColor = palette.purple,
                            lipColor = palette.purpleLip,
                            cornerRadius = 11.dp,
                            lipHeight = 3.dp,
                            contentPadding = PaddingValues(vertical = 9.dp),
                            modifier = Modifier.weight(1f),
                            onClick = {
                                onSendPreviewGuiltNotification("trip")
                                feedbackBanner = "Sent Trip Mode Postcard notification!"
                            }
                        )
                    }
                }
            }

            // 7. East Cobb Middle School Georgia Milestones Target Date
            item(key = "exam_date_card") {
                TactileCard(cornerRadius = 20.dp) {
                    Text(
                        text = "${uiState.selectedSchool.name.uppercase()} • ${uiState.activeCourse.examLabel.uppercase()}",
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.ExtraBold,
                        color = palette.cobaltText
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = formattedExamDateTime,
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.ExtraBold,
                        color = palette.textPrimary
                    )
                    Text(
                        text = "Official Cobb County EOG Window: Apr 15 – May 14, 2027 • 9:15 AM Bell.",
                        style = MaterialTheme.typography.bodySmall,
                        color = palette.textSecondary
                    )

                    Spacer(modifier = Modifier.height(10.dp))

                    LiveMilestonesCountdownCard(
                        targetEpochMillis = progress.examTargetEpochMillis,
                        examHeaderLabel = "${uiState.selectedSchool.shortCode} • ${uiState.activeCourse.examLabel}"
                    )

                    Spacer(modifier = Modifier.height(12.dp))

                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        ecmsPresets.forEach { (millis, label) ->
                            PresetOptionChip(
                                label = label,
                                selected = kotlin.math.abs(progress.examTargetEpochMillis - millis) < 43_200_000L,
                                modifier = Modifier.fillMaxWidth(),
                                onClick = { onUpdateExamTargetMillis(millis) }
                            )
                        }
                    }

                    Spacer(modifier = Modifier.height(10.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        val dayMs = 86_400_000L
                        listOf(-7L to "-7d", -1L to "-1d", 1L to "+1d", 7L to "+7d").forEach { (deltaDays, label) ->
                            TactileButton(
                                text = label,
                                containerColor = palette.subtleSurface,
                                lipColor = palette.cardLip,
                                borderColor = palette.cardBorder,
                                contentColor = palette.textPrimary,
                                cornerRadius = 10.dp,
                                lipHeight = 3.dp,
                                contentPadding = PaddingValues(vertical = 8.dp),
                                modifier = Modifier.weight(1f),
                                onClick = {
                                    val minMs = System.currentTimeMillis() + 14L * dayMs
                                    val nextMs = (progress.examTargetEpochMillis + deltaDays * dayMs).coerceAtLeast(minMs)
                                    onUpdateExamTargetMillis(nextMs)
                                }
                            )
                        }
                    }
                }
            }

            // 8. Retake Starting Placement Test Card
            item(key = "retake_placement_card") {
                TactileCard(
                    borderColor = palette.purple,
                    lipColor = palette.purpleLip,
                    cornerRadius = 20.dp
                ) {
                    Text(
                        text = "STARTING PLACEMENT DIAGNOSTIC",
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.ExtraBold,
                        color = palette.purpleText
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = if (progress.placementScorePercent != null) {
                            "Custom Course Active (Last Placement: ${progress.placementScorePercent}%)"
                        } else {
                            "Customize Your ${uiState.activeCourse.shortTitle} Math Course"
                        },
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.ExtraBold,
                        color = palette.textPrimary
                    )
                    Spacer(modifier = Modifier.height(10.dp))
                    TactileButton(
                        text = "Retake Starting Placement Test",
                        onClick = onRetakePlacementTest,
                        containerColor = palette.purple,
                        lipColor = palette.purpleLip,
                        cornerRadius = 14.dp,
                        modifier = Modifier.fillMaxWidth()
                    )
                }
            }

            item { Spacer(modifier = Modifier.height(16.dp)) }
        }
    }
}

@Composable
private fun PresetOptionChip(
    label: String,
    selected: Boolean,
    modifier: Modifier = Modifier,
    onClick: () -> Unit
) {
    val palette = MiloTheme.colors
    Surface(
        modifier = modifier
            .clip(RoundedCornerShape(12.dp))
            .clickable { onClick() },
        shape = RoundedCornerShape(12.dp),
        color = if (selected) palette.cobalt else palette.subtleSurface,
        border = BorderStroke(1.5.dp, if (selected) palette.cobalt else palette.cardBorder)
    ) {
        Text(
            text = label,
            style = MaterialTheme.typography.labelMedium,
            fontWeight = FontWeight.ExtraBold,
            color = if (selected) Color.White else palette.textPrimary,
            textAlign = TextAlign.Center,
            modifier = Modifier.padding(horizontal = 10.dp, vertical = 10.dp)
        )
    }
}

@Composable
private fun HourPickerRow(
    title: String,
    hour24: Int,
    enabled: Boolean,
    onHourChange: (Int) -> Unit
) {
    val palette = MiloTheme.colors
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(
            text = title,
            style = MaterialTheme.typography.bodyMedium,
            fontWeight = FontWeight.SemiBold,
            color = if (enabled) palette.textPrimary else palette.textMuted
        )

        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            TactileButton(
                text = "−",
                enabled = enabled,
                containerColor = palette.subtleSurface,
                lipColor = palette.cardLip,
                borderColor = palette.cardBorder,
                contentColor = palette.textPrimary,
                cornerRadius = 10.dp,
                lipHeight = 2.dp,
                contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp),
                onClick = { onHourChange((hour24 + 23) % 24) }
            )
            Text(
                text = formatHour12(hour24),
                style = MaterialTheme.typography.titleSmall,
                fontWeight = FontWeight.ExtraBold,
                color = if (enabled) palette.cobaltText else palette.textMuted,
                textAlign = TextAlign.Center,
                modifier = Modifier.width(74.dp)
            )
            TactileButton(
                text = "+",
                enabled = enabled,
                containerColor = palette.subtleSurface,
                lipColor = palette.cardLip,
                borderColor = palette.cardBorder,
                contentColor = palette.textPrimary,
                cornerRadius = 10.dp,
                lipHeight = 2.dp,
                contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp),
                onClick = { onHourChange((hour24 + 1) % 24) }
            )
        }
    }
}

private fun formatHour12(hour24: Int): String {
    val h = ((hour24 % 24) + 24) % 24
    val amPm = if (h < 12) "AM" else "PM"
    val h12 = when {
        h == 0 -> 12
        h > 12 -> h - 12
        else -> h
    }
    return "$h12:00 $amPm"
}

private fun requestPinMiloWidget(
    context: Context,
    receiverClassName: String = "com.milomath.grade6.widget.MiloAppWidgetReceiver"
): Boolean {
    return try {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val appWidgetManager = context.getSystemService(AppWidgetManager::class.java)
            if (appWidgetManager != null && appWidgetManager.isRequestPinAppWidgetSupported) {
                val provider = ComponentName(
                    context.packageName,
                    receiverClassName
                )
                appWidgetManager.requestPinAppWidget(provider, null, null)
            } else {
                false
            }
        } else {
            false
        }
    } catch (_: Throwable) {
        false
    }
}
