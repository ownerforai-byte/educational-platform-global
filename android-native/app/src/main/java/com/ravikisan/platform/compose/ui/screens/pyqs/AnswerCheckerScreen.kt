package com.ravikisan.platform.compose.ui.screens.pyqs

import android.content.Context
import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.Notes
import androidx.compose.material.icons.filled.AddPhotoAlternate
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.DownloadDone
import androidx.compose.material.icons.filled.EditNote
import androidx.compose.material.icons.filled.HelpOutline
import androidx.compose.material.icons.filled.History
import androidx.compose.material.icons.filled.KeyboardArrowDown
import androidx.compose.material.icons.filled.KeyboardArrowUp
import androidx.compose.material.icons.filled.Tune
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import com.ravikisan.platform.compose.ui.components.chat.ChatMarkdown
import com.ravikisan.platform.compose.ui.screens.ai.local.AiToolHistoryStore
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import org.json.JSONArray
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

private val AcTeal = Color(0xFF0B6B8A)
private val AcEmerald = Color(0xFF059669)
private val AcBlueSoft = Color(0xFFEFF6FA)
private val AcGreenSoft = Color(0xFFECFDF5)

private data class AnswerCheckHistoryEntry(
    val id: String,
    val subject: String,
    val marks: String,
    val question: String,
    val studentAnswer: String,
    val feedback: String,
    val timestamp: Long,
)

private fun parseAnswerCheckHistory(raw: String): List<AnswerCheckHistoryEntry> = runCatching {
    val arr = JSONArray(raw)
    List(arr.length()) { i ->
        val o = arr.getJSONObject(i)
        AnswerCheckHistoryEntry(
            id = o.optString("id"),
            subject = o.optString("subject", "Biology"),
            marks = o.optString("marks", "5"),
            question = o.optString("question"),
            studentAnswer = o.optString("studentAnswer"),
            feedback = o.optString("feedback"),
            timestamp = o.optLong("timestamp", 0L),
        )
    }
}.getOrDefault(emptyList())

private fun loadAnswerCheckHistory(context: Context): List<AnswerCheckHistoryEntry> =
    parseAnswerCheckHistory(AiToolHistoryStore.readLocal(context, "rn_answer_checker_history"))

private fun saveAnswerCheckHistory(context: Context, entries: List<AnswerCheckHistoryEntry>) {
    val arr = JSONArray()
    entries.take(30).forEach { e ->
        arr.put(
            JSONObject().apply {
                put("id", e.id)
                put("subject", e.subject)
                put("marks", e.marks)
                put("question", e.question)
                put("studentAnswer", e.studentAnswer)
                put("feedback", e.feedback)
                put("timestamp", e.timestamp)
            },
        )
    }
    AiToolHistoryStore.writeAndSync(context, "answer_checker", "rn_answer_checker_history", arr.toString())
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AnswerCheckerScreen(
    initialSubject: String = "Biology",
    initialGradeSlug: String = "class-11-notes",
    initialQuestion: String = "",
    onBack: () -> Unit,
    model: PaperStudioModel = hiltViewModel(),
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()

    var questionText by rememberSaveable { mutableStateOf(initialQuestion) }
    var answerText by rememberSaveable { mutableStateOf("") }
    var questionImageName by rememberSaveable { mutableStateOf<String?>(null) }
    var answerImageName by rememberSaveable { mutableStateOf<String?>(null) }
    var loadingGallery by remember { mutableStateOf(false) }

    var subject by rememberSaveable { mutableStateOf(initialSubject.ifBlank { "Biology" }) }
    var marks by rememberSaveable { mutableStateOf("5") }
    var customizeOpen by remember { mutableStateOf(false) }

    var showHistory by rememberSaveable { mutableStateOf(false) }
    var showImportSheet by remember { mutableStateOf(false) }
    var checking by remember { mutableStateOf(false) }
    var feedbackOutput by remember { mutableStateOf("") }
    var history by remember { mutableStateOf(loadAnswerCheckHistory(context)) }
    var bankQuestions by remember { mutableStateOf<List<String>>(emptyList()) }

    LaunchedEffect(Unit) {
        AiToolHistoryStore.pullFromFirestore(context, "answer_checker", "rn_answer_checker_history") { cloudJson ->
            history = parseAnswerCheckHistory(cloudJson)
        }
    }

    LaunchedEffect(initialGradeSlug, subject) {
        val loadedBank = paperLoad { model.loadBank(initialGradeSlug, subject.lowercase()) }
        bankQuestions = loadedBank?.pyqs
            ?.flatMap { it.questions }
            ?.map { it.question }
            ?.take(25)
            .orEmpty()
    }

    val questionImagePicker = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.PickVisualMedia(),
    ) { uri: Uri? ->
        if (uri != null) {
            questionImageName = uri.lastPathSegment?.substringAfterLast('/') ?: "question_image.jpg"
        }
    }

    val answerImagePicker = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.PickVisualMedia(),
    ) { uri: Uri? ->
        if (uri != null) {
            answerImageName = uri.lastPathSegment?.substringAfterLast('/') ?: "answer_image.jpg"
        }
    }

    val headerGradient = Brush.horizontalGradient(listOf(AcTeal, AcEmerald))

    if (showHistory) {
        val fmt = remember { SimpleDateFormat("MMM d, HH:mm", Locale.getDefault()) }
        Column(Modifier.fillMaxSize().background(Color(0xFFF6F8FA))) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(headerGradient)
                    .statusBarsPadding()
                    .padding(horizontal = 8.dp, vertical = 12.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                IconButton(onClick = { showHistory = false }) {
                    Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back", tint = Color.White)
                }
                Text(
                    "Answer Checker History",
                    modifier = Modifier.weight(1f),
                    fontSize = 16.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color.White,
                )
                if (history.isNotEmpty()) {
                    TextButton(
                        onClick = {
                            history = emptyList()
                            saveAnswerCheckHistory(context, emptyList())
                        },
                    ) {
                        Text("Clear", color = Color.White, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                    }
                }
            }
            if (history.isEmpty()) {
                Box(Modifier.fillMaxSize().padding(24.dp), contentAlignment = Alignment.Center) {
                    Text("No checked answers yet.", fontSize = 13.sp, color = Color(0xFF6B7280))
                }
            } else {
                LazyColumn(
                    modifier = Modifier.fillMaxSize().padding(14.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    items(history, key = { it.id }) { entry ->
                        Surface(
                            shape = RoundedCornerShape(14.dp),
                            color = Color.White,
                            border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable {
                                    subject = entry.subject
                                    marks = entry.marks
                                    questionText = entry.question
                                    answerText = entry.studentAnswer
                                    feedbackOutput = entry.feedback
                                    showHistory = false
                                },
                        ) {
                            Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                    Text("${entry.subject} · ${entry.marks} marks", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = AcTeal)
                                    Text(fmt.format(Date(entry.timestamp)), fontSize = 11.sp, color = Color(0xFF6B7280))
                                }
                                Text(entry.question, fontSize = 12.sp, fontWeight = FontWeight.SemiBold, maxLines = 2, overflow = TextOverflow.Ellipsis)
                                Text(entry.feedback, fontSize = 12.sp, color = Color(0xFF4B5563), maxLines = 2, overflow = TextOverflow.Ellipsis)
                            }
                        }
                    }
                }
            }
        }
        return
    }

    if (showImportSheet) {
        val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
        ModalBottomSheet(
            onDismissRequest = { showImportSheet = false },
            sheetState = sheetState,
            containerColor = Color.White,
        ) {
            Column(
                modifier = Modifier.fillMaxWidth().padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                Text("Import Question ($subject)", fontSize = 16.sp, fontWeight = FontWeight.Bold)
                if (bankQuestions.isEmpty()) {
                    Text("No cached past paper questions found for $subject.", fontSize = 13.sp, color = Color(0xFF6B7280))
                } else {
                    LazyColumn(Modifier.fillMaxWidth().height(320.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        items(bankQuestions) { q ->
                            Surface(
                                shape = RoundedCornerShape(12.dp),
                                color = Color(0xFFF9FAFB),
                                border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clickable {
                                        questionText = q
                                        showImportSheet = false
                                    },
                            ) {
                                Text(q, modifier = Modifier.padding(12.dp), fontSize = 12.sp, maxLines = 3, overflow = TextOverflow.Ellipsis)
                            }
                        }
                    }
                }
                Spacer(Modifier.height(14.dp))
            }
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFF2FBF7)),
    ) {
        // Teal -> Emerald Header
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .background(headerGradient)
                .statusBarsPadding()
                .padding(horizontal = 12.dp, vertical = 14.dp),
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Surface(
                    onClick = onBack,
                    shape = RoundedCornerShape(12.dp),
                    color = Color.White.copy(alpha = 0.16f),
                    border = BorderStroke(1.dp, Color.White.copy(alpha = 0.30f)),
                    modifier = Modifier.size(38.dp),
                ) {
                    Box(contentAlignment = Alignment.Center) {
                        Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back", tint = Color.White, modifier = Modifier.size(18.dp))
                    }
                }
                Spacer(Modifier.weight(1f))
                IconButton(onClick = { showHistory = true }) {
                    Icon(Icons.Filled.History, contentDescription = "History", tint = Color.White)
                }
                IconButton(onClick = { customizeOpen = !customizeOpen }) {
                    Icon(Icons.AutoMirrored.Filled.Notes, contentDescription = "Options", tint = Color.White)
                }
            }

            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(top = 48.dp, start = 44.dp, end = 12.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                Surface(
                    shape = RoundedCornerShape(12.dp),
                    color = Color.White.copy(alpha = 0.20f),
                    modifier = Modifier.size(38.dp),
                ) {
                    Box(contentAlignment = Alignment.Center) {
                        Icon(Icons.Filled.EditNote, contentDescription = null, tint = Color.White, modifier = Modifier.size(20.dp))
                    }
                }
                Column {
                    Text("Answer Checker", fontSize = 18.sp, fontWeight = FontWeight.Bold, color = Color.White)
                    Text(
                        "SEE / NEB AI Marking · Marking Scheme",
                        fontSize = 12.sp,
                        color = Color.White.copy(alpha = 0.88f),
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                    )
                }
            }
        }

        Column(
            modifier = Modifier
                .fillMaxSize()
                .verticalScroll(rememberScrollState())
                .padding(14.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            if (loadingGallery) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    CircularProgressIndicator(color = AcTeal, strokeWidth = 2.dp, modifier = Modifier.size(16.dp))
                    Text("Opening gallery…", fontSize = 12.sp, color = AcTeal)
                }
            }

            // Question Input Card
            Surface(
                shape = RoundedCornerShape(18.dp),
                color = Color.White,
                border = BorderStroke(1.dp, Color(0xFFD6E4EE)),
            ) {
                Column(
                    modifier = Modifier.fillMaxWidth().padding(14.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Box(
                            modifier = Modifier.size(28.dp).background(AcBlueSoft, CircleShape),
                            contentAlignment = Alignment.Center,
                        ) {
                            Icon(Icons.Filled.HelpOutline, contentDescription = null, tint = AcTeal, modifier = Modifier.size(16.dp))
                        }
                        Spacer(Modifier.width(8.dp))
                        Text("Question", modifier = Modifier.weight(1f), fontSize = 15.sp, fontWeight = FontWeight.Bold, color = AcTeal)
                        Surface(
                            onClick = {
                                scope.launch {
                                    loadingGallery = true
                                    delay(350)
                                    loadingGallery = false
                                    questionImagePicker.launch(
                                        PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly),
                                    )
                                }
                            },
                            shape = RoundedCornerShape(999.dp),
                            color = AcBlueSoft,
                            border = BorderStroke(1.dp, AcTeal.copy(alpha = 0.25f)),
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(4.dp),
                            ) {
                                Icon(Icons.Filled.AddPhotoAlternate, contentDescription = "Attach image", tint = AcTeal, modifier = Modifier.size(14.dp))
                                Text("Image", fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = AcTeal)
                            }
                        }
                    }

                    questionImageName?.let { img ->
                        Text("Attached: $img", fontSize = 11.sp, color = AcTeal, fontWeight = FontWeight.Medium)
                    }

                    OutlinedTextField(
                        value = questionText,
                        onValueChange = { questionText = it },
                        placeholder = { Text("Type the question here, or attach an image of it...", fontSize = 13.sp) },
                        minLines = 3,
                        shape = RoundedCornerShape(14.dp),
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedBorderColor = AcTeal,
                            unfocusedBorderColor = Color(0xFFE5E7EB),
                            focusedContainerColor = Color(0xFFF3F6F9),
                            unfocusedContainerColor = Color(0xFFF3F6F9),
                        ),
                        modifier = Modifier.fillMaxWidth(),
                    )
                }
            }

            // Import question from chapter / past paper
            Surface(
                onClick = { showImportSheet = true },
                shape = RoundedCornerShape(14.dp),
                color = AcBlueSoft,
                border = BorderStroke(1.dp, AcTeal.copy(alpha = 0.25f)),
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 11.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    Icon(Icons.Filled.DownloadDone, contentDescription = null, tint = AcTeal, modifier = Modifier.size(16.dp))
                    Text(
                        "Import question from chapter / past paper",
                        fontSize = 12.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = AcTeal,
                    )
                }
            }

            // Your Answer Card
            Surface(
                shape = RoundedCornerShape(18.dp),
                color = Color.White,
                border = BorderStroke(1.dp, Color(0xFFD1FAE5)),
            ) {
                Column(
                    modifier = Modifier.fillMaxWidth().padding(14.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Box(
                            modifier = Modifier.size(28.dp).background(AcGreenSoft, CircleShape),
                            contentAlignment = Alignment.Center,
                        ) {
                            Icon(Icons.Filled.EditNote, contentDescription = null, tint = AcEmerald, modifier = Modifier.size(16.dp))
                        }
                        Spacer(Modifier.width(8.dp))
                        Text("Your Answer", modifier = Modifier.weight(1f), fontSize = 15.sp, fontWeight = FontWeight.Bold, color = AcEmerald)
                        Surface(
                            onClick = {
                                scope.launch {
                                    loadingGallery = true
                                    delay(350)
                                    loadingGallery = false
                                    answerImagePicker.launch(
                                        PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly),
                                    )
                                }
                            },
                            shape = RoundedCornerShape(999.dp),
                            color = AcGreenSoft,
                            border = BorderStroke(1.dp, AcEmerald.copy(alpha = 0.25f)),
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(4.dp),
                            ) {
                                Icon(Icons.Filled.AddPhotoAlternate, contentDescription = "Attach answer image", tint = AcEmerald, modifier = Modifier.size(14.dp))
                                Text("Image", fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = AcEmerald)
                            }
                        }
                    }

                    answerImageName?.let { img ->
                        Text("Attached: $img", fontSize = 11.sp, color = AcEmerald, fontWeight = FontWeight.Medium)
                    }

                    OutlinedTextField(
                        value = answerText,
                        onValueChange = { answerText = it },
                        placeholder = { Text("Type your answer here, or attach a photo of your handwritten answer...", fontSize = 13.sp) },
                        minLines = 4,
                        shape = RoundedCornerShape(14.dp),
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedBorderColor = AcEmerald,
                            unfocusedBorderColor = Color(0xFFE5E7EB),
                            focusedContainerColor = Color(0xFFF3F6F9),
                            unfocusedContainerColor = Color(0xFFF3F6F9),
                        ),
                        modifier = Modifier.fillMaxWidth(),
                    )
                }
            }

            // Customize Subject & Marks Strip
            Surface(
                shape = RoundedCornerShape(14.dp),
                color = Color.White,
                border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
            ) {
                Column(Modifier.fillMaxWidth()) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable { customizeOpen = !customizeOpen }
                            .padding(horizontal = 14.dp, vertical = 12.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Icon(Icons.Filled.Tune, contentDescription = null, tint = AcTeal, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(8.dp))
                        Text(
                            "$subject · $marks marks",
                            modifier = Modifier.weight(1f),
                            fontSize = 13.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = Color(0xFF111827),
                        )
                        Text("Customize", fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = AcTeal)
                        Icon(
                            if (customizeOpen) Icons.Filled.KeyboardArrowUp else Icons.Filled.KeyboardArrowDown,
                            contentDescription = null,
                            tint = AcTeal,
                            modifier = Modifier.size(18.dp),
                        )
                    }

                    if (customizeOpen) {
                        Column(
                            modifier = Modifier.padding(start = 14.dp, end = 14.dp, bottom = 12.dp),
                            verticalArrangement = Arrangement.spacedBy(8.dp),
                        ) {
                            Text("Subject", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFF6B7280))
                            Row(
                                modifier = Modifier.horizontalScroll(rememberScrollState()),
                                horizontalArrangement = Arrangement.spacedBy(6.dp),
                            ) {
                                listOf("Biology", "Physics", "Chemistry", "Mathematics", "English", "Nepali", "Computer Science", "Accountancy", "Economics").forEach { s ->
                                    FilterChip(selected = subject == s, onClick = { subject = s }, label = { Text(s, fontSize = 12.sp) })
                                }
                            }
                            Text("Marks", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFF6B7280))
                            Row(
                                modifier = Modifier.horizontalScroll(rememberScrollState()),
                                horizontalArrangement = Arrangement.spacedBy(6.dp),
                            ) {
                                listOf("1", "2", "4", "5", "8", "10").forEach { m ->
                                    FilterChip(selected = marks == m, onClick = { marks = m }, label = { Text("$m marks", fontSize = 12.sp) })
                                }
                            }
                        }
                    }
                }
            }

            // Check My Answer CTA
            val canCheck = (questionText.isNotBlank() || questionImageName != null) &&
                (answerText.isNotBlank() || answerImageName != null) && !checking

            Button(
                onClick = {
                    if (!canCheck) return@Button
                    val qFull = buildString {
                        append(questionText.trim())
                        if (questionImageName != null) append("\n[Question image attached: $questionImageName]")
                    }
                    val aFull = buildString {
                        append(answerText.trim())
                        if (answerImageName != null) append("\n[Handwritten answer image attached: $answerImageName]")
                    }
                    checking = true
                    feedbackOutput = ""
                    scope.launch {
                        val res = paperLoad {
                            model.ask(
                                PaperTask.Check,
                                "$subject · $marks marks (SEE/NEB Marking Scheme)",
                                qFull,
                                aFull,
                            )
                        }
                        val out = res ?: "Unable to grade answer right now. Please try again."
                        feedbackOutput = out
                        checking = false
                        val entry = AnswerCheckHistoryEntry(
                            id = System.currentTimeMillis().toString(),
                            subject = subject,
                            marks = marks,
                            question = qFull,
                            studentAnswer = aFull,
                            feedback = out,
                            timestamp = System.currentTimeMillis(),
                        )
                        history = listOf(entry) + history
                        saveAnswerCheckHistory(context, history)
                    }
                },
                enabled = canCheck,
                modifier = Modifier.fillMaxWidth().height(48.dp),
                shape = RoundedCornerShape(14.dp),
                colors = ButtonDefaults.buttonColors(
                    containerColor = AcTeal,
                    disabledContainerColor = Color(0xFFD1D5DB),
                ),
            ) {
                if (checking) {
                    CircularProgressIndicator(color = Color.White, strokeWidth = 2.dp, modifier = Modifier.size(18.dp))
                    Spacer(Modifier.width(8.dp))
                    Text("Checking Answer…", fontSize = 14.sp, fontWeight = FontWeight.Bold, color = Color.White)
                } else {
                    Icon(Icons.Filled.CheckCircle, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(Modifier.width(8.dp))
                    Text("Check My Answer", fontSize = 14.sp, fontWeight = FontWeight.Bold, color = Color.White)
                }
            }

            if (feedbackOutput.isNotEmpty()) {
                Surface(
                    shape = RoundedCornerShape(16.dp),
                    color = Color.White,
                    border = BorderStroke(1.dp, Color(0xFFD1FAE5)),
                ) {
                    Column(
                        modifier = Modifier.fillMaxWidth().padding(14.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        Text("AI Marking Feedback", fontSize = 14.sp, fontWeight = FontWeight.Bold, color = AcEmerald)
                        ChatMarkdown(feedbackOutput)
                    }
                }
            }

            Spacer(Modifier.height(20.dp))
        }
    }
}
