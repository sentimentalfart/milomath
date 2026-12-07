package com.milomath.grade6.ui.components

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Bolt
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.Schedule
import androidx.compose.material.icons.rounded.School
import androidx.compose.material.icons.rounded.Star
import androidx.compose.material.icons.rounded.StarOutline
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import kotlinx.coroutines.delay
import java.time.Instant
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.util.Locale
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.milomath.grade6.model.PaceState
import com.milomath.grade6.model.PaceSummary
import com.milomath.grade6.ui.theme.MiloTheme
import com.milomath.grade6.ui.theme.darkenLipColor

enum class ChoiceVisualState {
    IDLE,
    SELECTED,
    CORRECT,
    WRONG
}

/**
 * Duolingo-style 3D-pressable button with a 4.dp bottom shadow lip that
 * physically depresses when touched + crisp haptic feedback.
 */
@Composable
fun TactileButton(
    text: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    containerColor: Color = MiloTheme.colors.cobalt,
    lipColor: Color = darkenLipColor(containerColor, 0.75f),
    contentColor: Color = Color.White,
    borderColor: Color? = null,
    lipHeight: Dp = 4.dp,
    cornerRadius: Dp = 16.dp,
    contentPadding: PaddingValues = PaddingValues(horizontal = 20.dp, vertical = 13.dp),
    leadingIcon: (@Composable () -> Unit)? = null
) {
    val palette = MiloTheme.colors
    val haptic = LocalHapticFeedback.current
    val interactionSource = remember { MutableInteractionSource() }
    val isPressed by interactionSource.collectIsPressedAsState()

    val effectiveLip = if (!enabled) 2.dp else if (isPressed) 1.dp else lipHeight
    val animatedTopShift by animateDpAsState(
        targetValue = if (!enabled) (lipHeight - 2.dp) else if (isPressed) (lipHeight - 1.dp) else 0.dp,
        animationSpec = spring(stiffness = Spring.StiffnessHigh),
        label = "tactileShift"
    )
    val animatedLip by animateDpAsState(
        targetValue = effectiveLip,
        animationSpec = spring(stiffness = Spring.StiffnessHigh),
        label = "tactileLip"
    )

    val actualBg = if (enabled) containerColor else palette.subtleSurface
    val actualLip = if (enabled) lipColor else palette.cardBorder
    val actualContent = if (enabled) contentColor else palette.textMuted
    val shape = RoundedCornerShape(cornerRadius)

    Box(
        modifier = modifier
            .padding(top = animatedTopShift)
            .clip(shape)
            .background(actualLip)
            .padding(bottom = animatedLip)
            .clip(shape)
            .background(actualBg)
            .then(
                if (borderColor != null) Modifier.border(2.dp, borderColor, shape)
                else Modifier
            )
            .clickable(
                interactionSource = interactionSource,
                indication = null,
                enabled = enabled
            ) {
                haptic.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                onClick()
            }
            .padding(contentPadding),
        contentAlignment = Alignment.Center
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.Center
        ) {
            if (leadingIcon != null) {
                leadingIcon()
                Spacer(modifier = Modifier.width(8.dp))
            }
            Text(
                text = text,
                style = MaterialTheme.typography.labelLarge,
                color = actualContent,
                fontWeight = FontWeight.ExtraBold,
                textAlign = TextAlign.Center
            )
        }
    }
}

/**
 * Tactile 3D container card matching the Brilliant x Duolingo aesthetic.
 */
@Composable
fun TactileCard(
    modifier: Modifier = Modifier,
    containerColor: Color = MiloTheme.colors.cardSurface,
    borderColor: Color = MiloTheme.colors.cardBorder,
    lipColor: Color = MiloTheme.colors.cardLip,
    cornerRadius: Dp = 20.dp,
    lipHeight: Dp = 3.dp,
    onClick: (() -> Unit)? = null,
    contentPadding: PaddingValues = PaddingValues(16.dp),
    content: @Composable ColumnScope.() -> Unit
) {
    val haptic = LocalHapticFeedback.current
    val interactionSource = remember { MutableInteractionSource() }
    val isPressed by interactionSource.collectIsPressedAsState()
    val shape: Shape = RoundedCornerShape(cornerRadius)

    val shift by animateDpAsState(
        targetValue = if (onClick != null && isPressed) (lipHeight - 1.dp).coerceAtLeast(0.dp) else 0.dp,
        animationSpec = spring(stiffness = Spring.StiffnessHigh),
        label = "cardShift"
    )
    val activeLip by animateDpAsState(
        targetValue = if (onClick != null && isPressed) 1.dp else lipHeight,
        animationSpec = spring(stiffness = Spring.StiffnessHigh),
        label = "cardLip"
    )

    Box(
        modifier = modifier
            .padding(top = shift)
            .clip(shape)
            .background(lipColor)
            .padding(bottom = activeLip)
            .clip(shape)
            .background(containerColor)
            .border(1.5.dp, borderColor, shape)
            .then(
                if (onClick != null) {
                    Modifier.clickable(
                        interactionSource = interactionSource,
                        indication = null
                    ) {
                        haptic.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                        onClick()
                    }
                } else Modifier
            )
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(contentPadding),
            content = content
        )
    }
}

/**
 * Tactile 3D Multiple-Choice option button with letter badge (A, B, C, D).
 */
@Composable
fun ChoiceCardButton(
    badgeLabel: String,
    text: String,
    state: ChoiceVisualState,
    onClick: () -> Unit,
    enabled: Boolean = true,
    modifier: Modifier = Modifier
) {
    val palette = MiloTheme.colors
    val haptic = LocalHapticFeedback.current
    val interactionSource = remember { MutableInteractionSource() }
    val isPressed by interactionSource.collectIsPressedAsState()

    val bgColor by animateColorAsState(
        targetValue = when (state) {
            ChoiceVisualState.IDLE -> palette.cardSurface
            ChoiceVisualState.SELECTED -> palette.cobaltSoft
            ChoiceVisualState.CORRECT -> palette.emeraldSoft
            ChoiceVisualState.WRONG -> palette.coralSoft
        },
        label = "choiceBg"
    )
    val strokeColor by animateColorAsState(
        targetValue = when (state) {
            ChoiceVisualState.IDLE -> palette.cardBorder
            ChoiceVisualState.SELECTED -> palette.cobalt
            ChoiceVisualState.CORRECT -> palette.emerald
            ChoiceVisualState.WRONG -> palette.coral
        },
        label = "choiceStroke"
    )
    val lipColor by animateColorAsState(
        targetValue = when (state) {
            ChoiceVisualState.IDLE -> palette.cardLip
            ChoiceVisualState.SELECTED -> palette.cobaltLip
            ChoiceVisualState.CORRECT -> palette.emeraldLip
            ChoiceVisualState.WRONG -> palette.coralLip
        },
        label = "choiceLip"
    )

    val shift by animateDpAsState(
        targetValue = if (enabled && isPressed) 3.dp else 0.dp,
        animationSpec = spring(stiffness = Spring.StiffnessHigh),
        label = "choiceShift"
    )
    val lip by animateDpAsState(
        targetValue = if (enabled && isPressed) 1.dp else 4.dp,
        animationSpec = spring(stiffness = Spring.StiffnessHigh),
        label = "choiceLipDp"
    )

    val shape = RoundedCornerShape(16.dp)

    Box(
        modifier = modifier
            .fillMaxWidth()
            .padding(top = shift)
            .clip(shape)
            .background(lipColor)
            .padding(bottom = lip)
            .clip(shape)
            .background(bgColor)
            .border(2.dp, strokeColor, shape)
            .clickable(
                interactionSource = interactionSource,
                indication = null,
                enabled = enabled
            ) {
                haptic.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                onClick()
            }
            .padding(horizontal = 14.dp, vertical = 13.dp)
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier.fillMaxWidth()
        ) {
            Box(
                modifier = Modifier
                    .size(32.dp)
                    .clip(RoundedCornerShape(10.dp))
                    .background(
                        when (state) {
                            ChoiceVisualState.IDLE -> palette.subtleSurface
                            ChoiceVisualState.SELECTED -> palette.cobalt
                            ChoiceVisualState.CORRECT -> palette.emerald
                            ChoiceVisualState.WRONG -> palette.coral
                        }
                    )
                    .border(
                        width = 1.5.dp,
                        color = strokeColor,
                        shape = RoundedCornerShape(10.dp)
                    ),
                contentAlignment = Alignment.Center
            ) {
                when (state) {
                    ChoiceVisualState.CORRECT -> Icon(
                        imageVector = Icons.Rounded.Check,
                        contentDescription = null,
                        tint = Color.White,
                        modifier = Modifier.size(18.dp)
                    )
                    ChoiceVisualState.WRONG -> Icon(
                        imageVector = Icons.Rounded.Close,
                        contentDescription = null,
                        tint = Color.White,
                        modifier = Modifier.size(18.dp)
                    )
                    else -> Text(
                        text = badgeLabel,
                        style = MaterialTheme.typography.labelMedium,
                        fontWeight = FontWeight.ExtraBold,
                        color = if (state == ChoiceVisualState.SELECTED) Color.White else palette.textSecondary
                    )
                }
            }

            Spacer(modifier = Modifier.width(12.dp))

            Text(
                text = text,
                style = MaterialTheme.typography.bodyLarge,
                fontWeight = if (state == ChoiceVisualState.IDLE) FontWeight.SemiBold else FontWeight.Bold,
                color = palette.textPrimary,
                modifier = Modifier.weight(1f)
            )
        }
    }
}

/**
 * Animated progress bar with a Duolingo-style glossy top shine stripe.
 */
@Composable
fun SegmentedProgressBar(
    progress: Float,
    modifier: Modifier = Modifier,
    fillColor: Color = MiloTheme.colors.emerald,
    trackColor: Color = MiloTheme.colors.subtleSurface,
    height: Dp = 14.dp
) {
    val clamped = progress.coerceIn(0f, 1f)
    val animatedProgress by animateFloatAsState(
        targetValue = clamped,
        animationSpec = spring(stiffness = Spring.StiffnessMediumLow),
        label = "barProgress"
    )

    Box(
        modifier = modifier
            .fillMaxWidth()
            .height(height)
            .clip(CircleShape)
            .background(trackColor)
            .border(1.dp, MiloTheme.colors.cardBorder, CircleShape)
    ) {
        if (animatedProgress > 0.01f) {
            Box(
                modifier = Modifier
                    .fillMaxWidth(animatedProgress.coerceAtLeast(0.05f))
                    .fillMaxHeight()
                    .clip(CircleShape)
                    .background(fillColor)
            ) {
                // Glossy top shine strip
                Box(
                    modifier = Modifier
                        .padding(horizontal = 6.dp, vertical = 3.dp)
                        .fillMaxWidth()
                        .height(3.dp)
                        .clip(CircleShape)
                        .background(Color.White.copy(alpha = 0.35f))
                )
            }
        }
    }
}

/**
 * Combo streak badge shown during lessons & quizzes.
 */
@Composable
fun ComboPill(
    comboCount: Int,
    modifier: Modifier = Modifier
) {
    val palette = MiloTheme.colors
    if (comboCount <= 0) return

    val bg = if (comboCount >= 4) palette.amberSoft else palette.cobaltSoft
    val accent = if (comboCount >= 4) palette.amber else palette.cobalt

    Surface(
        modifier = modifier,
        shape = CircleShape,
        color = bg,
        border = BorderStroke(1.5.dp, accent)
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Icon(
                imageVector = Icons.Rounded.Bolt,
                contentDescription = null,
                tint = accent,
                modifier = Modifier.size(16.dp)
            )
            Spacer(modifier = Modifier.width(3.dp))
            Text(
                text = "${comboCount}x",
                style = MaterialTheme.typography.labelMedium,
                fontWeight = FontWeight.ExtraBold,
                color = accent
            )
        }
    }
}

/**
 * 1 to 3 earned stars row for lessons and completion screens.
 */
@Composable
fun StarRow(
    earnedStars: Int,
    maxStars: Int = 3,
    starSize: Dp = 20.dp,
    modifier: Modifier = Modifier
) {
    val palette = MiloTheme.colors
    Row(
        modifier = modifier,
        horizontalArrangement = Arrangement.spacedBy(2.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        for (idx in 1..maxStars) {
            val isEarned = idx <= earnedStars
            Icon(
                imageVector = if (isEarned) Icons.Rounded.Star else Icons.Rounded.StarOutline,
                contentDescription = null,
                tint = if (isEarned) palette.amber else palette.textMuted.copy(alpha = 0.45f),
                modifier = Modifier.size(starSize)
            )
        }
    }
}

/**
 * Multi-segment pill bar matching .stitch/lesson_interactive.html (.seg-bar).
 */
@Composable
fun LessonSegmentedBar(
    totalSegments: Int,
    completedSegments: Int,
    activeSegmentIndex: Int,
    modifier: Modifier = Modifier
) {
    val palette = MiloTheme.colors
    val safeTotal = totalSegments.coerceIn(1, 24)
    Row(
        modifier = modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.spacedBy(5.dp)
    ) {
        for (i in 0 until safeTotal) {
            val segColor = when {
                i < completedSegments -> palette.emerald
                i == activeSegmentIndex -> palette.cobalt
                else -> palette.subtleSurface
            }
            Box(
                modifier = Modifier
                    .weight(1f)
                    .height(8.dp)
                    .clip(CircleShape)
                    .background(segColor)
                    .border(
                        width = if (i >= completedSegments && i != activeSegmentIndex) 1.dp else 0.dp,
                        color = if (i >= completedSegments && i != activeSegmentIndex) palette.cardBorder else Color.Transparent,
                        shape = CircleShape
                    )
            )
        }
    }
}

/**
 * ONE Clean High-Craft Hero Card on HomePathScreen featuring real illustrated Milo artwork,
 * Duolingo-style speech bubble, weekend boost indicator, and a single bold primary CTA.
 */
@Composable
fun PaceBannerCard(
    pace: PaceSummary,
    hasCompletedPlacement: Boolean = true,
    onStartDailyGoal: () -> Unit,
    onStartPlacementTest: (() -> Unit)? = null,
    onSkipPlacementTest: (() -> Unit)? = null,
    modifier: Modifier = Modifier
) {
    val palette = MiloTheme.colors
    val goalReached = pace.todayCompletedMinutes >= pace.todayGoalMinutes
    val remainingMins = (pace.todayGoalMinutes - pace.todayCompletedMinutes).coerceAtLeast(0)

    val (badgeLabel, borderCol, lipCol, cardBg, btnCol, btnLip) = when {
        pace.isMiloFrozen && !goalReached -> PaceBannerTokens(
            label = "FROZEN IN ICE • THAW MILO OUT",
            border = palette.iceCyan,
            lip = palette.iceCyanLip,
            bg = palette.iceCyanSoft,
            btn = palette.iceCyan,
            btnLip = palette.iceCyanLip
        )
        pace.isTripMode && !goalReached -> PaceBannerTokens(
            label = "TRIP MODE ACTIVE • STREAK GUARDED",
            border = palette.purple,
            lip = palette.purpleLip,
            bg = palette.purpleSoft,
            btn = palette.purple,
            btnLip = palette.purpleLip
        )
        goalReached -> PaceBannerTokens(
            label = if (pace.daysDelta > 0) "GOAL COMPLETE • +${pace.daysDelta}D AHEAD" else "DAILY GOAL COMPLETE",
            border = palette.emerald,
            lip = palette.emeraldLip,
            bg = palette.emeraldSoft,
            btn = palette.emerald,
            btnLip = palette.emeraldLip
        )
        pace.state == PaceState.AHEAD -> PaceBannerTokens(
            label = if (pace.daysDelta > 0) "AHEAD OF PACE • +${pace.daysDelta} DAYS" else "AHEAD OF PACE",
            border = palette.emerald,
            lip = palette.emeraldLip,
            bg = palette.emeraldSoft,
            btn = palette.emerald,
            btnLip = palette.emeraldLip
        )
        pace.state == PaceState.CATCH_UP -> PaceBannerTokens(
            label = if (pace.isWeekendBoost) {
                "WEEKEND BOOST • ${pace.todayGoalMinutes}M CATCH-UP"
            } else {
                "CATCH-UP PACE • ${pace.todayGoalMinutes}M TODAY"
            },
            border = palette.amber,
            lip = palette.amberLip,
            bg = palette.amberSoft,
            btn = palette.amber,
            btnLip = palette.amberLip
        )
        else -> PaceBannerTokens(
            label = if (pace.isWeekendBoost) {
                "WEEKEND SESSION • ${pace.todayGoalMinutes}M GOAL"
            } else {
                "ON TRACK FOR MAY 4 • ${pace.todayGoalMinutes}M"
            },
            border = palette.cobalt,
            lip = palette.cobaltLip,
            bg = palette.cobaltSoft,
            btn = palette.cobalt,
            btnLip = palette.cobaltLip
        )
    }

    val speechLine = pace.guiltHeadline.ifBlank { pace.headline }
    val velocityStr = String.format(Locale.US, "%.1f", pace.lessonsPerDayVelocity)
    val pacePredictionText = when {
        pace.remainingLessons == 0 -> "Course complete • Final review ready"
        pace.isAutoSchoolBreakTravel && !pace.autoBreakReason.isNullOrBlank() ->
            "Auto Travel Guard: ${pace.autoBreakReason} • Est. finish ${pace.predictedDaysToFinish}d"
        pace.lessonsPerDayVelocity >= 1.25f ->
            "Speed: $velocityStr/day • Est. finish in ${pace.predictedDaysToFinish}d"
        else -> pace.detail
    }

    TactileCard(
        modifier = modifier.fillMaxWidth(),
        containerColor = cardBg,
        borderColor = borderCol,
        lipColor = lipCol,
        cornerRadius = 22.dp,
        lipHeight = 4.dp,
        contentPadding = PaddingValues(16.dp)
    ) {
        MiloMascot(
            mood = pace.miloMood,
            size = 78.dp,
            speechTitle = badgeLabel,
            speechBubble = speechLine
        )

        Spacer(modifier = Modifier.height(12.dp))

        Column(modifier = Modifier.fillMaxWidth()) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "${pace.todayCompletedMinutes} / ${pace.todayGoalMinutes} min today",
                    style = MaterialTheme.typography.labelMedium,
                    fontWeight = FontWeight.ExtraBold,
                    color = palette.textPrimary
                )
                Text(
                    text = pace.headline,
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.Bold,
                    color = borderCol
                )
            }
            Spacer(modifier = Modifier.height(2.dp))
            Text(
                text = pacePredictionText,
                style = MaterialTheme.typography.bodySmall,
                color = palette.textSecondary
            )
        }

        Spacer(modifier = Modifier.height(6.dp))

        SegmentedProgressBar(
            progress = if (pace.todayGoalMinutes > 0) {
                pace.todayCompletedMinutes.toFloat() / pace.todayGoalMinutes.toFloat()
            } else 1f,
            fillColor = borderCol,
            trackColor = palette.cardSurface.copy(alpha = 0.72f),
            height = 10.dp
        )

        Spacer(modifier = Modifier.height(12.dp))

        val ctaText = when {
            pace.isMiloFrozen && !goalReached -> "Thaw Milo Out (${remainingMins.coerceAtLeast(10)}m Lesson)"
            goalReached -> "Practice Bonus Lesson (+XP & Gems)"
            pace.isWeekendBoost -> "Start Weekend Session (${remainingMins.coerceAtLeast(pace.todayGoalMinutes)}m)"
            pace.state == PaceState.CATCH_UP -> "Start Catch-Up Goal (${remainingMins}m left)"
            else -> "Start Today's ${remainingMins.coerceAtLeast(pace.todayGoalMinutes)}m Goal"
        }

        TactileButton(
            text = ctaText,
            onClick = onStartDailyGoal,
            containerColor = btnCol,
            lipColor = btnLip,
            contentColor = Color.White,
            cornerRadius = 14.dp,
            modifier = Modifier.fillMaxWidth(),
            leadingIcon = {
                Icon(
                    imageVector = Icons.Rounded.PlayArrow,
                    contentDescription = null,
                    tint = Color.White,
                    modifier = Modifier.size(20.dp)
                )
            }
        )

        // Clean integrated Placement Diagnostic prompt if user hasn't calibrated yet
        if (!hasCompletedPlacement && onStartPlacementTest != null) {
            Spacer(modifier = Modifier.height(10.dp))
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                TactileButton(
                    text = "Take 20-Q Placement Check",
                    onClick = onStartPlacementTest,
                    containerColor = palette.cardSurface,
                    lipColor = palette.cardLip,
                    borderColor = borderCol,
                    contentColor = palette.textPrimary,
                    cornerRadius = 12.dp,
                    lipHeight = 3.dp,
                    contentPadding = PaddingValues(horizontal = 12.dp, vertical = 9.dp),
                    modifier = Modifier.weight(1f)
                )
                if (onSkipPlacementTest != null) {
                    TactileButton(
                        text = "Start Unit 1",
                        onClick = onSkipPlacementTest,
                        containerColor = palette.subtleSurface,
                        lipColor = palette.cardLip,
                        borderColor = palette.cardBorder,
                        contentColor = palette.textSecondary,
                        cornerRadius = 12.dp,
                        lipHeight = 3.dp,
                        contentPadding = PaddingValues(horizontal = 12.dp, vertical = 9.dp),
                        modifier = Modifier
                    )
                }
            }
        }
    }
}

private data class PaceBannerTokens(
    val label: String,
    val border: Color,
    val lip: Color,
    val bg: Color,
    val btn: Color,
    val btnLip: Color
)

/**
 * Clean built-in tactile math keypad for NUMERIC_INPUT questions (supports -, ., /, Clear, Backspace).
 */
@Composable
fun MathKeypad(
    currentValue: String,
    onValueChange: (String) -> Unit,
    enabled: Boolean = true,
    placeholder: String = "Tap keys to enter answer...",
    modifier: Modifier = Modifier
) {
    val palette = MiloTheme.colors

    Column(modifier = modifier.fillMaxWidth()) {
        // Crisp Numeric Display Box
        Surface(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(16.dp),
            color = palette.subtleSurface,
            border = BorderStroke(
                width = 2.dp,
                color = if (currentValue.isNotEmpty()) palette.cobalt else palette.cardBorder
            )
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp, vertical = 14.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Text(
                    text = currentValue.ifEmpty { placeholder },
                    style = if (currentValue.isEmpty()) MaterialTheme.typography.bodyMedium else MaterialTheme.typography.headlineSmall,
                    color = if (currentValue.isEmpty()) palette.textMuted else palette.textPrimary,
                    fontWeight = if (currentValue.isEmpty()) FontWeight.Normal else FontWeight.ExtraBold
                )
                if (currentValue.isNotEmpty() && enabled) {
                    Text(
                        text = "CLEAR",
                        style = MaterialTheme.typography.labelSmall,
                        color = palette.coral,
                        fontWeight = FontWeight.ExtraBold,
                        modifier = Modifier
                            .clip(RoundedCornerShape(8.dp))
                            .clickable { onValueChange("") }
                            .padding(horizontal = 8.dp, vertical = 4.dp)
                    )
                }
            }
        }

        Spacer(modifier = Modifier.height(10.dp))

        val rows = listOf(
            listOf("7", "8", "9", "/"),
            listOf("4", "5", "6", "-"),
            listOf("1", "2", "3", "."),
            listOf("0", "00", "⌫")
        )

        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            rows.forEach { rowKeys ->
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    rowKeys.forEach { key ->
                        val weight = if (rowKeys.size == 3 && key == "0") 2f else 1f
                        KeypadKey(
                            label = key,
                            enabled = enabled,
                            isOperator = key in listOf("/", "-", ".", "⌫"),
                            modifier = Modifier.weight(weight),
                            onClick = {
                                if (!enabled) return@KeypadKey
                                when (key) {
                                    "⌫" -> if (currentValue.isNotEmpty()) {
                                        onValueChange(currentValue.dropLast(1))
                                    }
                                    "-" -> {
                                        if (currentValue.startsWith("-")) {
                                            onValueChange(currentValue.removePrefix("-"))
                                        } else {
                                            onValueChange("-$currentValue")
                                        }
                                    }
                                    "." -> {
                                        val lastSegment = currentValue.substringAfterLast('/')
                                        if (!lastSegment.contains('.')) {
                                            onValueChange(if (currentValue.isEmpty() || currentValue == "-") "${currentValue}0." else "$currentValue.")
                                        }
                                    }
                                    "/" -> {
                                        if (currentValue.isNotEmpty() && currentValue != "-" && !currentValue.contains('/')) {
                                            onValueChange("$currentValue/")
                                        }
                                    }
                                    else -> {
                                        if (currentValue.length < 14) {
                                            onValueChange(currentValue + key)
                                        }
                                    }
                                }
                            }
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun KeypadKey(
    label: String,
    enabled: Boolean,
    isOperator: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    val palette = MiloTheme.colors
    TactileButton(
        text = label,
        onClick = onClick,
        enabled = enabled,
        containerColor = if (isOperator) palette.subtleSurface else palette.cardSurface,
        lipColor = palette.cardLip,
        borderColor = palette.cardBorder,
        contentColor = if (label == "⌫") palette.coral else if (isOperator) palette.cobalt else palette.textPrimary,
        lipHeight = 3.dp,
        cornerRadius = 12.dp,
        contentPadding = PaddingValues(vertical = 11.dp),
        modifier = modifier
    )
}

/**
 * Crisp Material Vector Stat Pill (zero emoji clutter!) for top app bars.
 */
@Composable
fun VectorStatPill(
    icon: ImageVector,
    label: String,
    iconTint: Color,
    textColor: Color = MiloTheme.colors.textPrimary,
    containerColor: Color = MiloTheme.colors.subtleSurface,
    borderColor: Color = MiloTheme.colors.cardBorder,
    modifier: Modifier = Modifier,
    onClick: (() -> Unit)? = null
) {
    Surface(
        modifier = modifier.then(
            if (onClick != null) Modifier.clip(CircleShape).clickable { onClick() } else Modifier
        ),
        shape = CircleShape,
        color = containerColor,
        border = BorderStroke(1.5.dp, borderColor)
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Icon(
                imageVector = icon,
                contentDescription = null,
                tint = iconTint,
                modifier = Modifier.size(16.dp)
            )
            Spacer(modifier = Modifier.width(5.dp))
            Text(
                text = label,
                style = MaterialTheme.typography.labelMedium,
                fontWeight = FontWeight.ExtraBold,
                color = textColor
            )
        }
    }
}

/**
 * Compact Live 1-Second Ticking Clock Pill ("149d 14:05:11") for HomePathScreen top bar.
 */
@Composable
fun LiveClockTopPill(
    targetEpochMillis: Long,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    val palette = MiloTheme.colors
    var nowMs by remember { mutableLongStateOf(System.currentTimeMillis()) }

    LaunchedEffect(targetEpochMillis) {
        while (true) {
            nowMs = System.currentTimeMillis()
            delay(1000L)
        }
    }

    val remSec = ((targetEpochMillis - nowMs).coerceAtLeast(0L)) / 1000L
    val d = remSec / 86_400L
    val h = (remSec % 86_400L) / 3600L
    val m = (remSec % 3600L) / 60L
    val s = remSec % 60L
    val text = String.format(Locale.US, "%dd %02d:%02d:%02d", d, h, m, s)

    Surface(
        modifier = modifier
            .clip(CircleShape)
            .clickable { onClick() },
        shape = CircleShape,
        color = palette.cobaltSoft,
        border = BorderStroke(1.5.dp, palette.cobalt.copy(alpha = 0.65f))
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Icon(
                imageVector = Icons.Rounded.Schedule,
                contentDescription = null,
                tint = palette.cobaltText,
                modifier = Modifier.size(15.dp)
            )
            Spacer(modifier = Modifier.width(5.dp))
            Text(
                text = text,
                fontFamily = FontFamily.Monospace,
                fontWeight = FontWeight.ExtraBold,
                fontSize = 11.5.sp,
                color = palette.cobaltText
            )
        }
    }
}

/**
 * Compact top-bar pill chip (legacy fallback).
 */
@Composable
fun StatPill(
    emoji: String,
    label: String,
    accentColor: Color,
    modifier: Modifier = Modifier,
    onClick: (() -> Unit)? = null
) {
    val palette = MiloTheme.colors
    Surface(
        modifier = modifier.then(
            if (onClick != null) Modifier.clip(CircleShape).clickable { onClick() } else Modifier
        ),
        shape = CircleShape,
        color = palette.cardSurface,
        border = BorderStroke(1.5.dp, palette.cardBorder)
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(text = emoji, fontSize = 13.sp)
            Spacer(modifier = Modifier.width(4.dp))
            Text(
                text = label,
                style = MaterialTheme.typography.labelMedium,
                fontWeight = FontWeight.ExtraBold,
                color = accentColor
            )
        }
    }
}

/**
 * Live 1-second ticking East Cobb Middle School Georgia Milestones Countdown Banner
 * displaying "Xd : Xh : Xm : Xs" against examTargetEpochMillis!
 */
@Composable
fun LiveMilestonesCountdownCard(
    targetEpochMillis: Long,
    examHeaderLabel: String = "East Cobb Middle • Milestones",
    modifier: Modifier = Modifier
) {
    val palette = MiloTheme.colors
    var nowMillis by remember { mutableLongStateOf(System.currentTimeMillis()) }

    LaunchedEffect(targetEpochMillis) {
        while (true) {
            nowMillis = System.currentTimeMillis()
            delay(1000L)
        }
    }

    val remainingMs = (targetEpochMillis - nowMillis).coerceAtLeast(0L)
    val totalSecs = remainingMs / 1000L
    val days = totalSecs / 86_400L
    val hours = (totalSecs % 86_400L) / 3600L
    val minutes = (totalSecs % 3600L) / 60L
    val seconds = totalSecs % 60L

    val dateLabel = remember(targetEpochMillis) {
        try {
            val zdt = Instant.ofEpochMilli(targetEpochMillis).atZone(ZoneId.of("America/New_York"))
            zdt.format(DateTimeFormatter.ofPattern("MMM d, h:mm a", Locale.US))
        } catch (_: Throwable) {
            "May 4, 9:15 AM"
        }
    }

    TactileCard(
        modifier = modifier.fillMaxWidth(),
        containerColor = palette.cardSurface,
        borderColor = palette.cobalt.copy(alpha = 0.65f),
        lipColor = palette.cobaltLip.copy(alpha = 0.45f),
        cornerRadius = 18.dp,
        lipHeight = 3.dp,
        contentPadding = PaddingValues(horizontal = 14.dp, vertical = 11.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Icon(
                imageVector = Icons.Rounded.School,
                contentDescription = null,
                tint = palette.cobaltText,
                modifier = Modifier.size(16.dp)
            )
            Spacer(modifier = Modifier.width(6.dp))
            Text(
                text = "$examHeaderLabel ($dateLabel)",
                style = MaterialTheme.typography.labelSmall,
                fontWeight = FontWeight.ExtraBold,
                color = palette.cobaltText
            )
        }

        Spacer(modifier = Modifier.height(7.dp))

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(6.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            CountdownDigitTile(value = "${days}d", caption = "DAYS", accent = palette.cobaltText, modifier = Modifier.weight(1.15f))
            Text(":", fontWeight = FontWeight.ExtraBold, color = palette.textMuted)
            CountdownDigitTile(value = String.format(Locale.US, "%02dh", hours), caption = "HRS", accent = palette.cobaltText, modifier = Modifier.weight(1f))
            Text(":", fontWeight = FontWeight.ExtraBold, color = palette.textMuted)
            CountdownDigitTile(value = String.format(Locale.US, "%02dm", minutes), caption = "MIN", accent = palette.cobaltText, modifier = Modifier.weight(1f))
            Text(":", fontWeight = FontWeight.ExtraBold, color = palette.amberText)
            CountdownDigitTile(value = String.format(Locale.US, "%02ds", seconds), caption = "SEC", accent = palette.amberText, modifier = Modifier.weight(1f))
        }
    }
}

@Composable
private fun CountdownDigitTile(
    value: String,
    caption: String,
    accent: Color,
    modifier: Modifier = Modifier
) {
    val palette = MiloTheme.colors
    Surface(
        modifier = modifier,
        shape = RoundedCornerShape(10.dp),
        color = palette.subtleSurface,
        border = BorderStroke(1.dp, palette.cardBorder)
    ) {
        Column(
            modifier = Modifier.padding(vertical = 5.dp, horizontal = 4.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text(
                text = value,
                fontFamily = FontFamily.Monospace,
                fontWeight = FontWeight.ExtraBold,
                fontSize = 15.sp,
                color = accent
            )
            Text(
                text = caption,
                style = MaterialTheme.typography.labelSmall,
                fontSize = 9.sp,
                color = palette.textMuted
            )
        }
    }
}
