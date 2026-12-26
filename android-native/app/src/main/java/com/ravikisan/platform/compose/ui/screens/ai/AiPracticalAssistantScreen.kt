package com.ravikisan.platform.compose.ui.screens.ai

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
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
import androidx.compose.material.icons.filled.BookmarkAdd
import androidx.compose.material.icons.filled.ContentCopy
import androidx.compose.material.icons.filled.DeleteOutline
import androidx.compose.material.icons.filled.History
import androidx.compose.material.icons.filled.Science
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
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
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import com.ravikisan.platform.compose.data.repository.AiChatRepository
import com.ravikisan.platform.compose.data.repository.AiToolRequest
import com.ravikisan.platform.compose.navigation.Routes
import com.ravikisan.platform.compose.ui.components.chat.ChatMarkdown
import com.ravikisan.platform.compose.ui.components.common.showEditFeedback
import com.ravikisan.platform.compose.ui.screens.ai.local.AiToolHistoryStore
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.launch
import org.json.JSONArray
import org.json.JSONObject
import javax.inject.Inject

private const val PRACTICAL_TOOL_KEY = "practical_assistant"
private const val PRACTICAL_PREFS = "rn_practical_assistant_history"

private data class PracticalChatMsg(
    val isUser: Boolean,
    val text: String,
    val grade: String,
    val subject: String,
)

private data class PracticalHistoryEntry(
    val id: String,
    val grade: String,
    val subject: String,
    val prompt: String,
    val answer: String,
    val createdAt: Long,
)

private val PRACTICAL_GRADES = listOf("Grade 11", "Grade 12")
private val PRACTICAL_SUBJECTS = listOf("Biology", "Physics", "Chemistry")

private val PRACTICAL_STARTERS = mapOf(
    "Biology" to listOf(
        "Mitosis in onion root tip (aim, slide & viva)",
        "Stomatal frequency & leaf peel observation",
        "Test for starch, protein & reducing sugar",
    ),
    "Physics" to listOf(
        "Vernier Calipers & Screw Gauge zero error",
        "Ohm's Law & Meter Bridge experiment",
        "Focal length of convex lens / concave mirror",
    ),
    "Chemistry" to listOf(
        "Titration: Oxalic acid vs KMnO4",
        "Qualitative salt analysis (acid & basic radicals)",
        "Standard Na2CO3 solution preparation",
    ),
)

@HiltViewModel
class AiPracticalAssistantViewModel @Inject constructor(
    private val repository: AiChatRepository,
) : ViewModel() {
    suspend fun askPractical(
        question: String,
        grade: String,
        subject: String,
        previousAnswer: String?,
    ): Result<String> {
        val prompt = buildString {
            append("You are an NEB (Nepal) $grade $subject Practical Assistant.\n")
            append("Help the student with Aim, Apparatus, Principle/Theory, Procedure, Observation Table, Precautions, and likely Viva Voce questions.\n")
            if (!previousAnswer.isNullOrBlank()) {
                append("\nPrevious context:\n${previousAnswer.take(600)}\n")
            }
            append("\nStudent question: $question")
        }
        return repository.send(
            AiToolRequest(
                message = prompt,
                mode = "practical-assistant",
            ),
        ).map { it.reply.ifBlank { "No answer returned." } }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AiPracticalAssistantScreen(
    onNavigate: (String) -> Unit,
    viewModel: AiPracticalAssistantViewModel = hiltViewModel(),
) {
    val context = LocalContext.current
    val clipboard = LocalClipboardManager.current
    val scope = rememberCoroutineScope()
    val listState = rememberLazyListState()

    var selectedGrade by rememberSaveable { mutableStateOf("Grade 11") }
    var selectedSubject by rememberSaveable { mutableStateOf("Biology") }
    var input by rememberSaveable { mutableStateOf("") }
    var sending by remember { mutableStateOf(false) }
    var showHistory by remember { mutableStateOf(false) }
    val messages = remember { mutableStateListOf<PracticalChatMsg>() }
    var history by remember { mutableStateOf(loadPracticalHistory(context)) }

    LaunchedEffect(Unit) {
        AiToolHistoryStore.pullFromFirestore(context, PRACTICAL_TOOL_KEY, PRACTICAL_PREFS) {
            history = loadPracticalHistory(context)
        }
    }

    fun submit(textOverride: String? = null) {
        val q = (textOverride ?: input).trim()
        if (q.isEmpty() || sending) return
        com.ravikisan.platform.compose.ui.components.ads.TieredAdGate.runWithAdGate(
            context = context,
        ) {
        if (textOverride == null) input = ""
        val prevAnswer = messages.lastOrNull { !it.isUser }?.text
        messages.add(PracticalChatMsg(isUser = true, text = q, grade = selectedGrade, subject = selectedSubject))
        sending = true
        scope.launch {
            val res = viewModel.askPractical(q, selectedGrade, selectedSubject, prevAnswer)
            sending = false
            res.onSuccess { reply ->
                messages.add(PracticalChatMsg(isUser = false, text = reply, grade = selectedGrade, subject = selectedSubject))
                val updated = listOf(
                    PracticalHistoryEntry(
                        id = "${System.currentTimeMillis()}_${q.hashCode()}",
                        grade = selectedGrade,
                        subject = selectedSubject,
                        prompt = q,
                        answer = reply,
                        createdAt = System.currentTimeMillis(),
                    ),
                ) + history.take(49)
                history = updated
                savePracticalHistory(context, updated)
                listState.animateScrollToItem((messages.size - 1).coerceAtLeast(0))
            }.onFailure { err ->
                messages.add(
                    PracticalChatMsg(
                        isUser = false,
                        text = err.message ?: "Could not reach Practical Assistant. Please try again.",
                        grade = selectedGrade,
                        subject = selectedSubject,
                    ),
                )
            }
        }
        }
    }

    if (showHistory) {
        ModalBottomSheet(onDismissRequest = { showHistory = false }) {
            Column(
                Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp, vertical = 8.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                    Text(
                        "Practical History",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold,
                        modifier = Modifier.weight(1f),
                    )
                    if (history.isNotEmpty()) {
                        IconButton(onClick = {
                            history = emptyList()
                            savePracticalHistory(context, emptyList())
                        }) {
                            Icon(Icons.Filled.DeleteOutline, contentDescription = "Clear history", tint = Color(0xFFEF4444))
                        }
                    }
                }
                if (history.isEmpty()) {
                    Text(
                        "No saved practical chats yet.",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        modifier = Modifier.padding(bottom = 24.dp),
                    )
                } else {
                    LazyColumn(
                        Modifier.fillMaxWidth().height(340.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        items(history, key = { it.id }) { item ->
                            Surface(
                                shape = RoundedCornerShape(14.dp),
                                color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.55f),
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clickable {
                                        selectedGrade = item.grade
                                        selectedSubject = item.subject
                                        messages.clear()
                                        messages.add(PracticalChatMsg(true, item.prompt, item.grade, item.subject))
                                        messages.add(PracticalChatMsg(false, item.answer, item.grade, item.subject))
                                        showHistory = false
                                    },
                            ) {
                                Column(Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                    Text(
                                        "${item.grade} · ${item.subject}",
                                        fontSize = 11.sp,
                                        fontWeight = FontWeight.SemiBold,
                                        color = MaterialTheme.colorScheme.primary,
                                    )
                                    Text(item.prompt, fontSize = 13.sp, fontWeight = FontWeight.SemiBold, maxLines = 2)
                                }
                            }
                        }
                    }
                }
                Spacer(Modifier.height(12.dp))
            }
        }
    }

    Column(
        Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
            .imePadding()
            .navigationBarsPadding(),
    ) {
        // Header
        Row(
            Modifier
                .fillMaxWidth()
                .background(Color(0xFF0F766E))
                .padding(horizontal = 8.dp, vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            IconButton(onClick = { onNavigate(Routes.AI_TOOLS) }) {
                Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back", tint = Color.White)
            }
            Icon(Icons.Filled.Science, contentDescription = null, tint = Color.White, modifier = Modifier.size(20.dp))
            Spacer(Modifier.size(8.dp))
            Column(Modifier.weight(1f)) {
                Text("Practical Assistant", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 16.sp)
                Text("Grade 11 & 12 · Bio, Physics & Chem", color = Color.White.copy(alpha = 0.85f), fontSize = 11.sp)
            }
            IconButton(onClick = { showHistory = true }) {
                Icon(Icons.Filled.History, contentDescription = "Practical history", tint = Color.White)
            }
        }

        // Grade & Subject chips
        Row(
            Modifier
                .fillMaxWidth()
                .horizontalScroll(rememberScrollState())
                .padding(horizontal = 14.dp, vertical = 8.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            PRACTICAL_GRADES.forEach { grade ->
                PracticalChip(label = grade, selected = selectedGrade == grade) { selectedGrade = grade }
            }
            PRACTICAL_SUBJECTS.forEach { subj ->
                PracticalChip(label = subj, selected = selectedSubject == subj) { selectedSubject = subj }
            }
        }

        // Chat area
        LazyColumn(
            state = listState,
            modifier = Modifier.weight(1f).fillMaxWidth(),
            contentPadding = PaddingValues(14.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            if (messages.isEmpty()) {
                item {
                    Surface(
                        shape = RoundedCornerShape(16.dp),
                        color = MaterialTheme.colorScheme.surface,
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.6f)),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Text(
                                "$selectedGrade $selectedSubject Practicals",
                                fontWeight = FontWeight.Bold,
                                fontSize = 15.sp,
                            )
                            Text(
                                "Ask about aim, apparatus, readings, observation tables, precautions, or viva questions.",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                            (PRACTICAL_STARTERS[selectedSubject] ?: emptyList()).forEach { starter ->
                                Surface(
                                    shape = RoundedCornerShape(12.dp),
                                    color = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.45f),
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clickable { submit(starter) },
                                ) {
                                    Text(
                                        starter,
                                        fontSize = 12.sp,
                                        fontWeight = FontWeight.Medium,
                                        color = MaterialTheme.colorScheme.primary,
                                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 9.dp),
                                    )
                                }
                            }
                        }
                    }
                }
            }

            items(messages) { msg ->
                Row(
                    Modifier.fillMaxWidth(),
                    horizontalArrangement = if (msg.isUser) Arrangement.End else Arrangement.Start,
                ) {
                    Surface(
                        shape = RoundedCornerShape(16.dp),
                        color = if (msg.isUser) Color(0xFF0F766E) else MaterialTheme.colorScheme.surface,
                        border = if (msg.isUser) null else BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.6f)),
                        modifier = Modifier.widthIn(max = 320.dp),
                    ) {
                        Column(Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            if (msg.isUser) {
                                Text(msg.text, color = Color.White, fontSize = 13.sp)
                            } else {
                                ChatMarkdown(msg.text)
                                Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                                    Icon(
                                        Icons.Filled.ContentCopy,
                                        contentDescription = "Copy",
                                        tint = MaterialTheme.colorScheme.onSurfaceVariant,
                                        modifier = Modifier
                                            .size(16.dp)
                                            .clickable {
                                                clipboard.setText(AnnotatedString(msg.text))
                                                context.showEditFeedback("Copied")
                                            },
                                    )
                                    Icon(
                                        Icons.Filled.BookmarkAdd,
                                        contentDescription = "Save response",
                                        tint = MaterialTheme.colorScheme.primary,
                                        modifier = Modifier
                                            .size(16.dp)
                                            .clickable {
                                                val prevPrompt = messages.lastOrNull { it.isUser }?.text ?: "${msg.grade} ${msg.subject} Practical"
                                                SavedAiResponsesStore.save(
                                                    context = context,
                                                    tool = "Practical Assistant",
                                                    subject = "${msg.grade} ${msg.subject}",
                                                    title = prevPrompt,
                                                    content = msg.text,
                                                )
                                                // Mirror the saved turn into the shared
                                                // rn_practical_assistant_history bucket so it
                                                // also appears in Saved AI Responses screen.
                                                runCatching {
                                                    val entry = JSONObject().apply {
                                                        put("id", "${System.currentTimeMillis()}_${msg.text.hashCode()}")
                                                        put("prompt", prevPrompt)
                                                        put("answer", msg.text)
                                                        put("subject", "${msg.grade} ${msg.subject}")
                                                        put("createdAt", System.currentTimeMillis())
                                                    }
                                                    val existing = AiToolHistoryStore.readLocal(context, PRACTICAL_PREFS)
                                                    val arr = try {
                                                        JSONArray(existing)
                                                    } catch (_: Exception) {
                                                        JSONArray()
                                                    }
                                                    val updated = JSONArray()
                                                    updated.put(entry)
                                                    var i = 0
                                                    while (i < arr.length() && updated.length() < 100) {
                                                        updated.put(arr.get(i))
                                                        i++
                                                    }
                                                    AiToolHistoryStore.writeAndSync(
                                                        context = context,
                                                        toolKey = PRACTICAL_TOOL_KEY,
                                                        legacyPrefsName = PRACTICAL_PREFS,
                                                        entriesJson = updated.toString(),
                                                    )
                                                }
                                                context.showEditFeedback("Saved to AI Responses")
                                            },
                                    )
                                }
                            }
                        }
                    }
                }
            }

            if (sending) {
                item {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        CircularProgressIndicator(Modifier.size(16.dp), strokeWidth = 2.dp)
                        Text("Preparing practical guide...", fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
            }
        }

        // Input bar
        Surface(
            color = MaterialTheme.colorScheme.surface,
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.5f)),
            modifier = Modifier.fillMaxWidth(),
        ) {
            Row(
                Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 12.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                Box(
                    Modifier
                        .weight(1f)
                        .clip(RoundedCornerShape(24.dp))
                        .background(MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.6f))
                        .padding(horizontal = 14.dp, vertical = 10.dp),
                ) {
                    if (input.isEmpty()) {
                        Text(
                            "Ask $selectedGrade $selectedSubject practical...",
                            fontSize = 13.sp,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                    BasicTextField(
                        value = input,
                        onValueChange = { input = it },
                        textStyle = TextStyle(
                            color = MaterialTheme.colorScheme.onSurface,
                            fontSize = 13.sp,
                        ),
                        cursorBrush = SolidColor(MaterialTheme.colorScheme.primary),
                        modifier = Modifier.fillMaxWidth(),
                    )
                }
                Box(
                    Modifier
                        .size(40.dp)
                        .clip(CircleShape)
                        .background(if (input.isNotBlank() && !sending) Color(0xFF0F766E) else MaterialTheme.colorScheme.surfaceVariant)
                        .clickable(enabled = input.isNotBlank() && !sending) { submit() },
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        Icons.AutoMirrored.Filled.Send,
                        contentDescription = "Send",
                        tint = if (input.isNotBlank() && !sending) Color.White else MaterialTheme.colorScheme.onSurfaceVariant,
                        modifier = Modifier.size(18.dp),
                    )
                }
            }
        }
    }
}

@Composable
private fun PracticalChip(label: String, selected: Boolean, onClick: () -> Unit) {
    Surface(
        shape = RoundedCornerShape(50),
        color = if (selected) Color(0xFF0F766E) else MaterialTheme.colorScheme.surface,
        border = if (selected) null else BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.7f)),
        modifier = Modifier
            .clip(RoundedCornerShape(50))
            .clickable(onClick = onClick),
    ) {
        Text(
            label,
            fontSize = 12.sp,
            fontWeight = FontWeight.SemiBold,
            color = if (selected) Color.White else MaterialTheme.colorScheme.onSurface,
            modifier = Modifier.padding(horizontal = 12.dp, vertical = 7.dp),
        )
    }
}

private fun loadPracticalHistory(context: android.content.Context): List<PracticalHistoryEntry> {
    val raw = AiToolHistoryStore.readLocal(context, PRACTICAL_PREFS)
    val list = mutableListOf<PracticalHistoryEntry>()
    runCatching {
        val arr = JSONArray(raw)
        for (i in 0 until arr.length()) {
            val o = arr.optJSONObject(i) ?: continue
            list.add(
                PracticalHistoryEntry(
                    id = o.optString("id"),
                    grade = o.optString("grade", "Grade 11"),
                    subject = o.optString("subject", "Biology"),
                    prompt = o.optString("prompt", ""),
                    answer = o.optString("answer", ""),
                    createdAt = o.optLong("createdAt", System.currentTimeMillis()),
                ),
            )
        }
    }
    return list
}

private fun savePracticalHistory(context: android.content.Context, items: List<PracticalHistoryEntry>) {
    val arr = JSONArray()
    items.forEach { item ->
        arr.put(
            JSONObject().apply {
                put("id", item.id)
                put("grade", item.grade)
                put("subject", item.subject)
                put("prompt", item.prompt)
                put("answer", item.answer)
                put("createdAt", item.createdAt)
            },
        )
    }
    AiToolHistoryStore.writeAndSync(context, PRACTICAL_TOOL_KEY, PRACTICAL_PREFS, arr.toString())
}
