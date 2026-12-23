package com.ravikisan.platform.compose.ui.screens.study

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.core.contract.MobileClassDto
import com.ravikisan.platform.compose.core.contract.MobileNoteItemDto
import com.ravikisan.platform.compose.core.contract.MobileTopicResourceDto
import com.ravikisan.platform.compose.core.contract.MobileUnitDto
import com.ravikisan.platform.compose.core.contract.RavikishanContentFile
import com.ravikisan.platform.compose.core.contract.UserDto
import com.ravikisan.platform.compose.data.repository.SyllabusRepository
import com.ravikisan.platform.compose.data.session.SessionStore
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Job
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

/**
 * State for the syllabus drill-down (class → subject → units) and the Theory &
 * PYQs surface. [fromCache] true = the screen is showing the offline Room cache
 * (airplane mode) — the UI must surface that honestly, not pretend it is fresh.
 *
 * [access] is the viewer's rung (the website gates the class-hub family at plus
 * and every route behind sign-in); the screen renders the locked/sign-in card
 * from it exactly like `SparkGate` + `RequireApproval`.
 */
data class SyllabusUiState(
    val loading: Boolean = false,
    val error: String? = null,
    val fromCache: Boolean = false,
    val tree: List<MobileClassDto> = emptyList(),
    val units: List<MobileUnitDto> = emptyList(),
    val unitsLoading: Boolean = false,
    val unitsFromCache: Boolean = false,
    val notes: List<MobileNoteItemDto> = emptyList(),
    val notesLoading: Boolean = false,
    val notesError: String? = null,
    val notesFromCache: Boolean = false,
    val access: StudyAccessLevel = StudyAccessLevel.GUEST,
    // ── Theory & PYQs surface (website TheorySectionView) ──
    val theoryBlocks: List<CurriculumTheoryBlock> = emptyList(),
    val theoryLoading: Boolean = false,
    val theoryError: String? = null,
    val theoryFromCache: Boolean = false,
    val pyqYears: List<CurriculumPyqYear> = emptyList(),
    val pyqLoading: Boolean = false,
    val pyqError: String? = null,
    val pyqFromCache: Boolean = false,
    // ── Books tab (chapter documents aggregated across the subject's units) ──
    val books: List<MobileBookEntry> = emptyList(),
    val booksLoading: Boolean = false,
    val booksError: String? = null,
    val booksFromCache: Boolean = false,
)

/** One filed document on the subject hub's Books tab. */
data class MobileBookEntry(
    val unitTitle: String,
    val title: String,
    val url: String,
    val kind: String,
    val description: String,
    val source: String,
    /** `chapter` = filed under this unit; `subject` = subject-wide reference. */
    val scope: String = "chapter",
)

/**
 * The syllabus units that ship in the app's bundled note corpus, as unit rows.
 * A seam: Hilt injects the asset-backed one, JVM tests get [Empty].
 */
interface BundledUnitSource {
    fun units(classSlug: String, subjectSlug: String, startOrder: Int): List<MobileUnitDto>

    object Empty : BundledUnitSource {
        override fun units(classSlug: String, subjectSlug: String, startOrder: Int) = emptyList<MobileUnitDto>()
    }
}

@HiltViewModel
class SyllabusViewModel @Inject constructor(
    private val repository: SyllabusRepository,
    private val session: SessionStore,
    private val bundledUnits: BundledUnitSource,
) : ViewModel() {

    internal var scope: CoroutineScope = viewModelScope

    /** JVM-test seam: the 2-arg form keeps existing tests compiling (guest viewer, no corpus). */
    constructor(
        repository: SyllabusRepository,
        scope: CoroutineScope,
        session: SessionStore? = null,
    ) : this(repository, session ?: GuestSessionStore, BundledUnitSource.Empty) {
        this.scope = scope
    }

    /**
     * The API lists only the units that have a DB chapter row (a partial
     * subset of the syllabus). Every syllabus unit that ships a bundled note
     * shard is appended, so the full official list is shown - 17 chemistry
     * units for class 11, not the 11 with rows.
     */
    private fun withBundledUnits(units: List<MobileUnitDto>, classSlug: String?, subjectSlug: String): List<MobileUnitDto> {
        if (classSlug == null) return units
        val official = bundledUnits.units(classSlug, subjectSlug, 0)
        // The official curriculum wins: when the bundled syllabus knows this
        // class+subject, its units ARE the list (the DB chapters are a partial,
        // differently-named subset). The API is only the fallback.
        if (official.isNotEmpty()) return official
        return units
    }

    private val _state = MutableStateFlow(SyllabusUiState())
    val state: StateFlow<SyllabusUiState> = _state.asStateFlow()
    private var unitsJob: Job? = null
    private var unitsRequestId = 0L
    private var notesJob: Job? = null
    private var theoryJob: Job? = null
    private var booksJob: Job? = null

    init {
        refreshAccess()
    }

    fun chapterAccount() = session.getUser()?.let { it.id ?: it.email }

    /** Re-read session user & tier rung so sign-in / plan changes apply immediately. */
    fun refreshAccess() {
        _state.value = _state.value.copy(access = studyAccessLevelFor(session.getUser()))
    }

    /** Load (or re-load) the class → subject tree. Cold start safe. */
    fun loadTree() {
        val access = studyAccessLevelFor(session.getUser())
        if (_state.value.loading) {
            _state.value = _state.value.copy(access = access)
            return
        }
        _state.value = _state.value.copy(loading = true, error = null, access = access)
        scope.launch {
            val latestAccess = studyAccessLevelFor(session.getUser())
            when (val result = repository.load()) {
                is SyllabusRepository.Result.Fresh ->
                    _state.value = SyllabusUiState(tree = (result.payload as SyllabusRepository.Payload.SyllabusTree).classes, access = latestAccess)
                is SyllabusRepository.Result.Cached -> {
                    val tree = result.payload as SyllabusRepository.Payload.SyllabusTree
                    _state.value = SyllabusUiState(tree = tree.classes, fromCache = true, access = latestAccess)
                }
                is SyllabusRepository.Result.Unavailable ->
                    _state.value = SyllabusUiState(error = result.message, access = latestAccess)
            }
        }
    }

    /** Load the units of one subject (drill-down level 3), class-scoped. */
    fun loadUnits(subjectSlug: String, classSlug: String? = null) {
        unitsJob?.cancel()
        val requestId = ++unitsRequestId
        _state.value = _state.value.copy(
            unitsLoading = true,
            unitsFromCache = false,
            error = null,
            units = emptyList(),
        )
        unitsJob = scope.launch {
            val result = repository.loadUnits(subjectSlug, classSlug)
            if (requestId != unitsRequestId) return@launch
            when (result) {
                is SyllabusRepository.Result.Fresh -> {
                    val units = result.payload as SyllabusRepository.Payload.Units
                    _state.value = _state.value.copy(
                        unitsLoading = false,
                        units = withBundledUnits(units.units, classSlug, subjectSlug),
                        unitsFromCache = false,
                    )
                }
                is SyllabusRepository.Result.Cached -> {
                    val units = result.payload as SyllabusRepository.Payload.Units
                    _state.value = _state.value.copy(
                        unitsLoading = false,
                        units = withBundledUnits(units.units, classSlug, subjectSlug),
                        unitsFromCache = true,
                    )
                }
                is SyllabusRepository.Result.Unavailable -> {
                    val official = if (classSlug != null) bundledUnits.units(classSlug, subjectSlug, 0) else emptyList()
                    if (official.isNotEmpty()) {
                        _state.value = _state.value.copy(
                            unitsLoading = false,
                            units = official,
                            unitsFromCache = true,
                            error = null,
                        )
                    } else {
                        _state.value = _state.value.copy(unitsLoading = false, error = result.message)
                    }
                }
            }
        }
    }

    /** Load the complete subject-filtered notes catalog, following opaque cursors. */
    fun loadNotes(subjectSlug: String) {
        notesJob?.cancel()
        _state.value = _state.value.copy(
            notes = emptyList(),
            notesLoading = true,
            notesError = null,
            notesFromCache = false,
        )
        notesJob = scope.launch {
            val collected = mutableListOf<MobileNoteItemDto>()
            var cursor: String? = null
            var usedCache = false
            do {
                when (val result = repository.loadNotes(subject = subjectSlug, cursor = cursor, limit = 100)) {
                    is SyllabusRepository.Result.Unavailable -> {
                        if (collected.isNotEmpty()) {
                            _state.value = _state.value.copy(
                                notes = collected,
                                notesLoading = false,
                                notesFromCache = true,
                            )
                        } else {
                            _state.value = _state.value.copy(notesLoading = false, notesError = result.message)
                        }
                        return@launch
                    }
                    is SyllabusRepository.Result.Fresh -> {
                        val page = result.payload as? SyllabusRepository.Payload.NoteCatalog
                        if (page == null) {
                            _state.value = _state.value.copy(notesLoading = false, notesError = "Notes catalog unavailable")
                            return@launch
                        }
                        collected += page.items
                        cursor = page.nextCursor
                    }
                    is SyllabusRepository.Result.Cached -> {
                        usedCache = true
                        val page = result.payload as? SyllabusRepository.Payload.NoteCatalog
                        if (page == null) {
                            _state.value = _state.value.copy(notesLoading = false, notesError = "Saved notes catalog is unavailable")
                            return@launch
                        }
                        collected += page.items
                        cursor = null
                    }
                }
            } while (cursor != null)
            _state.value = _state.value.copy(
                notes = collected,
                notesLoading = false,
                notesFromCache = usedCache,
            )
        }
    }

    /**
     * Load the Theory & PYQs surface for one class-track subject — the website's
     * `getSubjectPyqBank` pipeline:
     *  - theory blocks: authored banks ([CurriculumContentCatalog.theoryPaths])
     *    fetched through the content API; when a subject has NONE (every class-12
     *    subject), the r-export chapter fallback (`/api/mobile/notes?subject=` →
     *    `/api/r-notes/:id`), exactly the website's class-agnostic fallback.
     *  - PYQ years: solution-bearing banks ([CurriculumContentCatalog.pyqPaths])
     *    aggregated newest-first by [buildCurriculumPyqYears].
     */
    fun loadTheory(trackSlug: String, subjectSlug: String) {
        notesJob?.cancel()  // Cancel any pending notes load; theory + theory must not race
        theoryJob?.cancel()
        _state.value = _state.value.copy(
            theoryBlocks = emptyList(), theoryLoading = true, theoryError = null, theoryFromCache = false,
            pyqYears = emptyList(), pyqLoading = true, pyqError = null, pyqFromCache = false,
        )
        theoryJob = scope.launch {
            // ── Theory half ──
            val theoryPaths = CurriculumContentCatalog.theoryPaths(trackSlug, subjectSlug)
            if (theoryPaths.isNotEmpty()) {
                val (banks, fromCache) = fetchContentBanks(theoryPaths)
                val blocks = banks.mapNotNull { curriculumTheoryBlockOf(it.second) }
                _state.value = _state.value.copy(
                    theoryBlocks = blocks,
                    theoryLoading = false,
                    theoryFromCache = fromCache,
                    theoryError = if (blocks.isEmpty() && !fromCache) "Couldn't reach the server" else null,
                )
            } else {
                val (blocks, fromCache) = loadRExportTheoryFallback(subjectSlug)
                _state.value = _state.value.copy(
                    theoryBlocks = blocks,
                    theoryLoading = false,
                    theoryFromCache = fromCache,
                )
            }
            // ── PYQ half ──
            val pyqPaths = CurriculumContentCatalog.pyqPaths(trackSlug, subjectSlug)
            val (banks, fromCache) = fetchContentBanks(pyqPaths)
            val years = buildCurriculumPyqYears(banks)
            _state.value = _state.value.copy(
                pyqYears = years,
                pyqLoading = false,
                pyqFromCache = fromCache,
                pyqError = if (banks.isEmpty() && pyqPaths.isNotEmpty() && !fromCache) "Couldn't reach the server" else null,
            )
        }
    }

    /**
     * Books tab: the documents filed under every unit of the subject, via the
     * same chapter-resources endpoint the chapter screen's Resources section
     * uses. Bounded concurrency, deduplicated by URL, grouped under the unit
     * title the row came from. Offline-tolerant (Room cache per unit).
     */
    fun loadBooks(trackSlug: String?, subjectSlug: String) {
        val track = trackSlug.orEmpty()
        booksJob?.cancel()
        _state.value = _state.value.copy(
            books = emptyList(), booksLoading = true, booksError = null, booksFromCache = false,
        )
        booksJob = scope.launch {
            val units = _state.value.units
            if (units.isEmpty() || track.isBlank() || subjectSlug.isBlank()) {
                _state.value = _state.value.copy(booksLoading = false, booksError = "Units are still loading")
                return@launch
            }
            val seen = mutableSetOf<String>()
            val entries = mutableListOf<MobileBookEntry>()
            var fromCache = false
            var anySuccess = false
            coroutineScope {
                for (chunk in units.chunked(CONCURRENCY)) {
                    val results = chunk.map { unit -> async { unit to repository.loadTopicResources(track, subjectSlug, unit.slug) } }.awaitAll()
                    for ((unit, result) in results) {
                        val items = when (result) {
                            is SyllabusRepository.Result.Fresh -> {
                                anySuccess = true
                                (result.payload as? SyllabusRepository.Payload.TopicResources)?.items
                            }
                            is SyllabusRepository.Result.Cached -> {
                                fromCache = true
                                (result.payload as? SyllabusRepository.Payload.TopicResources)?.items
                            }
                            is SyllabusRepository.Result.Unavailable -> null
                        }
                        for (item in items.orEmpty()) {
                            if (item.url.isBlank() || !seen.add(item.url)) continue
                            val subjectWide = item.scope == "subject"
                            entries += MobileBookEntry(
                                unitTitle = if (subjectWide) SUBJECT_REFERENCE_GROUP else unit.title,
                                title = item.title,
                                url = item.url,
                                kind = item.kind,
                                description = item.description,
                                source = item.source,
                                scope = if (subjectWide) "subject" else "chapter",
                            )
                        }
                    }
                }
            }
            _state.value = _state.value.copy(
                books = entries,
                booksLoading = false,
                booksFromCache = fromCache,
                booksError = if (!anySuccess && entries.isEmpty()) "Couldn't reach the server" else null,
            )
        }
    }

    /** Fetch content banks by path with bounded concurrency; offline-tolerant. */
    private suspend fun fetchContentBanks(paths: List<String>): Pair<List<Pair<String, RavikishanContentFile>>, Boolean> {
        val out = mutableListOf<Pair<String, RavikishanContentFile>>()
        var fromCache = false
        coroutineScope {
            for (chunk in paths.chunked(CONCURRENCY)) {
                val results = chunk.map { path -> async { path to repository.loadContentFile(path) } }.awaitAll()
                for ((path, result) in results) {
                    val payload = when (result) {
                        is SyllabusRepository.Result.Fresh -> result.payload as? SyllabusRepository.Payload.ContentFile
                        is SyllabusRepository.Result.Cached -> {
                            fromCache = true
                            result.payload as? SyllabusRepository.Payload.ContentFile
                        }
                        is SyllabusRepository.Result.Unavailable -> null
                    }
                    if (payload != null) out += path to payload.file
                }
            }
        }
        return out to fromCache
    }

    /**
     * The website's r-export theory fallback (subjects with no authored theory
     * banks): every chapter-level note for the subject, rendered as a block.
     * Class-agnostic by design — mirrors `getSubjectPyqBank`'s fallback loop.
     */
    private suspend fun loadRExportTheoryFallback(subjectSlug: String): Pair<List<CurriculumTheoryBlock>, Boolean> {
        val items = mutableListOf<MobileNoteItemDto>()
        var cursor: String? = null
        var fromCache = false
        do {
            when (val result = repository.loadNotes(subject = subjectSlug, cursor = cursor, limit = 100)) {
                is SyllabusRepository.Result.Unavailable -> {
                    if (items.isEmpty()) return emptyList<CurriculumTheoryBlock>() to false
                    cursor = null
                }
                is SyllabusRepository.Result.Fresh -> {
                    val page = result.payload as? SyllabusRepository.Payload.NoteCatalog
                    if (page == null) { cursor = null } else { items += page.items; cursor = page.nextCursor }
                }
                is SyllabusRepository.Result.Cached -> {
                    fromCache = true
                    val page = result.payload as? SyllabusRepository.Payload.NoteCatalog
                    if (page != null) items += page.items
                    cursor = null
                }
            }
        } while (cursor != null)
        val blocks = mutableListOf<CurriculumTheoryBlock>()
        coroutineScope {
            for (chunk in items.chunked(CONCURRENCY)) {
                val results = chunk.map { item -> async { repository.loadNoteContent(item.id) } }.awaitAll()
                for (result in results) {
                    val note = when (result) {
                        is SyllabusRepository.Result.Fresh -> (result.payload as? SyllabusRepository.Payload.NoteContent)?.note
                        is SyllabusRepository.Result.Cached -> {
                            fromCache = true
                            (result.payload as? SyllabusRepository.Payload.NoteContent)?.note
                        }
                        is SyllabusRepository.Result.Unavailable -> null
                    }
                    if (note != null && note.notes.isNotEmpty()) {
                        blocks += CurriculumTheoryBlock(title = note.title, notes = note.notes)
                    }
                }
            }
        }
        return blocks to fromCache
    }

    /** Leaving a curriculum level clears its transient lists. */
    fun closeUnits() {
        unitsRequestId++
        unitsJob?.cancel()
        unitsJob = null
        _state.value = _state.value.copy(
            units = emptyList(),
            unitsLoading = false,
            unitsFromCache = false,
            error = null,
        )
    }

    fun closeNotes() {
        notesJob?.cancel()
        _state.value = _state.value.copy(notes = emptyList(), notesLoading = false, notesError = null, notesFromCache = false)
    }

    fun closeTheory() {
        theoryJob?.cancel()
        _state.value = _state.value.copy(
            theoryBlocks = emptyList(), theoryLoading = false, theoryError = null, theoryFromCache = false,
            pyqYears = emptyList(), pyqLoading = false, pyqError = null, pyqFromCache = false,
        )
    }

    fun dismissError() {
        _state.value = _state.value.copy(error = null)
    }

    override fun onCleared() {
        unitsJob?.cancel()
        notesJob?.cancel()
        theoryJob?.cancel()
        super.onCleared()
    }

    private companion object {
        /** Bounded parallel fetch window (small CDN-cached files). */
        const val CONCURRENCY = 6
    }
}

/**
 * Group label for subject-wide stream references (Old is Gold banks, study
 * hubs): the web frames these as "Subject reference" blocks beside each
 * chapter's own docs, so they file under one shared group here.
 */
const val SUBJECT_REFERENCE_GROUP = "Subject reference"

/** No-op session for the JVM-test seam (a signed-out/guest viewer). */
private object GuestSessionStore : SessionStore {
    override fun getAccessToken(): String? = null
    override fun setAccessToken(token: String) {}
    override fun getUser(): UserDto? = null
    override fun setUser(user: UserDto) {}
    override val isSignedIn: Boolean = false
    override fun clear() {}
}
