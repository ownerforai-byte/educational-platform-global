package com.ravikisan.platform.compose.ui.screens.ai

import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.FilterChip
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import com.ravikisan.platform.compose.core.contract.AiChatHistoryMessageDto
import com.ravikisan.platform.compose.core.contract.DeepDiveRequestDto
import com.ravikisan.platform.compose.core.contract.DeepDiveResponseDto
import com.ravikisan.platform.compose.core.contract.UserDto
import com.ravikisan.platform.compose.core.safeCoroutineExceptionHandler
import com.ravikisan.platform.compose.data.repository.AiChatRepository
import com.ravikisan.platform.compose.data.session.SessionStore
import com.ravikisan.platform.compose.ui.components.chat.AttachmentChipsStrip
import com.ravikisan.platform.compose.ui.components.chat.StudioToolInputRow
import com.ravikisan.platform.compose.ui.components.chat.rememberChatAttachments
import com.ravikisan.platform.compose.ui.components.chat.rememberVoiceInput
import android.util.Base64
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import javax.inject.Inject

/**
 * /ai/deep-dive — Detail. Verbatim port of
 * `frontend/app/(app)/ai/deep-dive/page.tsx`: five subjects, class 11/12, the
 * three target depths, five presets, one optional photo (≤4MB, data URL) and
 * the live `POST /api/ai/deep-dive` call. Signed-in dives persist to the
 * account history session `tool:deep-dive`.
 */

data class DeepDivePreset(val label: String, val subject: String, val classLevel: String, val topic: String)

val DEEP_DIVE_PRESETS = listOf(
    DeepDivePreset("Wave-Particle Duality", "physics", "12", "De Broglie hypothesis and wave-particle duality: Davisson-Germer experiment and electron diffraction."),
    DeepDivePreset("Aldol Condensation", "chemistry", "12", "Aldol condensation and Cannizzaro reaction mechanisms: nucleophilic addition and alpha-hydrogen acidity."),
    DeepDivePreset("DNA Replication Fork", "biology", "12", "Semi-conservative DNA replication, leading vs lagging strand synthesis, Okazaki fragments and DNA polymerases."),
    DeepDivePreset("Electromagnetic Induction", "physics", "12", "Faraday's laws of electromagnetic induction and Lenz's law: conservation of energy explanation."),
    DeepDivePreset("Photosystem II & Z-Scheme", "biology", "11", "Light-dependent reaction in photosynthesis, non-cyclic photophosphorylation, photolysis of water, and Z-scheme."),
)

val DEEP_DIVE_DEPTHS = listOf(
    "intuitive" to "Intuition & Analogies",
    "exam-mastery" to "NEB Exam Mastery & Traps",
    "deep-synthesis" to "Deep Axiomatic Synthesis",
)

data class AiDeepDiveState(
    val topic: String = "",
    val subject: String = "physics",
    val classLevel: String = "12",
    val depth: String = "exam-mastery",
    val imagePreview: String? = null,
    val attachments: List<String> = emptyList(),
    /** Name of the text document appended to [topic] (null when none). */
    val attachedDocName: String? = null,
    val loading: Boolean = false,
    val response: DeepDiveResponseDto? = null,
    val error: String? = null,
    val notice: String? = null,
    val spark: SparkStripState = SparkStripState(),
    val user: UserDto? = null,
    val online: Boolean? = null,
)

/** Text-document attachment cap (about 120k characters of study material). */
private const val DOC_MAX_CHARS = 120_000

/** Best-effort display name of a content URI (falls back to the last path segment). */
private fun android.content.ContentResolver.displayNameOf(uri: android.net.Uri): String? {
    val queried = runCatching {
        query(uri, arrayOf(android.provider.OpenableColumns.DISPLAY_NAME), null, null, null)?.use { cursor ->
            if (cursor.moveToFirst()) cursor.getString(0) else null
        }
    }.getOrNull()
    return queried?.takeIf { it.isNotBlank() } ?: uri.lastPathSegment
}

@HiltViewModel
class AiDeepDiveViewModel @Inject constructor(
    private val repository: AiChatRepository,
    private val sessionStore: SessionStore,
) : ViewModel() {

    constructor(repository: AiChatRepository, sessionStore: SessionStore, scope: CoroutineScope) : this(repository, sessionStore) {
        this.scope = scope
    }

    internal var scope: CoroutineScope = CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate + safeCoroutineExceptionHandler)

    private val _state = MutableStateFlow(AiDeepDiveState())
    val state: StateFlow<AiDeepDiveState> = _state.asStateFlow()

    init {
        refresh()
    }

    fun refresh() {
        val user = sessionStore.getUser()
        _state.value = _state.value.copy(user = user)
        scope.launch {
            _state.value = _state.value.copy(
                online = repository.status().online,
                spark = loadSparkStrip(repository, user),
            )
        }
    }

    fun updateTopic(value: String) {
        _state.value = _state.value.copy(topic = value)
    }

    fun selectSubject(subject: String) {
        _state.value = _state.value.copy(subject = subject)
    }

    fun selectClass(classLevel: String) {
        _state.value = _state.value.copy(classLevel = classLevel)
    }

    fun selectDepth(depth: String) {
        _state.value = _state.value.copy(depth = depth)
    }

    fun applyPreset(index: Int) {
        val preset = DEEP_DIVE_PRESETS.getOrNull(index) ?: return
        _state.value = _state.value.copy(topic = preset.topic, subject = preset.subject, classLevel = preset.classLevel)
    }

    fun attachImage(uri: android.net.Uri?, resolver: android.content.ContentResolver) {
        if (uri == null) return
        scope.launch {
            val attachment = withContext(Dispatchers.IO) {
                runCatching {
                    val mimeType = resolver.getType(uri) ?: "image/jpeg"
                    check(mimeType.startsWith("image/")) { "Only image files are supported." }
                    val bytes = resolver.openInputStream(uri)?.use { it.readBytes() }
                        ?: error("Couldn't read the selected image.")
                    check(bytes.size <= 4L * 1024 * 1024) { "Image size must be under 4MB" }
                    "data:$mimeType;base64,${Base64.encodeToString(bytes, Base64.NO_WRAP)}" to bytes.size.toLong()
                }
            }
            attachment.fold(
                onSuccess = { (dataUrl, sizeBytes) -> attachImage(dataUrl, sizeBytes) },
                onFailure = { error ->
                    _state.value = _state.value.copy(error = error.message ?: "Couldn't read the selected image.")
                },
            )
        }
    }

    /** The screen reads the picked photo as a data URL; the 4MB cap is the website's. */
    fun attachImage(dataUrl: String?, sizeBytes: Long) {
        if (dataUrl != null && sizeBytes > 4L * 1024 * 1024) {
            _state.value = _state.value.copy(error = "Image size must be under 4MB")
            return
        }
        _state.value = _state.value.copy(imagePreview = dataUrl)
    }

    /**
     * Text documents (.txt/.md/.csv/.json - the website's accepted set): read
     * as UTF-8 and appended to the topic as a quoted document block, since the
     * AI request carries text, not file parts.
     */
    fun attachDocument(uri: android.net.Uri?, resolver: android.content.ContentResolver) {
        if (uri == null) return
        scope.launch {
            val result = withContext(Dispatchers.IO) {
                runCatching {
                    val name = resolver.displayNameOf(uri) ?: "document.txt"
                    val mime = resolver.getType(uri).orEmpty()
                    val ext = name.substringAfterLast('.', "").lowercase()
                    check(
                        mime.startsWith("text/") || ext in setOf("txt", "md", "markdown", "csv", "json"),
                    ) { "Only text documents (.txt, .md, .csv, .json) are supported." }
                    val text = resolver.openInputStream(uri)?.use { it.readBytes().decodeToString() }
                        ?: error("Couldn't read the selected document.")
                    check(text.length <= DOC_MAX_CHARS) { "Document is too long (max ${DOC_MAX_CHARS / 1000}k characters)." }
                    name to text
                }
            }
            result.fold(
                onSuccess = { (name, text) ->
                    val block = "\n\n[Attached document: $name]\n\"\"\"\n$text\n\"\"\""
                    _state.value = _state.value.copy(
                        topic = _state.value.topic.trimEnd() + block,
                        attachedDocName = name,
                        error = null,
                    )
                },
                onFailure = { error ->
                    _state.value = _state.value.copy(error = error.message ?: "Couldn't read the selected document.")
                },
            )
        }
    }

    fun removeDocument() {
        val name = _state.value.attachedDocName ?: return
        val marker = "\n\n[Attached document: $name]"
        val topic = _state.value.topic
        val start = topic.indexOf(marker)
        val trimmed = if (start >= 0) topic.substring(0, start).trimEnd() else topic
        _state.value = _state.value.copy(topic = trimmed, attachedDocName = null)
    }

    fun removeImage() {
        _state.value = _state.value.copy(imagePreview = null)
    }

    fun addAttachment(dataUrl: String) {
        val current = _state.value.attachments
        if (current.size < 4) {
            _state.value = _state.value.copy(attachments = current + dataUrl, error = null)
        }
    }

    fun removeAttachment(index: Int) {
        val current = _state.value.attachments
        if (index in current.indices) {
            _state.value = _state.value.copy(attachments = current.filterIndexed { i, _ -> i != index })
        }
    }

    fun setLocalError(msg: String) {
        _state.value = _state.value.copy(error = msg)
    }

    fun clear() {
        _state.value = _state.value.copy(
            topic = "",
            response = null,
            error = null,
            notice = null,
            imagePreview = null,
            attachments = emptyList(),
            attachedDocName = null,
        )
    }

    fun deepDive() {
        val current = _state.value
        val allImages = (listOfNotNull(current.imagePreview) + current.attachments).distinct().take(4)
        val topic = current.topic.trim().ifEmpty {
            if (allImages.isNotEmpty()) VeerChatViewModel.PHOTO_ONLY_PROMPT else ""
        }
        if (topic.isEmpty()) {
            _state.value = current.copy(error = "Please enter a concept or question to deep-dive into.")
            return
        }
        if (current.loading) return
        _state.value = current.copy(loading = true, attachments = emptyList(), error = null, notice = null)
        scope.launch {
            val result = repository.deepDive(
                DeepDiveRequestDto(
                    topic = topic,
                    subject = current.subject,
                    classLevel = current.classLevel,
                    depth = current.depth,
                    images = allImages.takeIf { it.isNotEmpty() },
                ),
            )
            result.fold(
                onSuccess = { response ->
                    _state.value = _state.value.copy(
                        loading = false,
                        response = response,
                        notice = "Deep synthesis complete!",
                    )
                    if (sessionStore.isSignedIn) {
                        repository.saveChatTurns(
                            AiHistorySessions.DEEP_DIVE,
                            listOf(
                                AiChatHistoryMessageDto(role = "user", content = topic),
                                AiChatHistoryMessageDto(role = "assistant", content = response.explanation),
                            ),
                        )
                    }
                    _state.value = _state.value.copy(spark = loadSparkStrip(repository, sessionStore.getUser()))
                },
                onFailure = { err ->
                    _state.value = _state.value.copy(
                        loading = false,
                        error = err.message?.takeIf { it.isNotBlank() } ?: "Failed to analyze concept. Please try again.",
                    )
                },
            )
        }
    }
}

@Composable
fun AiDeepDiveScreen(
    onNavigate: (String) -> Unit,
    onPickImage: (() -> Unit)? = null,
    viewModel: AiDeepDiveViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsState()
    androidx.compose.runtime.LaunchedEffect(Unit) { viewModel.refresh() }
    val clipboard = LocalClipboardManager.current
    val context = LocalContext.current
    val imagePicker = rememberLauncherForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri ->
        viewModel.attachImage(uri, context.contentResolver)
    }

    val attachSources = rememberChatAttachments(
        onImages = { urls -> urls.forEach(viewModel::addAttachment) },
        onText = { fileName, content ->
            viewModel.updateTopic(("${state.topic}\n\n[Attached file: $fileName]\n$content").trim())
        },
        onError = viewModel::setLocalError,
    )
    val voiceInput = rememberVoiceInput(
        langTag = "en-US",
        onResult = { spoken ->
            val current = state.topic
            viewModel.updateTopic(if (current.isBlank()) spoken else "${current.trimEnd()} $spoken")
        },
        onError = viewModel::setLocalError,
    )

    Column(
        Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        AiToolShellHeader(
            title = "Detail",
            description = "Exhaustive first-principles breakdown, intuitive analogies, multimodal diagram parsing, and board exam trap alerts.",
            online = state.online,
        )
        AiPlanStrip(
            state = state.spark,
            onSignIn = { AiClusterNav.routeForWebHref("/login")?.let(onNavigate) },
        )

        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.horizontalScroll(rememberScrollState())) {
            Text("Subject:", style = MaterialTheme.typography.labelMedium, modifier = Modifier.padding(top = 12.dp))
            listOf("physics", "chemistry", "biology", "mathematics", "computer").forEach { subject ->
                FilterChip(
                    selected = state.subject == subject,
                    onClick = { viewModel.selectSubject(subject) },
                    label = { Text(subject) },
                )
            }
        }
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Text("Class:", style = MaterialTheme.typography.labelMedium, modifier = Modifier.padding(top = 12.dp))
            listOf("11", "12").forEach { level ->
                FilterChip(
                    selected = state.classLevel == level,
                    onClick = { viewModel.selectClass(level) },
                    label = { Text("Class $level") },
                )
            }
        }

        Text("Target Depth:", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.SemiBold)
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.horizontalScroll(rememberScrollState())) {
            DEEP_DIVE_DEPTHS.forEach { (key, label) ->
                FilterChip(
                    selected = state.depth == key,
                    onClick = { viewModel.selectDepth(key) },
                    label = { Text(label) },
                )
            }
        }

        Text(
            "Curriculum Deep-Dive Topics:",
            style = MaterialTheme.typography.labelMedium,
            fontWeight = FontWeight.SemiBold,
        )
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.horizontalScroll(rememberScrollState())) {
            DEEP_DIVE_PRESETS.forEachIndexed { index, preset ->
                OutlinedButton(onClick = { viewModel.applyPreset(index) }) { Text(preset.label) }
            }
        }

        OutlinedTextField(
            value = state.topic,
            onValueChange = viewModel::updateTopic,
            modifier = Modifier.fillMaxWidth(),
            placeholder = { Text("Type any difficult concept, reaction mechanism, theoretical law, or attach a textbook diagram photo to unpack... (e.g. Why is entropy always increasing in spontaneous processes?)") },
            minLines = 4,
        )

        AttachmentChipsStrip(
            attachments = state.attachments,
            onRemove = viewModel::removeAttachment,
        )
        StudioToolInputRow(
            enabled = !state.loading,
            attachmentCount = state.attachments.size,
            onAttach = {
                if (onPickImage != null) onPickImage()
                else attachSources.open()
            },
            onVoiceInput = voiceInput,
        )
        if (state.imagePreview != null || state.attachedDocName != null) {
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                if (state.imagePreview != null) {
                    OutlinedButton(onClick = viewModel::removeImage) { Text("Remove photo") }
                }
                if (state.attachedDocName != null) {
                    OutlinedButton(onClick = viewModel::removeDocument) { Text("Remove ${state.attachedDocName}") }
                }
            }
        }

        Text(
            "Veer parses textbook diagrams, equations, PDFs & study files",
            style = MaterialTheme.typography.labelSmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )

        state.error?.let { AiErrorState(message = it) }
        state.notice?.let {
            Text(it, style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.primary)
        }

        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            if (state.topic.isNotEmpty() || state.attachments.isNotEmpty() || state.imagePreview != null) {
                OutlinedButton(onClick = viewModel::clear) { Text("Clear") }
            }
            Button(
                onClick = viewModel::deepDive,
                enabled = !state.loading && (state.topic.isNotBlank() || state.attachments.isNotEmpty() || state.imagePreview != null),
            ) {
                Text(if (state.loading) "Synthesizing concept…" else "Deep-Dive Concept")
            }
        }

        if (state.loading) {
            AiLoadingState(label = "Synthesizing concept from first principles…")
        }

        state.response?.let { response ->
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                Text(
                    "Comprehensive Academic Synthesis",
                    style = MaterialTheme.typography.titleSmall,
                    fontWeight = FontWeight.Bold,
                )
                OutlinedButton(onClick = { clipboard.setText(AnnotatedString(response.explanation)) }) {
                    Text("Copy Notes")
                }
            }
            AiBriefingCard(label = "Concept briefing", content = response.explanation)
        }
    }
}