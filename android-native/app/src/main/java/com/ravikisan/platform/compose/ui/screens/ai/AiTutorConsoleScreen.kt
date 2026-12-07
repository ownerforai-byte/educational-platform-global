package com.ravikisan.platform.compose.ui.screens.ai

import android.app.Activity
import android.content.Intent
import android.speech.RecognizerIntent
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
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
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Delete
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
    val activeSession: String = "default",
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

    init {
        val user = sessionStore.getUser()
        _state.value = _state.value.copy(user = user)
        scope.launch {
            _state.value = _state.value.copy(
                online = repository.status().online,
                spark = loadSparkStrip(repository, user),
            )
            if (hasLevel(accessLevelFor(user), AccessLevel.PLUS)) {
                val stored = prefs.read("ai_cluster_tutor_active_session") ?: "default"
                refreshSessions()
                openChat(stored)
            }
        }
    }

    fun refreshSessions() {
        scope.launch {
            repository.chatSessions().onSuccess { result ->
                // The general console keeps its own history — classroom
                // threads (subj:*) never show up here (website filter).
                _state.value = _state.value.copy(
                    sessions = result.sessions.filter { !it.session.startsWith("subj:") },
                    historyMigrated = result.migrated,
                )
            }
        }
    }

    fun openChat(session: String) {
        if (isStreaming.value) return
        _state.value = _state.value.copy(activeSession = session)
        scope.launch {
            prefs.write("ai_cluster_tutor_active_session", session)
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
        val session = "t-${System.currentTimeMillis().toString(36)}${(0..999).random().toString(36)}"
        _messages.value = emptyList()
        _state.value = _state.value.copy(
            activeSession = session,
            sessions = listOf(ChatSessionSummaryDto(session = session, messages = 0, lastMessageAt = "", preview = "")) +
                _state.value.sessions.filter { it.session != session },
        )
        scope.launch { prefs.write("ai_cluster_tutor_active_session", session) }
    }

    fun deleteChat(session: String) {
        scope.launch {
            repository.clearChatHistory(session)
            val remaining = _state.value.sessions.filter { it.session != session }
            _state.value = _state.value.copy(sessions = remaining)
            if (_state.value.activeSession == session) {
                openChat(remaining.firstOrNull()?.session ?: "default")
            }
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
        val history = _messages.value
            .filter { it.text.isNotBlank() }
            .takeLast(8)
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
    val listState = rememberLazyListState()
    val context = LocalContext.current

    val imagePicker = rememberLauncherForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri ->
        if (uri != null) {
            encodeImageUriToDataUrl(uri, context.contentResolver).fold(
                onSuccess = { viewModel.addAttachment(it) },
                onFailure = { err -> viewModel.setLocalError(err.message ?: "Couldn't read image.") },
            )
        }
    }

    val voiceLauncher = rememberLauncherForActivityResult(ActivityResultContracts.StartActivityForResult()) { result ->
        if (result.resultCode == Activity.RESULT_OK) {
            val spoken = result.data?.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS)?.firstOrNull()
            if (!spoken.isNullOrBlank()) input = if (input.isBlank()) spoken else "${input.trimEnd()} $spoken"
        }
    }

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
                title = "Veer Tutor Console",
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
                title = "Veer chat opens on Plus",
                description = "Private Veer Study, Nepali, and Grammar chats unlock on Plus, Pro, and Owner.",
                minLevelLabel = "Plus",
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
            if (state.activeSession != "default") {
                IconButton(onClick = { viewModel.deleteChat(state.activeSession) }) {
                    Icon(Icons.Filled.Delete, contentDescription = "Delete conversation")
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
                    title = "Veer tutor",
                    meta = "AI Tutor",
                    onRegenerate = if (!isStreaming && isLatestAssistant) {
                        { messages.lastOrNull { it.role == ChatRole.USER }?.let { viewModel.send(it.text) } }
                    } else null,
                    onDeeper = if (!isStreaming && isLatestAssistant) {
                        { viewModel.send(GO_DEEPER_INSTRUCTION) }
                    } else null,
                    onShorter = if (!isStreaming && isLatestAssistant) {
                        { viewModel.send(KEEP_IT_SHORT_INSTRUCTION) }
                    } else null,
                    onSummarize = if (!isStreaming && isLatestAssistant) {
                        { viewModel.send(VeerChatViewModel.SUMMARIZE_INSTRUCTION) }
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
                        "Fresh prompts for your revision — ask Veer to explain any of them.",
                        style = MaterialTheme.typography.labelMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
                items(state.recentPrompts) { prompt ->
                    TextButton(onClick = { viewModel.send(prompt) }) { Text(prompt) }
                }
            }
        }

        ChatComposer(
            value = input,
            onValueChange = { input = it },
            onSend = {
                viewModel.send(input)
                input = ""
            },
            onStop = viewModel::stopStreaming,
            isStreaming = isStreaming,
            placeholder = "Ask about your syllabus…",
            onEnhance = { viewModel.enhance(input) },
            enhancing = state.enhancing,
            attachments = state.attachments,
            onAttachImage = {
                imagePicker.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly))
            },
            onRemoveAttachment = viewModel::removeAttachment,
            onVoiceInput = {
                val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
                    putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                    putExtra(RecognizerIntent.EXTRA_LANGUAGE, "en-US")
                }
                runCatching { voiceLauncher.launch(intent) }.onFailure {
                    viewModel.setLocalError("Speech input is not available on this device.")
                }
            },
        )

        // The console ANSWERS; the history console SEARCHES what was already
        // discussed. Linking them is the point of having both.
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
}