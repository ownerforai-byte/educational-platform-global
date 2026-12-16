package com.ravikisan.platform.compose.ui.screens.study

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.core.contract.MobileConceptQuick3Dto
import com.ravikisan.platform.compose.core.contract.MobileNoteItemDto
import com.ravikisan.platform.compose.core.contract.MobileTopicConceptData
import com.ravikisan.platform.compose.core.contract.MobileUnitDto
import com.ravikisan.platform.compose.data.repository.NoteContentMapper
import com.ravikisan.platform.compose.data.repository.SyllabusRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Job
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

/** One Quick 3 check: the recall prompt plus its authored answer. */
data class SelfCheckQuestion(val question: String, val answer: String)

/**
 * One authored topic MCQ (concept file `mcs[]`) — the website MCQ tab's
 * item shape (`topic-vertical-notes.tsx`): question, options, the verbatim
 * authored `answer` (letter or correct-option text), and `explanation`
 * ("" when the authored item carries none).
 */
data class TopicMcq(
    val question: String,
    val options: List<String>,
    val answer: String = "",
    val explanation: String = "",
)

/** One chapter document row (mobile notes/resources payload). */
data class TopicResource(
    val id: String,
    val title: String,
    val url: String,
    val kind: String = "",
    val description: String = "",
    val source: String = "",
)

/** One authored worked exercise from a concept file (`exercises[]`). */
data class ConceptExercise(
    val question: String,
    val steps: List<String> = emptyList(),
    val answer: String = "",
)

/**
 * State for the topic screen (`/{classSlug}/{subjectSlug}/chapters/{unitId}/topics/{topicSlug}`).
 *
 * [sections] is the same reader shape the unit reader renders ([ReaderSectionUi]
 * from `StudyUnitViewModel`), so both surfaces share one NoteReader mapping.
 * The companion lists are the website's concept fields (plus the authored
 * `mcs` MCQs); [resources] is the unit-scoped chapter document list. They
 * stay empty when the topic has no classified concept note yet (or the
 * chapter has no filed documents), and the screen says so honestly instead
 * of inventing content.
 */
data class TopicUiState(
    val loading: Boolean = true,
    val error: String? = null,
    val classSlug: String = "",
    val subjectSlug: String = "",
    val unitId: String = "",
    val topicSlug: String = "",
    val topicTitle: String = "",
    /** Resolved chapter (unit) title — drives the catalog key and the breadcrumb. */
    val chapterTitle: String = "",
    /** Fallback website path: `/$classSlug/$subjectSlug/chapters/$unitId/topics/$topicSlug`. */
    val webPath: String = "",
    /**
     * Canonical website syllabus unit id for this chapter, or empty while the
     * units payload has not resolved one. Website embed URLs MUST use it when
     * non-empty: the site resolves chapter/topic routes by exact unit id (or
     * legacy `unit-N`), so a URL built from the raw DB slug 404s whenever the
     * two differ ("classification-elements" vs the syllabus id).
     */
    val resolvedUnitId: String = "",
    val noteTitle: String = "",
    val noteIntro: String = "",
    val sections: List<ReaderSectionUi> = emptyList(),
    val selfCheckQuestions: List<SelfCheckQuestion> = emptyList(),
    /** Authored topic MCQs (concept `mcs`); empty = honest MCQ empty state. */
    val mcqs: List<TopicMcq> = emptyList(),
    /** Worked exercises (concept `exercises`) — the Numericals tab source. */
    val exercises: List<ConceptExercise> = emptyList(),
    /** Authored numerical problems (concept `numericals`) — Numericals tab's second card list. */
    val numericals: List<String> = emptyList(),
    /** Authored formula lines (concept `formulas`). */
    val formulas: List<String> = emptyList(),
    /** Authored practice questions (concept `practiceQuestions`) — Numericals footer. */
    val practiceQuestions: List<String> = emptyList(),
    /** Documents filed under this chapter (unit-scoped, like the web shelf). */
    val resources: List<TopicResource> = emptyList(),
    val relatedTopics: List<String> = emptyList(),
    val boundsAndLimits: List<String> = emptyList(),
    val examTips: List<String> = emptyList(),
    val fromCache: Boolean = false,
)

/**
 * The website's `RavikishanConceptField` companion fields
 * (`frontend/components/content/content-tabs.tsx` → `ravikishan-concept-panels.tsx`)
 * plus the body fields the website's Details sheet renders
 * (`frontend/components/content/topic-vertical-notes.tsx`), mapped off one
 * classified concept file resolved by embedded `topicSlug`. Absent fields are
 * empty lists, exactly like the web reader's `ConceptData` lookups.
 *
 * [quick3] is already synthesized (see [quick3FromTraps]): the corpus carries
 * NO `self-check` field on any concept file, so Quick 3 comes from the
 * fact-bank entrance traps the server attaches, never from a per-file field.
 */
data class RavikishanConceptField(
    /** `title` of the concept file — the authored topic title, when present. */
    val title: String = "",
    val summary: String = "",
    /** `notes` — authored body lines. */
    val notes: List<String> = emptyList(),
    val keyPoints: List<String> = emptyList(),
    val importantConcepts: List<String> = emptyList(),
    val importantNotes: List<String> = emptyList(),
    val importantStatements: List<String> = emptyList(),
    val specialNotes: List<String> = emptyList(),
    val universalFacts: List<String> = emptyList(),
    val confusion: List<String> = emptyList(),
    val examShortTricks: List<String> = emptyList(),
    val practiceQuestions: List<String> = emptyList(),
    val exercises: List<ConceptExercise> = emptyList(),
    /** `numericals` — authored step-by-step numerical problems (verbatim lines). */
    val numericals: List<String> = emptyList(),
    /** `formulas` — authored formula lines. */
    val formulas: List<String> = emptyList(),
    /** `related` — related-topic labels. */
    val related: List<String> = emptyList(),
    /** `bounds` — "Bounds & Limits": where the formula stops being valid. */
    val bounds: List<String> = emptyList(),
    /** `examNotes` — exam-oriented tips. */
    val examNotes: List<String> = emptyList(),
    /** Quick 3, synthesized from the first three fact-bank entrance traps. */
    val quick3: List<SelfCheckQuestion> = emptyList(),
    /** Authored topic MCQs (`mcs`) — the website MCQ tab's source array. */
    val mcqs: List<TopicMcq> = emptyList(),
)

/**
 * Topic reader data source — the SAME chain [StudyUnitViewModel] uses (units →
 * notes catalog → r-notes content, every hop Room-cached for offline), scoped to
 * one topic, plus the classified concept file that feeds the companion tabs and
 * (when it carries body sections) the Details reader.
 *
 * CONCEPT RESOLUTION (audit fix #3): the concept file is resolved by the
 * SERVER via the shared content manifest's embedded `topicSlug` — the exact
 * mechanism the website's `useTopicConcept` uses — through
 * [SyllabusRepository.loadTopicConcept]. The client never guesses a filename
 * (authored files are numbered: `01-newton-s-law-of-gravitation.json`), and an
 * unmatched topic is an honest empty companion state, not another topic's
 * file. The r-notes chain remains only as the Details fallback for topics
 * whose concept file provides no body sections.
 *
 * LOAD HARDENING (audit fix #4): every [load] cancels the previous job and
 * bumps a request id (the `SyllabusViewModel.loadUnits` pattern), so a
 * superseded topic load can never overwrite the current topic's state.
 */
@HiltViewModel
class TopicViewModel @Inject constructor(
    private val repository: SyllabusRepository,
) : ViewModel() {

    internal var scope: CoroutineScope = viewModelScope

    /** JVM-test seam: the 2-arg form keeps manual tests free of viewModelScope. */
    constructor(
        repository: SyllabusRepository,
        scope: CoroutineScope,
    ) : this(repository) {
        this.scope = scope
    }

    private val _state = MutableStateFlow(TopicUiState())
    val state: StateFlow<TopicUiState> = _state.asStateFlow()
    private var loadJob: Job? = null
    private var loadRequestId = 0L

    /** One authored note body, already mapped into reader sections. */
    private data class NoteBody(
        val title: String,
        val intro: String,
        val sections: List<ReaderSectionUi>,
    )

    /**
     * Load the topic behind the route args. Emits `loading = true` first, then
     * either a populated state or `loading = false` with [TopicUiState.error]
     * (content that did resolve is kept either way, so the screen can still show
     * the native reader or fall back to the website page).
     */
    fun load(classSlug: String, subjectSlug: String, unitId: String, topicSlug: String) {
        val klass = classSlug.trim()
        val subject = subjectSlug.trim()
        val unit = unitId.trim()
        val topic = topicSlug.trim()
        // Supersede any in-flight load: cancel + request-id guard (the final
        // state write checks the id again, so even a transport that swallows
        // cancellation cannot resurrect the previous topic).
        loadJob?.cancel()
        val requestId = ++loadRequestId
        _state.value = TopicUiState(
            loading = true,
            classSlug = klass,
            subjectSlug = subject,
            unitId = unit,
            topicSlug = topic,
            topicTitle = titleFromSlug(topic),
            chapterTitle = titleFromSlug(unit),
            webPath = if (listOf(klass, subject, unit, topic).all { it.isNotEmpty() }) {
                webPathFor(klass, subject, unit, topic)
            } else {
                ""
            },
        )
        if (listOf(klass, subject, unit, topic).any { it.isEmpty() }) {
            _state.value = _state.value.copy(
                loading = false,
                error = "Open a topic from a chapter list",
            )
            return
        }
        loadJob = scope.launch { fetchTopic(klass, subject, unit, topic, requestId) }
    }

    private fun isStale(requestId: Long): Boolean = requestId != loadRequestId

    private suspend fun fetchTopic(
        classSlug: String,
        subjectSlug: String,
        unitId: String,
        topicSlug: String,
        requestId: Long,
    ) {
        var error: String? = null
        var fromCache = false
        var topicTitle = titleFromSlug(topicSlug)
        var syllabusTopicTitle = ""

        // 1. Chapter title + official topic title. The notes catalog is keyed
        //    by CHAPTER NAME, so the unit row is the bridge between the
        //    route's unitId and the catalog. Matching is case-insensitive
        //    end-to-end (unit ids are lower-case slugs; titles are not).
        var chapterTitle = titleFromSlug(unitId).lowercase()
        var resolvedUnitId = ""
        when (val unitsResult = repository.loadUnits(subjectSlug, classSlug)) {
            is SyllabusRepository.Result.Unavailable -> error = unitsResult.message
            else -> {
                if (unitsResult is SyllabusRepository.Result.Cached) fromCache = true
                val unit = payloadUnits(unitsResult)
                    .firstOrNull {
                        it.slug.equals(unitId, ignoreCase = true) ||
                            it.id.equals(unitId, ignoreCase = true)
                    }
                if (unit != null) {
                    chapterTitle = unit.title
                    // Website unit id for embed URLs (the backend resolved it
                    // against the web syllabus source; empty = keep the slug).
                    resolvedUnitId = unit.syllabusId?.trim().orEmpty()
                    // F1's units payload carries the official topic titles:
                    // prefer the syllabus title over a slug-derived one.
                    syllabusTopicTitle = unit.topics
                        .firstOrNull { it.slug.equals(topicSlug, ignoreCase = true) }
                        ?.title
                        ?.trim()
                        .orEmpty()
                }
            }
        }
        if (isStale(requestId)) return

        // 2. Notes catalog → this topic's r-note row → note body (offline: Room).
        //    The SLUG-spelled chapter ("atomic structure") is tried when the
        //    unit title finds nothing, and a subject-wide fetch filtered
        //    client-side (case-insensitively) is the last resort — the scoped
        //    server filter is an exact chapter-name match.
        val slugChapter = unitId.replace('-', ' ')
        var catalog = catalogFor(subjectSlug, chapterTitle) { message ->
            if (error == null) error = message
        }
        fromCache = fromCache || catalog.second
        if (catalog.first.isEmpty() && !chapterTitle.equals(slugChapter, ignoreCase = true)) {
            catalog = catalogFor(subjectSlug, slugChapter) { message ->
                if (error == null) error = message
            }
            fromCache = fromCache || catalog.second
        }
        if (catalog.first.isEmpty()) {
            val (subjectItems, subjectFromCache) = loadSubjectCatalog(subjectSlug)
            if (isStale(requestId)) return
            fromCache = fromCache || subjectFromCache
            val filtered = subjectItems.filter {
                it.chapter.equals(chapterTitle, ignoreCase = true) ||
                    it.chapter.equals(slugChapter, ignoreCase = true)
            }
            if (filtered.isNotEmpty()) catalog = filtered to subjectFromCache
        }

        var body: NoteBody? = null
        val item = selectTopicNote(catalog.first, topicSlug)
        if (item != null) {
            when (val contentResult = repository.loadNoteContent(item.id)) {
                is SyllabusRepository.Result.Unavailable ->
                    if (error == null) error = contentResult.message
                is SyllabusRepository.Result.Fresh -> body = noteBodyOf(contentResult.payload)
                is SyllabusRepository.Result.Cached -> {
                    fromCache = true
                    body = noteBodyOf(contentResult.payload)
                }
            }
        }
        if (isStale(requestId)) return

        // 3. Classified concept file, resolved server-side by topicSlug.
        //    Non-fatal by contract: no match (or offline cold start) leaves
        //    the companion tabs in their honest empty states.
        var concept: RavikishanConceptField? = null
        when (val conceptResult = repository.loadTopicConcept(classSlug, subjectSlug, unitId, topicSlug)) {
            is SyllabusRepository.Result.Unavailable -> Unit
            is SyllabusRepository.Result.Fresh ->
                concept = (conceptResult.payload as? SyllabusRepository.Payload.TopicConcept)
                    ?.let { conceptOf(it.concept) }
            is SyllabusRepository.Result.Cached -> {
                fromCache = true
                concept = (conceptResult.payload as? SyllabusRepository.Payload.TopicConcept)
                    ?.let { conceptOf(it.concept) }
            }
        }
        val conceptTitle = concept?.title?.trim().orEmpty()
        if (conceptTitle.isNotBlank()) topicTitle = conceptTitle
        else if (syllabusTopicTitle.isNotBlank()) topicTitle = syllabusTopicTitle

        if (isStale(requestId)) return

        // 3b. Chapter documents for the Resources tab (unit-scoped on the
        //     website: `DocumentsAndPdfs` reads unitId only). Non-fatal
        //     like the concept fetch: an unmatched unit (or offline cold
        //     start) leaves the honest empty list.
        var resources: List<TopicResource> = emptyList()
        when (val resourcesResult = repository.loadTopicResources(classSlug, subjectSlug, unitId)) {
            is SyllabusRepository.Result.Unavailable -> Unit
            is SyllabusRepository.Result.Fresh ->
                resources = (resourcesResult.payload as? SyllabusRepository.Payload.TopicResources)
                    ?.items.orEmpty().mapNotNull { item ->
                        val title = item.title.trim()
                        val url = item.url.trim()
                        if (title.isEmpty() || url.isEmpty()) {
                            null
                        } else {
                            TopicResource(
                                id = item.id.trim().ifBlank { url },
                                title = title,
                                url = url,
                                kind = item.kind.trim(),
                                description = item.description.trim(),
                                source = item.source.trim(),
                            )
                        }
                    }
            is SyllabusRepository.Result.Cached -> {
                fromCache = true
                resources = (resourcesResult.payload as? SyllabusRepository.Payload.TopicResources)
                    ?.items.orEmpty().mapNotNull { item ->
                        val title = item.title.trim()
                        val url = item.url.trim()
                        if (title.isEmpty() || url.isEmpty()) {
                            null
                        } else {
                            TopicResource(
                                id = item.id.trim().ifBlank { url },
                                title = title,
                                url = url,
                                kind = item.kind.trim(),
                                description = item.description.trim(),
                                source = item.source.trim(),
                            )
                        }
                    }
            }
        }

        if (isStale(requestId)) return

        // 4. Details prefers the concept file's own body sections (the web
        //    topic workspace renders the concept JSON as the document body);
        //    the title-matched r-note is only the fallback when the concept
        //    file provides no body sections.
        val conceptSections = concept?.let { detailSections(it) }.orEmpty()
        val useConcept = conceptSections.isNotEmpty()

        _state.value = _state.value.copy(
            loading = false,
            error = error,
            topicTitle = topicTitle.ifBlank { titleFromSlug(topicSlug) },
            chapterTitle = chapterTitle,
            resolvedUnitId = resolvedUnitId,
            noteTitle = if (useConcept) {
                conceptTitle.ifBlank { topicTitle }
            } else {
                body?.title.orEmpty().ifBlank { topicTitle }
            },
            noteIntro = if (useConcept) "" else body?.intro.orEmpty(),
            sections = if (useConcept) conceptSections else body?.sections.orEmpty(),
            selfCheckQuestions = concept?.quick3.orEmpty().take(3),
            mcqs = concept?.mcqs.orEmpty(),
            exercises = concept?.exercises.orEmpty(),
            numericals = concept?.numericals.orEmpty(),
            formulas = concept?.formulas.orEmpty(),
            practiceQuestions = concept?.practiceQuestions.orEmpty(),
            resources = resources,
            relatedTopics = concept?.related.orEmpty(),
            boundsAndLimits = concept?.bounds.orEmpty(),
            examTips = concept?.examNotes.orEmpty(),
            fromCache = fromCache,
        )
    }

    /** Catalog page for one chapter, with the cache flag split out for [fromCache]. */
    private suspend fun catalogFor(
        subjectSlug: String,
        chapter: String,
        onError: (String) -> Unit,
    ): Pair<List<MobileNoteItemDto>, Boolean> =
        when (val result = repository.loadNotes(subject = subjectSlug, chapter = chapter)) {
            is SyllabusRepository.Result.Unavailable -> {
                onError(result.message)
                emptyList<MobileNoteItemDto>() to false
            }
            is SyllabusRepository.Result.Fresh ->
                payloadCatalog(result) to false
            is SyllabusRepository.Result.Cached ->
                payloadCatalog(result) to true
        }

    /**
     * Subject-wide catalog, following opaque cursors (the
     * `SyllabusViewModel.loadNotes` pattern). Used only as the chapter-filter
     * fallback: the caller filters by chapter name case-insensitively.
     */
    private suspend fun loadSubjectCatalog(
        subjectSlug: String,
    ): Pair<List<MobileNoteItemDto>, Boolean> {
        val collected = mutableListOf<MobileNoteItemDto>()
        var cursor: String? = null
        var fromCache = false
        do {
            when (val result = repository.loadNotes(subject = subjectSlug, cursor = cursor, limit = 100)) {
                is SyllabusRepository.Result.Unavailable -> cursor = null
                is SyllabusRepository.Result.Fresh -> {
                    val page = result.payload as? SyllabusRepository.Payload.NoteCatalog
                    if (page == null) {
                        cursor = null
                    } else {
                        collected += page.items
                        cursor = page.nextCursor
                    }
                }
                is SyllabusRepository.Result.Cached -> {
                    fromCache = true
                    val page = result.payload as? SyllabusRepository.Payload.NoteCatalog
                    if (page != null) collected += page.items
                    cursor = null
                }
            }
        } while (cursor != null)
        return collected to fromCache
    }

    /** Map an r-notes payload onto reader sections (null when the body is not a note). */
    private fun noteBodyOf(payload: SyllabusRepository.Payload): NoteBody? {
        val note = (payload as? SyllabusRepository.Payload.NoteContent)?.note ?: return null
        val mapped = NoteContentMapper.map(note)
        return NoteBody(
            title = mapped.title,
            intro = mapped.intro,
            sections = mapped.sections.map { ReaderSectionUi(it.heading, it.paragraphs) },
        )
    }

    override fun onCleared() {
        loadRequestId++
        loadJob?.cancel()
        loadJob = null
        super.onCleared()
    }

    private fun payloadUnits(result: SyllabusRepository.Result): List<MobileUnitDto> =
        (result.payloadOrNull() as? SyllabusRepository.Payload.Units)?.units ?: emptyList()

    private fun payloadCatalog(result: SyllabusRepository.Result): List<MobileNoteItemDto> =
        (result.payloadOrNull() as? SyllabusRepository.Payload.NoteCatalog)?.items ?: emptyList()

    private fun SyllabusRepository.Result.payloadOrNull(): SyllabusRepository.Payload? = when (this) {
        is SyllabusRepository.Result.Fresh -> payload
        is SyllabusRepository.Result.Cached -> payload
        is SyllabusRepository.Result.Unavailable -> null
    }

    companion object {
        /**
         * Pick the r-note row that belongs to [topicSlug]:
         *  - an exact id/title slug match, then a same-stem match (both sides
         *    stripped of any numeric content prefix, compared case-insensitively
         *    via [slugify]).
         *
         * NOTHING ELSE. The previous partial-`contains` fallback (and the
         * legacy `topic-N` ordinal) could silently show ANOTHER topic's note
         * under this topic's title; under audit fix #4 an unmatched topic
         * returns null and the screen shows its honest empty/web state.
         */
        fun selectTopicNote(items: List<MobileNoteItemDto>, topicSlug: String): MobileNoteItemDto? {
            if (items.isEmpty()) return null
            // The route slug is AUTHORITATIVE: it now comes from the units
            // payload's topics (backend port of the website's
            // slugifySyllabusTopic), so it is never re-slugified here —
            // re-slugifying would destroy Devanagari slugs (the Android
            // slugify alphabet is ASCII-only). Slugify still applies to the
            // CATALOG side (ids/titles) for comparison only.
            val needle = topicSlug.trim().lowercase()
            if (needle.isEmpty()) return null
            val needleStem = needle.replace(Regex("^\\d+-?"), "").trim('-')
            // 1. Exact id/title match (route slug == catalog row).
            items.firstOrNull { slugify(it.id) == needle }?.let { return it }
            items.firstOrNull { slugify(it.title) == needle }?.let { return it }
            // 2. Same content stem — classified files are numbered (`01-newton-law`),
            //    while syllabus routes carry the bare slug (or the reverse).
            //    Equality only: a stem that merely CONTAINS the needle is a
            //    different topic's note.
            if (needleStem.isNotEmpty()) {
                items.firstOrNull { stemOf(it.id) == needleStem }?.let { return it }
                items.firstOrNull { stemOf(it.title) == needleStem }?.let { return it }
            }
            return null
        }

        /** Canonical website path for a topic (also the screen's fallback URL). */
        fun webPathFor(
            classSlug: String,
            subjectSlug: String,
            unitId: String,
            topicSlug: String,
        ): String = "/$classSlug/$subjectSlug/chapters/$unitId/topics/$topicSlug"

        /**
         * Synthesize Quick 3 from fact-bank entrance traps — the native port
         * of the website's `conceptCheckQuiz`
         * (`topic-vertical-notes.tsx`: `factBank.entranceTraps.slice(0, 3)`).
         *
         * The web renders each trap as a two-option concept check
         * (`options: [trap, truth]`, explanation `${truth} (${examRef})`,
         * truth always the correct option). The native card has no options
         * surface, so the trap itself is the prompt and the revealed answer
         * is the same `${truth} (${examRef})` explanation. Blank traps/truths
         * never become cards.
         */
        fun quick3FromTraps(traps: List<MobileConceptQuick3Dto>): List<SelfCheckQuestion> =
            traps.take(3).mapNotNull { trap ->
                val prompt = trap.trap.trim()
                val truth = trap.truth.trim()
                if (prompt.isEmpty() || truth.isEmpty()) {
                    null
                } else {
                    val ref = trap.examRef.trim()
                    SelfCheckQuestion(
                        question = prompt,
                        answer = if (ref.isEmpty()) truth else "$truth ($ref)",
                    )
                }
            }

        /**
         * The concept file's Details sections, in the web topic workspace's
         * document order (`topic-vertical-notes.tsx`): body notes first, then
         * Key points → In summary → Important concepts/notes/statements →
         * Exam notes and short tricks → Common confusions → Universal facts →
         * Special notes → Practice questions → Worked exercises. Empty fields
         * are skipped, and placeholder boilerplate lines are filtered exactly
         * like the web's `isBoilerplate` (keyPoints/practiceQuestions only).
         * Empty result = the concept file provides no body → caller falls
         * back to the r-note.
         */
        fun detailSections(concept: RavikishanConceptField): List<ReaderSectionUi> {
            val sections = mutableListOf<ReaderSectionUi>()
            fun add(heading: String, lines: List<String>, dropBoilerplate: Boolean = false) {
                val body = if (dropBoilerplate) lines.filterNot(::isBoilerplate) else lines
                if (body.isNotEmpty()) sections += ReaderSectionUi(heading, body)
            }
            add("Notes", concept.notes)
            add("Key points", concept.keyPoints, dropBoilerplate = true)
            if (concept.summary.isNotBlank()) {
                sections += ReaderSectionUi("In summary", listOf(concept.summary))
            }
            add("Important concepts", concept.importantConcepts)
            add("Important notes", concept.importantNotes)
            add("Key statements", concept.importantStatements)
            add("Exam notes and short tricks", concept.examNotes + concept.examShortTricks)
            add("Common confusions", concept.confusion)
            add("Universal facts", concept.universalFacts)
            add("Special notes", concept.specialNotes)
            add("Practice questions", concept.practiceQuestions, dropBoilerplate = true)
            if (concept.exercises.isNotEmpty()) {
                sections += ReaderSectionUi(
                    "Worked exercises — with the working",
                    concept.exercises.mapIndexed { index, exercise ->
                        buildString {
                            append("Exercise ${index + 1}: ${exercise.question}")
                            if (exercise.steps.isNotEmpty()) {
                                append("\nWorking:\n")
                                append(exercise.steps.joinToString("\n"))
                            }
                            if (exercise.answer.isNotBlank()) {
                                append("\nAnswer: ${exercise.answer}")
                            }
                        }
                    },
                )
            }
            return sections
        }

        /** Port of the web workspace's `isBoilerplate` placeholder filter. */
        fun isBoilerplate(text: String): Boolean =
            BOILERPLATE_PATTERNS.any { it.containsMatchIn(text) }

        private val BOILERPLATE_PATTERNS = listOf(
            Regex("^Key Formula \\d+:", RegexOption.IGNORE_CASE),
            Regex("^Key Point \\d+:", RegexOption.IGNORE_CASE),
            Regex("^Example \\d+:", RegexOption.IGNORE_CASE),
            Regex(
                "^Q\\d+\\.\\s*(Define and explain|Solve problems|Differentiate between|" +
                    "Derive the key formula|What are the applications)",
                RegexOption.IGNORE_CASE,
            ),
        )

        /** Map the wire concept payload onto [RavikishanConceptField] (pure, JVM-testable). */
        fun conceptOf(data: MobileTopicConceptData): RavikishanConceptField =
            RavikishanConceptField(
                title = data.title.trim(),
                summary = data.summary.trim(),
                notes = cleanLines(data.notes),
                keyPoints = cleanLines(data.keyPoints),
                importantConcepts = cleanLines(data.importantConcepts),
                importantNotes = cleanLines(data.importantNotes),
                importantStatements = cleanLines(data.importantStatements),
                specialNotes = cleanLines(data.specialNotes),
                universalFacts = cleanLines(data.universalFacts),
                confusion = cleanLines(data.confusion),
                examShortTricks = cleanLines(data.examShortTricks),
                practiceQuestions = cleanLines(data.practiceQuestions),
                exercises = data.exercises.mapNotNull { exercise ->
                    val question = exercise.question.trim()
                    if (question.isEmpty()) {
                        null
                    } else {
                        ConceptExercise(
                            question = question,
                            steps = cleanLines(exercise.steps),
                            answer = exercise.answer.trim(),
                        )
                    }
                },
                numericals = cleanLines(data.numericals),
                formulas = cleanLines(data.formulas),
                related = cleanLines(data.related),
                bounds = cleanLines(data.bounds),
                examNotes = cleanLines(data.examNotes),
                quick3 = quick3FromTraps(data.quick3),
                // The website MCQ tab's filter (`topic-vertical-notes.tsx`):
                // a blank question or an item with no options never renders.
                mcqs = data.mcs.mapNotNull { mcq ->
                    val question = mcq.question.trim()
                    val options = cleanLines(mcq.options)
                    if (question.isEmpty() || options.isEmpty()) {
                        null
                    } else {
                        TopicMcq(
                            question = question,
                            options = options,
                            answer = mcq.answer.trim(),
                            explanation = mcq.explanation.trim(),
                        )
                    }
                },
            )

        /**
         * Resolve an MCQ's authored `answer` to an option index — exact port
         * of the website's `answerIndex` (`topic-vertical-notes.tsx`): an
         * exact (case-insensitive, trimmed) option-text match wins, else a
         * bare letter `a`–`d` (optionally followed by `).`, `:` or space)
         * maps to its index. Any other answer shape returns -1 and the card
         * reveals the answer text itself, exactly like the web footer.
         */
        fun correctOptionIndex(answer: String, options: List<String>): Int {
            val normalized = answer.trim().lowercase()
            val exact = options.indexOfFirst { it.trim().lowercase() == normalized }
            if (exact >= 0) return exact
            val letter = Regex("^[a-d](?:[).:]\\s*|\\s+)?$")
                .matchEntire(normalized)
                ?.value
                ?.firstOrNull()
            return letter?.code?.minus(97) ?: -1
        }

        /**
         * Trim + drop blank authored lines. Deliberately NO tag/whitespace surgery:
         * these lines carry LaTeX, and rewriting them would corrupt the math the
         * native MathText renderer reads.
         */
        fun cleanLines(lines: List<String>): List<String> =
            lines.map { it.trim() }.filter { it.isNotEmpty() }

        /** `newton-law-of-gravitation` → `Newton law of gravitation` for chrome-only titles. */
        fun titleFromSlug(slug: String): String = slug.trim()
            .replace('-', ' ')
            .replaceFirstChar { it.uppercase() }

        /** Lowercase, dash-separated comparison key (apostrophes dropped, like URL slugs). */
        fun slugify(text: String): String = text.trim().lowercase()
            .replace(Regex("['\u2019]"), "")
            .replace(Regex("[^a-z0-9]+"), "-")
            .trim('-')

        /** [slugify] without the content file's numeric prefix (`01-newton-law` → `newton-law`). */
        fun stemOf(text: String): String = slugify(text).replace(Regex("^\\d+-?"), "").trim('-')
    }
}
