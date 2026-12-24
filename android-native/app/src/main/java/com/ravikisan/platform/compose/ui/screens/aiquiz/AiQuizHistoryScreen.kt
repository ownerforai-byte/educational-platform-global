package com.ravikisan.platform.compose.ui.screens.aiquiz

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Button
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import com.ravikisan.platform.compose.core.contract.QuizHistoryDetailDto
import com.ravikisan.platform.compose.core.contract.QuizHistoryRowDto
import com.ravikisan.platform.compose.core.safeCoroutineExceptionHandler
import com.ravikisan.platform.compose.data.repository.AiChatRepository
import com.ravikisan.platform.compose.data.session.SessionStore
import com.ravikisan.platform.compose.ui.screens.ai.AiEmptyState
import com.ravikisan.platform.compose.ui.screens.ai.AiErrorState
import com.ravikisan.platform.compose.ui.screens.ai.AiLoadingState
import com.ravikisan.platform.compose.ui.screens.ai.AiToolShellHeader
import com.ravikisan.platform.compose.ui.screens.mynotes.AccessLevel
import com.ravikisan.platform.compose.ui.screens.mynotes.SectionLockedCard
import com.ravikisan.platform.compose.ui.screens.mynotes.accessLevelFor
import com.ravikisan.platform.compose.ui.screens.mynotes.hasLevel
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

/**
 * /ai-quiz/history — the student's completed Veer quizzes, newest first
 * (live `GET /api/ai-quiz-history`, offline-tolerant through the shared
 * repository cache). Tapping a row opens the full saved payload
 * (`GET /api/ai-quiz-history/:id`) with every question and explanation.
 */

data class AiQuizHistoryState(
    val loading: Boolean = true,
    val rows: List<QuizHistoryRowDto> = emptyList(),
    val migrated: Boolean = true,
    val error: String? = null,
    val accessLevel: AccessLevel = AccessLevel.GUEST,
    val openDetail: QuizHistoryDetailDto? = null,
    val clearing: Boolean = false,
)

@HiltViewModel
class AiQuizHistoryViewModel @Inject constructor(
    private val repository: AiChatRepository,
    private val sessionStore: SessionStore,
) : ViewModel() {

    constructor(
        repository: AiChatRepository,
        scope: CoroutineScope,
        sessionStore: SessionStore,
    ) : this(repository, sessionStore) {
        this.scope = scope
    }

    internal var scope: CoroutineScope = CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate + safeCoroutineExceptionHandler)

    private val _state = MutableStateFlow(
        AiQuizHistoryState(accessLevel = accessLevelFor(sessionStore.getUser())),
    )
    val state: StateFlow<AiQuizHistoryState> = _state.asStateFlow()

    init {
        refresh()
    }

    fun refresh() {
        _state.value = _state.value.copy(
            loading = true,
            error = null,
            accessLevel = accessLevelFor(sessionStore.getUser()),
        )
        scope.launch {
            repository.quizHistory().fold(
                onSuccess = { result ->
                    _state.value = _state.value.copy(
                        loading = false,
                        rows = result.rows,
                        migrated = result.migrated,
                    )
                },
                onFailure = { err ->
                    _state.value = _state.value.copy(
                        loading = false,
                        error = err.message?.takeIf { it.isNotBlank() } ?: "Failed to load quiz history",
                    )
                },
            )
        }
    }

    fun open(id: String) {
        scope.launch {
            repository.quizHistoryDetail(id).onSuccess { detail ->
                _state.value = _state.value.copy(openDetail = detail)
            }
        }
    }

    fun closeDetail() {
        _state.value = _state.value.copy(openDetail = null)
    }

    /** `DELETE /api/ai-quiz-history` — the website's Clear-all action. */
    fun clearAll() {
        if (_state.value.clearing) return
        _state.value = _state.value.copy(clearing = true)
        scope.launch {
            repository.clearQuizHistory().fold(
                onSuccess = {
                    _state.value = _state.value.copy(clearing = false, rows = emptyList(), openDetail = null)
                },
                onFailure = { err ->
                    _state.value = _state.value.copy(
                        clearing = false,
                        error = err.message?.takeIf { it.isNotBlank() } ?: "Could not clear quiz history",
                    )
                },
            )
        }
    }
}

@Composable
fun AiQuizHistoryScreen(
    onSignIn: () -> Unit = {},
    onGoHome: () -> Unit = {},
    viewModel: AiQuizHistoryViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsState()

    if (state.accessLevel == AccessLevel.GUEST) {
        Column(
            Modifier.fillMaxSize().padding(24.dp),
            verticalArrangement = Arrangement.Center,
        ) {
            AiEmptyState(description = "Sign in to review your saved quiz attempts.")
            Button(onClick = onSignIn) { Text("Sign in") }
        }
        return
    }
    if (!hasLevel(state.accessLevel, AccessLevel.PLUS)) {
        SectionLockedCard(
            title = "Quiz History",
            description = "Review your quiz attempts, answers and AI feedback.",
            onGoHome = onGoHome,
            current = state.accessLevel,
            required = AccessLevel.PLUS,
            onSignIn = onSignIn,
        )
        return
    }

    Column(
        Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        AiToolShellHeader(
            title = "Quiz History",
            description = "Review your quiz attempts, answers and AI feedback.",
        )
        if (state.rows.isNotEmpty()) {
            androidx.compose.material3.TextButton(
                onClick = viewModel::clearAll,
                enabled = !state.clearing,
            ) { Text(if (state.clearing) "Clearing…" else "Clear all") }
        }
        val errMsg = state.error
        when {
            state.loading -> AiLoadingState(label = "Loading your quizzes…")
            errMsg != null -> AiErrorState(message = errMsg, onRetry = viewModel::refresh)
            !state.migrated -> AiEmptyState(
                description = "Quiz history storage is not available in this deployment yet.",
            )
            state.rows.isEmpty() -> AiEmptyState(
                description = "No completed quizzes yet. Generate a set in the Verner Quiz Generator and finish it — it lands here.",
            )
            else -> state.rows.forEach { row ->
                Card(
                    onClick = { viewModel.open(row.id) },
                    modifier = Modifier.fillMaxWidth(),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                ) {
                    Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                            Text(row.title, style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.Bold)
                            Text(
                                row.scorePct?.let { "$it%" } ?: "—",
                                style = MaterialTheme.typography.labelLarge,
                                fontWeight = FontWeight.Bold,
                                color = MaterialTheme.colorScheme.primary,
                            )
                        }
                        Text(
                            listOfNotNull(
                                row.subjectSlug,
                                row.topic,
                                row.difficulty,
                                row.format,
                            ).joinToString(" · "),
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                        Text(
                            "${row.correct} of ${row.answered} correct",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                }
            }
        }

        state.openDetail?.let { detail ->
            Text(detail.title, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
            detail.questions.forEachIndexed { i, q ->
                Card(Modifier.fillMaxWidth()) {
                    Column(Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text("Q${i + 1}. ${q.prompt}", style = MaterialTheme.typography.bodySmall, fontWeight = FontWeight.SemiBold)
                        q.options.forEachIndexed { oi, option ->
                            Text(
                                "${('A' + oi)}) $option" + if (oi == q.correctIndex) " ✓" else "",
                                style = MaterialTheme.typography.labelSmall,
                            )
                        }
                        if (q.explanation.isNotEmpty()) {
                            Text(q.explanation, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                    }
                }
            }
            androidx.compose.material3.OutlinedButton(onClick = viewModel::closeDetail) { Text("Close") }
        }
    }
}