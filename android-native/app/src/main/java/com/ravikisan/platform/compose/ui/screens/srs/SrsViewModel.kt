package com.ravikisan.platform.compose.ui.screens.srs

import android.content.Context
import androidx.lifecycle.ViewModel
import com.ravikisan.platform.compose.core.contract.GenerateQuestionsRequestDto
import com.ravikisan.platform.compose.core.logic.DueQueue
import com.ravikisan.platform.compose.core.logic.GoalSubject
import com.ravikisan.platform.compose.core.logic.SrsCard
import com.ravikisan.platform.compose.core.logic.SrsState
import com.ravikisan.platform.compose.core.logic.buildCards
import com.ravikisan.platform.compose.core.logic.dueQueue
import com.ravikisan.platform.compose.core.logic.isoDay
import com.ravikisan.platform.compose.core.logic.sm2
import com.ravikisan.platform.compose.core.safeCoroutineExceptionHandler
import com.ravikisan.platform.compose.data.analytics.StudyActivityTracker
import com.ravikisan.platform.compose.data.api.RnApi
import com.ravikisan.platform.compose.data.repository.AiChatRepository
import com.ravikisan.platform.compose.data.repository.SyllabusRepository
import com.ravikisan.platform.compose.data.repository.UserStateSyncClient
import com.ravikisan.platform.compose.data.session.SessionStore
import com.ravikisan.platform.compose.ui.screens.downloads.decodePacks
import com.ravikisan.platform.compose.ui.screens.downloads.local.PacksStore
import com.ravikisan.platform.compose.ui.screens.mynotes.decodeNotes
import com.ravikisan.platform.compose.ui.screens.mynotes.local.NotesStore
import com.ravikisan.platform.compose.ui.screens.srs.local.FlashcardDeckStore
import com.ravikisan.platform.compose.ui.screens.srs.local.MobileSrsBank
import com.ravikisan.platform.compose.ui.screens.srs.local.SrsCardSource
import com.ravikisan.platform.compose.ui.screens.srs.local.SrsReviewStore
import com.ravikisan.platform.compose.ui.screens.studyplan.decodeGoals
import com.ravikisan.platform.compose.ui.screens.studyplan.decodeGoalsPreservingSubjectKeys
import com.ravikisan.platform.compose.ui.screens.studyplan.goalSubjectsFrom
import com.ravikisan.platform.compose.ui.screens.studyplan.local.GoalsStore
import dagger.hilt.android.lifecycle.HiltViewModel
import dagger.hilt.android.qualifiers.ApplicationContext
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import java.time.Instant
import java.time.LocalDate
import java.util.UUID
import javax.inject.Inject

/**
 * SRS & Flashcards state (`/srs` — "My Flashcard Decks"):
 * - Supports custom manual decks + AI-generated decks from pasted notes,
 *   syllabus chapters, or saved downloads/notes.
 * - Preserves the golden-tested `buildCards` / `dueQueue` / `sm2` subject-bank
 *   flow unchanged (accessible under `screenMode = "subject_bank"` and tested
 *   by `SrsViewModelTest`).
 */
data class SrsUiState(
    // Subject bank (existing SM-2 parity)
    val subjectKey: String = "",
    val subjects: List<GoalSubject> = emptyList(),
    val loadingCards: Boolean = false,
    val bankUnavailable: Boolean = false,
    val deckSize: Int = 0,
    val dueCount: Int = 0,
    val freshCount: Int = 0,
    val current: SrsCard? = null,
    val revealed: Boolean = false,
    // Upgraded Flashcard Decks Hub & AI Generator
    val screenMode: String = "decks", // "decks" | "generator" | "deck_study" | "subject_bank"
    val decks: List<FlashcardDeck> = emptyList(),
    val activeDeckId: String? = null,
    val activeDeckCard: SrsCard? = null,
    val activeDeckDueCount: Int = 0,
    val activeDeckFreshCount: Int = 0,
    val activeDeckRevealed: Boolean = false,
    val showCreateSheet: Boolean = false,
    val showAddCardSheet: Boolean = false,
    // Generator state
    val generatorNotes: String = "",
    val generatorSubject: String = "General",
    val generatorCount: Int = 10,
    val generatorCustomizeExpanded: Boolean = false,
    val generating: Boolean = false,
    val generatorError: String? = null,
    // Picker sources: Triple(title, subjectOrMeta, bodyText)
    val chapterOptions: List<Triple<String, String, String>> = emptyList(),
    val chaptersLoading: Boolean = false,
    val downloadedSources: List<Triple<String, String, String>> = emptyList(),
    val notice: String? = null,
    /** Snapshot of SM-2 states so deck rows display live due/new badges. */
    val reviewSnapshot: Map<String, SrsState> = emptyMap(),
) {
    val activeDeck: FlashcardDeck?
        get() = activeDeckId?.let { id -> decks.firstOrNull { it.id == id } }
}

@HiltViewModel
class SrsViewModel private constructor(
    private val store: SrsReviewStore,
    private val goalsStore: GoalsStore,
    private val syllabus: SyllabusRepository,
    private val cardSource: SrsCardSource,
    private val deckStoreOpt: FlashcardDeckStore?,
    private val aiRepoOpt: AiChatRepository?,
    private val notesStoreOpt: NotesStore?,
    private val packsStoreOpt: PacksStore?,
    private val userStateApiOpt: RnApi?,
    private val sessionStoreOpt: SessionStore?,
    private val appContextOpt: Context?,
    internal val scope: CoroutineScope,
    private val ownsScope: Boolean,
) : ViewModel() {

    @Inject
    constructor(
        store: SrsReviewStore,
        goalsStore: GoalsStore,
        syllabus: SyllabusRepository,
        @MobileSrsBank cardSource: SrsCardSource,
        deckStore: FlashcardDeckStore,
        aiRepo: AiChatRepository,
        notesStore: NotesStore,
        packsStore: PacksStore,
        userStateApi: RnApi,
        sessionStore: SessionStore,
        @ApplicationContext appContext: Context,
    ) : this(
        store = store,
        goalsStore = goalsStore,
        syllabus = syllabus,
        cardSource = cardSource,
        deckStoreOpt = deckStore,
        aiRepoOpt = aiRepo,
        notesStoreOpt = notesStore,
        packsStoreOpt = packsStore,
        userStateApiOpt = userStateApi,
        sessionStoreOpt = sessionStore,
        appContextOpt = appContext,
        scope = CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate + safeCoroutineExceptionHandler),
        ownsScope = true,
    )

    /** 7-arg test constructor for custom deck + AI generator unit tests. */
    constructor(
        store: SrsReviewStore,
        goalsStore: GoalsStore,
        syllabus: SyllabusRepository,
        cardSource: SrsCardSource,
        deckStore: FlashcardDeckStore,
        aiRepo: AiChatRepository,
        scope: CoroutineScope,
    ) : this(
        store = store,
        goalsStore = goalsStore,
        syllabus = syllabus,
        cardSource = cardSource,
        deckStoreOpt = deckStore,
        aiRepoOpt = aiRepo,
        notesStoreOpt = null,
        packsStoreOpt = null,
        userStateApiOpt = null,
        sessionStoreOpt = null,
        appContextOpt = null,
        scope = scope,
        ownsScope = false,
    )

    /** Legacy 5-arg test constructor preserving 100% compatibility with SrsViewModelTest. */
    constructor(
        store: SrsReviewStore,
        goalsStore: GoalsStore,
        syllabus: SyllabusRepository,
        cardSource: SrsCardSource,
        scope: CoroutineScope,
    ) : this(
        store = store,
        goalsStore = goalsStore,
        syllabus = syllabus,
        cardSource = cardSource,
        deckStoreOpt = null,
        aiRepoOpt = null,
        notesStoreOpt = null,
        packsStoreOpt = null,
        userStateApiOpt = null,
        sessionStoreOpt = null,
        appContextOpt = null,
        scope = scope,
        ownsScope = false,
    )

    private val _state = MutableStateFlow(SrsUiState())
    val state: StateFlow<SrsUiState> = _state.asStateFlow()

    private var reviewStore: Map<String, SrsState> = emptyMap()
    private var deck: List<SrsCard> = emptyList()

    companion object {
        private const val CLOUD_DECKS_NAMESPACE = "flashcard-decks"
    }

    init {
        refresh(today = LocalDate.now())
        loadDecks()
    }

    override fun onCleared() {
        if (ownsScope) scope.cancel()
        super.onCleared()
    }

    // ── Subject-bank SM-2 flow (unchanged behavior) ───────────────────────

    fun refresh(today: LocalDate) {
        scope.launch {
            reviewStore = decodeSrsStore(store.readRaw())
            val (catalog, chosen) = loadSubjects()
            val subjectKey = _state.value.subjectKey.ifEmpty {
                chosen.firstOrNull() ?: catalog.firstOrNull()?.key ?: ""
            }
            if (subjectKey.isEmpty()) {
                _state.value = _state.value.copy(
                    subjects = catalog,
                    bankUnavailable = true,
                    loadingCards = false,
                    reviewSnapshot = reviewStore,
                )
                return@launch
            }
            _state.value = _state.value.copy(
                subjects = catalog,
                subjectKey = subjectKey,
                loadingCards = true,
                bankUnavailable = false,
                revealed = false,
                reviewSnapshot = reviewStore,
            )
            val bank = runCatching { cardSource.bank(subjectKey) }.getOrNull()
            deck = if (bank == null) emptyList() else buildCards(subjectKey, bank)
            recompute(today, bankWasEmpty = deck.isEmpty())
        }
    }

    fun pickSubject(subjectKey: String, today: LocalDate) {
        if (subjectKey == _state.value.subjectKey) return
        _state.value = _state.value.copy(subjectKey = subjectKey, revealed = false)
        refresh(today)
    }

    fun reveal() {
        _state.value = _state.value.copy(revealed = true)
    }

    fun grade(quality: Int, today: LocalDate) {
        val current = _state.value.current ?: return
        reviewStore = reviewStore + (current.id to sm2(reviewStore[current.id], quality, isoDay(today)))
        recompute(today, bankWasEmpty = deck.isEmpty(), justGraded = true)
        appContextOpt?.let { StudyActivityTracker.recordFlashcardReview(it, sessionStoreOpt?.getUser()?.id, 1) }
        scope.launch {
            store.writeRaw(encodeSrsStore(reviewStore))
        }
    }

    private fun recompute(today: LocalDate, bankWasEmpty: Boolean, justGraded: Boolean = false) {
        val queue = if (deck.isEmpty()) {
            DueQueue(emptyList(), emptyList())
        } else {
            dueQueue(deck, reviewStore, isoDay(today))
        }
        val next = queue.due.firstOrNull() ?: queue.fresh.firstOrNull()
        _state.value = _state.value.copy(
            loadingCards = false,
            bankUnavailable = bankWasEmpty,
            deckSize = deck.size,
            dueCount = queue.due.size,
            freshCount = queue.fresh.size,
            current = next,
            revealed = if (justGraded) false else _state.value.revealed,
            reviewSnapshot = reviewStore,
        )
    }

    // ── Custom & AI Flashcard Decks Hub ───────────────────────────────────

    private fun loadDecks() {
        val ds = deckStoreOpt ?: return
        scope.launch {
            val localDecks = decodeFlashcardDecks(ds.readRaw())
            _state.value = _state.value.copy(decks = localDecks)
            val api = userStateApiOpt
            val session = sessionStoreOpt
            if (api != null && session != null) {
                val (remoteArray, _) = UserStateSyncClient.pullArray(api, session, CLOUD_DECKS_NAMESPACE)
                if (remoteArray != null) {
                    val remoteDecks = decodeFlashcardDecksFromJsonArray(remoteArray)
                    if (remoteDecks.isNotEmpty() && (localDecks.isEmpty() || remoteDecks.size > localDecks.size)) {
                        ds.writeRaw(encodeFlashcardDecks(remoteDecks))
                        _state.value = _state.value.copy(decks = remoteDecks)
                    } else if (localDecks.isNotEmpty() && remoteDecks.isEmpty()) {
                        pushDecksToCloud(localDecks)
                    }
                }
            }
        }
    }

    private suspend fun persistDecks(nextDecks: List<FlashcardDeck>) {
        val encoded = encodeFlashcardDecks(nextDecks)
        deckStoreOpt?.writeRaw(encoded)
        pushDecksToCloud(nextDecks)
    }

    private suspend fun pushDecksToCloud(nextDecks: List<FlashcardDeck>) {
        val api = userStateApiOpt ?: return
        val session = sessionStoreOpt ?: return
        val payload = runCatching {
            Json.parseToJsonElement(encodeFlashcardDecks(nextDecks)) as? JsonArray
        }.getOrNull() ?: return
        UserStateSyncClient.pushJson(
            api = api,
            session = session,
            namespace = CLOUD_DECKS_NAMESPACE,
            payload = payload,
            context = appContextOpt,
        )
    }

    fun openDecksHub() {
        _state.value = _state.value.copy(
            screenMode = "decks",
            activeDeckId = null,
            activeDeckRevealed = false,
            generatorError = null,
            notice = null,
            reviewSnapshot = reviewStore,
        )
    }

    fun openGenerator() {
        _state.value = _state.value.copy(
            screenMode = "generator",
            generatorError = null,
            notice = null,
        )
    }

    fun openSubjectBank() {
        _state.value = _state.value.copy(
            screenMode = "subject_bank",
            notice = null,
        )
    }

    fun openCreateSheet() {
        _state.value = _state.value.copy(showCreateSheet = true)
    }

    fun dismissCreateSheet() {
        _state.value = _state.value.copy(showCreateSheet = false)
    }

    fun openAddCardSheet() {
        _state.value = _state.value.copy(showAddCardSheet = true)
    }

    fun dismissAddCardSheet() {
        _state.value = _state.value.copy(showAddCardSheet = false)
    }

    fun clearNotice() {
        _state.value = _state.value.copy(notice = null)
    }

    fun dueCountsFor(targetDeck: FlashcardDeck, today: LocalDate): Pair<Int, Int> {
        if (targetDeck.cards.isEmpty()) return 0 to 0
        val q = dueQueue(flashcardDeckCardsAsSrs(targetDeck), reviewStore, isoDay(today))
        return q.due.size to q.fresh.size
    }

    fun createDeck(
        title: String,
        subject: String,
        openAddCard: Boolean = true,
        today: LocalDate = LocalDate.now(),
    ) {
        val cleanTitle = title.trim()
        if (cleanTitle.isEmpty()) return
        val nowIso = Instant.now().toString()
        val cleanSubject = subject.trim().ifBlank { "General" }
        val newDeck = FlashcardDeck(
            id = "deck-${UUID.randomUUID()}",
            title = cleanTitle,
            subject = cleanSubject,
            cards = emptyList(),
            createdAt = nowIso,
            updatedAt = nowIso,
            source = "manual",
        )
        val nextDecks = listOf(newDeck) + _state.value.decks
        _state.value = _state.value.copy(
            decks = nextDecks,
            showCreateSheet = false,
            activeDeckId = newDeck.id,
            screenMode = "deck_study",
            showAddCardSheet = openAddCard,
            activeDeckCard = null,
            activeDeckDueCount = 0,
            activeDeckFreshCount = 0,
            activeDeckRevealed = false,
        )
        scope.launch { persistDecks(nextDecks) }
        recomputeActiveDeck(newDeck, today)
    }

    fun openDeck(deckId: String, today: LocalDate = LocalDate.now()) {
        val target = _state.value.decks.firstOrNull { it.id == deckId } ?: return
        _state.value = _state.value.copy(
            screenMode = "deck_study",
            activeDeckId = target.id,
            activeDeckRevealed = false,
            notice = null,
        )
        recomputeActiveDeck(target, today)
    }

    fun addCardToActiveDeck(
        front: String,
        back: String,
        today: LocalDate = LocalDate.now(),
    ) {
        val deckId = _state.value.activeDeckId ?: return
        val cleanFront = front.trim()
        val cleanBack = back.trim()
        if (cleanFront.isEmpty() || cleanBack.isEmpty()) return
        val nowIso = Instant.now().toString()
        val newCard = FlashcardCard(
            id = "fc-${UUID.randomUUID()}",
            front = cleanFront,
            back = cleanBack,
            createdAt = nowIso,
        )
        var updatedDeck: FlashcardDeck? = null
        val nextDecks = _state.value.decks.map { d ->
            if (d.id == deckId) {
                d.copy(cards = d.cards + newCard, updatedAt = nowIso).also { updatedDeck = it }
            } else {
                d
            }
        }
        _state.value = _state.value.copy(decks = nextDecks)
        updatedDeck?.let { recomputeActiveDeck(it, today) }
        scope.launch { persistDecks(nextDecks) }
    }

    fun deleteDeck(deckId: String) {
        val nextDecks = _state.value.decks.filterNot { it.id == deckId }
        val wasActive = _state.value.activeDeckId == deckId
        _state.value = _state.value.copy(
            decks = nextDecks,
            activeDeckId = if (wasActive) null else _state.value.activeDeckId,
            screenMode = if (wasActive) "decks" else _state.value.screenMode,
        )
        scope.launch { persistDecks(nextDecks) }
    }

    fun deleteCardFromActiveDeck(cardId: String, today: LocalDate = LocalDate.now()) {
        val deckId = _state.value.activeDeckId ?: return
        val nowIso = Instant.now().toString()
        var updatedDeck: FlashcardDeck? = null
        val nextDecks = _state.value.decks.map { d ->
            if (d.id == deckId) {
                d.copy(cards = d.cards.filterNot { it.id == cardId }, updatedAt = nowIso).also { updatedDeck = it }
            } else {
                d
            }
        }
        _state.value = _state.value.copy(decks = nextDecks)
        updatedDeck?.let { recomputeActiveDeck(it, today) }
        scope.launch { persistDecks(nextDecks) }
    }

    fun revealActiveDeckCard() {
        _state.value = _state.value.copy(activeDeckRevealed = true)
    }

    fun gradeActiveDeckCard(quality: Int, today: LocalDate = LocalDate.now()) {
        val current = _state.value.activeDeckCard ?: return
        val activeDeck = _state.value.activeDeck ?: return
        reviewStore = reviewStore + (current.id to sm2(reviewStore[current.id], quality, isoDay(today)))
        recomputeActiveDeck(activeDeck, today, justGraded = true)
        appContextOpt?.let { StudyActivityTracker.recordFlashcardReview(it, sessionStoreOpt?.getUser()?.id, 1) }
        scope.launch {
            store.writeRaw(encodeSrsStore(reviewStore))
        }
    }

    private fun recomputeActiveDeck(
        targetDeck: FlashcardDeck,
        today: LocalDate,
        justGraded: Boolean = false,
    ) {
        val srsCards = flashcardDeckCardsAsSrs(targetDeck)
        val queue = if (srsCards.isEmpty()) {
            DueQueue(emptyList(), emptyList())
        } else {
            dueQueue(srsCards, reviewStore, isoDay(today))
        }
        val next = queue.due.firstOrNull() ?: queue.fresh.firstOrNull()
        _state.value = _state.value.copy(
            activeDeckDueCount = queue.due.size,
            activeDeckFreshCount = queue.fresh.size,
            activeDeckCard = next,
            activeDeckRevealed = if (justGraded) false else _state.value.activeDeckRevealed,
            reviewSnapshot = reviewStore,
        )
    }

    // ── AI Flashcard Generator ────────────────────────────────────────────

    fun updateGeneratorNotes(text: String) {
        _state.value = _state.value.copy(generatorNotes = text, generatorError = null)
    }

    fun selectGeneratorSubject(subject: String) {
        _state.value = _state.value.copy(generatorSubject = subject)
    }

    fun selectGeneratorCount(count: Int) {
        _state.value = _state.value.copy(generatorCount = count.coerceIn(1, 20))
    }

    fun toggleGeneratorCustomize() {
        _state.value = _state.value.copy(generatorCustomizeExpanded = !_state.value.generatorCustomizeExpanded)
    }

    fun loadChapterOptions(classSlug: String = "class-11-notes", subjectSlug: String? = null) {
        _state.value = _state.value.copy(chaptersLoading = true)
        scope.launch {
            val subjectKey = subjectSlug ?: flashcardSubjectSlug(_state.value.generatorSubject)
            val options = mutableListOf<Triple<String, String, String>>()
            val subjectsToLoad = if (subjectSlug != null) {
                listOf(subjectSlug)
            } else {
                listOf(subjectKey, "physics", "chemistry", "biology", "mathematics").distinct().take(3)
            }
            for (slug in subjectsToLoad) {
                val res = runCatching { syllabus.loadUnits(slug, classSlug) }.getOrNull()
                val units = when (res) {
                    is SyllabusRepository.Result.Fresh -> (res.payload as? SyllabusRepository.Payload.Units)?.units.orEmpty()
                    is SyllabusRepository.Result.Cached -> (res.payload as? SyllabusRepository.Payload.Units)?.units.orEmpty()
                    else -> emptyList()
                }
                val label = slug.replace("-", " ").replaceFirstChar { it.uppercase() }
                units.forEach { u ->
                    val topicsList = u.topics.joinToString(", ") { it.title }
                    val classLabel = classSlug.replace("-notes", "").replace("-", " ").replaceFirstChar { it.uppercase() }
                    options += Triple(
                        u.title,
                        label,
                        buildString {
                            append("Chapter: ${u.title} ($label, $classLabel)")
                            if (topicsList.isNotBlank()) {
                                append("\nTopics: $topicsList")
                            } else {
                                append("\nKey definitions, principles, formulas, derivations, and NEB exam questions for ${u.title}.")
                            }
                        },
                    )
                }
            }
            _state.value = _state.value.copy(
                chapterOptions = options,
                chaptersLoading = false,
            )
        }
    }

    fun loadDownloadedSources() {
        scope.launch {
            val items = mutableListOf<Triple<String, String, String>>()
            runCatching {
                val packsRaw = packsStoreOpt?.readRaw()
                val packs = decodePacks(packsRaw)
                packs.values.forEach { pack ->
                    if (pack.markdown.isNotBlank()) {
                        items += Triple(pack.title, "Offline Pack", pack.markdown.take(2000))
                    }
                }
            }
            runCatching {
                val notesRaw = notesStoreOpt?.readRaw()
                val notes = decodeNotes(notesRaw)
                notes.forEach { note ->
                    val content = buildString {
                        if (note.title.isNotBlank()) append(note.title).append("\n")
                        if (note.body.isNotBlank()) append(note.body)
                        if (note.quote.isNotBlank()) append("\n").append(note.quote)
                    }.trim()
                    if (content.isNotBlank()) {
                        items += Triple(
                            note.title.ifBlank { "Saved Note" },
                            "My Note",
                            content.take(2000),
                        )
                    }
                }
            }
            _state.value = _state.value.copy(downloadedSources = items)
        }
    }

    fun applyPickedSource(title: String, body: String, subjectHint: String? = null) {
        val matchedSubject = subjectHint?.let { hint ->
            FLASHCARD_SUBJECTS.firstOrNull { it.equals(hint, ignoreCase = true) }
        }
        _state.value = _state.value.copy(
            generatorNotes = body.trim().ifBlank { title.trim() },
            generatorSubject = matchedSubject ?: _state.value.generatorSubject,
            generatorError = null,
        )
    }

    fun generateFlashcardsWithAi(today: LocalDate = LocalDate.now()) {
        val s = _state.value
        val notes = s.generatorNotes.trim()
        if (notes.isEmpty() || s.generating) return
        _state.value = s.copy(generating = true, generatorError = null, notice = null)

        scope.launch {
            val nowIso = Instant.now().toString()
            val aiRepo = aiRepoOpt
            val aiResult = if (aiRepo != null) {
                aiRepo.generateQuestions(
                    GenerateQuestionsRequestDto(
                        classSlug = "class-11-notes",
                        subjectSlug = flashcardSubjectSlug(s.generatorSubject),
                        topic = notes.take(1800),
                        difficulty = "intermediate",
                        count = s.generatorCount,
                        format = "short-answer",
                    ),
                )
            } else {
                Result.failure(IllegalStateException("AI service unavailable"))
            }

            val aiCards = aiResult.getOrNull()?.questions?.mapNotNull { q ->
                val front = q.prompt.trim()
                val back = q.modelAnswer?.trim()?.ifBlank { null }
                    ?: q.explanation.trim().ifBlank { "Review this concept in your notes." }
                if (front.isBlank()) null
                else FlashcardCard(
                    id = "fc-${UUID.randomUUID()}",
                    front = front,
                    back = back,
                    createdAt = nowIso,
                )
            }.orEmpty()

            val (cards, source, notice) = when {
                aiCards.isNotEmpty() -> Triple(aiCards, "ai", null)
                notes.length >= 60 -> {
                    val local = extractLocalFallbackCards(notes, s.generatorSubject, s.generatorCount, nowIso)
                    Triple(local, "offline_notes", "Generated offline from your notes.")
                }
                else -> {
                    val errMsg = aiResult.exceptionOrNull()?.message?.takeIf { it.isNotBlank() }
                        ?: "Could not generate flashcards right now. Add a little more note text or try again."
                    _state.value = _state.value.copy(
                        generating = false,
                        generatorError = errMsg,
                    )
                    return@launch
                }
            }

            val firstLine = notes.lines().firstOrNull { it.isNotBlank() }?.trim().orEmpty()
                .removePrefix("Chapter:").trim()
            val deckTitle = firstLine.take(42).ifBlank { "${s.generatorSubject} Flashcards" }
            val newDeck = FlashcardDeck(
                id = "deck-${UUID.randomUUID()}",
                title = deckTitle,
                subject = s.generatorSubject,
                cards = cards,
                createdAt = nowIso,
                updatedAt = nowIso,
                source = source,
            )
            val nextDecks = listOf(newDeck) + _state.value.decks
            _state.value = _state.value.copy(
                generating = false,
                decks = nextDecks,
                activeDeckId = newDeck.id,
                screenMode = "deck_study",
                activeDeckRevealed = false,
                generatorNotes = "",
                notice = notice,
            )
            persistDecks(nextDecks)
            recomputeActiveDeck(newDeck, today)
        }
    }

    /** Website `SubjectSelect` semantics: goal subjects only, else all. */
    private suspend fun loadSubjects(): Pair<List<GoalSubject>, List<String>> {
        val loaded = runCatching {
            when (val result = syllabus.load()) {
                is SyllabusRepository.Result.Fresh ->
                    (result.payload as? SyllabusRepository.Payload.SyllabusTree)
                        ?.let { goalSubjectsFrom(it.classes) }
                is SyllabusRepository.Result.Cached ->
                    (result.payload as? SyllabusRepository.Payload.SyllabusTree)
                        ?.let { goalSubjectsFrom(it.classes) }
                is SyllabusRepository.Result.Unavailable -> null
            }
        }.getOrNull() ?: emptyList()
        val rawGoals = goalsStore.readRaw()
        val catalog = loaded.ifEmpty {
            decodeGoalsPreservingSubjectKeys(rawGoals).subjects.map { key ->
                val parts = key.split("/", limit = 2)
                GoalSubject(
                    key = key,
                    classSlug = parts.getOrElse(0) { "" },
                    className = parts.getOrElse(0) { "" },
                    subjectSlug = parts.getOrElse(1) { "" },
                    subjectName = parts.getOrElse(1) { key },
                )
            }
        }
        val goals = decodeGoals(rawGoals, catalog)
        val chosen = goals.subjects.filter { key -> catalog.any { subject -> subject.key == key } }
        val options = if (chosen.isEmpty()) catalog else catalog.filter { subject -> subject.key in chosen }
        return catalog to options.map { subject -> subject.key }
    }
}
