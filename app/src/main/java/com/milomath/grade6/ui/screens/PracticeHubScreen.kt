package com.milomath.grade6.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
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
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.OpenInNew
import androidx.compose.material.icons.rounded.AutoFixHigh
import androidx.compose.material.icons.rounded.Bolt
import androidx.compose.material.icons.rounded.Draw
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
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
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.milomath.grade6.model.LessonSpec
import com.milomath.grade6.model.MiloMood
import com.milomath.grade6.model.MiloUiState
import com.milomath.grade6.model.SavedDrawingItem
import com.milomath.grade6.ui.components.MiloMascot
import com.milomath.grade6.ui.components.TactileButton
import com.milomath.grade6.ui.components.TactileCard
import com.milomath.grade6.ui.components.openIxlUrl
import com.milomath.grade6.ui.theme.MiloTheme
import com.milomath.grade6.ui.tools.SavedDrawingInspectDialog
import com.milomath.grade6.ui.tools.SavedDrawingPreviewCanvas
import kotlin.math.roundToInt

/**
 * Practice Hub Screen (2nd Bottom Tab):
 * 1. Weak-Spot Smart Coach (lowest-accuracy & missed lessons + IXL deep links)
 * 2. Unlimited Rapid-Fire Mode (endless stream with topic filter chips & Gem streaks)
 * 3. Saved Scratchpad Collection (vector drawing + stamped calculator notes gallery)
 */
@Composable
fun PracticeHubScreen(
    uiState: MiloUiState,
    weakLessons: List<LessonSpec>,
    onStartWeakSpotPractice: () -> Unit,
    onOpenLesson: (LessonSpec) -> Unit,
    onStartUnlimitedMode: (unitFilter: Int?) -> Unit,
    onDeleteSavedDrawing: (String) -> Unit,
    modifier: Modifier = Modifier
) {
    val palette = MiloTheme.colors
    val context = LocalContext.current
    val progress = uiState.progress

    // null = All Units, -1 = Weak Spots Only, 1..10 = specific Unit
    var selectedUnlimitedFilter by remember {
        mutableStateOf<Int?>(if (weakLessons.isNotEmpty()) -1 else null)
    }
    var inspectedDrawing by remember { mutableStateOf<SavedDrawingItem?>(null) }

    val activeInspect = inspectedDrawing
    if (activeInspect != null) {
        SavedDrawingInspectDialog(
            item = activeInspect,
            onDelete = { onDeleteSavedDrawing(activeInspect.id) },
            onDismiss = { inspectedDrawing = null }
        )
    }

    Column(
        modifier = modifier
            .fillMaxSize()
            .background(palette.background)
    ) {
        // Clean Top Header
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
                            text = "Practice Hub",
                            style = MaterialTheme.typography.titleLarge,
                            fontWeight = FontWeight.ExtraBold,
                            color = palette.textPrimary
                        )
                        Text(
                            text = "Weak-Spot Coach • Unlimited Rapid-Fire • Scratchpads",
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
                            text = "Smart Coach",
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.ExtraBold,
                            color = palette.cobaltText,
                            modifier = Modifier.padding(horizontal = 11.dp, vertical = 5.dp)
                        )
                    }
                }
                HorizontalDivider(thickness = 1.5.dp, color = palette.cardBorder)
            }
        }

        LazyColumn(
            modifier = Modifier.fillMaxSize(),
            contentPadding = PaddingValues(horizontal = 16.dp, vertical = 14.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            // 1. Weak-Spot Smart Coach Card
            item(key = "weak_spot_coach") {
                TactileCard(
                    containerColor = palette.cardSurface,
                    borderColor = if (weakLessons.isNotEmpty()) palette.amber else palette.emerald,
                    lipColor = if (weakLessons.isNotEmpty()) palette.amberLip else palette.emeraldLip,
                    cornerRadius = 22.dp,
                    lipHeight = 4.dp,
                    contentPadding = PaddingValues(16.dp)
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.AutoFixHigh,
                            contentDescription = null,
                            tint = if (weakLessons.isNotEmpty()) palette.amberText else palette.emeraldText,
                            modifier = Modifier.size(18.dp)
                        )
                        Spacer(modifier = Modifier.width(6.dp))
                        Text(
                            text = "WEAK-SPOT SMART COACH",
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.ExtraBold,
                            color = if (weakLessons.isNotEmpty()) palette.amberText else palette.emeraldText
                        )
                    }

                    Spacer(modifier = Modifier.height(10.dp))

                    MiloMascot(
                        mood = MiloMood.TEACHING,
                        size = 64.dp,
                        speechBubble = if (weakLessons.isNotEmpty()) {
                            "I tracked the exact skills that gave you trouble! Practice a 10-question targeted set or jump straight to IXL for extra reps."
                        } else {
                            "No low-accuracy weak spots right now! Run a mixed 10-question warm-up to keep your skills sharp."
                        }
                    )

                    if (weakLessons.isNotEmpty()) {
                        Spacer(modifier = Modifier.height(12.dp))
                        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            weakLessons.take(4).forEach { lesson ->
                                val acc = progress.lessonAttemptAccuracy[lesson.id]
                                val accLabel = if (acc != null) "${(acc * 100f).roundToInt()}% acc" else "Focus Topic"

                                Surface(
                                    shape = RoundedCornerShape(12.dp),
                                    color = palette.subtleSurface,
                                    border = BorderStroke(1.dp, palette.cardBorder),
                                    modifier = Modifier.fillMaxWidth()
                                ) {
                                    Row(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .padding(horizontal = 12.dp, vertical = 10.dp),
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.SpaceBetween
                                    ) {
                                        Column(
                                            modifier = Modifier
                                                .weight(1f)
                                                .clickable { onOpenLesson(lesson) }
                                        ) {
                                            Text(
                                                text = "${lesson.unitId}.${lesson.orderIndex} ${lesson.title}",
                                                style = MaterialTheme.typography.titleSmall,
                                                fontWeight = FontWeight.Bold,
                                                color = palette.textPrimary,
                                                maxLines = 1,
                                                overflow = TextOverflow.Ellipsis
                                            )
                                            Text(
                                                text = "${lesson.standardCode} • $accLabel • Tap to re-watch example",
                                                style = MaterialTheme.typography.bodySmall,
                                                color = palette.amberText
                                            )
                                        }

                                        Spacer(modifier = Modifier.width(8.dp))

                                        Surface(
                                            modifier = Modifier
                                                .clip(RoundedCornerShape(8.dp))
                                                .clickable { openIxlUrl(context, lesson.ixlUrl, lesson.ixlSkillName) },
                                            shape = RoundedCornerShape(8.dp),
                                            color = palette.cobaltSoft,
                                            border = BorderStroke(1.dp, palette.cobalt)
                                        ) {
                                            Row(
                                                modifier = Modifier.padding(horizontal = 9.dp, vertical = 6.dp),
                                                verticalAlignment = Alignment.CenterVertically
                                            ) {
                                                Text(
                                                    text = "IXL",
                                                    style = MaterialTheme.typography.labelSmall,
                                                    fontWeight = FontWeight.ExtraBold,
                                                    color = palette.cobaltText
                                                )
                                                Spacer(modifier = Modifier.width(3.dp))
                                                Icon(
                                                    imageVector = Icons.AutoMirrored.Rounded.OpenInNew,
                                                    contentDescription = "Open IXL",
                                                    tint = palette.cobaltText,
                                                    modifier = Modifier.size(13.dp)
                                                )
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(12.dp))

                    TactileButton(
                        text = "Fix My Weak Spots (10 Qs)",
                        onClick = onStartWeakSpotPractice,
                        containerColor = palette.amber,
                        lipColor = palette.amberLip,
                        contentColor = Color.White,
                        cornerRadius = 14.dp,
                        modifier = Modifier.fillMaxWidth()
                    )
                }
            }

            // 2. Unlimited Rapid-Fire Mode Card
            item(key = "unlimited_mode_card") {
                val filterOptions = remember(uiState.units) {
                    buildList<Pair<Int?, String>> {
                        add(-1 to "Weak Spots Only")
                        add(null to "All Topics")
                        uiState.units.filter { it.id in 1..10 }.forEach { u ->
                            val shortTitle = when (u.id) {
                                1 -> "1. Factors"
                                2 -> "2. Fractions"
                                3 -> "3. Ratios"
                                4 -> "4. Rates & %"
                                5 -> "5. Expressions"
                                6 -> "6. Equations"
                                7 -> "7. Geometry"
                                8 -> "8. Integers"
                                9 -> "9. Graphing"
                                10 -> "10. Statistics"
                                else -> "U${u.id}"
                            }
                            add(u.id to shortTitle)
                        }
                    }
                }

                TactileCard(
                    containerColor = palette.cardSurface,
                    borderColor = palette.cobalt,
                    lipColor = palette.cobaltLip,
                    cornerRadius = 22.dp,
                    lipHeight = 4.dp,
                    contentPadding = PaddingValues(16.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(
                                imageVector = Icons.Rounded.Bolt,
                                contentDescription = null,
                                tint = palette.cobaltText,
                                modifier = Modifier.size(18.dp)
                            )
                            Spacer(modifier = Modifier.width(5.dp))
                            Text(
                                text = "UNLIMITED RAPID-FIRE MODE",
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.ExtraBold,
                                color = palette.cobaltText
                            )
                        }
                        Text(
                            text = "+20 Gems / 5 Streak",
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.ExtraBold,
                            color = palette.emeraldText
                        )
                    }

                    Spacer(modifier = Modifier.height(6.dp))

                    Text(
                        text = "Endless Procedural & Curated Math Stream",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.ExtraBold,
                        color = palette.textPrimary
                    )
                    Text(
                        text = "Never runs out of fresh Grade 6 problems! Includes Show Me How, Scientific Calculator, and Scratchpad.",
                        style = MaterialTheme.typography.bodySmall,
                        color = palette.textSecondary
                    )

                    Spacer(modifier = Modifier.height(10.dp))

                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .horizontalScroll(rememberScrollState()),
                        horizontalArrangement = Arrangement.spacedBy(7.dp)
                    ) {
                        filterOptions.forEach { (filterId, label) ->
                            val selected = selectedUnlimitedFilter == filterId
                            Surface(
                                modifier = Modifier
                                    .clip(CircleShape)
                                    .clickable { selectedUnlimitedFilter = filterId },
                                shape = CircleShape,
                                color = if (selected) palette.cobalt else palette.subtleSurface,
                                border = BorderStroke(1.5.dp, if (selected) palette.cobalt else palette.cardBorder)
                            ) {
                                Text(
                                    text = label,
                                    style = MaterialTheme.typography.labelSmall,
                                    fontWeight = FontWeight.ExtraBold,
                                    color = if (selected) Color.White else palette.textSecondary,
                                    modifier = Modifier.padding(horizontal = 11.dp, vertical = 7.dp)
                                )
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(12.dp))

                    TactileButton(
                        text = "Start Unlimited Rapid-Fire",
                        onClick = { onStartUnlimitedMode(selectedUnlimitedFilter) },
                        containerColor = palette.cobalt,
                        lipColor = palette.cobaltLip,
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
                }
            }

            // 3. Saved Scratchpad Collection Section
            item(key = "saved_drawings_section") {
                TactileCard(
                    cornerRadius = 22.dp,
                    contentPadding = PaddingValues(16.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(
                                imageVector = Icons.Rounded.Draw,
                                contentDescription = null,
                                tint = palette.emeraldText,
                                modifier = Modifier.size(18.dp)
                            )
                            Spacer(modifier = Modifier.width(6.dp))
                            Text(
                                text = "SAVED SCRATCHPAD COLLECTION",
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.ExtraBold,
                                color = palette.emeraldText
                            )
                        }
                        Text(
                            text = "${progress.savedDrawings.size} Saved",
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.Bold,
                            color = palette.textSecondary
                        )
                    }

                    Spacer(modifier = Modifier.height(8.dp))

                    if (progress.savedDrawings.isEmpty()) {
                        Text(
                            text = "Open the Scratchpad or Scientific Calculator during any question and tap 'Save Scratchpad to Collection' to keep your favorite worked solutions here!",
                            style = MaterialTheme.typography.bodySmall,
                            color = palette.textSecondary
                        )
                    } else {
                        val rows = progress.savedDrawings.sortedByDescending { it.savedEpochMillis }.chunked(2)
                        Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                            rows.forEach { pair ->
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                                ) {
                                    pair.forEach { item ->
                                        Column(
                                            modifier = Modifier
                                                .weight(1f)
                                                .clip(RoundedCornerShape(14.dp))
                                                .background(palette.subtleSurface)
                                                .clickable { inspectedDrawing = item }
                                                .padding(8.dp)
                                        ) {
                                            SavedDrawingPreviewCanvas(
                                                item = item,
                                                modifier = Modifier
                                                    .fillMaxWidth()
                                                    .height(92.dp)
                                            )
                                            Spacer(modifier = Modifier.height(6.dp))
                                            Text(
                                                text = item.lessonTitle.ifBlank { "Math Work" },
                                                style = MaterialTheme.typography.labelSmall,
                                                fontWeight = FontWeight.ExtraBold,
                                                color = palette.cobaltText,
                                                maxLines = 1,
                                                overflow = TextOverflow.Ellipsis
                                            )
                                            Text(
                                                text = item.questionPrompt,
                                                style = MaterialTheme.typography.bodySmall,
                                                fontSize = 11.sp,
                                                color = palette.textSecondary,
                                                maxLines = 1,
                                                overflow = TextOverflow.Ellipsis
                                            )
                                        }
                                    }
                                    if (pair.size == 1) {
                                        Spacer(modifier = Modifier.weight(1f))
                                    }
                                }
                            }
                        }
                    }
                }
            }

            item { Spacer(modifier = Modifier.height(14.dp)) }
        }
    }
}
