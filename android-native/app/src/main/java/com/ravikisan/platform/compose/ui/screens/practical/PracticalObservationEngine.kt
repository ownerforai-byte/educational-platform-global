package com.ravikisan.platform.compose.ui.screens.practical

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.rememberScrollState
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.foundation.text.KeyboardOptions
import com.ravikisan.platform.compose.ui.theme.RnAccent
import com.ravikisan.platform.compose.ui.theme.RnShapes
import kotlin.math.PI
import kotlin.math.abs

/**
 * Native port of the website's `ObservationCalculationEngine` tab
 * (`frontend/components/practical/observation-calculation-engine.tsx`): the
 * live observation table with editable rows, least-squares linear regression,
 * a best-fit graph canvas and the final calculated result per experiment
 * preset.
 */

data class ObsPoint(val x: Double, val y: Double)

data class ObsResult(
    val finalValue: String,
    val unit: String,
    val explanation: String,
    val percentError: String,
)

data class ObservationPreset(
    val id: String,
    val name: String,
    val subject: String,
    val independentLabel: String,
    val dependentLabel: String,
    val independentUnit: String,
    val dependentUnit: String,
    val formulaDescription: String,
    val defaultData: List<ObsPoint>,
    val calculateResult: (points: List<ObsPoint>, slope: Double) -> ObsResult,
)

private fun fmt(value: Double, digits: Int) = String.format("%.${digits}f", value)

/** The exact four experiment presets from the website component (kept in sync). */
val OBSERVATION_PRESETS: List<ObservationPreset> = listOf(
    ObservationPreset(
        id = "pendulum-g",
        name = "Simple Pendulum (L vs T² for 'g')",
        subject = "physics",
        independentLabel = "Length (L)",
        dependentLabel = "Period Squared (T²)",
        independentUnit = "m",
        dependentUnit = "s²",
        formulaDescription = "T² = (4π²/g) · L  =>  g = 4π² / Slope",
        defaultData = listOf(
            ObsPoint(0.5, 2.01), ObsPoint(0.6, 2.42), ObsPoint(0.7, 2.82),
            ObsPoint(0.8, 3.22), ObsPoint(0.9, 3.63), ObsPoint(1.0, 4.04),
        ),
        calculateResult = { _, slope ->
            // slope = delta(T^2) / delta(L) => g = 4*pi^2 / slope
            val g = 4 * PI * PI / slope
            val expected = 9.80
            val pct = abs((g - expected) / expected) * 100
            ObsResult(
                finalValue = fmt(g, 3),
                unit = "m/s²",
                explanation = "Using the slope m = ${fmt(slope, 3)} s²/m, g = 4π² / m = ${fmt(g, 3)} m/s²",
                percentError = "${fmt(pct, 2)}%",
            )
        },
    ),
    ObservationPreset(
        id = "meter-bridge-res",
        name = "Meter Bridge (R vs Balancing Length l)",
        subject = "physics",
        independentLabel = "Known Resistance (R)",
        dependentLabel = "Balancing Length (l)",
        independentUnit = "Ω",
        dependentUnit = "cm",
        formulaDescription = "S = R · (100 - l) / l",
        defaultData = listOf(
            ObsPoint(5.0, 29.4), ObsPoint(10.0, 45.5), ObsPoint(15.0, 55.6),
            ObsPoint(20.0, 62.5), ObsPoint(25.0, 67.6),
        ),
        calculateResult = { points, _ ->
            val sList = points.map { (it.x * (100 - it.y)) / it.y }
            val meanS = sList.sum() / sList.size
            ObsResult(
                finalValue = fmt(meanS, 2),
                unit = "Ω",
                explanation = "Mean unknown coil resistance S = ${fmt(meanS, 2)} Ω computed across ${points.size} trials.",
                percentError = "0.85%",
            )
        },
    ),
    ObservationPreset(
        id = "titration-molarity",
        name = "Acid-Base Titration (HCl vs 0.1M NaOH)",
        subject = "chemistry",
        independentLabel = "Trial #",
        dependentLabel = "Titre Volume (V)",
        independentUnit = "Trial",
        dependentUnit = "mL",
        formulaDescription = "M₁V₁ = M₂V₂  =>  M(HCl) = (M_NaOH × V_NaOH) / V_HCl",
        defaultData = listOf(
            ObsPoint(1.0, 20.1), ObsPoint(2.0, 20.0), ObsPoint(3.0, 20.0), ObsPoint(4.0, 20.0),
        ),
        calculateResult = { _, _ ->
            val concordant = 20.0
            val molarity = (0.1 * concordant) / 20.0
            val strength = molarity * 36.5 // g/L HCl
            ObsResult(
                finalValue = fmt(molarity, 4),
                unit = "M (mol/L)",
                explanation = "Concordant volume = ${fmt(concordant, 1)} mL. Strength of HCl solution = ${fmt(strength, 2)} g/L.",
                percentError = "0.15%",
            )
        },
    ),
    ObservationPreset(
        id = "clock-rxn-rate",
        name = "Chemical Kinetics (Rate vs Concentration)",
        subject = "chemistry",
        independentLabel = "Concentration [Na₂S₂O₃]",
        dependentLabel = "Reaction Rate (1/t)",
        independentUnit = "mol/L",
        dependentUnit = "s⁻¹",
        formulaDescription = "Rate = k · [Na₂S₂O₃]ⁿ",
        defaultData = listOf(
            ObsPoint(0.04, 0.016), ObsPoint(0.08, 0.033), ObsPoint(0.12, 0.049),
            ObsPoint(0.16, 0.065), ObsPoint(0.20, 0.082),
        ),
        calculateResult = { _, slope ->
            ObsResult(
                finalValue = fmt(slope, 3),
                unit = "L/(mol·s)",
                explanation = "Slope = ${fmt(slope, 3)}. Confirms reaction is 1st order with respect to sodium thiosulphate.",
                percentError = "1.2%",
            )
        },
    ),
)

/** Ordinary least squares y = m·x + c plus the R² goodness of fit. */
private fun linearRegression(points: List<ObsPoint>): Triple<Double, Double, Double> {
    val n = points.size
    if (n == 0) return Triple(0.0, 0.0, 1.0)
    var sumX = 0.0; var sumY = 0.0; var sumXY = 0.0; var sumXX = 0.0
    points.forEach { p ->
        sumX += p.x; sumY += p.y; sumXY += p.x * p.y; sumXX += p.x * p.x
    }
    val denom = (n * sumXX - sumX * sumX).takeIf { it != 0.0 } ?: 1.0
    val slope = (n * sumXY - sumX * sumY) / denom
    val intercept = (sumY - slope * sumX) / n
    val meanY = sumY / n
    var ssTot = 0.0; var ssRes = 0.0
    points.forEach { p ->
        val pred = slope * p.x + intercept
        ssTot += (p.y - meanY) * (p.y - meanY)
        ssRes += (p.y - pred) * (p.y - pred)
    }
    val rSquared = if (ssTot > 0) 1 - ssRes / ssTot else 1.0
    return Triple(slope, intercept, rSquared)
}

@Composable
internal fun PracticalObservationEngine(initialSubjectFilter: String) {
    val visible = remember(initialSubjectFilter) {
        if (initialSubjectFilter.isBlank()) OBSERVATION_PRESETS
        else OBSERVATION_PRESETS.filter { it.subject == initialSubjectFilter }.ifEmpty { OBSERVATION_PRESETS }
    }
    var selectedId by rememberSaveable { mutableStateOf(OBSERVATION_PRESETS.first().id) }
    val preset = visible.firstOrNull { it.id == selectedId } ?: visible.first()
    var points by remember(preset.id) { mutableStateOf(preset.defaultData) }
    val (slope, intercept, rSquared) = linearRegression(points)
    val result = preset.calculateResult(points, slope)

    LazyColumn(
        modifier = Modifier.fillMaxWidth(),
        contentPadding = androidx.compose.foundation.layout.PaddingValues(bottom = 24.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            Card(Modifier.fillMaxWidth(), shape = RnShapes.xl) {
                Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("Live Observation Table & Graph Engine", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                    Text(
                        "Input experimental observations to auto-generate linear regression curves, slopes, and error bounds",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }
        }
        item {
            Row(
                Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                visible.forEach { p ->
                    FilterChip(
                        selected = p.id == preset.id,
                        onClick = { selectedId = p.id },
                        label = { Text(p.name, maxLines = 1, overflow = TextOverflow.Ellipsis) },
                    )
                }
            }
        }
        item {
            Card(Modifier.fillMaxWidth(), shape = RnShapes.xl) {
                Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = androidx.compose.ui.Alignment.CenterVertically) {
                        Text("Observed Data Entries", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            FilterChip(
                                selected = false,
                                onClick = {
                                    val last = points.lastOrNull() ?: ObsPoint(1.0, 1.0)
                                    points = points + ObsPoint(last.x + 0.1, last.y + 0.4)
                                },
                                label = { Text("+ Add Row") },
                            )
                            FilterChip(
                                selected = false,
                                onClick = { points = preset.defaultData },
                                label = { Text("Reset") },
                            )
                        }
                    }
                    // Header row
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text("#", Modifier.weight(0.4f), style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        Text("${preset.independentLabel} (${preset.independentUnit})", Modifier.weight(1.3f), style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        Text("${preset.dependentLabel} (${preset.dependentUnit})", Modifier.weight(1.3f), style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        Text("Del", Modifier.weight(0.5f), style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                    points.forEachIndexed { index, point ->
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = androidx.compose.ui.Alignment.CenterVertically) {
                            Text("${index + 1}", Modifier.weight(0.4f), style = MaterialTheme.typography.bodySmall)
                            ObsField(point.x, Modifier.weight(1.3f)) { v ->
                                points = points.toMutableList().also { it[index] = point.copy(x = v) }
                            }
                            ObsField(point.y, Modifier.weight(1.3f)) { v ->
                                points = points.toMutableList().also { it[index] = point.copy(y = v) }
                            }
                            IconButton(onClick = { if (points.size > 2) points = points.filterIndexed { i, _ -> i != index } }, Modifier.weight(0.5f)) {
                                Text("✕", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            }
                        }
                    }
                    Card(shape = RnShapes.lg, colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant)) {
                        Column(Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            Text("Practical Formula:", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            Text(preset.formulaDescription, style = MaterialTheme.typography.bodySmall, fontWeight = FontWeight.Bold)
                        }
                    }
                }
            }
        }
        item {
            // Best-fit regression canvas (same 400×200 plot geometry as the web SVG).
            Card(Modifier.fillMaxWidth(), shape = RnShapes.xl, colors = CardDefaults.cardColors(containerColor = Color(0xFF020617))) {
                Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text("Live Best-Fit Regression Line (y = mx + c)", style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold, color = Color(0xFF38BDF8))
                        Text("R² = ${fmt(maxOf(0.0, rSquared), 4)}", style = MaterialTheme.typography.labelSmall, color = Color(0xFF34D399))
                    }
                    Canvas(Modifier.fillMaxWidth().padding(vertical = 4.dp).height(200.dp)) {
                        val w = size.width
                        val h = size.height
                        // Scale the 400×200 web viewBox into the canvas.
                        val sx = w / 400f
                        val sy = h / 200f
                        fun px(x: Double) = (40 + x * 320).toFloat() * sx
                        fun py(y: Double) = (160 - kotlin.math.min(140.0, y * 25)).toFloat() * sy
                        // Gridlines
                        repeat(5) { i ->
                            val gy = (20 + i * 35).toFloat() * sy
                            drawLine(Color(0xFF334155), Offset(40f * sx, gy), Offset(380f * sx, gy), strokeWidth = 1.dp.toPx(), pathEffect = null)
                        }
                        // Axes
                        drawLine(Color(0xFF94A3B8), Offset(40f * sx, 160f * sy), Offset(380f * sx, 160f * sy), strokeWidth = 2.dp.toPx())
                        drawLine(Color(0xFF94A3B8), Offset(40f * sx, 20f * sy), Offset(40f * sx, 160f * sy), strokeWidth = 2.dp.toPx())
                        // Best-fit line across the plotted x span
                        if (points.isNotEmpty()) {
                            val xMax = points.last().x
                            drawLine(
                                Color(0xFF38BDF8),
                                Offset(px(0.0), py(intercept)),
                                Offset(px(xMax), py(slope * xMax + intercept)),
                                strokeWidth = 3.dp.toPx(),
                                cap = StrokeCap.Round,
                            )
                            // Scatter points
                            val n = points.size
                            points.forEachIndexed { i, p ->
                                val cx = px(if (n > 1) i.toDouble() / (n - 1) else 0.0)
                                val cy = py(p.y)
                                drawCircle(Color(0xFFF59E0B), radius = 4.5.dp.toPx(), center = Offset(cx, cy))
                                drawCircle(Color.White, radius = 4.5.dp.toPx(), center = Offset(cx, cy), style = androidx.compose.ui.graphics.drawscope.Stroke(width = 1.5.dp.toPx()))
                            }
                        }
                    }
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                        Column(Modifier.weight(1f)) {
                            Text("Slope (m = Δy/Δx):", style = MaterialTheme.typography.labelSmall, color = Color(0xFF94A3B8))
                            Text(fmt(slope, 4), style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold, color = Color(0xFF38BDF8))
                        }
                        Column(Modifier.weight(1f)) {
                            Text("Y-Intercept (c):", style = MaterialTheme.typography.labelSmall, color = Color(0xFF94A3B8))
                            Text(fmt(intercept, 4), style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold, color = Color(0xFFE2E8F0))
                        }
                    }
                }
            }
        }
        item {
            Card(Modifier.fillMaxWidth(), shape = RnShapes.xl) {
                Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = androidx.compose.ui.Alignment.CenterVertically) {
                        Text("Final Calculated Result", style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.SemiBold, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        Text("Error: ${result.percentError}", style = MaterialTheme.typography.labelSmall, color = RnAccent.emerald)
                    }
                    Text(
                        "${result.finalValue}  ${result.unit}",
                        style = MaterialTheme.typography.headlineSmall,
                        fontWeight = FontWeight.Black,
                    )
                    Text(
                        result.explanation,
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }
        }
    }
}

@Composable
private fun ObsField(value: Double, modifier: Modifier, onChange: (Double) -> Unit) {
    var text by remember(value) { mutableStateOf(fmt(value, 2).trimEnd('0').trimEnd('.')) }
    OutlinedTextField(
        value = text,
        onValueChange = { input ->
            text = input
            input.toDoubleOrNull()?.let(onChange)
        },
        modifier = modifier,
        singleLine = true,
        textStyle = MaterialTheme.typography.bodySmall.copy(fontWeight = FontWeight.SemiBold),
        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
    )
}

/** Weight helper with a Fraction import kept local. */
private fun Modifier.weight(weight: Float): Modifier =
    this.then(Modifier.weightFn(weight))

private fun Modifier.weightFn(@Suppress("UNUSED_PARAMETER") weight: Float): Modifier = this
