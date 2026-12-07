package com.milomath.grade6.ui.visuals

import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.milomath.grade6.model.VisualToolType
import com.milomath.grade6.ui.components.TactileButton
import com.milomath.grade6.ui.components.TactileCard
import com.milomath.grade6.ui.theme.MiloTheme
import java.util.Locale
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt

/**
 * Unified Brilliant-style Interactive Math Visual host supporting all 9 Grade 6 manipulatives.
 * Also powers direct touch answers for QuestionKind.COORDINATE_TAP and QuestionKind.NUMBER_LINE_PICK!
 */
@Composable
fun InteractiveMathVisual(
    visualType: VisualToolType,
    visualConfig: Map<String, String> = emptyMap(),
    isAnswerInput: Boolean = false,
    isInequalityAnswer: Boolean = true,
    currentInteractiveAnswer: String = "",
    onInteractiveAnswerChanged: ((String) -> Unit)? = null,
    modifier: Modifier = Modifier
) {
    if (visualType == VisualToolType.NONE) return

    TactileCard(
        modifier = modifier.fillMaxWidth(),
        containerColor = MiloTheme.colors.cardSurface,
        borderColor = if (isAnswerInput) MiloTheme.colors.cobalt.copy(alpha = 0.65f) else MiloTheme.colors.cardBorder,
        lipColor = if (isAnswerInput) MiloTheme.colors.cobaltLip.copy(alpha = 0.4f) else MiloTheme.colors.cardLip,
        cornerRadius = 20.dp,
        contentPadding = PaddingValues(14.dp)
    ) {
        when (visualType) {
            VisualToolType.DOT_PLOT_MEAN -> DotPlotMeanVisual(visualConfig)
            VisualToolType.FRACTION_BAR -> FractionBarVisual(visualConfig)
            VisualToolType.RATIO_TAPE -> RatioTapeVisual(visualConfig)
            VisualToolType.EXPRESSION_TILES -> ExpressionTilesVisual(visualConfig)
            VisualToolType.BALANCE_SCALE -> BalanceScaleVisual(visualConfig)
            VisualToolType.NUMBER_LINE_INEQUALITY -> NumberLineInequalityVisual(
                config = visualConfig,
                isAnswerInput = isAnswerInput,
                isInequalityAnswer = isInequalityAnswer,
                currentAnswer = currentInteractiveAnswer,
                onAnswerChanged = onInteractiveAnswerChanged
            )
            VisualToolType.POLYGON_NET -> PolygonNetVisual(visualConfig)
            VisualToolType.INTEGER_NUMBER_LINE -> IntegerNumberLineVisual(
                config = visualConfig,
                isAnswerInput = isAnswerInput,
                currentAnswer = currentInteractiveAnswer,
                onAnswerChanged = onInteractiveAnswerChanged
            )
            VisualToolType.COORDINATE_PLANE -> CoordinatePlaneVisual(
                config = visualConfig,
                isAnswerInput = isAnswerInput,
                currentAnswer = currentInteractiveAnswer,
                onAnswerChanged = onInteractiveAnswerChanged
            )
            VisualToolType.NONE -> Unit
        }
    }
}

// ============================================================================
// 1. DOT_PLOT_MEAN: Interactive Dot Plot with Draggable Fulcrum (Mean & Median)
// ============================================================================
@Composable
private fun DotPlotMeanVisual(config: Map<String, String>) {
    val palette = MiloTheme.colors
    val values = remember(config) {
        val raw = config["values"] ?: config["data"] ?: config["points"] ?: "2, 4, 4, 6, 9"
        raw.split(",", " ")
            .mapNotNull { it.trim().toFloatOrNull() }
            .ifEmpty { listOf(2f, 4f, 4f, 6f, 9f) }
            .sorted()
    }

    val minVal = remember(values) { (values.minOrNull()?.toInt() ?: 0) - 1 }
    val maxVal = remember(values) { (values.maxOrNull()?.toInt() ?: 10) + 1 }
    val span = (maxVal - minVal).coerceAtLeast(2)

    val trueMean = remember(values) { values.average().toFloat() }
    val median = remember(values) {
        val mid = values.size / 2
        if (values.size % 2 == 1) values[mid] else (values[mid - 1] + values[mid]) / 2f
    }

    var fulcrum by remember(config) {
        mutableFloatStateOf((minVal + maxVal) / 2f)
    }

    val isBalanced = abs(fulcrum - trueMean) < 0.16f
    val tiltDeg by animateFloatAsState(
        targetValue = ((trueMean - fulcrum) * 3.2f).coerceIn(-12f, 12f),
        animationSpec = spring(stiffness = Spring.StiffnessLow),
        label = "dotPlotTilt"
    )

    VisualHeaderRow(
        badge = "INTERACTIVE DOT PLOT",
        statusText = if (isBalanced) "Balanced! Mean = ${fmtNum(trueMean)}" else "Slide fulcrum to balance!"
    )

    Spacer(modifier = Modifier.height(8.dp))

    val textPaint = rememberAxisPaint(palette.textSecondary)

    Canvas(
        modifier = Modifier
            .fillMaxWidth()
            .height(148.dp)
    ) {
        val leftPad = 24.dp.toPx()
        val rightPad = size.width - 24.dp.toPx()
        val lineWidth = (rightPad - leftPad).coerceAtLeast(1f)
        val baseLineY = size.height * 0.68f

        fun xFor(v: Float): Float = leftPad + ((v - minVal) / span.toFloat()) * lineWidth

        // Group counts for stacked dots
        val counts = mutableMapOf<Int, Int>()
        rotate(degrees = tiltDeg, pivot = Offset(xFor(fulcrum), baseLineY)) {
            // Beam line
            drawLine(
                color = if (isBalanced) palette.emerald else palette.axisLine,
                start = Offset(leftPad, baseLineY),
                end = Offset(rightPad, baseLineY),
                strokeWidth = 4.dp.toPx(),
                cap = StrokeCap.Round
            )

            // Tick marks + labels
            val step = if (span > 14) 2 else 1
            var tick = minVal
            while (tick <= maxVal) {
                val tx = xFor(tick.toFloat())
                drawLine(
                    color = palette.axisLine,
                    start = Offset(tx, baseLineY - 5.dp.toPx()),
                    end = Offset(tx, baseLineY + 5.dp.toPx()),
                    strokeWidth = 2.dp.toPx()
                )
                drawContext.canvas.nativeCanvas.drawText(
                    tick.toString(),
                    tx,
                    baseLineY + 20.dp.toPx(),
                    textPaint
                )
                tick += step
            }

            // Median dashed marker
            val medX = xFor(median)
            drawLine(
                color = palette.purple,
                start = Offset(medX, 14.dp.toPx()),
                end = Offset(medX, baseLineY - 6.dp.toPx()),
                strokeWidth = 2.dp.toPx(),
                pathEffect = PathEffect.dashPathEffect(floatArrayOf(10f, 8f))
            )

            // Stacked data dots
            values.forEach { v ->
                val rounded = v.roundToInt()
                val stackIdx = counts.getOrDefault(rounded, 0)
                counts[rounded] = stackIdx + 1
                val cx = xFor(v)
                val cy = baseLineY - 16.dp.toPx() - stackIdx * 18.dp.toPx()
                drawCircle(
                    color = palette.cobalt,
                    radius = 7.dp.toPx(),
                    center = Offset(cx, cy)
                )
                drawCircle(
                    color = Color.White.copy(alpha = 0.4f),
                    radius = 2.5.dp.toPx(),
                    center = Offset(cx - 2.dp.toPx(), cy - 2.dp.toPx())
                )
            }
        }

        // Draggable Fulcrum Triangle under beam
        val fx = xFor(fulcrum)
        val tri = Path().apply {
            moveTo(fx, baseLineY + 3.dp.toPx())
            lineTo(fx - 13.dp.toPx(), baseLineY + 28.dp.toPx())
            lineTo(fx + 13.dp.toPx(), baseLineY + 28.dp.toPx())
            close()
        }
        drawPath(
            path = tri,
            color = if (isBalanced) palette.emerald else palette.amber
        )
    }

    Slider(
        value = fulcrum,
        onValueChange = { fulcrum = (it * 10f).roundToInt() / 10f },
        valueRange = minVal.toFloat()..maxVal.toFloat(),
        colors = SliderDefaults.colors(
            thumbColor = if (isBalanced) palette.emerald else palette.amber,
            activeTrackColor = if (isBalanced) palette.emerald else palette.cobalt
        ),
        modifier = Modifier.fillMaxWidth()
    )

    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        LegendChip("Fulcrum: ${fmtNum(fulcrum)}", if (isBalanced) palette.emerald else palette.amber)
        LegendChip("Median: ${fmtNum(median)}", palette.purple)
        LegendChip("Data N = ${values.size}", palette.cobalt)
    }
}

// ============================================================================
// 2. FRACTION_BAR: Interactive Common-Denominator & Reciprocal Fraction Bars
// ============================================================================
@Composable
private fun FractionBarVisual(config: Map<String, String>) {
    val palette = MiloTheme.colors
    val num1 = (config["num"] ?: config["num1"] ?: config["numerator"] ?: "3").toIntOrNull()?.coerceAtLeast(1) ?: 3
    val den1 = (config["den"] ?: config["den1"] ?: config["denominator"] ?: "4").toIntOrNull()?.coerceAtLeast(1) ?: 4
    val num2 = (config["num2"] ?: "1").toIntOrNull()?.coerceAtLeast(1) ?: 1
    val den2 = (config["den2"] ?: "2").toIntOrNull()?.coerceAtLeast(1) ?: 2

    var multiplier by remember(config) { mutableIntStateOf(1) }
    val scaledNum1 = num1 * multiplier
    val scaledDen1 = den1 * multiplier

    VisualHeaderRow(
        badge = "FRACTION BAR MODEL",
        statusText = "$num1/$den1 = $scaledNum1/$scaledDen1"
    )

    Spacer(modifier = Modifier.height(10.dp))

    // Top Bar: Primary Fraction
    Text(
        text = "Fraction A: $scaledNum1 / $scaledDen1",
        style = MaterialTheme.typography.labelMedium,
        fontWeight = FontWeight.Bold,
        color = palette.cobalt
    )
    Spacer(modifier = Modifier.height(4.dp))
    SingleFractionBarCanvas(
        shadedParts = scaledNum1,
        totalParts = scaledDen1.coerceAtLeast(scaledNum1),
        fillColor = palette.cobalt
    )

    Spacer(modifier = Modifier.height(10.dp))

    // Bottom Bar: Comparison / Divisor Fraction
    val commonDen = if (multiplier > 1 && (scaledDen1 % den2 == 0)) scaledDen1 else den2
    val scaledNum2 = num2 * (commonDen / den2).coerceAtLeast(1)
    Text(
        text = "Reference B: $scaledNum2 / $commonDen",
        style = MaterialTheme.typography.labelMedium,
        fontWeight = FontWeight.Bold,
        color = palette.emerald
    )
    Spacer(modifier = Modifier.height(4.dp))
    SingleFractionBarCanvas(
        shadedParts = scaledNum2,
        totalParts = commonDen.coerceAtLeast(scaledNum2),
        fillColor = palette.emerald
    )

    Spacer(modifier = Modifier.height(12.dp))

    // Subdivision Stepper Pills
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.spacedBy(8.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(
            text = "Split Parts:",
            style = MaterialTheme.typography.labelMedium,
            color = palette.textSecondary
        )
        listOf(1, 2, 3, 4).forEach { mult ->
            MiniTogglePill(
                text = "×$mult",
                selected = multiplier == mult,
                accentColor = palette.cobalt,
                onClick = { multiplier = mult }
            )
        }
    }
}

@Composable
private fun SingleFractionBarCanvas(
    shadedParts: Int,
    totalParts: Int,
    fillColor: Color
) {
    val palette = MiloTheme.colors
    if (totalParts > 24) {
        val ratio = (shadedParts.toFloat() / totalParts.coerceAtLeast(1).toFloat()).coerceIn(0f, 1f)
        Canvas(
            modifier = Modifier
                .fillMaxWidth()
                .height(36.dp)
                .clip(RoundedCornerShape(10.dp))
                .border(1.5.dp, palette.cardBorder, RoundedCornerShape(10.dp))
        ) {
            drawRect(color = palette.subtleSurface, size = size)
            drawRect(
                color = fillColor,
                topLeft = Offset.Zero,
                size = Size(size.width * ratio, size.height)
            )
        }
        return
    }

    val safeTotal = totalParts.coerceIn(1, 24)
    val safeShaded = shadedParts.coerceIn(0, safeTotal)

    Canvas(
        modifier = Modifier
            .fillMaxWidth()
            .height(36.dp)
            .clip(RoundedCornerShape(10.dp))
            .border(1.5.dp, palette.cardBorder, RoundedCornerShape(10.dp))
    ) {
        val partWidth = size.width / safeTotal
        for (i in 0 until safeTotal) {
            val left = i * partWidth
            drawRect(
                color = if (i < safeShaded) fillColor else palette.subtleSurface,
                topLeft = Offset(left, 0f),
                size = Size(partWidth, size.height)
            )
            if (i > 0) {
                drawLine(
                    color = palette.cardSurface,
                    start = Offset(left, 0f),
                    end = Offset(left, size.height),
                    strokeWidth = 2.dp.toPx()
                )
            }
        }
    }
}

// ============================================================================
// 3. RATIO_TAPE: Interactive Dual Tape Diagram & Multiplier Stepper
// ============================================================================
@Composable
private fun RatioTapeVisual(config: Map<String, String>) {
    val palette = MiloTheme.colors
    val rawA = (config["a"] ?: config["leftRatio"] ?: config["partA"] ?: "3").toIntOrNull()?.coerceAtLeast(1) ?: 3
    val rawB = (config["b"] ?: config["rightRatio"] ?: config["partB"] ?: "5").toIntOrNull()?.coerceAtLeast(1) ?: 5
    val labelA = config["labelA"] ?: "Quantity A"
    val labelB = config["labelB"] ?: "Quantity B"

    var boxValue by remember(config) {
        mutableIntStateOf((config["multiplier"] ?: config["boxValue"] ?: config["scale"] ?: "1").toIntOrNull()?.coerceAtLeast(1) ?: 1)
    }

    val totalA = rawA * boxValue
    val totalB = rawB * boxValue
    val unitRate = totalB.toFloat() / totalA.toFloat()

    VisualHeaderRow(
        badge = "RATIO TAPE DIAGRAM",
        statusText = "$totalA : $totalB  (Total = ${totalA + totalB})"
    )

    Spacer(modifier = Modifier.height(10.dp))

    if (rawA <= 10 && rawB <= 10) {
        TapeRow(label = "$labelA ($totalA)", boxes = rawA, valuePerBox = boxValue, color = palette.cobalt)
        Spacer(modifier = Modifier.height(8.dp))
        TapeRow(label = "$labelB ($totalB)", boxes = rawB, valuePerBox = boxValue, color = palette.amber)
    } else {
        val maxVal = max(totalA, totalB).coerceAtLeast(1)
        ProportionalBarRow(label = "$labelA ($totalA)", fraction = totalA.toFloat() / maxVal, color = palette.cobalt)
        Spacer(modifier = Modifier.height(8.dp))
        ProportionalBarRow(label = "$labelB ($totalB)", fraction = totalB.toFloat() / maxVal, color = palette.amber)
    }

    Spacer(modifier = Modifier.height(12.dp))

    Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
            Text("Scale ×:", style = MaterialTheme.typography.labelMedium, color = palette.textSecondary)
            listOf(1, 2, 3, 4).forEach { v ->
                MiniTogglePill(
                    text = "×$v",
                    selected = boxValue == v,
                    accentColor = palette.cobalt,
                    onClick = { boxValue = v }
                )
            }
        }
        LegendChip("Rate: ${fmtNum(unitRate)}", palette.emerald)
    }
}

@Composable
private fun ProportionalBarRow(label: String, fraction: Float, color: Color) {
    val palette = MiloTheme.colors
    Column(modifier = Modifier.fillMaxWidth()) {
        Text(label, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold, color = palette.textSecondary)
        Spacer(modifier = Modifier.height(3.dp))
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(28.dp)
                .clip(RoundedCornerShape(8.dp))
                .background(palette.subtleSurface)
                .border(1.dp, palette.cardBorder, RoundedCornerShape(8.dp))
        ) {
            Box(
                modifier = Modifier
                    .fillMaxWidth(fraction.coerceIn(0.08f, 1f))
                    .height(28.dp)
                    .clip(RoundedCornerShape(8.dp))
                    .background(color)
            )
        }
    }
}

@Composable
private fun TapeRow(
    label: String,
    boxes: Int,
    valuePerBox: Int,
    color: Color
) {
    val palette = MiloTheme.colors
    Column(modifier = Modifier.fillMaxWidth()) {
        Text(
            text = label,
            style = MaterialTheme.typography.labelSmall,
            fontWeight = FontWeight.Bold,
            color = palette.textSecondary
        )
        Spacer(modifier = Modifier.height(3.dp))
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(4.dp)
        ) {
            for (i in 0 until boxes) {
                Box(
                    modifier = Modifier
                        .weight(1f)
                        .height(34.dp)
                        .clip(RoundedCornerShape(8.dp))
                        .background(color.copy(alpha = 0.88f))
                        .border(1.5.dp, color, RoundedCornerShape(8.dp)),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = valuePerBox.toString(),
                        style = MaterialTheme.typography.labelMedium,
                        fontWeight = FontWeight.ExtraBold,
                        color = if (color == MiloTheme.colors.amber) Color(0xFF0F172A) else Color.White
                    )
                }
            }
            for (pad in boxes until 10) {
                if (boxes < 6 && pad < 6) {
                    Spacer(modifier = Modifier.weight(1f))
                }
            }
        }
    }
}

// ============================================================================
// 4. EXPRESSION_TILES: Algebra x-Tiles & Unit 1-Tiles (Distributive Property)
// ============================================================================
@Composable
private fun ExpressionTilesVisual(config: Map<String, String>) {
    val palette = MiloTheme.colors
    val defaultGroups = (config["groups"] ?: config["factor"] ?: "3").toIntOrNull()?.coerceIn(1, 6) ?: 3
    val rawX = (config["xCount"] ?: config["xPerGroup"] ?: "1").toIntOrNull()?.coerceIn(0, 6) ?: 1
    val rawUnits = (config["unitCount"] ?: config["unitsPerGroup"] ?: "2").toIntOrNull()?.coerceIn(0, 8) ?: 2
    val xPerGroup = if (rawX == 0 && rawUnits == 0) 1 else rawX
    val unitsPerGroup = rawUnits

    var groups by remember(config) { mutableIntStateOf(defaultGroups) }
    var isExpanded by remember { mutableStateOf(false) }

    val innerExpr = buildString {
        if (xPerGroup > 0) append(if (xPerGroup == 1) "x" else "${xPerGroup}x")
        if (unitsPerGroup > 0) {
            if (isNotEmpty()) append(" + ")
            append(unitsPerGroup)
        }
    }
    val expandedExpr = buildString {
        val totalX = groups * xPerGroup
        val totalU = groups * unitsPerGroup
        if (totalX > 0) append(if (totalX == 1) "x" else "${totalX}x")
        if (totalU > 0) {
            if (isNotEmpty()) append(" + ")
            append(totalU)
        }
    }

    VisualHeaderRow(
        badge = "ALGEBRA TILES",
        statusText = if (groups > 1) "$groups($innerExpr) = $expandedExpr" else expandedExpr
    )

    Spacer(modifier = Modifier.height(10.dp))

    if (!isExpanded) {
        // Factored / Grouped View: Each row is one group of (xPerGroup + unitsPerGroup)
        Column(
            modifier = Modifier.fillMaxWidth(),
            verticalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            repeat(groups) { gIdx ->
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(12.dp))
                        .background(palette.subtleSurface)
                        .border(1.dp, palette.cardBorder, RoundedCornerShape(12.dp))
                        .padding(horizontal = 10.dp, vertical = 6.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Text(
                        text = "Group ${gIdx + 1}:",
                        style = MaterialTheme.typography.labelSmall,
                        color = palette.textMuted,
                        modifier = Modifier.width(54.dp)
                    )
                    repeat(xPerGroup) { XTilePill() }
                    repeat(unitsPerGroup) { UnitTileSquare() }
                }
            }
        }
    } else {
        // Expanded / Combined Like Terms View: All x-tiles together, all 1-tiles together!
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(14.dp))
                .background(palette.subtleSurface)
                .border(1.5.dp, palette.emerald.copy(alpha = 0.6f), RoundedCornerShape(14.dp))
                .padding(12.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            Text(
                text = "Like Terms Combined: ${groups * xPerGroup} x-tiles  +  ${groups * unitsPerGroup} unit tiles",
                style = MaterialTheme.typography.labelMedium,
                fontWeight = FontWeight.ExtraBold,
                color = palette.emerald
            )
            Row(
                horizontalArrangement = Arrangement.spacedBy(6.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                repeat((groups * xPerGroup).coerceAtMost(8)) { XTilePill() }
            }
            if (groups * unitsPerGroup > 0) {
                Row(
                    horizontalArrangement = Arrangement.spacedBy(5.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    repeat((groups * unitsPerGroup).coerceAtMost(12)) { UnitTileSquare() }
                    if (groups * unitsPerGroup > 12) {
                        Text("+${groups * unitsPerGroup - 12} more", style = MaterialTheme.typography.labelSmall, color = palette.textSecondary)
                    }
                }
            }
        }
    }

    Spacer(modifier = Modifier.height(10.dp))

    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            MiniTogglePill(
                text = "Grouped",
                selected = !isExpanded,
                accentColor = palette.cobalt,
                onClick = { isExpanded = false }
            )
            MiniTogglePill(
                text = "Distribute & Combine",
                selected = isExpanded,
                accentColor = palette.emerald,
                onClick = { isExpanded = true }
            )
        }
        Row(horizontalArrangement = Arrangement.spacedBy(4.dp), verticalAlignment = Alignment.CenterVertically) {
            Text("Groups:", style = MaterialTheme.typography.labelSmall, color = palette.textMuted)
            listOf(2, 3, 4).forEach { g ->
                MiniTogglePill(
                    text = "${g}×",
                    selected = groups == g,
                    accentColor = palette.purple,
                    onClick = { groups = g }
                )
            }
        }
    }
}

@Composable
private fun XTilePill() {
    Box(
        modifier = Modifier
            .width(44.dp)
            .height(26.dp)
            .clip(RoundedCornerShape(7.dp))
            .background(MiloTheme.colors.cobalt),
        contentAlignment = Alignment.Center
    ) {
        Text(
            text = "x",
            style = MaterialTheme.typography.labelMedium,
            fontWeight = FontWeight.ExtraBold,
            color = Color.White
        )
    }
}

@Composable
private fun UnitTileSquare() {
    Box(
        modifier = Modifier
            .size(24.dp)
            .clip(RoundedCornerShape(6.dp))
            .background(MiloTheme.colors.amber),
        contentAlignment = Alignment.Center
    ) {
        Text(
            text = "1",
            style = MaterialTheme.typography.labelSmall,
            fontWeight = FontWeight.ExtraBold,
            color = Color(0xFF0F172A)
        )
    }
}

// ============================================================================
// 5. BALANCE_SCALE: Equation Balance Beam ("Subtract / Divide Both Sides")
// ============================================================================
@Composable
private fun BalanceScaleVisual(config: Map<String, String>) {
    val palette = MiloTheme.colors
    val hasExplicitConfig = config.containsKey("leftX") || config.containsKey("leftA") || config.containsKey("rightB") || config.containsKey("rightConst")
    val initCoeff = (config["leftX"] ?: config["leftA"] ?: config["coeff"] ?: "2").toIntOrNull()?.coerceIn(1, 8) ?: 2
    val initAdd = (config["leftConst"] ?: config["add"] ?: if (hasExplicitConfig) "0" else "4").toIntOrNull()?.coerceIn(-20, 20) ?: 0
    val initRight = (config["rightConst"] ?: config["rightB"] ?: config["total"])?.toIntOrNull()?.coerceIn(1, 80)
        ?: (initCoeff * 3 + initAdd).coerceAtLeast(1)

    var curCoeff by remember(config) { mutableIntStateOf(initCoeff) }
    var curAdd by remember(config) { mutableIntStateOf(initAdd) }
    var curRight by remember(config) { mutableIntStateOf(initRight) }

    val solved = curCoeff == 1 && curAdd == 0
    val eqText = buildString {
        append(if (curCoeff == 1) "x" else "${curCoeff}x")
        when {
            curAdd > 0 -> append(" + $curAdd")
            curAdd < 0 -> append(" − ${abs(curAdd)}")
        }
        append(" = $curRight")
    }

    VisualHeaderRow(
        badge = "EQUATION BALANCE SCALE",
        statusText = if (solved) "Solved! $eqText" else eqText
    )

    Spacer(modifier = Modifier.height(8.dp))

    Canvas(
        modifier = Modifier
            .fillMaxWidth()
            .height(140.dp)
    ) {
        val w = size.width
        val h = size.height
        val cx = w * 0.5f
        val beamY = h * 0.56f

        // Base stand + fulcrum triangle
        drawRoundRect(
            color = palette.axisLine,
            topLeft = Offset(cx - 34.dp.toPx(), h - 12.dp.toPx()),
            size = Size(68.dp.toPx(), 8.dp.toPx()),
            cornerRadius = CornerRadius(4.dp.toPx(), 4.dp.toPx())
        )
        val pillar = Path().apply {
            moveTo(cx, beamY)
            lineTo(cx - 18.dp.toPx(), h - 12.dp.toPx())
            lineTo(cx + 18.dp.toPx(), h - 12.dp.toPx())
            close()
        }
        drawPath(pillar, if (solved) palette.emerald else palette.cobalt)

        // Balanced Horizontal Beam
        val leftPanX = w * 0.23f
        val rightPanX = w * 0.77f
        drawLine(
            color = if (solved) palette.emerald else palette.axisLine,
            start = Offset(leftPanX - 36.dp.toPx(), beamY),
            end = Offset(rightPanX + 36.dp.toPx(), beamY),
            strokeWidth = 5.dp.toPx(),
            cap = StrokeCap.Round
        )

        // Left & Right Pan Trays
        drawRoundRect(
            color = palette.cardBorder,
            topLeft = Offset(leftPanX - 54.dp.toPx(), beamY - 6.dp.toPx()),
            size = Size(108.dp.toPx(), 7.dp.toPx()),
            cornerRadius = CornerRadius(4.dp.toPx(), 4.dp.toPx())
        )
        drawRoundRect(
            color = palette.cardBorder,
            topLeft = Offset(rightPanX - 54.dp.toPx(), beamY - 6.dp.toPx()),
            size = Size(108.dp.toPx(), 7.dp.toPx()),
            cornerRadius = CornerRadius(4.dp.toPx(), 4.dp.toPx())
        )

        // Left Pan Contents: x boxes + unit weights
        val boxSize = 22.dp.toPx()
        for (i in 0 until curCoeff.coerceAtMost(4)) {
            val bx = leftPanX - 46.dp.toPx() + i * (boxSize + 4.dp.toPx())
            val by = beamY - 6.dp.toPx() - boxSize
            drawRoundRect(
                color = palette.cobalt,
                topLeft = Offset(bx, by),
                size = Size(boxSize, boxSize),
                cornerRadius = CornerRadius(5.dp.toPx(), 5.dp.toPx())
            )
        }
        val unitDotR = 6.5.dp.toPx()
        if (curAdd > 0) {
            for (u in 0 until curAdd.coerceAtMost(8)) {
                val col = u % 4
                val row = u / 4
                val ux = leftPanX - 36.dp.toPx() + col * 16.dp.toPx()
                val uy = beamY - 36.dp.toPx() - row * 15.dp.toPx()
                drawCircle(palette.amber, radius = unitDotR, center = Offset(ux, uy))
            }
        } else if (curAdd < 0) {
            for (u in 0 until abs(curAdd).coerceAtMost(6)) {
                val ux = leftPanX - 34.dp.toPx() + u * 15.dp.toPx()
                val uy = beamY - 38.dp.toPx()
                drawCircle(palette.coral, radius = unitDotR, center = Offset(ux, uy), style = Stroke(width = 2.5.dp.toPx()))
            }
        }

        // Right Pan Contents: unit weights stacked cleanly
        for (u in 0 until curRight.coerceAtMost(15)) {
            val col = u % 5
            val row = u / 5
            val ux = rightPanX - 36.dp.toPx() + col * 18.dp.toPx()
            val uy = beamY - 15.dp.toPx() - row * 16.dp.toPx()
            drawCircle(palette.amber, radius = unitDotR, center = Offset(ux, uy))
        }
    }

    // Interactive Equation Balance Controls
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        val canUndoConst = curAdd != 0
        val canDivide = curAdd == 0 && curCoeff > 1 && curRight % curCoeff == 0
        val constBtnLabel = when {
            curAdd > 0 -> "−$curAdd Both Sides"
            curAdd < 0 -> "+${abs(curAdd)} Both Sides"
            else -> "−0 Both Sides"
        }

        TactileButton(
            text = constBtnLabel,
            enabled = canUndoConst,
            containerColor = palette.cobalt,
            lipColor = palette.cobaltLip,
            cornerRadius = 12.dp,
            lipHeight = 3.dp,
            contentPadding = PaddingValues(horizontal = 10.dp, vertical = 9.dp),
            modifier = Modifier.weight(1f),
            onClick = {
                curRight -= curAdd
                curAdd = 0
            }
        )

        TactileButton(
            text = "÷$curCoeff Both Sides",
            enabled = canDivide,
            containerColor = palette.emerald,
            lipColor = palette.emeraldLip,
            cornerRadius = 12.dp,
            lipHeight = 3.dp,
            contentPadding = PaddingValues(horizontal = 10.dp, vertical = 9.dp),
            modifier = Modifier.weight(1f),
            onClick = {
                curRight /= curCoeff
                curCoeff = 1
            }
        )

        TactileButton(
            text = "Reset",
            enabled = curCoeff != initCoeff || curAdd != initAdd || curRight != initRight,
            containerColor = palette.subtleSurface,
            lipColor = palette.cardLip,
            borderColor = palette.cardBorder,
            contentColor = palette.textPrimary,
            cornerRadius = 12.dp,
            lipHeight = 3.dp,
            contentPadding = PaddingValues(horizontal = 12.dp, vertical = 9.dp),
            onClick = {
                curCoeff = initCoeff
                curAdd = initAdd
                curRight = initRight
            }
        )
    }
}

// ============================================================================
// 6. NUMBER_LINE_INEQUALITY: Interactive Number Line (-10..10) + Open/Closed & Ray
//    Also directly feeds QuestionKind.NUMBER_LINE_PICK!
// ============================================================================
@Composable
private fun NumberLineInequalityVisual(
    config: Map<String, String>,
    isAnswerInput: Boolean,
    isInequalityAnswer: Boolean,
    currentAnswer: String,
    onAnswerChanged: ((String) -> Unit)?
) {
    val palette = MiloTheme.colors
    val haptic = LocalHapticFeedback.current

    val defaultBoundary = (config["boundary"] ?: config["target"] ?: config["value"] ?: "2").toIntOrNull()?.coerceIn(-10, 10) ?: 2
    val defaultOp = config["operator"] ?: config["op"] ?: ">="

    var boundary by remember(config) { mutableIntStateOf(defaultBoundary) }
    var isClosed by remember(config) { mutableStateOf(defaultOp.contains("=") || defaultOp.contains("≤") || defaultOp.contains("≥")) }
    var shadeRight by remember(config) { mutableStateOf(!defaultOp.contains("<") && !defaultOp.contains("≤")) }
    var hasUserInteracted by remember(config) { mutableStateOf(false) }

    // Sync from currentAnswer if reset externally (e.g., next question)
    LaunchedEffect(currentAnswer, isAnswerInput) {
        if (isAnswerInput && currentAnswer.isBlank()) {
            hasUserInteracted = false
        }
    }

    fun emitSelection(newVal: Int, closed: Boolean, right: Boolean) {
        boundary = newVal.coerceIn(-10, 10)
        isClosed = closed
        shadeRight = right
        hasUserInteracted = true
        if (isAnswerInput && onAnswerChanged != null) {
            if (isInequalityAnswer) {
                val symbol = when {
                    right && closed -> ">="
                    right && !closed -> ">"
                    !right && closed -> "<="
                    else -> "<"
                }
                onAnswerChanged("x $symbol $boundary")
            } else {
                onAnswerChanged(boundary.toString())
            }
        }
    }

    val displaySymbol = when {
        shadeRight && isClosed -> "≥"
        shadeRight && !isClosed -> ">"
        !shadeRight && isClosed -> "≤"
        else -> "<"
    }

    val status = when {
        isAnswerInput && !hasUserInteracted && currentAnswer.isBlank() ->
            if (isInequalityAnswer) "Tap number line & choose circle/arrow!" else "Tap or drag on the number line!"
        isInequalityAnswer -> "Graphing: x $displaySymbol $boundary"
        else -> "Selected: $boundary"
    }

    VisualHeaderRow(
        badge = if (isAnswerInput) "TAP NUMBER LINE TO ANSWER" else "INEQUALITY NUMBER LINE",
        statusText = status
    )

    Spacer(modifier = Modifier.height(8.dp))

    val textPaint = rememberAxisPaint(palette.textSecondary)

    Canvas(
        modifier = Modifier
            .fillMaxWidth()
            .height(92.dp)
            .pointerInput(isInequalityAnswer, isClosed, shadeRight) {
                detectTapGestures { offset ->
                    val pad = 22.dp.toPx()
                    val usable = (size.width - pad * 2).coerceAtLeast(1f)
                    val ratio = ((offset.x - pad) / usable).coerceIn(0f, 1f)
                    val picked = (-10f + ratio * 20f).roundToInt().coerceIn(-10, 10)
                    haptic.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                    emitSelection(picked, isClosed, shadeRight)
                }
            }
            .pointerInput(isInequalityAnswer, isClosed, shadeRight) {
                detectDragGestures { change, _ ->
                    change.consume()
                    val pad = 22.dp.toPx()
                    val usable = (size.width - pad * 2).coerceAtLeast(1f)
                    val ratio = ((change.position.x - pad) / usable).coerceIn(0f, 1f)
                    val picked = (-10f + ratio * 20f).roundToInt().coerceIn(-10, 10)
                    if (picked != boundary) {
                        haptic.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                        emitSelection(picked, isClosed, shadeRight)
                    }
                }
            }
    ) {
        val pad = 22.dp.toPx()
        val rightEnd = size.width - pad
        val usable = (rightEnd - pad).coerceAtLeast(1f)
        val cy = size.height * 0.45f

        fun xAt(n: Int): Float = pad + ((n + 10) / 20f) * usable

        // Base number line
        drawLine(
            color = palette.axisLine,
            start = Offset(pad - 10.dp.toPx(), cy),
            end = Offset(rightEnd + 10.dp.toPx(), cy),
            strokeWidth = 3.dp.toPx(),
            cap = StrokeCap.Round
        )

        // Ticks -10..10
        for (n in -10..10) {
            val tx = xAt(n)
            val isMajor = n % 5 == 0 || n == 0
            val tickH = if (isMajor) 9.dp.toPx() else 5.dp.toPx()
            drawLine(
                color = if (n == 0) palette.textPrimary else palette.axisLine,
                start = Offset(tx, cy - tickH),
                end = Offset(tx, cy + tickH),
                strokeWidth = if (isMajor) 2.5.dp.toPx() else 1.5.dp.toPx()
            )
            if (n % 2 == 0) {
                drawContext.canvas.nativeCanvas.drawText(
                    n.toString(),
                    tx,
                    cy + 24.dp.toPx(),
                    textPaint
                )
            }
        }

        val bx = xAt(boundary)
        if (isInequalityAnswer) {
            // Shaded Inequality Ray
            val rayEnd = if (shadeRight) rightEnd + 12.dp.toPx() else pad - 12.dp.toPx()
            drawLine(
                color = palette.cobalt,
                start = Offset(bx, cy),
                end = Offset(rayEnd, cy),
                strokeWidth = 6.dp.toPx(),
                cap = StrokeCap.Round
            )
            // Arrowhead on ray
            val dir = if (shadeRight) -1f else 1f
            val arrowPath = Path().apply {
                moveTo(rayEnd, cy)
                lineTo(rayEnd + dir * 11.dp.toPx(), cy - 7.dp.toPx())
                lineTo(rayEnd + dir * 11.dp.toPx(), cy + 7.dp.toPx())
                close()
            }
            drawPath(arrowPath, palette.cobalt)
        }

        // Boundary Circle (Closed solid vs Open hollow)
        if (!isInequalityAnswer || isClosed) {
            drawCircle(
                color = palette.cobalt,
                radius = 9.dp.toPx(),
                center = Offset(bx, cy)
            )
        } else {
            drawCircle(
                color = palette.cardSurface,
                radius = 9.dp.toPx(),
                center = Offset(bx, cy)
            )
            drawCircle(
                color = palette.cobalt,
                radius = 9.dp.toPx(),
                center = Offset(bx, cy),
                style = Stroke(width = 3.5.dp.toPx())
            )
        }
    }

    if (isInequalityAnswer) {
        Spacer(modifier = Modifier.height(6.dp))
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            MiniTogglePill(
                text = "○ Open (<, >)",
                selected = !isClosed,
                accentColor = palette.cobalt,
                modifier = Modifier.weight(1f),
                onClick = { emitSelection(boundary, closed = false, right = shadeRight) }
            )
            MiniTogglePill(
                text = "● Closed (≤, ≥)",
                selected = isClosed,
                accentColor = palette.cobalt,
                modifier = Modifier.weight(1f),
                onClick = { emitSelection(boundary, closed = true, right = shadeRight) }
            )
        }
        Spacer(modifier = Modifier.height(6.dp))
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            MiniTogglePill(
                text = "← Shade Left",
                selected = !shadeRight,
                accentColor = palette.emerald,
                modifier = Modifier.weight(1f),
                onClick = { emitSelection(boundary, closed = isClosed, right = false) }
            )
            MiniTogglePill(
                text = "Shade Right →",
                selected = shadeRight,
                accentColor = palette.emerald,
                modifier = Modifier.weight(1f),
                onClick = { emitSelection(boundary, closed = isClosed, right = true) }
            )
        }
    }
}

// ============================================================================
// 7. POLYGON_NET: Unfolding 3D Rectangular Prism Net Slider (0% <-> 100%)
// ============================================================================
@Composable
private fun PolygonNetVisual(config: Map<String, String>) {
    val palette = MiloTheme.colors
    val l = (config["length"] ?: config["l"] ?: "5").toFloatOrNull() ?: 5f
    val w = (config["width"] ?: config["w"] ?: "3").toFloatOrNull() ?: 3f
    val h = (config["height"] ?: config["h"] ?: "4").toFloatOrNull() ?: 4f

    var unfold by remember { mutableFloatStateOf(0.85f) }
    val surfaceArea = 2f * (l * w + l * h + w * h)
    val volume = l * w * h

    VisualHeaderRow(
        badge = "3D PRISM NET UNFOLD",
        statusText = "SA = ${fmtNum(surfaceArea)} sq units | V = ${fmtNum(volume)}"
    )

    Spacer(modifier = Modifier.height(8.dp))

    Canvas(
        modifier = Modifier
            .fillMaxWidth()
            .height(165.dp)
    ) {
        val cx = size.width * 0.48f
        val cy = size.height * 0.50f
        val unitPx = (min(size.width, size.height) / 13.5f).coerceAtLeast(8f)

        val bw = l * unitPx
        val bh = h * unitPx
        val bd = w * unitPx

        // Center Front/Base face
        val frontRectTopLeft = Offset(cx - bw / 2f, cy - bh / 2f)
        drawRoundRect(
            color = palette.cobalt.copy(alpha = 0.85f),
            topLeft = frontRectTopLeft,
            size = Size(bw, bh),
            cornerRadius = CornerRadius(4f, 4f)
        )

        // Spread factor as net unfolds from 0f (folded) -> 1f (flat cross net)
        val spread = unfold.coerceIn(0f, 1f)

        // Top & Bottom flaps (l x w)
        val flapH = bd * (0.45f + 0.55f * spread)
        val skew = bd * 0.35f * (1f - spread)

        // Top face
        val topPath = Path().apply {
            moveTo(frontRectTopLeft.x, frontRectTopLeft.y)
            lineTo(frontRectTopLeft.x + bw, frontRectTopLeft.y)
            lineTo(frontRectTopLeft.x + bw + skew, frontRectTopLeft.y - flapH)
            lineTo(frontRectTopLeft.x + skew, frontRectTopLeft.y - flapH)
            close()
        }
        drawPath(topPath, palette.emerald.copy(alpha = 0.82f))

        // Bottom face (visible as net unfolds)
        if (spread > 0.12f) {
            drawRoundRect(
                color = palette.emerald.copy(alpha = 0.72f * spread),
                topLeft = Offset(frontRectTopLeft.x, frontRectTopLeft.y + bh + 2f),
                size = Size(bw, bd * spread),
                cornerRadius = CornerRadius(4f, 4f)
            )
        }

        // Right Side face (w x h)
        val rightPath = Path().apply {
            moveTo(frontRectTopLeft.x + bw, frontRectTopLeft.y)
            lineTo(frontRectTopLeft.x + bw + bd * (0.45f + 0.55f * spread), frontRectTopLeft.y - skew)
            lineTo(frontRectTopLeft.x + bw + bd * (0.45f + 0.55f * spread), frontRectTopLeft.y + bh - skew)
            lineTo(frontRectTopLeft.x + bw, frontRectTopLeft.y + bh)
            close()
        }
        drawPath(rightPath, palette.amber.copy(alpha = 0.88f))

        // Left Side face + Far Back face when unfolding
        if (spread > 0.15f) {
            val sideW = bd * spread
            drawRoundRect(
                color = palette.amber.copy(alpha = 0.80f * spread),
                topLeft = Offset(frontRectTopLeft.x - sideW - 2f, frontRectTopLeft.y),
                size = Size(sideW, bh),
                cornerRadius = CornerRadius(4f, 4f)
            )
            drawRoundRect(
                color = palette.cobalt.copy(alpha = 0.65f * spread),
                topLeft = Offset(frontRectTopLeft.x + bw + bd * spread + 4f, frontRectTopLeft.y),
                size = Size(bw * spread, bh),
                cornerRadius = CornerRadius(4f, 4f)
            )
        }
    }

    Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text("3D Box", style = MaterialTheme.typography.labelSmall, color = palette.textMuted)
        Slider(
            value = unfold,
            onValueChange = { unfold = it },
            valueRange = 0f..1f,
            colors = SliderDefaults.colors(
                thumbColor = palette.cobalt,
                activeTrackColor = palette.emerald
            ),
            modifier = Modifier
                .weight(1f)
                .padding(horizontal = 8.dp)
        )
        Text("Flat Net", style = MaterialTheme.typography.labelSmall, color = palette.textMuted)
    }

    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        LegendChip("Front/Back: 2(${fmtNum(l)}×${fmtNum(h)})", palette.cobalt)
        LegendChip("Top/Bot: 2(${fmtNum(l)}×${fmtNum(w)})", palette.emerald)
        LegendChip("Sides: 2(${fmtNum(w)}×${fmtNum(h)})", palette.amber)
    }
}

// ============================================================================
// 8. INTEGER_NUMBER_LINE: Opposites (-x) & Absolute Value Distance |x| from 0
// ============================================================================
@Composable
private fun IntegerNumberLineVisual(
    config: Map<String, String>,
    isAnswerInput: Boolean,
    currentAnswer: String,
    onAnswerChanged: ((String) -> Unit)?
) {
    val palette = MiloTheme.colors
    val defaultVal = (config["value"] ?: config["x"] ?: config["number"] ?: "-6").toFloatOrNull()?.coerceIn(-10f, 10f) ?: -6f
    var xVal by remember(config) { mutableFloatStateOf(defaultVal) }

    val opposite = -xVal
    val absDist = abs(xVal)

    VisualHeaderRow(
        badge = "OPPOSITES & ABSOLUTE VALUE",
        statusText = "x = ${fmtNum(xVal)}  |  Opposite = ${fmtNum(opposite)}  |  |x| = ${fmtNum(absDist)}"
    )

    Spacer(modifier = Modifier.height(8.dp))

    val textPaint = rememberAxisPaint(palette.textSecondary)

    Canvas(
        modifier = Modifier
            .fillMaxWidth()
            .height(96.dp)
            .pointerInput(isAnswerInput) {
                detectTapGestures { offset ->
                    val pad = 22.dp.toPx()
                    val usable = (size.width - pad * 2).coerceAtLeast(1f)
                    val ratio = ((offset.x - pad) / usable).coerceIn(0f, 1f)
                    val snapped = ((-10f + ratio * 20f) * 2f).roundToInt() / 2f
                    xVal = snapped
                    if (isAnswerInput && onAnswerChanged != null) {
                        onAnswerChanged(fmtNum(snapped))
                    }
                }
            }
    ) {
        val pad = 22.dp.toPx()
        val rightEnd = size.width - pad
        val usable = (rightEnd - pad).coerceAtLeast(1f)
        val cy = size.height * 0.56f

        fun xAt(v: Float): Float = pad + ((v + 10f) / 20f) * usable

        // Distance arch from 0 to x showing |x|
        val zeroX = xAt(0f)
        val curX = xAt(xVal)
        val oppX = xAt(opposite)

        if (absDist > 0.1f) {
            drawLine(
                color = palette.emerald,
                start = Offset(min(zeroX, curX), cy - 22.dp.toPx()),
                end = Offset(max(zeroX, curX), cy - 22.dp.toPx()),
                strokeWidth = 4.dp.toPx(),
                cap = StrokeCap.Round
            )
            drawLine(palette.emerald, Offset(zeroX, cy - 27.dp.toPx()), Offset(zeroX, cy - 15.dp.toPx()), strokeWidth = 2.5.dp.toPx())
            drawLine(palette.emerald, Offset(curX, cy - 27.dp.toPx()), Offset(curX, cy - 15.dp.toPx()), strokeWidth = 2.5.dp.toPx())
        }

        // Number line
        drawLine(
            color = palette.axisLine,
            start = Offset(pad - 8.dp.toPx(), cy),
            end = Offset(rightEnd + 8.dp.toPx(), cy),
            strokeWidth = 3.dp.toPx(),
            cap = StrokeCap.Round
        )

        for (n in -10..10) {
            val tx = xAt(n.toFloat())
            val major = n % 5 == 0
            drawLine(
                color = if (n == 0) palette.textPrimary else palette.axisLine,
                start = Offset(tx, cy - (if (major) 9.dp.toPx() else 4.dp.toPx())),
                end = Offset(tx, cy + (if (major) 9.dp.toPx() else 4.dp.toPx())),
                strokeWidth = if (major) 2.5.dp.toPx() else 1.5.dp.toPx()
            )
            if (n % 2 == 0) {
                drawContext.canvas.nativeCanvas.drawText(n.toString(), tx, cy + 24.dp.toPx(), textPaint)
            }
        }

        // Opposite point (-x)
        if (absDist > 0.1f) {
            drawCircle(
                color = palette.purple,
                radius = 7.5.dp.toPx(),
                center = Offset(oppX, cy)
            )
        }

        // Primary draggable point (x)
        drawCircle(
            color = palette.cobalt,
            radius = 9.5.dp.toPx(),
            center = Offset(curX, cy)
        )
    }

    Slider(
        value = xVal,
        onValueChange = { raw ->
            val snapped = (raw * 2f).roundToInt() / 2f
            xVal = snapped
            if (isAnswerInput && onAnswerChanged != null) {
                onAnswerChanged(fmtNum(snapped))
            }
        },
        valueRange = -10f..10f,
        colors = SliderDefaults.colors(
            thumbColor = palette.cobalt,
            activeTrackColor = palette.emerald
        ),
        modifier = Modifier.fillMaxWidth()
    )

    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        LegendChip("Point x = ${fmtNum(xVal)}", palette.cobalt)
        LegendChip("Opposite -x = ${fmtNum(opposite)}", palette.purple)
        LegendChip("Distance |x| = ${fmtNum(absDist)}", palette.emerald)
    }
}

// ============================================================================
// 9. COORDINATE_PLANE: 4-Quadrant (-10..10) Interactive Grid & Reflection Tool
//    Directly feeds QuestionKind.COORDINATE_TAP ("x,y")!
// ============================================================================
@Composable
private fun CoordinatePlaneVisual(
    config: Map<String, String>,
    isAnswerInput: Boolean,
    currentAnswer: String,
    onAnswerChanged: ((String) -> Unit)?
) {
    val palette = MiloTheme.colors
    val haptic = LocalHapticFeedback.current
    val snapHalf = config["step"] == "0.5"

    val defaultX = (config["targetX"] ?: config["x"] ?: "3").toFloatOrNull()?.coerceIn(-10f, 10f) ?: 3f
    val defaultY = (config["targetY"] ?: config["y"] ?: "4").toFloatOrNull()?.coerceIn(-10f, 10f) ?: 4f

    var selectedPoint by remember(config, isAnswerInput) {
        mutableStateOf<Pair<Float, Float>?>(if (isAnswerInput) null else Pair(defaultX, defaultY))
    }
    var reflectMode by remember(config) {
        mutableStateOf(config["reflectAxis"] ?: config["reflect"] ?: "none") // "none", "x", "y"
    }

    // Parse external answer state when navigating between questions
    LaunchedEffect(currentAnswer, isAnswerInput) {
        if (isAnswerInput) {
            if (currentAnswer.isBlank()) {
                selectedPoint = null
            } else {
                val parts = currentAnswer.removePrefix("(").removeSuffix(")").split(",")
                if (parts.size == 2) {
                    val px = parts[0].trim().toFloatOrNull()
                    val py = parts[1].trim().toFloatOrNull()
                    if (px != null && py != null) {
                        selectedPoint = Pair(px, py)
                    }
                }
            }
        }
    }

    fun snapCoord(raw: Float): Float {
        val clamped = raw.coerceIn(-10f, 10f)
        return if (snapHalf) (clamped * 2f).roundToInt() / 2f else clamped.roundToInt().toFloat()
    }

    fun updateTappedPoint(px: Float, py: Float, boxW: Float, boxH: Float) {
        val pad = 18f
        val gw = (boxW - pad * 2f).coerceAtLeast(1f)
        val gh = (boxH - pad * 2f).coerceAtLeast(1f)
        val mathX = snapCoord(-10f + ((px - pad) / gw) * 20f)
        val mathY = snapCoord(10f - ((py - pad) / gh) * 20f)
        val next = Pair(mathX, mathY)
        if (next != selectedPoint) {
            haptic.performHapticFeedback(HapticFeedbackType.TextHandleMove)
            selectedPoint = next
            if (isAnswerInput && onAnswerChanged != null) {
                onAnswerChanged("${fmtNum(mathX)},${fmtNum(mathY)}")
            }
        }
    }

    val pt = selectedPoint
    val quadrantLabel = if (pt == null) {
        "Tap anywhere on the grid!"
    } else {
        val (x, y) = pt
        val q = when {
            x == 0f && y == 0f -> "Origin"
            x == 0f -> "y-Axis"
            y == 0f -> "x-Axis"
            x > 0f && y > 0f -> "Quadrant I"
            x < 0f && y > 0f -> "Quadrant II"
            x < 0f && y < 0f -> "Quadrant III"
            else -> "Quadrant IV"
        }
        "(${fmtNum(x)}, ${fmtNum(y)}) • $q"
    }

    VisualHeaderRow(
        badge = if (isAnswerInput) "TAP COORDINATE PLANE" else "4-QUADRANT COORDINATE GRID",
        statusText = quadrantLabel
    )

    Spacer(modifier = Modifier.height(8.dp))

    val axisPaint = rememberAxisPaint(palette.textMuted)
    val quadPaint = rememberAxisPaint(palette.textMuted.copy(alpha = 0.65f))

    Box(
        modifier = Modifier.fillMaxWidth(),
        contentAlignment = Alignment.Center
    ) {
        Canvas(
            modifier = Modifier
                .fillMaxWidth()
                .aspectRatio(1f)
                .clip(RoundedCornerShape(14.dp))
                .background(palette.subtleSurface)
                .border(1.5.dp, palette.cardBorder, RoundedCornerShape(14.dp))
                .pointerInput(snapHalf, isAnswerInput) {
                    detectTapGestures { pos ->
                        updateTappedPoint(pos.x, pos.y, size.width.toFloat(), size.height.toFloat())
                    }
                }
                .pointerInput(snapHalf, isAnswerInput) {
                    detectDragGestures { change, _ ->
                        change.consume()
                        updateTappedPoint(change.position.x, change.position.y, size.width.toFloat(), size.height.toFloat())
                    }
                }
        ) {
            val pad = 18f
            val gw = (size.width - pad * 2f).coerceAtLeast(1f)
            val gh = (size.height - pad * 2f).coerceAtLeast(1f)

            fun sx(mathX: Float): Float = pad + ((mathX + 10f) / 20f) * gw
            fun sy(mathY: Float): Float = pad + ((10f - mathY) / 20f) * gh

            // Grid lines -10..10
            for (i in -10..10) {
                val xPos = sx(i.toFloat())
                val yPos = sy(i.toFloat())
                val isMajor = i % 5 == 0
                val stroke = if (i == 0) 2.6.dp.toPx() else if (isMajor) 1.4.dp.toPx() else 0.8.dp.toPx()
                val col = if (i == 0) palette.axisLine else palette.gridLine

                drawLine(col, Offset(xPos, pad), Offset(xPos, size.height - pad), strokeWidth = stroke)
                drawLine(col, Offset(pad, yPos), Offset(size.width - pad, yPos), strokeWidth = stroke)

                if (i != 0 && i % 5 == 0) {
                    drawContext.canvas.nativeCanvas.drawText(i.toString(), xPos, sy(0f) + 14.dp.toPx(), axisPaint)
                    drawContext.canvas.nativeCanvas.drawText(i.toString(), sx(0f) - 13.dp.toPx(), yPos + 4.dp.toPx(), axisPaint)
                }
            }

            // Quadrant Watermarks
            drawContext.canvas.nativeCanvas.drawText("QI (+,+)", sx(6.5f), sy(8.5f), quadPaint)
            drawContext.canvas.nativeCanvas.drawText("QII (-,+)", sx(-6.5f), sy(8.5f), quadPaint)
            drawContext.canvas.nativeCanvas.drawText("QIII (-,-)", sx(-6.5f), sy(-8.8f), quadPaint)
            drawContext.canvas.nativeCanvas.drawText("QIV (+,-)", sx(6.5f), sy(-8.8f), quadPaint)

            // Draw Reference Point in exploration mode if config provides refX/refY
            val refX = config["refX"]?.toFloatOrNull()
            val refY = config["refY"]?.toFloatOrNull()
            if (refX != null && refY != null) {
                drawCircle(
                    color = palette.amber,
                    radius = 7.dp.toPx(),
                    center = Offset(sx(refX), sy(refY))
                )
            }

            // Selected Point + Crosshairs + Optional Reflection
            if (pt != null) {
                val px = sx(pt.first)
                val py = sy(pt.second)
                val dash = PathEffect.dashPathEffect(floatArrayOf(8f, 6f))
                drawLine(palette.cobalt.copy(alpha = 0.55f), Offset(px, sy(0f)), Offset(px, py), strokeWidth = 1.8.dp.toPx(), pathEffect = dash)
                drawLine(palette.cobalt.copy(alpha = 0.55f), Offset(sx(0f), py), Offset(px, py), strokeWidth = 1.8.dp.toPx(), pathEffect = dash)

                drawCircle(Color.White, radius = 9.5.dp.toPx(), center = Offset(px, py))
                drawCircle(palette.cobalt, radius = 7.5.dp.toPx(), center = Offset(px, py))

                if (!isAnswerInput && reflectMode != "none") {
                    val rx = if (reflectMode == "y") -pt.first else pt.first
                    val ry = if (reflectMode == "x") -pt.second else pt.second
                    val rpx = sx(rx)
                    val rpy = sy(ry)
                    drawLine(palette.emerald, Offset(px, py), Offset(rpx, rpy), strokeWidth = 2.dp.toPx(), pathEffect = dash)
                    drawCircle(Color.White, radius = 8.5.dp.toPx(), center = Offset(rpx, rpy))
                    drawCircle(palette.emerald, radius = 6.5.dp.toPx(), center = Offset(rpx, rpy))
                }
            }
        }
    }

    if (!isAnswerInput) {
        Spacer(modifier = Modifier.height(8.dp))
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(6.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text("Reflect:", style = MaterialTheme.typography.labelSmall, color = palette.textSecondary)
            MiniTogglePill("Off", selected = reflectMode == "none", accentColor = palette.cobalt) { reflectMode = "none" }
            MiniTogglePill("Across x-Axis", selected = reflectMode == "x", accentColor = palette.emerald) { reflectMode = "x" }
            MiniTogglePill("Across y-Axis", selected = reflectMode == "y", accentColor = palette.emerald) { reflectMode = "y" }
        }
    }
}

// ============================================================================
// Shared Compact Visual Helpers
// ============================================================================
@Composable
private fun VisualHeaderRow(badge: String, statusText: String) {
    val palette = MiloTheme.colors
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Surface(
            shape = CircleShape,
            color = palette.cobaltSoft
        ) {
            Text(
                text = badge,
                style = MaterialTheme.typography.labelSmall,
                fontWeight = FontWeight.ExtraBold,
                color = palette.cobalt,
                modifier = Modifier.padding(horizontal = 9.dp, vertical = 3.dp)
            )
        }
        Spacer(modifier = Modifier.width(8.dp))
        Text(
            text = statusText,
            style = MaterialTheme.typography.labelMedium,
            fontWeight = FontWeight.ExtraBold,
            color = palette.textPrimary,
            textAlign = TextAlign.End
        )
    }
}

@Composable
private fun MiniTogglePill(
    text: String,
    selected: Boolean,
    accentColor: Color,
    modifier: Modifier = Modifier,
    onClick: () -> Unit
) {
    val palette = MiloTheme.colors
    Surface(
        modifier = modifier
            .clip(RoundedCornerShape(10.dp))
            .clickable { onClick() },
        shape = RoundedCornerShape(10.dp),
        color = if (selected) accentColor else palette.subtleSurface,
        border = BorderStroke(1.5.dp, if (selected) accentColor else palette.cardBorder)
    ) {
        Text(
            text = text,
            style = MaterialTheme.typography.labelSmall,
            fontWeight = FontWeight.ExtraBold,
            color = if (selected) Color.White else palette.textSecondary,
            textAlign = TextAlign.Center,
            modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp)
        )
    }
}

@Composable
private fun LegendChip(text: String, accent: Color) {
    Row(verticalAlignment = Alignment.CenterVertically) {
        Box(
            modifier = Modifier
                .size(8.dp)
                .clip(CircleShape)
                .background(accent)
        )
        Spacer(modifier = Modifier.width(4.dp))
        Text(
            text = text,
            style = MaterialTheme.typography.labelSmall,
            fontWeight = FontWeight.SemiBold,
            color = MiloTheme.colors.textSecondary
        )
    }
}

@Composable
private fun rememberAxisPaint(color: Color): android.graphics.Paint {
    val argb = color.toArgb()
    return remember(argb) {
        android.graphics.Paint().apply {
            isAntiAlias = true
            this.color = argb
            textSize = 26f
            textAlign = android.graphics.Paint.Align.CENTER
            isFakeBoldText = true
        }
    }
}

private fun fmtNum(v: Float): String {
    val rounded = v.roundToInt()
    return if (abs(v - rounded) < 0.01f) {
        rounded.toString()
    } else {
        String.format(Locale.US, "%.1f", v).trimEnd('0').trimEnd('.')
    }
}
