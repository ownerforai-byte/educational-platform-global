package com.ravikisan.platform.compose.ui.screens.practical

import kotlin.math.min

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
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Slider
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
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
import kotlinx.coroutines.delay
import kotlin.math.roundToInt

/**
 * Native port of the website's `ChemistryPracticalStudio`
 * (`frontend/components/practical/chemistry-practical-studio.tsx`): the four
 * interactive chemistry simulators — titration studio, qualitative salt
 * analysis, chemical kinetics clock reaction and organic functional-group
 * diagnostics — with the same pH model, indicator colours, lookup tables and
 * reaction equations.
 */

private data class ChemistryLab(val id: String, val label: String, val emoji: String)

private val CHEMISTRY_LABS = listOf(
    ChemistryLab("titration", "Titration Studio", "🧪"),
    ChemistryLab("salt-analysis", "Qualitative Salt Analysis", "🔥"),
    ChemistryLab("kinetics", "Kinetics (Clock Rxn)", "⏱️"),
    ChemistryLab("organic", "Organic Functional Groups", "🧬"),
)

@Composable
internal fun ChemistryPracticalStudio() {
    var activeLab by rememberSaveable { mutableStateOf(CHEMISTRY_LABS.first().id) }
    Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Card(Modifier.fillMaxWidth(), shape = RnShapes.xl) {
            Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("Virtual Chemistry Apparatus Workbench", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                Text(
                    "Dynamic burettes, flame tests, qualitative radical identification, and clock reaction kinetics",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }
        Row(
            Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            CHEMISTRY_LABS.forEach { lab ->
                FilterChip(selected = activeLab == lab.id, onClick = { activeLab = lab.id }, label = { Text("${lab.emoji} ${lab.label}") })
            }
        }
        when (activeLab) {
            "titration" -> TitrationSim()
            "salt-analysis" -> SaltAnalysisSim()
            "kinetics" -> KineticsSim()
            else -> OrganicDiagnosticSim()
        }
    }
}

/* ── 1. ACID-BASE & REDOX TITRATION ─────────────────────────────────────── */

@Composable
private fun TitrationSim() {
    var titrationType by rememberSaveable { mutableStateOf("acid-base") }
    var indicator by rememberSaveable { mutableStateOf("phenolphthalein") }
    var addedMl by rememberSaveable { mutableFloatStateOf(0f) }
    var isDripping by rememberSaveable { mutableStateOf(false) }
    var dripRate by rememberSaveable { mutableIntStateOf(1) }
    var titres by remember { mutableStateOf(listOf(20.0, 20.1)) }

    val equivalenceMl = 20.0
    val maxBuretteMl = 50.0

    // Drip loop (same 0.1 mL per tick, 120/dripRate ms cadence as the web timer)
    LaunchedEffect(isDripping, dripRate) {
        while (isDripping && addedMl < maxBuretteMl) {
            delay((120 / dripRate).toLong())
            val next = min(maxBuretteMl, (addedMl + 0.1f * dripRate).toDouble()).toFloat()
            addedMl = next
            if (next >= maxBuretteMl) isDripping = false
        }
    }

    // Live pH model (identical piecewise curve to the web simulator)
    val currentPh = if (titrationType == "redox") {
        7.0
    } else {
        val diff = addedMl - equivalenceMl
        when {
            diff < -5 -> 1.2 + (addedMl / equivalenceMl) * 1.5
            diff < -0.1 -> 2.7 + ((addedMl - 15) / 5.0) * 1.8
            diff <= 0.1 -> 7.0
            diff <= 5 -> 9.5 + (diff / 5.0) * 2.2
            else -> 11.7 + min(1.2, ((diff - 5) / 25.0))
        }
    }

    val flaskColor = if (titrationType == "redox") {
        if (addedMl < equivalenceMl) Color(0x33F1F5F9) else Color(0x99F472B6)
    } else if (indicator == "phenolphthalein") {
        when {
            currentPh < 8.2 -> Color(0x33F1F5F9)
            currentPh < 10 -> Color(0x80F472B6)
            else -> Color(0xD9DB2777)
        }
    } else if (indicator == "methyl-orange") {
        when {
            currentPh < 3.1 -> Color(0xCCEF4444)
            currentPh <= 4.4 -> Color(0xD9F97316)
            else -> Color(0xD9EAB308)
        }
    } else {
        Color(0x33F1F5F9)
    }

    Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        StudioCanvas {
            Text(
                "0.1 M NaOH (Burette) vs 20 mL 0.1 M HCl (Flask)",
                style = MaterialTheme.typography.labelSmall, color = Color(0xFFFCD34D),
            )
            Canvas(Modifier.fillMaxWidth().height(190.dp)) {
                val w = size.width
                val h = size.height
                val buretteX = w * 0.45f
                // Stand
                drawRoundRect(Color(0xFF475569), Offset(w * 0.4f, h * 0.05f), Size(w * 0.02f, h * 0.85f), CornerRadius(3f))
                // Burette tube
                val tubeTop = h * 0.08f
                val tubeH = h * 0.55f
                drawRoundRect(Color(0x1494A3B8), Offset(buretteX, tubeTop), Size(24f, tubeH), CornerRadius(3f), style = Stroke(1.5f))
                // Liquid column lowers as titrant is added
                val usedFraction = addedMl / maxBuretteMl
                drawRect(Color(0x9938BDF8), Offset(buretteX + 1f, tubeTop + tubeH * usedFraction.toFloat()), Size(22f, tubeH * (1 - usedFraction.toFloat())))
                // Graduations
                repeat(11) { i ->
                    val gy = tubeTop + i * tubeH / 10f
                    drawLine(Color(0xFFF8FAFC), Offset(buretteX, gy), Offset(buretteX + 8f, gy), 1f)
                }
                // Stopcock + tip
                drawCircle(Color(0xFFF59E0B), 6f, Offset(buretteX + 12f, tubeTop + tubeH + 8f))
                // Droplet while dripping
                if (isDripping) drawCircle(Color(0xFF38BDF8), 3f, Offset(buretteX + 12f, tubeTop + tubeH + 26f))
                // Conical flask
                val flaskTop = h * 0.72f
                val flaskColor2 = flaskColor
                drawRect(flaskColor2, Offset(buretteX - 34f, flaskTop), Size(92f, h * 0.24f))
                drawRect(Color(0x8C94A3B8), Offset(buretteX - 34f, flaskTop), Size(92f, h * 0.24f), style = Stroke(1.5f))
                // Live volume label
                drawCircle(Color(0xFF38BDF8), 2f, Offset(w * 0.75f, h * 0.3f))
            }
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                Text("pH: %.2f".format(currentPh), style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold, color = Color(0xFFFBBF24))
                Text("V = %.1f mL".format(addedMl), style = MaterialTheme.typography.labelSmall, color = Color(0xFF38BDF8))
            }
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                Box(Modifier.size(12.dp).background(flaskColor, RoundedCornerShape(3.dp)))
                Text(
                    when {
                        addedMl >= equivalenceMl -> "Persistent End Point Reached! 🎯"
                        addedMl >= equivalenceMl - 1.5 -> "Transient Color Flash (Near End Point!)"
                        else -> "Titration in Progress"
                    },
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.SemiBold,
                    color = Color(0xFFFBBF24),
                    modifier = Modifier.weight(1f),
                )
                FilterChip(selected = false, onClick = { titres = titres + addedMl.toDouble() }, label = { Text("+ Record Titre") })
            }
        }
        Card(Modifier.fillMaxWidth(), shape = RnShapes.lg) {
            Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                    FilterChip(selected = false, onClick = { isDripping = !isDripping }, label = { Text(if (isDripping) "⏸ Close Stopcock" else "▶ Open Stopcock") })
                    FilterChip(selected = false, onClick = { addedMl = 0f; isDripping = false }, label = { Text("↺ Refill") })
                }
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    listOf(1, 2, 4).forEach { speed ->
                        FilterChip(selected = dripRate == speed, onClick = { dripRate = speed }, label = { Text("${speed}x") })
                    }
                    FilterChip(selected = false, onClick = { addedMl = 19.8f }, label = { Text("Skip Near Eq. (19.8 mL)") })
                }
                Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    listOf("acid-base" to "HCl vs NaOH", "redox" to "KMnO₄ vs Oxalic Acid", "weak-strong" to "CH₃COOH vs NaOH").forEach { (id, label) ->
                        FilterChip(selected = titrationType == id, onClick = { titrationType = id }, label = { Text(label) })
                    }
                }
                Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    listOf("phenolphthalein" to "Phenolphthalein", "methyl-orange" to "Methyl Orange", "kmno4" to "Self-Indicator").forEach { (id, label) ->
                        FilterChip(selected = indicator == id, onClick = { indicator = id }, label = { Text(label) })
                    }
                }
            }
        }
        Card(Modifier.fillMaxWidth(), shape = RnShapes.xl) {
            Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text("Volumetric Observation Table · ${titres.size} trials", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                titres.forEachIndexed { i, v ->
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text("#${i + 1}", style = MaterialTheme.typography.bodySmall, fontWeight = FontWeight.SemiBold)
                        Text("0.0 mL", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        Text("%.1f mL".format(v), style = MaterialTheme.typography.bodySmall, fontWeight = FontWeight.Bold, color = RnAccent.amber)
                    }
                }
                Card(shape = RnShapes.lg, colors = CardDefaults.cardColors(containerColor = RnAccent.amber.copy(alpha = 0.12f))) {
                    Column(Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text("Law of Equivalence (V₁N₁ = V₂N₂)", style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold, color = RnAccent.amberDark)
                        Text("N_acid = (V_base × N_base) / V_acid", style = MaterialTheme.typography.bodySmall, fontWeight = FontWeight.Bold)
                        Text("Concordant Titre Volume = 20.00 mL · Strength = 0.100 N (3.65 g/L HCl)", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
            }
        }
    }
}

/* ── 2. QUALITATIVE SALT ANALYSIS ───────────────────────────────────────── */

private val FLAME_COLORS: Map<String, Pair<Color, String>> = mapOf(
    "Cu2+" to (Color(0xFF22C55E) to "Brilliant Greenish-Blue (Peacock Feather)"),
    "Ca2+" to (Color(0xFFEA580C) to "Brick Red Flame"),
    "Ba2+" to (Color(0xFFA3E635) to "Apple Green Flame"),
    "Na+" to (Color(0xFFFACC15) to "Golden Yellow Flame"),
    "K+" to (Color(0xFFC084FC) to "Lilac / Violet Flame"),
    "Fe3+" to (Color(0xFFE2E8F0) to "No Characteristic Flame (Non-volatile)"),
    "Pb2+" to (Color(0xFF93C5FD) to "Dull Greyish-Blue"),
)

@Composable
private fun SaltAnalysisSim() {
    var cation by rememberSaveable { mutableStateOf("Cu2+") }
    var anion by rememberSaveable { mutableStateOf("SO42-") }
    var activeTest by rememberSaveable { mutableStateOf("flame") }

    val flame = FLAME_COLORS[cation] ?: (Color(0xFF38BDF8) to "No characteristic flame")
    val wetResult = when (activeTest) {
        "wet-nh4oh" -> when (cation) {
            "Cu2+" -> "Pale Blue ppt of Cu(OH)₂ (dissolves in excess to deep azure blue [Cu(NH₃)₄]²⁺)" to Color(0xFF0284C7)
            "Fe3+" -> "Reddish-Brown gelatinous ppt of Fe(OH)₃" to Color(0xFF78350F)
            "Pb2+" -> "White ppt of Pb(OH)₂" to Color(0xFFF8FAFC)
            else -> "No characteristic precipitate" to Color(0xFFE2E8F0)
        }
        "wet-k4fecn6" -> when (cation) {
            "Cu2+" -> "Chocolate Brown ppt of Cu₂[Fe(CN)₆]" to Color(0xFF451A03)
            "Fe3+" -> "Intense Prussian Blue ppt/colloid of Fe₄[Fe(CN)₆]₃" to Color(0xFF1E3A8A)
            else -> "No distinct colored precipitate" to Color(0xFFE2E8F0)
        }
        "barium-chloride" -> if (anion == "SO42-") "Heavy White ppt of BaSO₄ (insoluble in dil. HCl)" to Color(0xFFF8FAFC) else "No precipitate" to Color(0xFFE2E8F0)
        "silver-nitrate" -> when (anion) {
            "Cl-" -> "Curdy White ppt of AgCl (soluble in NH₄OH)" to Color(0xFFFFFFFF)
            "Br-" -> "Pale Yellow ppt of AgBr (sparingly soluble)" to Color(0xFFFEF08A)
            "I-" -> "Bright Yellow ppt of AgI (insoluble in NH₄OH)" to Color(0xFFEAB308)
            else -> "No precipitate" to Color(0xFFE2E8F0)
        }
        else -> "" to Color.Transparent
    }

    Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        StudioCanvas {
            Text("Salt: $cation + $anion · Test: ${activeTest.replace('-', ' ')}", style = MaterialTheme.typography.labelSmall, color = Color(0xFFFCD34D))
            Box(Modifier.fillMaxWidth().height(160.dp), contentAlignment = Alignment.Center) {
                if (activeTest == "flame") {
                    Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Box(
                            Modifier.size(56.dp, 90.dp).background(flame.first, RoundedCornerShape(50)),
                        )
                        Text(flame.second, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold, color = Color(0xFFE2E8F0))
                    }
                } else {
                    Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        // Test tube with the precipitate colour
                        Box(Modifier.size(52.dp, 110.dp).background(Color(0x600F172A), RoundedCornerShape(bottomStart = 26.dp, bottomEnd = 26.dp))) {
                            Box(Modifier.fillMaxWidth().padding(2.dp).height(80.dp).background(wetResult.second, RoundedCornerShape(bottomStart = 24.dp, bottomEnd = 24.dp)))
                        }
                        Text(wetResult.first, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold, color = Color(0xFFFBBF24))
                    }
                }
            }
            Text(
                "Diagnostic Inference: Confirms presence of the ${
                    if (activeTest == "barium-chloride" || activeTest == "silver-nitrate") anion else cation
                } radical",
                style = MaterialTheme.typography.labelSmall,
                fontWeight = FontWeight.SemiBold,
                color = Color(0xFF6EE7B7),
            )
        }
        Card(Modifier.fillMaxWidth(), shape = RnShapes.lg) {
            Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    listOf(
                        "flame" to "🔥 Flame Test (Dry)",
                        "wet-nh4oh" to "🧪 NH₄OH Test",
                        "wet-k4fecn6" to "🍫 K₄[Fe(CN)₆] Test",
                        "silver-nitrate" to "⚪ AgNO₃ (Halides)",
                        "barium-chloride" to "🛡️ BaCl₂ (Sulphate)",
                    ).forEach { (id, label) ->
                        FilterChip(selected = activeTest == id, onClick = { activeTest = id }, label = { Text(label) })
                    }
                }
                Text("Cation (Basic Radical)", style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold)
                Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    listOf("Cu2+" to "Cu²⁺ (Group II)", "Fe3+" to "Fe³⁺ (Group III)", "Pb2+" to "Pb²⁺ (Group I)", "Ba2+" to "Ba²⁺ (Group V)", "Ca2+" to "Ca²⁺ (Group V)", "Na+" to "Na⁺").forEach { (id, label) ->
                        FilterChip(selected = cation == id, onClick = { cation = id }, label = { Text(label) })
                    }
                }
                Text("Anion (Acidic Radical)", style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold)
                Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    listOf("SO42-" to "SO₄²⁻", "Cl-" to "Cl⁻", "Br-" to "Br⁻", "I-" to "I⁻", "CO32-" to "CO₃²⁻").forEach { (id, label) ->
                        FilterChip(selected = anion == id, onClick = { anion = id }, label = { Text(label) })
                    }
                }
            }
        }
        Card(Modifier.fillMaxWidth(), shape = RnShapes.xl) {
            Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text("Systematic Salt Analysis Blueprint", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                Text("Group I (dil. HCl): Pb²⁺ → White ppt PbCl₂", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                Text("Group II (H₂S + dil. HCl): Cu²⁺ → Black ppt CuS", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                Text("Group III (NH₄Cl + NH₄OH): Fe³⁺ → Brown ppt Fe(OH)₃, Al³⁺ → Gelatinous white", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
        }
    }
}

/* ── 3. CHEMICAL KINETICS CLOCK REACTION ────────────────────────────────── */

@Composable
private fun KineticsSim() {
    var concentration by rememberSaveable { mutableFloatStateOf(0.1f) }
    var temperatureC by rememberSaveable { mutableFloatStateOf(25f) }
    var elapsedS by rememberSaveable { mutableIntStateOf(0) }
    var isRunning by rememberSaveable { mutableStateOf(false) }

    // t ∝ 1/(k·[Na₂S₂O₃]) with Arrhenius doubling every 10 °C
    val reactionTime = maxOf(4, ((4.0 / concentration) / Math.pow(2.0, ((temperatureC - 25) / 10.0))).roundToInt())
    val opacity = min(100, elapsedS * 100 / reactionTime)

    LaunchedEffect(isRunning, reactionTime) {
        while (isRunning && elapsedS < reactionTime) {
            delay(1000)
            elapsedS += 1
            if (elapsedS >= reactionTime) isRunning = false
        }
    }

    Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        StudioCanvas {
            Text("Na₂S₂O₃ + 2HCl → 2NaCl + SO₂ + S↓ + H₂O", style = MaterialTheme.typography.labelSmall, color = Color(0xFFFCD34D))
            Box(Modifier.fillMaxWidth().height(150.dp), contentAlignment = Alignment.Center) {
                Box(Modifier.size(150.dp).background(Color(0xFFE2E8F0), RoundedCornerShape(16.dp)), contentAlignment = Alignment.Center) {
                    Text("✕", style = MaterialTheme.typography.displaySmall, fontWeight = FontWeight.Black, color = Color(0xFF0F172A))
                    Box(
                        Modifier.size(140.dp).background(Color(0xFFF5F5F4).copy(alpha = opacity / 100f), RoundedCornerShape(12.dp)),
                        contentAlignment = Alignment.Center,
                    ) {
                        if (opacity >= 100) Text("Cross Disappeared! ⏱️", style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold)
                    }
                }
            }
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                Text("Stopwatch: $elapsedS s", style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold, color = Color(0xFFFBBF24))
                Text("$opacity% Opaque (Sulfur Precipitated)", style = MaterialTheme.typography.labelSmall, color = Color(0xFFE2E8F0))
            }
        }
        Card(Modifier.fillMaxWidth(), shape = RnShapes.lg) {
            Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    FilterChip(selected = false, onClick = { isRunning = !isRunning }, label = { Text(if (isRunning) "⏸ Pause Stopwatch" else "▶ Start Reaction (Add HCl)") })
                    FilterChip(selected = false, onClick = { elapsedS = 0; isRunning = false }, label = { Text("↺ Reset") })
                }
                Text("Na₂S₂O₃ Concentration: $concentration M", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold)
                Slider(value = concentration, onValueChange = { concentration = (it * 50).roundToInt() / 50f; elapsedS = 0 }, valueRange = 0.02f..0.2f)
                Text("Temperature: ${temperatureC.roundToInt()} °C", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold)
                Slider(value = temperatureC, onValueChange = { temperatureC = (it / 5).roundToInt() * 5f; elapsedS = 0 }, valueRange = 15f..55f)
                Text("Expected Time: $reactionTime s", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
        }
        Card(Modifier.fillMaxWidth(), shape = RnShapes.xl) {
            Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text("Rate of Reaction vs Concentration", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                Text("Reaction Order: First Order in Thiosulphate", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                Text("Rate (1/t): %.4f s⁻¹".format(1.0 / reactionTime), style = MaterialTheme.typography.bodySmall, fontWeight = FontWeight.Bold, color = RnAccent.emerald)
                Text(
                    "Rate of reaction is directly proportional to concentration of sodium thiosulphate. The 1/t vs concentration plot is a straight line through the origin.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }
    }
}

/* ── 4. ORGANIC FUNCTIONAL GROUP DIAGNOSTICS ────────────────────────────── */

private data class OrganicDiagnostic(val reagent: String, val observation: String, val reaction: String, val tubeColor: Color)

private val ORGANIC_DIAGNOSTICS: Map<String, OrganicDiagnostic> = mapOf(
    "aldehyde" to OrganicDiagnostic(
        "Tollens' Reagent (Ammoniacal AgNO₃)",
        "Shining Silver Mirror deposited on inner glass wall of test tube ✨",
        "R-CHO + 2[Ag(NH₃)₂]⁺ + 3OH⁻ → R-COO⁻ + 2Ag↓ (Silver mirror) + 4NH₃ + 2H₂O",
        Color(0xFFCBD5E1),
    ),
    "alcohol" to OrganicDiagnostic(
        "Sodium metal (Dry piece)",
        "Brisk effervescence with evolution of colourless H₂ gas (burns with pop sound)",
        "2R-OH + 2Na → 2R-ONa + H₂↑",
        Color(0x66CBD5E1),
    ),
    "phenol" to OrganicDiagnostic(
        "Neutral Ferric Chloride (FeCl₃)",
        "Deep violet / purple coloration formed",
        "6C₆H₅OH + FeCl₃ → [Fe(OC₆H₅)₆]³⁻ (Violet complex) + 3H⁺ + 3Cl⁻",
        Color(0xCC6B21A8),
    ),
    "carboxylic" to OrganicDiagnostic(
        "Sodium Bicarbonate (NaHCO₃)",
        "Brisk effervescence of CO₂ gas (turns lime water milky)",
        "R-COOH + NaHCO₃ → R-COONa + CO₂↑ + H₂O",
        Color(0x6638BDF8),
    ),
    "amine" to OrganicDiagnostic(
        "Carbylamine Test (CHCl₃ + alc. KOH)",
        "Extremely offensive / foul smell of isocyanide (carbylamine)",
        "R-NH₂ + CHCl₃ + 3KOH → R-NC + 3KCl + 3H₂O",
        Color(0x66F59E0B),
    ),
)

@Composable
private fun OrganicDiagnosticSim() {
    var selected by rememberSaveable { mutableStateOf("aldehyde") }
    val current = ORGANIC_DIAGNOSTICS[selected] ?: ORGANIC_DIAGNOSTICS.values.first()

    Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        StudioCanvas {
            Text("${selected.replaceFirstChar { it.uppercase() }} Diagnostic Test · Reagent: ${current.reagent}", style = MaterialTheme.typography.labelSmall, color = Color(0xFFFCD34D))
            Box(Modifier.fillMaxWidth().height(140.dp), contentAlignment = Alignment.Center) {
                // Test tube with the diagnostic observation colour
                Box(Modifier.size(64.dp, 110.dp).background(Color(0x600F172A), RoundedCornerShape(bottomStart = 30.dp, bottomEnd = 30.dp))) {
                    Box(
                        Modifier.fillMaxWidth().padding(2.dp).height(82.dp)
                            .background(current.tubeColor, RoundedCornerShape(bottomStart = 28.dp, bottomEnd = 28.dp)),
                    )
                }
            }
            Text(current.observation, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold, color = Color(0xFFFBBF24))
        }
        Card(Modifier.fillMaxWidth(), shape = RnShapes.lg) {
            Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("Select Organic Functional Group", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold)
                Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    ORGANIC_DIAGNOSTICS.keys.forEach { id ->
                        FilterChip(selected = selected == id, onClick = { selected = id }, label = { Text(id.replaceFirstChar { it.uppercase() }) })
                    }
                }
            }
        }
        Card(Modifier.fillMaxWidth(), shape = RnShapes.xl) {
            Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text("Chemical Reaction Equation", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                Text(current.reaction, style = MaterialTheme.typography.bodySmall, fontWeight = FontWeight.Medium)
            }
        }
    }
}
