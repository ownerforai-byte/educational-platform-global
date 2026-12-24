package com.ravikisan.platform.compose.ui.screens.ai

import android.content.Context
import android.content.Intent
import androidx.compose.animation.AnimatedVisibility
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
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.Bookmark
import androidx.compose.material.icons.filled.DeleteOutline
import androidx.compose.material.icons.filled.ExpandLess
import androidx.compose.material.icons.filled.ExpandMore
import androidx.compose.material.icons.filled.Folder
import androidx.compose.material.icons.filled.PushPin
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Share
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ravikisan.platform.compose.ui.screens.ai.local.AiToolHistoryStore
import org.json.JSONArray
import org.json.JSONObject

data class SavedAiResponse(
    val id: String,
    val tool: String,
    val subject: String,
    val title: String,
    val content: String,
    val createdAt: Long,
    val pinned: Boolean = false,
    val sourceKey: String = "saved_ai_responses",
)

object SavedAiResponsesStore {
    private const val TOOL_KEY = "saved_ai_responses"
    private const val PREFS_NAME = "rn_saved_ai_responses"

    fun save(
        context: Context,
        tool: String,
        subject: String,
        title: String,
        content: String,
    ) {
        val current = readExplicit(context).toMutableList()
        val id = "${System.currentTimeMillis()}_${title.hashCode()}"
        current.add(
            0,
            SavedAiResponse(
                id = id,
                tool = tool,
                subject = subject.ifBlank { "General" },
                title = title.ifBlank { tool },
                content = content,
                createdAt = System.currentTimeMillis(),
                pinned = false,
                sourceKey = TOOL_KEY,
            ),
        )
        writeExplicit(context, current.take(100))
    }

    fun loadAll(context: Context): List<SavedAiResponse> {
        val list = mutableListOf<SavedAiResponse>()
        list.addAll(readExplicit(context))

        val toolSources = listOf(
            Triple("rn_writing_coach_history", "AI Writing Coach", "English"),
            Triple("rn_paraphraser_history", "Text Paraphraser", "General"),
            Triple("rn_question_assistant_history", "AI Question Assistant", "General"),
            Triple("rn_practical_assistant_history", "Practical Assistant", "Science"),
            Triple("rn_answer_checker_history", "Answer Checker", "Exam Prep"),
            Triple("rn_model_papers_history", "Model Paper", "Exam Prep"),
            Triple("rn_hot_repeats_history", "Hot Repeats", "Exam Prep"),
            Triple("rn_pattern_reports_history", "Pattern Report", "Exam Prep"),
        )
        toolSources.forEach { (prefsName, toolLabel, defaultSubject) ->
            val raw = AiToolHistoryStore.readLocal(context, prefsName)
            runCatching {
                val arr = JSONArray(raw)
                for (i in 0 until arr.length()) {
                    val obj = arr.optJSONObject(i) ?: continue
                    val id = obj.optString("id").ifBlank { "${prefsName}_$i" }
                    val subject = obj.optString("subject").ifBlank { defaultSubject }
                    val title = obj.optString("prompt")
                        .ifBlank { obj.optString("question") }
                        .ifBlank { obj.optString("input") }
                        .ifBlank { obj.optString("title") }
                        .ifBlank { toolLabel }
                        .take(90)
                    val content = obj.optString("answer")
                        .ifBlank { obj.optString("output") }
                        .ifBlank { obj.optString("feedback") }
                        .ifBlank { obj.optString("report") }
                        .ifBlank { obj.optString("summary") }
                    val ts = obj.optLong("createdAt", obj.optLong("timestamp", System.currentTimeMillis()))
                    if (content.isNotBlank()) {
                        list.add(
                            SavedAiResponse(
                                id = id,
                                tool = toolLabel,
                                subject = subject,
                                title = title,
                                content = content,
                                createdAt = ts,
                                pinned = obj.optBoolean("pinned", false),
                                sourceKey = prefsName,
                            ),
                        )
                    }
                }
            }
        }
        return list.sortedWith(compareByDescending<SavedAiResponse> { it.pinned }.thenByDescending { it.createdAt })
    }

    fun togglePin(context: Context, item: SavedAiResponse) {
        if (item.sourceKey == TOOL_KEY) {
            val updated = readExplicit(context).map {
                if (it.id == item.id) it.copy(pinned = !it.pinned) else it
            }
            writeExplicit(context, updated)
        } else {
            val promoted = item.copy(pinned = !item.pinned, sourceKey = TOOL_KEY)
            val updated = readExplicit(context).filterNot { it.id == item.id } + promoted
            writeExplicit(context, updated)
        }
    }

    fun delete(context: Context, item: SavedAiResponse) {
        if (item.sourceKey == TOOL_KEY) {
            writeExplicit(context, readExplicit(context).filterNot { it.id == item.id })
        } else {
            val raw = AiToolHistoryStore.readLocal(context, item.sourceKey)
            runCatching {
                val arr = JSONArray(raw)
                val next = JSONArray()
                for (i in 0 until arr.length()) {
                    val obj = arr.optJSONObject(i) ?: continue
                    val id = obj.optString("id").ifBlank { "${item.sourceKey}_$i" }
                    if (id != item.id) next.put(obj)
                }
                context.applicationContext
                    .getSharedPreferences(item.sourceKey, Context.MODE_PRIVATE)
                    .edit()
                    .putString("entries", next.toString())
                    .apply()
            }
        }
    }

    private fun readExplicit(context: Context): List<SavedAiResponse> {
        val raw = AiToolHistoryStore.readLocal(context, PREFS_NAME)
        val out = mutableListOf<SavedAiResponse>()
        runCatching {
            val arr = JSONArray(raw)
            for (i in 0 until arr.length()) {
                val o = arr.optJSONObject(i) ?: continue
                out.add(
                    SavedAiResponse(
                        id = o.optString("id"),
                        tool = o.optString("tool", "AI Tool"),
                        subject = o.optString("subject", "General"),
                        title = o.optString("title", "Saved response"),
                        content = o.optString("content", ""),
                        createdAt = o.optLong("createdAt", System.currentTimeMillis()),
                        pinned = o.optBoolean("pinned", false),
                        sourceKey = TOOL_KEY,
                    ),
                )
            }
        }
        return out
    }

    private fun writeExplicit(context: Context, items: List<SavedAiResponse>) {
        val arr = JSONArray()
        items.forEach { item ->
            arr.put(
                JSONObject().apply {
                    put("id", item.id)
                    put("tool", item.tool)
                    put("subject", item.subject)
                    put("title", item.title)
                    put("content", item.content)
                    put("createdAt", item.createdAt)
                    put("pinned", item.pinned)
                },
            )
        }
        AiToolHistoryStore.writeAndSync(context, TOOL_KEY, PREFS_NAME, arr.toString())
    }
}

@Composable
fun SavedAiResponsesScreen(onBack: () -> Unit) {
    val context = LocalContext.current
    var items by remember { mutableStateOf(SavedAiResponsesStore.loadAll(context)) }
    var query by rememberSaveable { mutableStateOf("") }
    var pinnedOnly by rememberSaveable { mutableStateOf(false) }
    var selectedSubject by rememberSaveable { mutableStateOf("All Subjects") }
    var selectedTool by rememberSaveable { mutableStateOf("All") }
    var expandedId by rememberSaveable { mutableStateOf<String?>(null) }

    LaunchedEffect(Unit) {
        AiToolHistoryStore.pullFromFirestore(context, "saved_ai_responses", "rn_saved_ai_responses") {
            items = SavedAiResponsesStore.loadAll(context)
        }
    }

    val subjects = remember(items) {
        listOf("All Subjects") + items.map { it.subject }.filter { it.isNotBlank() }.distinct()
    }
    val tools = remember(items) {
        listOf("All") + items.map { it.tool }.filter { it.isNotBlank() }.distinct()
    }

    val filtered = remember(items, query, pinnedOnly, selectedSubject, selectedTool) {
        val q = query.trim().lowercase()
        items.filter { item ->
            (!pinnedOnly || item.pinned) &&
                (selectedSubject == "All Subjects" || item.subject == selectedSubject) &&
                (selectedTool == "All" || item.tool == selectedTool) &&
                (q.isEmpty() || item.title.lowercase().contains(q) || item.subject.lowercase().contains(q) || item.tool.lowercase().contains(q) || item.content.lowercase().contains(q))
        }
    }

    val grouped = remember(filtered) {
        filtered.groupBy { it.tool }.toList().sortedWith(
            compareByDescending<Pair<String, List<SavedAiResponse>>> { it.second.size }
                .thenBy { it.first.lowercase() },
        )
    }

    Column(
        Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background),
    ) {
        // Top header bar
        Row(
            Modifier
                .fillMaxWidth()
                .background(MaterialTheme.colorScheme.primary)
                .padding(horizontal = 8.dp, vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            IconButton(onClick = onBack) {
                Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back", tint = Color.White)
            }
            Text(
                "Saved AI Responses",
                Modifier.weight(1f),
                color = Color.White,
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.Bold,
            )
            IconButton(onClick = {
                val summary = filtered.take(10).joinToString("\n\n---\n\n") {
                    "[${it.tool} · ${it.subject}] ${it.title}\n${it.content}"
                }.ifBlank { "No saved AI responses yet." }
                val shareIntent = Intent(Intent.ACTION_SEND).apply {
                    type = "text/plain"
                    putExtra(Intent.EXTRA_TEXT, summary)
                }
                context.startActivity(Intent.createChooser(shareIntent, "Export Saved AI Responses"))
            }) {
                Icon(Icons.Filled.Share, contentDescription = "Export saved responses", tint = Color.White)
            }
        }

        // Search input
        OutlinedTextField(
            value = query,
            onValueChange = { query = it },
            placeholder = { Text("Search saved prompts, subjects, ...", fontSize = 13.sp) },
            leadingIcon = { Icon(Icons.Filled.Search, contentDescription = null, modifier = Modifier.size(18.dp)) },
            singleLine = true,
            shape = RoundedCornerShape(16.dp),
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 10.dp),
        )

        // Subject filter chips
        Row(
            Modifier
                .fillMaxWidth()
                .horizontalScroll(rememberScrollState())
                .padding(horizontal = 16.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            SavedFilterChip(
                label = "Pinned",
                selected = pinnedOnly,
                leadingIcon = Icons.Filled.PushPin,
                onClick = { pinnedOnly = !pinnedOnly },
            )
            subjects.forEach { subj ->
                SavedFilterChip(
                    label = subj,
                    selected = selectedSubject == subj,
                    leadingIcon = if (subj == "All Subjects") null else Icons.Filled.Folder,
                    onClick = { selectedSubject = subj },
                )
            }
        }

        Spacer(Modifier.height(8.dp))

        // Tool filter chips
        Row(
            Modifier
                .fillMaxWidth()
                .horizontalScroll(rememberScrollState())
                .padding(horizontal = 16.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            tools.forEach { tool ->
                SavedFilterChip(
                    label = tool,
                    selected = selectedTool == tool,
                    onClick = { selectedTool = tool },
                )
            }
        }

        Spacer(Modifier.height(10.dp))

        if (filtered.isEmpty()) {
            Box(
                Modifier
                    .fillMaxSize()
                    .padding(24.dp),
                contentAlignment = Alignment.Center,
            ) {
                Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Icon(
                        Icons.Filled.Bookmark,
                        contentDescription = null,
                        tint = MaterialTheme.colorScheme.primary,
                        modifier = Modifier.size(40.dp),
                    )
                    Text("No saved AI responses yet", fontWeight = FontWeight.Bold, fontSize = 15.sp)
                    Text(
                        "Use AI Writing Coach, Text Paraphraser, Question Assistant, or Past Paper AI to save responses here.",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }
        } else {
            LazyColumn(
                Modifier.fillMaxSize(),
                contentPadding = PaddingValues(horizontal = 16.dp, vertical = 4.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                grouped.forEach { (tool, entries) ->
                    item(key = "header_$tool") {
                        Row(
                            Modifier
                                .fillMaxWidth()
                                .padding(top = 6.dp, bottom = 2.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                        ) {
                            Text(
                                tool,
                                fontSize = 13.sp,
                                fontWeight = FontWeight.Bold,
                                color = MaterialTheme.colorScheme.primary,
                                modifier = Modifier.weight(1f),
                            )
                            Text(
                                "${entries.size}",
                                fontSize = 11.sp,
                                fontWeight = FontWeight.SemiBold,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                        }
                    }
                    items(entries, key = { "${it.sourceKey}_${it.id}" }) { entry ->
                    val expanded = expandedId == entry.id
                    Surface(
                        shape = RoundedCornerShape(16.dp),
                        color = MaterialTheme.colorScheme.surface,
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.6f)),
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable { expandedId = if (expanded) null else entry.id },
                    ) {
                        Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            Row(
                                Modifier.fillMaxWidth(),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(6.dp),
                            ) {
                                Surface(
                                    shape = RoundedCornerShape(50),
                                    color = Color(0xFFE0F2FE),
                                ) {
                                    Text(
                                        entry.tool,
                                        fontSize = 11.sp,
                                        fontWeight = FontWeight.SemiBold,
                                        color = Color(0xFF0369A1),
                                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp),
                                    )
                                }
                                Surface(
                                    shape = RoundedCornerShape(50),
                                    color = Color(0xFFDCFCE7),
                                ) {
                                    Row(
                                        Modifier.padding(horizontal = 8.dp, vertical = 3.dp),
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(4.dp),
                                    ) {
                                        Icon(Icons.Filled.Folder, contentDescription = null, tint = Color(0xFF15803D), modifier = Modifier.size(12.dp))
                                        Text(entry.subject, fontSize = 11.sp, fontWeight = FontWeight.SemiBold, color = Color(0xFF15803D))
                                    }
                                }
                                Spacer(Modifier.weight(1f))
                                Icon(
                                    Icons.Filled.PushPin,
                                    contentDescription = "Pin",
                                    tint = if (entry.pinned) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = 0.4f),
                                    modifier = Modifier
                                        .size(18.dp)
                                        .clickable {
                                            SavedAiResponsesStore.togglePin(context, entry)
                                            items = SavedAiResponsesStore.loadAll(context)
                                        },
                                )
                                Icon(
                                    Icons.Filled.DeleteOutline,
                                    contentDescription = "Delete",
                                    tint = Color(0xFFEF4444),
                                    modifier = Modifier
                                        .size(19.dp)
                                        .clickable {
                                            SavedAiResponsesStore.delete(context, entry)
                                            items = SavedAiResponsesStore.loadAll(context)
                                        },
                                )
                                Icon(
                                    if (expanded) Icons.Filled.ExpandLess else Icons.Filled.ExpandMore,
                                    contentDescription = null,
                                    tint = MaterialTheme.colorScheme.onSurfaceVariant,
                                    modifier = Modifier.size(20.dp),
                                )
                            }
                            Text(
                                entry.title,
                                fontSize = 14.sp,
                                fontWeight = FontWeight.SemiBold,
                                maxLines = if (expanded) 4 else 2,
                                overflow = TextOverflow.Ellipsis,
                            )
                            Text(
                                formatRelativeTime(entry.createdAt),
                                fontSize = 11.sp,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                            AnimatedVisibility(visible = expanded) {
                                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                    HorizontalDivider()
                                    Text(
                                        entry.content,
                                        style = MaterialTheme.typography.bodySmall,
                                        color = MaterialTheme.colorScheme.onSurface,
                                    )
                                }
                            }
                        }
                    }
                    }
                }
            }
        }
    }
}

@Composable
private fun SavedFilterChip(
    label: String,
    selected: Boolean,
    leadingIcon: androidx.compose.ui.graphics.vector.ImageVector? = null,
    onClick: () -> Unit,
) {
    Surface(
        shape = RoundedCornerShape(50),
        color = if (selected) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.surface,
        border = if (selected) null else BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.7f)),
        modifier = Modifier
            .clip(RoundedCornerShape(50))
            .clickable(onClick = onClick),
    ) {
        Row(
            Modifier.padding(horizontal = 12.dp, vertical = 7.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(5.dp),
        ) {
            if (leadingIcon != null) {
                Icon(
                    leadingIcon,
                    contentDescription = null,
                    tint = if (selected) Color.White else MaterialTheme.colorScheme.primary,
                    modifier = Modifier.size(14.dp),
                )
            }
            Text(
                label,
                fontSize = 12.sp,
                fontWeight = FontWeight.SemiBold,
                color = if (selected) Color.White else MaterialTheme.colorScheme.onSurface,
            )
        }
    }
}

private fun formatRelativeTime(ts: Long): String {
    val diff = (System.currentTimeMillis() - ts).coerceAtLeast(0L)
    val mins = diff / 60_000L
    val hours = mins / 60L
    val days = hours / 24L
    return when {
        mins < 1 -> "Just now"
        mins < 60 -> "${mins}m ago"
        hours < 24 -> "${hours}h ago"
        else -> "${days}d ago"
    }
}
