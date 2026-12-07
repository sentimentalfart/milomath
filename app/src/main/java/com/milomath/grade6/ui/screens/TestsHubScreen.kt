package com.milomath.grade6.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.milomath.grade6.model.MilestonesBand
import com.milomath.grade6.model.MiloUiState
import com.milomath.grade6.model.UnitSpec
import com.milomath.grade6.ui.components.LiveMilestonesCountdownCard
import com.milomath.grade6.ui.components.TactileButton
import com.milomath.grade6.ui.components.TactileCard
import com.milomath.grade6.ui.theme.MiloTheme
import kotlin.math.roundToInt

/**
 * Tests & Readiness Hub Screen (Round 3 — Clean Zero-Emoji Professional Polish):
 * - Live East Cobb Middle School Milestones Countdown (d : h : m : s)
 * - Georgia Milestones (GMAS) Simulator + Fix-Up & Re-Test Loop
 * - Weekly 8-Q "Everything So Far" Cumulative Spiral Quiz
 * - 20-Q Starting Placement Diagnostic (Take / Retake anytime)
 * - All 10 Core Cobb County Unit Mini-Tests
 */
@Composable
fun TestsHubScreen(
    uiState: MiloUiState,
    onStartPlacementTest: () -> Unit,
    onStartWeeklyQuiz: () -> Unit,
    onStartMilestonesExam: () -> Unit,
    onStartFixUpRemediation: () -> Unit,
    onStartUnitMiniTest: (UnitSpec) -> Unit,
    modifier: Modifier = Modifier
) {
    val palette = MiloTheme.colors
    val progress = uiState.progress
    val bestGmas = progress.bestMilestonesPercent
    val currentBand = bestGmas?.let { MilestonesBand.fromPercent(it) }
    val coreUnits = uiState.units.filter { it.id in 1..10 }
    val hasWeakSpots = progress.focusLessonIds.isNotEmpty() || progress.focusUnitIds.isNotEmpty()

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
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "Tests & Readiness",
                            style = MaterialTheme.typography.titleLarge,
                            fontWeight = FontWeight.ExtraBold,
                            color = palette.textPrimary
                        )
                        Text(
                            text = "Placement • Spiral Quiz • GMAS Fix-Up Loop",
                            style = MaterialTheme.typography.bodySmall,
                            color = palette.textSecondary
                        )
                    }
                    Surface(
                        shape = CircleShape,
                        color = palette.cobaltSoft,
                        border = BorderStroke(1.dp, palette.cobalt.copy(alpha = 0.5f))
                    ) {
                        Text(
                            text = "ECMS • ${uiState.pace.daysUntilExam}d",
                            style = MaterialTheme.typography.labelMedium,
                            fontWeight = FontWeight.ExtraBold,
                            color = palette.cobaltText,
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp)
                        )
                    }
                }
                HorizontalDivider(thickness = 1.5.dp, color = palette.cardBorder)
            }
        }

        LazyColumn(
            modifier = Modifier.fillMaxSize(),
            contentPadding = PaddingValues(horizontal = 16.dp, vertical = 14.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            // 0. Live East Cobb Middle Countdown (d : h : m : s)
            item(key = "tests_live_countdown") {
                LiveMilestonesCountdownCard(
                    targetEpochMillis = progress.examTargetEpochMillis
                )
            }

            // 1. Georgia Milestones (GMAS) Simulator + Adaptive Fix-Up Loop Card
            item(key = "gmas_exam_card") {
                TactileCard(
                    containerColor = palette.cardSurface,
                    borderColor = palette.cobalt,
                    lipColor = palette.cobaltLip,
                    cornerRadius = 20.dp,
                    lipHeight = 5.dp,
                    contentPadding = PaddingValues(16.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "GEORGIA MILESTONES EOG SIMULATOR",
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.ExtraBold,
                            color = palette.cobaltText
                        )
                        Text(
                            text = if (bestGmas != null) "Best: $bestGmas%" else "Not Taken Yet",
                            style = MaterialTheme.typography.labelMedium,
                            fontWeight = FontWeight.ExtraBold,
                            color = if ((bestGmas ?: 0) >= 85) palette.emeraldText else palette.cobaltText
                        )
                    }

                    Spacer(modifier = Modifier.height(4.dp))

                    Text(
                        text = "Grade 6 Practice Exam & Fix-Up Loop (20 Qs)",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.ExtraBold,
                        color = palette.textPrimary
                    )
                    Text(
                        text = "Diagnoses weak spots → Milo teaches missed lessons → Re-Tests until 90%–100%!",
                        style = MaterialTheme.typography.bodySmall,
                        color = palette.textSecondary
                    )

                    Spacer(modifier = Modifier.height(10.dp))

                    val bandStatus = if (currentBand != null && bestGmas != null) {
                        val nextMsg = when {
                            bestGmas == 100 -> "100% PERFECT SCORE!"
                            bestGmas >= 90 -> "Distinguished Ready (${100 - bestGmas}% to 100%)"
                            bestGmas >= 85 -> "Distinguished Learner"
                            bestGmas >= 68 -> "${85 - bestGmas}% away from Distinguished"
                            bestGmas >= 50 -> "${68 - bestGmas}% away from Proficient"
                            else -> "${50 - bestGmas}% away from Developing"
                        }
                        "Current Band: ${currentBand.label} • $nextMsg"
                    } else {
                        "Take your 20-Q simulator to diagnose weak spots & unlock your Readiness Band!"
                    }

                    Text(
                        text = bandStatus,
                        style = MaterialTheme.typography.labelMedium,
                        fontWeight = FontWeight.ExtraBold,
                        color = palette.cobaltText
                    )

                    Spacer(modifier = Modifier.height(8.dp))

                    MilestonesReadinessGauge(scorePercent = bestGmas)

                    Spacer(modifier = Modifier.height(14.dp))

                    if (hasWeakSpots && bestGmas != null && bestGmas < 100) {
                        TactileButton(
                            text = "Fix ${progress.focusUnitIds.size.coerceAtLeast(1)} Weak Topic(s) & Re-Test",
                            onClick = onStartFixUpRemediation,
                            containerColor = palette.amber,
                            lipColor = palette.amberLip,
                            cornerRadius = 14.dp,
                            modifier = Modifier.fillMaxWidth()
                        )
                        Spacer(modifier = Modifier.height(8.dp))
                    }

                    TactileButton(
                        text = "Launch 20-Q Milestones Exam",
                        onClick = onStartMilestonesExam,
                        containerColor = palette.cobalt,
                        lipColor = palette.cobaltLip,
                        cornerRadius = 14.dp,
                        modifier = Modifier.fillMaxWidth()
                    )
                }
            }

            // 2. Weekly "Everything So Far" Cumulative Quiz Card
            item(key = "weekly_cumulative_card") {
                val isDue = uiState.isWeeklyQuizDue
                val borderCol = if (isDue) palette.amber else palette.emerald
                val lipCol = if (isDue) palette.amberLip else palette.emeraldLip
                val bgCol = if (isDue) palette.amberSoft else palette.emeraldSoft

                TactileCard(
                    containerColor = bgCol,
                    borderColor = borderCol,
                    lipColor = lipCol,
                    cornerRadius = 20.dp,
                    lipHeight = 4.dp,
                    contentPadding = PaddingValues(16.dp)
                ) {
                    Surface(
                        shape = CircleShape,
                        color = borderCol
                    ) {
                        Text(
                            text = if (isDue) "DUE THIS WEEK • SPACED SPIRAL" else "COMPLETED THIS WEEK • SPIRAL REVIEW",
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.ExtraBold,
                            color = Color.White,
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 3.dp)
                        )
                    }

                    Spacer(modifier = Modifier.height(8.dp))

                    Text(
                        text = "Weekly “Everything So Far” Quiz",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.ExtraBold,
                        color = palette.textPrimary
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = "8 smart questions weighted toward older & lower-accuracy skills so nothing fades!",
                        style = MaterialTheme.typography.bodySmall,
                        color = palette.textSecondary
                    )

                    Spacer(modifier = Modifier.height(12.dp))

                    TactileButton(
                        text = "Start 8-Q Cumulative Quiz (+40 XP & +20 Gems)",
                        onClick = onStartWeeklyQuiz,
                        containerColor = if (isDue) palette.amber else palette.emerald,
                        lipColor = if (isDue) palette.amberLip else palette.emeraldLip,
                        cornerRadius = 14.dp,
                        modifier = Modifier.fillMaxWidth()
                    )
                }
            }

            // 3. Starting Placement Diagnostic Card (Take or Retake anytime!)
            item(key = "placement_diagnostic_card") {
                TactileCard(
                    containerColor = palette.cardSurface,
                    borderColor = palette.purple,
                    lipColor = palette.purpleLip,
                    cornerRadius = 20.dp,
                    lipHeight = 4.dp,
                    contentPadding = PaddingValues(16.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "10-UNIT COURSE PLACEMENT",
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.ExtraBold,
                            color = palette.purpleText
                        )
                        if (progress.placementScorePercent != null) {
                            Text(
                                text = "Last Score: ${progress.placementScorePercent}%",
                                style = MaterialTheme.typography.labelMedium,
                                fontWeight = FontWeight.ExtraBold,
                                color = palette.purpleText
                            )
                        }
                    }
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = "20-Question Starting Placement Test",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.ExtraBold,
                        color = palette.textPrimary
                    )
                    Text(
                        text = "Checks 2 questions per unit (Units 1–10) to auto-skip mastered units and flag focus topics.",
                        style = MaterialTheme.typography.bodySmall,
                        color = palette.textSecondary
                    )
                    Spacer(modifier = Modifier.height(12.dp))
                    TactileButton(
                        text = if (progress.placementScorePercent != null) {
                            "Retake 20-Q Placement Test"
                        } else {
                            "Take 20-Q Placement Test"
                        },
                        onClick = onStartPlacementTest,
                        containerColor = palette.purple,
                        lipColor = palette.purpleLip,
                        cornerRadius = 14.dp,
                        modifier = Modifier.fillMaxWidth()
                    )
                }
            }

            // 4. Subject Mini-Tests Section Header
            item(key = "mini_tests_header") {
                Text(
                    text = "COBB COUNTY UNIT MINI-TESTS (8 Qs EACH)",
                    style = MaterialTheme.typography.labelMedium,
                    fontWeight = FontWeight.ExtraBold,
                    color = palette.textSecondary,
                    modifier = Modifier.padding(top = 4.dp)
                )
            }

            items(
                items = coreUnits,
                key = { u -> "minitest_u_${u.id}" }
            ) { unit ->
                val accFloat = progress.unitAccuracy[unit.id]
                val accPct = accFloat?.let { (it * 100f).roundToInt() }
                val isTestedOut = unit.id in progress.testedOutUnits
                val isFocus = unit.id in progress.focusUnitIds
                val unitColor = Color(unit.accentHex)

                TactileCard(
                    borderColor = if (isFocus) palette.amber else palette.cardBorder,
                    cornerRadius = 16.dp,
                    lipHeight = 3.dp,
                    contentPadding = PaddingValues(horizontal = 14.dp, vertical = 12.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = buildString {
                                    append("UNIT ${unit.id} • ${unit.standardCodes}")
                                    if (isFocus) append(" • FOCUS")
                                },
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.ExtraBold,
                                color = if (isFocus) palette.amberText else unitColor
                            )
                            Text(
                                text = unit.title,
                                style = MaterialTheme.typography.titleSmall,
                                fontWeight = FontWeight.ExtraBold,
                                color = palette.textPrimary
                            )
                            val starsText = when {
                                accPct == null && !isTestedOut -> "Not taken yet • 8 Questions"
                                (accPct ?: 100) >= 85 -> "Best Accuracy: ${accPct ?: 100}% ★★★"
                                (accPct ?: 0) >= 68 -> "Best Accuracy: $accPct% ★★☆"
                                else -> "Best Accuracy: $accPct% ★☆☆"
                            }
                            Text(
                                text = starsText,
                                style = MaterialTheme.typography.bodySmall,
                                fontWeight = FontWeight.SemiBold,
                                color = when {
                                    accPct == null && !isTestedOut -> palette.textMuted
                                    (accPct ?: 100) >= 80 -> palette.emeraldText
                                    else -> palette.amberText
                                }
                            )
                        }

                        Spacer(modifier = Modifier.width(10.dp))

                        val btnLabel = when {
                            accPct == null -> "Start 8 Qs"
                            accPct < 85 -> "Boost Score"
                            else -> "Retake"
                        }
                        val useEmerald = accPct != null && accPct < 85

                        TactileButton(
                            text = btnLabel,
                            onClick = { onStartUnitMiniTest(unit) },
                            containerColor = if (useEmerald) palette.emerald else palette.cobalt,
                            lipColor = if (useEmerald) palette.emeraldLip else palette.cobaltLip,
                            cornerRadius = 11.dp,
                            lipHeight = 3.dp,
                            contentPadding = PaddingValues(horizontal = 13.dp, vertical = 8.dp)
                        )
                    }
                }
            }

            item { Spacer(modifier = Modifier.height(12.dp)) }
        }
    }
}

@Composable
fun MilestonesReadinessGauge(
    scorePercent: Int?,
    modifier: Modifier = Modifier
) {
    val palette = MiloTheme.colors
    val activeBand = scorePercent?.let { MilestonesBand.fromPercent(it) }

    Column(modifier = modifier.fillMaxWidth()) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .height(14.dp)
                .clip(CircleShape),
            horizontalArrangement = Arrangement.spacedBy(3.dp)
        ) {
            Box(
                modifier = Modifier
                    .weight(0.50f)
                    .fillMaxHeight()
                    .background(
                        Color(0xFFEF4444).copy(
                            alpha = if (activeBand == null || activeBand == MilestonesBand.BEGINNING) 1f else 0.45f
                        )
                    )
            )
            Box(
                modifier = Modifier
                    .weight(0.18f)
                    .fillMaxHeight()
                    .background(
                        Color(0xFFF59E0B).copy(
                            alpha = if (activeBand == null || activeBand == MilestonesBand.DEVELOPING) 1f else 0.45f
                        )
                    )
            )
            Box(
                modifier = Modifier
                    .weight(0.17f)
                    .fillMaxHeight()
                    .background(
                        Color(0xFF2563EB).copy(
                            alpha = if (activeBand == null || activeBand == MilestonesBand.PROFICIENT) 1f else 0.45f
                        )
                    )
            )
            Box(
                modifier = Modifier
                    .weight(0.15f)
                    .fillMaxHeight()
                    .background(
                        Color(0xFF10B981).copy(
                            alpha = if (activeBand == null || activeBand == MilestonesBand.DISTINGUISHED) 1f else 0.45f
                        )
                    )
            )
        }

        Spacer(modifier = Modifier.height(5.dp))

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            GaugeLabelItem("Beginning", activeBand == MilestonesBand.BEGINNING, palette.coralText)
            GaugeLabelItem("Developing (50%)", activeBand == MilestonesBand.DEVELOPING, palette.amberText)
            GaugeLabelItem("Proficient (68%)", activeBand == MilestonesBand.PROFICIENT, palette.cobaltText)
            GaugeLabelItem("Distinguished (85%)", activeBand == MilestonesBand.DISTINGUISHED, palette.emeraldText)
        }
    }
}

@Composable
private fun GaugeLabelItem(label: String, isActive: Boolean, activeColor: Color) {
    Text(
        text = if (isActive) "● $label" else label,
        style = MaterialTheme.typography.labelSmall,
        fontWeight = if (isActive) FontWeight.ExtraBold else FontWeight.SemiBold,
        color = if (isActive) activeColor else MiloTheme.colors.textMuted
    )
}
