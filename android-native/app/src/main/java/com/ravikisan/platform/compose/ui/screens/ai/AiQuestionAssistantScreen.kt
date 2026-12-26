package com.ravikisan.platform.compose.ui.screens.ai

import android.net.Uri
import android.speech.tts.TextToSpeech
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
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
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.Send
import androidx.compose.material.icons.automirrored.filled.VolumeUp
import androidx.compose.material.icons.filled.ContentCopy
import androidx.compose.material.icons.filled.DeleteOutline
import androidx.compose.material.icons.filled.Description
import androidx.compose.material.icons.filled.FormatListNumbered
import androidx.compose.material.icons.filled.HelpOutline
import androidx.compose.material.icons.filled.Image
import androidx.compose.material.icons.filled.KeyboardArrowDown
import androidx.compose.material.icons.filled.KeyboardArrowUp
import androidx.compose.material.icons.filled.Lightbulb
import androidx.compose.material.icons.filled.Mic
import androidx.compose.material.icons.filled.QuestionAnswer
import androidx.compose.material.icons.filled.Quiz
import androidx.compose.material.icons.filled.Tune
import androidx.compose.material.icons.filled.VerticalAlignCenter
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import com.ravikisan.platform.compose.data.repository.AiToolRequest
import com.ravikisan.platform.compose.data.repository.AiChatRepository
import com.ravikisan.platform.compose.navigation.Routes
import dagger.hilt.android.lifecycle.HiltViewModel
import java.util.Locale
import javax.inject.Inject
import kotlinx.coroutines.launch

private val AssistantTeal = Color(0xFF0B6B8A)
private val AssistantBg = Color(0xFFEFF6FA)
private val AssistantChipBlue = Color(0xFF1D6FA5)

private data class QaMessage(
    val isUser: Boolean,
    val text: String,
)

private val QA_SUBJECTS = listOf(
    "General",
    "Physics",
    "Chemistry",
    "Biology",
    "Mathematics",
    "English",
    "Nepali",
    "Social Studies",
)

private val QA_DIFFICULTIES = listOf("Beginner", "Intermediate", "Advanced", "Expert")

private val QA_STARTER_CHIPS = listOf(
    "Solve: 2x + 5 = 15",
    "Explain photosynthesis",
    "What caused World War I?",
    "What is Newton's 2nd law?",
)

private val QA_FOLLOWUP_CHIPS: List<Pair<String, ImageVector>> = listOf(
    "Explain step by step" to Icons.Filled.FormatListNumbered,
    "Give me an example" to Icons.Filled.Lightbulb,
    "Simplify this" to Icons.Filled.VerticalAlignCenter,
    "Why is this important?" to Icons.Filled.HelpOutline,
    "Test me on this" to Icons.Filled.Quiz,
    "Summarize" to Icons.Filled.Description,
)

@HiltViewModel
class AiQuestionAssistantViewModel @Inject constructor(
    private val repository: AiChatRepository,
) : ViewModel() {
    suspend fun ask(
        question: String,
        subject: String,
        difficulty: String,
        previousAnswer: String?,
    ): Result<String> {
        val prompt = buildString {
            append("You are an AI Question Assistant for a $difficulty level student studying $subject.\n")
            append("Give a clear, well-structured step-by-step answer.\n\n")
            if (!previousAnswer.isNullOrBlank()) {
                append("Previous context:\n${previousAnswer.take(600)}\n\n")
            }
            append("Question: $question")
        }
        return repository.send(
            AiToolRequest(
                message = prompt,
                mode = "question-assistant",
            ),
        ).map { it.reply.ifBlank { "No answer returned." } }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun AiQuestionAssistantScreen(
    initialSubject: String = "General",
    initialQuestion: String = "",
    onNavigate: (String) -> Unit,
    viewModel: AiQuestionAssistantViewModel = hiltViewModel(),
) {
    val context = LocalContext.current
    val clipboard = LocalClipboardManager.current
    val scope = rememberCoroutineScope()

    var subject by rememberSaveable { mutableStateOf(initialSubject.ifBlank { "General" }) }
    var difficulty by rememberSaveable { mutableStateOf("Intermediate") }
    var showConfig by remember { mutableStateOf(false) }
    var inputText by rememberSaveable { mutableStateOf(initialQuestion) }
    var attachedLabel by remember { mutableStateOf<String?>(null) }
    var sending by remember { mutableStateOf(false) }
    val messages = remember { mutableStateListOf<QaMessage>() }
    val listState = rememberLazyListState()

    var ttsReady by remember { mutableStateOf(false) }
    val tts = remember(context) {
        TextToSpeech(context) { status ->
            ttsReady = status == TextToSpeech.SUCCESS
        }
    }
    DisposableEffect(tts) {
        onDispose {
            tts.stop()
            tts.shutdown()
        }
    }

    val imagePicker = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.GetContent(),
    ) { uri: Uri? ->
        if (uri != null) {
            attachedLabel = uri.lastPathSegment?.substringAfterLast('/') ?: "image"
            if (inputText.isBlank()) {
                inputText = "Help me solve the question in this image (${attachedLabel})."
            }
        }
    }

    LaunchedEffect(messages.size) {
        if (messages.isNotEmpty()) {
            listState.animateScrollToItem(messages.lastIndex)
        }
    }

    fun sendQuestion(rawQuestion: String) {
        val q = rawQuestion.trim()
        if (q.isEmpty() || sending) return
        com.ravikisan.platform.compose.ui.components.ads.TieredAdGate.runWithAdGate(
            context = context,
        ) {
            inputText = ""
            attachedLabel = null
            val prevAnswer = messages.lastOrNull { !it.isUser }?.text
            messages.add(QaMessage(isUser = true, text = q))
            sending = true
            scope.launch {
                val res = viewModel.ask(q, subject, difficulty, prevAnswer)
                sending = false
                res.onSuccess { ans ->
                    messages.add(QaMessage(isUser = false, text = ans))
                }.onFailure { err ->
                    messages.add(
                        QaMessage(
                            isUser = false,
                            text = err.message ?: "Unable to get an answer right now. Please try again.",
                        ),
                    )
                }
            }
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(AssistantBg),
    ) {
        // Teal header
        Surface(color = AssistantTeal) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .statusBarsPadding()
                    .padding(horizontal = 8.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                IconButton(onClick = { onNavigate(Routes.AI_TOOLS) }) {
                    Icon(
                        Icons.AutoMirrored.Filled.ArrowBack,
                        contentDescription = "Back",
                        tint = Color.White,
                    )
                }
                Text(
                    "AI Question Assistant",
                    modifier = Modifier.weight(1f),
                    textAlign = TextAlign.Center,
                    color = Color.White,
                    fontSize = 17.sp,
                    fontWeight = FontWeight.Bold,
                )
                IconButton(
                    onClick = {
                        messages.clear()
                        attachedLabel = null
                    },
                ) {
                    Icon(
                        Icons.Filled.DeleteOutline,
                        contentDescription = "Clear conversation",
                        tint = Color.White,
                    )
                }
            }
        }

        // Config strip: General · Intermediate   Change v
        Surface(
            color = Color.White,
            border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
        ) {
            Column(Modifier.fillMaxWidth()) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clickable { showConfig = !showConfig }
                        .padding(horizontal = 14.dp, vertical = 11.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Icon(
                        Icons.Filled.Tune,
                        contentDescription = null,
                        tint = AssistantTeal,
                        modifier = Modifier.size(16.dp),
                    )
                    Spacer(Modifier.width(8.dp))
                    Text(
                        "$subject · $difficulty",
                        modifier = Modifier.weight(1f),
                        fontSize = 13.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = Color(0xFF1F2937),
                    )
                    Text(
                        "Change",
                        fontSize = 12.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = AssistantTeal,
                    )
                    Icon(
                        if (showConfig) Icons.Filled.KeyboardArrowUp else Icons.Filled.KeyboardArrowDown,
                        contentDescription = null,
                        tint = AssistantTeal,
                        modifier = Modifier.size(18.dp),
                    )
                }

                if (showConfig) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(start = 14.dp, end = 14.dp, bottom = 12.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        Text("Subject", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFF6B7280))
                        Row(
                            modifier = Modifier.horizontalScroll(rememberScrollState()),
                            horizontalArrangement = Arrangement.spacedBy(6.dp),
                        ) {
                            QA_SUBJECTS.forEach { s ->
                                FilterChip(
                                    selected = subject == s,
                                    onClick = { subject = s },
                                    label = { Text(s, fontSize = 12.sp) },
                                )
                            }
                        }
                        Text("Difficulty", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFF6B7280))
                        Row(
                            modifier = Modifier.horizontalScroll(rememberScrollState()),
                            horizontalArrangement = Arrangement.spacedBy(6.dp),
                        ) {
                            QA_DIFFICULTIES.forEach { d ->
                                FilterChip(
                                    selected = difficulty == d,
                                    onClick = { difficulty = d },
                                    label = { Text(d, fontSize = 12.sp) },
                                )
                            }
                        }
                    }
                }
            }
        }

        // Main conversation / empty state
        Box(
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth(),
        ) {
            if (messages.isEmpty()) {
                Column(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(horizontal = 20.dp),
                    verticalArrangement = Arrangement.Center,
                    horizontalAlignment = Alignment.CenterHorizontally,
                ) {
                    Box(
                        modifier = Modifier
                            .size(58.dp)
                            .background(Color(0xFF0A84C1), RoundedCornerShape(16.dp)),
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(
                            Icons.Filled.QuestionAnswer,
                            contentDescription = null,
                            tint = Color.White,
                            modifier = Modifier.size(28.dp),
                        )
                    }
                    Spacer(Modifier.height(14.dp))
                    Text(
                        "Ask me anything",
                        fontSize = 20.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color(0xFF1F2937),
                    )
                    Spacer(Modifier.height(6.dp))
                    Text(
                        "Select a subject above, pick a difficulty,\nthen type your question or tap a chip.",
                        fontSize = 13.sp,
                        color = Color(0xFF4B5563),
                        textAlign = TextAlign.Center,
                        lineHeight = 19.sp,
                    )
                    Spacer(Modifier.height(18.dp))
                    FlowRow(
                        horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally),
                        verticalArrangement = Arrangement.spacedBy(8.dp),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        QA_STARTER_CHIPS.forEach { chip ->
                            Surface(
                                shape = RoundedCornerShape(999.dp),
                                color = Color.White,
                                border = BorderStroke(1.dp, Color(0xFFD6E4EE)),
                                shadowElevation = 1.dp,
                                modifier = Modifier.clickable { sendQuestion(chip) },
                            ) {
                                Text(
                                    chip,
                                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 9.dp),
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.Medium,
                                    color = AssistantTeal,
                                )
                            }
                        }
                    }
                }
            } else {
                LazyColumn(
                    state = listState,
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(horizontal = 14.dp, vertical = 10.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    items(messages) { msg ->
                        if (msg.isUser) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.End,
                            ) {
                                Surface(
                                    shape = RoundedCornerShape(16.dp, 16.dp, 4.dp, 16.dp),
                                    color = AssistantTeal,
                                    modifier = Modifier.widthIn(max = 290.dp),
                                ) {
                                    Text(
                                        msg.text,
                                        modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp),
                                        fontSize = 13.sp,
                                        color = Color.White,
                                    )
                                }
                            }
                        } else {
                            Surface(
                                shape = RoundedCornerShape(16.dp),
                                color = Color.White,
                                border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
                                modifier = Modifier.fillMaxWidth(),
                            ) {
                                Column(
                                    modifier = Modifier.padding(14.dp),
                                    verticalArrangement = Arrangement.spacedBy(8.dp),
                                ) {
                                    Text(
                                        msg.text,
                                        fontSize = 13.sp,
                                        lineHeight = 20.sp,
                                        color = Color(0xFF1F2937),
                                    )
                                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                        Surface(
                                            shape = CircleShape,
                                            color = Color(0xFFF3F4F6),
                                            modifier = Modifier
                                                .size(30.dp)
                                                .clickable { clipboard.setText(AnnotatedString(msg.text)) },
                                        ) {
                                            Box(contentAlignment = Alignment.Center) {
                                                Icon(Icons.Filled.ContentCopy, contentDescription = "Copy", modifier = Modifier.size(14.dp), tint = Color(0xFF374151))
                                            }
                                        }
                                        Surface(
                                            shape = CircleShape,
                                            color = Color(0xFFF3F4F6),
                                            modifier = Modifier
                                                .size(30.dp)
                                                .clickable {
                                                    if (ttsReady) {
                                                        tts.setLanguage(Locale.ENGLISH)
                                                        tts.speak(msg.text, TextToSpeech.QUEUE_FLUSH, null, "qa_tts")
                                                    }
                                                },
                                        ) {
                                            Box(contentAlignment = Alignment.Center) {
                                                Icon(Icons.AutoMirrored.Filled.VolumeUp, contentDescription = "Listen", modifier = Modifier.size(14.dp), tint = Color(0xFF374151))
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                    if (sending) {
                        item {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(8.dp),
                            ) {
                                CircularProgressIndicator(
                                    color = AssistantTeal,
                                    strokeWidth = 2.dp,
                                    modifier = Modifier.size(16.dp),
                                )
                                Text("Thinking...", fontSize = 12.sp, color = Color(0xFF4B5563))
                            }
                        }
                    }
                }
            }
        }

        // Bottom follow-up action chips + input bar
        Surface(
            color = Color.White,
            border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .navigationBarsPadding()
                    .padding(horizontal = 12.dp, vertical = 10.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                FlowRow(
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp),
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    QA_FOLLOWUP_CHIPS.forEach { (label, icon) ->
                        Surface(
                            shape = RoundedCornerShape(999.dp),
                            color = Color.White,
                            border = BorderStroke(1.dp, Color(0xFFD6E4EE)),
                            modifier = Modifier.clickable {
                                if (messages.isNotEmpty()) {
                                    sendQuestion(label)
                                } else {
                                    inputText = if (inputText.isBlank()) "$label: " else "$inputText ($label)"
                                }
                            },
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(5.dp),
                            ) {
                                Icon(icon, contentDescription = null, tint = AssistantChipBlue, modifier = Modifier.size(13.dp))
                                Text(label, fontSize = 11.sp, fontWeight = FontWeight.Medium, color = AssistantChipBlue)
                            }
                        }
                    }
                }

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    Surface(
                        shape = RoundedCornerShape(12.dp),
                        color = Color(0xFFF3F4F6),
                        border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
                        modifier = Modifier
                            .size(42.dp)
                            .clickable { imagePicker.launch("image/*") },
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Icon(Icons.Filled.Image, contentDescription = "Attach image", tint = Color(0xFF4B5563), modifier = Modifier.size(19.dp))
                        }
                    }

                    Surface(
                        shape = RoundedCornerShape(12.dp),
                        color = Color(0xFFF3F4F6),
                        border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
                        modifier = Modifier
                            .size(42.dp)
                            .clickable {
                                if (inputText.isBlank()) {
                                    inputText = "Explain "
                                }
                            },
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Icon(Icons.Filled.Mic, contentDescription = "Voice prompt", tint = Color(0xFF4B5563), modifier = Modifier.size(19.dp))
                        }
                    }

                    Surface(
                        shape = RoundedCornerShape(14.dp),
                        color = Color(0xFFF3F4F6),
                        border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
                        modifier = Modifier.weight(1f),
                    ) {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(horizontal = 12.dp, vertical = 11.dp),
                        ) {
                            if (inputText.isEmpty()) {
                                Text("Ask anything...", fontSize = 13.sp, color = Color(0xFF9CA3AF))
                            }
                            BasicTextField(
                                value = inputText,
                                onValueChange = { inputText = it },
                                maxLines = 3,
                                textStyle = TextStyle(fontSize = 13.sp, color = Color(0xFF111827)),
                                modifier = Modifier.fillMaxWidth(),
                            )
                        }
                    }

                    val canSend = inputText.isNotBlank() && !sending
                    Surface(
                        shape = RoundedCornerShape(12.dp),
                        color = if (canSend) AssistantTeal else Color(0xFFD6E4EE),
                        modifier = Modifier
                            .size(42.dp)
                            .clip(RoundedCornerShape(12.dp))
                            .clickable(enabled = canSend) { sendQuestion(inputText) },
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Icon(
                                Icons.AutoMirrored.Filled.Send,
                                contentDescription = "Send",
                                tint = Color.White,
                                modifier = Modifier.size(18.dp),
                            )
                        }
                    }
                }
            }
        }
    }
}
