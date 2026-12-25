package com.ravikisan.platform.compose.ui.screens.mockexams

import android.content.Context
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.core.contract.LearningEventDto
import com.ravikisan.platform.compose.core.contract.MobileClassDto
import com.ravikisan.platform.compose.data.repository.LearnerIntelligenceRepository
import com.ravikisan.platform.compose.ui.screens.practicehistory.MistakeBankStore
import com.ravikisan.platform.compose.ui.screens.practicehistory.StoredMistakeItem
import java.time.Instant
import com.ravikisan.platform.compose.core.logic.AssembleOptions
import com.ravikisan.platform.compose.core.logic.EntranceQuestion
import com.ravikisan.platform.compose.core.logic.GoalSubject
import com.ravikisan.platform.compose.core.logic.MockPaper
import com.ravikisan.platform.compose.core.logic.MockScore
import com.ravikisan.platform.compose.core.logic.SubjectPyqBank
import com.ravikisan.platform.compose.core.logic.AnswerKeyRow
import com.ravikisan.platform.compose.core.logic.answerKey
import com.ravikisan.platform.compose.core.logic.assembleMock
import com.ravikisan.platform.compose.core.logic.scoreMock
import com.ravikisan.platform.compose.data.repository.SyllabusRepository
import com.ravikisan.platform.compose.data.session.SessionStore
import com.ravikisan.platform.compose.ui.screens.mockexams.local.MockBankResult
import com.ravikisan.platform.compose.ui.screens.mockexams.local.MockExamSource
import com.ravikisan.platform.compose.ui.screens.mynotes.AccessLevel
import com.ravikisan.platform.compose.ui.screens.mynotes.accessLevelFor
import com.ravikisan.platform.compose.ui.screens.studyplan.decodeGoals
import com.ravikisan.platform.compose.ui.screens.studyplan.goalSubjectsFrom
import com.ravikisan.platform.compose.ui.screens.studyplan.local.GoalsStore
import dagger.hilt.android.lifecycle.HiltViewModel
import javax.inject.Inject
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

/**
 * `/mock-exams` state — the website's timed paper: OMR objective section
 * (auto-scored) plus written past questions (self-marked against the model
 * answer), a countdown that auto-submits, and the empty card when the subject
 * has no indexed MCQs or PYQs.
 */
data class MockExamUiState(
    val loading: Boolean = false,
    /** Viewer's access rung — the website gates /mock-exams at pro. */
    val access: AccessLevel = AccessLevel.GUEST,
    /** Subject options in the website's `SubjectSelect` order (goals first). */
    val subjects: List<GoalSubject> = emptyList(),
    val subjectKey: String = "",
    /** No entrance MCQs AND no PYQs for the picked subject (ComingSoon card). */
    val empty: Boolean = false,
    /** Server plus-gate (401/403 or signed out) — surfaced, never invented. */
    val bankGate: Boolean = false,
    /** Honest offline error when neither network nor cache could serve. */
    val bankError: String? = null,
    /** The written bank came from the Room cache (airplane mode). */
    val bankFromCache: Boolean = false,
    val paper: MockPaper? = null,
    val answers: Map<String, Int> = emptyMap(),
    val marks: Map<String, Double> = emptyMap(),
    val submitted: Boolean = false,
    val secondsLeft: Int = 0,
    /**
     * Whether a NEW paper may start. The website ties this to the credits
     * "attempt hold" window; the hold is a no-op today (the coin gate was
     * removed), so an in-flight paper never blocks the next one.
     */
    val canStart: Boolean = true,
) {
    val score: MockScore? get() = paper?.let { scoreMock(it, answers, marks) }

    val answerKey: List<AnswerKeyRow> get() = paper?.let { answerKey(it) }.orEmpty()
}

/**
 * `/mock-exams` ViewModel — the exam algorithm itself is the landed golden
 * `core/logic/MockExam.kt` ([assembleMock], [scoreMock], [answerKey]); this
 * class only holds the attempt state and feeds the pools from
 * [MockExamSource]. Subjects follow the website's goal-first
 * `SubjectSelect` semantics.
 */
@HiltViewModel
class MockExamViewModel @Inject constructor(
    private val goalsStore: GoalsStore,
    private val syllabus: SyllabusRepository,
    private val source: MockExamSource,
    private val session: SessionStore,
) : ViewModel() {

    internal var scope: CoroutineScope = viewModelScope

    constructor(
        goalsStore: GoalsStore,
        syllabus: SyllabusRepository,
        source: MockExamSource,
        session: SessionStore,
        scope: CoroutineScope,
    ) : this(goalsStore, syllabus, source, session) {
        this.scope = scope
    }

    private val _state = MutableStateFlow(MockExamUiState(loading = true))
    val state: StateFlow<MockExamUiState> = _state.asStateFlow()

    init {
        // Website SparkGate route mode: /mock-exams opens at pro (sections.ts).
        _state.value = _state.value.copy(access = accessLevelFor(session.getUser()))
    }

    private var pool: List<EntranceQuestion> = emptyList()
    private var bank: SubjectPyqBank? = null
    private var appContext: Context? = null
    private var emittedSeed: Int? = null

    fun attachContext(context: Context) {
        appContext = context.applicationContext
    }

    /** Load the subject options and settle on the goal-first pick. */
    fun init() {
        scope.launch {
            val catalog = loadCatalog()
            val goals = decodeGoals(goalsStore.readRaw(), catalog)
            val chosen = catalog.filter { it.key in goals.subjects }
            val options = if (chosen.isEmpty()) catalog else chosen
            val subjectKey = _state.value.subjectKey.ifEmpty { options.firstOrNull()?.key.orEmpty() }
            _state.value = _state.value.copy(
                subjects = options,
                subjectKey = subjectKey,
            )
            // Website: `loading` stays true until the bank settles, so Start
            // is never enabled against an unresolved pool.
            loadPools(subjectKey)
            _state.value = _state.value.copy(loading = false)
        }
    }

    private suspend fun loadPools(subjectKey: String) {
        if (subjectKey.isEmpty()) {
            _state.value = _state.value.copy(empty = true)
            return
        }
        pool = runCatching { source.entrancePool(subjectKey) }.getOrDefault(emptyList())
        when (val result = runCatching { source.bankResult(subjectKey) }
            .getOrElse { MockBankResult.Unavailable("Couldn't reach the server") }) {
            is MockBankResult.Ready -> {
                bank = result.bank
                _state.value = _state.value.copy(
                    empty = pool.isEmpty() && bank?.pyqs.isNullOrEmpty(),
                    bankGate = false,
                    bankError = null,
                    bankFromCache = result.fromCache,
                )
            }
            is MockBankResult.Gate -> {
                bank = null
                _state.value = _state.value.copy(
                    empty = false,
                    bankGate = true,
                    bankError = null,
                    bankFromCache = false,
                )
            }
            is MockBankResult.Unavailable -> {
                bank = null
                _state.value = _state.value.copy(
                    empty = false,
                    bankGate = false,
                    bankError = result.message,
                    bankFromCache = false,
                )
            }
        }
    }

    /** Retry the written-section load after an honest offline error. */
    fun retryBank() {
        val subjectKey = _state.value.subjectKey
        if (subjectKey.isEmpty() || _state.value.loading) return
        scope.launch { loadPools(subjectKey) }
    }

    /** Subject change clears the paper (blocked mid-attempt while gated). */
    fun pickSubject(subjectKey: String) {
        if (paperActiveLocked()) return
        if (_state.value.subjectKey == subjectKey) return
        pool = emptyList()
        bank = null
        _state.value = _state.value.copy(
            subjectKey = subjectKey,
            paper = null,
            answers = emptyMap(),
            marks = emptyMap(),
            submitted = false,
            secondsLeft = 0,
            empty = false,
            bankGate = false,
            bankError = null,
            bankFromCache = false,
            loading = true,
        )
        scope.launch {
            loadPools(subjectKey)
            _state.value = _state.value.copy(loading = false)
        }
    }

    /** Start a paper with the same seed→paper contract as the website. */
    fun start(seed: Int = (System.currentTimeMillis() % 2_147_483_647L).toInt()) {
        if (!_state.value.canStart) return
        // Gate/offline: the website disables Start while the bank failed to load.
        if (_state.value.bankGate || _state.value.bankError != null) return
        val paper = assembleMock(
            AssembleOptions(mcqPool = pool, pyqs = bank?.pyqs.orEmpty(), seed = seed),
        )
        _state.value = _state.value.copy(
            paper = paper,
            answers = emptyMap(),
            marks = emptyMap(),
            submitted = false,
            secondsLeft = Math.round(paper.durationMinutes * 60).toInt(),
        )
    }

    /** One OMR bubble. */
    fun choose(itemId: String, optionIndex: Int) {
        if (_state.value.submitted) return
        _state.value = _state.value.copy(answers = _state.value.answers + (itemId to optionIndex))
    }

    /** Self-marked written marks (clamped by the scorer against the item max). */
    fun setMarks(itemId: String, marks: Double) {
        if (_state.value.submitted.not()) return
        _state.value = _state.value.copy(marks = _state.value.marks + (itemId to marks))
    }

    /** Countdown tick; auto-submits at zero exactly like the website's interval. */
    fun tick() {
        val state = _state.value
        if (state.paper == null || state.submitted) return
        if (state.secondsLeft <= 1) {
            _state.value = state.copy(secondsLeft = 0, submitted = true)
            emitMockEvents(state)
        } else {
            _state.value = state.copy(secondsLeft = state.secondsLeft - 1)
        }
    }

    fun submit() {
        val state = _state.value
        if (state.paper == null || state.submitted) return
        _state.value = state.copy(submitted = true)
        emitMockEvents(state)
    }

    private fun emitMockEvents(state: MockExamUiState) {
        val ctx = appContext ?: return
        val paper = state.paper ?: return
        if (emittedSeed == paper.seed) return
        emittedSeed = paper.seed
        val subjectName = state.subjects.firstOrNull { it.key == state.subjectKey }?.subjectName
            ?: state.subjectKey.ifBlank { "General" }
        val nowIso = Instant.now().toString()
        val mistakes = mutableListOf<StoredMistakeItem>()
        LearnerIntelligenceRepository.loadLocal(ctx)
        paper.objective.forEach { item ->
            val picked = state.answers[item.id] ?: return@forEach
            val isCorrect = picked == item.answer
            val correctLabel = "${'A' + item.answer}. ${item.options.getOrElse(item.answer) { "" }}"
            val chosenLabel = "${'A' + picked}. ${item.options.getOrElse(picked) { "" }}"
            if (!isCorrect) {
                mistakes.add(
                    StoredMistakeItem(
                        id = MistakeBankStore.mistakeIdFor(item.q),
                        prompt = item.q,
                        options = item.options,
                        chosen = chosenLabel,
                        correctAnswer = correctLabel,
                        explanation = item.why,
                        subject = subjectName,
                        source = "Mock Exam",
                        topic = item.exam?.takeIf { it.isNotBlank() } ?: subjectName,
                        errorType = "conceptual",
                    ),
                )
            }
            LearnerIntelligenceRepository.recordEvent(
                context = ctx,
                uid = null,
                event = LearningEventDto(
                    eventId = "evt_mock_${paper.seed}_${item.id}",
                    eventType = if (isCorrect) "question_correct" else "question_wrong",
                    questionId = item.id,
                    subject = subjectName,
                    topic = item.exam?.takeIf { it.isNotBlank() } ?: subjectName,
                    source = "mock_exam",
                    errorType = if (isCorrect) null else "conceptual",
                    timestamp = nowIso,
                ),
                autoSrsCandidate = if (isCorrect) null else LearnerIntelligenceRepository.AutoSrsCandidate(
                    questionId = item.id,
                    subject = subjectName,
                    topic = item.exam?.takeIf { it.isNotBlank() } ?: subjectName,
                    front = item.q,
                    back = buildString {
                        append(correctLabel)
                        if (item.why.isNotBlank()) append("\n\n${item.why}")
                    },
                    errorType = "conceptual",
                ),
            )
        }
        if (mistakes.isNotEmpty()) {
            MistakeBankStore.recordMistakes(ctx, null, mistakes)
        }
        LearnerIntelligenceRepository.recordEvent(
            context = ctx,
            uid = null,
            event = LearningEventDto(
                eventId = "evt_mock_done_${paper.seed}",
                eventType = "exam_completed",
                subject = subjectName,
                topic = subjectName,
                source = "mock_exam",
                timestamp = nowIso,
            ),
        )
    }

    private fun paperActiveLocked(): Boolean =
        _state.value.paper != null && !_state.value.canStart

    private suspend fun loadCatalog(): List<GoalSubject> {
        val classes: List<MobileClassDto> = when (val result = syllabus.load()) {
            is SyllabusRepository.Result.Fresh ->
                (result.payload as? SyllabusRepository.Payload.SyllabusTree)?.classes.orEmpty()
            is SyllabusRepository.Result.Cached ->
                (result.payload as? SyllabusRepository.Payload.SyllabusTree)?.classes.orEmpty()
            is SyllabusRepository.Result.Unavailable -> emptyList()
        }
        return goalSubjectsFrom(classes)
    }
}
