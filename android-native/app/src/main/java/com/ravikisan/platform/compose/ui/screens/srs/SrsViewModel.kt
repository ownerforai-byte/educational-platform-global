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
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.ensureActive
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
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
    val session: FlashcardSession? = null,
    val activeDeckId: String? = null,
    val activeDeckCard: SrsCard? = null,
    val activeDeckDueCount: Int = 0,
    val activeDeckFreshCount: Int = 0,
    val activeDeckRevealed: Boolean = false,
    val showCreateSheet: Boolean = false,
    val showAddCardSheet: Boolean = false,
    // Generator state
    val generatorNotes: String = "",
    val selectedChapter: ChapterSelection? = null,
    val generatorSubject: String = "General",
    val generatorCount: Int = 10,
    val generatorCustomizeExpanded: Boolean = false,
    val generating: Boolean = false,
    val readyCards: Int = 0,
    val generatorError: String? = null,
    // Picker sources: Triple(title, subjectOrMeta, bodyText)
    val chapterOptions: List<Triple<String, String, String>> = emptyList(),
    val chaptersLoading: Boolean = false,
    val chapterClass: Int = 11,
    val chapterLoadFailed: Boolean = false,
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

    private val reviewWriteLock = Mutex()
    private var reviewStore: Map<String, SrsState> = emptyMap()
    private var deck: List<SrsCard> = emptyList()

    companion object {
        private const val CLOUD_DECKS_NAMESPACE = "flashcard-decks"
    }

    private val decksReady = kotlinx.coroutines.CompletableDeferred<Unit>()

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
        saveSchedule()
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
        }.invokeOnCompletion { error ->
            if (error == null) decksReady.complete(Unit) else decksReady.completeExceptionally(error)
        }
    }

    suspend fun saveQuizMistakes(id: String, title: String, subject: String, pairs: List<Pair<String, String>>): Boolean {
        val store = deckStoreOpt ?: return false
        decksReady.await()
        val decks = decodeFlashcardDecks(store.readRaw())
        if (decks.any { it.id == id }) return true
        val now = Instant.now().toString()
        val cards = pairs.map { (front, back) ->
            FlashcardCard(id = "fc-" + UUID.randomUUID(), front = front, back = back, createdAt = now)
        }
        val deck = FlashcardDeck(id = id, title = title, subject = subject, cards = cards,
            createdAt = now, updatedAt = now, source = "manual")
        val next = listOf(deck) + decks
        if (!store.writeRaw(encodeFlashcardDecks(next))) return false
        _state.value = _state.value.copy(decks = next)
        scope.launch { pushDecksToCloud(next) }
        return true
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
            showAddCardSheet = false,
            activeDeckId = null,
            session = null,
            activeDeckCard = null,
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
        _state.value = _state.value.copy(notice = null, generatorError = null)
    }

    fun dueCountsFor(targetDeck: FlashcardDeck, today: LocalDate): Pair<Int, Int> {
        if (targetDeck.cards.isEmpty()) return 0 to 0
        val q = dueQueue(flashcardDeckCardsAsSrs(targetDeck), reviewStore, isoDay(today), newLimit = targetDeck.cards.size)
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
        if (_state.value.activeDeckCard != null) _state.value = _state.value.copy(activeDeckRevealed = true)
    }

    fun flipActiveDeckCard() {
        val ui = _state.value
        if (ui.activeDeckCard != null) _state.value = ui.copy(activeDeckRevealed = !ui.activeDeckRevealed)
    }

    fun memoryPercent(deck: FlashcardDeck): Int =
        estimateMemory(flashcardDeckCardsAsSrs(deck), reviewStore)

    private fun hardCards(cards: List<SrsCard>) = cards.filter { reviewStore[it.id]?.needsPractice() == true }

    fun hardCount(): Int = hardCards(_state.value.decks.flatMap(::flashcardDeckCardsAsSrs)).size

    fun startSession(mode: ReviewMode, deckId: String? = null, today: LocalDate = LocalDate.now()) {
        val decks = _state.value.decks.filter { deckId == null || it.id == deckId }
        val all = decks.flatMap(::flashcardDeckCardsAsSrs)
        val queue = dueQueue(all, reviewStore, isoDay(today), newLimit = all.size)
        val cards = when (mode) {
            ReviewMode.DUE -> queue.due + queue.fresh
            ReviewMode.FREE -> all
            ReviewMode.CRAM -> hardCards(all)
        }
        if (cards.isEmpty()) {
            _state.value = _state.value.copy(notice = when (mode) {
                ReviewMode.DUE -> "No cards are due right now. Try free practice or cram hard cards."
                ReviewMode.CRAM -> "No hard cards yet. Rate a card Again or Hard during review."
                ReviewMode.FREE -> "Add a card to practice."
            })
            return
        }
        showSession(FlashcardSession(mode, cards), deckId, queue)
    }

    private fun showSession(session: FlashcardSession, deckId: String?, queue: DueQueue) {
        _state.value = _state.value.copy(
            screenMode = "deck_study",
            session = session,
            activeDeckId = deckId,
            activeDeckDueCount = queue.due.size,
            activeDeckFreshCount = queue.fresh.size,
            activeDeckCard = session.current,
            activeDeckRevealed = false,
            reviewSnapshot = reviewStore,
        )
    }

    fun practiceAgain() {
        val ui = _state.value
        val previous = ui.session ?: return
        // Replay the original selection, including a multi-deck or hard-only selection.
        val replay = FlashcardSession(ReviewMode.FREE, previous.cards)
        showSession(replay, ui.activeDeckId, dueQueue(replay.cards, reviewStore, isoDay(LocalDate.now()), replay.cards.size))
    }

    fun gradeActiveDeckCard(quality: Int, today: LocalDate = LocalDate.now()) {
        val ui = _state.value
        val session = ui.session ?: return
        val current = session.current ?: return
        if (!ui.activeDeckRevealed || quality !in 0..5) return
        val scheduled = session.mode == ReviewMode.DUE && !session.retry
        val fresh = current.id !in reviewStore
        if (scheduled) {
            val updated = sm2(reviewStore[current.id], quality, isoDay(today)).copy(lastQuality = quality)
            reviewStore = reviewStore + (current.id to updated)
        }
        val next = session.advance(again = quality < 3)
        _state.value = ui.copy(
            session = next,
            activeDeckCard = next.current,
            activeDeckRevealed = false,
            activeDeckDueCount = ui.activeDeckDueCount - if (scheduled && !fresh) 1 else 0,
            activeDeckFreshCount = ui.activeDeckFreshCount - if (scheduled && fresh) 1 else 0,
            reviewSnapshot = reviewStore,
        )
        if (scheduled) saveSchedule()
        appContextOpt?.let { StudyActivityTracker.recordFlashcardReview(it, sessionStoreOpt?.getUser()?.id, 1) }
    }

    private fun saveSchedule() {
        scope.launch {
            reviewWriteLock.withLock {
                if (!store.writeRaw(encodeSrsStore(reviewStore))) {
                    _state.value = _state.value.copy(notice = "Could not save your review schedule on this device.")
                }
            }
        }
    }

    private fun recomputeActiveDeck(targetDeck: FlashcardDeck, today: LocalDate) {
        val cards = flashcardDeckCardsAsSrs(targetDeck)
        val queue = dueQueue(cards, reviewStore, isoDay(today), newLimit = cards.size)
        val scheduled = queue.due + queue.fresh
        if (cards.isEmpty()) {
            _state.value = _state.value.copy(
                session = null, activeDeckCard = null, activeDeckRevealed = false,
                activeDeckDueCount = 0, activeDeckFreshCount = 0,
            )
            return
        }
        val session = if (scheduled.isEmpty()) FlashcardSession(ReviewMode.FREE, cards)
            else FlashcardSession(ReviewMode.DUE, scheduled)
        showSession(session, targetDeck.id, queue)
    }

    // ── AI Flashcard Generator ────────────────────────────────────────────

    fun updateGeneratorNotes(text: String) {
        _state.value = _state.value.copy(generatorNotes = text, generatorError = null,
            selectedChapter = _state.value.selectedChapter?.takeIf { text.contains(it.title, ignoreCase = true) })
    }

    fun selectGeneratorSubject(subject: String) {
        _state.value = _state.value.copy(generatorSubject = subject, selectedChapter = _state.value.selectedChapter?.takeIf { it.subject == subject })
    }

    fun selectGeneratorCount(count: Int) {
        _state.value = _state.value.copy(generatorCount = count.coerceIn(1, 20))
    }

    fun toggleGeneratorCustomize() {
        _state.value = _state.value.copy(generatorCustomizeExpanded = !_state.value.generatorCustomizeExpanded)
    }

    private val chapterSlugs = mutableMapOf<String, String>()
    private var chapterJob: kotlinx.coroutines.Job? = null

    fun loadChapterOptions(grade: Int = _state.value.chapterClass) {
        chapterJob?.cancel()
        _state.value = _state.value.copy(
            chapterClass = grade, chapterOptions = emptyList(), chaptersLoading = true, chapterLoadFailed = false,
        )
        chapterJob = scope.launch {
            val classSlug = "class-$grade-notes"
            val catalog = runCatching { syllabus.load() }.getOrNull()
            ensureActive()
            val payload = when (catalog) {
                is SyllabusRepository.Result.Fresh -> catalog.payload
                is SyllabusRepository.Result.Cached -> catalog.payload
                else -> null
            }
            val subjects = (payload as? SyllabusRepository.Payload.SyllabusTree)?.classes
                ?.firstOrNull { it.slug == classSlug }?.subjects.orEmpty()
            chapterSlugs.clear()
            subjects.forEach { chapterSlugs[it.name] = it.slug }
            var failed = subjects.isEmpty()
            // Bound concurrent requests and publish each batch in curriculum order.
            for (batch in subjects.chunked(3)) {
                val results = batch.map { subject ->
                    async {
                        val result = runCatching { syllabus.loadUnits(subject.slug, classSlug) }.getOrNull()
                        ensureActive()
                        val data = when (result) {
                            is SyllabusRepository.Result.Fresh -> result.payload
                            is SyllabusRepository.Result.Cached -> result.payload
                            else -> null
                        }
                        (data as? SyllabusRepository.Payload.Units)?.units?.map { unit ->
                            val topics = unit.topics.joinToString(", ") { it.title }
                            val body = buildString {
                                append("Chapter: ${unit.title} (${subject.name}, Class $grade)")
                                if (topics.isNotBlank()) append("\nTopics: $topics")
                            }
                            Triple(unit.title, subject.name, body)
                        }
                    }
                }.awaitAll()
                ensureActive()
                failed = failed || results.any { it == null }
                _state.value = _state.value.copy(
                    chapterOptions = _state.value.chapterOptions + results.filterNotNull().flatten(),
                )
            }
            _state.value = _state.value.copy(chaptersLoading = false, chapterLoadFailed = failed)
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
            FLASHCARD_SUBJECTS.firstOrNull { it.equals(hint, ignoreCase = true) } ?: hint
        }
        val ui = _state.value
        val parsedGrade = Regex("""Class\s+(9|10|11|12)\b""").find(body)?.groupValues?.get(1)?.toIntOrNull()
        val chapterGrade = parsedGrade ?: ui.chapterClass
        val chapter = if (matchedSubject != null && (
                ui.chapterOptions.contains(Triple(title, matchedSubject, body)) ||
                    body.startsWith("Chapter:")
                )
        ) {
            ChapterSelection(
                chapterGrade,
                title,
                matchedSubject,
                chapterSlugs[matchedSubject] ?: flashcardSubjectSlug(matchedSubject),
            )
        } else null
        _state.value = ui.copy(
            chapterClass = chapterGrade,
            selectedChapter = chapter,
            generatorNotes = body.trim().ifBlank { title.trim() },
            generatorSubject = matchedSubject ?: _state.value.generatorSubject,
            generatorError = null,
        )
    }

    private var generationJob: kotlinx.coroutines.Job? = null

    fun cancelGeneration() {
        generationJob?.cancel()
        _state.value = _state.value.copy(generating = false, readyCards = 0)
    }

    fun generateFlashcardsWithAi(today: LocalDate = LocalDate.now()) {
        val s = _state.value
        val notes = s.generatorNotes.trim()
        if (notes.isEmpty() || s.generating) return
        _state.value = s.copy(generating = true, readyCards = 0, generatorError = null, notice = null)

        generationJob = scope.launch {
            val nowIso = Instant.now().toString()
            val chapter = s.selectedChapter
            val plan = chapter?.let { chapterPlan(it, s.decks, s.reviewSnapshot) }
            val aiRepo = aiRepoOpt
            val aiResult = if (aiRepo != null) {
                aiRepo.generateWithProgress(
                    GenerateQuestionsRequestDto(
                        classSlug = "class-${chapter?.grade ?: s.chapterClass}-notes",
                        subjectSlug = chapter?.slug ?: flashcardSubjectSlug(s.generatorSubject),
                        topic = listOfNotNull(plan?.instructions, notes).joinToString("\n").take(1800),
                        difficulty = plan?.difficulty ?: "intermediate",
                        purpose = "flashcards",
                        count = s.generatorCount,
                        format = "short-answer",
                    ),
                    onReady = { count -> _state.value = _state.value.copy(readyCards = count) },
                )
            } else {
                Result.failure(IllegalStateException("AI service unavailable"))
            }

            val aiCards = aiResult.getOrNull()?.questions?.mapNotNull { q ->
                val front = q.prompt.trim()
                val back = q.modelAnswer?.trim()?.ifBlank { null }
                    ?: q.explanation.trim()
                if (front.isBlank() || back.isBlank()) null
                else FlashcardCard(
                    id = "fc-${UUID.randomUUID()}",
                    front = front,
                    back = back,
                    createdAt = nowIso,
                )
            }.orEmpty()

            val (cards, source, notice) = when {
                aiCards.isNotEmpty() -> Triple(aiCards, "ai", null)
                chapter == null && notes.length >= 60 -> {
                    val local = extractLocalFallbackCards(notes, s.generatorSubject, s.generatorCount, nowIso)
                    Triple(local, "offline_notes", "Generated offline from your notes.")
                }
                else -> {
                    val errMsg = when (val message = aiResult.exceptionOrNull()?.message) {
                        null, "Internal server error", "Verner returned invalid question format" ->
                            "Could not create usable cards. Try again or paste notes to practice offline."
                        else -> message
                    }
                    _state.value = _state.value.copy(
                        generating = false,
                        generatorError = errMsg,
                    )
                    return@launch
                }
            }

            val firstLine = notes.lines().firstOrNull { it.isNotBlank() }?.trim().orEmpty()
                .removePrefix("Chapter:").trim()
            val deckTitle = chapter?.title ?: firstLine.take(42).ifBlank { "${s.generatorSubject} Flashcards" }
            val newDeck = FlashcardDeck(
                id = "deck-${UUID.randomUUID()}",
                title = deckTitle,
                subject = s.generatorSubject,
                cards = cards,
                createdAt = nowIso,
                updatedAt = nowIso,
                source = source,
                chapterKey = chapter?.key.orEmpty(),
            )
            val nextDecks = listOf(newDeck) + _state.value.decks
            _state.value = _state.value.copy(
                generating = false,
                decks = nextDecks,
                activeDeckId = newDeck.id,
                screenMode = "deck_study",
                activeDeckRevealed = false,
                generatorNotes = "",
                selectedChapter = null,
                notice = notice,
            )
            recomputeActiveDeck(newDeck, today)
            persistDecks(nextDecks)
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
