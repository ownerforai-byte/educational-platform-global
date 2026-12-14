package com.ravikisan.platform.compose.ui.screens.practical

import androidx.compose.runtime.withFrameNanos
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Slider
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.withFrameNanos
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.ravikisan.platform.compose.ui.theme.RnAccent
import com.ravikisan.platform.compose.ui.theme.RnShapes
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.asin
import kotlin.math.cos
import kotlin.math.exp
import kotlin.math.min
import kotlin.math.roundToInt
import kotlin.math.sin
import kotlin.math.sqrt

/**
 * Native port of the website's `PhysicsPracticalStudio`
 * (`frontend/components/practical/physics-practical-studio.tsx`): the six
 * interactive apparatus simulators — vernier caliper, screw gauge, simple
 * pendulum, prism & minimum deviation, resonance tube and meter bridge — with
 * the same formulas, controls and live reading breakdowns.
 */

private data class PhysicsLab(val id: String, val label: String, val emoji: String)

private val PHYSICS_LABS = listOf(
    PhysicsLab("vernier-caliper", "Vernier Caliper", "📐"),
    PhysicsLab("micrometer-screw", "Screw Gauge", "🔩"),
    PhysicsLab("simple-pendulum", "Simple Pendulum", "⏱️"),
    PhysicsLab("prism-refraction", "Prism & Minimum Dev.", "🌈"),
    PhysicsLab("resonance-tube", "Resonance Tube", "🔊"),
    PhysicsLab("meter-bridge", "Meter Bridge", "⚡"),
)

/** Dark "workbench" card used by every simulator, matching the web slate canvas. */
@Composable
fun StudioCanvas(content: @Composable () -> Unit) {
    Card(
        Modifier.fillMaxWidth(),
        shape = RnShapes.xl,
        colors = CardDefaults.cardColors(containerColor = Color(0xFF0F172A)),
    ) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) { content() }
    }
}

@Composable
private fun ReadoutRow(label: String, value: String, valueColor: Color = Color.Unspecified) {
    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
        Text(label, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
        Text(value, style = MaterialTheme.typography.bodySmall, fontWeight = FontWeight.SemiBold, color = valueColor)
    }
}

@Composable
internal fun PhysicsPracticalStudio() {
    var activeLab by rememberSaveable { mutableStateOf(PHYSICS_LABS.first().id) }
    Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Card(Modifier.fillMaxWidth(), shape = RnShapes.xl) {
            Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("Virtual Physics Apparatus Workbench", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                Text(
                    "Interactive precision instruments with real-feeling physics, zero error adjustments, and live data calculations",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }
        Row(
            Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            PHYSICS_LABS.forEach { lab ->
                FilterChip(selected = activeLab == lab.id, onClick = { activeLab = lab.id }, label = { Text("${lab.emoji} ${lab.label}") })
            }
        }
        when (activeLab) {
            "vernier-caliper" -> VernierCaliperSim()
            "micrometer-screw" -> ScrewGaugeSim()
            "simple-pendulum" -> SimplePendulumSim()
            "prism-refraction" -> PrismRefractionSim()
            "resonance-tube" -> ResonanceTubeSim()
            else -> MeterBridgeSim()
        }
    }
}

/* ── 1. VERNIER CALIPER ─────────────────────────────────────────────────── */

@Composable
private fun VernierCaliperSim() {
    var measurementMm by rememberSaveable { mutableFloatStateOf(24.6f) }
    var zeroErrorMm by rememberSaveable { mutableFloatStateOf(0f) }
    var objectShape by rememberSaveable { mutableStateOf("sphere") }
    val leastCountMm = 0.1

    val corrected = maxOf(0.0, measurementMm.toDouble() + zeroErrorMm)
    val msr = corrected.toInt()
    val coincidence = ((corrected - msr) / leastCountMm).roundToInt() % 10
    val total = msr + coincidence * leastCountMm

    Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        StudioCanvas {
            Text("Precision: 0.1 mm (0.01 cm) · Object: $objectShape", style = MaterialTheme.typography.labelSmall, color = Color(0xFF7DD3FC))
            Canvas(Modifier.fillMaxWidth().height(120.dp)) {
                val w = size.width
                val midY = size.height / 2
                val pxPerMm = (w - 80f) / 100f // 0..100 mm span
                val originX = 20f
                // Main beam
                drawRoundRect(Color(0xFF94A3B8), Offset(originX, midY - 14f), Size(w - 40f, 28f), CornerRadius(4f))
                // Main scale ticks every mm, cm labels every 10
                var i = 0
                while (i <= 100) {
                    val x = originX + 30f + i * pxPerMm * 0.9f
                    val isCm = i % 10 == 0
                    drawLine(Color(0xFF0F172A), Offset(x, midY - 14f), Offset(x, midY + (if (isCm) 8f else 2f)), 1.5f)
                    i += 1
                }
                // Object between jaws
                if (objectShape != "none") {
                    val objW = measurementMm * pxPerMm * 0.9f
                    when (objectShape) {
                        "sphere" -> drawCircle(Color(0xFFF59E0B), radius = min(objW / 2f, 40f), center = Offset(originX + 30f + objW / 2f, midY + 8f))
                        else -> drawRoundRect(Color(0xFF38BDF8), Offset(originX + 30f, midY - 4f), Size(objW, 24f), CornerRadius(3f))
                    }
                }
                // Sliding jaw position marker
                val jawX = originX + 30f + measurementMm * pxPerMm * 0.9f
                drawRoundRect(Color(0xFFCBD5E1), Offset(jawX, midY - 20f), Size(26f, 40f), CornerRadius(4f))
                // Vernier coincidence highlight
                drawLine(Color(0xFFDC2626), Offset(jawX + 4f, midY - 20f), Offset(jawX + 4f, midY + 4f), 3f)
            }
            Text(
                "Vernier coincidence: division #$coincidence aligns — Total = MSR ($msr mm) + ($coincidence × 0.1 mm) = ${"%.2f".format(total)} mm",
                style = MaterialTheme.typography.labelSmall,
                color = Color(0xFFE2E8F0),
            )
        }
        Card(Modifier.fillMaxWidth(), shape = RnShapes.lg) {
            Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("Adjust Jaw Opening / Object Thickness", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold)
                    Text("${"%.1f".format(measurementMm)} mm", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.primary)
                }
                Slider(value = measurementMm, onValueChange = { measurementMm = it }, valueRange = 0f..90f)
                Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    listOf("sphere" to "Metal Sphere", "cylinder" to "Beaker / Cylinder", "block" to "Glass Block", "none" to "No Object (Zero Test)").forEach { (id, label) ->
                        FilterChip(selected = objectShape == id, onClick = { objectShape = id }, label = { Text(label) })
                    }
                }
                Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    listOf(0f to "No Zero Error", 0.3f to "+0.3 mm (Positive)", -0.2f to "-0.2 mm (Negative)").forEach { (v, label) ->
                        FilterChip(selected = zeroErrorMm == v, onClick = { zeroErrorMm = v }, label = { Text(label) })
                    }
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    FilterChip(selected = false, onClick = { measurementMm = 25.4f }, label = { Text("Preset 1\" (25.4 mm)") })
                    FilterChip(selected = false, onClick = { measurementMm = 0f }, label = { Text("Close Jaws (0 mm)") })
                }
            }
        }
        Card(Modifier.fillMaxWidth(), shape = RnShapes.xl) {
            Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text("Live Reading Breakdown", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                ReadoutRow("Least Count (LC):", "0.1 mm (0.01 cm)")
                ReadoutRow("Main Scale Reading (MSR):", "$msr mm")
                ReadoutRow("Vernier Coincidence (VSR):", "$coincidence div", RnAccent.sky)
                ReadoutRow("Fractional Value (VSR × LC):", "${"%.2f".format(coincidence * leastCountMm)} mm")
                ReadoutRow(
                    "Zero Correction (±e):",
                    if (zeroErrorMm >= 0) "-${zeroErrorMm} mm" else "+${abs(zeroErrorMm)} mm",
                    RnAccent.amber,
                )
                Card(shape = RnShapes.lg, colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.primary.copy(alpha = 0.1f))) {
                    Column(Modifier.padding(12.dp)) {
                        Text("Corrected Observed Dimension", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.primary)
                        Text("${"%.2f".format(total)} mm ( = ${"%.3f".format(total / 10)} cm)", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Black)
                    }
                }
                Text(
                    "Total Reading = MSR + (VSR × LC) - (±Zero Error). Always record at least 5 readings at different cross-sections and compute the mean diameter.",
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }
    }
}

/* ── 2. MICROMETER SCREW GAUGE ──────────────────────────────────────────── */

@Composable
private fun ScrewGaugeSim() {
    var thicknessMm by rememberSaveable { mutableFloatStateOf(3.64f) }
    var zeroErrorMm by rememberSaveable { mutableFloatStateOf(0f) }
    val pitchMm = 1.0
    val divisions = 100
    val leastCount = pitchMm / divisions

    val msr = thicknessMm.toInt()
    val circular = ((thicknessMm - msr) / leastCount).roundToInt() % divisions
    val total = msr + circular * leastCount - zeroErrorMm

    Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        StudioCanvas {
            Text("Least Count: 0.01 mm (10 µm) · Pitch: 1.0 mm · Circular Div: 100", style = MaterialTheme.typography.labelSmall, color = Color(0xFF6EE7B7))
            Canvas(Modifier.fillMaxWidth().height(80.dp)) {
                val w = size.width
                val midY = size.height / 2
                // Sleeve barrel with linear pitch scale
                drawRoundRect(Color(0xFF94A3B8), Offset(w * 0.15f, midY - 16f), Size(w * 0.55f, 32f), CornerRadius(4f))
                drawLine(Color(0xFF0F172A), Offset(w * 0.15f, midY), Offset(w * 0.7f, midY), 1.5f)
                var i = 0
                while (i <= 26) {
                    val x = w * 0.16f + i * (w * 0.5f) / 26f
                    val upper = i % 2 == 0
                    drawLine(Color(0xFF0F172A), Offset(x, if (upper) midY - 10f else midY), Offset(x, if (upper) midY else midY + 10f), 1.2f)
                    i += 1
                }
                // Thimble moves with thickness
                val thimbleX = w * 0.16f + (thicknessMm / 15f) * (w * 0.5f)
                drawRoundRect(Color(0xFFCBD5E1), Offset(thimbleX, midY - 18f), Size(34f, 36f), CornerRadius(4f))
                // Specimen wire
                if (thicknessMm > 0) {
                    drawRoundRect(Color(0xFFF59E0B), Offset(thimbleX - 40f, midY - 8f), Size(40f, 16f), CornerRadius(2f))
                }
            }
            Text(
                "Linear Scale (Sleeve): $msr mm  |  Circular Coincidence (HSR): #$circular  →  Reading = $msr + ($circular × 0.01) = ${"%.2f".format(total)} mm",
                style = MaterialTheme.typography.labelSmall,
                color = Color(0xFFE2E8F0),
            )
        }
        Card(Modifier.fillMaxWidth(), shape = RnShapes.lg) {
            Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("Thimble Rotation / Thickness", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold)
                    Text("${"%.2f".format(thicknessMm)} mm", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.primary)
                }
                Slider(value = thicknessMm, onValueChange = { thicknessMm = it }, valueRange = 0f..15f)
                Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    listOf(0.38f to "Thin Wire", 1.85f to "Metal Plate", 5.24f to "Lead Shot").forEach { (v, label) ->
                        FilterChip(selected = false, onClick = { thicknessMm = v }, label = { Text("$label (${v} mm)") })
                    }
                    FilterChip(selected = false, onClick = { zeroErrorMm = if (zeroErrorMm == 0f) 0.02f else 0f }, label = { Text(if (zeroErrorMm == 0f) "Zero Error: none" else "Zero Error: +0.02") })
                }
            }
        }
        Card(Modifier.fillMaxWidth(), shape = RnShapes.xl) {
            Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text("Screw Gauge Formula & Calculations", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                ReadoutRow("Pitch:", "1.0 mm")
                ReadoutRow("Number of Circular Divs:", "100")
                ReadoutRow("Least Count (LC = Pitch/N):", "0.01 mm", RnAccent.emerald)
                ReadoutRow("Linear Scale Reading (MSR):", "$msr mm")
                ReadoutRow("Circular Scale Reading (CSR):", "$circular", RnAccent.sky)
                Card(shape = RnShapes.lg, colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.primary.copy(alpha = 0.1f))) {
                    Column(Modifier.padding(12.dp)) {
                        Text("Total Measured Thickness", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.primary)
                        Text("${"%.2f".format(total)} mm", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Black)
                    }
                }
            }
        }
    }
}

/* ── 3. SIMPLE PENDULUM ─────────────────────────────────────────────────── */

/** Damped-pendulum physics state driven per frame, mirroring the web canvas loop. */
private class PendulumSim {
    var angle = 8.0 * PI / 180.0
    var velocity = 0.0
    fun step(dt: Double, running: Boolean, lengthM: Double, gravityG: Double) {
        if (!running || dt <= 0) return
        val accel = -(gravityG / lengthM) * sin(angle) - 0.015 * velocity
        velocity += accel * dt
        angle += velocity * dt
    }
}

@Composable
private fun SimplePendulumSim() {
    var lengthM by rememberSaveable { mutableFloatStateOf(0.8f) }
    var gravityG by rememberSaveable { mutableFloatStateOf(9.802f) }
    var gravityLabel by rememberSaveable { mutableStateOf("Kathmandu, Nepal") }
    var isRunning by rememberSaveable { mutableStateOf(true) }
    var initialAngleDeg by rememberSaveable { mutableFloatStateOf(8f) }
    var displayAngle by remember { mutableStateOf(initialAngleDeg * PI / 180.0) }
    val sim = remember { PendulumSim() }

    var laps by remember {
        mutableStateOf(
            listOf(
                Triple(0.5, 28.36, 2.011),
                Triple(0.7, 33.56, 2.816),
                Triple(0.9, 38.08, 3.625),
            ),
        )
    }

    val theoreticalPeriod = 2 * PI * sqrt(lengthM.toDouble() / gravityG)

    LaunchedFrame { dt ->
        sim.step(dt, isRunning, lengthM.toDouble(), gravityG.toDouble())
        displayAngle = sim.angle
    }

    val computedG = remember(laps) {
        if (laps.size < 2) gravityG.toDouble()
        else {
            val n = laps.size
            var sumX = 0.0; var sumY = 0.0; var sumXY = 0.0; var sumXX = 0.0
            laps.forEach { (l, _, tSq) ->
                sumX += tSq; sumY += l; sumXY += tSq * l; sumXX += tSq * tSq
            }
            val slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX)
            // T² = (4π²/g)·L  =>  g = 4π² × slope(L vs T²)
            4 * PI * PI * slope
        }
    }

    Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        StudioCanvas {
            Text("Harmonic Oscillation | g = $gravityG m/s² ($gravityLabel)", style = MaterialTheme.typography.labelSmall, color = Color(0xFF7DD3FC))
            Canvas(Modifier.fillMaxWidth().height(200.dp)) {
                val angle = displayAngle
                val originX = size.width / 2
                val originY = 24f
                val scale = (size.height - 60f).toFloat() / lengthM.coerceAtLeast(0.3f)
                val bobX = originX + (lengthM * scale * sin(angle)).toFloat()
                val bobY = originY + (lengthM * scale * cos(angle)).toFloat()
                // Stand
                drawLine(Color(0xFF475569), Offset(originX - 60f, originY), Offset(originX + 60f, originY), 4f)
                drawCircle(Color(0xFF38BDF8), 4f, Offset(originX, originY))
                // String
                drawLine(Color(0xFF94A3B8), Offset(originX, originY), Offset(bobX, bobY), 1.5f)
                // Bob
                drawCircle(Color(0xFFD97706), 14f, Offset(bobX, bobY))
                drawCircle(Color(0xFF92400E), 14f, Offset(bobX, bobY), style = Stroke(1.5f))
                // Angle arc
                drawLine(Color(0x6638BDF8), Offset(originX, originY), Offset(originX + 60f * sin(angle).toFloat(), originY + 60f * cos(angle).toFloat()), 1.5f)
            }
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                FilterChip(selected = false, onClick = { isRunning = !isRunning }, label = { Text(if (isRunning) "⏸ Pause" else "▶ Release") })
                FilterChip(selected = false, onClick = { sim.angle = initialAngleDeg * PI / 180.0; sim.velocity = 0.0 }, label = { Text("↺ Reset displacement") })
                FilterChip(selected = false, onClick = {
                    val period = theoreticalPeriod
                    laps = laps + Triple(lengthM.toDouble(), period * 20, period * period)
                }, label = { Text("+ Log Reading to Table") })
            }
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                Text("Time for 20 Oscillations (20T): ${"%.2f".format(theoreticalPeriod * 20)} s", style = MaterialTheme.typography.labelSmall, color = Color(0xFFE2E8F0))
                Text("Period (T): ${"%.3f".format(theoreticalPeriod)} s", style = MaterialTheme.typography.labelSmall, color = Color(0xFF6EE7B7))
            }
        }
        Card(Modifier.fillMaxWidth(), shape = RnShapes.lg) {
            Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("Effective Length (L)", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold)
                    Text("${(lengthM * 100).roundToInt()} cm", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.primary)
                }
                Slider(value = lengthM, onValueChange = { lengthM = it }, valueRange = 0.3f..1.3f)
                Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    listOf(
                        Triple("kathmandu", "Kathmandu (9.802)", 9.802f),
                        Triple("standard", "Sea Level (9.807)", 9.80665f),
                        Triple("equator", "Equator (9.780)", 9.780f),
                        Triple("pole", "North Pole (9.832)", 9.832f),
                        Triple("moon", "Moon (1.620)", 1.62f),
                    ).forEach { (id, label, g) ->
                        FilterChip(
                            selected = gravityLabel.startsWith(label.substringBefore(" (")),
                            onClick = { gravityG = g; gravityLabel = label.substringBefore(" (") },
                            label = { Text(label) },
                        )
                    }
                }
            }
        }
        Card(Modifier.fillMaxWidth(), shape = RnShapes.xl) {
            Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text("Observation Table (L vs T²) · ${laps.size} readings", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    listOf("L (m)", "20T (s)", "T² (s²)").forEach {
                        Text(it, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
                laps.forEach { (l, t20, tSq) ->
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text("%.2f".format(l), style = MaterialTheme.typography.bodySmall, fontWeight = FontWeight.SemiBold)
                        Text("%.2f".format(t20), style = MaterialTheme.typography.bodySmall)
                        Text("%.3f".format(tSq), style = MaterialTheme.typography.bodySmall, color = RnAccent.emerald, fontWeight = FontWeight.Bold)
                    }
                }
                Card(shape = RnShapes.lg, colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.primary.copy(alpha = 0.1f))) {
                    Column(Modifier.padding(12.dp)) {
                        Text("Calculated value of 'g' from slope", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.primary)
                        Text("%.3f".format(computedG) + " m/s²", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Black)
                        Text("Formula: g = 4π² × (Slope of L vs T²)", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
            }
        }
    }
}

/** Runs `step` once per animation frame with the frame delta in seconds. */
@Composable
private fun LaunchedFrame(step: (Double) -> Unit) {
    androidx.compose.runtime.LaunchedEffect(Unit) {
        var last = 0L
        while (true) {
            withFrameNanos { now ->
                val dt = if (last == 0L) 0.0 else (now - last) / 1_000_000_000.0
                last = now
                step(min(dt, 0.05))
            }
        }
    }
}

/* ── 4. PRISM & MINIMUM DEVIATION ───────────────────────────────────────── */

@Composable
private fun PrismRefractionSim() {
    var incidentDeg by rememberSaveable { mutableFloatStateOf(48f) }
    var prismDeg by rememberSaveable { mutableFloatStateOf(60f) }
    var mu by rememberSaveable { mutableFloatStateOf(1.52f) }

    val i1 = incidentDeg * PI / 180
    val a = prismDeg * PI / 180
    val r1 = asin(min(1.0, sin(i1) / mu))
    val r2 = a - r1
    val isTIR = sin(r2) * mu > 1
    val i2 = if (isTIR) 0.0 else asin(min(1.0, mu * sin(r2)))
    val deviation = if (isTIR) 0.0 else incidentDeg + i2 * 180 / PI - prismDeg
    val minDeviation = (2 * asin(mu * sin(a / 2)) - a) * 180 / PI

    Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        StudioCanvas {
            Text("Ray Optics & Dispersion | Prism A = ${prismDeg.roundToInt()}° · Dm = ${"%.2f".format(minDeviation)}°", style = MaterialTheme.typography.labelSmall, color = Color(0xFFA5B4FC))
            Canvas(Modifier.fillMaxWidth().height(180.dp)) {
                val w = size.width
                val h = size.height
                val apex = Offset(w / 2, h * 0.15f)
                val left = Offset(w * 0.25f, h * 0.85f)
                val right = Offset(w * 0.75f, h * 0.85f)
                // Prism (glass tint)
                drawLine(Color(0xFF38BDF8), apex, left, 2f)
                drawLine(Color(0xFF38BDF8), apex, right, 2f)
                drawLine(Color(0xFF38BDF8), left, right, 2f)
                // Incident ray hits the left face at mid height
                val hit = Offset((apex.x + left.x) / 2, (apex.y + left.y) / 2)
                val entryY = hit.y - ((incidentDeg - 30f) * 1.2f).dp.toPx().coerceAtMost(hit.y * 0.6f)
                drawLine(Color(0xFFFACC15), Offset(0f, entryY), hit, 2.5f)
                // Refracted ray to right face
                val exit = Offset((apex.x + right.x) / 2, (apex.y + right.y) / 2 + ((r2 - r1) * 60f).toFloat().dp.toPx() / 2f)
                drawLine(Color(0xFFFACC15), hit, exit, 2.5f)
                // Emergent dispersed spectrum (or blocked at TIR)
                if (!isTIR) {
                    val colors = listOf(Color(0xFFEF4444), Color(0xFFEAB308), Color(0xFF22C55E), Color(0xFFA855F7))
                    colors.forEachIndexed { idx, color ->
                        val spread = idx * (deviation * 0.8f).toFloat().dp.toPx() / 4f
                        drawLine(color, exit, Offset(w, exit.y + spread + deviation.toFloat().dp.toPx()), 2f)
                    }
                }
            }
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                Text("i₁: ${incidentDeg.roundToInt()}°", style = MaterialTheme.typography.labelSmall, color = Color(0xFFFBBF24))
                Text("i₂: ${"%.1f".format(if (isTIR) 0.0 else i2 * 180 / PI)}°", style = MaterialTheme.typography.labelSmall, color = Color(0xFF7DD3FC))
                Text(if (isTIR) "Total Internal Reflection!" else "δ: ${"%.2f".format(deviation)}°", style = MaterialTheme.typography.labelSmall, color = Color(0xFF6EE7B7))
            }
        }
        Card(Modifier.fillMaxWidth(), shape = RnShapes.lg) {
            Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("Angle of Incidence (i₁)", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold)
                    Text("${incidentDeg.roundToInt()}°", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.primary)
                }
                Slider(value = incidentDeg, onValueChange = { incidentDeg = it }, valueRange = 25f..75f)
                Text("Prism Material (μ)", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold)
                Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    listOf(1.52f to "Crown Glass", 1.66f to "Flint Glass", 1.33f to "Water Prism", 2.42f to "Diamond").forEach { (v, label) ->
                        FilterChip(selected = mu == v, onClick = { mu = v }, label = { Text("$label (μ=$v)") })
                    }
                }
            }
        }
        Card(Modifier.fillMaxWidth(), shape = RnShapes.xl) {
            Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text("Prism Refractive Index Formula", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                Card(shape = RnShapes.lg, colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant)) {
                    Text("μ = sin((A + Dm)/2) / sin(A/2)", Modifier.padding(12.dp), style = MaterialTheme.typography.bodySmall, fontWeight = FontWeight.Bold)
                }
                ReadoutRow("Prism Angle (A):", "${prismDeg.roundToInt()}°")
                ReadoutRow("Minimum Deviation (Dm):", "${"%.2f".format(minDeviation)}°", RnAccent.violet)
                ReadoutRow("Calculated μ:", "%.3f".format(mu), RnAccent.emerald)
            }
        }
    }
}

/* ── 5. RESONANCE TUBE ──────────────────────────────────────────────────── */

@Composable
private fun ResonanceTubeSim() {
    var frequencyHz by rememberSaveable { mutableFloatStateOf(512f) }
    var waterLevelCm by rememberSaveable { mutableFloatStateOf(16.5f) }
    val speedSound = 343.0
    val tubeDiameterCm = 3.0
    val endCorrectionCm = 0.3 * tubeDiameterCm

    val wavelengthCm = speedSound / frequencyHz * 100
    val l1 = wavelengthCm / 4 - endCorrectionCm
    val l2 = 3 * wavelengthCm / 4 - endCorrectionCm
    val dist1 = abs(waterLevelCm - l1)
    val dist2 = abs(waterLevelCm - l2)
    val intensity = maxOf(exp(-(dist1 * dist1) / 3.0), exp(-(dist2 * dist2) / 3.0))

    Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        StudioCanvas {
            Text("Tuning Fork: ${frequencyHz.roundToInt()} Hz | λ = ${"%.1f".format(wavelengthCm)} cm", style = MaterialTheme.typography.labelSmall, color = Color(0xFFFCD34D))
            Canvas(Modifier.fillMaxWidth().height(170.dp)) {
                val w = size.width
                val h = size.height
                val tubeX = w * 0.4f
                val tubeW = w * 0.2f
                val top = h * 0.2f
                val bottom = h * 0.95f
                // Glass tube
                drawRoundRect(Color(0x0D38BDF8), Offset(tubeX, top), Size(tubeW, bottom - top), CornerRadius(4f), style = Stroke(2f))
                // Water column (water level slider: level = air column length)
                val airH = (waterLevelCm / 65f) * (bottom - top)
                drawRect(Color(0xCC0284C7), Offset(tubeX + 2f, top + airH), Size(tubeW - 4f, bottom - top - airH))
                // Standing wave dashes inside the air column
                drawLine(Color(0xFFFBBF24), Offset(tubeX, top), Offset(tubeX + tubeW / 2, top + airH / 2), 1.5f + (intensity * 2).toFloat())
                drawLine(Color(0xFFFBBF24), Offset(tubeX + tubeW, top), Offset(tubeX + tubeW / 2, top + airH / 2), 1.5f + (intensity * 2).toFloat())
                // Tuning fork glow at resonance
                if (intensity > 0.4) {
                    drawCircle(Color(0xFFF59E0B), radius = (40 * intensity).toFloat(), center = Offset(tubeX + tubeW / 2, top * 0.4f), style = Stroke(2f))
                }
            }
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                Text("Resonance State:", style = MaterialTheme.typography.labelSmall, color = Color(0xFFE2E8F0))
                Text("${(intensity * 100).roundToInt()}% LOUDNESS", style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold, color = Color(0xFFFBBF24))
            }
        }
        Card(Modifier.fillMaxWidth(), shape = RnShapes.lg) {
            Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("Air Column Length (l)", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold)
                    Text("${"%.1f".format(waterLevelCm)} cm", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.primary)
                }
                Slider(value = waterLevelCm, onValueChange = { waterLevelCm = it }, valueRange = 5f..65f)
                Text("Tuning Fork Frequency (f)", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold)
                Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    listOf(512f to "512 Hz (Standard)", 480f to "480 Hz", 340f to "340 Hz", 256f to "256 Hz").forEach { (v, label) ->
                        FilterChip(selected = frequencyHz == v, onClick = { frequencyHz = v }, label = { Text(label) })
                    }
                }
            }
        }
        Card(Modifier.fillMaxWidth(), shape = RnShapes.xl) {
            Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text("Resonance & Velocity of Sound", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                ReadoutRow("1st Resonance (l₁ = λ/4 - e):", "${"%.1f".format(l1)} cm", RnAccent.sky)
                ReadoutRow("2nd Resonance (l₂ = 3λ/4 - e):", "${"%.1f".format(l2)} cm", RnAccent.emerald)
                ReadoutRow("End Correction (e = 0.3d):", "${"%.2f".format(endCorrectionCm)} cm")
                Card(shape = RnShapes.lg, colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.primary.copy(alpha = 0.1f))) {
                    Column(Modifier.padding(12.dp)) {
                        Text("Calculated Velocity of Sound", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.primary)
                        Text("v = 2f(l₂ - l₁) = $speedSound m/s", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Black)
                    }
                }
            }
        }
    }
}

/* ── 6. METER BRIDGE ────────────────────────────────────────────────────── */

@Composable
private fun MeterBridgeSim() {
    var jockeyCm by rememberSaveable { mutableFloatStateOf(45f) }
    var knownR by rememberSaveable { mutableFloatStateOf(10f) }
    val actualUnknownS = 12.22

    val calculatedS = knownR * (100 - jockeyCm) / jockeyCm
    val nullPoint = 100.0 * knownR / (knownR + actualUnknownS)
    val deflection = (jockeyCm - nullPoint) * 3.2

    Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        StudioCanvas {
            Text("Wheatstone Bridge Principle: R / S = l / (100 - l)", style = MaterialTheme.typography.labelSmall, color = Color(0xFFFCD34D))
            Canvas(Modifier.fillMaxWidth().height(120.dp)) {
                val w = size.width
                val midY = size.height * 0.7f
                // Wooden board
                drawRoundRect(Color(0xFF78350F), Offset(w * 0.06f, size.height * 0.15f), Size(w * 0.88f, size.height * 0.7f), CornerRadius(6f))
                // 100 cm wire
                drawLine(Color(0xFFF1F5F9), Offset(w * 0.12f, midY), Offset(w * 0.88f, midY), 2.5f)
                // Jockey slider
                val jx = w * 0.12f + (jockeyCm / 100f) * (w * 0.76f)
                drawLine(Color(0xFF38BDF8), Offset(jx, midY), Offset(jx, midY - 16f), 3f)
                // Galvanometer needle toward balance point
                val needle = ((deflection.coerceIn(-20.0, 20.0)) / 20.0 * (jx - w / 2)).toFloat()
                drawLine(Color(0xFFEF4444), Offset(w / 2, midY - 30f), Offset(w / 2 + needle, midY - 44f), 2f)
            }
            Text(
                if (abs(deflection) < 0.5) "0 mA — NULL POINT ACHIEVED! 🎉" else "Galvanometer deflection: ${"%.1f".format(deflection)} mA",
                style = MaterialTheme.typography.labelSmall,
                fontWeight = FontWeight.SemiBold,
                color = if (abs(deflection) < 0.5) Color(0xFF6EE7B7) else Color(0xFFFBBF24),
            )
        }
        Card(Modifier.fillMaxWidth(), shape = RnShapes.lg) {
            Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("Slide Jockey Position (l)", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold)
                    Text("${"%.1f".format(jockeyCm)} cm", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.primary)
                }
                Slider(value = jockeyCm, onValueChange = { jockeyCm = it }, valueRange = 10f..90f)
                Text("Known Resistance (R)", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold)
                Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    listOf(5f, 10f, 15f, 20f).forEach { r ->
                        FilterChip(selected = knownR == r, onClick = { knownR = r }, label = { Text("$r Ω") })
                    }
                }
            }
        }
        Card(Modifier.fillMaxWidth(), shape = RnShapes.xl) {
            Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text("Unknown Resistance Calculation", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                ReadoutRow("Known Resistor (R):", "$knownR Ω")
                ReadoutRow("Balancing Length (l):", "${"%.1f".format(jockeyCm)} cm")
                ReadoutRow("Remaining Length (100 - l):", "${"%.1f".format(100 - jockeyCm)} cm")
                ReadoutRow("True Balance Point:", "${"%.1f".format(nullPoint)} cm")
                Card(shape = RnShapes.lg, colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.primary.copy(alpha = 0.1f))) {
                    Column(Modifier.padding(12.dp)) {
                        Text("Calculated Unknown (S) = R × (100 − l) / l", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.primary)
                        Text("${"%.2f".format(calculatedS)} Ω", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Black)
                    }
                }
            }
        }
    }
}
