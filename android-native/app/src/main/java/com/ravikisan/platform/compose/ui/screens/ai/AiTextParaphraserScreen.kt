package com.ravikisan.platform.compose.ui.screens.ai

import android.content.Context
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
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.ContentPaste
import androidx.compose.material.icons.filled.ExpandLess
import androidx.compose.material.icons.filled.ExpandMore
import androidx.compose.material.icons.filled.History
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.Tune
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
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
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ravikisan.platform.compose.data.repository.AiToolRequest
import com.ravikisan.platform.compose.data.repository.AiChatRepository
import com.ravikisan.platform.compose.navigation.Routes
import com.ravikisan.platform.compose.ui.screens.ai.local.AiToolHistoryStore
import dagger.hilt.android.lifecycle.HiltViewModel
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import javax.inject.Inject
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import kotlinx.coroutines.launch
import org.json.JSONArray
import org.json.JSONObject

private data class ParaphraseHistoryEntry(
    val id: String,
    val style: String,
    val length: String,
    val original: String,
    val rephrased: String,
    val timestamp: Long,
)

private fun parseParaphraseHistory(raw: String): List<ParaphraseHistoryEntry> = runCatching {
    val arr = JSONArray(raw)
    List(arr.length()) { i ->
        val o = arr.getJSONObject(i)
        ParaphraseHistoryEntry(
            id = o.optString("id"),
            style = o.optString("style", "Formal"),
            length = o.optString("length", "Same Length"),
            original = o.optString("original"),
            rephrased = o.optString("rephrased"),
            timestamp = o.optLong("timestamp", 0L),
        )
    }
}.getOrDefault(emptyList())

private fun loadParaphraseHistory(context: Context): List<ParaphraseHistoryEntry> =
    parseParaphraseHistory(AiToolHistoryStore.readLocal(context, "rn_paraphraser_history"))

private fun saveParaphraseHistory(context: Context, entries: List<ParaphraseHistoryEntry>) {
    val arr = JSONArray()
    entries.take(30).forEach { e ->
        arr.put(
            JSONObject().apply {
                put("id", e.id)
                put("style", e.style)
                put("length", e.length)
                put("original", e.original)
                put("rephrased", e.rephrased)
                put("timestamp", e.timestamp)
            },
        )
    }
    AiToolHistoryStore.writeAndSync(context, "paraphraser", "rn_paraphraser_history", arr.toString())
}

@HiltViewModel
class AiTextParaphraserViewModel @Inject constructor(
    private val repository: AiChatRepository,
) : ViewModel() {
    suspend fun rephrase(text: String, style: String, length: String): Result<String> {
        val prompt = "Rephrase the following text in a $style tone and $length length, preserving exact meaning:\n\n$text"
        return repository.send(
            AiToolRequest(
                message = prompt,
                mode = "paraphraser",
            ),
        ).map { it.reply }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun AiTextParaphraserScreen(
    onNavigate: (String) -> Unit,
    viewModel: AiTextParaphraserViewModel = hiltViewModel(),
) {
    val context = LocalContext.current
    val clipboard = LocalClipboardManager.current
    val scope = rememberCoroutineScope()
    var text by rememberSaveable { mutableStateOf("") }
    var style by rememberSaveable { mutableStateOf("Formal") }
    var length by rememberSaveable { mutableStateOf("Same Length") }
    var optionsOpen by rememberSaveable { mutableStateOf(false) }
    var showHistory by rememberSaveable { mutableStateOf(false) }
    var loading by rememberSaveable { mutableStateOf(false) }
    var resultText by rememberSaveable { mutableStateOf<String?>(null) }
    var errorMsg by rememberSaveable { mutableStateOf<String?>(null) }
    var history by remember { mutableStateOf(loadParaphraseHistory(context)) }

    androidx.compose.runtime.LaunchedEffect(Unit) {
        AiToolHistoryStore.pullFromFirestore(context, "paraphraser", "rn_paraphraser_history") { cloudJson ->
            history = parseParaphraseHistory(cloudJson)
        }
    }

    val blueHeader = Color(0xFF2563EB)
    val blueSoft = Color(0xFFEFF6FF)
    val blueBorder = Color(0xFFBFDBFE)

    if (showHistory) {
        val dateFmt = remember { SimpleDateFormat("MMM d, HH:mm", Locale.getDefault()) }
        Column(
            modifier = Modifier
                .fillMaxSize()
                .background(Color(0xFFF4F7FA)),
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(blueHeader)
                    .statusBarsPadding()
                    .padding(horizontal = 8.dp, vertical = 12.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                IconButton(onClick = { showHistory = false }) {
                    Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back", tint = Color.White)
                }
                Text(
                    "Paraphrase History",
                    modifier = Modifier.weight(1f),
                    fontSize = 16.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color.White,
                )
                if (history.isNotEmpty()) {
                    TextButton(
                        onClick = {
                            history = emptyList()
                            saveParaphraseHistory(context, emptyList())
                        },
                    ) {
                        Text("Clear", color = Color.White, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                    }
                }
            }
            if (history.isEmpty()) {
                Box(Modifier.fillMaxSize().padding(24.dp), contentAlignment = Alignment.Center) {
                    Text(
                        "No paraphrases saved yet. Rephrase any text to save it here.",
                        fontSize = 13.sp,
                        color = Color(0xFF6B7280),
                    )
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
                            border = BorderStroke(1.dp, blueBorder),
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable {
                                    text = entry.original
                                    style = entry.style
                                    length = entry.length
                                    resultText = entry.rephrased
                                    showHistory = false
                                },
                        ) {
                            Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                    Text(
                                        "${entry.style} Â· ${entry.length}",
                                        fontSize = 11.sp,
                                        fontWeight = FontWeight.Bold,
                                        color = blueHeader,
                                    )
                                    Text(
                                        dateFmt.format(Date(entry.timestamp)),
                                        fontSize = 11.sp,
                                        color = Color(0xFF6B7280),
                                    )
                                }
                                Text(
                                    entry.original,
                                    fontSize = 12.sp,
                                    color = Color(0xFF4B5563),
                                    maxLines = 2,
                                    overflow = TextOverflow.Ellipsis,
                                )
                                Text(
                                    entry.rephrased,
                                    fontSize = 13.sp,
                                    fontWeight = FontWeight.Medium,
                                    color = Color(0xFF111827),
                                    maxLines = 3,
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

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFF4F7FA)),
    ) {
        // Blue Text Paraphraser Header matching reference screenshot
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .background(blueHeader)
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
                    text = "Text Paraphraser",
                    style = MaterialTheme.typography.titleMedium.copy(fontSize = 16.sp),
                    fontWeight = FontWeight.Bold,
                    color = Color.White,
                )
                Text(
                    text = "Rephrase sentences with alternative wording",
                    style = MaterialTheme.typography.labelSmall.copy(fontSize = 11.5.sp),
                    color = Color.White.copy(alpha = 0.90f),
                )
            }
            Surface(
                onClick = { showHistory = true },
                shape = RoundedCornerShape(999.dp),
                color = Color.White.copy(alpha = 0.18f),
                border = BorderStroke(1.dp, Color.White.copy(alpha = 0.38f)),
                modifier = Modifier.align(Alignment.CenterEnd),
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(4.dp),
                ) {
                    Icon(
                        imageVector = Icons.Filled.History,
                        contentDescription = "History",
                        tint = Color.White,
                        modifier = Modifier.size(14.dp),
                    )
                    Text(
                        "History",
                        fontSize = 12.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = Color.White,
                    )
                }
            }
        }

        Column(
            modifier = Modifier
                .weight(1f)
                .verticalScroll(rememberScrollState())
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            // Options bar (Formal Â· Same Length)
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clickable { optionsOpen = !optionsOpen }
                    .padding(vertical = 2.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                Icon(
                    imageVector = Icons.Filled.Tune,
                    contentDescription = null,
                    tint = blueHeader,
                    modifier = Modifier.size(16.dp),
                )
                Text(
                    text = "$style Â· $length",
                    style = MaterialTheme.typography.bodyMedium.copy(fontSize = 13.sp),
                    fontWeight = FontWeight.SemiBold,
                    color = Color(0xFF0F172A),
                    modifier = Modifier.weight(1f),
                )
                Text(
                    text = if (optionsOpen) "Hide" else "Options",
                    style = MaterialTheme.typography.labelMedium.copy(fontSize = 12.sp),
                    fontWeight = FontWeight.SemiBold,
                    color = blueHeader,
                )
                Icon(
                    imageVector = if (optionsOpen) Icons.Filled.ExpandLess else Icons.Filled.ExpandMore,
                    contentDescription = null,
                    tint = blueHeader,
                    modifier = Modifier.size(18.dp),
                )
            }

            if (optionsOpen) {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(
                        text = "Style",
                        style = MaterialTheme.typography.labelSmall.copy(fontSize = 11.5.sp),
                        color = Color(0xFF475569),
                    )
                    Row(
                        modifier = Modifier.horizontalScroll(rememberScrollState()),
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        listOf("Formal", "Casual", "Academic", "Simple").forEach { item ->
                            val selected = style == item
                            Surface(
                                onClick = { style = item },
                                shape = CircleShape,
                                color = if (selected) blueHeader else MaterialTheme.colorScheme.surface,
                                border = BorderStroke(1.dp, if (selected) blueHeader else blueBorder),
                            ) {
                                Text(
                                    text = item,
                                    style = MaterialTheme.typography.labelMedium.copy(fontSize = 12.sp),
                                    fontWeight = FontWeight.SemiBold,
                                    color = if (selected) Color.White else blueHeader,
                                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 7.dp),
                                )
                            }
                        }
                    }

                    Text(
                        text = "Length",
                        style = MaterialTheme.typography.labelSmall.copy(fontSize = 11.5.sp),
                        color = Color(0xFF475569),
                    )
                    Row(
                        modifier = Modifier.horizontalScroll(rememberScrollState()),
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        listOf("Shorter", "Same Length", "Longer").forEach { item ->
                            val selected = length == item
                            Surface(
                                onClick = { length = item },
                                shape = CircleShape,
                                color = if (selected) blueHeader else MaterialTheme.colorScheme.surface,
                                border = BorderStroke(1.dp, if (selected) blueHeader else blueBorder),
                            ) {
                                Text(
                                    text = item,
                                    style = MaterialTheme.typography.labelMedium.copy(fontSize = 12.sp),
                                    fontWeight = FontWeight.SemiBold,
                                    color = if (selected) Color.White else blueHeader,
                                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 7.dp),
                                )
                            }
                        }
                    }
                }
            }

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
                        Icon(
                            imageVector = Icons.Filled.Refresh,
                            contentDescription = null,
                            tint = blueHeader,
                            modifier = Modifier.size(18.dp),
                        )
                        Text(
                            text = "Text to Rephrase",
                            style = MaterialTheme.typography.titleSmall.copy(fontSize = 14.sp),
                            fontWeight = FontWeight.Bold,
                            color = blueHeader,
                            modifier = Modifier.weight(1f),
                        )
                        Surface(
                            onClick = {
                                val pasted = clipboard.getText()?.text?.trim().orEmpty()
                                if (pasted.isNotEmpty()) text = pasted
                            },
                            shape = RoundedCornerShape(10.dp),
                            color = blueSoft,
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 9.dp, vertical = 5.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(4.dp),
                            ) {
                                Icon(
                                    imageVector = Icons.Filled.ContentPaste,
                                    contentDescription = "Paste",
                                    tint = blueHeader,
                                    modifier = Modifier.size(13.dp),
                                )
                                Text(
                                    text = "Paste",
                                    style = MaterialTheme.typography.labelSmall.copy(fontSize = 11.sp),
                                    fontWeight = FontWeight.SemiBold,
                                    color = blueHeader,
                                )
                            }
                        }
                    }

                    OutlinedTextField(
                        value = text,
                        onValueChange = { text = it },
                        placeholder = {
                            Text(
                                "Enter text to rephrase...\n\nExample: \"The weather is very nice today.\"",
                                style = MaterialTheme.typography.bodyMedium.copy(fontSize = 13.5.sp),
                            )
                        },
                        minLines = 4,
                        shape = RoundedCornerShape(14.dp),
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedBorderColor = blueHeader,
                            unfocusedBorderColor = blueBorder,
                        ),
                        modifier = Modifier.fillMaxWidth(),
                    )
                }
            }

            listOf(
                "Regular revision helps students remember difficult concepts better during exams.",
                "Water pollution is a major problem affecting rivers and drinking water.",
            ).forEach { sample ->
                Surface(
                    onClick = { text = sample },
                    shape = RoundedCornerShape(14.dp),
                    color = blueSoft,
                    border = BorderStroke(1.dp, blueBorder),
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    Text(
                        text = sample,
                        style = MaterialTheme.typography.bodySmall.copy(fontSize = 12.sp, lineHeight = 17.sp),
                        color = blueHeader,
                        modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp),
                    )
                }
            }

            errorMsg?.let { AiErrorState(message = it) }

            Button(
                onClick = {
                    val clean = text.trim()
                    if (clean.isEmpty() || loading) return@Button
                    loading = true
                    errorMsg = null
                    scope.launch {
                        viewModel.rephrase(clean, style, length).fold(
                            onSuccess = {
                                resultText = it
                                loading = false
                                val newEntry = ParaphraseHistoryEntry(
                                    id = System.currentTimeMillis().toString(),
                                    style = style,
                                    length = length,
                                    original = clean,
                                    rephrased = it,
                                    timestamp = System.currentTimeMillis(),
                                )
                                history = listOf(newEntry) + history
                                saveParaphraseHistory(context, history)
                            },
                            onFailure = {
                                errorMsg = it.message ?: "Failed to rephrase text."
                                loading = false
                            },
                        )
                    }
                },
                enabled = !loading && text.isNotBlank(),
                shape = RoundedCornerShape(14.dp),
                colors = ButtonDefaults.buttonColors(
                    containerColor = blueHeader,
                    contentColor = Color.White,
                ),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(48.dp),
            ) {
                Icon(
                    imageVector = Icons.Filled.Refresh,
                    contentDescription = null,
                    modifier = Modifier.size(17.dp),
                )
                Spacer(Modifier.size(8.dp))
                Text(
                    text = if (loading) "Rephrasingâ€¦" else "Rephrase",
                    style = MaterialTheme.typography.labelLarge.copy(fontSize = 14.sp),
                    fontWeight = FontWeight.Bold,
                )
            }

            if (loading) {
                AiLoadingState(label = "Rephrasing textâ€¦")
            }

            resultText?.let { out ->
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text(
                        "Rephrased Text",
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.Bold,
                    )
                    OutlinedButton(onClick = { clipboard.setText(AnnotatedString(out)) }) {
                        Text("Copy")
                    }
                }
                AiBriefingCard(label = "$style Â· $length", content = out)
            }
        }
    }
}
