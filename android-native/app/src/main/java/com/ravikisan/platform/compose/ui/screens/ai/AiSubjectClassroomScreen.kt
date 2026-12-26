package com.ravikisan.platform.compose.ui.screens.ai

import android.app.Activity
import android.content.Intent
import android.speech.RecognizerIntent
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.ime
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.DeleteOutline
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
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
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.SavedStateHandle
import com.ravikisan.platform.compose.core.contract.ChatSessionSummaryDto
import com.ravikisan.platform.compose.data.repository.AiChatRepository
import com.ravikisan.platform.compose.data.repository.AiChatTurn
import com.ravikisan.platform.compose.data.session.SessionStore
import com.ravikisan.platform.compose.navigation.Routes
import com.ravikisan.platform.compose.ui.components.chat.ChatBubble
import com.ravikisan.platform.compose.ui.components.chat.ChatComposer
import com.ravikisan.platform.compose.ui.components.chat.ChatThinkingBubble
import com.ravikisan.platform.compose.ui.components.chat.encodeImageUriToDataUrl
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject
import com.ravikisan.platform.compose.ui.components.chat.rememberChatAttachments
import com.ravikisan.platform.compose.ui.components.chat.rememberVoiceInput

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
    val online: Boolean? = null,
    val spark: SparkStripState = SparkStripState(),
    val enhancing: Boolean = false,
    val enhancedDraft: String? = null,
    val attachments: List<String> = emptyList(),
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
        scope.launch {
            _state.value = _state.value.copy(
                online = repository.status().online,
                spark = loadSparkStrip(repository, sessionStore.getUser()),
            )
            refreshSessions()
            // Owner 2026-12-08: "all AI to their place" — the history screen
            // hands a classroom thread over through the optional ?session nav
            // argument, so the saved conversation opens in ITS classroom.
            val handedSession = savedStateHandle.get<String>("session").orEmpty()
            if (handedSession.startsWith(subjectSessionPrefix(slug))) {
                openChat(handedSession)
            } else {
                // History console handoff (slug-keyed): the tapped classroom
                // thread opens in ITS classroom on arrival.
                AiDraftHandoff.consumeClassroomSession(slug)?.let(::openChat)
            }
        }
    }

    fun enhance(draft: String) {
        val text = draft.trim()
        if (text.isEmpty() || _state.value.enhancing) return
        _state.value = _state.value.copy(enhancing = true)
        scope.launch {
            repository.enhancePrompt(text).onSuccess { enhanced ->
                if (enhanced.isNotBlank()) _state.value = _state.value.copy(enhancedDraft = enhanced)
            }
            _state.value = _state.value.copy(enhancing = false)
        }
    }

    fun consumeEnhancedDraft() {
        _state.value = _state.value.copy(enhancedDraft = null)
    }

    fun addAttachment(dataUrl: String) {
        val current = _state.value.attachments
        if (current.size < 4) _state.value = _state.value.copy(attachments = current + dataUrl)
    }

    fun removeAttachment(index: Int) {
        val current = _state.value.attachments
        if (index in current.indices) {
            _state.value = _state.value.copy(attachments = current.filterIndexed { i, _ -> i != index })
        }
    }

    fun setLocalError(msg: String) {
        _error.value = msg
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

    /** Deletes one saved classroom conversation for the signed-in user. */
    fun deleteSession(session: String) {
        if (isStreaming.value) return
        val previous = _state.value.sessions
        val remaining = previous.filterNot { it.session == session }
        _state.value = _state.value.copy(sessions = remaining)
        if (_state.value.activeSession == session) {
            _messages.value = emptyList()
            val fallback = remaining.firstOrNull()?.session
            if (fallback != null) {
                openChat(fallback)
            } else {
                _state.value = _state.value.copy(activeSession = newSubjectSession())
            }
        }
        scope.launch {
            repository.clearChatHistory(session).fold(
                onSuccess = { refreshSessions() },
                onFailure = { err ->
                    _state.value = _state.value.copy(sessions = previous)
                    _error.value = err.message?.takeIf { it.isNotBlank() } ?: "Could not delete conversation."
                },
            )
        }
    }

    fun send(text: String) {
        val pendingImages = _state.value.attachments
        val content = text.trim().ifEmpty {
            if (pendingImages.isNotEmpty()) VeerChatViewModel.PHOTO_ONLY_PROMPT else ""
        }
        val focus = classroom?.focus ?: return
        if (content.isEmpty() || isStreaming.value) return
        _state.value = _state.value.copy(attachments = emptyList())
        val session = _state.value.activeSession
        // Full conversation budget (owner 2026-12-20: "ai dont lose context
        // everywhere") — the subject classroom keeps the thread the same way
        // Veer chat does instead of a flat 8-message cut.
        val history = VeerChatViewModel.contextTurns(_messages.value)
            .map { AiChatTurn(if (it.role == ChatRole.USER) "user" else "assistant", it.text) }
        val turns = listOf(AiChatTurn("system", focus)) + history + AiChatTurn("user", content, images = pendingImages)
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
    var pendingDeleteSession by remember { mutableStateOf<String?>(null) }
    val listState = rememberLazyListState()
    val context = LocalContext.current

    // Owner 2026-12-08: rich attachment sources (camera / gallery / files) +
    // a working mic (SpeechRecognizer with runtime permission, intent fallback).
    val attachSources = rememberChatAttachments(
        onImages = { urls -> urls.forEach(viewModel::addAttachment) },
        onText = { fileName, content ->
            input = ("$input\n\n[Attached file: $fileName]\n$content").trim()
        },
        onError = viewModel::setLocalError,
    )
    val voiceInput = rememberVoiceInput(
        langTag = if (viewModel.slug == "nepali") "ne-NP" else "en-US",
        onResult = { spoken -> input = if (input.isBlank()) spoken else "${input.trimEnd()} $spoken" },
        onError = viewModel::setLocalError,
    )

    LaunchedEffect(state.enhancedDraft) {
        state.enhancedDraft?.let {
            input = it
            viewModel.consumeEnhancedDraft()
        }
    }

    val imeVisible = WindowInsets.ime.getBottom(LocalDensity.current) > 0
    LaunchedEffect(messages.size, messages.lastOrNull()?.text?.length, imeVisible) {
        if (messages.isNotEmpty()) listState.animateScrollToItem(messages.lastIndex)
    }

    if (classroom == null) {
        AiEmptyState(description = "This classroom does not exist on the platform.", title = "Unknown classroom")
        return
    }

    val thinking = isStreaming && (
        messages.lastOrNull()?.let { it.role == ChatRole.ASSISTANT && it.text.isEmpty() } == true || phase != null
        )

    Column(Modifier.fillMaxSize()) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            AiToolShellHeader(
                title = classroom.title,
                description = classroom.tagline,
                online = state.online,
            )
            AiPlanStrip(
                state = state.spark,
                onSignIn = { AiClusterNav.routeForWebHref("/login")?.let(onNavigate) },
            )
            Row(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                OutlinedButton(onClick = viewModel::newConversation) {
                    Icon(Icons.Filled.Add, contentDescription = null)
                    Text("New conversation")
                }
                if (viewModel.signedIn && !isStreaming &&
                    (state.sessions.any { it.session == state.activeSession } || messages.isNotEmpty())
                ) {
                    IconButton(onClick = { pendingDeleteSession = state.activeSession }) {
                        Icon(
                            Icons.Filled.DeleteOutline,
                            contentDescription = "Delete conversation",
                            tint = MaterialTheme.colorScheme.error,
                        )
                    }
                }
            }
            if (state.sessions.isNotEmpty()) {
                Row(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    modifier = Modifier.horizontalScroll(rememberScrollState()),
                ) {
                    state.sessions.take(8).forEach { s ->
                        FilterChip(
                            selected = s.session == state.activeSession,
                            onClick = { viewModel.openChat(s.session) },
                            label = { Text(s.preview.ifBlank { s.session }.take(20)) },
                            trailingIcon = {
                                Icon(
                                    Icons.Filled.Close,
                                    contentDescription = "Delete conversation",
                                    modifier = Modifier
                                        .size(16.dp)
                                        .clickable(enabled = !isStreaming) {
                                            pendingDeleteSession = s.session
                                        },
                                )
                            },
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
                    TextButton(
                        onClick = {
                            com.ravikisan.platform.compose.ui.components.ads.TieredAdGate.runWithAdGate(
                                context = context,
                            ) { viewModel.send(starter.text) }
                        },
                    ) {
                        Text("${starter.label}: ${starter.text}")
                    }
                }
            }
            itemsIndexed(messages, key = { index, m -> "$index-${m.hashCode()}" }) { index, message ->
                val isLatestAssistant = !isStreaming && index == messages.indexOfLast { it.role == ChatRole.ASSISTANT }
                ChatBubble(
                    message = message,
                    title = classroom.title,
                    onRegenerate = if (isLatestAssistant) {
                        {
                            messages.lastOrNull { it.role == ChatRole.USER }?.let {
                                com.ravikisan.platform.compose.ui.components.ads.TieredAdGate.runWithAdGate(
                                    context = context,
                                ) { viewModel.send(it.text) }
                            }
                        }
                    } else null,
                    onDeeper = if (isLatestAssistant) {
                        {
                            com.ravikisan.platform.compose.ui.components.ads.TieredAdGate.runWithAdGate(
                                context = context,
                            ) { viewModel.send(GO_DEEPER_INSTRUCTION) }
                        }
                    } else null,
                    onShorter = if (isLatestAssistant) {
                        {
                            com.ravikisan.platform.compose.ui.components.ads.TieredAdGate.runWithAdGate(
                                context = context,
                            ) { viewModel.send(KEEP_IT_SHORT_INSTRUCTION) }
                        }
                    } else null,
                    onQuizMe = if (isLatestAssistant) {
                        {
                            val topic = messages.lastOrNull { it.role == ChatRole.USER }?.text ?: classroom.subject
                            AiDraftHandoff.setQuizSeed(viewModel.slug, topic)
                            onNavigate(Routes.AI_QUIZ)
                        }
                    } else null,
                )
            }
            if (thinking) {
                item { ChatThinkingBubble(phase = phase) }
            }
        }

        ChatComposer(
            value = input,
            onValueChange = { input = it },
            onSend = {
                val prompt = input
                input = ""
                com.ravikisan.platform.compose.ui.components.ads.TieredAdGate.runWithAdGate(
                    context = context,
                ) { viewModel.send(prompt) }
            },
            onStop = viewModel::stopStreaming,
            isStreaming = isStreaming,
            placeholder = "Ask your ${classroom.subject} question…",
            onEnhance = { viewModel.enhance(input) },
            enhancing = state.enhancing,
            attachments = state.attachments,
            onAttach = attachSources.open,
            onRemoveAttachment = viewModel::removeAttachment,
            onVoiceInput = voiceInput,
        )

        pendingDeleteSession?.let { targetSession ->
            AlertDialog(
                onDismissRequest = { pendingDeleteSession = null },
                title = { Text("Delete conversation?") },
                text = { Text("This deletes the saved classroom conversation from your account.") },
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
    }
}