package com.ravikisan.platform.compose.ui.screens.practice

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.ravikisan.platform.compose.data.local.BookmarkStore
import com.ravikisan.platform.compose.ui.components.ads.CeeSetAdGate
import com.ravikisan.platform.compose.ui.components.agent.PageAgentContextBus
import com.ravikisan.platform.compose.ui.components.common.RnListCardSkeleton
import com.ravikisan.platform.compose.ui.components.quiz.QuizBottomNavBar
import com.ravikisan.platform.compose.ui.components.quiz.QuizExitConfirmSheet
import com.ravikisan.platform.compose.ui.components.quiz.QuizExplanationCard
import com.ravikisan.platform.compose.ui.components.quiz.QuizOptionCard
import com.ravikisan.platform.compose.ui.components.quiz.QuizOptionState
import com.ravikisan.platform.compose.ui.components.quiz.QuizPauseOverlay
import com.ravikisan.platform.compose.ui.components.quiz.QuizProgressStepper
import com.ravikisan.platform.compose.ui.components.quiz.QuizQuestionCard
import com.ravikisan.platform.compose.ui.components.quiz.QuizResultsModal
import com.ravikisan.platform.compose.ui.components.quiz.QuizRunnerHeaderBar
import com.ravikisan.platform.compose.ui.components.quiz.QuizStepStatus
import com.ravikisan.platform.compose.ui.components.quiz.QuizThemeTokens
import com.ravikisan.platform.compose.ui.components.quiz.computeQuizAnalytics
import com.ravikisan.platform.compose.ui.theme.RnDirectionalContent
import com.ravikisan.platform.compose.ui.theme.RnMotion
import kotlinx.coroutines.delay

/**
 * Upgraded Practice Quiz Runner using the shared Interactive Quiz UI Kit:
 * Deep-teal timer header, color-coded stepper pills, LaTeX MathText stems &
 * options, Bookmark toggle, Pause overlay, and Frosted-Glass Score Modal with
 * instant "Fix N mistakes" drill.
 */
@Composable
fun PracticeQuizScreen(
    setId: String,
    onExit: () -> Unit = {},
    viewModel: QuizRunnerViewModel = hiltViewModel(),
) {
    val context = LocalContext.current
    val index by viewModel.index.collectAsState()
    val selected by viewModel.selected.collectAsState()
    val checked by viewModel.checked.collectAsState()
    val correctCount by viewModel.correctCount.collectAsState()
    val finished by viewModel.finished.collectAsState()
    val loading by viewModel.loading.collectAsState()
    val error by viewModel.error.collectAsState()
    val questions by viewModel.questions.collectAsState()
    val answersMap by viewModel.answersMap.collectAsState()
    val paused by viewModel.paused.collectAsState()
    val elapsedSec by viewModel.elapsedSec.collectAsState()

    var showExitConfirm by remember { mutableStateOf(false) }
    androidx.compose.runtime.LaunchedEffect(Unit) {
        viewModel.attachContext(context)
    }
    var reviewMode by remember { mutableStateOf(false) }
    var bookmarkedIndices by remember { mutableStateOf<Set<Int>>(emptySet()) }
    val adSession = remember(setId) { CeeSetAdGate.CeeSetAdSession() }

    LaunchedEffect(setId) { viewModel.load() }

    LaunchedEffect(setId, questions.isNotEmpty(), loading) {
        if (!loading && questions.isNotEmpty()) {
            adSession.onOpen(context) {}
        }
    }

    LaunchedEffect(paused, finished, loading, questions.size) {
        while (!paused && !finished && !loading && questions.isNotEmpty()) {
            delay(1_000L)
            viewModel.tickSecond()
        }
    }

    LaunchedEffect(setId, index, questions.size, finished) {
        val activeQ = questions.getOrNull(index)
        val summary = when {
            finished -> "Completed ${viewModel.examTitle} ($correctCount/${questions.size})"
            activeQ != null -> "Q${index + 1}/${questions.size}: ${activeQ.stem.take(160)}"
            else -> viewModel.examTitle
        }
        PageAgentContextBus.updateFrame(
            routePattern = com.ravikisan.platform.compose.navigation.Routes.QUIZ,
            frameSummary = summary,
            topicOverride = activeQ?.stem?.take(90) ?: viewModel.examTitle,
            titleOverride = viewModel.examTitle.ifBlank { "Practice Quiz" },
        )
    }

    val totalTimerSec = remember(questions.size) { (questions.size * 90).coerceAtLeast(0) }
    val remainingSec = (totalTimerSec - elapsedSec).coerceAtLeast(0)
    LaunchedEffect(remainingSec, totalTimerSec, finished, loading) {
        if (!loading && !finished && totalTimerSec > 0 && remainingSec == 0) {
            while (!viewModel.finished.value && viewModel.questions.value.isNotEmpty()) {
                if (!viewModel.checked.value) {
                    val curSel = viewModel.selected.value ?: 0
                    viewModel.selectOption(curSel)
                    viewModel.check()
                }
                viewModel.next()
            }
        }
    }

    val statuses = remember(questions, answersMap) {
        questions.mapIndexed { i, q ->
            val picked = answersMap[i]
            when {
                picked == null -> QuizStepStatus.UNANSWERED
                picked == q.answerIndex -> QuizStepStatus.CORRECT
                else -> QuizStepStatus.WRONG
            }
        }
    }

    if (showExitConfirm) {
        QuizExitConfirmSheet(
            onContinue = { showExitConfirm = false },
            onSaveAndExit = {
                viewModel.saveProgress()
                showExitConfirm = false
                onExit()
            },
        )
    }

    when {
        error != null -> EmptyQuiz(message = error.orEmpty(), onExit = onExit, onRetry = viewModel::retry)
        loading || questions.isEmpty() -> Column(
            modifier = Modifier
                .fillMaxSize()
                .background(MaterialTheme.colorScheme.background),
        ) {
            QuizRunnerHeaderBar(
                title = viewModel.examTitle.ifBlank { "Practice Quiz" },
                remainingSec = 0,
                totalSec = 0,
                paused = false,
                onCloseRequest = onExit,
                onTogglePause = {},
            )
            Column(
                modifier = Modifier.padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                RnListCardSkeleton(count = 4)
            }
        }
        else -> Box(
            modifier = Modifier
                .fillMaxSize()
                .background(MaterialTheme.colorScheme.background),
        ) {
            Column(modifier = Modifier.fillMaxSize()) {
                QuizRunnerHeaderBar(
                    title = viewModel.examTitle.ifBlank { "Practice Quiz" },
                    remainingSec = remainingSec,
                    totalSec = totalTimerSec,
                    paused = paused,
                    onCloseRequest = { if (finished) onExit() else showExitConfirm = true },
                    onTogglePause = { if (!finished) viewModel.togglePause() },
                )
                QuizProgressStepper(
                    currentIndex = index,
                    total = questions.size,
                    statuses = statuses,
                    bookmarkedIndices = bookmarkedIndices,
                    onSelectQuestion = { targetIdx ->
                        adSession.onQuestionReached(context, targetIdx + 1, questions.size) {
                            viewModel.jumpTo(targetIdx)
                        }
                    },
                )

                Box(modifier = Modifier.weight(1f)) {
                    RnDirectionalContent(
                        targetState = index,
                        isForward = { prev, next -> next >= prev },
                        label = "quizQuestionSlide",
                    ) { qIndex ->
                        val q = questions.getOrNull(qIndex) ?: return@RnDirectionalContent
                        val isSaved = remember(q.id, bookmarkedIndices) {
                            bookmarkedIndices.contains(qIndex) || BookmarkStore.isSaved(context, "quiz:$setId:${q.id}")
                        }
                        LazyColumn(
                            modifier = Modifier.fillMaxSize(),
                            contentPadding = PaddingValues(16.dp),
                            verticalArrangement = Arrangement.spacedBy(12.dp),
                        ) {
                            item {
                                QuizQuestionCard(
                                    position = qIndex + 1,
                                    total = questions.size,
                                    difficulty = "Intermediate",
                                    prompt = q.stem,
                                    isBookmarked = isSaved,
                                    onToggleBookmark = {
                                        val saved = BookmarkStore.toggle(
                                            context = context,
                                            id = "quiz:$setId:${q.id}",
                                            title = q.stem.take(120),
                                            subtitle = viewModel.examTitle,
                                            href = "/practice",
                                            kind = "quiz-question",
                                        )
                                        bookmarkedIndices = if (saved) bookmarkedIndices + qIndex else bookmarkedIndices - qIndex
                                    },
                                )
                            }
                            items(q.options.size) { optIdx ->
                                val isCorrectOpt = checked && optIdx == q.answerIndex
                                val isWrongPick = checked && optIdx == selected && optIdx != q.answerIndex
                                val optState = when {
                                    isCorrectOpt -> QuizOptionState.CORRECT
                                    isWrongPick -> QuizOptionState.WRONG
                                    optIdx == selected -> QuizOptionState.SELECTED
                                    else -> QuizOptionState.NEUTRAL
                                }
                                QuizOptionCard(
                                    text = q.options[optIdx],
                                    state = optState,
                                    enabled = !checked && !finished,
                                    onClick = { viewModel.selectOption(optIdx) },
                                )
                            }
                            item {
                                androidx.compose.animation.AnimatedVisibility(
                                    visible = checked,
                                    enter = fadeIn(tween(RnMotion.BASE_MS)) + expandVertically(),
                                    exit = fadeOut(tween(RnMotion.FAST_MS)) + shrinkVertically(),
                                ) {
                                    QuizExplanationCard(
                                        title = if (viewModel.lastAnswerCorrect) "Correct Answer!" else "Explanation",
                                        explanation = q.explanation?.takeIf { it.isNotBlank() }
                                            ?: "Answer: ${'A' + q.answerIndex}. ${q.options.getOrNull(q.answerIndex).orEmpty()}",
                                        onChangeAnswer = if (!finished) viewModel::changeAnswer else null,
                                    )
                                }
                            }
                            item(key = "practice-quiz-ad") {
                                com.ravikisan.platform.compose.ui.components.ads.BannerAd()
                            }
                        }
                    }
                }

                val isLast = index + 1 >= questions.size
                val primaryLabel = when {
                    finished -> "Done"
                    !checked -> "Check"
                    isLast -> "Finish"
                    else -> "Next"
                }
                QuizBottomNavBar(
                    answered = answersMap.size,
                    total = questions.size,
                    canGoBack = index > 0,
                    primaryLabel = primaryLabel,
                    primaryEnabled = finished || (!checked && selected != null) || checked,
                    onBack = viewModel::goBack,
                    onPrimary = {
                        when {
                            finished -> onExit()
                            !checked -> {
                                adSession.onExplanationClicked(context, index + 1) {
                                    viewModel.check()
                                }
                            }
                            isLast -> {
                                adSession.onComplete(context) {
                                    reviewMode = false
                                    viewModel.next()
                                }
                            }
                            else -> {
                                adSession.onQuestionReached(context, index + 2, questions.size) {
                                    reviewMode = false
                                    viewModel.next()
                                }
                            }
                        }
                    },
                )
            }

            if (paused && !finished) {
                QuizPauseOverlay(
                    onResume = viewModel::togglePause,
                    onExit = { showExitConfirm = true },
                )
            }

            if (finished && !reviewMode) {
                val summary = remember(correctCount, questions.size, elapsedSec) {
                    computeQuizAnalytics(
                        correct = correctCount,
                        total = questions.size,
                        elapsedSec = elapsedSec,
                        difficulty = "intermediate",
                    )
                }
                QuizResultsModal(
                    quizTitle = viewModel.examTitle.ifBlank { "Practice Quiz" },
                    summary = summary,
                    onFixMistakes = if (summary.wrong > 0) {
                        {
                            adSession.reset()
                            reviewMode = false
                            viewModel.startMistakeDrill()
                        }
                    } else null,
                    onReviewAnswers = { reviewMode = true },
                    onNewQuiz = {
                        adSession.reset()
                        reviewMode = false
                        viewModel.retry()
                    },
                )
            }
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
        Spacer(Modifier.height(6.dp))
        OutlinedButton(onClick = onExit) { Text("Back to practice") }
    }
}
