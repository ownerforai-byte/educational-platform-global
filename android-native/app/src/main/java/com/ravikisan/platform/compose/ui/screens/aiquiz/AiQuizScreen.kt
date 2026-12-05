package com.ravikisan.platform.compose.ui.screens.aiquiz

import androidx.compose.foundation.background
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import com.ravikisan.platform.compose.core.contract.AiQuizQuestionDto
import com.ravikisan.platform.compose.core.safeCoroutineExceptionHandler
import com.ravikisan.platform.compose.core.contract.EvaluateAnswersRequestDto
import com.ravikisan.platform.compose.core.contract.EvaluateAnswersResponseDto
import com.ravikisan.platform.compose.core.contract.EvaluateItemDto
import com.ravikisan.platform.compose.core.contract.GenerateQuestionsRequestDto
import com.ravikisan.platform.compose.core.contract.QuizItemResponseDto
import com.ravikisan.platform.compose.core.contract.SaveQuizHistoryRequestDto
import com.ravikisan.platform.compose.core.contract.UserDto
import com.ravikisan.platform.compose.data.repository.AiChatRepository
import com.ravikisan.platform.compose.data.session.SessionStore
import com.ravikisan.platform.compose.ui.components.reader.MathText
import com.ravikisan.platform.compose.ui.screens.ai.AiClusterNav
import com.ravikisan.platform.compose.ui.screens.ai.AiDraftHandoff
import com.ravikisan.platform.compose.ui.screens.ai.AiErrorState
import com.ravikisan.platform.compose.ui.screens.ai.AiPlanStrip
import com.ravikisan.platform.compose.ui.screens.ai.AiToolShellHeader
import com.ravikisan.platform.compose.ui.screens.ai.SparkStripState
import com.ravikisan.platform.compose.ui.screens.ai.loadSparkStrip
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject
import kotlin.math.roundToInt

/**
 * /ai-quiz — the Veer Quiz Generator (QuizStudio port). Config → generate via
 * the live `POST /api/ai/generate-questions` (five formats, three
 * difficulties, 5/10/15/20 questions, syllabus class + subject + optional
 * topic) → answer one item at a time → choice formats score locally, writing
 * formats go to `POST /api/ai/evaluate-answers` → the completed set persists
 * to `/api/ai-quiz-history` with the issued attemptId so the server can
 * verify the grade. Copy and flow follow quiz-studio.tsx.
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

/** NEB subjects per class track — the syllabus slugs the website offers. */
val QUIZ_SUBJECTS = listOf(
    "physics" to "Physics",
    "chemistry" to "Chemistry",
    "biology" to "Biology",
    "mathematics" to "Mathematics",
    "english" to "English",
    "nepali" to "Nepali",
)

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
    val questions: List<AiQuizQuestionDto> = emptyList(),
    val attemptId: String? = null,
    val currentIndex: Int = 0,
    val selectedIndices: Map<Int, Int> = emptyMap(),
    val textAnswers: Map<Int, String> = emptyMap(),
    val submitting: Boolean = false,
    val showResults: Boolean = false,
    val evaluation: EvaluateAnswersResponseDto? = null,
    val error: String? = null,
    val notice: String? = null,
    val spark: SparkStripState = SparkStripState(),
    val user: UserDto? = null,
    val online: Boolean? = null,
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
class AiQuizViewModel @Inject constructor(
    private val repository: AiChatRepository,
    private val sessionStore: SessionStore,
) : ViewModel() {

    constructor(repository: AiChatRepository, sessionStore: SessionStore, scope: CoroutineScope) : this(repository, sessionStore) {
        this.scope = scope
    }

    internal var scope: CoroutineScope = CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate + safeCoroutineExceptionHandler)

    private val _state = MutableStateFlow(AiQuizState())
    val state: StateFlow<AiQuizState> = _state.asStateFlow()

    init {
        refresh()
    }

    fun refresh() {
        val user = sessionStore.getUser()
        _state.value = _state.value.copy(user = user)
        scope.launch {
            _state.value = _state.value.copy(
                online = repository.status().online,
                spark = loadSparkStrip(repository, user),
            )
        }
    }

    fun applySeed(subjectSlug: String, topic: String) {
        _state.value = _state.value.copy(
            phase = "config",
            subjectSlug = subjectSlug,
            topic = topic,
        )
    }

    fun selectClass(slug: String) {
        _state.value = _state.value.copy(classSlug = slug, subjectSlug = "")
    }

    fun selectSubject(slug: String) {
        _state.value = _state.value.copy(subjectSlug = slug)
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

    fun generate() {
        val current = _state.value
        if (current.subjectSlug.isEmpty() || current.generating) return
        _state.value = current.copy(generating = true, error = null)
        scope.launch {
            repository.generateQuestions(
                GenerateQuestionsRequestDto(
                    classSlug = current.classSlug,
                    subjectSlug = current.subjectSlug,
                    topic = current.topic.trim().ifEmpty { null },
                    difficulty = current.difficulty,
                    count = current.count,
                    format = current.format,
                ),
            ).fold(
                onSuccess = { res ->
                    _state.value = _state.value.copy(
                        generating = false,
                        phase = "quiz",
                        questions = res.questions,
                        attemptId = res.attemptId,
                        currentIndex = 0,
                        selectedIndices = emptyMap(),
                        textAnswers = emptyMap(),
                        showResults = false,
                        evaluation = null,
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

    /** Finish (choice) or submit for AI evaluation (writing) — website flow. */
    fun finish() {
        val current = _state.value
        if (current.answered < current.questions.size || current.submitting) return
        if (isChoiceFormat(current.format)) {
            val responses = current.questions.indices.map { i ->
                QuizItemResponseDto(selectedIndex = current.selectedIndices[i])
            }
            persistResult(current.correct, current.scorePct, responses, null)
            _state.value = _state.value.copy(showResults = true)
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
                    _state.value = _state.value.copy(submitting = false, evaluation = res, showResults = true)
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
            evaluation = null,
            questions = emptyList(),
            selectedIndices = emptyMap(),
            textAnswers = emptyMap(),
        )
    }
}

@Composable
fun AiQuizScreen(
    onNavigate: (String) -> Unit,
    viewModel: AiQuizViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsState()
    androidx.compose.runtime.LaunchedEffect(Unit) {
        viewModel.refresh()
        AiDraftHandoff.consumeQuizSeed()?.let { seed ->
            viewModel.applySeed(seed.subjectSlug, seed.topic)
        }
    }

    Column(
        Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        AiToolShellHeader(
            title = "Veer Quiz Generator",
            description = "Generate a practice set in any format, answer it, and get it graded with worked feedback.",
            online = state.online,
        )
        AiPlanStrip(
            state = state.spark,
            onSignIn = { AiClusterNav.routeForWebHref("/login")?.let(onNavigate) },
            onOpenProfile = { AiClusterNav.routeForWebHref("/profile")?.let(onNavigate) },
        )
        state.error?.let { AiErrorState(message = it) }
        state.notice?.let {
            Text(it, style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }

        if (state.phase == "config") {
            Text("Class", style = MaterialTheme.typography.labelLarge, fontWeight = FontWeight.Bold)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                listOf("class-11-notes" to "Class 11", "class-12-notes" to "Class 12").forEach { (slug, label) ->
                    FilterChip(selected = state.classSlug == slug, onClick = { viewModel.selectClass(slug) }, label = { Text(label) })
                }
            }
            Text("Subject", style = MaterialTheme.typography.labelLarge, fontWeight = FontWeight.Bold)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.horizontalScroll(rememberScrollState())) {
                QUIZ_SUBJECTS.forEach { (slug, name) ->
                    FilterChip(selected = state.subjectSlug == slug, onClick = { viewModel.selectSubject(slug) }, label = { Text(name) })
                }
            }
            if (state.subjectSlug.isNotEmpty()) {
                OutlinedTextField(
                    value = state.topic,
                    onValueChange = viewModel::updateTopic,
                    modifier = Modifier.fillMaxWidth(),
                    placeholder = { Text("e.g. Newton's second law, Photosynthesis, Organic nomenclature…") },
                    label = { Text("Topic (optional)") },
                    singleLine = true,
                )
                Text("Quiz format", style = MaterialTheme.typography.labelLarge, fontWeight = FontWeight.Bold)
                QUIZ_FORMATS.forEach { (id, label, description) ->
                    FilterChip(
                        selected = state.format == id,
                        onClick = { viewModel.selectFormat(id) },
                        label = { Text("$label — $description") },
                    )
                }
                Text("Difficulty", style = MaterialTheme.typography.labelLarge, fontWeight = FontWeight.Bold)
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    QUIZ_DIFFICULTIES.forEach { (id, label) ->
                        FilterChip(selected = state.difficulty == id, onClick = { viewModel.selectDifficulty(id) }, label = { Text(label) })
                    }
                }
                Text("Number of questions", style = MaterialTheme.typography.labelLarge, fontWeight = FontWeight.Bold)
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    QUIZ_COUNTS.forEach { n ->
                        FilterChip(selected = state.count == n, onClick = { viewModel.selectCount(n) }, label = { Text("$n") })
                    }
                }
                Button(
                    onClick = viewModel::generate,
                    enabled = !state.generating,
                    modifier = Modifier.fillMaxWidth(),
                ) { Text(if (state.generating) "Generating questions…" else "Generate ${state.count} Questions") }
            }
            OutlinedButton(onClick = { AiClusterNav.routeForWebHref("/ai-quiz/history")?.let(onNavigate) }) {
                Text("Quiz History")
            }
            return@Column
        }

        // ── Quiz phase ──
        val total = state.questions.size
        val index = state.currentIndex
        val question = state.questions.getOrNull(index)
        if (question == null) {
            AiErrorState(message = "No questions in this set.")
            return@Column
        }
        Text(
            "Question ${index + 1} of $total · ${question.topic}",
            style = MaterialTheme.typography.labelMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
        LinearProgressIndicator(
            progress = { if (total == 0) 0f else state.answered.toFloat() / total },
            modifier = Modifier.fillMaxWidth(),
        )
        Text(
            "${state.answered}/$total answered",
            style = MaterialTheme.typography.labelSmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
        MathText(
            text = question.prompt,
            style = MaterialTheme.typography.bodyLarge.copy(fontWeight = FontWeight.SemiBold),
            color = MaterialTheme.colorScheme.onSurface,
        )

        if (isChoiceFormat(state.format)) {
            val chosen = state.selectedIndices[index]
            question.options.forEachIndexed { optionIndex, option ->
                val selected = chosen == optionIndex
                val revealed = state.showResults || chosen != null
                Card(
                    onClick = { if (chosen == null && !state.showResults) viewModel.selectOption(index, optionIndex) },
                    enabled = !revealed,
                    modifier = Modifier.fillMaxWidth(),
                    colors = CardDefaults.cardColors(
                        containerColor = when {
                            revealed && optionIndex == question.correctIndex -> MaterialTheme.colorScheme.primaryContainer
                            revealed && selected && !isCorrectOption(question, optionIndex) -> MaterialTheme.colorScheme.errorContainer
                            selected -> MaterialTheme.colorScheme.secondaryContainer
                            else -> MaterialTheme.colorScheme.surface
                        },
                    ),
                ) {
                    Column(Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(5.dp)) {
                        Row(verticalAlignment = androidx.compose.ui.Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Text(
                                "${('A' + optionIndex)}",
                                style = MaterialTheme.typography.labelMedium,
                                fontWeight = FontWeight.Bold,
                                color = when {
                                    revealed && optionIndex == question.correctIndex -> MaterialTheme.colorScheme.onPrimary
                                    revealed && selected && !isCorrectOption(question, optionIndex) -> MaterialTheme.colorScheme.onError
                                    else -> MaterialTheme.colorScheme.onSurfaceVariant
                                },
                                modifier = Modifier
                                    .background(
                                        when {
                                            revealed && optionIndex == question.correctIndex -> MaterialTheme.colorScheme.primary
                                            revealed && selected && !isCorrectOption(question, optionIndex) -> MaterialTheme.colorScheme.error
                                            selected -> MaterialTheme.colorScheme.primaryContainer
                                            else -> MaterialTheme.colorScheme.surfaceVariant
                                        },
                                        MaterialTheme.shapes.small,
                                    )
                                    .padding(horizontal = 8.dp, vertical = 5.dp),
                            )
                            MathText(
                                text = option,
                                style = MaterialTheme.typography.bodyMedium,
                                color = MaterialTheme.colorScheme.onSurface,
                                modifier = Modifier.weight(1f),
                            )
                        }
                        if (revealed) {
                            val analysis = when ('A' + optionIndex) {
                                'A' -> question.optionAnalysis?.A
                                'B' -> question.optionAnalysis?.B
                                'C' -> question.optionAnalysis?.C
                                'D' -> question.optionAnalysis?.D
                                else -> null
                            }
                            MathText(
                                text = analysis ?: question.explanation,
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                        }
                    }
                }
            }
            if (chosen != null) {
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.45f)),
                ) {
                    Column(Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text(
                            if (chosen == question.correctIndex) "Correct — you chose the right option" else "Not quite — review the correct option",
                            style = MaterialTheme.typography.titleSmall,
                            fontWeight = FontWeight.SemiBold,
                        )
                        MathText(
                            text = question.explanation,
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                }
            }
        } else {
            OutlinedTextField(
                value = state.textAnswers[index] ?: "",
                onValueChange = { viewModel.updateTextAnswer(index, it) },
                modifier = Modifier.fillMaxWidth(),
                enabled = !state.showResults,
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

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.Center,
        ) {
            state.questions.indices.forEach { questionIndex ->
                TextButton(onClick = { viewModel.goTo(questionIndex) }) {
                    Text(
                        if (questionIndex == index) "●" else if (
                            state.selectedIndices.containsKey(questionIndex) ||
                            !state.textAnswers[questionIndex].isNullOrBlank()
                        ) "•" else "○",
                        color = if (questionIndex == index) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }
        }
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            if (index > 0) {
                OutlinedButton(onClick = { viewModel.goTo(index - 1) }) { Text("Back") }
            }
            if (index < total - 1) {
                Button(onClick = { viewModel.goTo(index + 1) }) { Text("Next") }
            } else if (!state.showResults) {
                Button(
                    onClick = viewModel::finish,
                    enabled = state.answered >= total && !state.submitting,
                ) {
                    Text(
                        when {
                            state.submitting -> "Evaluating…"
                            isChoiceFormat(state.format) -> "Finish Quiz"
                            else -> "Submit for AI Evaluation"
                        },
                    )
                }
            }
        }

        // ── Results ──
        if (state.showResults) {
            if (isChoiceFormat(state.format)) {
                Text(
                    "Score: ${state.correct}/${state.answered} (${state.scorePct}%)",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.Bold,
                )
            }
            state.evaluation?.let { evaluation ->
                Text("AI Submission Report", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                MathText(
                    text = evaluation.summary,
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurface,
                )
                evaluation.results.forEachIndexed { i, result ->
                    Card(Modifier.fillMaxWidth()) {
                        Column(Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            Text(
                                "Q${i + 1} — ${result.score}/100 · ${result.verdict}",
                                style = MaterialTheme.typography.labelLarge,
                                fontWeight = FontWeight.Bold,
                            )
                            MathText(
                                text = result.feedback,
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurface,
                            )
                            if (result.modelAnswer.isNotEmpty()) {
                                MathText(
                                    text = "Model answer: ${result.modelAnswer}",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = MaterialTheme.colorScheme.onSurface,
                                )
                            }
                            result.improvements.forEach {
                                MathText(
                                    text = "• $it",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                )
                            }
                        }
                    }
                }
            }
            Button(onClick = viewModel::regenerate, modifier = Modifier.fillMaxWidth()) {
                Text("Generate Another Set")
            }
            OutlinedButton(
                onClick = { AiClusterNav.routeForWebHref("/ai-quiz/history")?.let(onNavigate) },
                modifier = Modifier.fillMaxWidth(),
            ) { Text("Review answers in Quiz History") }
        }
    }
}