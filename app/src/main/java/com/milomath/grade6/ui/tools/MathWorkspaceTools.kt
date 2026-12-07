package com.milomath.grade6.ui.tools

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.OpenInNew
import androidx.compose.material.icons.automirrored.rounded.Send
import androidx.compose.material.icons.automirrored.rounded.Undo
import androidx.compose.material.icons.rounded.Block
import androidx.compose.material.icons.rounded.BookmarkAdd
import androidx.compose.material.icons.rounded.Calculate
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.DeleteSweep
import androidx.compose.material.icons.rounded.Draw
import androidx.compose.material.icons.rounded.KeyboardArrowDown
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import com.milomath.grade6.engine.ScientificCalculatorEngine
import com.milomath.grade6.model.CalcNoteStamp
import com.milomath.grade6.model.DrawStroke
import com.milomath.grade6.model.SavedDrawingItem
import com.milomath.grade6.model.StrokePoint
import com.milomath.grade6.ui.components.TactileButton
import com.milomath.grade6.ui.components.TactileCard
import com.milomath.grade6.ui.theme.MiloTheme
import java.util.UUID
import kotlin.math.hypot

enum class WorkspacePanel {
    NONE,
    CALCULATOR,
    SCRATCHPAD
}

data class CalcTapeRow(
    val id: Int,
    val expression: String = "",
    val showFraction: Boolean = false
)

/**
 * Per-question workspace state:
 * - Preserved across Minimize/Re-open while on the SAME questionId!
 * - Automatically wiped clean whenever questionId changes!
 */
@Stable
class QuestionWorkspaceState {
    val calcRows = mutableStateListOf(CalcTapeRow(id = 1))
    var activeCalcIndex by mutableIntStateOf(0)

    val strokes = mutableStateListOf<DrawStroke>()
    val calcStamps = mutableStateListOf<CalcNoteStamp>()
    var activePanel by mutableStateOf(WorkspacePanel.NONE)

    val hasCalculatorContent: Boolean
        get() = calcRows.any { it.expression.isNotBlank() }

    val hasScratchpadContent: Boolean
        get() = strokes.isNotEmpty() || calcStamps.isNotEmpty()
}

@Composable
fun rememberQuestionWorkspaceState(questionId: String): QuestionWorkspaceState {
    return remember(questionId) { QuestionWorkspaceState() }
}

/**
 * Compact sleek header chips to open/minimize Scientific Calculator, Scratchpad, and optional IXL link.
 */
@Composable
fun WorkspaceToolbarRow(
    workspaceState: QuestionWorkspaceState,
    allowCalculator: Boolean = true,
    ixlUrl: String? = null,
    onOpenIxl: (() -> Unit)? = null,
    modifier: Modifier = Modifier
) {
    val palette = MiloTheme.colors

    Row(
        modifier = modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.spacedBy(8.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        if (allowCalculator) {
            // 1. Offline Desmos-Style Scientific Calculator Chip
            WorkspaceToolChip(
                icon = Icons.Rounded.Calculate,
                label = "Scientific Calc",
                isOpen = workspaceState.activePanel == WorkspacePanel.CALCULATOR,
                hasStoredWork = workspaceState.hasCalculatorContent,
                onClick = {
                    workspaceState.activePanel = if (workspaceState.activePanel == WorkspacePanel.CALCULATOR) {
                        WorkspacePanel.NONE
                    } else {
                        WorkspacePanel.CALCULATOR
                    }
                }
            )
        } else {
            Surface(
                shape = CircleShape,
                color = palette.subtleSurface,
                border = BorderStroke(1.dp, palette.cardBorder)
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(
                        imageVector = Icons.Rounded.Block,
                        contentDescription = null,
                        tint = palette.amberText,
                        modifier = Modifier.size(14.dp)
                    )
                    Spacer(modifier = Modifier.width(5.dp))
                    Text(
                        text = "No-Calc Skill",
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.Bold,
                        color = palette.textSecondary
                    )
                }
            }
        }

        // 2. Drawing Scratchpad Chip
        WorkspaceToolChip(
            icon = Icons.Rounded.Draw,
            label = "Scratchpad",
            isOpen = workspaceState.activePanel == WorkspacePanel.SCRATCHPAD,
            hasStoredWork = workspaceState.hasScratchpadContent,
            onClick = {
                workspaceState.activePanel = if (workspaceState.activePanel == WorkspacePanel.SCRATCHPAD) {
                    WorkspacePanel.NONE
                } else {
                    WorkspacePanel.SCRATCHPAD
                }
            }
        )

        Spacer(modifier = Modifier.weight(1f))

        // 3. Optional IXL Skill Chip
        if (!ixlUrl.isNullOrBlank() && onOpenIxl != null) {
            Surface(
                modifier = Modifier
                    .clip(CircleShape)
                    .clickable { onOpenIxl() },
                shape = CircleShape,
                color = palette.emeraldSoft,
                border = BorderStroke(1.5.dp, palette.emerald.copy(alpha = 0.7f))
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "IXL",
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.ExtraBold,
                        color = palette.emeraldText
                    )
                    Spacer(modifier = Modifier.width(3.dp))
                    Icon(
                        imageVector = Icons.AutoMirrored.Rounded.OpenInNew,
                        contentDescription = "Open IXL",
                        tint = palette.emeraldText,
                        modifier = Modifier.size(13.dp)
                    )
                }
            }
        }
    }
}

@Composable
private fun WorkspaceToolChip(
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    label: String,
    isOpen: Boolean,
    hasStoredWork: Boolean,
    onClick: () -> Unit
) {
    val palette = MiloTheme.colors
    Surface(
        modifier = Modifier
            .clip(CircleShape)
            .clickable { onClick() },
        shape = CircleShape,
        color = if (isOpen) palette.cobalt else palette.cardSurface,
        border = BorderStroke(1.5.dp, if (isOpen) palette.cobalt else palette.cardBorder)
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 11.dp, vertical = 6.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Icon(
                imageVector = icon,
                contentDescription = null,
                tint = if (isOpen) Color.White else palette.cobaltText,
                modifier = Modifier.size(15.dp)
            )
            Spacer(modifier = Modifier.width(5.dp))
            Text(
                text = label,
                style = MaterialTheme.typography.labelSmall,
                fontWeight = FontWeight.ExtraBold,
                color = if (isOpen) Color.White else palette.textPrimary
            )
            if (hasStoredWork && !isOpen) {
                Spacer(modifier = Modifier.width(5.dp))
                Box(
                    modifier = Modifier
                        .size(7.dp)
                        .clip(CircleShape)
                        .background(palette.emerald)
                )
            }
        }
    }
}

/**
 * Expandable inline host rendering either the Desmos-Style Scientific Calculator or Drawing Scratchpad.
 */
@Composable
fun ActiveWorkspacePanelHost(
    workspaceState: QuestionWorkspaceState,
    questionPrompt: String,
    lessonTitle: String,
    onSaveDrawing: (SavedDrawingItem) -> Unit,
    allowCalculator: Boolean = true,
    modifier: Modifier = Modifier
) {
    when (workspaceState.activePanel) {
        WorkspacePanel.NONE -> Unit
        WorkspacePanel.CALCULATOR -> if (allowCalculator) {
            DesmosScientificCalculatorCard(
                state = workspaceState,
                modifier = modifier
            )
        }
        WorkspacePanel.SCRATCHPAD -> DrawingScratchpadCard(
            state = workspaceState,
            questionPrompt = questionPrompt,
            lessonTitle = lessonTitle,
            onSaveDrawing = onSaveDrawing,
            modifier = modifier
        )
    }
}

// ============================================================================
// 1. OFFLINE DESMOS-STYLE MULTI-LINE SCIENTIFIC CALCULATOR
// ============================================================================
@Composable
private fun DesmosScientificCalculatorCard(
    state: QuestionWorkspaceState,
    modifier: Modifier = Modifier
) {
    val palette = MiloTheme.colors
    val safeActiveIdx = state.activeCalcIndex.coerceIn(0, (state.calcRows.size - 1).coerceAtLeast(0))

    // Evaluate all rows sequentially so `ans` chains cleanly down the tape!
    val evaluations = remember(state.calcRows.toList()) {
        var runningAns = 0.0
        state.calcRows.map { row ->
            if (row.expression.isBlank()) {
                null
            } else {
                val res = ScientificCalculatorEngine.evaluate(row.expression, runningAns)
                if (!res.isError && res.numericValue != null) {
                    runningAns = res.numericValue
                }
                res
            }
        }
    }

    fun appendToken(token: String) {
        val row = state.calcRows[safeActiveIdx]
        state.calcRows[safeActiveIdx] = row.copy(expression = row.expression + token)
    }

    TactileCard(
        modifier = modifier.fillMaxWidth(),
        containerColor = palette.cardSurface,
        borderColor = palette.cobalt,
        lipColor = palette.cobaltLip,
        cornerRadius = 20.dp,
        lipHeight = 4.dp,
        contentPadding = PaddingValues(14.dp)
    ) {
        // Header Bar: Title + Send to Scratchpad + Minimize
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(
                    imageVector = Icons.Rounded.Calculate,
                    contentDescription = null,
                    tint = palette.cobaltText,
                    modifier = Modifier.size(18.dp)
                )
                Spacer(modifier = Modifier.width(6.dp))
                Text(
                    text = "SCIENTIFIC CALCULATOR (OFFLINE)",
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.ExtraBold,
                    color = palette.cobaltText
                )
            }

            Surface(
                modifier = Modifier
                    .clip(CircleShape)
                    .clickable { state.activePanel = WorkspacePanel.NONE },
                shape = CircleShape,
                color = palette.subtleSurface
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(
                        imageVector = Icons.Rounded.KeyboardArrowDown,
                        contentDescription = "Minimize",
                        tint = palette.textSecondary,
                        modifier = Modifier.size(16.dp)
                    )
                    Text(
                        text = "Minimize",
                        style = MaterialTheme.typography.labelSmall,
                        color = palette.textSecondary
                    )
                }
            }
        }

        Spacer(modifier = Modifier.height(8.dp))

        // Multi-line Desmos-style Expression Tape
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .heightIn(min = 64.dp, max = 150.dp)
                .clip(RoundedCornerShape(12.dp))
                .background(palette.subtleSurface)
                .border(1.dp, palette.cardBorder, RoundedCornerShape(12.dp))
                .verticalScroll(rememberScrollState())
                .padding(8.dp),
            verticalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            state.calcRows.forEachIndexed { idx, row ->
                val isSelected = idx == safeActiveIdx
                val eval = evaluations.getOrNull(idx)
                val displayOut = when {
                    eval == null -> ""
                    eval.isError -> "…"
                    row.showFraction && eval.exactFraction != null -> "= ${eval.exactFraction}"
                    else -> "= ${eval.formattedDecimal}"
                }

                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(10.dp))
                        .background(if (isSelected) palette.cardSurface else Color.Transparent)
                        .border(
                            width = if (isSelected) 1.5.dp else 0.dp,
                            color = if (isSelected) palette.cobalt else Color.Transparent,
                            shape = RoundedCornerShape(10.dp)
                        )
                        .clickable { state.activeCalcIndex = idx }
                        .padding(horizontal = 10.dp, vertical = 8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Text(
                        text = "${idx + 1}",
                        style = MaterialTheme.typography.labelSmall,
                        color = palette.textMuted,
                        modifier = Modifier.width(18.dp)
                    )

                    Text(
                        text = row.expression.ifEmpty { if (isSelected) "Type expression…" else "" },
                        fontFamily = FontFamily.Monospace,
                        fontWeight = FontWeight.Bold,
                        fontSize = 14.sp,
                        color = if (row.expression.isEmpty()) palette.textMuted else palette.textPrimary,
                        modifier = Modifier.weight(1f)
                    )

                    if (eval != null && !eval.isError && eval.exactFraction != null) {
                        Surface(
                            modifier = Modifier
                                .padding(horizontal = 6.dp)
                                .clip(RoundedCornerShape(6.dp))
                                .clickable {
                                    state.calcRows[idx] = row.copy(showFraction = !row.showFraction)
                                },
                            shape = RoundedCornerShape(6.dp),
                            color = if (row.showFraction) palette.cobalt else palette.cobaltSoft
                        ) {
                            Text(
                                text = "a/b",
                                style = MaterialTheme.typography.labelSmall,
                                fontSize = 10.sp,
                                fontWeight = FontWeight.ExtraBold,
                                color = if (row.showFraction) Color.White else palette.cobaltText,
                                modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                            )
                        }
                    }

                    if (displayOut.isNotEmpty()) {
                        Text(
                            text = displayOut,
                            fontFamily = FontFamily.Monospace,
                            fontWeight = FontWeight.ExtraBold,
                            fontSize = 14.sp,
                            color = if (eval?.isError == true) palette.textMuted else palette.emeraldText
                        )
                    }
                }
            }
        }

        Spacer(modifier = Modifier.height(8.dp))

        // Scientific Function Keys (2 compact rows)
        val sciRows = listOf(
            listOf("sin(" to "sin", "cos(" to "cos", "tan(" to "tan", "sqrt(" to "√", "abs(" to "|x|", "pi" to "π"),
            listOf("(" to "(", ")" to ")", "^2" to "a²", "^" to "a^b", "%" to "%", "ans" to "ans")
        )
        Column(verticalArrangement = Arrangement.spacedBy(5.dp)) {
            sciRows.forEach { r ->
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(5.dp)
                ) {
                    r.forEach { (tok, label) ->
                        CalcPadKey(
                            label = label,
                            isAccent = true,
                            modifier = Modifier.weight(1f),
                            onClick = { appendToken(tok) }
                        )
                    }
                }
            }

            // Numeric & Core Operator Grid
            val numRows = listOf(
                listOf("7", "8", "9", "÷"),
                listOf("4", "5", "6", "×"),
                listOf("1", "2", "3", "−"),
                listOf("0", ".", "⌫", "+")
            )
            numRows.forEach { r ->
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(5.dp)
                ) {
                    r.forEach { key ->
                        CalcPadKey(
                            label = key,
                            isAccent = key in listOf("÷", "×", "−", "+", "⌫"),
                            modifier = Modifier.weight(1f),
                            onClick = {
                                val cur = state.calcRows[safeActiveIdx]
                                when (key) {
                                    "⌫" -> if (cur.expression.isNotEmpty()) {
                                        state.calcRows[safeActiveIdx] = cur.copy(
                                            expression = cur.expression.dropLast(1)
                                        )
                                    }
                                    "−" -> appendToken("-")
                                    else -> appendToken(key)
                                }
                            }
                        )
                    }
                }
            }
        }

        Spacer(modifier = Modifier.height(8.dp))

        // Bottom Utility Row: + Line, Clear, Send to Scratchpad
        val activeRow = state.calcRows[safeActiveIdx]
        val activeEval = evaluations.getOrNull(safeActiveIdx)
        val canSendToScratchpad = activeRow.expression.isNotBlank() && activeEval != null && !activeEval.isError

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            TactileButton(
                text = "+ Line",
                containerColor = palette.subtleSurface,
                lipColor = palette.cardLip,
                borderColor = palette.cardBorder,
                contentColor = palette.textPrimary,
                cornerRadius = 10.dp,
                lipHeight = 2.dp,
                contentPadding = PaddingValues(horizontal = 10.dp, vertical = 8.dp),
                onClick = {
                    val nextId = (state.calcRows.maxOfOrNull { it.id } ?: 0) + 1
                    state.calcRows.add(CalcTapeRow(id = nextId))
                    state.activeCalcIndex = state.calcRows.lastIndex
                }
            )

            TactileButton(
                text = "Clear",
                containerColor = palette.subtleSurface,
                lipColor = palette.cardLip,
                borderColor = palette.cardBorder,
                contentColor = palette.coralText,
                cornerRadius = 10.dp,
                lipHeight = 2.dp,
                contentPadding = PaddingValues(horizontal = 10.dp, vertical = 8.dp),
                onClick = {
                    state.calcRows.clear()
                    state.calcRows.add(CalcTapeRow(id = 1))
                    state.activeCalcIndex = 0
                }
            )

            TactileButton(
                text = "Send to Scratchpad",
                enabled = canSendToScratchpad,
                containerColor = palette.emerald,
                lipColor = palette.emeraldLip,
                cornerRadius = 10.dp,
                lipHeight = 3.dp,
                contentPadding = PaddingValues(horizontal = 12.dp, vertical = 8.dp),
                modifier = Modifier.weight(1f),
                leadingIcon = {
                    Icon(
                        imageVector = Icons.AutoMirrored.Rounded.Send,
                        contentDescription = null,
                        tint = Color.White,
                        modifier = Modifier.size(15.dp)
                    )
                },
                onClick = {
                    if (activeEval != null) {
                        val outStr = if (activeRow.showFraction && activeEval.exactFraction != null) {
                            activeEval.exactFraction
                        } else {
                            activeEval.formattedDecimal
                        }
                        val yFrac = (0.08f + state.calcStamps.size * 0.14f).coerceAtMost(0.78f)
                        state.calcStamps.add(
                            CalcNoteStamp(
                                text = "${activeRow.expression} = $outStr",
                                xFraction = 0.05f,
                                yFraction = yFrac
                            )
                        )
                        state.activePanel = WorkspacePanel.SCRATCHPAD
                    }
                }
            )
        }
    }
}

@Composable
private fun CalcPadKey(
    label: String,
    isAccent: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    val palette = MiloTheme.colors
    Surface(
        modifier = modifier
            .clip(RoundedCornerShape(9.dp))
            .clickable { onClick() },
        shape = RoundedCornerShape(9.dp),
        color = if (isAccent) palette.subtleSurface else palette.cardSurface,
        border = BorderStroke(1.dp, palette.cardBorder)
    ) {
        Text(
            text = label,
            fontFamily = FontFamily.Monospace,
            fontWeight = FontWeight.ExtraBold,
            fontSize = 13.sp,
            color = if (label == "⌫") palette.coralText else if (isAccent) palette.cobaltText else palette.textPrimary,
            textAlign = TextAlign.Center,
            modifier = Modifier.padding(vertical = 8.dp)
        )
    }
}

// ============================================================================
// 2. DRAWING SCRATCHPAD + CALCULATOR STAMP TRANSFER + SAVE TO COLLECTION
// ============================================================================
@Composable
private fun DrawingScratchpadCard(
    state: QuestionWorkspaceState,
    questionPrompt: String,
    lessonTitle: String,
    onSaveDrawing: (SavedDrawingItem) -> Unit,
    modifier: Modifier = Modifier
) {
    val palette = MiloTheme.colors
    val penPalette = remember(palette.isDark) {
        listOf(
            0xFF3B82F6L, // Bright Cobalt
            0xFF10B981L, // Emerald
            0xFFF59E0BL, // Amber
            if (palette.isDark) 0xFFF8FAFCL else 0xFFEF4444L // White chalk in dark / Coral in light
        )
    }

    var selectedColorHex by remember { mutableLongStateOf(penPalette.first()) }
    var isEraser by remember { mutableStateOf(false) }
    var activePoints by remember { mutableStateOf<List<StrokePoint>>(emptyList()) }
    var savedToast by remember { mutableStateOf(false) }

    TactileCard(
        modifier = modifier.fillMaxWidth(),
        containerColor = palette.cardSurface,
        borderColor = palette.emerald,
        lipColor = palette.emeraldLip,
        cornerRadius = 20.dp,
        lipHeight = 4.dp,
        contentPadding = PaddingValues(14.dp)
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
                    text = "MATH SCRATCHPAD",
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.ExtraBold,
                    color = palette.emeraldText
                )
            }

            Surface(
                modifier = Modifier
                    .clip(CircleShape)
                    .clickable { state.activePanel = WorkspacePanel.NONE },
                shape = CircleShape,
                color = palette.subtleSurface
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(
                        imageVector = Icons.Rounded.KeyboardArrowDown,
                        contentDescription = "Minimize",
                        tint = palette.textSecondary,
                        modifier = Modifier.size(16.dp)
                    )
                    Text(
                        text = "Minimize",
                        style = MaterialTheme.typography.labelSmall,
                        color = palette.textSecondary
                    )
                }
            }
        }

        Spacer(modifier = Modifier.height(8.dp))

        // Graph-Paper Touch Drawing Canvas (stores normalized 0..1 points for crisp scaling!)
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(235.dp)
                .clip(RoundedCornerShape(14.dp))
                .background(palette.subtleSurface)
                .border(1.5.dp, palette.cardBorder, RoundedCornerShape(14.dp))
        ) {
            Canvas(
                modifier = Modifier
                    .fillMaxSize()
                    .pointerInput(isEraser, selectedColorHex) {
                        detectDragGestures(
                            onDragStart = { pos ->
                                savedToast = false
                                val nx = (pos.x / size.width.coerceAtLeast(1)).coerceIn(0f, 1f)
                                val ny = (pos.y / size.height.coerceAtLeast(1)).coerceIn(0f, 1f)
                                if (isEraser) {
                                    eraseStrokesNear(state.strokes, nx, ny)
                                } else {
                                    activePoints = listOf(StrokePoint(nx, ny))
                                }
                            },
                            onDrag = { change, _ ->
                                change.consume()
                                val nx = (change.position.x / size.width.coerceAtLeast(1)).coerceIn(0f, 1f)
                                val ny = (change.position.y / size.height.coerceAtLeast(1)).coerceIn(0f, 1f)
                                if (isEraser) {
                                    eraseStrokesNear(state.strokes, nx, ny)
                                } else {
                                    activePoints = activePoints + StrokePoint(nx, ny)
                                }
                            },
                            onDragEnd = {
                                if (!isEraser && activePoints.isNotEmpty()) {
                                    state.strokes.add(
                                        DrawStroke(
                                            points = activePoints,
                                            colorHex = selectedColorHex,
                                            widthPx = 6f
                                        )
                                    )
                                    activePoints = emptyList()
                                }
                            },
                            onDragCancel = {
                                activePoints = emptyList()
                            }
                        )
                    }
            ) {
                // Subtle graph paper grid
                val stepPx = 24.dp.toPx()
                var gx = stepPx
                while (gx < size.width) {
                    drawLine(palette.gridLine.copy(alpha = 0.55f), Offset(gx, 0f), Offset(gx, size.height), strokeWidth = 1f)
                    gx += stepPx
                }
                var gy = stepPx
                while (gy < size.height) {
                    drawLine(palette.gridLine.copy(alpha = 0.55f), Offset(0f, gy), Offset(size.width, gy), strokeWidth = 1f)
                    gy += stepPx
                }

                // Committed strokes
                state.strokes.forEach { stroke ->
                    drawNormalizedStroke(stroke.points, Color(stroke.colorHex), stroke.widthPx)
                }

                // In-progress stroke
                if (activePoints.isNotEmpty()) {
                    drawNormalizedStroke(activePoints, Color(selectedColorHex), 6f)
                }
            }

            // Stamped Calculator Notes Overlay
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(10.dp),
                verticalArrangement = Arrangement.spacedBy(5.dp)
            ) {
                state.calcStamps.forEach { stamp ->
                    Surface(
                        shape = RoundedCornerShape(8.dp),
                        color = palette.cobaltSoft.copy(alpha = 0.92f),
                        border = BorderStroke(1.dp, palette.cobalt)
                    ) {
                        Text(
                            text = stamp.text,
                            fontFamily = FontFamily.Monospace,
                            fontWeight = FontWeight.ExtraBold,
                            fontSize = 12.sp,
                            color = palette.cobaltText,
                            modifier = Modifier.padding(horizontal = 9.dp, vertical = 4.dp)
                        )
                    }
                }
            }
        }

        Spacer(modifier = Modifier.height(10.dp))

        // Pen Colors + Eraser + Undo + Clear Row
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Row(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                penPalette.forEach { hex ->
                    val selected = !isEraser && selectedColorHex == hex
                    Box(
                        modifier = Modifier
                            .size(if (selected) 30.dp else 24.dp)
                            .clip(CircleShape)
                            .background(Color(hex))
                            .border(
                                width = if (selected) 2.5.dp else 1.dp,
                                color = if (selected) palette.textPrimary else palette.cardBorder,
                                shape = CircleShape
                            )
                            .clickable {
                                isEraser = false
                                selectedColorHex = hex
                            }
                    )
                }

                Surface(
                    modifier = Modifier
                        .clip(RoundedCornerShape(8.dp))
                        .clickable { isEraser = !isEraser },
                    shape = RoundedCornerShape(8.dp),
                    color = if (isEraser) palette.coral else palette.subtleSurface,
                    border = BorderStroke(1.dp, if (isEraser) palette.coral else palette.cardBorder)
                ) {
                    Text(
                        text = "Eraser",
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.ExtraBold,
                        color = if (isEraser) Color.White else palette.textSecondary,
                        modifier = Modifier.padding(horizontal = 9.dp, vertical = 6.dp)
                    )
                }
            }

            Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                IconButton(
                    onClick = {
                        if (state.strokes.isNotEmpty()) {
                            state.strokes.removeAt(state.strokes.lastIndex)
                        } else if (state.calcStamps.isNotEmpty()) {
                            state.calcStamps.removeAt(state.calcStamps.lastIndex)
                        }
                    },
                    modifier = Modifier.size(32.dp)
                ) {
                    Icon(Icons.AutoMirrored.Rounded.Undo, contentDescription = "Undo", tint = palette.textSecondary)
                }

                IconButton(
                    onClick = {
                        state.strokes.clear()
                        state.calcStamps.clear()
                    },
                    modifier = Modifier.size(32.dp)
                ) {
                    Icon(Icons.Rounded.DeleteSweep, contentDescription = "Clear", tint = palette.coralText)
                }
            }
        }

        Spacer(modifier = Modifier.height(8.dp))

        TactileButton(
            text = if (savedToast) "Saved to Practice Hub Collection!" else "Save Scratchpad to Collection",
            enabled = state.hasScratchpadContent && !savedToast,
            containerColor = palette.cobalt,
            lipColor = palette.cobaltLip,
            cornerRadius = 12.dp,
            lipHeight = 3.dp,
            contentPadding = PaddingValues(vertical = 10.dp),
            modifier = Modifier.fillMaxWidth(),
            leadingIcon = {
                Icon(
                    imageVector = Icons.Rounded.BookmarkAdd,
                    contentDescription = null,
                    tint = Color.White,
                    modifier = Modifier.size(17.dp)
                )
            },
            onClick = {
                val item = SavedDrawingItem(
                    id = UUID.randomUUID().toString(),
                    questionPrompt = questionPrompt,
                    lessonTitle = lessonTitle,
                    savedEpochMillis = System.currentTimeMillis(),
                    strokes = state.strokes.toList(),
                    calcNotes = state.calcStamps.toList()
                )
                onSaveDrawing(item)
                savedToast = true
            }
        )
    }
}

private fun eraseStrokesNear(
    strokes: MutableList<DrawStroke>,
    nx: Float,
    ny: Float
) {
    strokes.removeAll { stroke ->
        stroke.points.any { pt -> hypot(pt.x - nx, pt.y - ny) < 0.055f }
    }
}

private fun androidx.compose.ui.graphics.drawscope.DrawScope.drawNormalizedStroke(
    points: List<StrokePoint>,
    color: Color,
    widthPx: Float
) {
    if (points.isEmpty()) return
    if (points.size == 1) {
        val p = points.first()
        drawCircle(
            color = color,
            radius = widthPx * 0.75f,
            center = Offset(p.x * size.width, p.y * size.height)
        )
        return
    }
    val path = Path().apply {
        moveTo(points[0].x * size.width, points[0].y * size.height)
        for (i in 1 until points.size) {
            lineTo(points[i].x * size.width, points[i].y * size.height)
        }
    }
    drawPath(
        path = path,
        color = color,
        style = Stroke(width = widthPx, cap = StrokeCap.Round, join = StrokeJoin.Round)
    )
}

// ============================================================================
// 3. REUSABLE SAVED SCRATCHPAD PREVIEW & FULL-SCREEN INSPECTOR FOR PRACTICE HUB
// ============================================================================
@Composable
fun SavedDrawingPreviewCanvas(
    item: SavedDrawingItem,
    modifier: Modifier = Modifier
) {
    val palette = MiloTheme.colors
    Box(
        modifier = modifier
            .clip(RoundedCornerShape(12.dp))
            .background(palette.subtleSurface)
            .border(1.dp, palette.cardBorder, RoundedCornerShape(12.dp))
    ) {
        Canvas(modifier = Modifier.fillMaxSize()) {
            item.strokes.forEach { stroke ->
                drawNormalizedStroke(stroke.points, Color(stroke.colorHex), stroke.widthPx * 0.75f)
            }
        }
        if (item.calcNotes.isNotEmpty()) {
            Column(
                modifier = Modifier.padding(6.dp),
                verticalArrangement = Arrangement.spacedBy(3.dp)
            ) {
                item.calcNotes.take(2).forEach { note ->
                    Surface(
                        shape = RoundedCornerShape(5.dp),
                        color = palette.cobaltSoft.copy(alpha = 0.9f)
                    ) {
                        Text(
                            text = note.text,
                            fontFamily = FontFamily.Monospace,
                            fontSize = 9.sp,
                            fontWeight = FontWeight.Bold,
                            color = palette.cobaltText,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                            modifier = Modifier.padding(horizontal = 5.dp, vertical = 2.dp)
                        )
                    }
                }
            }
        }
    }
}

@Composable
fun SavedDrawingInspectDialog(
    item: SavedDrawingItem,
    onDelete: () -> Unit,
    onDismiss: () -> Unit
) {
    val palette = MiloTheme.colors
    Dialog(onDismissRequest = onDismiss) {
        TactileCard(
            containerColor = palette.cardSurface,
            borderColor = palette.cobalt,
            lipColor = palette.cobaltLip,
            cornerRadius = 22.dp,
            contentPadding = PaddingValues(16.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = item.lessonTitle.ifBlank { "Saved Work" },
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.ExtraBold,
                        color = palette.cobaltText
                    )
                    Text(
                        text = item.questionPrompt,
                        style = MaterialTheme.typography.bodySmall,
                        color = palette.textPrimary,
                        maxLines = 2,
                        overflow = TextOverflow.Ellipsis
                    )
                }
                IconButton(onClick = onDismiss) {
                    Icon(Icons.Rounded.Close, contentDescription = "Close", tint = palette.textSecondary)
                }
            }

            Spacer(modifier = Modifier.height(10.dp))

            SavedDrawingPreviewCanvas(
                item = item,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(250.dp)
            )

            Spacer(modifier = Modifier.height(12.dp))
            HorizontalDivider(color = palette.cardBorder)
            Spacer(modifier = Modifier.height(10.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                TactileButton(
                    text = "Delete",
                    onClick = {
                        onDelete()
                        onDismiss()
                    },
                    containerColor = palette.coralSoft,
                    lipColor = palette.cardLip,
                    borderColor = palette.coral,
                    contentColor = palette.coralText,
                    modifier = Modifier.weight(0.42f)
                )
                TactileButton(
                    text = "Close",
                    onClick = onDismiss,
                    containerColor = palette.cobalt,
                    lipColor = palette.cobaltLip,
                    modifier = Modifier.weight(0.58f)
                )
            }
        }
    }
}
