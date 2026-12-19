package com.ravikisan.platform.compose.ui.screens.study

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.core.contract.MobileNoteItemDto
import com.ravikisan.platform.compose.core.contract.MobileUnitDto
import com.ravikisan.platform.compose.data.repository.NoteContentMapper
import com.ravikisan.platform.compose.data.repository.RecentUnitsStore
import com.ravikisan.platform.compose.data.repository.SyllabusRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

/**
 * One reader section mapped from real note content (r-notes HTML blocks).
 * Kept UI-shape-agnostic so the screen maps it onto NoteReader components.
 */
data class ReaderSectionUi(val heading: String, val paragraphs: List<String>)

/**
 * State for the unit reader screen.
 *
 * Route arg format (set by CurriculumScreen / SyllabusScreen — navigation is
 * untouched):
 *   `<classSlug>:<subjectSlug>:<unitSlug>` — class-scoped (curriculum family);
 *   `<subjectSlug>:<unitSlug>` — legacy unscoped form (SyllabusScreen / Search).
 *   Legacy plain unit ids resolve via the fake ONLY in unit tests; the UI never
 *   falls back to fakes.
 */
data class StudyUnitUiState(
    val loading: Boolean = false,
    val error: String? = null,
    val fromCache: Boolean = false,
    val classSlug: String? = null,
    val subjectSlug: String = "",
    val unitSlug: String = "",
    val webPath: String = "",
    val unit: MobileUnitDto? = null,
    val noteTitle: String = "",
    val noteIntro: String = "",
    val sections: List<ReaderSectionUi> = emptyList(),
    val noteFromCache: Boolean = false,
)

@HiltViewModel
class StudyUnitViewModel @Inject constructor(
    private val repository: SyllabusRepository,
    private val recents: RecentUnitsStore,
    private val bundledUnits: BundledUnitSource,
) : ViewModel() {

    private val _state = MutableStateFlow(StudyUnitUiState())
    val state: StateFlow<StudyUnitUiState> = _state

    /**
     * Resolve the unit metadata (official bundled syllabus first, then units
     * endpoint fallback offline-tolerant) and then the note content chain:
     * catalog (`/api/mobile/notes?subject=<subject slug>&chapter=<unit title>`)
     * → content (`/api/r-notes/:id`). Every hop serves the Room cache offline.
     */
    fun load(routeArg: String) {
        // 3-part class-scoped id (curriculum family) or legacy 2-part id.
        val parsed = parseUnitRouteArg(routeArg)
        if (parsed == null) {
            _state.value = StudyUnitUiState(error = "Open a unit from the syllabus list")
            return
        }
        val classSlug = parsed.classSlug
        val subjectSlug = parsed.subjectSlug
        val unitSlug = parsed.unitSlug
        // Classes 6–10 are served from the static website syllabus, not the DB
        // units endpoint: resolve the unit + its topic outline from the bundled
        // syllabus (the website's unit page is an outline of these topics).
        val lowerUnit = LowerGradeSyllabus.unitFor(classSlug, subjectSlug, unitSlug)
        val canonicalLowerSubject = LowerGradeSyllabus.canonicalSubject(classSlug, subjectSlug)
        val track = classSlug?.takeIf { it.endsWith("-notes") }
            ?: if (classSlug?.startsWith("class-12") == true) "class-12-notes" else "class-11-notes"
        if (lowerUnit != null) {
            val lowerSubject = LowerGradeSyllabus.subjectFor(classSlug, subjectSlug)
            val index = lowerSubject?.units?.indexOfFirst { it.id == unitSlug } ?: 0
            _state.value = StudyUnitUiState(
                loading = false,
                classSlug = classSlug,
                subjectSlug = subjectSlug,
                unitSlug = unitSlug,
                webPath = "/$track/$canonicalLowerSubject/$unitSlug",
                unit = MobileUnitDto(
                    id = lowerUnit.id,
                    slug = lowerUnit.id,
                    title = lowerUnit.title,
                    order = index + 1,
                    topicCount = lowerUnit.topics.size,
                ),
                noteTitle = lowerUnit.title,
                noteIntro = lowerUnit.topics.joinToString("\n"),
                sections = listOf(ReaderSectionUi(heading = "Topics", paragraphs = lowerUnit.topics)),
            )
            recents.record(routeArg, lowerUnit.title)
            return
        }

        val canonicalSlug = resolveCanonicalUnitSlug(track, subjectSlug, unitSlug)
        val bundledList = bundledUnits.units(track, subjectSlug, 0)
        val unitNumberMatch = UNIT_INDEX_REGEX.matchEntire(canonicalSlug)
            ?.groupValues?.getOrNull(1)?.toIntOrNull()
            ?.let { idx -> bundledList.getOrNull(idx - 1) }
        val bundledMatch = bundledList.firstOrNull {
            it.slug == unitSlug || it.slug == canonicalSlug || it.syllabusId == canonicalSlug
        } ?: unitNumberMatch

        if (bundledMatch != null) {
            val embedSegment = bundledMatch.syllabusId?.trim()?.takeIf { it.isNotEmpty() } ?: bundledMatch.slug
            _state.value = StudyUnitUiState(
                loading = false,
                classSlug = classSlug,
                subjectSlug = subjectSlug,
                unitSlug = bundledMatch.slug,
                webPath = "/$track/$subjectSlug/chapters/$embedSegment",
                unit = bundledMatch,
            )
            recents.record(routeArg, bundledMatch.title)
            viewModelScope.launch {
                loadNotesForUnit(subjectSlug, bundledMatch)
            }
            return
        }

        // Wait for repository.loadUnits to resolve the canonical syllabusId before
        // publishing webPath, avoiding a premature 404 load on unresolved DB slugs.
        _state.value = StudyUnitUiState(
            loading = true,
            classSlug = classSlug,
            subjectSlug = subjectSlug,
            unitSlug = unitSlug,
            webPath = "",
        )
        viewModelScope.launch {
            // 1. Unit metadata (class-scoped when the id carries a class track).
            when (val unitsResult = repository.loadUnits(subjectSlug, classSlug)) {
                is SyllabusRepository.Result.Unavailable -> {
                    _state.value = _state.value.copy(loading = false, error = unitsResult.message)
                    return@launch
                }
                else -> {
                    val units = payloadUnits(unitsResult)
                    val unit = units.firstOrNull {
                        it.slug == unitSlug || it.slug == canonicalSlug || it.syllabusId == canonicalSlug
                    }
                    if (unit == null) {
                        _state.value = _state.value.copy(
                            loading = false,
                            error = "Unit not found in $subjectSlug",
                        )
                        return@launch
                    }
                    val embedSegment = unit.syllabusId?.trim()?.takeIf { it.isNotEmpty() } ?: canonicalSlug
                    _state.value = _state.value.copy(
                        loading = false,
                        unit = unit,
                        fromCache = unitsResult is SyllabusRepository.Result.Cached,
                        webPath = "/$track/$subjectSlug/chapters/$embedSegment",
                    )
                    // Device-local "continue studying" recents for Home.
                    recents.record(routeArg, unit.title)
                }
            }
            // 2. Notes catalog for this chapter (unit title == chapter name).
            val unit = _state.value.unit ?: return@launch
            loadNotesForUnit(subjectSlug, unit)
        }
    }

    private suspend fun loadNotesForUnit(subjectSlug: String, unit: MobileUnitDto) {
        when (val catalogResult = repository.loadNotes(subject = subjectSlug, chapter = unit.title)) {
            is SyllabusRepository.Result.Unavailable -> {
                // Bundled/web chapter still renders even when offline or notes endpoint is unavailable.
                if (_state.value.unit == null) {
                    _state.value = _state.value.copy(error = catalogResult.message)
                }
            }
            else -> {
                val items = payloadCatalog(catalogResult)
                _state.value = _state.value.copy(
                    noteFromCache = catalogResult is SyllabusRepository.Result.Cached,
                )
                val first = items.firstOrNull()
                if (first == null) {
                    // No published notes for this chapter yet — outline/webview still renders.
                    _state.value = _state.value.copy(noteIntro = "", sections = emptyList())
                    return
                }
                loadNoteContent(first)
            }
        }
    }

    private suspend fun loadNoteContent(item: MobileNoteItemDto) {
        when (val contentResult = repository.loadNoteContent(item.id)) {
            is SyllabusRepository.Result.Unavailable -> {
                _state.value = _state.value.copy(error = contentResult.message)
            }
            is SyllabusRepository.Result.Fresh -> renderNote(contentResult.payload, fromCache = false)
            is SyllabusRepository.Result.Cached -> renderNote(contentResult.payload, fromCache = true)
        }
    }

    private fun renderNote(payload: SyllabusRepository.Payload, fromCache: Boolean) {
        val note = (payload as? SyllabusRepository.Payload.NoteContent)?.note
        if (note == null) {
            _state.value = _state.value.copy(error = "Note content unavailable")
            return
        }
        val mapped = NoteContentMapper.map(note)
        _state.value = _state.value.copy(
            noteTitle = mapped.title,
            noteIntro = mapped.intro,
            sections = mapped.sections.map { ReaderSectionUi(it.heading, it.paragraphs) },
            noteFromCache = fromCache,
        )
    }

    fun dismissError() {
        _state.value = _state.value.copy(error = null)
    }

    private fun payloadUnits(result: SyllabusRepository.Result): List<MobileUnitDto> =
        when (result) {
            is SyllabusRepository.Result.Fresh ->
                (result.payload as? SyllabusRepository.Payload.Units)?.units ?: emptyList()
            is SyllabusRepository.Result.Cached ->
                (result.payload as? SyllabusRepository.Payload.Units)?.units ?: emptyList()
            is SyllabusRepository.Result.Unavailable -> emptyList()
        }

    private fun payloadCatalog(result: SyllabusRepository.Result): List<MobileNoteItemDto> =
        when (result) {
            is SyllabusRepository.Result.Fresh ->
                (result.payload as? SyllabusRepository.Payload.NoteCatalog)?.items ?: emptyList()
            is SyllabusRepository.Result.Cached ->
                (result.payload as? SyllabusRepository.Payload.NoteCatalog)?.items ?: emptyList()
            is SyllabusRepository.Result.Unavailable -> emptyList()
        }

    companion object {
        private val UNIT_INDEX_REGEX = Regex("^unit-(\\d+)$")

        private val LEGACY_DB_CHAPTER_SLUGS: Map<String, Map<String, Map<String, String>>> = mapOf(
            "class-11-notes" to mapOf(
                "physics" to mapOf(
                    "physical-world" to "physical-quantities",
                    "laws-of-motion" to "dynamics",
                    "work-energy-power" to "work-energy-and-power",
                    "system-of-particles" to "dynamics",
                    "rotational-motion" to "circular-motion",
                    "properties-of-matter" to "elasticity",
                    "thermodynamics" to "heat-and-temperature",
                    "kinetic-theory" to "ideal-gas",
                    "oscillations-waves" to "circular-motion",
                ),
                "chemistry" to mapOf(
                    "some-basic-concepts" to "foundation-and-fundamentals",
                    "structure-of-atom" to "atomic-structure",
                    "classification-elements" to "classification-of-elements-and-periodic-table",
                    "chemical-bonding" to "chemical-bonding-and-shapes-of-molecules",
                    "thermodynamics-chem" to "states-of-matter",
                    "equilibrium" to "chemical-equilibrium",
                    "redox-reactions" to "oxidation-and-reduction",
                    "hydrogen" to "chemistry-of-non-metals",
                    "s-block" to "chemistry-of-metals",
                    "organic-chemistry-basic" to "basic-concept-of-organic-chemistry",
                ),
                "mathematics" to mapOf(
                    "statistical-methods" to "statistics-and-probability",
                    "sets" to "algebra",
                    "complex-numbers" to "algebra",
                    "quadratic-equation" to "algebra",
                    "permutation-combination" to "algebra",
                    "sequence-series" to "algebra",
                    "binomial-theorem" to "algebra",
                    "mathematical-induction" to "algebra",
                    "linear-inequalities" to "algebra",
                    "straight-lines" to "analytic-geometry",
                    "limits-derivatives" to "calculus",
                    "test-slug-with-hyphens" to "algebra",
                ),
                "biology" to mapOf(
                    "the-living-world" to "introduction-to-biology",
                    "biological-classification" to "introductory-microbiology",
                    "plant-kingdom" to "floral-diversity",
                    "animal-kingdom" to "faunal-diversity",
                    "morphology-flowering-plants" to "floral-diversity",
                    "anatomy-flowering-plants" to "floral-diversity",
                    "cell-structure" to "biomolecules-and-cell-biology",
                    "plant-physiology" to "vegetation",
                ),
            ),
            "class-12-notes" to mapOf(
                "physics" to mapOf(
                    "capacitors" to "electrostatics",
                    "moving-charges-magnetism" to "magnetism-and-magnetic-effect",
                    "magnetism-matter" to "magnetism-and-magnetic-effect",
                    "em-induction" to "electromagnetic-induction",
                    "em-waves" to "wave-optics",
                    "dual-nature" to "modern-physics",
                    "atoms-nuclei" to "modern-physics",
                    "semiconductors" to "modern-physics",
                ),
                "chemistry" to mapOf(
                    "solid-state" to "solutions",
                    "electrochemistry" to "electro-chemistry",
                    "general-strategy-organics" to "general-and-organic-fundamentals",
                    "haloalkanes-haloarenes" to "hydrocarbons",
                    "aldehydes-ketones-acids" to "aldehydes-ketones-carboxylic-acids",
                    "polymers" to "chemistry-in-everyday-life",
                    "chemistry-neb" to "chemistry-of-element",
                ),
                "mathematics" to mapOf(
                    "relations-functions" to "limits-and-continuity",
                    "inverse-trigonometric" to "differentiation",
                    "matrices" to "linear-programming",
                    "determinants" to "linear-programming",
                    "continuity-differentiability" to "limits-and-continuity",
                    "integrals" to "integration",
                    "dif-equations" to "differential-equations",
                    "3d-geometry" to "three-dimensional-geometry",
                ),
                "biology" to mapOf(
                    "reproduction" to "heredity-and-evolution",
                    "human-reproduction" to "heredity-and-evolution",
                    "genetics-evolution" to "heredity-and-evolution",
                    "human-health-disease" to "human-health-and-diseases",
                    "microbes" to "microbes-in-human-welfare",
                    "biotechnology" to "biotechnology-principles",
                    "ecology" to "organisms-and-environment",
                    "biology-neb" to "biodiversity-and-conservation",
                ),
            ),
        )

        /**
         * Map legacy DB chapter slugs (e.g. `properties-of-matter`,
         * `structure-of-atom`, `electrochemistry`) to their canonical NEB
         * syllabus unit id so chapter/web embeds resolve without 404.
         */
        fun resolveCanonicalUnitSlug(
            classSlug: String?,
            subjectSlug: String,
            rawSlug: String,
        ): String {
            val normalizedSlug = rawSlug.trim().lowercase()
            if (normalizedSlug.isEmpty()) return rawSlug
            val trackKey = when {
                classSlug == null -> "class-11-notes"
                classSlug.endsWith("-notes") -> classSlug
                else -> "$classSlug-notes"
            }
            return LEGACY_DB_CHAPTER_SLUGS[trackKey]?.get(subjectSlug)?.get(normalizedSlug)
                ?: rawSlug.trim()
        }

        /**
         * Parse a unit route id into its coordinates. Accepts the class-scoped
         * 3-part form `<classSlug>:<subjectSlug>:<unitSlug>` (curriculum family)
         * and the legacy 2-part form `<subjectSlug>:<unitSlug>`. Returns null for
         * any other shape (blank segments, wrong arity) so the reader shows its
         * honest "open a unit from the syllabus list" state. Pure + JVM-testable.
         */
        fun parseUnitRouteArg(routeArg: String): UnitRouteId? {
            val parts = routeArg.split(":")
            return when {
                parts.size == 3 && parts.none { it.isBlank() } -> UnitRouteId(parts[0], parts[1], parts[2])
                parts.size == 2 && parts.none { it.isBlank() } -> UnitRouteId(null, parts[0], parts[1])
                else -> null
            }
        }
    }
}

/** Coordinates carried by a unit route id (class track optional for legacy ids). */
data class UnitRouteId(val classSlug: String?, val subjectSlug: String, val unitSlug: String)
