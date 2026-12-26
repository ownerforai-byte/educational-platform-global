package com.ravikisan.platform.compose.ui.screens.ai

import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.material3.Button
import androidx.compose.material3.FilterChip
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.ravikisan.platform.compose.data.repository.AiChatRepository
import com.ravikisan.platform.compose.data.repository.AiChatTurn
import com.ravikisan.platform.compose.data.session.SessionStore
import com.ravikisan.platform.compose.ui.components.chat.AttachmentChipsStrip
import com.ravikisan.platform.compose.ui.components.chat.ChatBubble
import com.ravikisan.platform.compose.ui.components.chat.ChatThinkingBubble
import com.ravikisan.platform.compose.ui.components.chat.StudioToolInputRow
import com.ravikisan.platform.compose.ui.components.chat.rememberChatAttachments
import com.ravikisan.platform.compose.ui.components.chat.rememberVoiceInput
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

/**
 * /ai/diagrams — the Diagram Hub. Port of
 * `frontend/features/ai/components/diagram-studio.tsx`: six subject chips, a
 * brief box with "Enhance brief", Draw diagram / Stop, and the live chat
 * channel with `task: "diagram"` + the picked subject — the server resolves
 * the dedicated diagram lane and merges its own DIAGRAM HUB output contract
 * (the client never duplicates prompt logic). The turn is phrased exactly as
 * the website phrases it, and the answer persists to the `diagram:<id>`
 * history session. Replies render through the shared briefing card, so a
 * guarded ```svg fence paints as a real figure — never raw code.
 */

val DIAGRAM_SUBJECTS = listOf("Physics", "Chemistry", "Biology", "Mathematics", "Nepali", "English")

@HiltViewModel
class AiDiagramsViewModel @Inject constructor(
    repository: AiChatRepository,
    sessionStore: SessionStore,
) : AiStreamingViewModel(repository, sessionStore) {

    constructor(repository: AiChatRepository, sessionStore: SessionStore, scope: CoroutineScope) : this(repository, sessionStore) {
        this.scope = scope
    }

    private val _topic = MutableStateFlow("")
    val topic: StateFlow<String> = _topic.asStateFlow()

    private val _subject = MutableStateFlow("Physics")
    val subject: StateFlow<String> = _subject.asStateFlow()

    private val _enhancing = MutableStateFlow(false)
    val enhancing: StateFlow<Boolean> = _enhancing.asStateFlow()

    private val _online = MutableStateFlow<Boolean?>(null)
    val online: StateFlow<Boolean?> = _online.asStateFlow()

    private val _spark = MutableStateFlow(SparkStripState())
    val spark: StateFlow<SparkStripState> = _spark.asStateFlow()

    private val _attachments = MutableStateFlow<List<String>>(emptyList())
    val attachments: StateFlow<List<String>> = _attachments.asStateFlow()

    /** Fresh conversation id — its own saved history, like the website's. */
    private var sessionId: String = AiHistorySessions.newThread(AiHistorySessions.DIAGRAMS)

    fun refresh() {
        val user = sessionStore.getUser()
        scope.launch {
            _online.value = repository.status().online
            _spark.value = loadSparkStrip(repository, user)
        }
    }

    fun updateTopic(value: String) {
        _topic.value = value
    }

    fun addAttachment(dataUrl: String) {
        val current = _attachments.value
        if (current.size < 4) _attachments.value = current + dataUrl
    }

    fun removeAttachment(index: Int) {
        val current = _attachments.value
        if (index in current.indices) {
            _attachments.value = current.filterIndexed { i, _ -> i != index }
        }
    }

    fun setLocalError(msg: String) {
        _error.value = msg
    }

    fun selectSubject(subject: String) {
        _subject.value = subject
    }

    /** Enhance the brief; on any failure keep the original (website behavior). */
    fun enhanceBrief() {
        val text = _topic.value.trim()
        if (text.isEmpty() || _enhancing.value) return
        _enhancing.value = true
        scope.launch {
            repository.enhancePrompt(text).onSuccess { enhanced ->
                if (enhanced.isNotBlank()) _topic.value = enhanced
            }
            _enhancing.value = false
        }
    }

    fun draw() {
        val pendingImages = _attachments.value
        val brief = _topic.value.trim().ifEmpty {
            if (pendingImages.isNotEmpty()) VeerChatViewModel.PHOTO_ONLY_PROMPT else ""
        }
        if (brief.isEmpty() || isStreaming.value) return
        val content = "Draw the detailed diagram for this ${_subject.value} topic, in English:\n\n$brief"
        _topic.value = ""
        _attachments.value = emptyList()
        streamReply(
            turns = listOf(AiChatTurn(role = "user", content = content, images = pendingImages)),
            userText = content,
            task = "diagram",
            subject = _subject.value,
            session = sessionId,
            persistSession = sessionId,
            onEmptyStop = { _topic.value = brief },
        )
    }
}

@Composable
fun AiDiagramsScreen(
    onNavigate: (String) -> Unit = {},
    viewModel: AiDiagramsViewModel = hiltViewModel(),
) {
    val messages by viewModel.messages.collectAsState()
    val isStreaming by viewModel.isStreaming.collectAsState()
    val phase by viewModel.phase.collectAsState()
    val error by viewModel.error.collectAsState()
    val topic by viewModel.topic.collectAsState()
    val subject by viewModel.subject.collectAsState()
    val enhancing by viewModel.enhancing.collectAsState()
    val online by viewModel.online.collectAsState()
    val spark by viewModel.spark.collectAsState()
    val attachments by viewModel.attachments.collectAsState()
    val listState = rememberLazyListState()
    val context = androidx.compose.ui.platform.LocalContext.current
    val clipboard = LocalClipboardManager.current

    val attachSources = rememberChatAttachments(
        onImages = { urls -> urls.forEach(viewModel::addAttachment) },
        onText = { fileName, content ->
            viewModel.updateTopic(("$topic\n\n[Attached file: $fileName]\n$content").trim())
        },
        onError = viewModel::setLocalError,
    )
    val voiceInput = rememberVoiceInput(
        langTag = "en-US",
        onResult = { spoken ->
            viewModel.updateTopic(if (topic.isBlank()) spoken else "${topic.trimEnd()} $spoken")
        },
        onError = viewModel::setLocalError,
    )

    LaunchedEffect(Unit) { viewModel.refresh() }
    LaunchedEffect(messages.size, messages.lastOrNull()?.text?.length) {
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
                title = "Diagram",
                description = "Detailed, labelled diagrams — drawn as sharp vector figures, researched from real references and always in English.",
                online = online,
            )
            AiPlanStrip(
                state = spark,
                onSignIn = { AiClusterNav.routeForWebHref("/login")?.let(onNavigate) },
            )
            Row(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier.horizontalScroll(rememberScrollState()),
            ) {
                DIAGRAM_SUBJECTS.forEach { s ->
                    FilterChip(
                        selected = subject == s,
                        onClick = { viewModel.selectSubject(s) },
                        label = { Text(s) },
                    )
                }
            }
            OutlinedTextField(
                value = topic,
                onValueChange = viewModel::updateTopic,
                modifier = Modifier.fillMaxWidth(),
                placeholder = { Text("Name the diagram — e.g. 'labelled human heart with chambers and vessels' or 'ray diagram for a concave mirror'") },
                minLines = 2,
            )
            AttachmentChipsStrip(
                attachments = attachments,
                onRemove = viewModel::removeAttachment,
            )
            StudioToolInputRow(
                enabled = !isStreaming,
                attachmentCount = attachments.size,
                onAttach = attachSources.open,
                onVoiceInput = voiceInput,
            )
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedButton(
                    onClick = viewModel::enhanceBrief,
                    enabled = !enhancing && topic.isNotBlank(),
                ) { Text(if (enhancing) "Enhancing…" else "Enhance brief") }
                if (isStreaming) {
                    Button(onClick = viewModel::stopStreaming) { Text("Stop") }
                } else {
                    Button(
                        onClick = {
                            com.ravikisan.platform.compose.ui.components.ads.TieredAdGate.runWithAdGate(
                                context = context,
                            ) { viewModel.draw() }
                        },
                        enabled = topic.isNotBlank() || attachments.isNotEmpty(),
                    ) { Text("Draw diagram") }
                }
            }
            error?.let { AiErrorState(message = it, onRetry = viewModel::clearError) }
        }

        LazyColumn(
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth(),
            state = listState,
            contentPadding = androidx.compose.foundation.layout.PaddingValues(horizontal = 16.dp, vertical = 8.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            items(messages, key = { it.hashCode() }) { message ->
                if (message.role == ChatRole.ASSISTANT && !message.isStreaming) {
                    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        AiBriefingCard(label = "Diagram briefing", content = message.text)
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.End) {
                            OutlinedButton(onClick = { clipboard.setText(AnnotatedString(message.text)) }) {
                                Text("Copy Briefing")
                            }
                        }
                    }
                } else {
                    ChatBubble(message = message)
                }
            }
            if (isStreaming) {
                item {
                    ChatThinkingBubble(phase = phase ?: "Researching the real diagram, then drawing it…")
                }
            }
        }
    }
}