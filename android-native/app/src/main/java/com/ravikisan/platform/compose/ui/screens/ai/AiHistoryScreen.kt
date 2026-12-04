package com.ravikisan.platform.compose.ui.screens.ai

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
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import com.ravikisan.platform.compose.core.contract.ChatSessionSummaryDto
import com.ravikisan.platform.compose.core.contract.HistorySearchResponseDto
import com.ravikisan.platform.compose.core.safeCoroutineExceptionHandler
import com.ravikisan.platform.compose.core.contract.UserDto
import com.ravikisan.platform.compose.data.repository.AiChatRepository
import com.ravikisan.platform.compose.data.session.SessionStore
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
 * /ai/history — the Veer History Console. Port of
 * `frontend/features/ai/components/history-console.tsx`: it SEARCHES the
 * student's own saved conversations (live `POST /api/ai/history-search`) and
 * presents what it finds — it never teaches. Signed-in only and free; guests
 * are blocked in the UI and again by requireAuth on the endpoint. The search
 * endpoint itself is owner-gated server-side; a non-owner gets the server's
 * honest denial, never a fabricated summary.
 */

val HISTORY_EXAMPLES = listOf(
    "What did we discuss about capacitors?",
    "Where did we leave the lens derivation?",
    "Summarise everything I asked about chemistry",
    "Which questions did I ask but never finish?",
)

data class AiHistoryState(
    val user: UserDto? = null,
    val question: String = "",
    val asking: Boolean = false,
    val answer: HistorySearchResponseDto? = null,
    val error: String? = null,
    val sessions: List<ChatSessionSummaryDto> = emptyList(),
    val migrated: Boolean = true,
    val spark: SparkStripState = SparkStripState(),
)

@HiltViewModel
class AiHistoryViewModel @Inject constructor(
    private val repository: AiChatRepository,
    private val sessionStore: SessionStore,
) : ViewModel() {

    constructor(repository: AiChatRepository, sessionStore: SessionStore, scope: CoroutineScope) : this(repository, sessionStore) {
        this.scope = scope
    }

    internal var scope: CoroutineScope = CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate + safeCoroutineExceptionHandler)

    private val _state = MutableStateFlow(AiHistoryState())
    val state: StateFlow<AiHistoryState> = _state.asStateFlow()

    init {
        refresh()
    }

    fun refresh() {
        val user = sessionStore.getUser()
        _state.value = _state.value.copy(user = user)
        scope.launch {
            _state.value = _state.value.copy(spark = loadSparkStrip(repository, user))
            if (user != null) loadSessions()
        }
    }

    private suspend fun loadSessions() {
        repository.chatSessions().onSuccess { result ->
            _state.value = _state.value.copy(sessions = result.sessions, migrated = result.migrated)
        }
    }

    fun updateQuestion(value: String) {
        _state.value = _state.value.copy(question = value)
    }

    fun ask(raw: String? = null) {
        val text = (raw ?: _state.value.question).trim()
        if (text.length < 2 || _state.value.asking) return
        _state.value = _state.value.copy(question = text, asking = true, error = null)
        scope.launch {
            repository.historySearch(text).fold(
                onSuccess = { answer ->
                    _state.value = _state.value.copy(asking = false, answer = answer)
                    loadSessions()
                },
                onFailure = { err ->
                    _state.value = _state.value.copy(
                        asking = false,
                        error = err.message?.takeIf { it.isNotBlank() }
                            ?: "The history search could not be completed.",
                    )
                },
            )
        }
    }
}

@Composable
fun AiHistoryScreen(
    onNavigate: (String) -> Unit,
    viewModel: AiHistoryViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsState()

    Column(
        Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        AiToolShellHeader(
            title = "Veer History Console",
            description = "Search your saved conversations and have them presented as asked — signed in, and free.",
        )
        AiPlanStrip(
            state = state.spark,
            onSignIn = { AiClusterNav.routeForWebHref("/login")?.let(onNavigate) },
            onOpenProfile = { AiClusterNav.routeForWebHref("/profile")?.let(onNavigate) },
        )

        if (state.user == null) {
            // Guests are blocked (owner decision) — verbatim copy.
            Card(
                Modifier.fillMaxWidth(),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant),
            ) {
                Column(
                    Modifier.padding(24.dp),
                    horizontalAlignment = androidx.compose.ui.Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    Text(
                        "Sign in to search your history",
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.Bold,
                    )
                    Text(
                        "Saved conversations belong to an account, so this console needs one. It costs nothing to run here — no coin is spent on a history search.",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Button(onClick = { AiClusterNav.routeForWebHref("/login")?.let(onNavigate) }) { Text("Sign in") }
                        OutlinedButton(onClick = { AiClusterNav.routeForWebHref("/chat")?.let(onNavigate) }) {
                            Text("Use Veer as a guest")
                        }
                    }
                }
            }
            return@Column
        }

        Text(
            "Ask about your own history",
            style = MaterialTheme.typography.titleSmall,
            fontWeight = FontWeight.Bold,
        )
        Text(
            "It searches your saved conversations and shows what you actually discussed — never a lesson invented to fill a gap. If your history does not mention it, it says so.",
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
        OutlinedTextField(
            value = state.question,
            onValueChange = viewModel::updateQuestion,
            modifier = Modifier.fillMaxWidth(),
            placeholder = { Text("What did we discuss about…") },
            singleLine = true,
        )
        Button(
            onClick = { viewModel.ask() },
            enabled = !state.asking && state.question.trim().length >= 2,
        ) { Text(if (state.asking) "Searching…" else "Search history") }
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            HISTORY_EXAMPLES.take(2).forEach { example ->
                OutlinedButton(onClick = { viewModel.ask(example) }, enabled = !state.asking) {
                    Text(example, style = MaterialTheme.typography.labelSmall)
                }
            }
        }

        state.error?.let { AiErrorState(message = it) }

        state.answer?.let { answer ->
            Text(
                "What I found in your history",
                style = MaterialTheme.typography.titleSmall,
                fontWeight = FontWeight.Bold,
            )
            Text(
                "searched ${answer.searched.messages} message${if (answer.searched.messages == 1) "" else "s"} across ${answer.searched.sessions} conversation${if (answer.searched.sessions == 1) "" else "s"}" +
                    (answer.searched.attached?.let { " · presented $it" } ?: ""),
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            AiBriefingCard(label = "History briefing", content = answer.response)
            Text(
                "Open a thread in the tutor console to keep going where it stopped.",
                style = MaterialTheme.typography.labelMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            OutlinedButton(onClick = { AiClusterNav.routeForWebHref("/ai/tutor")?.let(onNavigate) }) {
                Text("Open the tutor console")
            }
        }

        Text(
            "Saved conversations",
            style = MaterialTheme.typography.titleSmall,
            fontWeight = FontWeight.Bold,
        )
        when {
            !state.migrated -> Text(
                "History storage is not enabled on this deployment, so nothing is being saved yet. Your live conversation still works — it just is not searchable here.",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            state.sessions.isEmpty() -> Text(
                "No saved conversations yet. Ask Veer something in the tutor console and it appears here, ready to search.",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            else -> state.sessions.forEach { s ->
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Column(Modifier.weight(1f)) {
                        Text(s.session, style = MaterialTheme.typography.labelLarge, fontWeight = FontWeight.Bold)
                        Text(
                            s.preview.ifBlank { "(no preview)" },
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            maxLines = 1,
                        )
                    }
                    Text("${s.messages} msg", style = MaterialTheme.typography.labelSmall)
                }
            }
        }
    }
}