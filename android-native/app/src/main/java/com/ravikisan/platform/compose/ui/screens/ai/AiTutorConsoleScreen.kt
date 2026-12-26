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
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.ime
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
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
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.ravikisan.platform.compose.core.contract.ChatSessionSummaryDto
import com.ravikisan.platform.compose.core.contract.UserDto
import com.ravikisan.platform.compose.data.repository.AiChatRepository
import com.ravikisan.platform.compose.data.repository.AiChatTurn
import com.ravikisan.platform.compose.data.session.SessionStore
import com.ravikisan.platform.compose.navigation.Routes
import com.ravikisan.platform.compose.ui.components.chat.ChatBubble
import com.ravikisan.platform.compose.ui.components.chat.ChatComposer
import com.ravikisan.platform.compose.ui.components.chat.ChatThinkingBubble
import com.ravikisan.platform.compose.ui.components.chat.encodeImageUriToDataUrl
import com.ravikisan.platform.compose.ui.screens.mynotes.AccessLevel
import com.ravikisan.platform.compose.ui.screens.mynotes.accessLevelFor
import com.ravikisan.platform.compose.ui.screens.mynotes.hasLevel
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
 * /ai/tutor — the Veer Tutor Console (AIChatInterface port): saved
 * conversations, new conversation, prompt enhancer and full answer history
 * for signed-in students, gated at Plus exactly like the website's
 * `SparkGate minLevel="plus"` wrapper. Chat rides the SAME live SSE channel
 * with the active session id; every turn persists to /api/chat-history.
 */

data class AiTutorState(
    val user: UserDto? = null,
    val sessions: List<ChatSessionSummaryDto> = emptyList(),
    val activeSession: String = AiHistorySessions.TUTOR,
    val spark: SparkStripState = SparkStripState(),
    val online: Boolean? = null,
    val enhancing: Boolean = false,
    val enhancedDraft: String? = null,
    val historyMigrated: Boolean = true,
    val recentPrompts: List<String> = emptyList(),
    val attachments: List<String> = emptyList(),
)

@HiltViewModel
class AiTutorConsoleViewModel @Inject constructor(
    repository: AiChatRepository,
    sessionStore: SessionStore,
    private val prefs: AiConsolePrefs,
) : AiStreamingViewModel(repository, sessionStore) {

    constructor(
        repository: AiChatRepository,
        sessionStore: SessionStore,
        prefs: AiConsolePrefs,
        scope: CoroutineScope,
    ) : this(repository, sessionStore, prefs) {
        this.scope = scope
    }

    private val _state = MutableStateFlow(AiTutorState())
    val state: StateFlow<AiTutorState> = _state.asStateFlow()

    val accessLevel: AccessLevel get() = accessLevelFor(_state.value.user)
    val unlocked: Boolean get() = hasLevel(accessLevel, AccessLevel.PLUS)

    private fun tutorSessionPrefKey(userId: String?): String =
        "ai_cluster_tutor_active_session_${userId ?: "anon"}"

    init {
        val user = sessionStore.getUser()
        _state.value = _state.value.copy(user = user)
        scope.launch {
            _state.value = _state.value.copy(
                online = repository.status().online,
                spark = loadSparkStrip(repository, user),
            )
            if (hasLevel(accessLevelFor(user), AccessLevel.PLUS)) {
                // Migrate legacy shared `default` or pre-per-user key cleanly.
                val stored = (prefs.read(tutorSessionPrefKey(user?.id))
                    ?: prefs.read("ai_cluster_tutor_active_session"))
                    ?.takeUnless { it.isBlank() || it == AiHistorySessions.VEER }
                    ?: AiHistorySessions.TUTOR
                refreshSessions()
                openChat(stored)
            }
        }
    }

    fun refreshSessions() {
        scope.launch {
            repository.chatSessions().onSuccess { result ->
                // This console shows ONLY its own threads: classroom threads
                // (`subj:*`) belong to their classroom, Veer keeps `default`, and
                // the other tools own their own `tool:*` namespaces.
                _state.value = _state.value.copy(
                    sessions = result.sessions.filter { AiHistorySessions.isTutor(it.session) },
                    historyMigrated = result.migrated,
                )
            }
        }
    }

    fun openChat(session: String) {
        if (isStreaming.value) return
        _state.value = _state.value.copy(activeSession = session)
        scope.launch {
            prefs.write(tutorSessionPrefKey(sessionStore.getUser()?.id), session)
            repository.chatHistory(session, 200).onSuccess { history ->
                _messages.value = history.messages.mapNotNull { m ->
                    when (m.role) {
                        "user" -> ChatMessage(ChatRole.USER, m.content)
                        "assistant" -> ChatMessage(ChatRole.ASSISTANT, m.content)
                        else -> null
                    }
                }
                _state.value = _state.value.copy(
                    recentPrompts = history.messages.filter { it.role == "user" }.takeLast(5).map { it.content }.reversed(),
                )
            }
        }
    }

    fun newConversation() {
        if (isStreaming.value) return
        val session = AiHistorySessions.newThread(AiHistorySessions.TUTOR)
        _messages.value = emptyList()
        _state.value = _state.value.copy(
            activeSession = session,
            sessions = listOf(ChatSessionSummaryDto(session = session, messages = 0, lastMessageAt = "", preview = "")) +
                _state.value.sessions.filter { it.session != session },
        )
        scope.launch { prefs.write(tutorSessionPrefKey(sessionStore.getUser()?.id), session) }
    }

    fun deleteChat(session: String) {
        if (isStreaming.value) return
        val previous = _state.value.sessions
        val remaining = previous.filter { it.session != session }
        _state.value = _state.value.copy(sessions = remaining)
        if (_state.value.activeSession == session) {
            _messages.value = emptyList()
            val fallback = remaining.firstOrNull()?.session
            if (fallback != null) {
                openChat(fallback)
            } else {
                _state.value = _state.value.copy(activeSession = AiHistorySessions.TUTOR, recentPrompts = emptyList())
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

    /** Enhance a rough draft; on any failure keep the original (website rule). */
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

    fun send(text: String) {
        val pendingImages = _state.value.attachments
        val content = text.trim().ifEmpty {
            if (pendingImages.isNotEmpty()) VeerChatViewModel.PHOTO_ONLY_PROMPT else ""
        }
        if (content.isEmpty() || isStreaming.value || !unlocked) return
        _state.value = _state.value.copy(attachments = emptyList())
        val session = _state.value.activeSession
        // Full conversation budget (owner 2026-12-20: "ai dont lose context
        // everywhere") — newest-first, message + character capped, never a
        // flat 8-message cut that makes the model forget the thread.
        val history = VeerChatViewModel.contextTurns(_messages.value)
            .map { AiChatTurn(if (it.role == ChatRole.USER) "user" else "assistant", it.text) }
        streamReply(
            turns = history + AiChatTurn("user", content, images = pendingImages),
            userText = content,
            session = session,
            persistSession = session,
            onComplete = { _, _ -> refreshSessions() },
        )
    }
}

@Composable
fun AiTutorConsoleScreen(
    onNavigate: (String) -> Unit,
    viewModel: AiTutorConsoleViewModel = hiltViewModel(),
) {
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
        langTag = "en-US",
        onResult = { spoken -> input = if (input.isBlank()) spoken else "${input.trimEnd()} $spoken" },
        onError = viewModel::setLocalError,
    )

    LaunchedEffect(state.enhancedDraft) {
        state.enhancedDraft?.let {
            input = it
            viewModel.consumeEnhancedDraft()
        }
    }
    // Keep the newest turn visible, including while the keyboard resizes the
    // conversation above the (slowly rising) composer.
    val imeVisible = WindowInsets.ime.getBottom(LocalDensity.current) > 0
    LaunchedEffect(messages.size, messages.lastOrNull()?.text?.length, imeVisible) {
        if (messages.isNotEmpty()) listState.animateScrollToItem(messages.lastIndex)
    }

    Column(Modifier.fillMaxSize()) {
        Column(
            Modifier
                .fillMaxWidth()
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            AiToolShellHeader(
                title = "Verner Tutor Console",
                description = "Saved conversations, prompt enhancer and full answer history for signed-in students.",
                online = state.online,
            )
            AiPlanStrip(
                state = state.spark,
                onSignIn = { AiClusterNav.routeForWebHref("/login")?.let(onNavigate) },
            )
        }

        if (!viewModel.unlocked) {
            // SparkGate minLevel="plus" — verbatim locked copy from the page.
            AiInlineSparkGate(
                title = "Verner chat will be added soon",
                description = "Private Verner Study, Nepali, and Grammar chats will be added soon for Plus members.",
                modifier = Modifier.padding(16.dp),
            )
            return@Column
        }

        // Conversation rail — every thread kept, named and re-openable.
        Row(
            Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            OutlinedButton(onClick = viewModel::newConversation) {
                Icon(Icons.Filled.Add, contentDescription = null)
                Text("New conversation")
            }
            if (state.activeSession != AiHistorySessions.TUTOR ||
                state.sessions.any { it.session == state.activeSession } ||
                messages.isNotEmpty()
            ) {
                IconButton(
                    onClick = { pendingDeleteSession = state.activeSession },
                    enabled = !isStreaming,
                ) {
                    Icon(
                        Icons.Filled.Delete,
                        contentDescription = "Delete conversation",
                        tint = MaterialTheme.colorScheme.error,
                    )
                }
            }
        }
        if (state.sessions.isNotEmpty()) {
            Row(
                Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState())
                    .padding(horizontal = 16.dp, vertical = 6.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                state.sessions.take(8).forEach { s ->
                    FilterChip(
                        selected = s.session == state.activeSession,
                        onClick = { viewModel.openChat(s.session) },
                        label = { Text(s.preview.ifBlank { s.session }.take(24)) },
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

        error?.let {
            AiErrorState(message = it, onRetry = viewModel::clearError, modifier = Modifier.padding(horizontal = 16.dp))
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
                item {
                    AiEmptyState(
                        title = "Nothing here yet",
                        description = "Start a clean thread for a new subject without losing the last one.",
                    )
                }
            }
            items(messages, key = { it.hashCode() }) { message ->
                val isLatestAssistant = message == messages.lastOrNull { it.role == ChatRole.ASSISTANT }
                ChatBubble(
                    message = message,
                    title = "Verner tutor",
                    meta = "AI Tutor",
                    onRegenerate = if (!isStreaming && isLatestAssistant) {
                        {
                            messages.lastOrNull { it.role == ChatRole.USER }?.let {
                                com.ravikisan.platform.compose.ui.components.ads.TieredAdGate.runWithAdGate(
                                    context = context,
                                ) { viewModel.send(it.text) }
                            }
                        }
                    } else null,
                    onDeeper = if (!isStreaming && isLatestAssistant) {
                        {
                            com.ravikisan.platform.compose.ui.components.ads.TieredAdGate.runWithAdGate(
                                context = context,
                            ) { viewModel.send(GO_DEEPER_INSTRUCTION) }
                        }
                    } else null,
                    onShorter = if (!isStreaming && isLatestAssistant) {
                        {
                            com.ravikisan.platform.compose.ui.components.ads.TieredAdGate.runWithAdGate(
                                context = context,
                            ) { viewModel.send(KEEP_IT_SHORT_INSTRUCTION) }
                        }
                    } else null,
                    onSummarize = if (!isStreaming && isLatestAssistant) {
                        {
                            com.ravikisan.platform.compose.ui.components.ads.TieredAdGate.runWithAdGate(
                                context = context,
                            ) { viewModel.send(VeerChatViewModel.SUMMARIZE_INSTRUCTION) }
                        }
                    } else null,
                    onQuizMe = if (!isStreaming && isLatestAssistant) {
                        {
                            val topic = messages.lastOrNull { it.role == ChatRole.USER }?.text ?: message.text
                            AiDraftHandoff.setQuizSeed(AiDraftHandoff.inferSubjectSlug(topic), topic)
                            onNavigate(Routes.AI_QUIZ)
                        }
                    } else null,
                )
            }
            if (isStreaming && (
                    messages.lastOrNull()?.let { it.role == ChatRole.ASSISTANT && it.text.isEmpty() } == true ||
                        phase != null
                    )
            ) {
                item { ChatThinkingBubble(phase = phase) }
            }
            if (state.recentPrompts.isNotEmpty() && messages.isEmpty()) {
                item {
                    Text(
                        "Fresh prompts for your revision — ask Verner to explain any of them.",
                        style = MaterialTheme.typography.labelMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
                items(state.recentPrompts) { prompt ->
                    TextButton(
                        onClick = {
                            com.ravikisan.platform.compose.ui.components.ads.TieredAdGate.runWithAdGate(
                                context = context,
                            ) { viewModel.send(prompt) }
                        },
                    ) { Text(prompt) }
                }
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
            placeholder = "Ask about your syllabus…",
            onEnhance = { viewModel.enhance(input) },
            enhancing = state.enhancing,
            attachments = state.attachments,
            onAttach = attachSources.open,
            onRemoveAttachment = viewModel::removeAttachment,
            onVoiceInput = voiceInput,
        )

        // The console ANSWERS; the history console SEARCHES what was already
        // discussed. Linking them is the point of having both. Hide while the
        // keyboard is up so the input stays directly above the keyboard.
        if (!imeVisible) {
            Card(
                Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp, vertical = 8.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant),
            ) {
                Column(Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text(
                        "Looking for something you already discussed?",
                        style = MaterialTheme.typography.labelLarge,
                        fontWeight = FontWeight.Bold,
                    )
                    Text(
                        "The history console searches your saved conversations and presents them back.",
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                    OutlinedButton(onClick = { AiClusterNav.routeForWebHref("/ai/history")?.let(onNavigate) }) {
                        Text("Search history")
                    }
                }
            }
        }

        pendingDeleteSession?.let { targetSession ->
            AlertDialog(
                onDismissRequest = { pendingDeleteSession = null },
                title = { Text("Delete conversation?") },
                text = { Text("This deletes the saved conversation from your account.") },
                confirmButton = {
                    Button(
                        onClick = {
                            pendingDeleteSession = null
                            viewModel.deleteChat(targetSession)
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