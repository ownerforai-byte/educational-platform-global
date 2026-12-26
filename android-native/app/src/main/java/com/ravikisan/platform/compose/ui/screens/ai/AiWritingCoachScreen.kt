package com.ravikisan.platform.compose.ui.screens.ai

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
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.AssignmentTurnedIn
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.ContentPaste
import androidx.compose.material.icons.filled.DocumentScanner
import androidx.compose.material.icons.filled.EditNote
import androidx.compose.material.icons.filled.ExpandLess
import androidx.compose.material.icons.filled.ExpandMore
import androidx.compose.material.icons.filled.History
import androidx.compose.material.icons.filled.MenuBook
import androidx.compose.material.icons.filled.TrendingUp
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.content.FileProvider
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import com.ravikisan.platform.compose.data.repository.AiToolRequest
import com.ravikisan.platform.compose.data.repository.AiChatRepository
import com.ravikisan.platform.compose.navigation.Routes
import com.ravikisan.platform.compose.ui.screens.ai.local.AiToolHistoryStore
import com.ravikisan.platform.compose.ui.components.chat.AttachmentChipsStrip
import com.ravikisan.platform.compose.ui.components.chat.encodeImageUriToDataUrl
import com.ravikisan.platform.compose.ui.theme.tabular
import dagger.hilt.android.lifecycle.HiltViewModel
import java.io.File
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import javax.inject.Inject
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject

private data class WritingHistoryEntry(
    val id: String,
    val taskType: String,
    val excerpt: String,
    val feedback: String,
    val wordCount: Int,
    val timestamp: Long,
)

private fun parseWritingHistory(raw: String): List<WritingHistoryEntry> = runCatching {
    val arr = JSONArray(raw)
    List(arr.length()) { i ->
        val o = arr.getJSONObject(i)
        WritingHistoryEntry(
            id = o.optString("id"),
            taskType = o.optString("taskType", "NEB / SEE Essay"),
            excerpt = o.optString("excerpt"),
            feedback = o.optString("feedback"),
            wordCount = o.optInt("wordCount", 0),
            timestamp = o.optLong("timestamp", 0L),
        )
    }
}.getOrDefault(emptyList())

private fun loadWritingHistory(context: Context): List<WritingHistoryEntry> =
    parseWritingHistory(AiToolHistoryStore.readLocal(context, "rn_writing_coach_history"))

private fun saveWritingHistory(context: Context, entries: List<WritingHistoryEntry>) {
    val arr = JSONArray()
    entries.take(30).forEach { e ->
        arr.put(
            JSONObject()
                .put("id", e.id)
                .put("taskType", e.taskType)
                .put("excerpt", e.excerpt)
                .put("feedback", e.feedback)
                .put("wordCount", e.wordCount)
                .put("timestamp", e.timestamp),
        )
    }
    AiToolHistoryStore.writeAndSync(context, "writing_coach", "rn_writing_coach_history", arr.toString())
}

@HiltViewModel
class AiWritingCoachViewModel @Inject constructor(
    private val repository: AiChatRepository,
) : ViewModel() {
    suspend fun analyze(
        text: String,
        taskType: String,
        images: List<String>,
    ): Result<String> {
        val prompt = buildString {
            append("Act as an expert NEB / SEE & IELTS Writing Coach. ")
            append("Task type: ").append(taskType).append(". ")
            append("Evaluate structure, grammar, vocabulary, coherence, and exam format. ")
            append("Give paragraph-by-paragraph hints, specific corrections, an estimated score, and a polished sample rewrite.\n\n")
            if (text.isNotBlank()) append("Student writing:\n").append(text)
            else append("Read and analyze the attached handwritten notebook page.")
        }
        return repository.send(
            AiToolRequest(
                message = prompt,
                mode = "writing-coach",
                images = images.takeIf { it.isNotEmpty() },
            ),
        ).map { it.reply }
    }
}

@Composable
fun AiWritingCoachScreen(
    onNavigate: (String) -> Unit,
    viewModel: AiWritingCoachViewModel = hiltViewModel(),
) {
    val context = LocalContext.current
    val clipboard = LocalClipboardManager.current
    val scope = rememberCoroutineScope()

    var writing by rememberSaveable { mutableStateOf("") }
    var taskType by rememberSaveable { mutableStateOf("NEB / SEE Essay") }
    var selectedFormat by rememberSaveable { mutableStateOf<String?>(null) }
    var customizeOpen by rememberSaveable { mutableStateOf(false) }
    var showHistory by rememberSaveable { mutableStateOf(false) }
    var scanChooserOpen by rememberSaveable { mutableStateOf(false) }
    var attachments by remember { mutableStateOf<List<String>>(emptyList()) }
    var pendingCameraUri by remember { mutableStateOf<Uri?>(null) }
    var loading by rememberSaveable { mutableStateOf(false) }
    var feedback by rememberSaveable { mutableStateOf<String?>(null) }
    var errorMsg by rememberSaveable { mutableStateOf<String?>(null) }
    var history by remember { mutableStateOf(loadWritingHistory(context)) }
    var selectedHistoryEntry by remember { mutableStateOf<WritingHistoryEntry?>(null) }

    androidx.compose.runtime.LaunchedEffect(Unit) {
        AiToolHistoryStore.pullFromFirestore(context, "writing_coach", "rn_writing_coach_history") { cloudJson ->
            history = parseWritingHistory(cloudJson)
        }
    }

    val coachGradient = Brush.horizontalGradient(
        listOf(Color(0xFF0E7490), Color(0xFF9333EA), Color(0xFF0B6B8A)),
    )
    val pinkAccent = Color(0xFFC026D3)
    val pinkSoft = Color(0xFFFDF4FF)
    val pinkBorder = Color(0xFFF0ABFC)
    val tealPrimary = Color(0xFF0B6B8A)

    val cameraLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.TakePicture(),
    ) { ok ->
        val uri = pendingCameraUri
        pendingCameraUri = null
        if (ok && uri != null) {
            scope.launch {
                val dataUrl = withContext(Dispatchers.IO) {
                    encodeImageUriToDataUrl(uri, context.contentResolver).getOrNull()
                }
                if (dataUrl != null) {
                    attachments = (attachments + dataUrl).take(4)
                } else {
                    errorMsg = "Couldn't read notebook photo."
                }
            }
        }
    }

    val galleryLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.PickMultipleVisualMedia(4),
    ) { uris ->
        if (uris.isNotEmpty()) {
            scope.launch {
                val encoded = withContext(Dispatchers.IO) {
                    uris.take(4).mapNotNull { uri ->
                        encodeImageUriToDataUrl(uri, context.contentResolver).getOrNull()
                    }
                }
                if (encoded.isNotEmpty()) {
                    attachments = (attachments + encoded).take(4)
                } else {
                    errorMsg = "Couldn't read selected notebook photos."
                }
            }
        }
    }

    if (scanChooserOpen) {
        AlertDialog(
            onDismissRequest = { scanChooserOpen = false },
            title = { Text("Scan Notebook") },
            text = { Text("Capture a photo of your handwritten essay or choose notebook pages from your gallery.") },
            confirmButton = {
                TextButton(
                    onClick = {
                        scanChooserOpen = false
                        val dir = File(context.cacheDir, "images").apply { mkdirs() }
                        val file = File(dir, "notebook-${System.currentTimeMillis()}.jpg")
                        val uri = runCatching {
                            FileProvider.getUriForFile(context, "${context.packageName}.fileprovider", file)
                        }.getOrNull()
                        if (uri != null) {
                            pendingCameraUri = uri
                            runCatching { cameraLauncher.launch(uri) }
                                .onFailure { errorMsg = "Camera unavailable on this device." }
                        } else {
                            errorMsg = "Camera unavailable on this device."
                        }
                    },
                ) { Text("Camera") }
            },
            dismissButton = {
                TextButton(
                    onClick = {
                        scanChooserOpen = false
                        runCatching {
                            galleryLauncher.launch(
                                PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly),
                            )
                        }.onFailure { errorMsg = "Gallery unavailable on this device." }
                    },
                ) { Text("Gallery") }
            },
        )
    }

    if (showHistory) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .background(Color(0xFFEAF5FB)),
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(coachGradient)
                    .statusBarsPadding()
                    .padding(horizontal = 16.dp, vertical = 14.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                Box(
                    modifier = Modifier
                        .size(38.dp)
                        .clip(RoundedCornerShape(12.dp))
                        .background(Color.White.copy(alpha = 0.22f))
                        .clickable {
                            if (selectedHistoryEntry != null) selectedHistoryEntry = null
                            else showHistory = false
                        },
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                        contentDescription = "Back",
                        tint = Color.White,
                    )
                }
                Box(
                    modifier = Modifier
                        .size(38.dp)
                        .clip(RoundedCornerShape(11.dp))
                        .background(Color.White.copy(alpha = 0.20f)),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        imageVector = Icons.Filled.TrendingUp,
                        contentDescription = null,
                        tint = Color.White,
                        modifier = Modifier.size(20.dp),
                    )
                }
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = "Writing Progress",
                        style = MaterialTheme.typography.titleMedium.copy(fontSize = 17.sp),
                        fontWeight = FontWeight.Bold,
                        color = Color.White,
                    )
                    Text(
                        text = "${history.size} essays analyzed",
                        style = MaterialTheme.typography.labelSmall.copy(fontSize = 12.sp),
                        color = Color.White.copy(alpha = 0.90f),
                    )
                }
            }

            if (selectedHistoryEntry != null) {
                val entry = selectedHistoryEntry!!
                Column(
                    modifier = Modifier
                        .weight(1f)
                        .verticalScroll(rememberScrollState())
                        .padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Text(
                        text = "${entry.taskType} · ${entry.wordCount} words",
                        style = MaterialTheme.typography.labelMedium,
                        fontWeight = FontWeight.Bold,
                        color = tealPrimary,
                    )
                    AiBriefingCard(label = "Feedback", content = entry.feedback)
                }
            } else if (history.isEmpty()) {
                Box(
                    modifier = Modifier
                        .weight(1f)
                        .fillMaxWidth()
                        .padding(32.dp),
                    contentAlignment = Alignment.Center,
                ) {
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(10.dp),
                    ) {
                        Icon(
                            imageVector = Icons.Filled.EditNote,
                            contentDescription = null,
                            tint = Color(0xFF94A3B8),
                            modifier = Modifier.size(46.dp),
                        )
                        Text(
                            text = "No essays analyzed yet",
                            style = MaterialTheme.typography.titleSmall.copy(fontSize = 15.5.sp),
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFF0F172A),
                        )
                        Text(
                            text = "Analyze an essay in Writing Coach to track your progress here.",
                            style = MaterialTheme.typography.bodySmall.copy(fontSize = 12.5.sp),
                            color = Color(0xFF64748B),
                            textAlign = TextAlign.Center,
                        )
                    }
                }
            } else {
                LazyColumn(
                    modifier = Modifier.weight(1f),
                    contentPadding = PaddingValues(16.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    items(history, key = { it.id }) { entry ->
                        val dateText = remember(entry.timestamp) {
                            SimpleDateFormat("MMM d, h:mm a", Locale.getDefault()).format(Date(entry.timestamp))
                        }
                        Surface(
                            onClick = { selectedHistoryEntry = entry },
                            shape = RoundedCornerShape(16.dp),
                            color = MaterialTheme.colorScheme.surface,
                            border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                            modifier = Modifier.fillMaxWidth(),
                        ) {
                            Column(
                                modifier = Modifier.padding(14.dp),
                                verticalArrangement = Arrangement.spacedBy(4.dp),
                            ) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                ) {
                                    Text(
                                        text = entry.taskType,
                                        style = MaterialTheme.typography.labelMedium,
                                        fontWeight = FontWeight.Bold,
                                        color = tealPrimary,
                                    )
                                    Text(
                                        text = "$dateText · ${entry.wordCount}w",
                                        style = MaterialTheme.typography.labelSmall,
                                        color = Color(0xFF64748B),
                                    )
                                }
                                Text(
                                    text = entry.excerpt,
                                    style = MaterialTheme.typography.bodySmall,
                                    color = Color(0xFF0F172A),
                                    maxLines = 2,
                                    overflow = TextOverflow.Ellipsis,
                                )
                            }
                        }
                    }
                }
            }
        }
        return
    }

    val wordCount = remember(writing) {
        writing.trim().split(Regex("\\s+")).count { it.isNotBlank() }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFEAF5FB)),
    ) {
        // Purple/teal gradient header
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .background(coachGradient)
                .statusBarsPadding()
                .padding(horizontal = 16.dp, vertical = 12.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Box(
                    modifier = Modifier
                        .size(38.dp)
                        .clip(RoundedCornerShape(12.dp))
                        .background(Color.White.copy(alpha = 0.22f))
                        .clickable { onNavigate(Routes.AI_TOOLS) },
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                        contentDescription = "Back",
                        tint = Color.White,
                    )
                }
                Surface(
                    onClick = { showHistory = true },
                    shape = CircleShape,
                    color = Color.White.copy(alpha = 0.20f),
                    border = BorderStroke(1.dp, Color.White.copy(alpha = 0.35f)),
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                    ) {
                        Icon(
                            imageVector = Icons.Filled.History,
                            contentDescription = null,
                            tint = Color.White,
                            modifier = Modifier.size(15.dp),
                        )
                        Text(
                            text = "History",
                            style = MaterialTheme.typography.labelMedium.copy(fontSize = 12.sp),
                            fontWeight = FontWeight.SemiBold,
                            color = Color.White,
                        )
                    }
                }
            }
            Column {
                Text(
                    text = "Paragraph hints · helps you rewrite...",
                    style = MaterialTheme.typography.labelSmall.copy(fontSize = 11.5.sp),
                    color = Color.White.copy(alpha = 0.88f),
                )
                Text(
                    text = "AI Writing Coach",
                    style = MaterialTheme.typography.titleLarge.copy(fontSize = 20.sp),
                    fontWeight = FontWeight.ExtraBold,
                    color = Color.White,
                )
            }
        }

        Column(
            modifier = Modifier
                .weight(1f)
                .verticalScroll(rememberScrollState())
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Surface(
                shape = RoundedCornerShape(18.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                modifier = Modifier.fillMaxWidth(),
            ) {
                Column(
                    modifier = Modifier.padding(14.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        Text(
                            text = "Paste, write, or scan your text",
                            style = MaterialTheme.typography.labelLarge.copy(fontSize = 12.5.sp),
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFF0F172A),
                            modifier = Modifier.weight(1f),
                        )
                        Surface(
                            onClick = { scanChooserOpen = true },
                            shape = RoundedCornerShape(10.dp),
                            color = pinkSoft,
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 5.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(4.dp),
                            ) {
                                Icon(
                                    imageVector = Icons.Filled.DocumentScanner,
                                    contentDescription = "Scan Notebook",
                                    tint = pinkAccent,
                                    modifier = Modifier.size(13.dp),
                                )
                                Text(
                                    text = "Scan Notebook",
                                    style = MaterialTheme.typography.labelSmall.copy(fontSize = 11.sp),
                                    fontWeight = FontWeight.SemiBold,
                                    color = pinkAccent,
                                )
                            }
                        }
                        Surface(
                            onClick = {
                                val pasted = clipboard.getText()?.text?.trim().orEmpty()
                                if (pasted.isNotEmpty()) writing = pasted.take(8000)
                            },
                            shape = RoundedCornerShape(10.dp),
                            color = Color(0xFFE7F0F5),
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 5.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(4.dp),
                            ) {
                                Icon(
                                    imageVector = Icons.Filled.ContentPaste,
                                    contentDescription = "Paste",
                                    tint = tealPrimary,
                                    modifier = Modifier.size(13.dp),
                                )
                                Text(
                                    text = "Paste",
                                    style = MaterialTheme.typography.labelSmall.copy(fontSize = 11.sp),
                                    fontWeight = FontWeight.SemiBold,
                                    color = tealPrimary,
                                )
                            }
                        }
                    }

                    OutlinedTextField(
                        value = writing,
                        onValueChange = { if (it.length <= 8000) writing = it },
                        placeholder = {
                            Text(
                                "Your Writing",
                                style = MaterialTheme.typography.bodyMedium.copy(fontSize = 14.sp),
                            )
                        },
                        minLines = 5,
                        shape = RoundedCornerShape(14.dp),
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedBorderColor = tealPrimary,
                            unfocusedBorderColor = Color(0xFFE2E8F0),
                        ),
                        modifier = Modifier.fillMaxWidth(),
                    )

                    AttachmentChipsStrip(
                        attachments = attachments,
                        onRemove = { idx ->
                            attachments = attachments.filterIndexed { i, _ -> i != idx }
                        },
                    )

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                    ) {
                        Text(
                            text = "${writing.length}/8000 chars",
                            style = MaterialTheme.typography.labelSmall.copy(fontSize = 11.sp).tabular(),
                            color = Color(0xFF64748B),
                        )
                        Text(
                            text = "$wordCount words",
                            style = MaterialTheme.typography.labelSmall.copy(fontSize = 11.sp).tabular(),
                            color = Color(0xFF64748B),
                        )
                    }
                }
            }

            // Expandable Customize bar
            Surface(
                onClick = { customizeOpen = !customizeOpen },
                shape = RoundedCornerShape(14.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                modifier = Modifier.fillMaxWidth(),
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 12.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    Icon(
                        imageVector = Icons.Filled.AssignmentTurnedIn,
                        contentDescription = null,
                        tint = tealPrimary,
                        modifier = Modifier.size(17.dp),
                    )
                    Text(
                        text = "$taskType · Exam Formats & Templates",
                        style = MaterialTheme.typography.bodySmall.copy(fontSize = 12.5.sp),
                        fontWeight = FontWeight.SemiBold,
                        color = Color(0xFF0F172A),
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                        modifier = Modifier.weight(1f),
                    )
                    Text(
                        text = if (customizeOpen) "Hide" else "Customize",
                        style = MaterialTheme.typography.labelMedium.copy(fontSize = 12.sp),
                        fontWeight = FontWeight.SemiBold,
                        color = tealPrimary,
                    )
                    Icon(
                        imageVector = if (customizeOpen) Icons.Filled.ExpandLess else Icons.Filled.ExpandMore,
                        contentDescription = null,
                        tint = tealPrimary,
                        modifier = Modifier.size(18.dp),
                    )
                }
            }

            if (customizeOpen) {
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
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                        ) {
                            Icon(
                                imageVector = Icons.Filled.AssignmentTurnedIn,
                                contentDescription = null,
                                tint = tealPrimary,
                                modifier = Modifier.size(16.dp),
                            )
                            Text(
                                text = "Marking Scheme & Task Type",
                                style = MaterialTheme.typography.labelLarge.copy(fontSize = 12.5.sp),
                                fontWeight = FontWeight.Bold,
                                color = Color(0xFF0F172A),
                            )
                        }
                        Row(
                            modifier = Modifier.horizontalScroll(rememberScrollState()),
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                        ) {
                            listOf("NEB / SEE Essay", "IELTS Writing", "Formal Letter / Email", "Report / Speech").forEach { item ->
                                val selected = taskType == item
                                Surface(
                                    onClick = { taskType = item },
                                    shape = CircleShape,
                                    color = if (selected) tealPrimary else Color(0xFFF8FAFC),
                                    border = BorderStroke(1.dp, if (selected) tealPrimary else Color(0xFFCBD5E1)),
                                ) {
                                    Text(
                                        text = item,
                                        style = MaterialTheme.typography.labelMedium.copy(fontSize = 12.sp),
                                        fontWeight = FontWeight.SemiBold,
                                        color = if (selected) Color.White else tealPrimary,
                                        modifier = Modifier.padding(horizontal = 13.dp, vertical = 7.dp),
                                    )
                                }
                            }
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
                            modifier = Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                        ) {
                            Icon(
                                imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                                contentDescription = null,
                                tint = pinkAccent,
                                modifier = Modifier.size(0.dp),
                            )
                            Icon(
                                imageVector = Icons.Filled.MenuBook,
                                contentDescription = null,
                                tint = pinkAccent,
                                modifier = Modifier.size(16.dp),
                            )
                            Text(
                                text = "SEE / NEB Exam Formats & Prompts",
                                style = MaterialTheme.typography.labelLarge.copy(fontSize = 12.5.sp),
                                fontWeight = FontWeight.Bold,
                                color = Color(0xFF0F172A),
                                modifier = Modifier.weight(1f),
                            )
                            Surface(
                                shape = CircleShape,
                                color = pinkSoft,
                            ) {
                                Text(
                                    text = "All Formats",
                                    style = MaterialTheme.typography.labelSmall.copy(fontSize = 10.5.sp),
                                    fontWeight = FontWeight.SemiBold,
                                    color = pinkAccent,
                                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp),
                                )
                            }
                        }
                        Row(
                            modifier = Modifier.horizontalScroll(rememberScrollState()),
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                        ) {
                            listOf(
                                "Formal Letter" to "Dear Sir/Madam,\nI am writing to draw your attention to...",
                                "Letter to Editor" to "To The Editor,\nThrough the columns of your esteemed daily...",
                                "News Report" to "Headline: ...\nKathmandu, Date — ...",
                                "Dialogue" to "Student A: ...\nStudent B: ...",
                                "Book / Film Review" to "Title: ...\nAuthor/Director: ...\nSummary & Review: ...",
                                "à¤¨à¥‡à¤ªà¤¾à¤²à¥€ à¤¨à¤¿à¤¬à¤¨à¥à¤§" to "à¤¶à¥€à¤°à¥à¤·à¤•: ...\nà¤ªà¤°à¤¿à¤šà¤¯: ...",
                            ).forEach { (label, template) ->
                                val selected = selectedFormat == label
                                Surface(
                                    onClick = {
                                        selectedFormat = label
                                        taskType = label
                                        if (writing.isBlank()) writing = template
                                    },
                                    shape = CircleShape,
                                    color = if (selected) pinkSoft else MaterialTheme.colorScheme.surface,
                                    border = BorderStroke(1.dp, pinkBorder),
                                ) {
                                    Text(
                                        text = label,
                                        style = MaterialTheme.typography.labelMedium.copy(fontSize = 11.5.sp),
                                        fontWeight = FontWeight.SemiBold,
                                        color = pinkAccent,
                                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 7.dp),
                                    )
                                }
                            }
                        }
                    }
                }
            }

            errorMsg?.let { AiErrorState(message = it) }

            Button(
                onClick = {
                    val clean = writing.trim()
                    if ((clean.isEmpty() && attachments.isEmpty()) || loading) return@Button
                    com.ravikisan.platform.compose.ui.components.ads.TieredAdGate.runWithAdGate(
                        context = context,
                    ) {
                        loading = true
                        errorMsg = null
                        scope.launch {
                            viewModel.analyze(clean, taskType, attachments).fold(
                                onSuccess = { reply ->
                                    feedback = reply
                                    loading = false
                                    val entry = WritingHistoryEntry(
                                        id = "wc-${System.currentTimeMillis()}",
                                        taskType = taskType,
                                        excerpt = clean.ifBlank { "Scanned notebook (${attachments.size} photo)" }.take(140),
                                        feedback = reply,
                                        wordCount = wordCount,
                                        timestamp = System.currentTimeMillis(),
                                    )
                                    val updated = listOf(entry) + history
                                    history = updated
                                    saveWritingHistory(context, updated)
                                },
                                onFailure = { err ->
                                    errorMsg = err.message ?: "Failed to analyze writing."
                                    loading = false
                                },
                            )
                        }
                    }
                },
                enabled = !loading && (writing.isNotBlank() || attachments.isNotEmpty()),
                shape = RoundedCornerShape(14.dp),
                colors = ButtonDefaults.buttonColors(
                    containerColor = tealPrimary,
                    contentColor = Color.White,
                ),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(48.dp),
            ) {
                Icon(
                    imageVector = Icons.Filled.AutoAwesome,
                    contentDescription = null,
                    modifier = Modifier.size(17.dp),
                )
                Spacer(Modifier.size(8.dp))
                Text(
                    text = if (loading) "Analyzing Writing…" else "Analyze Writing",
                    style = MaterialTheme.typography.labelLarge.copy(fontSize = 14.sp),
                    fontWeight = FontWeight.Bold,
                )
            }

            if (loading) {
                AiLoadingState(label = "Reviewing structure, grammar & exam format…")
            }

            feedback?.let { out ->
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text(
                        "Writing Coach Feedback",
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.Bold,
                    )
                    OutlinedButton(onClick = { clipboard.setText(AnnotatedString(out)) }) {
                        Text("Copy")
                    }
                }
                AiBriefingCard(label = taskType, content = out)
            }
        }
    }
}
