package com.ravikisan.platform.compose.ui.screens.practice

import androidx.lifecycle.SavedStateHandle
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.core.contract.MobileQuizQuestion
import android.content.Context
import com.ravikisan.platform.compose.core.contract.LearningEventDto
import com.ravikisan.platform.compose.data.analytics.StudyActivityTracker
import com.ravikisan.platform.compose.data.repository.LearnerIntelligenceRepository
import com.ravikisan.platform.compose.ui.screens.practicehistory.MistakeBankStore
import com.ravikisan.platform.compose.ui.screens.practicehistory.StoredMistakeItem
import com.ravikisan.platform.compose.data.repository.PracticeHistoryRecorder
import com.ravikisan.platform.compose.data.repository.PracticeRepository
import com.ravikisan.platform.compose.ui.screens.leaderboard.local.mcqSetXp
import com.ravikisan.platform.compose.ui.screens.practicehistory.local.PracticeAttempt
import com.ravikisan.platform.compose.ui.screens.practicehistory.local.PracticeReviewItem
import dagger.hilt.android.lifecycle.HiltViewModel
import java.time.Instant
import java.util.UUID
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

/**
 * Scored quiz runner — REAL data (fake→real swap, session 3): questions load
 * from `GET /api/practice/exams/:slug` through [PracticeRepository] (Room
 * cache offline). Route: `quiz/{quizId}` where quizId is the exam slug
 * (Agent 1 wires it; [SavedStateHandle] carries it in).
 */
@HiltViewModel
class QuizRunnerViewModel @Inject constructor(
    private val repository: PracticeRepository,
    private val historyRecorder: PracticeHistoryRecorder,
    savedStateHandle: SavedStateHandle,
) : ViewModel() {

    /** Test constructor: explicit setId + scope (no SavedStateHandle / Main needed on JVM). */
    constructor(
        repository: PracticeRepository,
        historyRecorder: PracticeHistoryRecorder,
        setId: String,
        scope: kotlinx.coroutines.CoroutineScope,
        now: () -> Long = System::currentTimeMillis,
    ) : this(repository, historyRecorder, SavedStateHandle(mapOf("quizId" to setId))) {
        this.scope = scope
        this.now = now
    }

    private var trackerContext: Context? = null

    fun attachContext(context: Context) {
        trackerContext = context.applicationContext
    }

    val setId: String = savedStateHandle.get<String>("quizId").orEmpty()

    /** Injectable coroutine scope — tests pass Dispatchers.Unconfined (no Main on JVM). */
    internal var scope: kotlinx.coroutines.CoroutineScope = viewModelScope
    private var now: () -> Long = System::currentTimeMillis
    private var startedAt = now()
    private val answers = mutableMapOf<String, Int>()
    private var persisted = false

    private val _examTitle = MutableStateFlow(setId)
    val examTitle: String get() = _examTitle.value

    private val _questions = MutableStateFlow<List<PracticeQuestion>>(emptyList())
    val questions: StateFlow<List<PracticeQuestion>> = _questions.asStateFlow()

    private val _loading = MutableStateFlow(true)
    val loading: StateFlow<Boolean> = _loading.asStateFlow()

    private val _error = MutableStateFlow<String?>(null)
    val error: StateFlow<String?> = _error.asStateFlow()

    private val _index = MutableStateFlow(0)
    val index: StateFlow<Int> = _index.asStateFlow()

    private val _selected = MutableStateFlow<Int?>(null)
    val selected: StateFlow<Int?> = _selected.asStateFlow()

    private val _checked = MutableStateFlow(false)
    val checked: StateFlow<Boolean> = _checked.asStateFlow()

    private val _correctCount = MutableStateFlow(0)
    val correctCount: StateFlow<Int> = _correctCount.asStateFlow()

    private val _finished = MutableStateFlow(false)
    val finished: StateFlow<Boolean> = _finished.asStateFlow()

    private val _answersMap = MutableStateFlow<Map<Int, Int>>(emptyMap())
    val answersMap: StateFlow<Map<Int, Int>> = _answersMap.asStateFlow()

    private val _paused = MutableStateFlow(false)
    val paused: StateFlow<Boolean> = _paused.asStateFlow()

    private val _elapsedSec = MutableStateFlow(0)
    val elapsedSec: StateFlow<Int> = _elapsedSec.asStateFlow()

    val current: PracticeQuestion? get() = _questions.value.getOrNull(_index.value)

    init {
        scope = viewModelScope
    }

    /** Test-visible load so JVM tests can drive the async fetch deterministically. */
    fun load() {
        _finished.value = false
        _index.value = 0
        _selected.value = null
        _checked.value = false
        _correctCount.value = 0
        _answersMap.value = emptyMap()
        _paused.value = false
        _elapsedSec.value = 0
        answers.clear()
        persisted = false
        startedAt = now()
        _loading.value = true
        _error.value = null
        scope.launch {
            when (val result = repository.loadExam(setId)) {
                is PracticeRepository.ExamResult.Fresh -> {
                    _questions.value = result.exam.questions.map { it.toModel(setId) }
                    _examTitle.value = result.exam.title ?: setId
                    restoreProgress()
                }
                is PracticeRepository.ExamResult.Cached -> {
                    _questions.value = result.exam.questions.map { it.toModel(setId) }
                    _examTitle.value = result.exam.title ?: setId
                    restoreProgress()
                }
                is PracticeRepository.ExamResult.Unavailable -> _error.value = result.message
            }
            _loading.value = false
        }
    }

    /** True once checked and the selected option was the correct one. */
    val lastAnswerCorrect: Boolean
        get() {
            val q = current ?: return false
            val sel = _selected.value ?: return false
            return _checked.value && sel == q.answerIndex
        }

    fun selectOption(optionIndex: Int) {
        if (_checked.value || optionIndex !in (current?.options?.indices ?: emptyList())) return
        _selected.value = optionIndex
    }

    fun check() {
        val q = current ?: return
        val sel = _selected.value ?: return
        if (_checked.value) return
        _checked.value = true
        answers[q.id] = sel
        _answersMap.value = _answersMap.value + (_index.value to sel)
        if (sel == q.answerIndex) _correctCount.value += 1
    }

    fun changeAnswer() {
        val q = current ?: return
        if (!_checked.value || _finished.value) return
        val prev = answers.remove(q.id)
        if (prev == q.answerIndex && _correctCount.value > 0) {
            _correctCount.value -= 1
        }
        _answersMap.value = _answersMap.value - _index.value
        _selected.value = null
        _checked.value = false
    }

    fun saveProgress() {
        val ctx = trackerContext ?: return
        val qs = _questions.value
        if (qs.isEmpty() || _finished.value) return
        val payload = org.json.JSONObject().apply {
            put("index", _index.value)
            put("elapsedSec", _elapsedSec.value)
            val ansObj = org.json.JSONObject()
            _answersMap.value.forEach { (idx, sel) -> ansObj.put(idx.toString(), sel) }
            put("answers", ansObj)
        }
        ctx.getSharedPreferences("practice_quiz_progress", Context.MODE_PRIVATE)
            .edit()
            .putString(setId, payload.toString())
            .apply()
    }

    private fun clearProgress() {
        val ctx = trackerContext ?: return
        ctx.getSharedPreferences("practice_quiz_progress", Context.MODE_PRIVATE)
            .edit()
            .remove(setId)
            .apply()
    }

    private fun restoreProgress() {
        val ctx = trackerContext ?: return
        val raw = ctx.getSharedPreferences("practice_quiz_progress", Context.MODE_PRIVATE)
            .getString(setId, null) ?: return
        val qs = _questions.value
        if (qs.isEmpty()) return
        runCatching {
            val obj = org.json.JSONObject(raw)
            val ansObj = obj.optJSONObject("answers") ?: org.json.JSONObject()
            val restored = mutableMapOf<Int, Int>()
            var correct = 0
            ansObj.keys().forEach { k ->
                val idx = k.toIntOrNull() ?: return@forEach
                val sel = ansObj.optInt(k, -1)
                val q = qs.getOrNull(idx) ?: return@forEach
                if (sel in q.options.indices) {
                    restored[idx] = sel
                    answers[q.id] = sel
                    if (sel == q.answerIndex) correct++
                }
            }
            if (restored.isNotEmpty() || obj.optInt("elapsedSec", 0) > 0) {
                val safeIndex = obj.optInt("index", 0).coerceIn(0, qs.lastIndex)
                _answersMap.value = restored
                _correctCount.value = correct
                _elapsedSec.value = obj.optInt("elapsedSec", 0).coerceAtLeast(0)
                _index.value = safeIndex
                val curSel = restored[safeIndex]
                _selected.value = curSel
                _checked.value = curSel != null
            }
        }
    }

    fun next() {
        if (!_checked.value) return
        if (_index.value + 1 >= _questions.value.size) {
            finish()
        } else {
            val nextIdx = _index.value + 1
            _index.value = nextIdx
            val prevSel = _answersMap.value[nextIdx]
            _selected.value = prevSel
            _checked.value = prevSel != null
        }
    }

    fun goBack() {
        if (_index.value <= 0) return
        val prevIdx = _index.value - 1
        _index.value = prevIdx
        val prevSel = _answersMap.value[prevIdx]
        _selected.value = prevSel
        _checked.value = prevSel != null
    }

    fun jumpTo(targetIndex: Int) {
        val maxIdx = _questions.value.lastIndex
        if (maxIdx < 0) return
        val safe = targetIndex.coerceIn(0, maxIdx)
        _index.value = safe
        val prevSel = _answersMap.value[safe]
        _selected.value = prevSel
        _checked.value = prevSel != null
    }

    fun togglePause() {
        _paused.value = !_paused.value
    }

    fun tickSecond() {
        if (!_paused.value && !_finished.value && !_loading.value && _questions.value.isNotEmpty()) {
            _elapsedSec.value += 1
        }
    }

    fun startMistakeDrill() {
        val wrongQuestions = _questions.value.filterIndexed { idx, q ->
            val picked = _answersMap.value[idx] ?: answers[q.id]
            picked != null && picked != q.answerIndex
        }
        if (wrongQuestions.isEmpty()) return
        _questions.value = wrongQuestions
        _index.value = 0
        _selected.value = null
        _checked.value = false
        _correctCount.value = 0
        _answersMap.value = emptyMap()
        _paused.value = false
        _elapsedSec.value = 0
        _finished.value = false
        answers.clear()
        persisted = false
        startedAt = now()
    }

    private fun finish() {
        if (persisted) return
        persisted = true
        _finished.value = true
        clearProgress()
        val completedAt = now()
        val answered = answers.size
        val scorePct = if (answered > 0) {
            Math.round((_correctCount.value.toDouble() / answered) * 100).toInt()
        } else {
            0
        }
        val attempt = PracticeAttempt(
            id = UUID.randomUUID().toString(),
            createdAt = Instant.ofEpochMilli(completedAt).toString(),
            subjectLabel = _examTitle.value,
            answered = answered,
            correct = _correctCount.value,
            scorePct = scorePct,
            xp = mcqSetXp(answered, _correctCount.value, scorePct),
            seconds = ((completedAt - startedAt) / 1000L).toInt().coerceAtLeast(1),
            review = _questions.value.mapNotNull { question ->
                val selected = answers[question.id] ?: return@mapNotNull null
                PracticeReviewItem(
                    id = question.id,
                    prompt = question.stem,
                    chosen = optionLabel(question, selected),
                    answer = optionLabel(question, question.answerIndex),
                    correct = selected == question.answerIndex,
                    explanation = question.explanation.orEmpty(),
                )
            },
        )
        val quizQuestions = _questions.value.map { question ->
            MobileQuizQuestion(
                prompt = question.stem,
                options = question.options,
                correctIndex = question.answerIndex,
                explanation = question.explanation,
                format = "mcq",
            )
        }
        trackerContext?.let { ctx ->
            StudyActivityTracker.recordQuiz(
                context = ctx,
                uid = null,
                durationSec = attempt.seconds,
                accuracyPct = attempt.scorePct,
                subject = attempt.subjectLabel,
            )
            val wrong = _questions.value.mapNotNull { q ->
                val picked = answers[q.id] ?: return@mapNotNull null
                if (picked == q.answerIndex) null
                else StoredMistakeItem(
                    id = MistakeBankStore.mistakeIdFor(q.stem),
                    prompt = q.stem,
                    options = q.options,
                    chosen = optionLabel(q, picked),
                    correctAnswer = optionLabel(q, q.answerIndex),
                    explanation = q.explanation.orEmpty(),
                    subject = attempt.subjectLabel.ifBlank { "General" },
                    source = "Practice",
                )
            }
            MistakeBankStore.recordMistakes(ctx, null, wrong)
            // Unified Learner Intelligence events + Auto-SRS bridge (deduped by questionId, cap 10)
            val nowIso = Instant.ofEpochMilli(completedAt).toString()
            val subjectName = attempt.subjectLabel.ifBlank { "General" }
            LearnerIntelligenceRepository.loadLocal(ctx, null)
            _questions.value.forEach { q ->
                val picked = answers[q.id] ?: return@forEach
                val isCorrect = picked == q.answerIndex
                LearnerIntelligenceRepository.recordEvent(
                    context = ctx,
                    uid = null,
                    event = LearningEventDto(
                        eventId = "evt_quiz_${attempt.id}_${q.id}",
                        eventType = if (isCorrect) "question_correct" else "question_wrong",
                        questionId = q.id,
                        subject = subjectName,
                        topic = q.unitId.takeIf { it.isNotBlank() } ?: subjectName,
                        source = "interactive_quiz",
                        errorType = if (isCorrect) null else "conceptual",
                        timestamp = nowIso,
                    ),
                    autoSrsCandidate = if (isCorrect) null else LearnerIntelligenceRepository.AutoSrsCandidate(
                        questionId = q.id,
                        subject = subjectName,
                        topic = q.unitId.takeIf { it.isNotBlank() } ?: subjectName,
                        front = q.stem,
                        back = buildString {
                            append(optionLabel(q, q.answerIndex))
                            if (!q.explanation.isNullOrBlank()) {
                                append("\n\n")
                                append(q.explanation)
                            }
                        },
                        errorType = "conceptual",
                    ),
                )
            }
            LearnerIntelligenceRepository.recordEvent(
                context = ctx,
                uid = null,
                event = LearningEventDto(
                    eventId = "evt_quiz_done_${attempt.id}",
                    eventType = "quiz_completed",
                    subject = subjectName,
                    topic = subjectName,
                    source = "interactive_quiz",
                    timestamp = nowIso,
                ),
            )
        }
        scope.launch {
            runCatching { historyRecorder.record(attempt, quizQuestions) }
        }
    }

    private fun optionLabel(question: PracticeQuestion, index: Int): String =
        "${'A' + index}. ${question.options.getOrElse(index) { "" }}"

    fun retry() {
        clearProgress()
        load()
    }
}
