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
) : ViewModel() {

    private val _state = MutableStateFlow(StudyUnitUiState())
    val state: StateFlow<StudyUnitUiState> = _state

    /**
     * Resolve the unit metadata (units endpoint, offline-tolerant) and then the
     * note content chain: catalog (`/api/mobile/notes?subject=<subject slug>&chapter=<unit title>`)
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
        val webPath = if (lowerUnit != null) {
            "/$track/$canonicalLowerSubject/$unitSlug"
        } else {
            "/$track/$subjectSlug/chapters/$unitSlug"
        }
        _state.value = StudyUnitUiState(
            loading = true,
            classSlug = classSlug,
            subjectSlug = subjectSlug,
            unitSlug = unitSlug,
            webPath = webPath,
        )
        if (lowerUnit != null) {
            val lowerSubject = LowerGradeSyllabus.subjectFor(classSlug, subjectSlug)
            val index = lowerSubject?.units?.indexOfFirst { it.id == unitSlug } ?: 0
            _state.value = _state.value.copy(
                loading = false,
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
        viewModelScope.launch {
            // 1. Unit metadata (class-scoped when the id carries a class track).
            when (val unitsResult = repository.loadUnits(subjectSlug, classSlug)) {
                is SyllabusRepository.Result.Unavailable -> {
                    _state.value = _state.value.copy(loading = false, error = unitsResult.message)
                    return@launch
                }
                else -> {
                    val units = payloadUnits(unitsResult)
                    val unit = units.firstOrNull { it.slug == unitSlug }
                    if (unit == null) {
                        _state.value = _state.value.copy(
                            loading = false,
                            error = "Unit not found in $subjectSlug",
                        )
                        return@launch
                    }
                    // Website embed URLs resolve by the canonical syllabus unit
                    // id the backend matched (`syllabusId`), never the raw DB
                    // chapter slug: the site 404s on a slug that is not an
                    // exact/legacy id. Fall back to the route slug while
                    // unresolved or when no syllabus unit matched.
                    val embedSegment = unit.syllabusId?.trim()?.takeIf { it.isNotEmpty() } ?: unitSlug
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
            when (val catalogResult = repository.loadNotes(subject = subjectSlug, chapter = unit.title)) {
                is SyllabusRepository.Result.Unavailable -> {
                    _state.value = _state.value.copy(error = catalogResult.message)
                    return@launch
                }
                else -> {
                    val items = payloadCatalog(catalogResult)
                    _state.value = _state.value.copy(
                        noteFromCache = catalogResult is SyllabusRepository.Result.Cached,
                    )
                    val first = items.firstOrNull()
                    if (first == null) {
                        // No published notes for this chapter yet — outline still renders.
                        _state.value = _state.value.copy(noteIntro = "", sections = emptyList())
                        return@launch
                    }
                    loadNoteContent(first)
                }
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
