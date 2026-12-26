package com.ravikisan.platform.compose.ui.screens.ai

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ChevronRight
import androidx.compose.material.icons.filled.DeleteOutline
import androidx.compose.ui.Alignment
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.material3.Card
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.ViewModel
import androidx.lifecycle.compose.LocalLifecycleOwner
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
    val deletingSession: String? = null,
    val clearingAll: Boolean = false,
    val spark: SparkStripState = SparkStripState(),
)

@HiltViewModel
class AiHistoryViewModel private constructor(
    private val repository: AiChatRepository,
    private val sessionStore: SessionStore,
    overrideScope: CoroutineScope?,
    @Suppress("UNUSED_PARAMETER") marker: Int,
) : ViewModel() {

    @Inject
    constructor(repository: AiChatRepository, sessionStore: SessionStore) :
        this(repository, sessionStore, null, 0)

    constructor(repository: AiChatRepository, sessionStore: SessionStore, scope: CoroutineScope) :
        this(repository, sessionStore, scope, 0)

    internal var scope: CoroutineScope =
        overrideScope ?: CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate + safeCoroutineExceptionHandler)

    private val _state = MutableStateFlow(AiHistoryState())
    val state: StateFlow<AiHistoryState> = _state.asStateFlow()

    private var lastUserId: String? = null
    private var hasRefreshedUser: Boolean = false

    init {
        refresh()
    }

    fun refresh() {
        val user = sessionStore.getUser()
        val newUserId = user?.id
        if (hasRefreshedUser && newUserId != lastUserId) {
            _state.value = AiHistoryState(user = user)
        } else {
            _state.value = _state.value.copy(user = user)
        }
        hasRefreshedUser = true
        lastUserId = newUserId
        scope.launch {
            _state.value = _state.value.copy(spark = loadSparkStrip(repository, user))
            if (user != null) loadSessions() else _state.value = _state.value.copy(sessions = emptyList())
        }
    }

    /** Deletes one saved conversation for the signed-in user. */
    fun deleteSession(session: String) {
        if (_state.value.deletingSession != null || _state.value.clearingAll) return
        val previous = _state.value.sessions
        _state.value = _state.value.copy(
            deletingSession = session,
            sessions = previous.filterNot { it.session == session },
            error = null,
        )
        scope.launch {
            repository.clearChatHistory(session).fold(
                onSuccess = {
                    _state.value = _state.value.copy(deletingSession = null)
                    loadSessions()
                },
                onFailure = { err ->
                    _state.value = _state.value.copy(
                        deletingSession = null,
                        sessions = previous,
                        error = err.message?.takeIf { it.isNotBlank() }
                            ?: "Could not delete conversation.",
                    )
                },
            )
        }
    }

    /** Clears all saved conversations for the signed-in user. */
    fun clearAllHistory() {
        if (_state.value.clearingAll || _state.value.sessions.isEmpty()) return
        val previous = _state.value.sessions
        _state.value = _state.value.copy(clearingAll = true, error = null)
        scope.launch {
            repository.clearChatHistory(null).fold(
                onSuccess = {
                    _state.value = _state.value.copy(
                        clearingAll = false,
                        sessions = emptyList(),
                        answer = null,
                    )
                },
                onFailure = { err ->
                    _state.value = _state.value.copy(
                        clearingAll = false,
                        sessions = previous,
                        error = err.message?.takeIf { it.isNotBlank() }
                            ?: "Could not clear chat history.",
                    )
                },
            )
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
    val context = androidx.compose.ui.platform.LocalContext.current
    var pendingDeleteSession by remember { mutableStateOf<String?>(null) }
    var confirmClearAll by remember { mutableStateOf(false) }

    val lifecycleOwner = LocalLifecycleOwner.current
    DisposableEffect(lifecycleOwner) {
        val observer = LifecycleEventObserver { _, event ->
            if (event == Lifecycle.Event.ON_RESUME) viewModel.refresh()
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        onDispose { lifecycleOwner.lifecycle.removeObserver(observer) }
    }

    Column(
        Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        AiToolShellHeader(
            title = "Verner History Console",
            description = "Search your saved conversations and have them presented as asked — signed in, and free.",
        )
        AiPlanStrip(
            state = state.spark,
            onSignIn = { AiClusterNav.routeForWebHref("/login")?.let(onNavigate) },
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
                            Text("Use Verner as a guest")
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
            onClick = {
                com.ravikisan.platform.compose.ui.components.ads.TieredAdGate.runWithAdGate(
                    context = context,
                ) { viewModel.ask() }
            },
            enabled = !state.asking && state.question.trim().length >= 2,
        ) { Text(if (state.asking) "Searching…" else "Search history") }
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            HISTORY_EXAMPLES.take(2).forEach { example ->
                OutlinedButton(
                    onClick = {
                        com.ravikisan.platform.compose.ui.components.ads.TieredAdGate.runWithAdGate(
                            context = context,
                        ) { viewModel.ask(example) }
                    },
                    enabled = !state.asking,
                ) {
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

        Row(
            Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Text(
                "Saved conversations",
                style = MaterialTheme.typography.titleSmall,
                fontWeight = FontWeight.Bold,
            )
            if (state.sessions.isNotEmpty()) {
                TextButton(
                    onClick = { confirmClearAll = true },
                    enabled = !state.clearingAll,
                ) {
                    Text(
                        if (state.clearingAll) "Clearing…" else "Clear all",
                        color = MaterialTheme.colorScheme.error,
                    )
                }
            }
        }
        when {
            !state.migrated -> Text(
                "History storage is not enabled on this deployment, so nothing is being saved yet. Your live conversation still works — it just is not searchable here.",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            state.sessions.isEmpty() -> Text(
                "No saved conversations yet. Ask Verner something in the tutor console and it appears here, ready to search.",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            else -> {
                // Owner 2026-12-08: "conversations saved in history open
                // properly — not only Veer chat but all AI to their place".
                // Every saved thread is grouped under the AI that OWNS it (see
                // AiHistorySessions), so each console's history is readable on its
                // own, and a card reopens the thread in that same tool.
                val grouped = state.sessions.groupBy { AiHistorySessions.label(it.session) }
                grouped.forEach { (surfaceName, threads) ->
                    Text(
                        surfaceName,
                        style = MaterialTheme.typography.labelMedium,
                        fontWeight = FontWeight.SemiBold,
                        color = MaterialTheme.colorScheme.primary,
                    )
                    threads.forEach { s ->
                        val deletingThis = state.deletingSession == s.session
                        if (AiHistorySessions.isClassroom(s.session)) {
                            val slug = s.session.removePrefix("subj:").substringBefore(":")
                            val name = aiSubjectClassroom(slug)?.subject ?: slug.replaceFirstChar { it.uppercase() }
                            HistorySessionCard(
                                title = name,
                                preview = s.preview.ifBlank { "Classroom conversation" },
                                meta = "${s.messages} message${if (s.messages == 1) "" else "s"} · opens in the classroom",
                                deleting = deletingThis,
                                onDelete = { pendingDeleteSession = s.session },
                                onClick = {
                                    // The classroom route declares only {subject},
                                    // so the tapped thread is handed over through
                                    // AiDraftHandoff (slug-keyed) — a ?session= query
                                    // would never match the route and the tap would
                                    // silently do nothing.
                                    AiDraftHandoff.setClassroomSession(slug, s.session)
                                    onNavigate("ai/subjects/" + slug)
                                },
                            )
                        } else {
                            HistorySessionCard(
                                title = s.preview.ifBlank { "Conversation" },
                                preview = s.lastMessageAt.takeIf { it.isNotBlank() } ?: surfaceName,
                                meta = "${s.messages} message${if (s.messages == 1) "" else "s"} · $surfaceName",
                                deleting = deletingThis,
                                onDelete = { pendingDeleteSession = s.session },
                                onClick = {
                                    AiDraftHandoff.setOpenSession(s.session)
                                    onNavigate(AiHistorySessions.routeFor(s.session))
                                },
                            )
                        }
                    }
                }
            }
        }

        pendingDeleteSession?.let { targetSession ->
            AlertDialog(
                onDismissRequest = { pendingDeleteSession = null },
                title = { Text("Delete conversation?") },
                text = { Text("This permanently deletes this saved conversation from your account.") },
                confirmButton = {
                    Button(
                        onClick = {
                            pendingDeleteSession = null
                            viewModel.deleteSession(targetSession)
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.error),
                    ) { Text("Delete") }
                },
                dismissButton = {
                    TextButton(onClick = { pendingDeleteSession = null }) { Text("Cancel") }
                },
            )
        }

        if (confirmClearAll) {
            AlertDialog(
                onDismissRequest = { confirmClearAll = false },
                title = { Text("Clear all chat history?") },
                text = { Text("This deletes all saved AI conversations for your account and cannot be undone.") },
                confirmButton = {
                    Button(
                        onClick = {
                            confirmClearAll = false
                            viewModel.clearAllHistory()
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.error),
                    ) { Text("Clear all") }
                },
                dismissButton = {
                    TextButton(onClick = { confirmClearAll = false }) { Text("Cancel") }
                },
            )
        }
    }
}

/** One tappable saved-conversation card of the redesigned history list. */
@Composable
private fun HistorySessionCard(
    title: String,
    preview: String,
    meta: String,
    deleting: Boolean,
    onDelete: () -> Unit,
    onClick: () -> Unit,
) {
    Card(onClick = onClick, modifier = Modifier.fillMaxWidth()) {
        Row(
            Modifier.padding(start = 14.dp, end = 8.dp, top = 12.dp, bottom = 12.dp).fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(6.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                Text(title, style = MaterialTheme.typography.bodySmall, fontWeight = FontWeight.SemiBold, maxLines = 1, overflow = TextOverflow.Ellipsis)
                Text(preview, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant, maxLines = 1, overflow = TextOverflow.Ellipsis)
                Text(meta, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = 0.7f))
            }
            IconButton(
                onClick = onDelete,
                enabled = !deleting,
                modifier = Modifier.size(34.dp),
            ) {
                Icon(
                    Icons.Filled.DeleteOutline,
                    contentDescription = "Delete conversation",
                    modifier = Modifier.size(18.dp),
                    tint = MaterialTheme.colorScheme.error,
                )
            }
            Icon(
                Icons.Filled.ChevronRight,
                contentDescription = "Open conversation",
                tint = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
    }
}