package com.ravikisan.platform.compose.ui.screens.ai

import android.content.Context
import android.content.Intent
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
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowLeft
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowRight
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Bookmark
import androidx.compose.material.icons.filled.BookmarkBorder
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.ContentCopy
import androidx.compose.material.icons.filled.ContentPaste
import androidx.compose.material.icons.filled.ExpandLess
import androidx.compose.material.icons.filled.ExpandMore
import androidx.compose.material.icons.filled.History
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.Share
import androidx.compose.material.icons.filled.Tune
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import com.ravikisan.platform.compose.data.repository.AiChatRepository
import com.ravikisan.platform.compose.data.repository.AiToolRequest
import com.ravikisan.platform.compose.navigation.Routes
import com.ravikisan.platform.compose.ui.screens.ai.local.AiToolHistoryStore
import dagger.hilt.android.lifecycle.HiltViewModel
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import javax.inject.Inject
import kotlin.math.max
import kotlin.math.roundToInt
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

private data class ParaphraseResultVersion(
    val id: String,
    val original: String,
    val rephrased: String,
    val style: String,
    val length: String,
    val label: String? = null,
    val saved: Boolean = false,
)

private enum class DiffOp { UNCHANGED, REMOVED, ADDED }

private data class DiffToken(val word: String, val op: DiffOp)

private data class WordDiffResult(
    val tokens: List<DiffToken>,
    val removedCount: Int,
    val addedCount: Int,
)

private fun countWords(text: String): Int {
    val trimmed = text.trim()
    if (trimmed.isEmpty()) return 0
    return trimmed.split(Regex("\\s+")).size
}

private fun computeWordDiff(original: String, rephrased: String): WordDiffResult {
    val a = original.trim().split(Regex("\\s+")).filter { it.isNotEmpty() }
    val b = rephrased.trim().split(Regex("\\s+")).filter { it.isNotEmpty() }
    val n = a.size
    val m = b.size
    val dp = Array(n + 1) { IntArray(m + 1) }
    for (i in n - 1 downTo 0) {
        for (j in m - 1 downTo 0) {
            dp[i][j] = if (a[i] == b[j]) {
                dp[i + 1][j + 1] + 1
            } else {
                max(dp[i + 1][j], dp[i][j + 1])
            }
        }
    }
    val tokens = mutableListOf<DiffToken>()
    var i = 0
    var j = 0
    var removed = 0
    var added = 0
    while (i < n && j < m) {
        when {
            a[i] == b[j] -> {
                tokens.add(DiffToken(a[i], DiffOp.UNCHANGED))
                i++
                j++
            }
            dp[i + 1][j] >= dp[i][j + 1] -> {
                tokens.add(DiffToken(a[i], DiffOp.REMOVED))
                removed++
                i++
            }
            else -> {
                tokens.add(DiffToken(b[j], DiffOp.ADDED))
                added++
                j++
            }
        }
    }
    while (i < n) {
        tokens.add(DiffToken(a[i], DiffOp.REMOVED))
        removed++
        i++
    }
    while (j < m) {
        tokens.add(DiffToken(b[j], DiffOp.ADDED))
        added++
        j++
    }
    return WordDiffResult(tokens, removed, added)
}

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
    suspend fun rephrase(
        text: String,
        style: String,
        length: String,
        extraInstruction: String? = null,
    ): Result<String> {
        val lengthGuidance = when (length) {
            "Shorter" -> "Make it noticeably shorter and more concise (about 30-40% fewer words) while keeping all key facts."
            "Longer" -> "Expand it slightly with clear, natural elaboration (about 25-40% more words) without adding false facts."
            else -> "Keep roughly the same word count as the original."
        }
        val styleGuidance = when (style) {
            "Formal" -> "Use polished, professional, formal language."
            "Casual" -> "Use natural, friendly, conversational language."
            "Academic" -> "Use scholarly, exam-ready NEB academic prose with precise terminology."
            "Simple" -> "Use plain, easy-to-understand everyday words suitable for quick revision."
            "Creative" -> "Use vivid, engaging, expressive wording while preserving the exact meaning."
            else -> "Use a $style tone."
        }
        val instruction = buildString {
            append("Rephrase the text below.\n")
            append("- Style ($style): $styleGuidance\n")
            append("- Length ($length): $lengthGuidance\n")
            if (!extraInstruction.isNullOrBlank()) {
                append("- Extra instruction: $extraInstruction\n")
            }
            append("- Return ONLY the rephrased text with no intro, quotes, or commentary.\n\n")
            append(text)
        }
        return repository.send(
            AiToolRequest(
                message = instruction,
                mode = "paraphraser",
            ),
        ).map { stripParaphraseLinksAndRefs(it.reply) }
    }

    private fun stripParaphraseLinksAndRefs(raw: String): String {
        val withoutBlocks = raw
            // Drop any appended research paper / references / sources trailer.
            .replace(
                Regex("(?is)\\n+\\s*(?:#+\\s*)?(?:\\*\\*)?(?:original\\s+research\\s+paper|research\\s+paper(?:\\s+references?)?|further\\s+reading|references|sources|citations)(?:\\*\\*)?\\s*:?[\\s\\S]*$"),
                "",
            )
            // Unwrap markdown links [label](url) -> label.
            .replace(Regex("\\[([^\\]]+)]\\(https?://[^)]+\\)"), "$1")
            // Strip any remaining bare URLs.
            .replace(Regex("https?://\\S+"), "")
            // Drop separator lines left behind by removed trailers.
            .replace(Regex("(?m)^\\s*(?:---|___|\\*\\*\\*)\\s*$"), "")
        return withoutBlocks
            .lines()
            .filterNot { line ->
                val l = line.trim().lowercase()
                l.startsWith("original research paper") ||
                    l.startsWith("source:") ||
                    l.startsWith("sources:") ||
                    l.startsWith("reference:") ||
                    l.startsWith("references:")
            }
            .joinToString("\n")
            .replace(Regex("\\n{3,}"), "\n\n")
            .trim()
            .removeSurrounding("\"")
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
    var errorMsg by rememberSaveable { mutableStateOf<String?>(null) }
    var wordDiffMode by rememberSaveable { mutableStateOf(true) }
    var copiedPulse by remember { mutableStateOf(false) }

    var results by remember { mutableStateOf<List<ParaphraseResultVersion>>(emptyList()) }
    var activeResultIdx by remember { mutableIntStateOf(0) }
    var history by remember { mutableStateOf(loadParaphraseHistory(context)) }

    LaunchedEffect(Unit) {
        AiToolHistoryStore.pullFromFirestore(context, "paraphraser", "rn_paraphraser_history") { cloudJson ->
            history = parseParaphraseHistory(cloudJson)
        }
    }

    val blueHeader = Color(0xFF2563EB)
    val tealPrimary = Color(0xFF0B6B8A)
    val blueSoft = Color(0xFFEFF6FF)
    val blueBorder = Color(0xFFBFDBFE)

    fun runRephrase(
        sourceText: String,
        targetStyle: String,
        targetLength: String,
        extraInstruction: String? = null,
        customLabel: String? = null,
        appendToVersions: Boolean = false,
    ) {
        val clean = sourceText.trim()
        if (clean.isEmpty() || loading) return
        com.ravikisan.platform.compose.ui.components.ads.TieredAdGate.runWithAdGate(
            context = context,
        ) {
        loading = true
        errorMsg = null
        scope.launch {
            viewModel.rephrase(clean, targetStyle, targetLength, extraInstruction).fold(
                onSuccess = { out ->
                    loading = false
                    val newVersion = ParaphraseResultVersion(
                        id = System.currentTimeMillis().toString(),
                        original = clean,
                        rephrased = out,
                        style = targetStyle,
                        length = targetLength,
                        label = customLabel,
                    )
                    if (appendToVersions && results.isNotEmpty()) {
                        results = results + newVersion
                        activeResultIdx = results.lastIndex
                    } else {
                        results = listOf(newVersion)
                        activeResultIdx = 0
                    }
                    val newEntry = ParaphraseHistoryEntry(
                        id = newVersion.id,
                        style = targetStyle,
                        length = targetLength,
                        original = clean,
                        rephrased = out,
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
        }
    }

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
                                    results = listOf(
                                        ParaphraseResultVersion(
                                            id = entry.id,
                                            original = entry.original,
                                            rephrased = entry.rephrased,
                                            style = entry.style,
                                            length = entry.length,
                                        ),
                                    )
                                    activeResultIdx = 0
                                    showHistory = false
                                },
                        ) {
                            Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                    Text(
                                        "${entry.style} · ${entry.length}",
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
        // Blue Text Paraphraser Header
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
            // Style & Length selector bar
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
                    text = "$style · $length",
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
                        listOf("Formal", "Casual", "Academic", "Simple", "Creative").forEach { item ->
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

            // Input Card
            val inputWords = remember(text) { countWords(text) }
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
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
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
                        Surface(
                            shape = RoundedCornerShape(10.dp),
                            color = blueSoft,
                        ) {
                            Text(
                                text = "$inputWords ${if (inputWords == 1) "word" else "words"}",
                                style = MaterialTheme.typography.labelSmall.copy(fontSize = 11.sp),
                                fontWeight = FontWeight.SemiBold,
                                color = blueHeader,
                                modifier = Modifier.padding(horizontal = 9.dp, vertical = 5.dp),
                            )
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

            // Sample sentences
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
                onClick = { runRephrase(text, style, length, appendToVersions = false) },
                enabled = !loading && text.isNotBlank(),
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
                    imageVector = Icons.Filled.Refresh,
                    contentDescription = null,
                    modifier = Modifier.size(17.dp),
                )
                Spacer(Modifier.size(8.dp))
                Text(
                    text = if (loading) "Rephrasing…" else "Rephrase",
                    style = MaterialTheme.typography.labelLarge.copy(fontSize = 14.sp),
                    fontWeight = FontWeight.Bold,
                )
            }

            if (loading) {
                AiLoadingState(label = "Rephrasing text…")
            }

            // Rephrased Text Result Card (matching reference screenshots)
            val currentResult = results.getOrNull(activeResultIdx)
            if (currentResult != null) {
                val diff = remember(currentResult.original, currentResult.rephrased) {
                    computeWordDiff(currentResult.original, currentResult.rephrased)
                }
                val outWordCount = remember(currentResult.rephrased) { countWords(currentResult.rephrased) }
                val readMins = max(1, (outWordCount / 180f).roundToInt())

                Surface(
                    shape = RoundedCornerShape(18.dp),
                    color = Color.White,
                    border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    Column(
                        modifier = Modifier.padding(14.dp),
                        verticalArrangement = Arrangement.spacedBy(12.dp),
                    ) {
                        // Header row
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween,
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(6.dp),
                            ) {
                                Icon(
                                    imageVector = Icons.Filled.AutoAwesome,
                                    contentDescription = null,
                                    tint = blueHeader,
                                    modifier = Modifier.size(18.dp),
                                )
                                Text(
                                    text = "Rephrased Text",
                                    fontSize = 15.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = blueHeader,
                                )
                            }
                            Surface(
                                shape = RoundedCornerShape(999.dp),
                                color = blueSoft,
                            ) {
                                Text(
                                    text = currentResult.label ?: "${currentResult.style} · ${currentResult.length}",
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.SemiBold,
                                    color = blueHeader,
                                    modifier = Modifier.padding(horizontal = 9.dp, vertical = 4.dp),
                                )
                            }
                        }

                        // Circular action icons row: Copy, Share, Regenerate, Bookmark
                        Row(
                            horizontalArrangement = Arrangement.spacedBy(10.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            CircleActionIcon(
                                icon = if (copiedPulse) Icons.Filled.Check else Icons.Filled.ContentCopy,
                                contentDescription = "Copy",
                                active = copiedPulse,
                                onClick = {
                                    clipboard.setText(AnnotatedString(currentResult.rephrased))
                                    copiedPulse = true
                                },
                            )
                            CircleActionIcon(
                                icon = Icons.Filled.Share,
                                contentDescription = "Share",
                                onClick = {
                                    val shareIntent = Intent(Intent.ACTION_SEND).apply {
                                        type = "text/plain"
                                        putExtra(Intent.EXTRA_TEXT, currentResult.rephrased)
                                    }
                                    context.startActivity(Intent.createChooser(shareIntent, "Share rephrased text"))
                                },
                            )
                            CircleActionIcon(
                                icon = Icons.Filled.Refresh,
                                contentDescription = "Regenerate",
                                onClick = {
                                    runRephrase(
                                        sourceText = currentResult.original,
                                        targetStyle = style,
                                        targetLength = length,
                                        extraInstruction = "Provide a fresh alternative phrasing different from previous versions.",
                                        appendToVersions = true,
                                    )
                                },
                            )
                            CircleActionIcon(
                                icon = if (currentResult.saved) Icons.Filled.Bookmark else Icons.Filled.BookmarkBorder,
                                contentDescription = "Save response",
                                active = currentResult.saved,
                                onClick = {
                                    if (!currentResult.saved) {
                                        SavedAiResponsesStore.save(
                                            context = context,
                                            tool = "Text Paraphraser",
                                            subject = "${currentResult.style} · ${currentResult.length}",
                                            title = currentResult.original.take(64),
                                            content = currentResult.rephrased,
                                        )
                                        results = results.mapIndexed { idx, item ->
                                            if (idx == activeResultIdx) item.copy(saved = true) else item
                                        }
                                    }
                                },
                            )
                        }

                        // Formatted | Word Diff | Apply Fix row
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                        ) {
                            Surface(
                                onClick = { wordDiffMode = false },
                                shape = RoundedCornerShape(10.dp),
                                color = if (!wordDiffMode) blueSoft else Color(0xFFF8FAFC),
                                border = BorderStroke(1.dp, if (!wordDiffMode) blueBorder else Color(0xFFE2E8F0)),
                            ) {
                                Row(
                                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 7.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(4.dp),
                                ) {
                                    if (!wordDiffMode) {
                                        Icon(
                                            Icons.Filled.Check,
                                            contentDescription = null,
                                            tint = Color(0xFF0F172A),
                                            modifier = Modifier.size(13.dp),
                                        )
                                    }
                                    Text(
                                        "Formatted",
                                        fontSize = 12.sp,
                                        fontWeight = if (!wordDiffMode) FontWeight.SemiBold else FontWeight.Medium,
                                        color = Color(0xFF1E293B),
                                    )
                                }
                            }

                            Surface(
                                onClick = { wordDiffMode = true },
                                shape = RoundedCornerShape(10.dp),
                                color = if (wordDiffMode) blueSoft else Color(0xFFF8FAFC),
                                border = BorderStroke(1.dp, if (wordDiffMode) blueBorder else Color(0xFFE2E8F0)),
                            ) {
                                Row(
                                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 7.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(4.dp),
                                ) {
                                    if (wordDiffMode) {
                                        Icon(
                                            Icons.Filled.Check,
                                            contentDescription = null,
                                            tint = Color(0xFF0F172A),
                                            modifier = Modifier.size(13.dp),
                                        )
                                    }
                                    Text(
                                        "Word Diff",
                                        fontSize = 12.sp,
                                        fontWeight = if (wordDiffMode) FontWeight.SemiBold else FontWeight.Medium,
                                        color = Color(0xFF1E293B),
                                    )
                                }
                            }

                            Spacer(Modifier.weight(1f))

                            TextButton(
                                onClick = { text = currentResult.rephrased },
                            ) {
                                Icon(
                                    imageVector = Icons.Filled.AutoAwesome,
                                    contentDescription = null,
                                    tint = blueHeader,
                                    modifier = Modifier.size(15.dp),
                                )
                                Spacer(Modifier.width(4.dp))
                                Text(
                                    "Apply Fix",
                                    fontSize = 12.5.sp,
                                    fontWeight = FontWeight.SemiBold,
                                    color = blueHeader,
                                )
                            }
                        }

                        // Result Box (Word Diff or Formatted)
                        Surface(
                            shape = RoundedCornerShape(14.dp),
                            color = Color(0xFFFAFBFD),
                            border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                            modifier = Modifier.fillMaxWidth(),
                        ) {
                            Column(
                                modifier = Modifier.padding(14.dp),
                                verticalArrangement = Arrangement.spacedBy(10.dp),
                            ) {
                                if (wordDiffMode) {
                                    Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                                        Text(
                                            text = "-${diff.removedCount} removed",
                                            fontSize = 12.sp,
                                            fontWeight = FontWeight.SemiBold,
                                            color = Color(0xFFDC2626),
                                        )
                                        Text(
                                            text = "+${diff.addedCount} added",
                                            fontSize = 12.sp,
                                            fontWeight = FontWeight.SemiBold,
                                            color = Color(0xFF059669),
                                        )
                                    }
                                    val annotatedDiff = remember(diff) {
                                        buildAnnotatedString {
                                            diff.tokens.forEachIndexed { idx, token ->
                                                if (idx > 0) append(" ")
                                                when (token.op) {
                                                    DiffOp.UNCHANGED -> {
                                                        withStyle(SpanStyle(color = Color(0xFF111827))) {
                                                            append(token.word)
                                                        }
                                                    }
                                                    DiffOp.REMOVED -> {
                                                        withStyle(
                                                            SpanStyle(
                                                                color = Color(0xFFB91C1C),
                                                                background = Color(0xFFFEE2E2),
                                                                textDecoration = TextDecoration.LineThrough,
                                                            ),
                                                        ) {
                                                            append(token.word)
                                                        }
                                                    }
                                                    DiffOp.ADDED -> {
                                                        withStyle(
                                                            SpanStyle(
                                                                color = Color(0xFF047857),
                                                                background = Color(0xFFD1FAE5),
                                                                fontWeight = FontWeight.SemiBold,
                                                            ),
                                                        ) {
                                                            append(token.word)
                                                        }
                                                    }
                                                }
                                            }
                                        }
                                    }
                                    Text(
                                        text = annotatedDiff,
                                        fontSize = 14.sp,
                                        lineHeight = 22.sp,
                                    )
                                } else {
                                    Text(
                                        text = currentResult.rephrased,
                                        fontSize = 14.sp,
                                        lineHeight = 22.sp,
                                        color = Color(0xFF111827),
                                    )
                                }
                            }
                        }

                        // Word count + read time
                        Text(
                            text = "$outWordCount ${if (outWordCount == 1) "word" else "words"} · ~$readMins min read",
                            fontSize = 12.sp,
                            color = Color(0xFF64748B),
                        )

                        // Follow-up quick chips
                        FlowRow(
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            verticalArrangement = Arrangement.spacedBy(8.dp),
                        ) {
                            FollowUpActionChip(
                                label = "Explain simpler",
                                enabled = !loading,
                                onClick = {
                                    runRephrase(
                                        sourceText = currentResult.rephrased,
                                        targetStyle = "Simple",
                                        targetLength = "Shorter",
                                        extraInstruction = "Explain this in simpler, clearer language.",
                                        customLabel = "Simpler",
                                        appendToVersions = true,
                                    )
                                },
                            )
                            FollowUpActionChip(
                                label = "Exam-ready version",
                                enabled = !loading,
                                onClick = {
                                    runRephrase(
                                        sourceText = currentResult.rephrased,
                                        targetStyle = "Academic",
                                        targetLength = "Same Length",
                                        extraInstruction = "Polish into a crisp, high-scoring NEB exam answer.",
                                        customLabel = "Exam-ready",
                                        appendToVersions = true,
                                    )
                                },
                            )
                            FollowUpActionChip(
                                label = "Key takeaways",
                                enabled = !loading,
                                onClick = {
                                    runRephrase(
                                        sourceText = currentResult.rephrased,
                                        targetStyle = "Simple",
                                        targetLength = "Shorter",
                                        extraInstruction = "Summarize as 2-3 ultra-concise key takeaways.",
                                        customLabel = "Key takeaways",
                                        appendToVersions = true,
                                    )
                                },
                            )
                        }
                    }
                }

                // Result pagination bar (shown when multiple versions exist)
                if (results.size > 1) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(top = 2.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween,
                    ) {
                        val canPrev = activeResultIdx > 0
                        val canNext = activeResultIdx < results.lastIndex
                        Row(
                            modifier = Modifier
                                .clickable(enabled = canPrev) { activeResultIdx-- }
                                .padding(horizontal = 8.dp, vertical = 6.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Icon(
                                imageVector = Icons.AutoMirrored.Filled.KeyboardArrowLeft,
                                contentDescription = "Previous",
                                tint = if (canPrev) blueHeader else Color(0xFF94A3B8),
                                modifier = Modifier.size(18.dp),
                            )
                            Text(
                                "Previous",
                                fontSize = 13.sp,
                                fontWeight = FontWeight.SemiBold,
                                color = if (canPrev) blueHeader else Color(0xFF94A3B8),
                            )
                        }
                        Text(
                            text = "Result ${activeResultIdx + 1} of ${results.size}",
                            fontSize = 13.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFF0F172A),
                        )
                        Row(
                            modifier = Modifier
                                .clickable(enabled = canNext) { activeResultIdx++ }
                                .padding(horizontal = 8.dp, vertical = 6.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Text(
                                "Next",
                                fontSize = 13.sp,
                                fontWeight = FontWeight.SemiBold,
                                color = if (canNext) blueHeader else Color(0xFF94A3B8),
                            )
                            Icon(
                                imageVector = Icons.AutoMirrored.Filled.KeyboardArrowRight,
                                contentDescription = "Next",
                                tint = if (canNext) blueHeader else Color(0xFF94A3B8),
                                modifier = Modifier.size(18.dp),
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun CircleActionIcon(
    icon: ImageVector,
    contentDescription: String,
    active: Boolean = false,
    onClick: () -> Unit,
) {
    val blueHeader = Color(0xFF2563EB)
    Surface(
        onClick = onClick,
        shape = CircleShape,
        color = if (active) Color(0xFFEFF6FF) else Color.White,
        border = BorderStroke(1.dp, if (active) Color(0xFF93C5FD) else Color(0xFFE2E8F0)),
        modifier = Modifier.size(38.dp),
    ) {
        Box(contentAlignment = Alignment.Center) {
            Icon(
                imageVector = icon,
                contentDescription = contentDescription,
                tint = if (active) blueHeader else Color(0xFF475569),
                modifier = Modifier.size(17.dp),
            )
        }
    }
}

@Composable
private fun FollowUpActionChip(
    label: String,
    enabled: Boolean,
    onClick: () -> Unit,
) {
    val blueHeader = Color(0xFF2563EB)
    Surface(
        onClick = { if (enabled) onClick() },
        shape = RoundedCornerShape(999.dp),
        color = Color(0xFFF8FAFC),
        border = BorderStroke(1.dp, Color(0xFFCBD5E1)),
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 12.dp, vertical = 7.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(5.dp),
        ) {
            Icon(
                imageVector = Icons.AutoMirrored.Filled.ArrowForward,
                contentDescription = null,
                tint = blueHeader,
                modifier = Modifier.size(14.dp),
            )
            Text(
                text = label,
                fontSize = 12.sp,
                fontWeight = FontWeight.SemiBold,
                color = blueHeader,
            )
        }
    }
}
