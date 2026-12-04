package com.ravikisan.platform.compose.ui.screens.ai

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Send
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Stop
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.SavedStateHandle
import com.ravikisan.platform.compose.core.contract.ChatSessionSummaryDto
import com.ravikisan.platform.compose.data.repository.AiChatRepository
import com.ravikisan.platform.compose.data.repository.AiChatTurn
import com.ravikisan.platform.compose.data.session.SessionStore
import com.ravikisan.platform.compose.ui.components.chat.ChatBubble
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

/**
 * /ai/subjects/<slug> — one subject classroom (subject-classroom.tsx port).
 * Its conversation history is namespaced `subj:<slug>:` on the SAME live
 * chat-history API, so a Physics conversation never shows up in the
 * Mathematics classroom or the general console. The classroom focus block
 * rides the request exactly as the website sends it; the server merges its
 * master prompt and enforces the Plus chat gate.
 */

data class AiClassroomState(
    val sessions: List<ChatSessionSummaryDto> = emptyList(),
    val activeSession: String = "",
    val guestCount: Int = 0,
)

@HiltViewModel
class AiSubjectClassroomViewModel @Inject constructor(
    repository: AiChatRepository,
    sessionStore: SessionStore,
    savedStateHandle: SavedStateHandle,
) : AiStreamingViewModel(repository, sessionStore) {

    constructor(
        repository: AiChatRepository,
        sessionStore: SessionStore,
        slug: String,
        scope: CoroutineScope,
    ) : this(repository, sessionStore, SavedStateHandle(mapOf("subject" to slug))) {
        this.scope = scope
    }

    val slug: String = savedStateHandle.get<String>("subject") ?: "physics"
    val classroom: AiSubjectClassroom? = aiSubjectClassroom(slug)

    private val _state = MutableStateFlow(AiClassroomState())
    val state: StateFlow<AiClassroomState> = _state.asStateFlow()

    val signedIn: Boolean get() = sessionStore.isSignedIn

    init {
        _state.value = _state.value.copy(activeSession = newSubjectSession())
        scope.launch { refreshSessions() }
    }

    private fun newSubjectSession(): String =
        subjectSessionPrefix(slug) + "t-${System.currentTimeMillis().toString(36)}${(0..999).random().toString(36)}"

    fun refreshSessions() {
        scope.launch {
            repository.chatSessions(subjectSessionPrefix(slug)).onSuccess { result ->
                _state.value = _state.value.copy(sessions = result.sessions)
            }
        }
    }

    fun openChat(session: String) {
        if (isStreaming.value) return
        _state.value = _state.value.copy(activeSession = session)
        scope.launch {
            repository.chatHistory(session, 200).onSuccess { history ->
                _messages.value = history.messages.mapNotNull { m ->
                    when (m.role) {
                        "user" -> ChatMessage(ChatRole.USER, m.content)
                        "assistant" -> ChatMessage(ChatRole.ASSISTANT, m.content)
                        else -> null
                    }
                }
            }
        }
    }

    fun newConversation() {
        if (isStreaming.value) return
        _messages.value = emptyList()
        _state.value = _state.value.copy(activeSession = newSubjectSession())
    }

    fun send(text: String) {
        val content = text.trim()
        val focus = classroom?.focus ?: return
        if (content.isEmpty() || isStreaming.value) return
        val session = _state.value.activeSession
        val history = _messages.value
            .filter { it.text.isNotBlank() }
            .takeLast(8)
            .map { AiChatTurn(if (it.role == ChatRole.USER) "user" else "assistant", it.text) }
        val turns = listOf(AiChatTurn("system", focus)) + history + AiChatTurn("user", content)
        streamReply(
            turns = turns,
            userText = content,
            session = session,
            persistSession = if (signedIn) session else null,
            guestMode = !signedIn,
            onComplete = { _, _ -> refreshSessions() },
        )
    }
}

@Composable
fun AiSubjectClassroomScreen(
    onNavigate: (String) -> Unit = {},
    viewModel: AiSubjectClassroomViewModel = hiltViewModel(),
) {
    val classroom = viewModel.classroom
    val state by viewModel.state.collectAsState()
    val messages by viewModel.messages.collectAsState()
    val isStreaming by viewModel.isStreaming.collectAsState()
    val phase by viewModel.phase.collectAsState()
    val error by viewModel.error.collectAsState()
    var input by remember { mutableStateOf("") }
    val listState = rememberLazyListState()

    LaunchedEffect(messages.size, messages.lastOrNull()?.text?.length) {
        if (messages.isNotEmpty()) listState.animateScrollToItem(messages.lastIndex)
    }

    if (classroom == null) {
        AiEmptyState(description = "This classroom does not exist on the platform.", title = "Unknown classroom")
        return
    }

    Column(Modifier.fillMaxSize()) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            AiToolShellHeader(title = classroom.title, description = classroom.tagline)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedButton(onClick = viewModel::newConversation) {
                    Icon(Icons.Filled.Add, contentDescription = null)
                    Text("New conversation")
                }
            }
            if (state.sessions.isNotEmpty()) {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    state.sessions.take(5).forEach { s ->
                        FilterChip(
                            selected = s.session == state.activeSession,
                            onClick = { viewModel.openChat(s.session) },
                            label = { Text(s.preview.ifBlank { s.session }.take(20)) },
                        )
                    }
                }
            }
            error?.let { AiErrorState(message = it, onRetry = viewModel::clearError) }
        }

        LazyColumn(
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth(),
            state = listState,
            contentPadding = PaddingValues(horizontal = 16.dp, vertical = 8.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            if (messages.isEmpty()) {
                items(classroom.starters) { starter ->
                    TextButton(onClick = { viewModel.send(starter.text) }) {
                        Text("${starter.label}: ${starter.text}")
                    }
                }
            }
            items(messages, key = { it.hashCode() }) { message ->
                ChatBubble(message = message)
            }
            val currentPhase = phase
            if (isStreaming && currentPhase != null) {
                item {
                    Text(currentPhase, style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
            }
        }

        Row(
            Modifier
                .fillMaxWidth()
                .padding(horizontal = 12.dp, vertical = 8.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            OutlinedTextField(
                value = input,
                onValueChange = { input = it },
                modifier = Modifier.weight(1f),
                placeholder = { Text("Ask your ${classroom.subject} question…") },
                maxLines = 3,
            )
            if (isStreaming) {
                IconButton(onClick = viewModel::stopStreaming) {
                    Icon(Icons.Filled.Stop, contentDescription = "Stop reply")
                }
            } else {
                IconButton(
                    onClick = {
                        viewModel.send(input)
                        input = ""
                    },
                    enabled = input.isNotBlank(),
                ) {
                    Icon(Icons.AutoMirrored.Filled.Send, contentDescription = "Send")
                }
            }
        }
    }
}