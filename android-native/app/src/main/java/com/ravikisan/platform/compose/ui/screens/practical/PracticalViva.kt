package com.ravikisan.platform.compose.ui.screens.practical

import androidx.compose.foundation.background
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.ravikisan.platform.compose.ui.theme.RnAccent
import com.ravikisan.platform.compose.ui.theme.RnShapes

/**
 * Native port of the website's `VivaVoceMastery` tab
 * (`frontend/components/practical/viva-voce-mastery.tsx`): the master NEB
 * examiner viva question bank plus both study modes — the browse Q&A list and
 * the interactive flip-card drill with the "I knew it" mastered score.
 */

enum class VivaSubject { ALL, PHYSICS, CHEMISTRY, BIOLOGY }

data class VivaCard(
    val id: String,
    val subject: String,
    val experiment: String,
    val question: String,
    val answer: String,
    val examinerTip: String,
    val difficulty: String,
)

/** The exact 17-question master bank from the website component (kept in sync). */
val MASTER_VIVA_QUESTIONS: List<VivaCard> = listOf(
    VivaCard(
        "phy-1", "physics", "Vernier Caliper & Screw Gauge",
        "What is Least Count and how is it calculated for Vernier Calipers and Screw Gauge?",
        "Least count (LC) is the smallest value that can be measured directly and accurately by an instrument. For Vernier Calipers: LC = 1 Main Scale Division (MSD) - 1 Vernier Scale Division (VSD) = 1 mm - 0.9 mm = 0.1 mm (0.01 cm). For Screw Gauge: LC = Pitch / Total Number of Circular Divisions = 1.0 mm / 100 = 0.01 mm (0.001 cm).",
        "Examiners often ask: 'What happens if you decrease the pitch or increase circular divisions?' Answer: The least count decreases, making the instrument more precise.",
        "basic",
    ),
    VivaCard(
        "phy-2", "physics", "Vernier Caliper & Screw Gauge",
        "What is Zero Error, and how is it corrected?",
        "Zero error occurs when the zero mark of the movable scale does not coincide with the zero of the main scale when the jaws/studs are closed. Positive zero error (vernier zero to the right): measured value is too large, so it must be SUBTRACTED. Negative zero error (vernier zero to the left): measured value is too small, so its magnitude must be ADDED.",
        "Remember the golden rule: True Reading = Observed Reading - (± Zero Error).",
        "basic",
    ),
    VivaCard(
        "phy-3", "physics", "Simple Pendulum",
        "Why should the angular displacement of a simple pendulum be kept small (less than 4° to 10°)?",
        "The formula T = 2π√(L/g) is derived assuming simple harmonic motion (SHM), which requires the restoring force to be proportional to displacement (sin θ ≈ θ in radians). For large amplitudes, sin θ ≠ θ, and the motion becomes non-linear and anharmonic, causing the period to increase with amplitude.",
        "State the mathematical approximation sin θ ≈ θ when θ is small in radians.",
        "intermediate",
    ),
    VivaCard(
        "phy-4", "physics", "Simple Pendulum",
        "How does the time period of a simple pendulum change if it is taken to the Moon or the top of Mt. Everest?",
        "Since T = 2π√(L/g), the period T is inversely proportional to √g. On the Moon (g ≈ 1.62 m/s²) and at the top of Mt. Everest (where g is slightly lower than sea level), g decreases, hence the time period T INCREASES (the pendulum swings slower and loses time).",
        "Explain both the equation and whether the clock gains or loses time.",
        "intermediate",
    ),
    VivaCard(
        "phy-5", "physics", "Prism & Minimum Deviation",
        "What are the conditions for a prism to be in minimum deviation position?",
        "At minimum deviation (δ = Dm): (1) Angle of incidence equals angle of emergence (i₁ = i₂ = i), (2) Angle of refraction at first surface equals angle of incidence at second surface (r₁ = r₂ = r = A/2), and (3) The refracted ray inside the prism travels parallel to its base for an equilateral prism.",
        "Draw or describe the symmetry of the ray passing through the prism.",
        "pro",
    ),
    VivaCard(
        "phy-6", "physics", "Resonance Tube",
        "What is 'End Correction' in a resonance tube, and why is it necessary?",
        "Due to the inertia of vibrating air molecules, the displacement antinode does not form exactly at the open boundary of the pipe, but slightly outside it by a distance e = 0.3d (where d is internal diameter). Thus, the effective vibrating air column length is L = l + e.",
        "Formula: e = (l₂ - 3l₁) / 2 = 0.3d. Velocity v = 2f(l₂ - l₁).",
        "pro",
    ),
    VivaCard(
        "phy-7", "physics", "Meter Bridge",
        "Why is the null point preferred near the middle (around 50 cm) of the meter bridge wire?",
        "The Wheatstone bridge is most sensitive when all four resistance arms (R, S, P = l, Q = 100-l) are nearly equal in magnitude. When the balance point is near 50 cm, the fractional error (Δl / l + Δl / (100-l)) in determining resistance is minimized.",
        "Mention Wheatstone bridge sensitivity and minimizing end resistance errors.",
        "intermediate",
    ),
    VivaCard(
        "ch-1", "chemistry", "Volumetric Titration",
        "What is the difference between an Equivalence Point and an End Point in titration?",
        "The Equivalence Point (or stoichiometric point) is the theoretical stage at which the exact stoichiometric amount of titrant has been added to react completely with the analyte. The End Point is the practical point at which an observable physical change (such as indicator color change) signals that the reaction is complete.",
        "The difference between end point and equivalence point is called the Titration Error.",
        "basic",
    ),
    VivaCard(
        "ch-2", "chemistry", "Volumetric Titration",
        "Why is KMnO₄ called a 'Self-Indicator' and why is dilute H₂SO₄ used instead of HCl or HNO₃ in KMnO₄ titrations?",
        "KMnO₄ acts as a self-indicator because its MnO₄⁻ ions are intense purple, while the reduced Mn²⁺ ions are nearly colorless; one extra drop of KMnO₄ imparts a permanent pale pink color. Dilute H₂SO₄ is used because HCl would be oxidized by KMnO₄ to chlorine gas (consuming extra KMnO₄), while HNO₃ is itself a strong oxidizing agent that would compete with KMnO₄.",
        "This is one of the most frequently asked viva questions in NEB Class 11 and 12 Chemistry.",
        "pro",
    ),
    VivaCard(
        "ch-3", "chemistry", "Preparation of Standard Solution",
        "What is a Primary Standard, and why can't NaOH or anhydrous HCl be used as primary standards?",
        "A primary standard is a highly pure, stable substance with known chemical composition and high molar mass that does not absorb moisture or react with air (e.g. Oxalic acid, Anhydrous Na₂CO₃, Mohr's salt). NaOH cannot be a primary standard because it is hygroscopic and absorbs atmospheric CO₂ to form Na₂CO₃. HCl is a volatile gas dissolved in water.",
        "List the 4 criteria of a primary standard: 1. High purity, 2. Stability in air, 3. Non-hygroscopic, 4. High molar mass.",
        "intermediate",
    ),
    VivaCard(
        "ch-4", "chemistry", "Qualitative Salt Analysis",
        "Why is dilute HCl added before passing H₂S gas in Group II cation analysis?",
        "In Group II, cations (e.g. Cu²⁺, Pb²⁺) have extremely low solubility product (Ksp) of their sulphides. Dilute HCl supplies H⁺ ions, which through the Common Ion Effect suppress the degree of ionization of the weak acid H₂S, keeping the [S²⁻] concentration low enough to precipitate ONLY Group II sulphides while preventing Group IV sulphides (Zn²⁺, Ni²⁺, Mn²⁺) from precipitating prematurely.",
        "Keywords to state: Common Ion Effect, Solubility Product (Ksp), Ionic Product.",
        "pro",
    ),
    VivaCard(
        "ch-5", "chemistry", "Organic Chemistry Tests",
        "How do you distinguish between an Aldehyde and a Ketone in the laboratory?",
        "Aldehydes contain a readily oxidizable formyl hydrogen (-CHO) and reduce Tollens' reagent (ammoniacal AgNO₃) to form a shining Silver Mirror, and Fehling's solution to give a brick-red Cu₂O precipitate. Ketones (R-CO-R) lack this oxidizable hydrogen and give negative Tollens' and Fehling's tests.",
        "Mention that both aldehydes and ketones give positive 2,4-DNP (Brady's reagent) tests because both have a carbonyl group.",
        "basic",
    ),
    VivaCard(
        "bio-1", "biology", "Microscopy & Cell Mount",
        "Why is a cover slip lowered onto a biological specimen slide at a 45° angle?",
        "Lowering the cover slip gradually at a 45-degree angle using a mounted needle allows the liquid mountant (water/glycerin/stain) to spread evenly and pushes air out, preventing air bubbles from being trapped under the glass. Air bubbles appear as thick dark-ringed circles that obscure cellular structures.",
        "Explain why air bubbles interfere with microscopic observation (refraction artifact).",
        "basic",
    ),
    VivaCard(
        "bio-2", "biology", "Onion Root Tip Mitosis",
        "Why are onion root tips chosen to study mitosis, and why is acetocarmine used as the stain?",
        "Onion root tips contain the apical meristem where cells are actively and rapidly dividing by mitosis. Acetocarmine is a basic, nuclear stain with high affinity for nucleic acids (DNA/chromatin) because of its positive charge, staining chromosomes bright pink/red while leaving the cytoplasm lightly stained for high contrast.",
        "Root tips are fixed in Carnoy's fluid (1:3 glacial acetic acid:ethanol) and treated with warm 1N HCl to dissolve middle lamella pectins (maceration).",
        "intermediate",
    ),
    VivaCard(
        "bio-3", "biology", "Plant Anatomy (Dicot vs Monocot)",
        "How can you distinguish a Dicot stem from a Monocot stem under the microscope?",
        "1. Dicot Stem: Vascular bundles are wedge-shaped and arranged in a single ring, bundles are conjoint, collateral, OPEN (contain intrafascicular cambium), and a distinct central pith (medulla) is present. 2. Monocot Stem: Vascular bundles are oval, scattered throughout the ground tissue (closed, NO cambium), with sclerenchymatous bundle sheaths and NO distinct cortex or pith.",
        "The presence of cambium (open bundle) in dicots allows secondary growth.",
        "intermediate",
    ),
    VivaCard(
        "bio-4", "biology", "Potato Osmometer",
        "What is the difference between Endosmosis, Exosmosis, and Plasmolysis?",
        "Endosmosis is the inward entry of water into a cell/tissue when placed in a hypotonic solution (causes turgidity). Exosmosis is the outward movement of water when placed in a hypertonic solution. Plasmolysis is the extreme shrinkage of the protoplast away from the rigid cell wall when a plant cell is kept in a hypertonic medium due to prolonged exosmosis.",
        "Mention the role of the selectively permeable plasma membrane and vacuolar tonoplast.",
        "basic",
    ),
    VivaCard(
        "bio-5", "biology", "Floral Taxonomy",
        "What is meant by a 'Tetradynamous' androecium and in which family is it found?",
        "Tetradynamous is an arrangement of 6 stamens where the 4 inner stamens are long and the 2 outer stamens are short (2 + 4 condition). It is the diagnostic floral characteristic of the family Brassicaceae (Mustard family / Cruciferae).",
        "Do not confuse with 'Didynamous' (4 stamens: 2 long + 2 short, found in Lamiaceae).",
        "pro",
    ),
)

private fun subjectDotColor(subject: String): Color = when (subject) {
    "physics" -> RnAccent.sky
    "chemistry" -> RnAccent.amber
    else -> RnAccent.emerald
}

/** The viva tab body: subject filter, search, and both study modes. */
@Composable
internal fun PracticalVivaVoce(initialSubjectFilter: String) {
    var selectedSubject by rememberSaveable {
        mutableStateOf(VivaSubject.entries.firstOrNull { it.name.lowercase() == initialSubjectFilter } ?: VivaSubject.ALL)
    }
    var query by rememberSaveable { mutableStateOf("") }
    var flashcardMode by rememberSaveable { mutableStateOf(false) }
    var flashIndex by rememberSaveable { mutableIntStateOf(0) }
    var flipped by rememberSaveable { mutableStateOf(false) }
    var mastered by rememberSaveable { mutableIntStateOf(0) }

    val filtered = remember(selectedSubject, query) {
        val q = query.trim().lowercase()
        MASTER_VIVA_QUESTIONS.filter { card ->
            val subjectOk = selectedSubject == VivaSubject.ALL ||
                card.subject == selectedSubject.name.lowercase()
            val textOk = q.isBlank() || listOf(card.question, card.answer, card.experiment, card.examinerTip)
                .any { it.lowercase().contains(q) }
            subjectOk && textOk
        }
    }

    // Plain Column, not LazyColumn: this composable is placed inside the
    // Practical screen's own scrolling list, and a lazy list nested in a
    // scrollable crashes ("infinity maximum height constraints").
    Column(
        modifier = Modifier.fillMaxWidth(),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        run {
            Card(Modifier.fillMaxWidth(), shape = RnShapes.xl) {
                Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        Box(
                            Modifier
                                .size(40.dp)
                                .background(RnAccent.amber.copy(alpha = 0.18f), RoundedCornerShape(12.dp)),
                            contentAlignment = Alignment.Center,
                        ) { Text("🏅") }
                        Column {
                            Text("Pro Viva Voce Mastery Suite", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                            Text(
                                "Master official NEB examiner questions, trap alerts, and scoring keys",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                        }
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        FilterChip(
                            selected = !flashcardMode,
                            onClick = { flashcardMode = false },
                            label = { Text("Browse Q&A List") },
                        )
                        FilterChip(
                            selected = flashcardMode,
                            onClick = {
                                flashcardMode = true
                                flashIndex = 0
                                flipped = false
                            },
                            label = { Text("Flashcard Mode") },
                        )
                    }
                }
            }
        }
        run {
            Row(
                Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                VivaSubject.entries.forEach { subject ->
                    FilterChip(
                        selected = selectedSubject == subject,
                        onClick = {
                            selectedSubject = subject
                            flashIndex = 0
                            flipped = false
                        },
                        label = { Text(if (subject == VivaSubject.ALL) "All Subjects" else subject.name.lowercase()) },
                    )
                }
            }
        }
        run {
            OutlinedTextField(
                value = query,
                onValueChange = {
                    query = it
                    flashIndex = 0
                    flipped = false
                },
                modifier = Modifier.fillMaxWidth(),
                singleLine = true,
                placeholder = { Text("Search viva questions & concepts...") },
            )
        }
        if (filtered.isEmpty()) {
            run {
                Text(
                    "No viva questions match your search.",
                    Modifier.padding(vertical = 24.dp),
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        } else if (flashcardMode) {
            val card = filtered[flashIndex % filtered.size]
            run {
                Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text(
                            "Card ${flashIndex % filtered.size + 1} of ${filtered.size} (${card.subject.uppercase()})",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                        Text(
                            "Mastered: $mastered",
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.SemiBold,
                            color = RnAccent.emerald,
                        )
                    }
                    Card(
                        onClick = { flipped = !flipped },
                        modifier = Modifier.fillMaxWidth(),
                        shape = RnShapes.xl,
                        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant),
                    ) {
                        Column(Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                Text(
                                    card.experiment.uppercase(),
                                    style = MaterialTheme.typography.labelSmall,
                                    fontWeight = FontWeight.Bold,
                                    color = MaterialTheme.colorScheme.primary,
                                )
                                Text(
                                    card.difficulty.uppercase(),
                                    style = MaterialTheme.typography.labelSmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                )
                            }
                            if (!flipped) {
                                Text(card.question, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                                Text(
                                    "Tap the card to reveal the examiner answer",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                )
                            } else {
                                Text(
                                    card.answer,
                                    style = MaterialTheme.typography.bodyMedium,
                                )
                                Card(shape = RnShapes.lg, colors = CardDefaults.cardColors(containerColor = RnAccent.amber.copy(alpha = 0.12f))) {
                                    Text(
                                        "Examiner Secret Tip: ${card.examinerTip}",
                                        Modifier.padding(12.dp),
                                        style = MaterialTheme.typography.bodySmall,
                                    )
                                }
                            }
                        }
                    }
                    if (flipped) {
                        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                            FilterChip(
                                selected = false,
                                onClick = {
                                    flashIndex = (flashIndex + 1) % filtered.size
                                    flipped = false
                                },
                                label = { Text("❌ Need Review", color = RnAccent.rose) },
                            )
                            FilterChip(
                                selected = false,
                                onClick = {
                                    mastered += 1
                                    flashIndex = (flashIndex + 1) % filtered.size
                                    flipped = false
                                },
                                label = { Text("✅ I Knew It (+1)", color = RnAccent.emerald) },
                            )
                        }
                    }
                }
            }
        } else {
            filtered.forEach { card ->
                Card(Modifier.fillMaxWidth(), shape = RnShapes.xl) {
                    Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Box(Modifier.size(8.dp).background(subjectDotColor(card.subject), CircleShape))
                            Text(
                                card.experiment.uppercase(),
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.Bold,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                            Spacer(Modifier.weight(1f))
                            Text(
                                card.difficulty,
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                        }
                        Text(card.question, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                        Card(shape = RnShapes.lg, colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant)) {
                            Text(
                                card.answer,
                                Modifier.padding(12.dp),
                                style = MaterialTheme.typography.bodySmall,
                            )
                        }
                        Card(shape = RnShapes.lg, colors = CardDefaults.cardColors(containerColor = RnAccent.amber.copy(alpha = 0.12f))) {
                            Text(
                                "Examiner Tip: ${card.examinerTip}",
                                Modifier.padding(12.dp),
                                style = MaterialTheme.typography.bodySmall,
                            )
                        }
                    }
                }
            }
        }
    }
}
