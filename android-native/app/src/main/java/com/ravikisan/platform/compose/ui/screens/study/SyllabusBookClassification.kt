package com.ravikisan.platform.compose.ui.screens.study

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Layers
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.ravikisan.platform.compose.core.contract.MobileUnitDto
import com.ravikisan.platform.compose.ui.theme.RnAccent

data class BookOrderedUnit(
    val unit: MobileUnitDto,
    val bookOrder: Int,
)

data class SyllabusClassificationGroup(
    val code: String,
    val title: String,
    val levelHighlight: String,
    val units: List<BookOrderedUnit>,
    val totalHours: Int,
)

private data class ClassificationSpec(
    val code: String,
    val title: String,
    val levelHighlight: String,
    val unitIds: List<String>,
)

/**
 * Higher-level CDC textbook groupings (in official book order) with
 * highlighting classification levels, mirroring `book-classification.ts`.
 */
object SyllabusBookClassification {

    private val CLASSIFICATION_MAP: Map<String, Map<String, List<ClassificationSpec>>> = mapOf(
        "class-11-notes" to mapOf(
            "physics" to listOf(
                ClassificationSpec(
                    code = "Part I",
                    title = "Mechanics",
                    levelHighlight = "Foundation Level · Measurement, motion, forces, energy, gravitation & elasticity",
                    unitIds = listOf(
                        "physical-quantities",
                        "vectors",
                        "kinematics",
                        "dynamics",
                        "work-energy-and-power",
                        "circular-motion",
                        "gravitation",
                        "elasticity",
                    ),
                ),
                ClassificationSpec(
                    code = "Part II",
                    title = "Heat & Thermodynamics",
                    levelHighlight = "Thermal Level · Temperature, expansion, calorimetry, heat flow & kinetic gas laws",
                    unitIds = listOf(
                        "heat-and-temperature",
                        "thermal-expansion",
                        "quantity-of-heat",
                        "rate-of-heat-flow",
                        "ideal-gas",
                    ),
                ),
                ClassificationSpec(
                    code = "Part III",
                    title = "Optics",
                    levelHighlight = "Geometrical Optics Level · Curved mirrors, refraction, prisms, lenses & dispersion",
                    unitIds = listOf(
                        "reflection-at-curved-mirror",
                        "refraction-at-plane-surfaces",
                        "refraction-through-prisms",
                        "lenses",
                        "dispersion",
                    ),
                ),
                ClassificationSpec(
                    code = "Part IV",
                    title = "Electricity & Magnetism",
                    levelHighlight = "Electrostatics & Circuits Level · Charge, field, potential, capacitance & DC networks",
                    unitIds = listOf(
                        "electric-charges",
                        "electric-field",
                        "potential-potential-difference-and-potential-energy",
                        "capacitor",
                        "dc-circuits",
                    ),
                ),
                ClassificationSpec(
                    code = "Part V",
                    title = "Modern Physics",
                    levelHighlight = "Quantum & Frontier Level · Nuclear structure, solid-state matter & modern physics trends",
                    unitIds = listOf("nuclear-physics", "solids", "recent-trends-in-physics"),
                ),
            ),
            "chemistry" to listOf(
                ClassificationSpec(
                    code = "Part I",
                    title = "General & Physical Chemistry",
                    levelHighlight = "Theoretical & Quantitative Level · Mole concept, quantum atom, bonding, redox & equilibrium",
                    unitIds = listOf(
                        "foundation-and-fundamentals",
                        "stoichiometry",
                        "atomic-structure",
                        "classification-of-elements-and-periodic-table",
                        "chemical-bonding-and-shapes-of-molecules",
                        "oxidation-and-reduction",
                        "states-of-matter",
                        "chemical-equilibrium",
                    ),
                ),
                ClassificationSpec(
                    code = "Part II",
                    title = "Inorganic Chemistry",
                    levelHighlight = "Elemental & Coordination Level · Non-metals, reactive metals & bio-inorganic roles",
                    unitIds = listOf(
                        "chemistry-of-non-metals",
                        "chemistry-of-metals",
                        "bio-inorganic-chemistry",
                    ),
                ),
                ClassificationSpec(
                    code = "Part III",
                    title = "Organic Chemistry",
                    levelHighlight = "Carbon-Framework Level · Nomenclature, isomerism, mechanisms & aliphatic/aromatic hydrocarbons",
                    unitIds = listOf(
                        "basic-concept-of-organic-chemistry",
                        "fundamental-principles-of-organic-chemistry",
                        "hydrocarbons",
                        "aromatic-hydrocarbons",
                    ),
                ),
                ClassificationSpec(
                    code = "Part IV",
                    title = "Applied Chemistry",
                    levelHighlight = "Industrial & Applied Level · Chemical engineering fundamentals & industrial syntheses",
                    unitIds = listOf(
                        "fundamentals-of-applied-chemistry",
                        "modern-chemical-manufactures",
                    ),
                ),
            ),
            "biology" to listOf(
                ClassificationSpec(
                    code = "Part A",
                    title = "Botany",
                    levelHighlight = "Plant & Cellular Level · Biomolecules, cell division, plant taxonomy, microbes & ecology",
                    unitIds = listOf(
                        "biomolecules-and-cell-biology",
                        "floral-diversity",
                        "introductory-microbiology",
                        "ecology",
                        "vegetation",
                    ),
                ),
                ClassificationSpec(
                    code = "Part B",
                    title = "Zoology",
                    levelHighlight = "Animal & Evolutionary Level · Origin of life, animal phyla, adaptation & wildlife conservation",
                    unitIds = listOf(
                        "introduction-to-biology",
                        "evolutionary-biology",
                        "faunal-diversity",
                        "biota-and-environment",
                        "conservation-biology",
                    ),
                ),
            ),
            "mathematics" to listOf(
                ClassificationSpec(
                    code = "Group I",
                    title = "Algebra & Trigonometry",
                    levelHighlight = "Symbolic & Structural Level · Logic, sets, real numbers, functions, matrices & trigonometry",
                    unitIds = listOf("algebra", "trigonometry"),
                ),
                ClassificationSpec(
                    code = "Group II",
                    title = "Geometry & Vectors",
                    levelHighlight = "Spatial & Coordinate Level · Straight lines, pair of lines, circles & vector operations",
                    unitIds = listOf("analytic-geometry", "vectors"),
                ),
                ClassificationSpec(
                    code = "Group III",
                    title = "Statistics, Calculus & Applied",
                    levelHighlight = "Analytical & Applied Level · Dispersion, probability, limits, derivatives, integrals & mechanics",
                    unitIds = listOf(
                        "statistics-and-probability",
                        "calculus",
                        "computational-methods-or-mechanics",
                    ),
                ),
            ),
            "english" to listOf(
                ClassificationSpec(
                    code = "Section I",
                    title = "Language Development",
                    levelHighlight = "Communicative Core Level · Theme-based reading, grammar & academic vocabulary",
                    unitIds = listOf("language-development", "language-and-grammar"),
                ),
                ClassificationSpec(
                    code = "Section II",
                    title = "Literature",
                    levelHighlight = "Literary Appreciation Level · Short stories, poems, essays & one-act plays",
                    unitIds = listOf("reading-and-comprehension", "literature-essays-plays"),
                ),
                ClassificationSpec(
                    code = "Section III",
                    title = "Writing & Critical Thinking",
                    levelHighlight = "Expression & Reasoning Level · Essays, reports, arguments & analytical writing",
                    unitIds = listOf("writing-and-composition", "critical-thinking"),
                ),
            ),
            "nepali" to listOf(
                ClassificationSpec(
                    code = "खण्ड क",
                    title = "भाषा र व्याकरण",
                    levelHighlight = "भाषिक आधार तह · वर्णविन्यास, पदवर्ग, वाक्य संरचना र व्याकरण",
                    unitIds = listOf("bhasha-ra-vyakarana"),
                ),
                ClassificationSpec(
                    code = "खण्ड ख",
                    title = "साहित्य अध्ययन",
                    levelHighlight = "साहित्यिक विश्लेषण तह · निर्धारित पाठ १–१२, कथा, कविता, निबन्ध र संस्कृति",
                    unitIds = listOf("sahitya-adhyayan", "katha-natak-ra-sanskriti"),
                ),
                ClassificationSpec(
                    code = "खण्ड ग",
                    title = "लेखन र रचना",
                    levelHighlight = "सिर्जनात्मक लेखन तह · अनुच्छेद, चिठी, प्रतिवेदन, समीक्षा र निबन्ध लेखन",
                    unitIds = listOf("lekhan-ra-rachana"),
                ),
            ),
        ),
        "class-12-notes" to mapOf(
            "physics" to listOf(
                ClassificationSpec(
                    code = "Part I",
                    title = "Electricity & Magnetism",
                    levelHighlight = "Electrodynamics Level · Fields, Kirchhoff circuits, magnetic effects, EMI & AC circuits",
                    unitIds = listOf(
                        "electrostatics",
                        "current-electricity",
                        "magnetism-and-magnetic-effect",
                        "electromagnetic-induction",
                        "alternating-current",
                    ),
                ),
                ClassificationSpec(
                    code = "Part II",
                    title = "Optics",
                    levelHighlight = "Optical Physics Level · Optical instruments, interference, diffraction & polarization",
                    unitIds = listOf("ray-optics", "wave-optics"),
                ),
                ClassificationSpec(
                    code = "Part III",
                    title = "Modern Physics & Electronics",
                    levelHighlight = "Quantum & Digital Level · Photoelectric effect, Bohr atom, radioactivity & communication",
                    unitIds = listOf("modern-physics", "communication-systems"),
                ),
            ),
            "chemistry" to listOf(
                ClassificationSpec(
                    code = "Part I",
                    title = "Physical Chemistry",
                    levelHighlight = "Energetics & Rates Level · Colligative properties, electrode potentials & reaction kinetics",
                    unitIds = listOf("solutions", "electro-chemistry", "chemical-kinetics"),
                ),
                ClassificationSpec(
                    code = "Part II",
                    title = "Organic Chemistry",
                    levelHighlight = "Functional Group Level · Haloalkanes, alcohols, carbonyls, amines & biomolecules",
                    unitIds = listOf(
                        "general-and-organic-fundamentals",
                        "hydrocarbons",
                        "alcohols-phenols-ethers",
                        "aldehydes-ketones-carboxylic-acids",
                        "amines",
                        "biomolecules",
                    ),
                ),
                ClassificationSpec(
                    code = "Part III",
                    title = "Inorganic & Applied Chemistry",
                    levelHighlight = "Transition & Practical Level · Transition/heavy metals, polymers, medicines & everyday chemistry",
                    unitIds = listOf("chemistry-of-element", "chemistry-in-everyday-life"),
                ),
            ),
            "biology" to listOf(
                ClassificationSpec(
                    code = "Part A",
                    title = "Genetics & Applied Biology",
                    levelHighlight = "Inheritance & Health Level · Genetics, immunity, food production & applied microbes",
                    unitIds = listOf(
                        "heredity-and-evolution",
                        "human-health-and-diseases",
                        "strategies-for-food-production",
                        "microbes-in-human-welfare",
                    ),
                ),
                ClassificationSpec(
                    code = "Part B",
                    title = "Biotechnology",
                    levelHighlight = "Genetic Engineering Level · Recombinant DNA tools, PCR, GM crops & medical biotech",
                    unitIds = listOf("biotechnology-principles", "biotechnology-applications"),
                ),
                ClassificationSpec(
                    code = "Part C",
                    title = "Ecology & Environment",
                    levelHighlight = "Biosphere & Conservation Level · Ecosystems, biodiversity hotspots & environmental stewardship",
                    unitIds = listOf(
                        "organisms-and-environment",
                        "biodiversity-and-conservation",
                        "environmental-issues",
                    ),
                ),
            ),
            "mathematics" to listOf(
                ClassificationSpec(
                    code = "Group I",
                    title = "Calculus & Differential Equations",
                    levelHighlight = "Continuous Analysis Level · Continuity, derivatives, integrals & differential equations",
                    unitIds = listOf(
                        "limits-and-continuity",
                        "differentiation",
                        "integration",
                        "differential-equations",
                    ),
                ),
                ClassificationSpec(
                    code = "Group II",
                    title = "Vectors & 3D Geometry",
                    levelHighlight = "3D Spatial Level · Scalar/vector products, direction cosines, lines & planes in space",
                    unitIds = listOf("vector-algebra", "three-dimensional-geometry"),
                ),
                ClassificationSpec(
                    code = "Group III",
                    title = "Optimization & Probability",
                    levelHighlight = "Decision & Stochastic Level · Linear optimization, Bayes theorem & probability distributions",
                    unitIds = listOf("linear-programming", "probability"),
                ),
            ),
            "english" to listOf(
                ClassificationSpec(
                    code = "Section I",
                    title = "Language & Grammar",
                    levelHighlight = "Advanced Proficiency Level · Academic discourse, syntax accuracy & usage",
                    unitIds = listOf("language-development", "grammar"),
                ),
                ClassificationSpec(
                    code = "Section II",
                    title = "Literature",
                    levelHighlight = "Critical Interpretation Level · Theme, character, style & literary devices",
                    unitIds = listOf("literary-analysis"),
                ),
                ClassificationSpec(
                    code = "Section III",
                    title = "Communication & Writing",
                    levelHighlight = "Applied Expression Level · Academic essays, formal reports & oral fluency",
                    unitIds = listOf("writing-skills", "oral-communication"),
                ),
            ),
            "nepali" to listOf(
                ClassificationSpec(
                    code = "खण्ड क",
                    title = "भाषा तथा व्याकरण",
                    levelHighlight = "उच्च भाषिक तह · मानक नेपाली व्याकरण, शब्दनिर्माण र वाक्य विश्लेषण",
                    unitIds = listOf("bhasha-tatha-vyakaran"),
                ),
                ClassificationSpec(
                    code = "खण्ड ख",
                    title = "साहित्य अध्ययन",
                    levelHighlight = "विमर्श तथा संस्कृति तह · निर्धारित पाठ १–१२ र नेपाली समाज-संस्कृति",
                    unitIds = listOf("sahitya-adhyayan", "sanskriti-tatha-samaj"),
                ),
                ClassificationSpec(
                    code = "खण्ड ग",
                    title = "लेखन कौशल",
                    levelHighlight = "व्यावहारिक लेखन तह · औपचारिक पत्र, प्रतिवेदन, सम्पादकीय र निबन्ध",
                    unitIds = listOf("lekhan-koushal"),
                ),
            ),
        ),
    )

    fun groupUnits(
        classSlug: String?,
        subjectSlug: String,
        units: List<MobileUnitDto>,
    ): List<SyllabusClassificationGroup> {
        if (units.isEmpty()) return emptyList()
        val track = classSlug?.let { if (it.endsWith("-notes")) it else "$it-notes" }.orEmpty()
        val specs = CLASSIFICATION_MAP[track]?.get(subjectSlug)
        if (specs.isNullOrEmpty()) {
            val items = units.mapIndexed { index, unit -> BookOrderedUnit(unit, index + 1) }
            return listOf(
                SyllabusClassificationGroup(
                    code = "Book Order",
                    title = "Textbook Sequence",
                    levelHighlight = "Curriculum Foundation Level · Official CDC textbook sequence",
                    units = items,
                    totalHours = items.sumOf { it.unit.hours ?: 0 },
                ),
            )
        }

        val byKey = LinkedHashMap<String, MobileUnitDto>()
        for (unit in units) {
            byKey[unit.syllabusId ?: unit.slug] = unit
            byKey.putIfAbsent(unit.slug, unit)
            byKey.putIfAbsent(unit.id, unit)
        }

        val consumed = HashSet<String>()
        val groups = mutableListOf<SyllabusClassificationGroup>()
        var runningOrder = 1

        for (spec in specs) {
            val groupItems = mutableListOf<BookOrderedUnit>()
            for (canonicalId in spec.unitIds) {
                val unit = byKey[canonicalId] ?: continue
                if (!consumed.add(unit.id + ":" + unit.slug)) continue
                groupItems.add(BookOrderedUnit(unit, runningOrder++))
            }
            if (groupItems.isNotEmpty()) {
                groups.add(
                    SyllabusClassificationGroup(
                        code = spec.code,
                        title = spec.title,
                        levelHighlight = spec.levelHighlight,
                        units = groupItems,
                        totalHours = groupItems.sumOf { it.unit.hours ?: 0 },
                    ),
                )
            }
        }

        val remainder = units.filter { !consumed.contains(it.id + ":" + it.slug) }
        if (remainder.isNotEmpty()) {
            val extraItems = remainder.map { BookOrderedUnit(it, runningOrder++) }
            groups.add(
                SyllabusClassificationGroup(
                    code = if (groups.isEmpty()) "Book Order" else "Additional",
                    title = if (groups.isEmpty()) "Textbook Sequence" else "Additional Curriculum Units",
                    levelHighlight = "Curriculum Foundation Level · Official CDC textbook sequence",
                    units = extraItems,
                    totalHours = extraItems.sumOf { it.unit.hours ?: 0 },
                ),
            )
        }
        return groups
    }
}

@Composable
fun ClassificationSectionBanner(
    group: SyllabusClassificationGroup,
    modifier: Modifier = Modifier,
) {
    Card(
        modifier = modifier.fillMaxWidth(),
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(
            containerColor = MaterialTheme.colorScheme.primary.copy(alpha = 0.06f),
        ),
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.primary.copy(alpha = 0.28f)),
    ) {
        Column(
            modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Row(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier.weight(1f),
                ) {
                    Row(
                        modifier = Modifier
                            .clip(RoundedCornerShape(999.dp))
                            .background(MaterialTheme.colorScheme.primary.copy(alpha = 0.14f))
                            .padding(horizontal = 9.dp, vertical = 3.dp),
                        horizontalArrangement = Arrangement.spacedBy(4.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Icon(
                            imageVector = Icons.Filled.Layers,
                            contentDescription = null,
                            modifier = Modifier.size(12.dp),
                            tint = MaterialTheme.colorScheme.primary,
                        )
                        Text(
                            text = group.code,
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.Bold,
                            color = MaterialTheme.colorScheme.primary,
                        )
                    }
                    Text(
                        text = group.title,
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.ExtraBold,
                        color = MaterialTheme.colorScheme.onSurface,
                    )
                }
                val countMeta = buildString {
                    append("${group.units.size} ")
                    append(if (group.units.size == 1) "Unit" else "Units")
                    if (group.totalHours > 0) append(" · ${group.totalHours}h")
                }
                Text(
                    text = countMeta,
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.SemiBold,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(10.dp))
                    .background(RnAccent.amber.copy(alpha = 0.11f))
                    .border(1.dp, RnAccent.amber.copy(alpha = 0.30f), RoundedCornerShape(10.dp))
                    .padding(horizontal = 10.dp, vertical = 6.dp),
                horizontalArrangement = Arrangement.spacedBy(6.dp),
                verticalAlignment = Alignment.Top,
            ) {
                Icon(
                    imageVector = Icons.Filled.AutoAwesome,
                    contentDescription = null,
                    modifier = Modifier.padding(top = 2.dp).size(13.dp),
                    tint = RnAccent.amber,
                )
                Text(
                    text = group.levelHighlight,
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.Medium,
                    color = MaterialTheme.colorScheme.onSurface,
                )
            }
        }
    }
}

