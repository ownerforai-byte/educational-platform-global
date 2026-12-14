package com.ravikisan.platform.compose.ui.screens.practical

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
import androidx.compose.foundation.layout.fillMaxSize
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
import androidx.compose.ui.draw.blur
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.ravikisan.platform.compose.ui.theme.RnAccent
import com.ravikisan.platform.compose.ui.theme.RnShapes
import kotlinx.coroutines.delay
import kotlin.math.cos
import kotlin.math.min
import kotlin.math.roundToInt
import kotlin.math.sin

/**
 * Native port of the website's `BiologyPracticalStudio`
 * (`frontend/components/practical/biology-practical-studio.tsx`): the virtual
 * compound microscope (six slide specimens, objective turret, fine focus
 * blur, iris diaphragm light), potato osmometer & Ganong's potometer
 * physiology timers, biochemical nutrient tests and the floral taxonomy
 * diagram keys.
 */

private data class BiologyLab(val id: String, val label: String, val emoji: String)

private val BIOLOGY_LABS = listOf(
    BiologyLab("microscope", "Virtual Microscope", "🔬"),
    BiologyLab("physiology", "Osmosis & Transpiration", "🌱"),
    BiologyLab("biochemical", "Biomolecule Tests", "🧪"),
    BiologyLab("floral", "Floral Diagrams & Keys", "🌸"),
)

@Composable
internal fun BiologyPracticalStudio() {
    var activeLab by rememberSaveable { mutableStateOf(BIOLOGY_LABS.first().id) }
    Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Card(Modifier.fillMaxWidth(), shape = RnShapes.xl) {
            Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("Virtual Biology Apparatus Workbench", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                Text(
                    "Virtual compound microscope, live potato osmometer, potometer transpiration, biochemical nutrient tests & floral diagrams",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }
        Row(
            Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            BIOLOGY_LABS.forEach { lab ->
                FilterChip(selected = activeLab == lab.id, onClick = { activeLab = lab.id }, label = { Text("${lab.emoji} ${lab.label}") })
            }
        }
        when (activeLab) {
            "microscope" -> MicroscopeSim()
            "physiology" -> PlantPhysiologySim()
            "biochemical" -> BiochemicalTestsSim()
            else -> FloralTaxonomySim()
        }
    }
}

/* ── 1. VIRTUAL COMPOUND MICROSCOPE ─────────────────────────────────────── */

private data class MicroSlide(
    val id: String,
    val title: String,
    val category: String,
    val description: String,
    val structures: List<String>,
    val stain: String,
)

private val MICRO_SLIDES = listOf(
    MicroSlide(
        "onion-root-mitosis", "Mitosis in Onion Root Tip (Squash Mount)", "Cytology",
        "Meristematic cells exhibiting distinct mitotic stages: Prophase (condensed chromosomes), Metaphase (equatorial plate alignment), Anaphase (sister chromatids pulling apart), and Telophase (daughter nuclei forming).",
        listOf("Chromosomes", "Equatorial Plate", "Spindle Fibres", "Cell Plate"),
        "Acetocarmine / Feulgen Stain (Pink-Red)",
    ),
    MicroSlide(
        "onion-peel", "Onion Epidermal Peel Mount", "Plant Anatomy",
        "Rectangular epidermal cells arranged in neat rows. Clear prominent cell walls, peripheral cytoplasm, large central vacuole, and distinct stained nuclei.",
        listOf("Cell Wall", "Nucleus", "Cytoplasm", "Vacuole"),
        "Iodine / Safranin Solution",
    ),
    MicroSlide(
        "human-cheek", "Human Cheek Squamous Epithelial Cells", "Animal Histology",
        "Polygonal, flat animal cells without rigid walls. Prominent dark-blue stained spherical central nucleus and finely granular cytoplasm.",
        listOf("Plasma Membrane", "Spherical Nucleus", "Granular Cytoplasm"),
        "Methylene Blue Stain",
    ),
    MicroSlide(
        "human-blood", "Human Blood Smear (Leishman Stain)", "Human Physiology",
        "Abundant biconcave enucleated red blood cells (Erythrocytes), multi-lobed neutrophils, large spherical nucleus lymphocytes, bilobed eosinophils, and tiny thrombocytes.",
        listOf("Erythrocytes (RBC)", "Neutrophils", "Lymphocytes", "Platelets"),
        "Leishman's Stain (Eosin + Methylene Blue)",
    ),
    MicroSlide(
        "dicot-stem", "Dicot Stem (Helianthus / Sunflower T.S.)", "Plant Anatomy",
        "Wedge-shaped open vascular bundles arranged in a neat concentric ring. Prominent pith in center, multilayered cortex, and active vascular cambium layer.",
        listOf("Epidermis & Cuticle", "Cortex", "Endodermis", "Xylem & Phloem Bundles", "Central Pith"),
        "Safranin and Fast Green Double Stain",
    ),
    MicroSlide(
        "stomatal-peel", "Stomatal Peel of Leaf (Tradescantia)", "Plant Physiology",
        "Kidney/bean-shaped guard cells flanking the stomatal aperture pore. Guard cells contain dense green chloroplasts and are surrounded by irregular epidermal subsidiary cells.",
        listOf("Guard Cells", "Stomatal Pore", "Chloroplasts", "Subsidiary Cells"),
        "Safranin Stain",
    ),
)

@Composable
private fun MicroscopeSim() {
    var slideId by rememberSaveable { mutableStateOf(MICRO_SLIDES.first().id) }
    var objective by rememberSaveable { mutableFloatStateOf(40f) }
    var fineFocus by rememberSaveable { mutableFloatStateOf(50f) }
    var lightIntensity by rememberSaveable { mutableFloatStateOf(85f) }

    val slide = MICRO_SLIDES.first { it.id == slideId }
    // Focus blur: 0 blur when fineFocus == 50 (same 0.15 px per step as the web)
    val blurPx = (abs(fineFocus - 50f) * 0.15f)
    val magnification = objective * 10

    Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        StudioCanvas {
            Text(
                "Magnification: ${magnification.roundToInt()}× (10× Eyepiece × ${objective.roundToInt()}× Objective)",
                style = MaterialTheme.typography.labelSmall, color = Color(0xFF6EE7B7),
            )
            Box(Modifier.fillMaxWidth().height(240.dp), contentAlignment = Alignment.Center) {
                // Circular eyepiece field with focus blur + iris-light dimming
                Box(
                    Modifier
                        .size(220.dp)
                        .then(if (blurPx > 0.5f) Modifier.blur(blurPx.dp) else Modifier)
                        .background(
                            when (slideId) {
                                "onion-root-mitosis" -> Color(0xFFFDF2F8)
                                "onion-peel" -> Color(0xFFFEFCE8)
                                "human-cheek" -> Color(0xFFEFF6FF)
                                "human-blood" -> Color(0xFFFFF1F2)
                                else -> Color(0xFFF0FDF4)
                            },
                            CircleShape,
                        )
                        .padding(8.dp),
                ) {
                    Canvas(Modifier.fillMaxSize()) {
                        val c = size.minDimension / 2f
                        val center = Offset(c, c)
                        when (slide.id) {
                            "onion-root-mitosis" -> {
                                val cell = c / 2.4f
                                for (r in 0..4) for (col in 0..4) {
                                    val ox = Offset(c - cell * 2 + col * cell, c - cell * 2 + r * cell)
                                    drawRect(Color(0xFFFCE7F3), ox, Size(cell * 0.85f, cell * 0.85f))
                                    drawRect(Color(0xFFF472B6), ox, Size(cell * 0.85f, cell * 0.85f), style = Stroke(1.5f))
                                    val phase = (r + col) % 4
                                    if (phase == 0) drawLine(Color(0xFFBE185D), Offset(ox.x + cell * 0.42f, ox.y + cell * 0.2f), Offset(ox.x + cell * 0.42f, ox.y + cell * 0.65f), 4f)
                                    else drawCircle(Color(0xFFDB2777), cell * 0.18f, Offset(ox.x + cell * 0.42f, ox.y + cell * 0.42f))
                                }
                            }
                            "onion-peel" -> {
                                for (r in 0..3) for (col in 0..3) {
                                    val ox = Offset(c - c * 0.8f + col * c * 0.4f, c - c * 0.75f + r * c * 0.38f)
                                    drawRoundRect(Color(0xFFFEF9C3), ox, Size(c * 0.36f, c * 0.3f), CornerRadius(4f))
                                    drawRoundRect(Color(0xFFCA8A04), ox, Size(c * 0.36f, c * 0.3f), CornerRadius(4f), style = Stroke(2f))
                                    drawCircle(Color(0xFF854D0E), c * 0.06f, Offset(ox.x + c * 0.25f, ox.y + c * 0.15f))
                                }
                            }
                            "human-cheek" -> {
                                drawCircle(Color(0xFFDBEAFE), c * 0.42f, Offset(c * 0.75f, c * 0.7f))
                                drawCircle(Color(0xFF3B82F6), c * 0.42f, Offset(c * 0.75f, c * 0.7f), style = Stroke(1.5f))
                                drawCircle(Color(0xFF1E40AF), c * 0.09f, Offset(c * 0.75f, c * 0.7f))
                                drawCircle(Color(0xFFDBEAFE), c * 0.34f, Offset(c * 1.35f, c * 1.4f))
                                drawCircle(Color(0xFF3B82F6), c * 0.34f, Offset(c * 1.35f, c * 1.4f), style = Stroke(1.5f))
                                drawCircle(Color(0xFF1E40AF), c * 0.08f, Offset(c * 1.35f, c * 1.4f))
                            }
                            "human-blood" -> {
                                repeat(20) { i ->
                                    val ox = Offset(c * 0.2f + (i % 5) * c * 0.4f + (i % 3) * 8f, c * 0.2f + (i / 5) * c * 0.4f)
                                    drawCircle(Color(0xFFFECDD3), c * 0.1f, ox)
                                    drawCircle(Color(0xFFF43F5E), c * 0.1f, ox, style = Stroke(2f))
                                }
                                drawCircle(Color(0xFFE0E7FF), c * 0.16f, center)
                                drawCircle(Color(0xFF4338CA), c * 0.05f, Offset(center.x - c * 0.05f, center.y - c * 0.03f))
                                drawCircle(Color(0xFF4338CA), c * 0.05f, Offset(center.x + c * 0.06f, center.y - c * 0.04f))
                                drawCircle(Color(0xFF4338CA), c * 0.05f, Offset(center.x, center.y + c * 0.06f))
                            }
                            "dicot-stem" -> {
                                drawCircle(Color.Transparent, c * 0.9f, center, style = Stroke(3f))
                                repeat(8) { i ->
                                    val ang = i * 2.0 * Math.PI / 8
                                    val bx = center.x + (c * 0.62 * cos(ang)).toFloat()
                                    val by = center.y + (c * 0.62 * sin(ang)).toFloat()
                                    drawPath(
                                        androidx.compose.ui.graphics.Path().apply {
                                            moveTo(bx, by - c * 0.08f)
                                            lineTo(bx + c * 0.08f, by - c * 0.08f)
                                            lineTo(bx + c * 0.05f, by + c * 0.1f)
                                            lineTo(bx - c * 0.05f, by + c * 0.1f)
                                            close()
                                        },
                                        Color(0xFFCA8A04),
                                    )
                                    drawCircle(Color(0xFF0284C7), c * 0.03f, Offset(bx, by - c * 0.04f))
                                }
                                drawCircle(Color(0x99FEF08A), c * 0.28f, center)
                            }
                            else -> { // stomatal-peel
                                val pore = Offset(center.x, center.y)
                                drawOval(Color(0xFF86EFAC), Offset(pore.x - c * 0.28f, pore.y - c * 0.3f), Size(c * 0.24f, c * 0.6f))
                                drawOval(Color(0xFF86EFAC), Offset(pore.x + c * 0.04f, pore.y - c * 0.3f), Size(c * 0.24f, c * 0.6f))
                                drawOval(Color(0xFF14532D), Offset(pore.x - c * 0.03f, pore.y - c * 0.25f), Size(c * 0.06f, c * 0.5f))
                                listOf(-0.16f, 0.0f, 0.16f).forEach { dy ->
                                    drawCircle(Color(0xFF15803D), c * 0.025f, Offset(pore.x - c * 0.16f, pore.y + c * dy))
                                    drawCircle(Color(0xFF15803D), c * 0.025f, Offset(pore.x + c * 0.16f, pore.y + c * dy))
                                }
                            }
                        }
                    }
                }
                // Iris diaphragm dim overlay (light < 100%)
                if (lightIntensity < 100f) {
                    Box(Modifier.size(220.dp).background(Color.Black.copy(alpha = (1 - lightIntensity / 100f) * 0.6f), CircleShape))
                }
            }
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                Text("Specimen: ${slide.title}", style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold, color = Color(0xFF6EE7B7), modifier = Modifier.weight(1f))
                Text("Stain: ${slide.stain}", style = MaterialTheme.typography.labelSmall, color = Color(0xFFE2E8F0), modifier = Modifier.weight(1f))
            }
            Text(
                if (blurPx < 0.5f) "Focus: Crystal Sharp ✨" else "Focus: Blurry — adjust the fine focus knob",
                style = MaterialTheme.typography.labelSmall,
                color = if (blurPx < 0.5f) Color(0xFF6EE7B7) else Color(0xFFFBBF24),
            )
        }
        Card(Modifier.fillMaxWidth(), shape = RnShapes.lg) {
            Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("Objective Turret", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold)
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    listOf(4f, 10f, 40f, 100f).forEach { mag ->
                        FilterChip(selected = objective == mag, onClick = { objective = mag }, label = { Text("${mag.roundToInt()}×") })
                    }
                }
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("Fine Focus Knob", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold)
                    Text("Auto-Focus = 50", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.primary)
                }
                Slider(value = fineFocus, onValueChange = { fineFocus = it }, valueRange = 0f..100f)
                Text("Substage Iris Diaphragm (Light): ${lightIntensity.roundToInt()}%", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold)
                Slider(value = lightIntensity, onValueChange = { lightIntensity = it }, valueRange = 30f..100f)
                Text("Slide Library", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold)
                MICRO_SLIDES.forEach { s ->
                    FilterChip(
                        selected = slideId == s.id,
                        onClick = { slideId = s.id; fineFocus = 50f },
                        label = { Text(s.title, maxLines = 1) },
                        modifier = Modifier.fillMaxWidth(),
                    )
                }
            }
        }
        Card(Modifier.fillMaxWidth(), shape = RnShapes.xl) {
            Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text("Microscopic Identification Key", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                Text(slide.description, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                Text("Key Structures to Label:", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold)
                slide.structures.forEach { Text("• $it", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant) }
                Card(shape = RnShapes.lg, colors = CardDefaults.cardColors(containerColor = RnAccent.emerald.copy(alpha = 0.12f))) {
                    Text(
                        "Examiner Viva Tip: Always focus under low power (10×) first before moving to high power (40×). Never use coarse adjustment under 40× or 100× to prevent cracking the slide!",
                        Modifier.padding(12.dp),
                        style = MaterialTheme.typography.bodySmall,
                    )
                }
            }
        }
    }
}

/** abs helper for Floats (kotlin.math.abs already available, kept local name). */
private fun abs(v: Float): Float = if (v < 0) -v else v

/* ── 2. PLANT PHYSIOLOGY (OSMOMETER & POTOMETER) ────────────────────────── */

@Composable
private fun PlantPhysiologySim() {
    var activeExp by rememberSaveable { mutableStateOf("osmometer") }
    var sucrosePercent by rememberSaveable { mutableFloatStateOf(20f) }
    var elapsedMins by rememberSaveable { mutableIntStateOf(0) }
    var windSpeed by rememberSaveable { mutableFloatStateOf(1f) }

    // Auto-run timer: 1 simulated minute per 400 ms tick, like the web interval.
    LaunchedEffect(activeExp, sucrosePercent, windSpeed) {
        elapsedMins = 0
        while (elapsedMins < 60) {
            delay(400)
            elapsedMins += 1
        }
    }

    val osmoticRise = min(45.0, (sucrosePercent / 20.0) * kotlin.math.sqrt(elapsedMins.toDouble()) * 5.0)
    val bubbleTravel = min(10.0, elapsedMins * 0.4 * windSpeed)

    Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        StudioCanvas {
            Text(
                if (activeExp == "osmometer") "Potato Osmometer (Endosmosis)" else "Ganong's Potometer (Transpiration)",
                style = MaterialTheme.typography.labelSmall, color = Color(0xFF6EE7B7),
            )
            Canvas(Modifier.fillMaxWidth().height(140.dp)) {
                if (activeExp == "osmometer") {
                    // Petri dish
                    drawRoundRect(Color(0x990284C7), Offset(size.width * 0.1f, size.height * 0.75f), Size(size.width * 0.8f, size.height * 0.2f), CornerRadius(6f))
                    // Potato block with cavity filled by rising sugar solution
                    val cavityX = size.width * 0.4f
                    val cavityW = size.width * 0.2f
                    val rise = (osmoticRise / 45.0).toFloat() * size.height * 0.5f
                    drawRect(Color(0xFFD97706), Offset(cavityX - cavityW * 0.4f, size.height * 0.15f), Size(cavityW * 1.8f, size.height * 0.7f))
                    drawRect(Color(0xFF3B82F6), Offset(cavityX, size.height * 0.65f - rise), Size(cavityW, rise + 4f))
                } else {
                    // Capillary tube with travelling bubble
                    val tubeY = size.height * 0.5f
                    drawRoundRect(Color(0x1494A3B8), Offset(size.width * 0.1f, tubeY), Size(size.width * 0.7f, size.height * 0.16f), CornerRadius(4f))
                    val bubbleX = (size.width * 0.15f + (bubbleTravel / 10.0).toFloat() * size.width * 0.55f)
                    drawCircle(Color(0xFFF8FAFC), size.height * 0.05f, Offset(bubbleX, tubeY + size.height * 0.08f))
                    drawCircle(Color(0xFFDC2626), size.height * 0.05f, Offset(bubbleX, tubeY + size.height * 0.08f), style = Stroke(2f))
                    // Leafy shoot
                    drawCircle(Color(0xFF22C55E), size.height * 0.14f, Offset(size.width * 0.85f, size.height * 0.25f))
                    drawCircle(Color(0xFF16A34A), size.height * 0.11f, Offset(size.width * 0.78f, size.height * 0.42f))
                }
            }
            Text(
                if (activeExp == "osmometer") "Liquid Rise: +${"%.1f".format(osmoticRise)} mm"
                else "Bubble Displacement: ${"%.1f".format(bubbleTravel)} cm",
                style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold, color = Color(0xFF6EE7B7),
            )
            Text("Time Elapsed: $elapsedMins mins", style = MaterialTheme.typography.labelSmall, color = Color(0xFFE2E8F0))
        }
        Card(Modifier.fillMaxWidth(), shape = RnShapes.lg) {
            Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    FilterChip(selected = activeExp == "osmometer", onClick = { activeExp = "osmometer" }, label = { Text("Potato Osmometer Lab") })
                    FilterChip(selected = activeExp == "potometer", onClick = { activeExp = "potometer" }, label = { Text("Ganong's Potometer Lab") })
                }
                if (activeExp == "osmometer") {
                    Text("Sucrose Sugar Concentration: ${sucrosePercent.roundToInt()}%", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold)
                    Slider(value = sucrosePercent, onValueChange = { sucrosePercent = (it / 5).roundToInt() * 5f }, valueRange = 5f..40f)
                } else {
                    Text("Wind & Light Speed Factor: ${windSpeed.roundToInt()}×", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold)
                    Slider(value = windSpeed, onValueChange = { windSpeed = it.roundToInt().toFloat() }, valueRange = 1f..4f)
                }
            }
        }
        Card(Modifier.fillMaxWidth(), shape = RnShapes.xl) {
            Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text("Physiological Principle", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                Text(
                    "Endosmosis: Net movement of solvent (water) molecules from a region of higher water potential (petri dish) to lower water potential (cavity sugar solution) through the semi-permeable cell membranes of potato cells.",
                    style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
                Text(
                    "Transpiration Pull: Evaporation of water from mesophyll cell surfaces in leaves generates negative hydrostatic tension (transpiration pull) drawing water along the xylem capillary column.",
                    style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }
    }
}

/* ── 3. BIOCHEMICAL NUTRIENT TESTS ──────────────────────────────────────── */

private data class BioTest(val title: String, val sample: String, val reagent: String, val result: String, val color: Color, val principle: String)

private val BIO_TESTS = mapOf(
    "benedict" to BioTest(
        "Benedict's Test for Reducing Sugars", "Glucose Solution (1%)", "Benedict's Qualitative Reagent",
        "Brick-Red Precipitate of Cu₂O 🧱", Color(0xFFDC2626),
        "Alkaline copper(II) sulfate is reduced by free aldehyde/ketone group of reducing sugar to insoluble red copper(I) oxide on heating.",
    ),
    "iodine" to BioTest(
        "Iodine Test for Starch", "Starch Extract (Potato)", "Iodine - Potassium Iodide (IKI) Solution",
        "Intense Blue-Black Complex 🌌", Color(0xFF1E1B4B),
        "Iodine triiodide ions (I₃⁻) slip into the helical amylose coils of starch forming an intense blue-black charge transfer coordination complex.",
    ),
    "biuret" to BioTest(
        "Biuret Test for Proteins & Peptides", "Egg Albumin / Dilute Milk", "1% CuSO₄ + 40% NaOH (Biuret Reagent)",
        "Deep Violet / Purple Coloration 💜", Color(0xFF7E22CE),
        "Cu²⁺ ions in alkaline medium coordinate with nitrogen atoms in peptide bonds (-CONH-) forming a characteristic violet chelate complex.",
    ),
    "sudan" to BioTest(
        "Sudan III Test for Lipids & Fats", "Vegetable Oil / Ghee", "Sudan III Dye Solution",
        "Bright Red Stained Floating Lipid Layer 🔴", Color(0xFFEA580C),
        "Sudan III is a lysochrome (fat-soluble dye) that selectively partitions into non-polar lipid droplets giving a distinct red ring/globules.",
    ),
)

@Composable
private fun BiochemicalTestsSim() {
    var selected by rememberSaveable { mutableStateOf("benedict") }
    val current = BIO_TESTS[selected] ?: BIO_TESTS.values.first()

    Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        StudioCanvas {
            Text("${current.title} · Sample: ${current.sample}", style = MaterialTheme.typography.labelSmall, color = Color(0xFF6EE7B7))
            Box(Modifier.fillMaxWidth().height(140.dp), contentAlignment = Alignment.Center) {
                Box(Modifier.size(60.dp, 105.dp).background(Color(0x600F172A), RoundedCornerShape(bottomStart = 28.dp, bottomEnd = 28.dp))) {
                    Box(
                        Modifier.fillMaxWidth().padding(2.dp).height(78.dp)
                            .background(current.color, RoundedCornerShape(bottomStart = 26.dp, bottomEnd = 26.dp)),
                    )
                }
            }
            Text("Observation: ${current.result}", style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold, color = Color(0xFF6EE7B7))
        }
        Card(Modifier.fillMaxWidth(), shape = RnShapes.lg) {
            Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    listOf("benedict" to "🍬 Benedict's", "iodine" to "🥔 Iodine", "biuret" to "🥩 Biuret", "sudan" to "🧈 Sudan III").forEach { (id, label) ->
                        FilterChip(selected = selected == id, onClick = { selected = id }, label = { Text(label) })
                    }
                }
            }
        }
        Card(Modifier.fillMaxWidth(), shape = RnShapes.xl) {
            Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text("Biochemical Reaction Principle", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                Text(current.principle, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                Text("Reagent: ${current.reagent}", style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Medium)
            }
        }
    }
}

/* ── 4. FLORAL TAXONOMY & DIAGRAMS ──────────────────────────────────────── */

private data class FloralFamily(val name: String, val formula: String, val calyx: String, val corolla: String, val androecium: String, val gynoecium: String, val examples: String, val stamenCount: Int)

private val FLORAL_FAMILIES = mapOf(
    "solanaceae" to FloralFamily(
        "Solanaceae (Potato / Nightshade Family)", "⊕ ⚥ K(5) C(5) A5 G(2)",
        "5 sepals, gamosepalous (fused), persistent, valvate aestivation",
        "5 petals, gamopetalous (infundibuliform/rotate), valvate",
        "5 stamens, epipetalous, alternipetalous, basifixed/dithecous anthers",
        "Bicarpellary, syncarpous, superior ovary, obliquely placed, swollen placenta with numerous ovules (axile placentation)",
        "Solanum tuberosum (Potato), Solanum lycopersicum (Tomato), Nicotiana tabacum (Tobacco)", 5,
    ),
    "brassicaceae" to FloralFamily(
        "Brassicaceae / Cruciferae (Mustard Family)", "⊕ ⚥ K2+2 C4 A2+4 G(2)",
        "4 sepals, polysepalous in two whorls (2 outer + 2 inner)",
        "4 petals, polypetalous, cruciform (cross-shaped) arrangement",
        "6 stamens, tetradynamous condition (2 outer short + 4 inner long)",
        "Bicarpellary, syncarpous, superior ovary, unilocular becoming bilocular by false septum (replum), parietal placentation",
        "Brassica campestris (Mustard), Raphanus sativus (Radish)", 6,
    ),
    "fabaceae" to FloralFamily(
        "Fabaceae / Papilionaceae (Pea / Legume Family)", "% ⚥ K(5) C1+2+(2) A(9)+1 G1",
        "5 sepals, gamosepalous, imbricate or valvate",
        "5 petals, polypetalous, papilionaceous (vexillum + wings + keel), vexillary aestivation",
        "10 stamens, diadelphous condition [(9)+1]",
        "Monocarpellary, superior ovary, unilocular with marginal placentation",
        "Pisum sativum (Pea), Cicer arietinum (Gram), Phaseolus vulgaris", 10,
    ),
    "liliaceae" to FloralFamily(
        "Liliaceae (Lily / Monocot Family)", "⊕ ⚥ P3+3 A3+3 G(3)",
        "Perianth 6 tepals in two whorls (3+3), often fused into tube",
        "Represented as perianth (homochlamydeous)",
        "6 stamens in two whorls (3+3), epitepalous",
        "Tricarpellary, syncarpous, superior trilocular ovary with axile placentation",
        "Allium cepa (Onion), Allium sativum (Garlic), Aloe vera", 6,
    ),
)

@Composable
private fun FloralTaxonomySim() {
    var selected by rememberSaveable { mutableStateOf("solanaceae") }
    val family = FLORAL_FAMILIES[selected] ?: FLORAL_FAMILIES.values.first()

    Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        StudioCanvas {
            Text("${family.name} · ${family.formula}", style = MaterialTheme.typography.labelSmall, color = Color(0xFF6EE7B7))
            Canvas(Modifier.fillMaxWidth().height(180.dp)) {
                val c = Offset(size.width / 2, size.height / 2)
                val r = size.minDimension / 2.4f
                // Mother axis dot
                drawCircle(Color(0xFFF8FAFC), 4f, Offset(c.x, c.y - r * 1.15f))
                // Calyx ring
                drawCircle(Color(0xFF22C55E), r, c, style = Stroke(2.5f))
                // Corolla ring
                drawCircle(Color(0xFFEAB308), r * 0.72f, c, style = Stroke(2.5f))
                // Androecium dots
                repeat(family.stamenCount) { i ->
                    val ang = i * 2.0 * Math.PI / family.stamenCount
                    drawCircle(
                        Color(0xFFF97316), 5f,
                        Offset(c.x + (r * 0.45 * cos(ang)).toFloat(), c.y + (r * 0.45 * sin(ang)).toFloat()),
                    )
                }
                // Gynoecium ovary
                drawCircle(Color(0x66EC4899), r * 0.2f, c)
                drawCircle(Color(0xFFDB2777), r * 0.2f, c, style = Stroke(2f))
            }
            Text("Floral Formula: ${family.formula}", style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold, color = Color(0xFF6EE7B7))
        }
        Card(Modifier.fillMaxWidth(), shape = RnShapes.lg) {
            Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    FLORAL_FAMILIES.keys.forEach { id ->
                        FilterChip(selected = selected == id, onClick = { selected = id }, label = { Text(id.replaceFirstChar { it.uppercase() }) })
                    }
                }
            }
        }
        Card(Modifier.fillMaxWidth(), shape = RnShapes.xl) {
            Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text("Diagnostic Floral Characters", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                Text("Calyx: ${family.calyx}", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                Text("Corolla: ${family.corolla}", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                Text("Androecium: ${family.androecium}", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                Text("Gynoecium: ${family.gynoecium}", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                Text("Common Plants: ${family.examples}", style = MaterialTheme.typography.bodySmall, fontWeight = FontWeight.Medium, color = RnAccent.emeraldDeep)
            }
        }
    }
}
