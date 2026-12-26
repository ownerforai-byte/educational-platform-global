package com.ravikisan.platform.compose.ui.screens.aiquiz

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.MenuBook
import androidx.compose.material.icons.filled.ContentPaste
import androidx.compose.material.icons.filled.DownloadDone
import androidx.compose.material.icons.filled.Quiz
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import com.ravikisan.platform.compose.core.contract.AiQuizQuestionDto
import com.ravikisan.platform.compose.core.contract.EvaluateAnswersRequestDto
import com.ravikisan.platform.compose.core.contract.EvaluateAnswersResponseDto
import com.ravikisan.platform.compose.core.contract.EvaluateItemDto
import com.ravikisan.platform.compose.core.contract.GenerateQuestionsRequestDto
import com.ravikisan.platform.compose.core.contract.MobileUnitDto
import com.ravikisan.platform.compose.core.contract.QuizItemResponseDto
import com.ravikisan.platform.compose.core.contract.SaveQuizHistoryRequestDto
import com.ravikisan.platform.compose.core.contract.UserDto
import com.ravikisan.platform.compose.core.safeCoroutineExceptionHandler
import android.content.Context
import com.ravikisan.platform.compose.data.analytics.StudyActivityTracker
import com.ravikisan.platform.compose.data.local.BookmarkStore
import com.ravikisan.platform.compose.ui.screens.practicehistory.MistakeBankStore
import com.ravikisan.platform.compose.ui.screens.practicehistory.StoredMistakeItem
import com.ravikisan.platform.compose.data.repository.AiChatRepository
import com.ravikisan.platform.compose.data.repository.SyllabusRepository
import com.ravikisan.platform.compose.data.session.SessionStore
import com.ravikisan.platform.compose.ui.components.quiz.QuizBottomNavBar
import com.ravikisan.platform.compose.ui.components.quiz.QuizChapterScopeSection
import com.ravikisan.platform.compose.ui.components.quiz.QuizClassSelectorRow
import com.ravikisan.platform.compose.ui.components.quiz.QuizCollapsibleHero
import com.ravikisan.platform.compose.ui.components.quiz.QuizExplanationCard
import com.ravikisan.platform.compose.ui.components.quiz.QuizHubKpis
import com.ravikisan.platform.compose.ui.components.quiz.QuizOptionCard
import com.ravikisan.platform.compose.ui.components.quiz.QuizOptionState
import com.ravikisan.platform.compose.ui.components.quiz.QuizPauseOverlay
import com.ravikisan.platform.compose.ui.components.quiz.QuizProgressStepper
import com.ravikisan.platform.compose.ui.components.quiz.QuizQuestionCard
import com.ravikisan.platform.compose.ui.components.quiz.QuizResultsModal
import com.ravikisan.platform.compose.ui.components.quiz.QuizRevisionActionRow
import com.ravikisan.platform.compose.ui.components.quiz.QuizRunnerHeaderBar
import com.ravikisan.platform.compose.ui.components.quiz.QuizSettingsCard
import com.ravikisan.platform.compose.ui.components.quiz.QuizStepStatus
import com.ravikisan.platform.compose.ui.components.quiz.QuizStickyStartBar
import com.ravikisan.platform.compose.ui.components.quiz.QuizSubjectFlowGrid
import com.ravikisan.platform.compose.ui.components.quiz.QuizThemeTokens
import com.ravikisan.platform.compose.ui.components.quiz.computeHubKpis
import com.ravikisan.platform.compose.ui.components.quiz.computeQuizAnalytics
import com.ravikisan.platform.compose.ui.components.reader.MathText
import com.ravikisan.platform.compose.navigation.Routes
import com.ravikisan.platform.compose.ui.screens.ai.AiClusterNav
import com.ravikisan.platform.compose.ui.screens.ai.AiDraftHandoff
import com.ravikisan.platform.compose.ui.screens.ai.AiErrorState
import com.ravikisan.platform.compose.ui.screens.ai.ImportDownloadsSheet
import com.ravikisan.platform.compose.ui.screens.ai.PickAppChapterSheet
import com.ravikisan.platform.compose.ui.screens.ai.SparkStripState
import com.ravikisan.platform.compose.ui.screens.ai.loadSparkStrip
import com.ravikisan.platform.compose.ui.screens.practicehistory.buildMistakeEntries
import com.ravikisan.platform.compose.ui.screens.practicehistory.local.PracticeLogStore
import com.ravikisan.platform.compose.ui.screens.practicehistory.local.parsePracticeLog
import com.ravikisan.platform.compose.ui.theme.RnDirectionalContent
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject
import kotlin.math.roundToInt

/**
 * /ai-quiz — Upgraded Interactive Quiz Hub & Veer Quiz Generator.
 * Uses the shared Quiz UI Kit matching the collapsible deep-teal hub,
 * active countdown runner, stepper pills, and frosted-glass results modal
 * with "Fix N mistakes" drill.
 */
val QUIZ_FORMATS = listOf(
    Triple("mcq", "Multiple Choice", "4 options, one correct"),
    Triple("true-false", "True / False", "Judge the statement"),
    Triple("fill-blank", "Fill in the Blank", "Type the missing word"),
    Triple("short-answer", "Short Answer", "2–6 sentence writing"),
    Triple("long-answer", "Writing Test", "Essay + AI grading"),
)

val QUIZ_DIFFICULTIES = listOf("easy" to "Easy", "intermediate" to "Intermediate", "hard" to "Hard")
val QUIZ_COUNTS = listOf(5, 10, 15, 20)

val QUIZ_SUBJECTS = listOf(
    "physics" to "Physics",
    "physics-practical" to "Physics Practical",
    "chemistry" to "Chemistry",
    "chemistry-practical" to "Chemistry Practical",
    "biology" to "Biology",
    "biology-practical" to "Biology Practical",
    "mathematics" to "Mathematics",
    "english" to "English",
    "nepali" to "Nepali",
)

val PRACTICAL_EXPERIMENTS_BY_SUBJECT: Map<String, List<String>> = mapOf(
    "physics-practical" to listOf(
        "Vernier Calipers & Measurement",
        "Screw Gauge & Wire Diameter",
        "Simple Pendulum & g",
        "Parallelogram Law of Vectors",
        "Meter Bridge & Resistance",
        "Potentiometer & Internal Resistance",
        "Prism & Refractive Index",
        "Convex Lens Focal Length",
        "Sonometer & Frequency",
        "Ohm's Law & Circuit Analysis",
    ),
    "chemistry-practical" to listOf(
        "Volumetric Acid-Base Titration",
        "Redox Titration (KMnO4)",
        "Qualitative Salt Analysis (Cations)",
        "Qualitative Salt Analysis (Anions)",
        "Functional Group Tests (Organic)",
        "Standard Solution Preparation",
        "pH & Indicator Color Changes",
        "Crystallization & Purification",
        "Rate of Reaction Experiment",
        "Qualitative Viva & Precautions",
    ),
    "biology-practical" to listOf(
        "Compound Microscope Handling",
        "Onion Peel & Cheek Cell Slide",
        "Mitosis in Onion Root Tip",
        "Plasmolysis & Osmosis",
        "Transpiration (Potometer)",
        "Photosynthesis & Starch Test",
        "Floral Dissection & Formula",
        "Taxonomy Specimens (Monera-Animalia)",
        "Physiological Tests (Enzyme/Starch)",
        "Spotting, Diagrams & Viva Voce",
    ),
)

private fun isPracticalSubject(slug: String): Boolean = PRACTICAL_EXPERIMENTS_BY_SUBJECT.containsKey(slug)

private fun baseSubjectForPractical(slug: String): String = when (slug) {
    "physics-practical" -> "physics"
    "chemistry-practical" -> "chemistry"
    "biology-practical" -> "biology"
    else -> slug
}

fun isChoiceFormat(format: String): Boolean = format == "mcq" || format == "true-false"

private fun isCorrectOption(question: AiQuizQuestionDto, optionIndex: Int): Boolean =
    optionIndex == question.correctIndex

data class AiQuizState(
    val phase: String = "config",
    val classSlug: String = "class-11-notes",
    val subjectSlug: String = "",
    val topic: String = "",
    val difficulty: String = "intermediate",
    val count: Int = 10,
    val format: String = "mcq",
    val generating: Boolean = false,
    val readyQuestions: Int = 0,
    val questions: List<AiQuizQuestionDto> = emptyList(),
    val attemptId: String? = null,
    val currentIndex: Int = 0,
    val selectedIndices: Map<Int, Int> = emptyMap(),
    val textAnswers: Map<Int, String> = emptyMap(),
    val submitting: Boolean = false,
    val showResults: Boolean = false,
    val reviewMode: Boolean = false,
    val evaluation: EvaluateAnswersResponseDto? = null,
    val error: String? = null,
    val notice: String? = null,
    val spark: SparkStripState = SparkStripState(),
    val user: UserDto? = null,
    val online: Boolean? = null,
    // Hub & runner upgrade state
    val kpis: QuizHubKpis = QuizHubKpis(),
    val chapterScope: String = "all",
    val units: List<MobileUnitDto> = emptyList(),
    val unitsLoading: Boolean = false,
    val selectedChapterSlugs: Set<String> = emptySet(),
    val settingsExpanded: Boolean = true,
    val paused: Boolean = false,
    val elapsedSec: Int = 0,
    val totalTimerSec: Int = 0,
    val bookmarkedIndices: Set<Int> = emptySet(),
    val isMistakeDrill: Boolean = false,
    val mistakeCountInLog: Int = 0,
) {
    val answered: Int
        get() = if (isChoiceFormat(format)) selectedIndices.size
        else textAnswers.count { it.value.trim().isNotEmpty() }
    val correct: Int
        get() = selectedIndices.count { (i, sel) -> questions.getOrNull(i)?.correctIndex == sel }
    val scorePct: Int
        get() = if (answered > 0) (correct.toDouble() / answered * 100).roundToInt() else 0
}

@HiltViewModel
class AiQuizViewModel private constructor(
    private val repository: AiChatRepository,
    private val sessionStore: SessionStore,
    private val syllabusRepoOpt: SyllabusRepository?,
    private val practiceLogOpt: PracticeLogStore?,
    internal val scope: CoroutineScope,
) : ViewModel() {

    @Inject
    constructor(
        repository: AiChatRepository,
        sessionStore: SessionStore,
        syllabusRepository: SyllabusRepository,
        practiceLogStore: PracticeLogStore,
    ) : this(
        repository = repository,
        sessionStore = sessionStore,
        syllabusRepoOpt = syllabusRepository,
        practiceLogOpt = practiceLogStore,
        scope = CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate + safeCoroutineExceptionHandler),
    )

    /** Test constructor preserving 3-arg compatibility with AiQuizViewModelTest. */
    constructor(
        repository: AiChatRepository,
        sessionStore: SessionStore,
        scope: CoroutineScope,
    ) : this(
        repository = repository,
        sessionStore = sessionStore,
        syllabusRepoOpt = null,
        practiceLogOpt = null,
        scope = scope,
    )

    private val _state = MutableStateFlow(AiQuizState())
    val state: StateFlow<AiQuizState> = _state.asStateFlow()

    init {
        refresh()
    }

    fun refresh() {
        val user = sessionStore.getUser()
        _state.value = _state.value.copy(user = user)
        scope.launch {
            val online = runCatching { repository.status().online }.getOrNull()
            val spark = runCatching { loadSparkStrip(repository, user) }.getOrDefault(SparkStripState())
            val kpis = repository.quizHistory(30).getOrNull()?.rows?.let(::computeHubKpis) ?: _state.value.kpis
            val logCount = runCatching {
                practiceLogOpt?.readRaw()?.let { buildMistakeEntries(parsePracticeLog(it)).size } ?: 0
            }.getOrDefault(0)
            _state.value = _state.value.copy(
                online = online,
                spark = spark,
                kpis = kpis,
                mistakeCountInLog = logCount,
            )
        }
    }

    fun applySeed(subjectSlug: String, topic: String) {
        _state.value = _state.value.copy(
            phase = "config",
            subjectSlug = subjectSlug,
            topic = topic,
        )
        loadUnitsFor(subjectSlug, _state.value.classSlug)
    }

    fun selectClass(slug: String) {
        _state.value = _state.value.copy(
            classSlug = slug,
            subjectSlug = "",
            units = emptyList(),
            selectedChapterSlugs = emptySet(),
        )
    }

    fun selectSubject(slug: String) {
        _state.value = _state.value.copy(
            subjectSlug = slug,
            selectedChapterSlugs = emptySet(),
        )
        loadUnitsFor(slug, _state.value.classSlug)
    }

    private var trackerContext: Context? = null

    fun attachContext(context: Context) {
        trackerContext = context.applicationContext
    }

    private fun loadUnitsFor(subjectSlug: String, classSlug: String) {
        if (subjectSlug.isBlank()) return
        val practicalList = PRACTICAL_EXPERIMENTS_BY_SUBJECT[subjectSlug]
        if (practicalList != null) {
            val units = practicalList.mapIndexed { idx, title ->
                MobileUnitDto(
                    id = "$subjectSlug-${idx + 1}",
                    slug = "$subjectSlug-${idx + 1}",
                    title = title,
                    order = idx + 1,
                    topicCount = 1,
                )
            }
            _state.value = _state.value.copy(
                units = units,
                unitsLoading = false,
                selectedChapterSlugs = if (_state.value.chapterScope == "all") units.map { it.slug }.toSet() else emptySet(),
            )
            return
        }
        val repo = syllabusRepoOpt ?: return
        _state.value = _state.value.copy(unitsLoading = true)
        scope.launch {
            val loaded = when (val res = repo.loadUnits(subjectSlug, classSlug)) {
                is SyllabusRepository.Result.Fresh -> (res.payload as? SyllabusRepository.Payload.Units)?.units.orEmpty()
                is SyllabusRepository.Result.Cached -> (res.payload as? SyllabusRepository.Payload.Units)?.units.orEmpty()
                is SyllabusRepository.Result.Unavailable -> emptyList()
            }
            _state.value = _state.value.copy(
                units = loaded,
                unitsLoading = false,
                selectedChapterSlugs = if (_state.value.chapterScope == "all") loaded.map { it.slug }.toSet() else emptySet(),
            )
        }
    }

    fun selectChapterScope(mode: String) {
        val current = _state.value
        val nextSlugs = when (mode) {
            "all" -> current.units.map { it.slug }.toSet()
            "completed" -> emptySet()
            else -> current.selectedChapterSlugs.ifEmpty {
                current.units.firstOrNull()?.let { setOf(it.slug) } ?: emptySet()
            }
        }
        _state.value = current.copy(chapterScope = mode, selectedChapterSlugs = nextSlugs)
    }

    fun toggleChapter(slug: String) {
        val set = _state.value.selectedChapterSlugs.toMutableSet()
        if (!set.add(slug)) set.remove(slug)
        _state.value = _state.value.copy(
            chapterScope = if (set.size == _state.value.units.size && set.isNotEmpty()) "all" else "specific",
            selectedChapterSlugs = set,
        )
    }

    fun toggleSettingsExpanded() {
        _state.value = _state.value.copy(settingsExpanded = !_state.value.settingsExpanded)
    }

    fun updateTopic(value: String) {
        _state.value = _state.value.copy(topic = value)
    }

    fun selectDifficulty(value: String) {
        _state.value = _state.value.copy(difficulty = value)
    }

    fun selectCount(value: Int) {
        _state.value = _state.value.copy(count = value)
    }

    fun selectFormat(value: String) {
        _state.value = _state.value.copy(format = value)
    }

    fun togglePause() {
        _state.value = _state.value.copy(paused = !_state.value.paused)
    }

    fun tickSecond() {
        val s = _state.value
        if (s.phase == "quiz" && !s.paused && !s.showResults && !s.submitting) {
            _state.value = s.copy(elapsedSec = s.elapsedSec + 1)
        }
    }

    fun toggleBookmark(index: Int) {
        val next = _state.value.bookmarkedIndices.toMutableSet()
        if (!next.add(index)) next.remove(index)
        _state.value = _state.value.copy(bookmarkedIndices = next)
    }

    fun startMixedSprint() {
        val subject = _state.value.subjectSlug.ifBlank { QUIZ_SUBJECTS.random().first }
        _state.value = _state.value.copy(
            subjectSlug = subject,
            count = 10,
            format = "mcq",
            difficulty = "intermediate",
            topic = "",
        )
        generate()
    }

    fun clearQuizError() {
        _state.value = _state.value.copy(error = null)
    }

    fun retryQuizRequest() {
        if (_state.value.phase == "quiz") submitWriting() else generate()
    }

    private var generationJob: kotlinx.coroutines.Job? = null

    fun cancelGeneration() {
        generationJob?.cancel()
        _state.value = _state.value.copy(generating = false, readyQuestions = 0)
    }

    fun generate() {
        val current = _state.value
        if (current.subjectSlug.isEmpty() || current.generating) return
        val selectedUnitNames = current.units
            .filter { it.slug in current.selectedChapterSlugs }
            .map { it.title }
        val isPractical = isPracticalSubject(current.subjectSlug)
        val subjectLabel = QUIZ_SUBJECTS.find { it.first == current.subjectSlug }?.second ?: current.subjectSlug
        val apiSubjectSlug = baseSubjectForPractical(current.subjectSlug)
        val resolvedTopic = if (isPractical) {
            val expFocus = current.topic.trim().ifEmpty {
                selectedUnitNames.take(4).joinToString(", ").ifBlank {
                    PRACTICAL_EXPERIMENTS_BY_SUBJECT[current.subjectSlug].orEmpty().take(4).joinToString(", ")
                }
            }
            "NEB Practical & Viva Voce ($subjectLabel): $expFocus — apparatus, principle, procedure, observations, calculations, precautions, and error analysis"
        } else {
            current.topic.trim().ifEmpty {
                if (current.chapterScope == "specific" && selectedUnitNames.isNotEmpty()) {
                    selectedUnitNames.take(3).joinToString(", ")
                } else {
                    ""
                }
            }
        }
        val secPerQ = when (current.difficulty) {
            "easy" -> 60
            "hard" -> 120
            else -> 90
        }
        _state.value = current.copy(generating = true, readyQuestions = 0, error = null)
        generationJob = scope.launch {
            repository.generateWithProgress(
                GenerateQuestionsRequestDto(
                    classSlug = current.classSlug,
                    subjectSlug = apiSubjectSlug,
                    topic = resolvedTopic.ifEmpty { null },
                    difficulty = current.difficulty,
                    count = current.count,
                    format = current.format,
                ),
                onReady = { count -> _state.value = _state.value.copy(readyQuestions = count) },
            ).fold(
                onSuccess = { res ->
                    if (res.questions.isEmpty()) {
                        _state.value = _state.value.copy(generating = false, error = "No questions returned. Try a more specific topic.")
                        return@fold
                    }
                    _state.value = _state.value.copy(
                        generating = false,
                        phase = "quiz",
                        questions = res.questions,
                        attemptId = res.attemptId,
                        currentIndex = 0,
                        selectedIndices = emptyMap(),
                        textAnswers = emptyMap(),
                        showResults = false,
                        reviewMode = false,
                        evaluation = null,
                        paused = false,
                        elapsedSec = 0,
                        totalTimerSec = res.questions.size * secPerQ,
                        bookmarkedIndices = emptySet(),
                        isMistakeDrill = false,
                    )
                },
                onFailure = { err ->
                    _state.value = _state.value.copy(
                        generating = false,
                        error = err.message?.takeIf { it.isNotBlank() }
                            ?: "Failed to generate questions. Please try again.",
                    )
                },
            )
        }
    }

    fun selectOption(index: Int, option: Int) {
        _state.value = _state.value.copy(selectedIndices = _state.value.selectedIndices + (index to option))
    }

    fun updateTextAnswer(index: Int, text: String) {
        _state.value = _state.value.copy(textAnswers = _state.value.textAnswers + (index to text))
    }

    fun goTo(index: Int) {
        val total = _state.value.questions.size
        _state.value = _state.value.copy(currentIndex = index.coerceIn(0, maxOf(0, total - 1)))
    }

    fun openReview() {
        _state.value = _state.value.copy(reviewMode = true)
    }

    fun startMistakeDrill() {
        val current = _state.value
        if (!isChoiceFormat(current.format)) return
        val wrong = current.questions.filterIndexed { i, q ->
            val picked = current.selectedIndices[i]
            picked != null && picked != q.correctIndex
        }
        if (wrong.isEmpty()) return
        _state.value = current.copy(
            phase = "quiz",
            questions = wrong,
            attemptId = null,
            currentIndex = 0,
            selectedIndices = emptyMap(),
            textAnswers = emptyMap(),
            showResults = false,
            reviewMode = false,
            evaluation = null,
            paused = false,
            elapsedSec = 0,
            totalTimerSec = wrong.size * 90,
            isMistakeDrill = true,
        )
    }

    /** Finish (choice) or submit for AI evaluation (writing) — website flow. */
    fun finish() {
        val current = _state.value
        if (current.answered < current.questions.size || current.submitting) return
        if (isChoiceFormat(current.format)) {
            val responses = current.questions.indices.map { i ->
                QuizItemResponseDto(selectedIndex = current.selectedIndices[i])
            }
            if (!current.isMistakeDrill) {
                persistResult(current.correct, current.scorePct, responses, null)
            }
            _state.value = _state.value.copy(showResults = true, reviewMode = false, paused = false)
        } else {
            submitWriting()
        }
    }

    private fun submitWriting() {
        val current = _state.value
        _state.value = current.copy(submitting = true, error = null)
        scope.launch {
            repository.evaluateAnswers(
                EvaluateAnswersRequestDto(
                    classSlug = current.classSlug,
                    subjectSlug = current.subjectSlug,
                    topic = current.questions.firstOrNull()?.topic,
                    format = current.format,
                    items = current.questions.mapIndexed { i, q ->
                        EvaluateItemDto(
                            prompt = q.prompt,
                            userAnswer = current.textAnswers[i] ?: "",
                            modelAnswer = q.modelAnswer,
                            rubric = q.rubric,
                            acceptedAnswers = q.acceptedAnswers,
                            maxScore = q.maxScore,
                        )
                    },
                ),
            ).fold(
                onSuccess = { res ->
                    val correct = res.results.count { it.verdict == "correct" }
                    val pct = if (res.results.isNotEmpty()) {
                        (res.results.sumOf { it.score }.toDouble() / res.results.size).roundToInt()
                    } else 0
                    val responses = current.questions.indices.map { i ->
                        QuizItemResponseDto(answer = current.textAnswers[i] ?: "")
                    }
                    _state.value = _state.value.copy(
                        submitting = false,
                        evaluation = res,
                        showResults = true,
                        reviewMode = false,
                        paused = false,
                    )
                    persistResult(correct, pct, responses, res)
                },
                onFailure = { err ->
                    _state.value = _state.value.copy(
                        submitting = false,
                        error = err.message?.takeIf { it.isNotBlank() }
                            ?: "Could not evaluate your answers. Please try again.",
                    )
                },
            )
        }
    }

    private fun persistResult(
        correct: Int,
        scorePct: Int,
        responses: List<QuizItemResponseDto>,
        evaluation: EvaluateAnswersResponseDto?,
    ) {
        val current = _state.value
        val subjectName = QUIZ_SUBJECTS.find { it.first == current.subjectSlug }?.second ?: "Quiz"
        val sourceLabel = if (isPracticalSubject(current.subjectSlug)) "Practical" else "Quiz"
        // Live Firebase Analytics + All-Subject Mistake Bank auto-recording.
        trackerContext?.let { ctx ->
            val uid = sessionStore.getUser()?.id
            StudyActivityTracker.recordQuiz(
                context = ctx,
                uid = uid,
                durationSec = current.elapsedSec.coerceAtLeast(60),
                accuracyPct = scorePct,
                subject = subjectName,
            )
            if (isChoiceFormat(current.format)) {
                val wrongItems = current.questions.mapIndexedNotNull { idx, q ->
                    val picked = current.selectedIndices[idx]
                    if (picked == q.correctIndex) null
                    else StoredMistakeItem(
                        id = MistakeBankStore.mistakeIdFor(q.prompt),
                        prompt = q.prompt,
                        options = q.options,
                        chosen = picked?.let { q.options.getOrNull(it) }.orEmpty(),
                        correctAnswer = q.options.getOrNull(q.correctIndex).orEmpty(),
                        explanation = q.explanation,
                        subject = subjectName,
                        source = sourceLabel,
                        topic = q.topic,
                    )
                }
                MistakeBankStore.recordMistakes(ctx, uid, wrongItems)
            }
        }
        scope.launch {
            val saved = repository.saveQuizHistory(
                SaveQuizHistoryRequestDto(
                    title = "$subjectName — ${current.questions.size} questions",
                    classSlug = current.classSlug,
                    subjectSlug = current.subjectSlug,
                    topic = current.questions.firstOrNull()?.topic,
                    difficulty = current.difficulty,
                    format = current.format,
                    questions = current.questions,
                    answered = current.answered,
                    correct = correct,
                    scorePct = scorePct,
                    attemptId = current.attemptId,
                    responses = responses,
                ),
            )
            if (saved.getOrNull()?.migrated == false) {
                _state.value = _state.value.copy(
                    notice = "Your quiz result was shown, but it was not saved to your account.",
                )
            }
        }
    }

    fun regenerate() {
        _state.value = _state.value.copy(
            phase = "config",
            attemptId = null,
            error = null,
            showResults = false,
            reviewMode = false,
            evaluation = null,
            questions = emptyList(),
            selectedIndices = emptyMap(),
            textAnswers = emptyMap(),
            paused = false,
            elapsedSec = 0,
            isMistakeDrill = false,
        )
        refresh()
    }
}

@Composable
fun AiQuizScreen(
    onNavigate: (String) -> Unit,
    onBack: () -> Unit = {},
    viewModel: AiQuizViewModel = hiltViewModel(),
) {
    val context = LocalContext.current
    val state by viewModel.state.collectAsState()
    state.error?.let { reason ->
        val message = if (reason.equals("Internal server error", true))
            "Quiz service is temporarily unavailable. Your selections are still here." else reason
        com.ravikisan.platform.compose.ui.components.common.StudyNotice(
            message, viewModel::clearQuizError, viewModel::retryQuizRequest,
        )
    }
    var showExitConfirm by remember { mutableStateOf(false) }

    LaunchedEffect(Unit) {
        viewModel.attachContext(context)
        viewModel.refresh()
        AiDraftHandoff.consumeQuizSeed()?.let { seed ->
            viewModel.applySeed(seed.subjectSlug, seed.topic)
        }
    }

    LaunchedEffect(state.phase, state.paused, state.showResults, state.submitting) {
        while (state.phase == "quiz" && !state.paused && !state.showResults && !state.submitting) {
            delay(1_000L)
            viewModel.tickSecond()
        }
    }

    if (showExitConfirm) {
        AlertDialog(
            onDismissRequest = { showExitConfirm = false },
            title = { Text("Leave active quiz?") },
            text = { Text("Your current answers in this quiz will be discarded.") },
            confirmButton = {
                TextButton(onClick = { showExitConfirm = false; viewModel.regenerate() }) {
                    Text("Leave", color = QuizThemeTokens.Coral)
                }
            },
            dismissButton = {
                TextButton(onClick = { showExitConfirm = false }) { Text("Continue") }
            },
        )
    }

    // ── Config Hub phase (6-screenshot Interactive Quizzes Hub) ─────────────
    if (state.generating) {
        androidx.activity.compose.BackHandler(onBack = viewModel::cancelGeneration)
        QuizGenerating(
            subject = QUIZ_SUBJECTS.find { it.first == state.subjectSlug }?.second ?: "Study",
            total = state.count, ready = state.readyQuestions, onClose = viewModel::cancelGeneration,
        )
        return
    }

    if (state.phase == "config") {
        val clipboard = LocalClipboardManager.current
        var chaptersOpen by rememberSaveable { mutableStateOf(false) }
        var downloadsOpen by rememberSaveable { mutableStateOf(false) }
        val orange = Color(0xFFEA580C)
        val orangeSoft = Color(0xFFFFF7ED)
        val orangeBorder = Color(0xFFFDBA74)

        if (chaptersOpen) {
            PickAppChapterSheet(
                onDismiss = { chaptersOpen = false },
                onSelectChapter = { cls, subj, title ->
                    viewModel.selectClass("class-$cls-notes")
                    viewModel.selectSubject(subj)
                    viewModel.updateTopic(title)
                    chaptersOpen = false
                },
            )
        }
        if (downloadsOpen) {
            ImportDownloadsSheet(
                onDismiss = { downloadsOpen = false },
                onSelectSource = { title ->
                    viewModel.updateTopic(title)
                    downloadsOpen = false
                },
                onOpenDownloads = { onNavigate(Routes.DOWNLOADS) },
            )
        }

        val listState = rememberLazyListState()
        val collapseFraction by remember {
            derivedStateOf {
                if (listState.firstVisibleItemIndex > 0) 1f
                else (listState.firstVisibleItemScrollOffset / 220f).coerceIn(0f, 1f)
            }
        }
        Column(
            modifier = Modifier
                .fillMaxSize()
                .background(MaterialTheme.colorScheme.background),
        ) {
            QuizCollapsibleHero(
                kpis = state.kpis,
                collapseFraction = collapseFraction,
                onBack = onBack,
                onOpenAnalytics = { AiClusterNav.routeForWebHref("/analytics")?.let(onNavigate) },
            )
            LazyColumn(
                state = listState,
                modifier = Modifier.weight(1f),
                contentPadding = PaddingValues(16.dp),
                verticalArrangement = Arrangement.spacedBy(18.dp),
            ) {
                item {
                    QuizClassSelectorRow(
                        selectedClassSlug = state.classSlug,
                        onSelectClass = viewModel::selectClass,
                    )
                }
                item {
                    QuizRevisionActionRow(
                        mistakeCount = state.mistakeCountInLog,
                        onMistakeBank = { onNavigate("practice/mistakes") },
                        onMistakeRetry = { onNavigate("practice/mistakes") },
                        onMixedSprint = viewModel::startMixedSprint,
                        onHistory = { AiClusterNav.routeForWebHref("/ai-quiz/history")?.let(onNavigate) },
                    )
                }
                item {
                    QuizSubjectFlowGrid(
                        subjects = QUIZ_SUBJECTS,
                        selectedSlug = state.subjectSlug,
                        onSelectSubject = viewModel::selectSubject,
                    )
                }
                if (state.subjectSlug.isNotEmpty()) {
                    item {
                        QuizChapterScopeSection(
                            scopeMode = state.chapterScope,
                            units = state.units,
                            unitsLoading = state.unitsLoading,
                            selectedChapterSlugs = state.selectedChapterSlugs,
                            onSelectScope = viewModel::selectChapterScope,
                            onToggleChapter = viewModel::toggleChapter,
                        )
                    }
                    item {
                        Surface(
                            shape = RoundedCornerShape(18.dp),
                            color = MaterialTheme.colorScheme.surface,
                            border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                            modifier = Modifier.fillMaxWidth(),
                        ) {
                            Column(
                                modifier = Modifier.padding(14.dp),
                                verticalArrangement = Arrangement.spacedBy(10.dp),
                            ) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                                ) {
                                    Icon(
                                        imageVector = Icons.Filled.Quiz,
                                        contentDescription = null,
                                        tint = orange,
                                        modifier = Modifier.size(18.dp),
                                    )
                                    Text(
                                        text = "Quiz Topic",
                                        style = MaterialTheme.typography.titleSmall.copy(fontSize = 14.sp),
                                        fontWeight = FontWeight.Bold,
                                        color = orange,
                                        modifier = Modifier.weight(1f),
                                    )
                                    Surface(
                                        onClick = {
                                            val pasted = clipboard.getText()?.text?.trim().orEmpty()
                                            if (pasted.isNotEmpty()) viewModel.updateTopic(pasted)
                                        },
                                        shape = RoundedCornerShape(10.dp),
                                        color = orangeSoft,
                                    ) {
                                        Row(
                                            modifier = Modifier.padding(horizontal = 9.dp, vertical = 5.dp),
                                            verticalAlignment = Alignment.CenterVertically,
                                            horizontalArrangement = Arrangement.spacedBy(4.dp),
                                        ) {
                                            Icon(
                                                imageVector = Icons.Filled.ContentPaste,
                                                contentDescription = "Paste",
                                                tint = orange,
                                                modifier = Modifier.size(13.dp),
                                            )
                                            Text(
                                                text = "Paste",
                                                style = MaterialTheme.typography.labelSmall.copy(fontSize = 11.sp),
                                                fontWeight = FontWeight.SemiBold,
                                                color = orange,
                                            )
                                        }
                                    }
                                }
                                OutlinedTextField(
                                    value = state.topic,
                                    onValueChange = viewModel::updateTopic,
                                    modifier = Modifier.fillMaxWidth(),
                                    shape = RoundedCornerShape(14.dp),
                                    placeholder = {
                                        Text(
                                            "Enter the topic for quiz questions...\n\nExample: \"Newton's Laws of Motion\"",
                                            style = MaterialTheme.typography.bodySmall.copy(fontSize = 13.sp),
                                        )
                                    },
                                    minLines = 3,
                                    colors = OutlinedTextFieldDefaults.colors(
                                        focusedBorderColor = orange,
                                        unfocusedBorderColor = orangeBorder,
                                    ),
                                )
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                                ) {
                                    Surface(
                                        onClick = { chaptersOpen = true },
                                        shape = RoundedCornerShape(12.dp),
                                        color = orangeSoft,
                                        border = BorderStroke(1.dp, orangeBorder),
                                    ) {
                                        Row(
                                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
                                            verticalAlignment = Alignment.CenterVertically,
                                            horizontalArrangement = Arrangement.spacedBy(6.dp),
                                        ) {
                                            Icon(
                                                imageVector = Icons.AutoMirrored.Filled.MenuBook,
                                                contentDescription = null,
                                                tint = orange,
                                                modifier = Modifier.size(14.dp),
                                            )
                                            Text(
                                                text = "Pick App Chapter",
                                                style = MaterialTheme.typography.labelMedium.copy(fontSize = 12.sp),
                                                fontWeight = FontWeight.SemiBold,
                                                color = orange,
                                            )
                                        }
                                    }
                                    Surface(
                                        onClick = { downloadsOpen = true },
                                        shape = RoundedCornerShape(12.dp),
                                        color = MaterialTheme.colorScheme.surface,
                                        border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                                    ) {
                                        Row(
                                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
                                            verticalAlignment = Alignment.CenterVertically,
                                            horizontalArrangement = Arrangement.spacedBy(6.dp),
                                        ) {
                                            Icon(
                                                imageVector = Icons.Filled.DownloadDone,
                                                contentDescription = null,
                                                tint = orange,
                                                modifier = Modifier.size(14.dp),
                                            )
                                            Text(
                                                text = "Downloads",
                                                style = MaterialTheme.typography.labelMedium.copy(fontSize = 12.sp),
                                                fontWeight = FontWeight.SemiBold,
                                                color = orange,
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }
                    item {
                        @OptIn(ExperimentalLayoutApi::class)
                        FlowRow(
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            verticalArrangement = Arrangement.spacedBy(8.dp),
                        ) {
                            listOf(
                                "Newton's Laws of Motion" to "physics",
                                "Photosynthesis" to "biology",
                                "Trigonometry basics" to "mathematics",
                                "Acid, Base & Salt" to "chemistry",
                                "Cell division" to "biology",
                            ).forEach { (chip, subjSlug) ->
                                Surface(
                                    onClick = {
                                        viewModel.selectSubject(subjSlug)
                                        viewModel.updateTopic(chip)
                                    },
                                    shape = CircleShape,
                                    color = orangeSoft,
                                    border = BorderStroke(1.dp, orangeBorder),
                                ) {
                                    Text(
                                        text = chip,
                                        style = MaterialTheme.typography.labelMedium.copy(fontSize = 12.sp),
                                        fontWeight = FontWeight.Medium,
                                        color = orange,
                                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 7.dp),
                                    )
                                }
                            }
                        }
                    }
                }
                item {
                    QuizSettingsCard(
                        difficulty = state.difficulty,
                        count = state.count,
                        format = state.format,
                        expanded = state.settingsExpanded,
                        onToggleExpand = viewModel::toggleSettingsExpanded,
                        onSelectDifficulty = viewModel::selectDifficulty,
                        onSelectCount = viewModel::selectCount,
                        onSelectFormat = viewModel::selectFormat,
                    )
                }
                item(key = "ai-quiz-ad") {
                    com.ravikisan.platform.compose.ui.components.ads.BannerAd()
                }
                item { Spacer(Modifier.height(12.dp)) }
            }
            QuizStickyStartBar(
                questionCount = state.count,
                generating = state.generating,
                enabled = state.subjectSlug.isNotEmpty(),
                onStart = {
                    com.ravikisan.platform.compose.ui.components.ads.TieredAdGate.runWithAdGate(
                        context = context,
                    ) { viewModel.generate() }
                },
            )
        }
        return
    }

    // ── Active Quiz Runner & Frosted Results Modal phase ───────────────────
    androidx.activity.compose.BackHandler {
        when {
            state.paused -> viewModel.togglePause()
            state.showResults -> viewModel.regenerate()
            else -> showExitConfirm = true
        }
    }
    val total = state.questions.size
    val index = state.currentIndex
    val question = state.questions.getOrNull(index)
    val subjectTitle = QUIZ_SUBJECTS.find { it.first == state.subjectSlug }?.second ?: "Study"
    val quizHeaderTitle = if (state.isMistakeDrill) "Fix Mistakes" else "$subjectTitle Quiz"
    val remainingSec = (state.totalTimerSec - state.elapsedSec).coerceAtLeast(0)

    val statuses = remember(state.questions, state.selectedIndices, state.textAnswers, state.format) {
        state.questions.mapIndexed { i, q ->
            if (isChoiceFormat(state.format)) {
                val chosen = state.selectedIndices[i]
                when {
                    chosen == null -> QuizStepStatus.UNANSWERED
                    chosen == q.correctIndex -> QuizStepStatus.CORRECT
                    else -> QuizStepStatus.WRONG
                }
            } else {
                if (state.textAnswers[i].isNullOrBlank()) QuizStepStatus.UNANSWERED
                else QuizStepStatus.ANSWERED_NEUTRAL
            }
        }
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background),
    ) {
        Column(modifier = Modifier.fillMaxSize()) {
            QuizRunnerHeaderBar(
                title = quizHeaderTitle,
                remainingSec = remainingSec,
                totalSec = state.totalTimerSec,
                paused = state.paused,
                onCloseRequest = { if (state.showResults) viewModel.regenerate() else showExitConfirm = true },
                onTogglePause = { if (!state.showResults) viewModel.togglePause() },
            )
            QuizProgressStepper(
                currentIndex = index,
                total = total,
                statuses = statuses,
                bookmarkedIndices = state.bookmarkedIndices,
                onSelectQuestion = viewModel::goTo,
            )

            Box(modifier = Modifier.weight(1f)) {
                if (question == null) {
                    AiErrorState(message = "No questions in this set.")
                } else {
                    RnDirectionalContent(
                        targetState = index,
                        isForward = { prev, next -> next >= prev },
                        label = "aiQuizSlide",
                    ) { qIdx ->
                        val q = state.questions.getOrNull(qIdx) ?: return@RnDirectionalContent
                        LazyColumn(
                            modifier = Modifier.fillMaxSize(),
                            contentPadding = PaddingValues(16.dp),
                            verticalArrangement = Arrangement.spacedBy(12.dp),
                        ) {

                            item {
                                QuizQuestionCard(
                                    position = qIdx + 1,
                                    total = total,
                                    difficulty = q.difficulty.ifBlank { state.difficulty },
                                    prompt = q.prompt,
                                    isBookmarked = state.bookmarkedIndices.contains(qIdx),
                                    onToggleBookmark = {
                                        viewModel.toggleBookmark(qIdx)
                                        BookmarkStore.toggle(
                                            context = context,
                                            id = "aiquiz:${state.subjectSlug}:${q.prompt.hashCode()}",
                                            title = q.prompt.take(120),
                                            subtitle = "$subjectTitle · ${q.topic}",
                                            href = "/ai-quiz",
                                            kind = "quiz-question",
                                        )
                                    },
                                )
                            }
                            if (isChoiceFormat(state.format)) {
                                val chosen = state.selectedIndices[qIdx]
                                val revealed = state.showResults || chosen != null
                                items(q.options.size) { optIdx ->
                                    val isSelected = chosen == optIdx
                                    val optState = when {
                                        revealed && optIdx == q.correctIndex -> QuizOptionState.CORRECT
                                        revealed && isSelected && !isCorrectOption(q, optIdx) -> QuizOptionState.WRONG
                                        isSelected -> QuizOptionState.SELECTED
                                        else -> QuizOptionState.NEUTRAL
                                    }
                                    val analysis = if (revealed) when ('A' + optIdx) {
                                        'A' -> q.optionAnalysis?.A
                                        'B' -> q.optionAnalysis?.B
                                        'C' -> q.optionAnalysis?.C
                                        'D' -> q.optionAnalysis?.D
                                        else -> null
                                    } else null
                                    QuizOptionCard(
                                        text = q.options[optIdx],
                                        state = optState,
                                        enabled = !revealed,
                                        analysis = analysis,
                                        onClick = { viewModel.selectOption(qIdx, optIdx) },
                                    )
                                }
                                if (revealed) {
                                    item {
                                        QuizExplanationCard(
                                            title = if (chosen == q.correctIndex) "Correct Answer!" else "Explanation",
                                            explanation = q.explanation.ifBlank {
                                                "Review the highlighted option above."
                                            },
                                        )
                                    }
                                }
                            } else {
                                item {
                                    OutlinedTextField(
                                        value = state.textAnswers[qIdx] ?: "",
                                        onValueChange = { viewModel.updateTextAnswer(qIdx, it) },
                                        modifier = Modifier.fillMaxWidth(),
                                        enabled = !state.showResults,
                                        shape = RoundedCornerShape(16.dp),
                                        placeholder = {
                                            Text(
                                                when (state.format) {
                                                    "fill-blank" -> "Type the missing word…"
                                                    "short-answer" -> "Write 2–6 sentences…"
                                                    else -> "Write your full answer with working…"
                                                },
                                            )
                                        },
                                        minLines = if (state.format == "long-answer") 8 else 4,
                                    )
                                }
                            }

                            if (state.showResults && state.reviewMode && state.evaluation != null) {
                                item {
                                    val eval = state.evaluation!!
                                    Card(
                                        modifier = Modifier.fillMaxWidth(),
                                        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                                    ) {
                                        Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                            Text("AI Submission Report", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                                            MathText(text = eval.summary, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurface)
                                            eval.results.forEachIndexed { i, r ->
                                                Text(
                                                    "Q${i + 1} — ${r.score}/100 · ${r.verdict}",
                                                    style = MaterialTheme.typography.labelLarge,
                                                    fontWeight = FontWeight.Bold,
                                                )
                                                MathText(text = r.feedback, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }

            QuizBottomNavBar(
                answered = state.answered,
                total = total,
                canGoBack = index > 0,
                primaryLabel = when {
                    state.submitting -> "Evaluating…"
                    state.showResults -> "New Quiz"
                    index < total - 1 && statuses[index] == QuizStepStatus.UNANSWERED -> "Skip"
                    index < total - 1 -> "Next"
                    isChoiceFormat(state.format) -> "Finish"
                    else -> "Submit"
                },
                primaryEnabled = when {
                    state.showResults -> true
                    index < total - 1 -> true
                    else -> state.answered >= total && !state.submitting
                },
                onBack = { viewModel.goTo(index - 1) },
                onPrimary = {
                    when {
                        state.showResults -> viewModel.regenerate()
                        index < total - 1 -> viewModel.goTo(index + 1)
                        else -> viewModel.finish()
                    }
                },
            )
        }

        AnimatedVisibility(
            visible = state.paused && !state.showResults,
            enter = fadeIn(),
            exit = fadeOut(),
        ) {
            QuizPauseOverlay(
                onResume = viewModel::togglePause,
                onExit = { showExitConfirm = true },
            )
        }

        AnimatedVisibility(
            visible = state.showResults && !state.reviewMode,
            enter = fadeIn(),
            exit = fadeOut(),
        ) {
            val summary = remember(state.correct, total, state.elapsedSec, state.difficulty, state.evaluation) {
                val correctCount = if (isChoiceFormat(state.format)) {
                    state.correct
                } else {
                    state.evaluation?.results?.count { it.verdict == "correct" } ?: 0
                }
                computeQuizAnalytics(
                    correct = correctCount,
                    total = total,
                    elapsedSec = state.elapsedSec,
                    difficulty = state.difficulty,
                )
            }
            QuizResultsModal(
                quizTitle = quizHeaderTitle,
                summary = summary,
                onFixMistakes = if (isChoiceFormat(state.format) && summary.wrong > 0) {
                    viewModel::startMistakeDrill
                } else null,
                onReviewAnswers = viewModel::openReview,
                onNewQuiz = viewModel::regenerate,
            )
        }
    }
}
