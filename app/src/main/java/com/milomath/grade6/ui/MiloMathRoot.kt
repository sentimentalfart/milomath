package com.milomath.grade6.ui

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.FactCheck
import androidx.compose.material.icons.rounded.AutoFixHigh
import androidx.compose.material.icons.rounded.EmojiEvents
import androidx.compose.material.icons.rounded.Explore
import androidx.compose.material.icons.rounded.Science
import androidx.compose.material.icons.rounded.Tune
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.milomath.grade6.engine.MiloViewModel
import com.milomath.grade6.model.MiloMood
import com.milomath.grade6.ui.components.AccountOnboardingDialog
import com.milomath.grade6.ui.components.MiloMascot
import com.milomath.grade6.ui.screens.HomePathScreen
import com.milomath.grade6.ui.screens.LeaderboardScreen
import com.milomath.grade6.ui.screens.LessonPlayerScreen
import com.milomath.grade6.ui.screens.PlayerSession
import com.milomath.grade6.ui.screens.PracticeHubScreen
import com.milomath.grade6.ui.screens.SettingsScreen
import com.milomath.grade6.ui.screens.TestsHubScreen
import com.milomath.grade6.ui.theme.MiloMathTheme
import com.milomath.grade6.ui.theme.MiloTheme

private enum class BottomTab(val title: String, val icon: ImageVector) {
    PATH("Path", Icons.Rounded.Explore),
    PRACTICE("Practice", Icons.Rounded.AutoFixHigh),
    TESTS("Tests", Icons.AutoMirrored.Rounded.FactCheck),
    LEAGUE("League", Icons.Rounded.EmojiEvents),
    SETTINGS("Settings", Icons.Rounded.Tune)
}

/**
 * Root Jetpack Compose entry point invoked by MainActivity.
 */
@Composable
fun MiloMathRoot(
    viewModel: MiloViewModel,
    startDailyLessonImmediately: Boolean,
    onConsumedStartIntent: () -> Unit
) {
    val uiState by viewModel.uiState.collectAsStateWithLifecycle()

    var selectedTab by rememberSaveable { mutableStateOf(BottomTab.PATH) }
    var activeSession by remember { mutableStateOf<PlayerSession?>(null) }
    var showAccountDialog by rememberSaveable { mutableStateOf(false) }
    var dismissedOnboarding by rememberSaveable { mutableStateOf(false) }
    var pendingAuthClose by rememberSaveable { mutableStateOf(false) }

    LaunchedEffect(uiState.authBusy, uiState.authError, uiState.progress.accountUsername, pendingAuthClose) {
        if (pendingAuthClose && !uiState.authBusy && uiState.authError == null && !uiState.progress.accountUsername.isNullOrBlank()) {
            showAccountDialog = false
            dismissedOnboarding = true
            pendingAuthClose = false
        } else if (pendingAuthClose && !uiState.authBusy && uiState.authError != null) {
            pendingAuthClose = false
        }
    }

    val shouldAutoShowOnboarding = uiState.isLoaded &&
        !uiState.isDemoMode &&
        !uiState.progress.hasCompletedOnboarding &&
        uiState.progress.accountUsername.isNullOrBlank() &&
        !dismissedOnboarding

    if (showAccountDialog || shouldAutoShowOnboarding) {
        AccountOnboardingDialog(
            courses = uiState.allCourses,
            schools = uiState.allSchools,
            initialCourseId = uiState.progress.activeCourseId,
            initialSchoolId = uiState.progress.selectedSchoolId,
            authBusy = uiState.authBusy,
            authError = uiState.authError,
            onLogin = { username, password ->
                pendingAuthClose = true
                viewModel.loginAccount(username, password)
            },
            onRegister = { username, password, displayName, gradeLevel, schoolId, courseId, dailyGoalMinutes ->
                pendingAuthClose = true
                viewModel.registerAccount(
                    username = username,
                    password = password,
                    displayName = displayName,
                    gradeLevel = gradeLevel,
                    schoolId = schoolId,
                    courseId = courseId,
                    dailyGoalMinutes = dailyGoalMinutes
                )
            },
            onContinueOfflineProfile = { displayName, gradeLevel, schoolId, courseId, dailyGoalMinutes ->
                viewModel.completeOfflineProfile(
                    displayName = displayName,
                    gradeLevel = gradeLevel,
                    schoolId = schoolId,
                    courseId = courseId,
                    dailyGoalMinutes = dailyGoalMinutes
                )
                showAccountDialog = false
                dismissedOnboarding = true
            },
            onEnterDemoMode = {
                viewModel.setDemoMode(true)
                showAccountDialog = false
                dismissedOnboarding = true
            },
            onDismiss = {
                viewModel.clearAuthError()
                pendingAuthClose = false
                showAccountDialog = false
                dismissedOnboarding = true
            }
        )
    }

    // Deep-link launch from 1x2 Milo Home Widget or Smart Daily Notification!
    LaunchedEffect(uiState.isLoaded, startDailyLessonImmediately) {
        if (uiState.isLoaded && startDailyLessonImmediately) {
            val dailyLessons = viewModel.buildDailySessionLessons()
            if (dailyLessons.isNotEmpty()) {
                activeSession = PlayerSession.LessonQueue(
                    lessons = dailyLessons,
                    isDailySession = true
                )
            }
            onConsumedStartIntent()
        }
    }

    BackHandler(enabled = activeSession != null) {
        activeSession = null
    }

    MiloMathTheme(darkThemePref = uiState.progress.darkThemePref) {
        val palette = MiloTheme.colors

        if (!uiState.isLoaded && uiState.units.isEmpty()) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(palette.background),
                contentAlignment = Alignment.Center
            ) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    MiloMascot(mood = MiloMood.HYPED, size = 96.dp)
                    Spacer(modifier = Modifier.height(12.dp))
                    Text(
                        text = "Loading MiloMath...",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.ExtraBold,
                        color = palette.textPrimary
                    )
                }
            }
            return@MiloMathTheme
        }

        Scaffold(
            modifier = Modifier
                .fillMaxSize()
                .background(palette.background),
            containerColor = palette.background,
            contentWindowInsets = WindowInsets(0, 0, 0, 0),
            bottomBar = {
                if (activeSession == null) {
                    MiloBottomNavBar(
                        selectedTab = selectedTab,
                        isWeeklyQuizDue = uiState.isWeeklyQuizDue,
                        onSelectTab = { selectedTab = it }
                    )
                }
            }
        ) { innerPadding ->
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .background(if (uiState.isDemoMode) palette.amber else palette.cardSurface)
                    .statusBarsPadding()
                    .background(palette.background)
                    .padding(innerPadding)
            ) {
                // Global Amber Demo Mode Top Banner across ALL tabs & sessions when Demo Mode is ON!
                if (uiState.isDemoMode) {
                    DemoModeActiveTopBanner(
                        onExitDemo = {
                            activeSession = null
                            viewModel.setDemoMode(false)
                        }
                    )
                }

                Box(
                    modifier = Modifier
                        .weight(1f)
                        .fillMaxWidth()
                ) {
                    val currentSession = activeSession
                    if (currentSession != null) {
                        LessonPlayerScreen(
                            session = currentSession,
                            uiState = uiState,
                            viewModel = viewModel,
                            onSwitchSession = { nextSession -> activeSession = nextSession },
                            onExit = { activeSession = null }
                        )
                    } else {
                        when (selectedTab) {
                            BottomTab.PATH -> HomePathScreen(
                                uiState = uiState,
                                onStartDailyGoal = {
                                    val daily = viewModel.buildDailySessionLessons()
                                    if (daily.isNotEmpty()) {
                                        activeSession = PlayerSession.LessonQueue(
                                            lessons = daily,
                                            isDailySession = true
                                        )
                                    }
                                },
                                onStartPlacementTest = {
                                    val qs = viewModel.buildPlacementQuestions()
                                    if (qs.isNotEmpty()) {
                                        activeSession = PlayerSession.PlacementTest(qs)
                                    }
                                },
                                onSkipPlacementTest = {
                                    viewModel.skipPlacementTest()
                                },
                                onOpenLesson = { lesson ->
                                    activeSession = PlayerSession.LessonQueue(
                                        lessons = listOf(lesson),
                                        isDailySession = false
                                    )
                                },
                                onStartUnitTestOut = { unit ->
                                    activeSession = PlayerSession.UnitTestOut(unit)
                                },
                                onStartUnitMiniTest = { unit ->
                                    activeSession = PlayerSession.UnitMiniTest(unit)
                                },
                                onBuyStreakFreeze = {
                                    viewModel.buyStreakFreeze()
                                },
                                onSetTripMode = { enabled, days ->
                                    viewModel.setTripMode(enabled, days)
                                },
                                onLinkEcmsCalendar = { hasPerm ->
                                    viewModel.linkEcmsCalendar(hasPerm)
                                },
                                onMarkCalendarSynced = {
                                    viewModel.markCalendarSynced()
                                },
                                onSelectCourse = { courseId ->
                                    viewModel.selectCourse(courseId)
                                },
                                onSelectSchool = { schoolId, applyRecommended ->
                                    viewModel.selectSchool(schoolId, applyRecommended)
                                },
                                onSetAutoSchoolBreakTravel = { enabled ->
                                    viewModel.setAutoSchoolBreakTravel(enabled)
                                }
                            )

                            BottomTab.PRACTICE -> {
                                val weakLessons = remember(
                                    uiState.progress.lessonAttemptAccuracy,
                                    uiState.progress.focusLessonIds,
                                    uiState.progress.completedLessonStars,
                                    uiState.units
                                ) {
                                    viewModel.getWeakLessons()
                                }
                                PracticeHubScreen(
                                    uiState = uiState,
                                    weakLessons = weakLessons,
                                    onStartWeakSpotPractice = {
                                        val qs = viewModel.buildWeakSpotQuestions(count = 10)
                                        if (qs.isNotEmpty()) {
                                            activeSession = PlayerSession.WeakSpotPractice(qs)
                                        }
                                    },
                                    onOpenLesson = { lesson ->
                                        activeSession = PlayerSession.LessonQueue(
                                            lessons = listOf(lesson),
                                            isDailySession = false
                                        )
                                    },
                                    onStartUnlimitedMode = { filter ->
                                        activeSession = PlayerSession.UnlimitedMode(unitFilter = filter)
                                    },
                                    onDeleteSavedDrawing = { id ->
                                        viewModel.deleteSavedDrawing(id)
                                    }
                                )
                            }

                            BottomTab.TESTS -> TestsHubScreen(
                                uiState = uiState,
                                onStartPlacementTest = {
                                    val qs = viewModel.buildPlacementQuestions()
                                    if (qs.isNotEmpty()) {
                                        activeSession = PlayerSession.PlacementTest(qs)
                                    }
                                },
                                onStartWeeklyQuiz = {
                                    val qs = viewModel.buildWeeklyCumulativeQuestions()
                                    if (qs.isNotEmpty()) {
                                        activeSession = PlayerSession.WeeklyCumulative(qs)
                                    }
                                },
                                onStartMilestonesExam = {
                                    val examQs = viewModel.buildMilestonesExamQuestions()
                                    if (examQs.isNotEmpty()) {
                                        activeSession = PlayerSession.MilestonesExam(examQs)
                                    }
                                },
                                onStartFixUpRemediation = {
                                    val remLessons = viewModel.buildRemediationLessons(
                                        missedLessonIds = uiState.progress.focusLessonIds,
                                        missedUnitIds = uiState.progress.focusUnitIds
                                    )
                                    if (remLessons.isNotEmpty()) {
                                        activeSession = PlayerSession.LessonQueue(
                                            lessons = remLessons,
                                            isDailySession = false,
                                            isMilestonesRemediation = true
                                        )
                                    } else {
                                        val targeted = viewModel.buildTargetedMilestonesQuestions()
                                        if (targeted.isNotEmpty()) {
                                            activeSession = PlayerSession.MilestonesExam(
                                                questions = targeted,
                                                isTargetedRetest = true
                                            )
                                        }
                                    }
                                },
                                onStartUnitMiniTest = { unit ->
                                    activeSession = PlayerSession.UnitMiniTest(unit)
                                }
                            )

                            BottomTab.LEAGUE -> LeaderboardScreen(
                                uiState = uiState
                            )

                            BottomTab.SETTINGS -> SettingsScreen(
                                uiState = uiState,
                                onSetDemoMode = { enabled ->
                                    viewModel.setDemoMode(enabled)
                                },
                                onLinkEcmsCalendar = { hasPerm ->
                                    viewModel.linkEcmsCalendar(hasPerm)
                                },
                                onUpdateExamTargetMillis = { targetMillis ->
                                    viewModel.updateExamTargetMillis(targetMillis)
                                },
                                onUpdateSettings = { examDay, darkPref, notifEnabled, afterSchoolHr, eveningHr ->
                                    viewModel.updateSettings(
                                        examEpochDay = examDay,
                                        darkThemePref = darkPref,
                                        notificationsEnabled = notifEnabled,
                                        afterSchoolHour = afterSchoolHr,
                                        eveningHour = eveningHr
                                    )
                                },
                                onMarkCalendarSynced = {
                                    viewModel.markCalendarSynced()
                                },
                                onRetakePlacementTest = {
                                    val qs = viewModel.buildPlacementQuestions()
                                    if (qs.isNotEmpty()) {
                                        activeSession = PlayerSession.PlacementTest(qs)
                                    }
                                },
                                onSendPreviewGuiltNotification = { style ->
                                    viewModel.sendPreviewGuiltNotification(style)
                                },
                                onSelectCourse = { courseId ->
                                    viewModel.selectCourse(courseId)
                                },
                                onSelectSchool = { schoolId, applyRecommended ->
                                    viewModel.selectSchool(schoolId, applyRecommended)
                                },
                                onSetAutoSchoolBreakTravel = { enabled ->
                                    viewModel.setAutoSchoolBreakTravel(enabled)
                                },
                                onOpenAccountDialog = {
                                    viewModel.clearAuthError()
                                    showAccountDialog = true
                                },
                                onSignOutAccount = {
                                    viewModel.signOutAccount()
                                }
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun DemoModeActiveTopBanner(
    onExitDemo: () -> Unit
) {
    val palette = MiloTheme.colors
    Surface(
        color = palette.amber,
        modifier = Modifier.fillMaxWidth()
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 14.dp, vertical = 8.dp),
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
                    tint = Color(0xFF0F172A),
                    modifier = Modifier.size(17.dp)
                )
                Spacer(modifier = Modifier.width(6.dp))
                Text(
                    text = "DEMO MODE ON • Nothing Saved (Your Real Progress is Safe)",
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.ExtraBold,
                    color = Color(0xFF0F172A)
                )
            }

            Spacer(modifier = Modifier.width(8.dp))

            Surface(
                modifier = Modifier
                    .clip(CircleShape)
                    .clickable { onExitDemo() },
                shape = CircleShape,
                color = Color(0xFF0F172A),
                border = BorderStroke(1.dp, Color.White.copy(alpha = 0.4f))
            ) {
                Text(
                    text = "Exit Demo",
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.ExtraBold,
                    color = Color.White,
                    modifier = Modifier.padding(horizontal = 11.dp, vertical = 5.dp)
                )
            }
        }
    }
}

/**
 * High-Contrast 5-Tab Vector Bottom Navigation Bar (ZERO emojis!).
 */
@Composable
private fun MiloBottomNavBar(
    selectedTab: BottomTab,
    isWeeklyQuizDue: Boolean,
    onSelectTab: (BottomTab) -> Unit
) {
    val palette = MiloTheme.colors
    val haptic = LocalHapticFeedback.current

    Surface(
        color = palette.cardSurface,
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(modifier = Modifier.navigationBarsPadding()) {
            HorizontalDivider(thickness = 1.5.dp, color = palette.cardBorder)
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 6.dp, vertical = 8.dp),
                horizontalArrangement = Arrangement.spacedBy(4.dp)
            ) {
                BottomTab.entries.forEach { tab ->
                    val isSelected = tab == selectedTab
                    Box(
                        modifier = Modifier
                            .weight(1f)
                            .clip(RoundedCornerShape(14.dp))
                            .background(if (isSelected) palette.navSelectedBg else palette.cardSurface)
                            .clickable {
                                haptic.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                                onSelectTab(tab)
                            }
                            .padding(vertical = 7.dp, horizontal = 2.dp),
                        contentAlignment = Alignment.Center
                    ) {
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            Box {
                                Icon(
                                    imageVector = tab.icon,
                                    contentDescription = tab.title,
                                    tint = if (isSelected) palette.navSelectedText else palette.navUnselected,
                                    modifier = Modifier.size(22.dp)
                                )
                                if (tab == BottomTab.TESTS && isWeeklyQuizDue && !isSelected) {
                                    Box(
                                        modifier = Modifier
                                            .align(Alignment.TopEnd)
                                            .size(7.dp)
                                            .clip(CircleShape)
                                            .background(palette.amber)
                                    )
                                }
                            }
                            Spacer(modifier = Modifier.height(3.dp))
                            Text(
                                text = tab.title,
                                style = MaterialTheme.typography.labelSmall,
                                fontSize = 11.sp,
                                fontWeight = if (isSelected) FontWeight.ExtraBold else FontWeight.SemiBold,
                                color = if (isSelected) palette.navSelectedText else palette.navUnselected
                            )
                        }
                    }
                }
            }
        }
    }
}
