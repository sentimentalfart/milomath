package com.milomath.grade6.ui.screens

import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.OpenInNew
import androidx.compose.material.icons.rounded.AcUnit
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material.icons.rounded.Diamond
import androidx.compose.material.icons.rounded.EmojiEvents
import androidx.compose.material.icons.rounded.LocalFireDepartment
import androidx.compose.material.icons.rounded.Luggage
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.School
import androidx.compose.material.icons.rounded.Shield
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.milomath.grade6.model.LessonSpec
import com.milomath.grade6.model.MiloUiState
import com.milomath.grade6.model.UnitSpec
import com.milomath.grade6.ui.components.CalendarAndCountdownSheet
import com.milomath.grade6.ui.components.CourseAndSchoolPickerSheet
import com.milomath.grade6.ui.components.LiveClockTopPill
import com.milomath.grade6.ui.components.PaceBannerCard
import com.milomath.grade6.ui.components.StarRow
import com.milomath.grade6.ui.components.StreakGemAndTripSheet
import com.milomath.grade6.ui.components.VectorStatPill
import com.milomath.grade6.ui.components.openIxlUrl
import com.milomath.grade6.ui.theme.MiloTheme
import com.milomath.grade6.ui.theme.darkenLipColor
import kotlinx.coroutines.launch
import kotlin.math.roundToInt

@Composable
fun HomePathScreen(
    uiState: MiloUiState,
    onStartDailyGoal: () -> Unit,
    onStartPlacementTest: () -> Unit,
    onSkipPlacementTest: () -> Unit,
    onOpenLesson: (LessonSpec) -> Unit,
    onStartUnitTestOut: (UnitSpec) -> Unit,
    onStartUnitMiniTest: (UnitSpec) -> Unit,
    onBuyStreakFreeze: () -> Boolean,
    onSetTripMode: (Boolean, Int) -> Unit,
    onLinkEcmsCalendar: (Boolean) -> Boolean,
    onMarkCalendarSynced: () -> Unit,
    onSelectCourse: (String) -> Unit,
    onSelectSchool: (String, Boolean) -> Unit,
    onSetAutoSchoolBreakTravel: (Boolean) -> Unit,
    modifier: Modifier = Modifier
) {
    val palette = MiloTheme.colors
    val context = LocalContext.current
    val progress = uiState.progress

    val listState = rememberLazyListState(
        initialFirstVisibleItemIndex = 0,
        initialFirstVisibleItemScrollOffset = 0
    )
    val scope = rememberCoroutineScope()

    var showGemShieldSheet by remember { mutableStateOf(false) }
    var showCalendarSheet by remember { mutableStateOf(false) }
    var showCourseSchoolSheet by remember { mutableStateOf(false) }

    if (showGemShieldSheet) {
        StreakGemAndTripSheet(
            progress = progress,
            selectedSchoolName = uiState.selectedSchool.name,
            autoBreakReason = uiState.pace.autoBreakReason,
            onBuyStreakFreeze = onBuyStreakFreeze,
            onSetTripMode = onSetTripMode,
            onSetAutoSchoolBreakTravel = onSetAutoSchoolBreakTravel,
            onDismiss = { showGemShieldSheet = false }
        )
    }

    if (showCalendarSheet) {
        CalendarAndCountdownSheet(
            uiState = uiState,
            onLinkEcmsCalendar = onLinkEcmsCalendar,
            onMarkCalendarSynced = onMarkCalendarSynced,
            onDismiss = { showCalendarSheet = false }
        )
    }

    if (showCourseSchoolSheet) {
        CourseAndSchoolPickerSheet(
            uiState = uiState,
            onSelectCourse = onSelectCourse,
            onSelectSchool = onSelectSchool,
            onDismiss = { showCourseSchoolSheet = false }
        )
    }

    // 2 header items before units: [0 = Hero Card, 1 = Topic Jump Bar]
    val headerCount = 2

    Column(
        modifier = modifier
            .fillMaxSize()
            .background(palette.background)
    ) {
        // Sticky Decluttered Top Bar with 4 Crisp Vector Stat Pills (Zero Emojis!)
        Surface(
            color = palette.cardSurface,
            modifier = Modifier.fillMaxWidth()
        ) {
            Column {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .horizontalScroll(rememberScrollState())
                        .padding(horizontal = 14.dp, vertical = 10.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(horizontalArrangement = Arrangement.spacedBy(7.dp)) {
                        // 1. Streak Pill (shows icy crystal if Frozen, suitcase in Trip Mode)
                        val streakIcon = when {
                            progress.isMiloFrozen -> Icons.Rounded.AcUnit
                            progress.tripModeEnabled -> Icons.Rounded.Luggage
                            else -> Icons.Rounded.LocalFireDepartment
                        }
                        val streakTint = when {
                            progress.isMiloFrozen -> palette.iceCyan
                            progress.tripModeEnabled -> palette.purple
                            else -> Color(0xFFF97316)
                        }
                        VectorStatPill(
                            icon = streakIcon,
                            label = "${progress.currentStreak}",
                            iconTint = streakTint,
                            onClick = { showGemShieldSheet = true }
                        )

                        // 2. Gems Pill
                        VectorStatPill(
                            icon = Icons.Rounded.Diamond,
                            label = "${progress.gems}",
                            iconTint = palette.iceCyan,
                            onClick = { showGemShieldSheet = true }
                        )

                        // 3. Shields Pill (strict max 2)
                        VectorStatPill(
                            icon = Icons.Rounded.Shield,
                            label = "${progress.streakFreezes.coerceIn(0, 2)}/2",
                            iconTint = palette.cobaltText,
                            onClick = { showGemShieldSheet = true }
                        )
                    }

                    Spacer(modifier = Modifier.width(8.dp))

                    Row(
                        horizontalArrangement = Arrangement.spacedBy(7.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        // Course & School Switcher Pill
                        Surface(
                            modifier = Modifier
                                .clip(CircleShape)
                                .clickable { showCourseSchoolSheet = true },
                            shape = CircleShape,
                            color = palette.cobaltSoft,
                            border = BorderStroke(1.5.dp, palette.cobalt)
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 9.dp, vertical = 6.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Icon(
                                    imageVector = Icons.Rounded.School,
                                    contentDescription = "Switch Course or School",
                                    tint = palette.cobaltText,
                                    modifier = Modifier.size(14.dp)
                                )
                                Spacer(modifier = Modifier.width(4.dp))
                                Text(
                                    text = "${uiState.activeCourse.shortTitle} • ${uiState.selectedSchool.shortCode}",
                                    style = MaterialTheme.typography.labelSmall,
                                    fontWeight = FontWeight.ExtraBold,
                                    color = palette.cobaltText
                                )
                            }
                        }

                        // 4. Live Ticking School/Exam Clock Pill (tap for Calendar Sync Sheet!)
                        LiveClockTopPill(
                            targetEpochMillis = progress.examTargetEpochMillis,
                            onClick = { showCalendarSheet = true }
                        )
                    }
                }
                HorizontalDivider(thickness = 1.5.dp, color = palette.cardBorder)
            }
        }

        // Clean Winding Path starting at index 0
        LazyColumn(
            state = listState,
            modifier = Modifier.fillMaxSize(),
            contentPadding = PaddingValues(horizontal = 16.dp, vertical = 14.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            // 0. ONE High-Craft Hero Card (Illustrated Milo + Speech Bubble + Single Bold CTA)
            item(key = "hero_daily_card") {
                PaceBannerCard(
                    pace = uiState.pace,
                    hasCompletedPlacement = progress.hasCompletedPlacement,
                    onStartDailyGoal = onStartDailyGoal,
                    onStartPlacementTest = onStartPlacementTest,
                    onSkipPlacementTest = onSkipPlacementTest
                )
            }

            // 1. Horizontal Topic Quick-Jump Pills (All 11 Units — Ratios & Rates Highlighted!)
            item(key = "topic_jump_bar") {
                TopicQuickJumpBar(
                    units = uiState.units,
                    testedOutUnits = progress.testedOutUnits,
                    completedStars = progress.completedLessonStars,
                    focusUnitIds = progress.focusUnitIds,
                    onJumpToUnitIndex = { unitIdx ->
                        scope.launch {
                            listState.animateScrollToItem((headerCount + unitIdx).coerceAtLeast(0))
                        }
                    }
                )
            }

            // 2..N: All 11 Cobb County Units + Georgia Milestones Capstone
            items(
                items = uiState.units,
                key = { unit -> "unit_${unit.id}" }
            ) { unit ->
                val isTestedOut = unit.id in progress.testedOutUnits
                val completedCount = if (isTestedOut) {
                    unit.lessons.size
                } else {
                    unit.lessons.count { (progress.completedLessonStars[it.id] ?: 0) > 0 }
                }
                val masteryPct = if (unit.lessons.isEmpty()) 0 else {
                    ((completedCount.toFloat() / unit.lessons.size.toFloat()) * 100f).roundToInt()
                }
                val isFullyMastered = isTestedOut || (unit.lessons.isNotEmpty() && completedCount >= unit.lessons.size)
                val isFocusUnit = unit.id in progress.focusUnitIds
                val primaryIxlUrl = unit.lessons.firstOrNull { (progress.completedLessonStars[it.id] ?: 0) == 0 }?.ixlUrl
                    ?: unit.lessons.firstOrNull()?.ixlUrl

                UnitPathSection(
                    unit = unit,
                    masteryPercent = masteryPct,
                    isFullyMastered = isFullyMastered,
                    isTestedOut = isTestedOut,
                    isFocusUnit = isFocusUnit,
                    focusLessonIds = progress.focusLessonIds,
                    completedStars = progress.completedLessonStars,
                    unitAccuracy = progress.unitAccuracy[unit.id],
                    recommendedLessonId = uiState.recommendedLesson?.id,
                    onOpenIxl = {
                        if (!primaryIxlUrl.isNullOrBlank()) {
                            openIxlUrl(context, primaryIxlUrl, unit.title)
                        }
                    },
                    onOpenLesson = onOpenLesson,
                    onStartTestOut = { onStartUnitTestOut(unit) },
                    onStartMiniTest = { onStartUnitMiniTest(unit) }
                )
            }

            item { Spacer(modifier = Modifier.height(16.dp)) }
        }
    }
}

@Composable
private fun TopicQuickJumpBar(
    units: List<UnitSpec>,
    testedOutUnits: Set<Int>,
    completedStars: Map<String, Int>,
    focusUnitIds: Set<Int>,
    onJumpToUnitIndex: (Int) -> Unit
) {
    val palette = MiloTheme.colors
    val shortLabels = mapOf(
        1 to "1. Factors",
        2 to "2. Fractions",
        3 to "3. Ratios",
        4 to "4. Rates & %",
        5 to "5. Expressions",
        6 to "6. Equations",
        7 to "7. Geometry",
        8 to "8. Integers",
        9 to "9. Graphing",
        10 to "10. Statistics",
        11 to "11. Milestones"
    )

    Row(
        modifier = Modifier
            .fillMaxWidth()
            .horizontalScroll(rememberScrollState()),
        horizontalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        units.forEachIndexed { idx, unit ->
            val unitNum = if (unit.id > 100) unit.id % 100 else unit.id
            val label = shortLabels[unit.id] ?: "$unitNum. ${unit.title.substringBefore(" ")}"
            val isMastered = unit.id in testedOutUnits ||
                (unit.lessons.isNotEmpty() && unit.lessons.all { (completedStars[it.id] ?: 0) > 0 })
            val isFocus = unit.id in focusUnitIds
            val isRatiosSpotlight = (unit.id == 3 || unit.id == 4) && !isMastered
            val unitAccent = Color(unit.accentHex)

            val chipBg = when {
                isFocus || isRatiosSpotlight -> palette.amberSoft
                isMastered -> palette.emeraldSoft
                else -> palette.cardSurface
            }
            val chipBorder = when {
                isFocus || isRatiosSpotlight -> palette.amber
                isMastered -> palette.emerald
                else -> unitAccent.copy(alpha = 0.65f)
            }

            Surface(
                modifier = Modifier
                    .clip(CircleShape)
                    .clickable { onJumpToUnitIndex(idx) },
                shape = CircleShape,
                color = chipBg,
                border = BorderStroke(1.5.dp, chipBorder)
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 7.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Box(
                        modifier = Modifier
                            .size(8.dp)
                            .clip(CircleShape)
                            .background(if (isMastered) palette.emerald else unitAccent)
                    )
                    Spacer(modifier = Modifier.width(6.dp))
                    Text(
                        text = if (isFocus) "$label • Focus" else label,
                        style = MaterialTheme.typography.labelMedium,
                        fontWeight = FontWeight.ExtraBold,
                        color = palette.textPrimary
                    )
                }
            }
        }
    }
}

@Composable
private fun UnitPathSection(
    unit: UnitSpec,
    masteryPercent: Int,
    isFullyMastered: Boolean,
    isTestedOut: Boolean,
    isFocusUnit: Boolean,
    focusLessonIds: Set<String>,
    completedStars: Map<String, Int>,
    unitAccuracy: Float?,
    recommendedLessonId: String?,
    onOpenIxl: () -> Unit,
    onOpenLesson: (LessonSpec) -> Unit,
    onStartTestOut: () -> Unit,
    onStartMiniTest: () -> Unit
) {
    val unitColor = Color(unit.accentHex)
    val unitLip = darkenLipColor(unitColor, 0.74f)
    val shape = RoundedCornerShape(20.dp)

    Column(modifier = Modifier.fillMaxWidth()) {
        // Clean Duolingo-style Unit Header Banner + IXL & Test-Out Chips
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .clip(shape)
                .background(unitLip)
                .padding(bottom = 4.dp)
                .clip(shape)
                .background(unitColor)
                .padding(horizontal = 16.dp, vertical = 14.dp)
        ) {
            Column(modifier = Modifier.fillMaxWidth()) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        val displayUnitNum = if (unit.id > 100) unit.id % 100 else unit.id
                        Text(
                            text = "UNIT $displayUnitNum • ${unit.standardCodes} • $masteryPercent%",
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.ExtraBold,
                            color = Color.White.copy(alpha = 0.92f)
                        )
                        if (isFocusUnit && !isFullyMastered) {
                            Surface(
                                shape = CircleShape,
                                color = Color.White
                            ) {
                                Text(
                                    text = "FOCUS",
                                    style = MaterialTheme.typography.labelSmall,
                                    fontSize = 10.sp,
                                    fontWeight = FontWeight.ExtraBold,
                                    color = Color(0xFF92400E),
                                    modifier = Modifier.padding(horizontal = 7.dp, vertical = 2.dp)
                                )
                            }
                        }
                    }

                    // Crisp IXL Link Chip on every Unit Header
                    Surface(
                        modifier = Modifier
                            .clip(CircleShape)
                            .clickable { onOpenIxl() },
                        shape = CircleShape,
                        color = Color.Black.copy(alpha = 0.22f),
                        border = BorderStroke(1.dp, Color.White.copy(alpha = 0.55f))
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 9.dp, vertical = 4.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = "IXL",
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.ExtraBold,
                                color = Color.White
                            )
                            Spacer(modifier = Modifier.width(3.dp))
                            Icon(
                                imageVector = Icons.AutoMirrored.Rounded.OpenInNew,
                                contentDescription = "Open IXL",
                                tint = Color.White,
                                modifier = Modifier.size(12.dp)
                            )
                        }
                    }
                }

                Spacer(modifier = Modifier.height(4.dp))

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = unit.title,
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.ExtraBold,
                            color = Color.White
                        )
                        Text(
                            text = unit.subtitle,
                            style = MaterialTheme.typography.bodySmall,
                            color = Color.White.copy(alpha = 0.88f),
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                    }

                    Spacer(modifier = Modifier.width(10.dp))

                    if (isFullyMastered) {
                        Surface(
                            shape = RoundedCornerShape(12.dp),
                            color = Color.White.copy(alpha = 0.22f),
                            border = BorderStroke(1.5.dp, Color.White.copy(alpha = 0.65f))
                        ) {
                            Text(
                                text = if (isTestedOut) "SKIPPED 3★" else "MASTERED",
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.ExtraBold,
                                color = Color.White,
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 7.dp)
                            )
                        }
                    } else if (unit.testOutQuestions.isNotEmpty()) {
                        Surface(
                            modifier = Modifier
                                .clip(RoundedCornerShape(12.dp))
                                .clickable { onStartTestOut() },
                            shape = RoundedCornerShape(12.dp),
                            color = Color.White.copy(alpha = 0.22f),
                            border = BorderStroke(1.8.dp, Color.White.copy(alpha = 0.8f))
                        ) {
                            Text(
                                text = "Test Out (${unit.testOutQuestions.size} Qs)",
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.ExtraBold,
                                color = Color.White,
                                modifier = Modifier.padding(horizontal = 11.dp, vertical = 7.dp)
                            )
                        }
                    }
                }
            }
        }

        Spacer(modifier = Modifier.height(14.dp))

        val offsets = listOf((-42).dp, 36.dp, (-28).dp, 22.dp, (-34).dp)

        Column(
            modifier = Modifier.fillMaxWidth(),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            unit.lessons.forEachIndexed { idx, lesson ->
                val stars = if (isTestedOut) 3 else (completedStars[lesson.id] ?: 0)
                val isDone = stars > 0
                val isActive = lesson.id == recommendedLessonId
                val isFocusLesson = lesson.id in focusLessonIds && !isDone
                val xOff = offsets[idx % offsets.size]

                WindingLessonNode(
                    indexLabel = "${unit.id}.${lesson.orderIndex}",
                    title = lesson.title,
                    estimatedMinutes = lesson.estimatedMinutes,
                    earnedStars = stars,
                    isDone = isDone,
                    isActive = isActive,
                    isFocusLesson = isFocusLesson,
                    hasPretest = lesson.pretestQuestions.isNotEmpty() && !isDone,
                    unitColor = unitColor,
                    horizontalOffset = xOff,
                    onClick = { onOpenLesson(lesson) }
                )

                PathConnectorLine(
                    fromOffsetDp = xOff.value,
                    toOffsetDp = offsets[(idx + 1) % offsets.size].value,
                    isCompleted = isDone
                )
            }

            if (unit.miniTestQuestions.isNotEmpty()) {
                val trophyOffset = offsets[unit.lessons.size % offsets.size]
                WindingTrophyNode(
                    unitId = unit.id,
                    questionCount = unit.miniTestQuestions.size,
                    accuracyPercent = unitAccuracy?.let { (it * 100f).roundToInt() },
                    horizontalOffset = trophyOffset,
                    onClick = onStartMiniTest
                )
            }
        }
    }
}

@Composable
private fun WindingLessonNode(
    indexLabel: String,
    title: String,
    estimatedMinutes: Int,
    earnedStars: Int,
    isDone: Boolean,
    isActive: Boolean,
    isFocusLesson: Boolean,
    hasPretest: Boolean,
    unitColor: Color,
    horizontalOffset: Dp,
    onClick: () -> Unit
) {
    val palette = MiloTheme.colors
    val haptic = LocalHapticFeedback.current

    val pulseTransition = rememberInfiniteTransition(label = "activeNodePulse")
    val pulseScale by pulseTransition.animateFloat(
        initialValue = 1.0f,
        targetValue = if (isActive) 1.07f else 1.0f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 900),
            repeatMode = RepeatMode.Reverse
        ),
        label = "pulseScale"
    )

    val circleBg = when {
        isDone -> palette.emerald
        isActive -> palette.cobalt
        isFocusLesson -> palette.amberSoft
        else -> palette.cardSurface
    }
    val circleLip = when {
        isDone -> palette.emeraldLip
        isActive -> palette.cobaltLip
        isFocusLesson -> palette.amberLip
        else -> palette.cardLip
    }

    Column(
        modifier = Modifier.offset(x = horizontalOffset),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        if (isActive) {
            Surface(
                shape = CircleShape,
                color = palette.cardSurface,
                border = BorderStroke(2.dp, palette.cobalt),
                modifier = Modifier.padding(bottom = 5.dp)
            ) {
                Text(
                    text = if (hasPretest) "START • PRETEST" else "START • $estimatedMinutes MIN",
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.ExtraBold,
                    color = palette.cobaltText,
                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 3.dp)
                )
            }
        } else if (isFocusLesson) {
            Surface(
                shape = CircleShape,
                color = palette.amberSoft,
                border = BorderStroke(1.5.dp, palette.amber),
                modifier = Modifier.padding(bottom = 4.dp)
            ) {
                Text(
                    text = "FOCUS TOPIC",
                    style = MaterialTheme.typography.labelSmall,
                    fontSize = 10.sp,
                    fontWeight = FontWeight.ExtraBold,
                    color = palette.amberText,
                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 2.dp)
                )
            }
        }

        Box(
            contentAlignment = Alignment.Center,
            modifier = Modifier
                .scale(pulseScale)
                .then(
                    if (isActive) {
                        Modifier
                            .size(76.dp)
                            .clip(CircleShape)
                            .background(palette.cobalt.copy(alpha = 0.18f))
                    } else Modifier
                )
        ) {
            Box(
                modifier = Modifier
                    .size(64.dp)
                    .clip(CircleShape)
                    .background(circleLip)
                    .padding(bottom = 5.dp)
                    .clip(CircleShape)
                    .background(circleBg)
                    .border(
                        width = if (!isDone && !isActive) 2.dp else 0.dp,
                        color = when {
                            isDone || isActive -> Color.Transparent
                            isFocusLesson -> palette.amber
                            else -> unitColor.copy(alpha = 0.65f)
                        },
                        shape = CircleShape
                    )
                    .clickable {
                        haptic.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                        onClick()
                    },
                contentAlignment = Alignment.Center
            ) {
                when {
                    isDone -> Icon(
                        imageVector = Icons.Rounded.Check,
                        contentDescription = "Completed",
                        tint = Color.White,
                        modifier = Modifier.size(28.dp)
                    )
                    isActive -> Icon(
                        imageVector = Icons.Rounded.PlayArrow,
                        contentDescription = "Start Lesson",
                        tint = Color.White,
                        modifier = Modifier.size(30.dp)
                    )
                    else -> Text(
                        text = indexLabel,
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.ExtraBold,
                        color = if (isFocusLesson) palette.amberText else unitColor
                    )
                }
            }
        }

        if (isDone) {
            Spacer(modifier = Modifier.height(3.dp))
            StarRow(earnedStars = earnedStars, starSize = 15.dp)
        } else {
            Spacer(modifier = Modifier.height(4.dp))
        }

        Text(
            text = "$indexLabel $title",
            style = MaterialTheme.typography.labelMedium,
            fontWeight = if (isActive || isFocusLesson) FontWeight.ExtraBold else FontWeight.SemiBold,
            color = if (isActive || isFocusLesson) palette.textPrimary else palette.textSecondary,
            textAlign = TextAlign.Center,
            maxLines = 2,
            overflow = TextOverflow.Ellipsis,
            modifier = Modifier.width(206.dp)
        )
    }
}

@Composable
private fun WindingTrophyNode(
    unitId: Int,
    questionCount: Int,
    accuracyPercent: Int?,
    horizontalOffset: Dp,
    onClick: () -> Unit
) {
    val palette = MiloTheme.colors
    val haptic = LocalHapticFeedback.current

    Column(
        modifier = Modifier.offset(x = horizontalOffset),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Box(
            modifier = Modifier
                .size(64.dp)
                .clip(CircleShape)
                .background(palette.amberLip)
                .padding(bottom = 5.dp)
                .clip(CircleShape)
                .background(palette.amber)
                .clickable {
                    haptic.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                    onClick()
                },
            contentAlignment = Alignment.Center
        ) {
            Icon(
                imageVector = Icons.Rounded.EmojiEvents,
                contentDescription = "Unit $unitId Mini-Test",
                tint = Color.White,
                modifier = Modifier.size(28.dp)
            )
        }

        Spacer(modifier = Modifier.height(4.dp))

        Text(
            text = "Unit $unitId Mini-Test ($questionCount Qs)",
            style = MaterialTheme.typography.labelMedium,
            fontWeight = FontWeight.ExtraBold,
            color = palette.textPrimary,
            textAlign = TextAlign.Center
        )

        if (accuracyPercent != null) {
            Text(
                text = "Best Accuracy: $accuracyPercent%",
                style = MaterialTheme.typography.labelSmall,
                color = palette.emeraldText,
                fontWeight = FontWeight.Bold,
                fontSize = 11.sp
            )
        }
    }
}

@Composable
private fun PathConnectorLine(
    fromOffsetDp: Float,
    toOffsetDp: Float,
    isCompleted: Boolean
) {
    val palette = MiloTheme.colors
    val lineColor = if (isCompleted) palette.emerald else palette.cardBorder

    Canvas(
        modifier = Modifier
            .width(180.dp)
            .height(22.dp)
    ) {
        val midX = size.width / 2f
        val startX = midX + fromOffsetDp.dp.toPx() * 0.55f
        val endX = midX + toOffsetDp.dp.toPx() * 0.55f
        drawLine(
            color = lineColor,
            start = Offset(startX, 2.dp.toPx()),
            end = Offset(endX, size.height - 2.dp.toPx()),
            strokeWidth = 3.5.dp.toPx(),
            cap = StrokeCap.Round,
            pathEffect = if (isCompleted) null else PathEffect.dashPathEffect(floatArrayOf(10f, 8f))
        )
    }
}
