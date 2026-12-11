package com.ravikisan.platform.compose.ui.screens.practice

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.viewmodel.compose.viewModel
import com.ravikisan.platform.compose.ui.theme.RnDirectionalContent
import com.ravikisan.platform.compose.ui.theme.RnMotion

/**
 * Scored quiz runner (Agent 4 task 5). Hosted at the shell's `quiz/{quizId}`
 * route where quizId is a practice set id — Agent 1 wires it via the
 * Integration queue. Flow: select an option → Check → feedback + explanation
 * → Next → score summary.
 */
@Composable
fun PracticeQuizScreen(
    setId: String,
    onExit: () -> Unit = {},
    viewModel: QuizRunnerViewModel = hiltViewModel(),
) {
    val index by viewModel.index.collectAsState()
    val selected by viewModel.selected.collectAsState()
    val checked by viewModel.checked.collectAsState()
    val correctCount by viewModel.correctCount.collectAsState()
    val finished by viewModel.finished.collectAsState()
    val loading by viewModel.loading.collectAsState()
    val error by viewModel.error.collectAsState()
    val questions by viewModel.questions.collectAsState()

    androidx.compose.runtime.LaunchedEffect(setId) { viewModel.load() }
    androidx.compose.runtime.LaunchedEffect(setId, index, questions.size, finished) {
        val activeQ = questions.getOrNull(index)
        val summary = when {
            finished -> "Completed ${viewModel.examTitle} ($correctCount/${questions.size})"
            activeQ != null -> "Q${index + 1}/${questions.size}: ${activeQ.stem.take(160)}"
            else -> viewModel.examTitle
        }
        com.ravikisan.platform.compose.ui.components.agent.PageAgentContextBus.updateFrame(
            routePattern = com.ravikisan.platform.compose.navigation.Routes.QUIZ,
            frameSummary = summary,
            topicOverride = activeQ?.stem?.take(90) ?: viewModel.examTitle,
            titleOverride = viewModel.examTitle.ifBlank { "Practice Quiz" },
        )
    }

    when {
        error != null -> EmptyQuiz(message = error.orEmpty(), onExit = onExit, onRetry = viewModel::retry)
        loading || questions.isEmpty() -> EmptyQuiz(message = "Loading exam…", onExit = onExit)
        finished -> ScoreSummary(
            set = PracticeSet(id = setId, title = viewModel.examTitle, durationMin = 0, questionCount = questions.size),
            correct = correctCount,
            total = questions.size,
            onRetry = viewModel::retry,
            onExit = onExit,
        )
        else -> RnDirectionalContent(
            targetState = index,
            isForward = { prev, next -> next >= prev },
            label = "quizQuestionSlide",
        ) { qIndex ->
            val currentQuestion = questions.getOrNull(qIndex) ?: viewModel.current ?: return@RnDirectionalContent
            QuestionCard(
                question = currentQuestion,
                position = qIndex + 1,
                total = questions.size,
                selected = selected,
                checked = checked,
                lastAnswerCorrect = viewModel.lastAnswerCorrect,
                onSelect = viewModel::selectOption,
                onCheck = viewModel::check,
                onNext = viewModel::next,
                onExit = onExit,
            )
        }
    }
}

@Composable
private fun EmptyQuiz(message: String, onExit: () -> Unit, onRetry: (() -> Unit)? = null) {
    Column(
        modifier = Modifier.fillMaxSize().padding(32.dp),
        verticalArrangement = Arrangement.Center,
    ) {
        Text(message, style = MaterialTheme.typography.titleMedium)
        Spacer(Modifier.height(8.dp))
        if (onRetry != null) OutlinedButton(onClick = onRetry) { Text("Retry") }
        OutlinedButton(onClick = onExit) { Text("Back to practice") }
    }
}

@Composable
private fun QuestionCard(
    question: PracticeQuestion,
    position: Int,
    total: Int,
    selected: Int?,
    checked: Boolean,
    lastAnswerCorrect: Boolean,
    onSelect: (Int) -> Unit,
    onCheck: () -> Unit,
    onNext: () -> Unit,
    onExit: () -> Unit,
) {
    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedButton(onClick = onExit) { Text("End session") }
                Text(
                    "Question $position of $total",
                    style = MaterialTheme.typography.labelMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
                Spacer(Modifier.height(6.dp))
                LinearProgressIndicator(
                    progress = { position.toFloat() / total },
                    modifier = Modifier.fillMaxWidth(),
                )
            }
        }
        item {
            Text(question.stem, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
        }
        items(question.options.size) { optionIndex ->
            val isCorrectOption = checked && optionIndex == question.answerIndex
            val isWrongPick = checked && optionIndex == selected && optionIndex != question.answerIndex
            val container = when {
                isCorrectOption -> MaterialTheme.colorScheme.primary.copy(alpha = 0.15f)
                isWrongPick -> MaterialTheme.colorScheme.error.copy(alpha = 0.15f)
                optionIndex == selected -> MaterialTheme.colorScheme.surfaceVariant
                else -> MaterialTheme.colorScheme.surface
            }
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(vertical = 2.dp),
                colors = CardDefaults.cardColors(containerColor = container),
                onClick = { onSelect(optionIndex) },
                enabled = !checked,
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 12.dp),
                    verticalAlignment = Alignment.Top,
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Text(
                        "${'A' + optionIndex}",
                        style = MaterialTheme.typography.labelMedium,
                        fontWeight = FontWeight.Bold,
                        color = if (isWrongPick) MaterialTheme.colorScheme.onError else MaterialTheme.colorScheme.primary,
                        modifier = Modifier
                            .background(
                                when {
                                    isCorrectOption -> MaterialTheme.colorScheme.primary
                                    isWrongPick -> MaterialTheme.colorScheme.error
                                    optionIndex == selected -> MaterialTheme.colorScheme.primaryContainer
                                    else -> MaterialTheme.colorScheme.surfaceVariant
                                },
                                MaterialTheme.shapes.small,
                            )
                            .padding(horizontal = 8.dp, vertical = 5.dp),
                    )
                    Text(question.options[optionIndex], style = MaterialTheme.typography.bodyMedium)
                }
            }
        }
        item {
            AnimatedVisibility(
                visible = checked,
                enter = fadeIn(tween(RnMotion.BASE_MS, easing = RnMotion.EnterEasing)) +
                    expandVertically(tween(RnMotion.BASE_MS, easing = RnMotion.EnterEasing)),
                exit = fadeOut(tween(RnMotion.FAST_MS, easing = RnMotion.ExitEasing)) +
                    shrinkVertically(tween(RnMotion.FAST_MS, easing = RnMotion.ExitEasing)),
            ) {
                Card(
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.5f)),
                ) {
                    Column(Modifier.fillMaxWidth().padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text("Every option, explained", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold)
                        Text(
                            if (lastAnswerCorrect) "You chose the correct option" else "Review the correct answer below",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                        Text(
                            "Answer: ${'A' + question.answerIndex}. ${question.options.getOrNull(question.answerIndex).orEmpty()}",
                            style = MaterialTheme.typography.bodyMedium,
                            fontWeight = FontWeight.SemiBold,
                        )
                        question.explanation?.let {
                            Text(it, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                    }
                }
            }
        }
        item {
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.End) {
                if (!checked) {
                    OutlinedButton(onClick = onCheck, enabled = selected != null) { Text("Check answer") }
                }
                Button(onClick = onNext, enabled = checked) {
                    Text(if (position == total) "Finish session" else "Next")
                }
            }
        }
    }
}

@Composable
private fun ScoreSummary(
    set: PracticeSet,
    correct: Int,
    total: Int,
    onRetry: () -> Unit,
    onExit: () -> Unit,
) {
    Column(
        modifier = Modifier.fillMaxSize().padding(32.dp),
        verticalArrangement = Arrangement.Center,
    ) {
        Text("Session complete", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
        Spacer(Modifier.height(8.dp))
        Text(set.title, style = MaterialTheme.typography.titleMedium)
        Text(
            "${if (total == 0) 0 else (correct * 100 / total)}% accuracy",
            style = MaterialTheme.typography.headlineMedium,
            fontWeight = FontWeight.Bold,
            color = MaterialTheme.colorScheme.primary,
        )
        Text("$correct/$total correct", style = MaterialTheme.typography.bodyMedium)
        Text(
            "${set.questionCount} questions · scored just now",
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
        Spacer(Modifier.height(16.dp))
        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Button(onClick = onRetry, modifier = Modifier.fillMaxWidth()) { Text("Retry this set") }
            OutlinedButton(onClick = onExit, modifier = Modifier.fillMaxWidth()) { Text("Pick another mode") }
        }
    }
}
