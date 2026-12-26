package com.ravikisan.platform.compose.ui.screens.ai

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import com.ravikisan.platform.compose.navigation.Routes
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.MenuBook
import androidx.compose.material.icons.filled.ContentPaste
import androidx.compose.material.icons.filled.ExpandLess
import androidx.compose.material.icons.filled.ExpandMore
import androidx.compose.material.icons.filled.School
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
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
 * three target depths, five presets, one optional photo (â‰¤4MB, data URL) and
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

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun AiDeepDiveScreen(
    onNavigate: (String) -> Unit,
    onPickImage: (() -> Unit)? = null,
    viewModel: AiDeepDiveViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsState()
    val context = androidx.compose.ui.platform.LocalContext.current
    androidx.compose.runtime.LaunchedEffect(Unit) { viewModel.refresh() }
    val clipboard = LocalClipboardManager.current
    var chaptersOpen by rememberSaveable { mutableStateOf(false) }
    var levelExpanded by rememberSaveable { mutableStateOf(true) }
    var levelMenuOpen by remember { mutableStateOf(false) }

    val levels = listOf(
        "Elementary" to "intuitive",
        "Middle School" to "intuitive",
        "High School" to "exam-mastery",
        "College" to "deep-synthesis",
        "Expert" to "deep-synthesis",
    )
    var selectedLevel by rememberSaveable { mutableStateOf("High School") }

    val amberHeader = Color(0xFFE09000)
    val amberSoft = Color(0xFFFFFBEB)
    val amberBorder = Color(0xFFF59E0B)
    val amberText = Color(0xFFB45309)

    if (chaptersOpen) {
        PickAppChapterSheet(
            onDismiss = { chaptersOpen = false },
            onSelectChapter = { cls, subj, chapterTitle ->
                viewModel.selectClass(cls)
                viewModel.selectSubject(subj)
                viewModel.updateTopic(chapterTitle)
                chaptersOpen = false
            },
        )
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFF4F7FA)),
    ) {
        // Amber Concept Explainer Header
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .background(amberHeader)
                .statusBarsPadding()
                .padding(horizontal = 8.dp, vertical = 12.dp),
        ) {
            IconButton(
                onClick = { onNavigate(Routes.AI_TOOLS) },
                modifier = Modifier.align(Alignment.CenterStart),
            ) {
                Icon(
                    imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                    contentDescription = "Back",
                    tint = Color.White,
                )
            }
            Column(
                modifier = Modifier.align(Alignment.Center),
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                Text(
                    text = "Concept Explainer",
                    style = MaterialTheme.typography.titleMedium.copy(fontSize = 16.sp),
                    fontWeight = FontWeight.Bold,
                    color = Color.White,
                )
                Text(
                    text = "Break down any formula or concept",
                    style = MaterialTheme.typography.labelSmall.copy(fontSize = 11.5.sp),
                    color = Color.White.copy(alpha = 0.92f),
                )
            }
        }

        Column(
            modifier = Modifier
                .weight(1f)
                .verticalScroll(rememberScrollState())
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            Surface(
                shape = RoundedCornerShape(18.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                modifier = Modifier.fillMaxWidth(),
            ) {
                Column(
                    modifier = Modifier.padding(14.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        Text(
                            text = "Î£",
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.ExtraBold,
                            color = amberText,
                        )
                        Text(
                            text = "Formula or Concept",
                            style = MaterialTheme.typography.titleSmall.copy(fontSize = 13.5.sp),
                            fontWeight = FontWeight.Bold,
                            color = amberText,
                            modifier = Modifier.weight(1f),
                        )
                        Surface(
                            onClick = { chaptersOpen = true },
                            shape = RoundedCornerShape(10.dp),
                            color = amberSoft,
                            border = BorderStroke(1.dp, amberBorder.copy(alpha = 0.45f)),
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 9.dp, vertical = 5.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(4.dp),
                            ) {
                                Icon(
                                    imageVector = Icons.AutoMirrored.Filled.MenuBook,
                                    contentDescription = null,
                                    tint = amberText,
                                    modifier = Modifier.size(13.dp),
                                )
                                Text(
                                    text = "Chapters",
                                    style = MaterialTheme.typography.labelSmall.copy(fontSize = 11.sp),
                                    fontWeight = FontWeight.SemiBold,
                                    color = amberText,
                                )
                            }
                        }
                        Surface(
                            onClick = {
                                val pasted = clipboard.getText()?.text?.trim().orEmpty()
                                if (pasted.isNotEmpty()) {
                                    viewModel.updateTopic(pasted)
                                }
                            },
                            shape = RoundedCornerShape(10.dp),
                            color = amberSoft,
                            border = BorderStroke(1.dp, amberBorder.copy(alpha = 0.45f)),
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 9.dp, vertical = 5.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(4.dp),
                            ) {
                                Icon(
                                    imageVector = Icons.Filled.ContentPaste,
                                    contentDescription = "Paste",
                                    tint = amberText,
                                    modifier = Modifier.size(13.dp),
                                )
                                Text(
                                    text = "Paste",
                                    style = MaterialTheme.typography.labelSmall.copy(fontSize = 11.sp),
                                    fontWeight = FontWeight.SemiBold,
                                    color = amberText,
                                )
                            }
                        }
                    }

                    OutlinedTextField(
                        value = state.topic,
                        onValueChange = viewModel::updateTopic,
                        modifier = Modifier.fillMaxWidth(),
                        placeholder = {
                            Text(
                                "Formula or concept",
                                style = MaterialTheme.typography.bodyMedium.copy(fontSize = 13.5.sp),
                            )
                        },
                        minLines = 3,
                        shape = RoundedCornerShape(14.dp),
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedBorderColor = amberBorder,
                            unfocusedBorderColor = Color(0xFFE2E8F0),
                        ),
                    )
                }
            }

            FlowRow(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                listOf(
                    "E = mc²", "Pythagorean Theorem", "Photosynthesis",
                    "Newton's Laws", "DNA Replication", "Ohm's Law",
                    "Supply & Demand", "Natural Selection",
                ).forEach { chip ->
                    Surface(
                        onClick = { viewModel.updateTopic(chip) },
                        shape = CircleShape,
                        color = amberSoft,
                        border = BorderStroke(1.dp, amberBorder.copy(alpha = 0.55f)),
                    ) {
                        Text(
                            text = chip,
                            style = MaterialTheme.typography.labelSmall.copy(fontSize = 11.5.sp),
                            fontWeight = FontWeight.Medium,
                            color = amberText,
                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp),
                        )
                    }
                }
            }

            Surface(
                shape = RoundedCornerShape(16.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                modifier = Modifier.fillMaxWidth(),
            ) {
                Column(
                    modifier = Modifier.padding(14.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable { levelExpanded = !levelExpanded },
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        Icon(
                            imageVector = Icons.Filled.School,
                            contentDescription = null,
                            tint = amberBorder,
                            modifier = Modifier.size(18.dp),
                        )
                        Text(
                            text = "Level: $selectedLevel",
                            style = MaterialTheme.typography.bodyMedium.copy(fontSize = 13.sp),
                            fontWeight = FontWeight.SemiBold,
                            color = Color(0xFF0F172A),
                            modifier = Modifier.weight(1f),
                        )
                        Text(
                            text = if (levelExpanded) "Hide" else "Options",
                            style = MaterialTheme.typography.labelMedium.copy(fontSize = 12.sp),
                            fontWeight = FontWeight.SemiBold,
                            color = amberText,
                        )
                        Icon(
                            imageVector = if (levelExpanded) Icons.Filled.ExpandLess else Icons.Filled.ExpandMore,
                            contentDescription = null,
                            tint = amberText,
                            modifier = Modifier.size(18.dp),
                        )
                    }
                    if (levelExpanded) {
                        Box(modifier = Modifier.fillMaxWidth()) {
                            Surface(
                                onClick = { levelMenuOpen = true },
                                shape = RoundedCornerShape(12.dp),
                                color = MaterialTheme.colorScheme.surface,
                                border = BorderStroke(1.5.dp, Color(0xFF0B6B8A)),
                                modifier = Modifier.fillMaxWidth(),
                            ) {
                                Row(
                                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 12.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                ) {
                                    Text(
                                        text = selectedLevel,
                                        style = MaterialTheme.typography.bodyMedium.copy(fontSize = 13.sp),
                                        color = Color(0xFF0F172A),
                                    )
                                    Icon(
                                        imageVector = Icons.Filled.ExpandMore,
                                        contentDescription = null,
                                        tint = Color(0xFF475569),
                                        modifier = Modifier.size(18.dp),
                                    )
                                }
                            }
                            DropdownMenu(
                                expanded = levelMenuOpen,
                                onDismissRequest = { levelMenuOpen = false },
                            ) {
                                levels.forEach { (label, depthKey) ->
                                    DropdownMenuItem(
                                        text = { Text(label, style = MaterialTheme.typography.bodyMedium) },
                                        onClick = {
                                            selectedLevel = label
                                            viewModel.selectDepth(depthKey)
                                            levelMenuOpen = false
                                        },
                                    )
                                }
                            }
                        }
                    }
                }
            }

            state.error?.let { AiErrorState(message = it) }

            Button(
                onClick = {
                    com.ravikisan.platform.compose.ui.components.ads.TieredAdGate.runWithAdGate(
                        context = context,
                    ) { viewModel.deepDive() }
                },
                enabled = !state.loading && state.topic.isNotBlank(),
                shape = RoundedCornerShape(14.dp),
                colors = ButtonDefaults.buttonColors(
                    containerColor = amberHeader,
                    contentColor = Color.White,
                ),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(48.dp),
            ) {
                Text(
                    text = if (state.loading) "Explaining…" else "Explain This",
                    style = MaterialTheme.typography.labelLarge.copy(fontSize = 14.sp),
                    fontWeight = FontWeight.Bold,
                )
            }

            if (state.loading) {
                AiLoadingState(label = "Breaking down concept…")
            }

            state.response?.let { response ->
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text(
                        "Concept Explanation",
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.Bold,
                    )
                    OutlinedButton(onClick = { clipboard.setText(AnnotatedString(response.explanation)) }) {
                        Text("Copy")
                    }
                }
                AiBriefingCard(label = "Concept Explainer", content = response.explanation)
            }
        }
    }
}