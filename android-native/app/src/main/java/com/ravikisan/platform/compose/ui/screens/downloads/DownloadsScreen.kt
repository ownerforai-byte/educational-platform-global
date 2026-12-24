package com.ravikisan.platform.compose.ui.screens.downloads

import android.content.Context
import android.os.StatFs
import com.ravikisan.platform.compose.ui.components.common.RnListCardSkeleton
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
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
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.ExitToApp
import androidx.compose.material.icons.filled.AddCircleOutline
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.CloudOff
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.DeleteOutline
import androidx.compose.material.icons.filled.Description
import androidx.compose.material.icons.filled.ExpandLess
import androidx.compose.material.icons.filled.ExpandMore
import androidx.compose.material.icons.filled.Lightbulb
import androidx.compose.material.icons.filled.MenuBook
import androidx.compose.material.icons.filled.MoreVert
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.Quiz
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.WifiOff
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import com.ravikisan.platform.compose.ui.screens.downloads.local.StoredPack
import com.ravikisan.platform.compose.ui.screens.mynotes.AccessLevel
import com.ravikisan.platform.compose.ui.screens.mynotes.SectionLockedCard
import com.ravikisan.platform.compose.ui.screens.mynotes.hasLevel
import kotlinx.coroutines.delay
import org.json.JSONObject
import java.io.File
import java.time.format.DateTimeFormatter

private val DownloadsTeal = Color(0xFF0B6B8A)
private val DownloadsBg = Color(0xFFF6F8FA)
private val OfflineEmerald = Color(0xFF059669)
private val OfflineEmeraldSoft = Color(0xFFD1FAE5)

private data class OfflineQuizQuestion(
    val prompt: String,
    val options: List<String>,
    val correctIndex: Int,
    val explanation: String,
)

private data class OfflineSavedQuiz(
    val prefName: String,
    val prefKey: String,
    val title: String,
    val subject: String,
    val savedAtMs: Long,
    val byteSize: Long,
    val questions: List<OfflineQuizQuestion>,
)

private fun loadOfflineSavedQuizzes(context: Context): List<OfflineSavedQuiz> {
    val result = mutableListOf<OfflineSavedQuiz>()
    val prefsDir = File(context.applicationInfo.dataDir, "shared_prefs")
    val prefNames = prefsDir.listFiles()
        ?.mapNotNull { file ->
            val n = file.name
            if (n.startsWith("quiz-v1-") && n.endsWith(".xml")) n.removeSuffix(".xml") else null
        }
        ?.ifEmpty { listOf("quiz-v1-guest") }
        ?: listOf("quiz-v1-guest")

    for (prefName in prefNames.distinct()) {
        val prefs = context.getSharedPreferences(prefName, Context.MODE_PRIVATE)
        for ((key, value) in prefs.all) {
            if (!key.startsWith("set.") || value !is String) continue
            try {
                val obj = JSONObject(value)
                val arr = obj.optJSONArray("questions") ?: continue
                if (arr.length() == 0) continue
                val questions = buildList {
                    for (i in 0 until arr.length()) {
                        val q = arr.optJSONObject(i) ?: continue
                        val optsArr = q.optJSONArray("options") ?: continue
                        val opts = buildList {
                            for (j in 0 until optsArr.length()) {
                                add(optsArr.optString(j))
                            }
                        }
                        if (opts.isEmpty()) continue
                        add(
                            OfflineQuizQuestion(
                                prompt = q.optString("prompt"),
                                options = opts,
                                correctIndex = q.optInt("answerIndex", q.optInt("correctIndex", 0)),
                                explanation = q.optString("explanation", ""),
                            ),
                        )
                    }
                }
                if (questions.isEmpty()) continue
                val title = obj.optString("title").ifBlank {
                    key.removePrefix("set.").replace('-', ' ').replaceFirstChar { it.uppercase() } + " — Quiz"
                }
                result += OfflineSavedQuiz(
                    prefName = prefName,
                    prefKey = key,
                    title = title,
                    subject = obj.optString("subject", "Chapter Quiz"),
                    savedAtMs = obj.optLong("saved", 0L),
                    byteSize = value.toByteArray(Charsets.UTF_8).size.toLong(),
                    questions = questions,
                )
            } catch (_: Exception) {
                // Ignore malformed cached entries
            }
        }
    }
    return result.sortedByDescending { it.savedAtMs }
}

private fun formatBytesCompact(bytes: Long): String {
    if (bytes <= 0L) return "0 B"
    val kb = bytes / 1024.0
    if (kb < 1024.0) return "${kb.toInt().coerceAtLeast(1)} KB"
    val mb = kb / 1024.0
    if (mb < 1024.0) return String.format("%.1f MB", mb)
    val gb = mb / 1024.0
    return String.format("%.1f GB", gb)
}

private fun formatDaysAgo(savedAtMs: Long): String {
    if (savedAtMs <= 0L) return "Saved"
    val diffDays = ((System.currentTimeMillis() - savedAtMs) / (1000L * 60 * 60 * 24)).coerceAtLeast(0L)
    return if (diffDays == 0L) "Today" else "${diffDays}d ago"
}

/**
 * /downloads — My Downloads hub with Materials & Quizzes tabs, storage summary card,
 * download search, unit pack saver, and offline quiz practice player.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun DownloadsScreen(
    viewModel: DownloadsViewModel = hiltViewModel(),
    onGoHome: () -> Unit = {},
    onOpenPyqBank: () -> Unit = {},
) {
    val state by viewModel.state.collectAsState()
    val context = LocalContext.current
    var reading by remember { mutableStateOf<StoredPack?>(null) }
    var activeQuiz by remember { mutableStateOf<OfflineSavedQuiz?>(null) }
    var selectedTab by remember { mutableIntStateOf(0) } // 0 = Materials, 1 = Quizzes
    var searchQuery by remember { mutableStateOf("") }
    var showAddUnit by remember { mutableStateOf(false) }
    var showMoreMenu by remember { mutableStateOf(false) }
    var quizReloadTick by remember { mutableIntStateOf(0) }

    // Website SparkGate route mode: /downloads is owner-only (navigation.ts).
    if (!hasLevel(state.access, AccessLevel.OWNER)) {
        SectionLockedCard(
            title = "Offline Study",
            description = "Save units offline inside the app — notes, past questions, drills and formulas stored on your device.",
            onGoHome = onGoHome,
            current = state.access,
            required = AccessLevel.OWNER,
        )
        return
    }

    // Website `setTimeout(() => setJustSaved(false), 2500)`.
    LaunchedEffect(state.justSaved) {
        if (state.justSaved) {
            delay(2500)
            viewModel.clearJustSaved()
        }
    }

    val offlineQuizzes = remember(quizReloadTick, state.savedPacks.size) {
        loadOfflineSavedQuizzes(context)
    }

    reading?.let { pack ->
        PackReader(pack = pack, onClose = { reading = null })
        return
    }

    activeQuiz?.let { quiz ->
        OfflineQuizPracticeScreen(
            quiz = quiz,
            onExit = { activeQuiz = null },
        )
        return
    }

    val materialsBytes = remember(state.savedPacks) {
        state.savedPacks.sumOf { it.markdown.toByteArray(Charsets.UTF_8).size.toLong().coerceAtLeast(1024L) }
    }
    val quizzesBytes = remember(offlineQuizzes) {
        offlineQuizzes.sumOf { it.byteSize }
    }
    val totalBytes = materialsBytes + quizzesBytes
    val totalItems = state.savedPacks.size + offlineQuizzes.size
    val freeDeviceBytes = remember(quizReloadTick) {
        runCatching { StatFs(context.filesDir.path).availableBytes }.getOrDefault(0L)
    }

    val filteredPacks = remember(state.savedPacks, searchQuery) {
        val q = searchQuery.trim().lowercase()
        if (q.isEmpty()) state.savedPacks
        else state.savedPacks.filter {
            it.title.lowercase().contains(q) || it.id.lowercase().contains(q)
        }
    }
    val filteredQuizzes = remember(offlineQuizzes, searchQuery) {
        val q = searchQuery.trim().lowercase()
        if (q.isEmpty()) offlineQuizzes
        else offlineQuizzes.filter {
            it.title.lowercase().contains(q) || it.subject.lowercase().contains(q)
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(DownloadsBg),
    ) {
        // Teal header + tabs matching My Downloads screenshot
        Surface(color = DownloadsTeal) {
            Column(Modifier.fillMaxWidth()) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 8.dp, vertical = 10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    IconButton(onClick = onGoHome) {
                        Icon(
                            Icons.AutoMirrored.Filled.ArrowBack,
                            contentDescription = "Back",
                            tint = Color.White,
                        )
                    }
                    Text(
                        "My Downloads",
                        modifier = Modifier.weight(1f),
                        color = Color.White,
                        fontSize = 18.sp,
                        fontWeight = FontWeight.Bold,
                    )
                    IconButton(onClick = { quizReloadTick++ }) {
                        Icon(
                            Icons.Filled.Refresh,
                            contentDescription = "Refresh",
                            tint = Color.White,
                        )
                    }
                    Box {
                        IconButton(onClick = { showMoreMenu = true }) {
                            Icon(
                                Icons.Filled.MoreVert,
                                contentDescription = "More options",
                                tint = Color.White,
                            )
                        }
                        DropdownMenu(
                            expanded = showMoreMenu,
                            onDismissRequest = { showMoreMenu = false },
                        ) {
                            DropdownMenuItem(
                                text = { Text(if (showAddUnit) "Hide unit downloader" else "Download a unit") },
                                onClick = {
                                    showAddUnit = !showAddUnit
                                    selectedTab = 0
                                    showMoreMenu = false
                                },
                            )
                            DropdownMenuItem(
                                text = { Text("Refresh offline items") },
                                onClick = {
                                    quizReloadTick++
                                    showMoreMenu = false
                                },
                            )
                        }
                    }
                }

                // Materials (N) | Quizzes (M) tabs
                Row(Modifier.fillMaxWidth()) {
                    listOf(
                        Triple(0, "Materials (${state.savedPacks.size})", Icons.Filled.Description),
                        Triple(1, "Quizzes (${offlineQuizzes.size})", Icons.Filled.Quiz),
                    ).forEach { (idx, label, icon) ->
                        val active = selectedTab == idx
                        Column(
                            modifier = Modifier
                                .weight(1f)
                                .clickable { selectedTab = idx }
                                .padding(top = 6.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                        ) {
                            Icon(
                                icon,
                                contentDescription = null,
                                tint = if (active) Color.White else Color.White.copy(alpha = 0.72f),
                                modifier = Modifier.size(18.dp),
                            )
                            Spacer(Modifier.height(3.dp))
                            Text(
                                label,
                                color = if (active) Color.White else Color.White.copy(alpha = 0.78f),
                                fontSize = 13.sp,
                                fontWeight = if (active) FontWeight.SemiBold else FontWeight.Normal,
                            )
                            Spacer(Modifier.height(8.dp))
                            Box(
                                modifier = Modifier
                                    .fillMaxWidth(0.55f)
                                    .height(3.dp)
                                    .background(
                                        if (active) Color.White else Color.Transparent,
                                        RoundedCornerShape(topStart = 2.dp, topEnd = 2.dp),
                                    ),
                            )
                        }
                    }
                }
            }
        }

        Column(
            modifier = Modifier
                .fillMaxSize()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 14.dp, vertical = 14.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            // Storage Summary Card
            Surface(
                shape = RoundedCornerShape(16.dp),
                color = Color.White,
                border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(14.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Box(
                            modifier = Modifier
                                .size(38.dp)
                                .background(Color(0xFFE6F3F8), RoundedCornerShape(10.dp)),
                            contentAlignment = Alignment.Center,
                        ) {
                            Icon(
                                Icons.Filled.CheckCircle,
                                contentDescription = null,
                                tint = DownloadsTeal,
                                modifier = Modifier.size(20.dp),
                            )
                        }
                        Spacer(Modifier.width(10.dp))
                        Column(Modifier.weight(1f)) {
                            Text(
                                "$totalItems items saved offline",
                                fontSize = 14.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color(0xFF111827),
                            )
                            Text(
                                "${formatBytesCompact(totalBytes)} used by Verner",
                                fontSize = 12.sp,
                                color = Color(0xFF6B7280),
                            )
                        }
                        Surface(
                            shape = RoundedCornerShape(999.dp),
                            color = Color(0xFFE6F3F8),
                        ) {
                            Text(
                                formatBytesCompact(totalBytes),
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Bold,
                                color = DownloadsTeal,
                            )
                        }
                    }

                    // Thin storage bar
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(6.dp)
                            .clip(RoundedCornerShape(999.dp))
                            .background(Color(0xFFE5E7EB)),
                    ) {
                        val ratio = if (freeDeviceBytes > 0L) {
                            (totalBytes.toFloat() / (totalBytes + freeDeviceBytes).toFloat()).coerceIn(0.03f, 1f)
                        } else 0.08f
                        Box(
                            modifier = Modifier
                                .fillMaxWidth(ratio)
                                .height(6.dp)
                                .background(DownloadsTeal, RoundedCornerShape(999.dp)),
                        )
                    }

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                    ) {
                        Text(
                            "● Verner ${formatBytesCompact(totalBytes)}",
                            fontSize = 11.sp,
                            color = Color(0xFF4B5563),
                        )
                        Text(
                            "Free ${formatBytesCompact(freeDeviceBytes)}",
                            fontSize = 11.sp,
                            color = Color(0xFF6B7280),
                        )
                    }

                    Surface(
                        shape = RoundedCornerShape(10.dp),
                        color = Color(0xFFF9FAFB),
                        border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(horizontal = 12.dp, vertical = 8.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                        ) {
                            Text(
                                "Materials ${formatBytesCompact(materialsBytes)}",
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Medium,
                                color = DownloadsTeal,
                            )
                            Text(
                                "Quizzes ${formatBytesCompact(quizzesBytes)}",
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Medium,
                                color = OfflineEmerald,
                            )
                        }
                    }
                }
            }

            // Search downloads bar
            Surface(
                shape = RoundedCornerShape(14.dp),
                color = Color.White,
                border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 12.dp, vertical = 11.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Icon(
                        Icons.Filled.Search,
                        contentDescription = null,
                        tint = Color(0xFF6B7280),
                        modifier = Modifier.size(18.dp),
                    )
                    Spacer(Modifier.width(8.dp))
                    Box(Modifier.weight(1f)) {
                        if (searchQuery.isEmpty()) {
                            Text(
                                "Search downloads...",
                                fontSize = 13.sp,
                                color = Color(0xFF9CA3AF),
                            )
                        }
                        BasicTextField(
                            value = searchQuery,
                            onValueChange = { searchQuery = it },
                            singleLine = true,
                            textStyle = TextStyle(fontSize = 13.sp, color = Color(0xFF111827)),
                            modifier = Modifier.fillMaxWidth(),
                        )
                    }
                }
            }

            if (selectedTab == 0) {
                // Collapsible Download a Unit card
                Surface(
                    shape = RoundedCornerShape(14.dp),
                    color = Color.White,
                    border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
                ) {
                    Column(Modifier.fillMaxWidth()) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable { showAddUnit = !showAddUnit }
                                .padding(horizontal = 14.dp, vertical = 12.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Icon(
                                Icons.Filled.AddCircleOutline,
                                contentDescription = null,
                                tint = DownloadsTeal,
                                modifier = Modifier.size(18.dp),
                            )
                            Spacer(Modifier.width(8.dp))
                            Text(
                                "Save a unit for offline reading",
                                modifier = Modifier.weight(1f),
                                fontSize = 13.sp,
                                fontWeight = FontWeight.SemiBold,
                                color = Color(0xFF111827),
                            )
                            Icon(
                                if (showAddUnit) Icons.Filled.ExpandLess else Icons.Filled.ExpandMore,
                                contentDescription = null,
                                tint = Color(0xFF6B7280),
                            )
                        }
                        if (showAddUnit) {
                            Column(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(start = 14.dp, end = 14.dp, bottom = 14.dp),
                                verticalArrangement = Arrangement.spacedBy(12.dp),
                            ) {
                                SubjectUnitPickers(state, viewModel)
                                when {
                                    state.unitsError != null -> EmptyCard(state.unitsError ?: "")
                                    state.loadingPack -> Row(verticalAlignment = Alignment.CenterVertically) {
                                        RnListCardSkeleton(count = 2)
                                        Text("Preparing pack…", style = MaterialTheme.typography.bodySmall)
                                    }
                                    state.packUnavailable || state.packCount == 0 -> PackComingSoon(onOpenPyqBank)
                                    state.pack != null -> PackPreviewCard(state, viewModel)
                                }
                            }
                        }
                    }
                }

                if (filteredPacks.isEmpty()) {
                    EmptyCard(
                        if (state.savedPacks.isEmpty()) "No offline materials saved yet. Tap above to save a unit."
                        else "No materials match \"$searchQuery\".",
                    )
                } else {
                    filteredPacks.forEach { saved ->
                        SavedPackRow(
                            saved = saved,
                            onRead = { reading = saved },
                            onRemove = { viewModel.removePack(saved.id) },
                        )
                    }
                }
            } else {
                if (filteredQuizzes.isEmpty()) {
                    EmptyCard(
                        if (offlineQuizzes.isEmpty()) "No offline quizzes saved yet. Play a chapter quiz to cache it offline."
                        else "No quizzes match \"$searchQuery\".",
                    )
                } else {
                    filteredQuizzes.forEach { quiz ->
                        OfflineQuizCard(
                            quiz = quiz,
                            onPlay = { activeQuiz = quiz },
                            onDelete = {
                                context.getSharedPreferences(quiz.prefName, Context.MODE_PRIVATE)
                                    .edit()
                                    .remove(quiz.prefKey)
                                    .apply()
                                quizReloadTick++
                            },
                        )
                    }
                }
            }

            Spacer(Modifier.height(20.dp))
        }
    }
}

@Composable
private fun OfflineQuizCard(
    quiz: OfflineSavedQuiz,
    onPlay: () -> Unit,
    onDelete: () -> Unit,
) {
    Surface(
        shape = RoundedCornerShape(16.dp),
        color = Color.White,
        border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onPlay),
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(14.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Box(
                    modifier = Modifier
                        .size(44.dp)
                        .background(Color(0xFFECFDF5), RoundedCornerShape(12.dp)),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        Icons.Filled.MenuBook,
                        contentDescription = null,
                        tint = OfflineEmerald,
                        modifier = Modifier.size(22.dp),
                    )
                }
                Spacer(Modifier.width(12.dp))
                Column(Modifier.weight(1f)) {
                    Text(
                        quiz.title,
                        fontSize = 14.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color(0xFF111827),
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                    )
                    Text(
                        "${quiz.questions.size} questions",
                        fontSize = 12.sp,
                        color = Color(0xFF6B7280),
                    )
                }
                Spacer(Modifier.width(8.dp))
                Box(
                    modifier = Modifier
                        .size(32.dp)
                        .clip(CircleShape)
                        .background(OfflineEmerald)
                        .clickable(onClick = onPlay),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        Icons.Filled.PlayArrow,
                        contentDescription = "Play quiz",
                        tint = Color.White,
                        modifier = Modifier.size(18.dp),
                    )
                }
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Surface(
                    shape = RoundedCornerShape(8.dp),
                    color = Color(0xFFECFDF5),
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(4.dp),
                    ) {
                        Icon(
                            Icons.Filled.MenuBook,
                            contentDescription = null,
                            tint = OfflineEmerald,
                            modifier = Modifier.size(12.dp),
                        )
                        Text(
                            "Chapter Quiz",
                            fontSize = 11.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = OfflineEmerald,
                        )
                    }
                }
                Spacer(Modifier.width(10.dp))
                Icon(
                    Icons.Filled.WifiOff,
                    contentDescription = null,
                    tint = OfflineEmerald,
                    modifier = Modifier.size(13.dp),
                )
                Spacer(Modifier.width(4.dp))
                Text(
                    "${quiz.questions.size} questions  •  ${formatDaysAgo(quiz.savedAtMs)}",
                    modifier = Modifier.weight(1f),
                    fontSize = 11.sp,
                    color = Color(0xFFD97706),
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
                IconButton(
                    onClick = onDelete,
                    modifier = Modifier.size(28.dp),
                ) {
                    Icon(
                        Icons.Filled.DeleteOutline,
                        contentDescription = "Delete offline quiz",
                        tint = Color(0xFFEF4444),
                        modifier = Modifier.size(18.dp),
                    )
                }
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun OfflineQuizPracticeScreen(
    quiz: OfflineSavedQuiz,
    onExit: () -> Unit,
) {
    var index by remember { mutableIntStateOf(0) }
    var selectedOption by remember { mutableStateOf<Int?>(null) }
    var score by remember { mutableIntStateOf(0) }
    var finished by remember { mutableStateOf(false) }
    var showLeaveSheet by remember { mutableStateOf(false) }
    val question = quiz.questions.getOrNull(index)

    if (showLeaveSheet) {
        val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
        ModalBottomSheet(
            onDismissRequest = { showLeaveSheet = false },
            sheetState = sheetState,
            containerColor = Color.White,
            shape = RoundedCornerShape(topStart = 24.dp, topEnd = 24.dp),
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp, vertical = 12.dp),
                verticalArrangement = Arrangement.spacedBy(14.dp),
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Box(
                        modifier = Modifier
                            .size(44.dp)
                            .background(Color(0xFFFEE2E2), CircleShape),
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(
                            Icons.AutoMirrored.Filled.ExitToApp,
                            contentDescription = null,
                            tint = Color(0xFFEF4444),
                            modifier = Modifier.size(20.dp),
                        )
                    }
                    Column {
                        Text(
                            "Leave this practice?",
                            fontSize = 16.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFF111827),
                        )
                        Text(
                            "You are on question ${index + 1} of ${quiz.questions.size}. Your progress will be lost.",
                            fontSize = 13.sp,
                            color = Color(0xFF4B5563),
                        )
                    }
                }
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    Button(
                        onClick = { showLeaveSheet = false },
                        modifier = Modifier.weight(1f).height(46.dp),
                        shape = RoundedCornerShape(12.dp),
                        colors = ButtonDefaults.buttonColors(
                            containerColor = Color(0xFFF3F4F6),
                            contentColor = Color(0xFF111827),
                        ),
                    ) {
                        Text("Keep practising", fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                    }
                    Button(
                        onClick = {
                            showLeaveSheet = false
                            onExit()
                        },
                        modifier = Modifier.weight(1f).height(46.dp),
                        shape = RoundedCornerShape(12.dp),
                        colors = ButtonDefaults.buttonColors(
                            containerColor = Color(0xFFEF4444),
                            contentColor = Color.White,
                        ),
                    ) {
                        Text("Leave", fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                    }
                }
                Spacer(Modifier.height(10.dp))
            }
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFF8FAFC)),
    ) {
        // Emerald green header
        Surface(color = OfflineEmerald) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 8.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                IconButton(onClick = { if (finished) onExit() else showLeaveSheet = true }) {
                    Icon(
                        Icons.AutoMirrored.Filled.ArrowBack,
                        contentDescription = "Back",
                        tint = Color.White,
                    )
                }
                Text(
                    quiz.title,
                    modifier = Modifier.weight(1f),
                    color = Color.White,
                    fontSize = 16.sp,
                    fontWeight = FontWeight.SemiBold,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
                Row(
                    modifier = Modifier.padding(end = 10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(4.dp),
                ) {
                    Icon(
                        Icons.Filled.WifiOff,
                        contentDescription = null,
                        tint = Color.White,
                        modifier = Modifier.size(14.dp),
                    )
                    Text("Offline", color = Color.White, fontSize = 12.sp, fontWeight = FontWeight.Medium)
                }
            }
        }

        if (finished || question == null) {
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(24.dp),
                verticalArrangement = Arrangement.Center,
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                Text("Practice Complete", fontSize = 20.sp, fontWeight = FontWeight.Bold, color = Color(0xFF111827))
                Spacer(Modifier.height(8.dp))
                Text(
                    "Score: $score / ${quiz.questions.size}",
                    fontSize = 16.sp,
                    fontWeight = FontWeight.SemiBold,
                    color = OfflineEmerald,
                )
                Spacer(Modifier.height(20.dp))
                Button(
                    onClick = onExit,
                    colors = ButtonDefaults.buttonColors(containerColor = OfflineEmerald),
                    shape = RoundedCornerShape(12.dp),
                ) {
                    Text("Back to My Downloads", color = Color.White)
                }
            }
            return
        }

        Column(
            modifier = Modifier
                .weight(1f)
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 16.dp, vertical = 14.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Text(
                "Question ${index + 1} of ${quiz.questions.size}",
                fontSize = 12.sp,
                fontWeight = FontWeight.SemiBold,
                color = OfflineEmerald,
            )

            Surface(
                shape = RoundedCornerShape(16.dp),
                color = Color.White,
                border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
            ) {
                Text(
                    question.prompt,
                    modifier = Modifier.fillMaxWidth().padding(16.dp),
                    fontSize = 15.sp,
                    fontWeight = FontWeight.SemiBold,
                    lineHeight = 22.sp,
                    color = Color(0xFF1F2937),
                )
            }

            val letters = listOf("A", "B", "C", "D", "E", "F")
            question.options.forEachIndexed { optIdx, optText ->
                val isSelected = selectedOption == optIdx
                val isCorrect = optIdx == question.correctIndex
                val revealed = selectedOption != null
                val highlightCorrect = revealed && isCorrect
                val highlightWrong = revealed && isSelected && !isCorrect

                val bgColor = when {
                    highlightCorrect -> OfflineEmeraldSoft
                    highlightWrong -> Color(0xFFFEE2E2)
                    else -> Color.White
                }
                val borderColor = when {
                    highlightCorrect -> OfflineEmerald
                    highlightWrong -> Color(0xFFEF4444)
                    else -> Color(0xFFE5E7EB)
                }
                val badgeBg = when {
                    highlightCorrect -> Color(0xFFA7F3D0)
                    highlightWrong -> Color(0xFFFECACA)
                    else -> Color(0xFFECFDF5)
                }
                val badgeFg = when {
                    highlightWrong -> Color(0xFFB91C1C)
                    else -> OfflineEmerald
                }

                Surface(
                    shape = RoundedCornerShape(14.dp),
                    color = bgColor,
                    border = BorderStroke(if (highlightCorrect || highlightWrong) 1.5.dp else 1.dp, borderColor),
                    modifier = Modifier
                        .fillMaxWidth()
                        .clickable(enabled = !revealed) {
                            selectedOption = optIdx
                            if (optIdx == question.correctIndex) score++
                        },
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 14.dp, vertical = 12.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Box(
                            modifier = Modifier
                                .size(30.dp)
                                .background(badgeBg, CircleShape),
                            contentAlignment = Alignment.Center,
                        ) {
                            Text(
                                letters.getOrElse(optIdx) { "${optIdx + 1}" },
                                fontSize = 13.sp,
                                fontWeight = FontWeight.Bold,
                                color = badgeFg,
                            )
                        }
                        Spacer(Modifier.width(12.dp))
                        Text(
                            optText,
                            modifier = Modifier.weight(1f),
                            fontSize = 13.sp,
                            color = Color(0xFF1F2937),
                        )
                        if (highlightCorrect) {
                            Icon(
                                Icons.Filled.CheckCircle,
                                contentDescription = "Correct",
                                tint = OfflineEmerald,
                                modifier = Modifier.size(18.dp),
                            )
                        }
                    }
                }
            }

            if (selectedOption != null && question.explanation.isNotBlank()) {
                Surface(
                    shape = RoundedCornerShape(14.dp),
                    color = Color(0xFFEFF6FF),
                    border = BorderStroke(1.dp, Color(0xFF93C5FD)),
                ) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(14.dp),
                        verticalArrangement = Arrangement.spacedBy(6.dp),
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(6.dp),
                        ) {
                            Icon(
                                Icons.Filled.Lightbulb,
                                contentDescription = null,
                                tint = Color(0xFF1D4ED8),
                                modifier = Modifier.size(16.dp),
                            )
                            Text(
                                "Explanation",
                                fontSize = 13.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color(0xFF1D4ED8),
                            )
                        }
                        Text(
                            question.explanation,
                            fontSize = 12.sp,
                            lineHeight = 18.sp,
                            color = Color(0xFF1E3A8A),
                        )
                    }
                }
            }
        }

        if (selectedOption != null) {
            Surface(color = Color.White) {
                Button(
                    onClick = {
                        if (index + 1 < quiz.questions.size) {
                            index++
                            selectedOption = null
                        } else {
                            finished = true
                        }
                    },
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 16.dp, vertical = 12.dp)
                        .height(48.dp),
                    shape = RoundedCornerShape(12.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = OfflineEmerald),
                ) {
                    Text(
                        if (index + 1 < quiz.questions.size) "Next Question  →" else "Finish Practice",
                        fontSize = 14.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = Color.White,
                    )
                }
            }
        }
    }
}

@Composable
private fun SubjectUnitPickers(state: DownloadsUiState, viewModel: DownloadsViewModel) {
    var subjectExpanded by remember { mutableStateOf(false) }
    var unitExpanded by remember { mutableStateOf(false) }
    val subjectName = state.subjects.firstOrNull { it.key == state.subjectKey }
        ?.let { "${it.subjectName} (${it.className})" } ?: state.subjectKey.ifEmpty { "No subjects" }
    val activeUnit = state.units.firstOrNull { it.id == state.activeUnitId }
    Column(
        Modifier.fillMaxWidth(),
        verticalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        Row(
            Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            Text(
                "Subject",
                style = MaterialTheme.typography.labelSmall.copy(fontSize = 11.5.sp),
                color = Color(0xFF6B7280),
                modifier = Modifier.width(52.dp),
            )
            Box(Modifier.weight(1f)) {
                OutlinedButton(
                    onClick = { subjectExpanded = true },
                    modifier = Modifier.fillMaxWidth(),
                    contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp),
                ) {
                    Text(
                        subjectName,
                        fontSize = 12.sp,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                        modifier = Modifier.weight(1f),
                    )
                    Icon(Icons.Filled.ExpandMore, contentDescription = null, modifier = Modifier.size(16.dp))
                }
                DropdownMenu(expanded = subjectExpanded, onDismissRequest = { subjectExpanded = false }) {
                    state.subjects.forEach { subject ->
                        DropdownMenuItem(
                            text = { Text("${subject.subjectName} (${subject.className})", fontSize = 12.5.sp) },
                            onClick = {
                                viewModel.pickSubject(subject.key)
                                subjectExpanded = false
                            },
                        )
                    }
                }
            }
        }
        if (state.units.isNotEmpty()) {
            Row(
                Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                Text(
                    "Unit",
                    style = MaterialTheme.typography.labelSmall.copy(fontSize = 11.5.sp),
                    color = Color(0xFF6B7280),
                    modifier = Modifier.width(52.dp),
                )
                Box(Modifier.weight(1f)) {
                    OutlinedButton(
                        onClick = { unitExpanded = true },
                        modifier = Modifier.fillMaxWidth(),
                        contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp),
                    ) {
                        Text(
                            activeUnit?.title ?: "Select unit",
                            fontSize = 12.sp,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                            modifier = Modifier.weight(1f),
                        )
                        Icon(Icons.Filled.ExpandMore, contentDescription = null, modifier = Modifier.size(16.dp))
                    }
                    DropdownMenu(expanded = unitExpanded, onDismissRequest = { unitExpanded = false }) {
                        state.units.forEach { unit ->
                            DropdownMenuItem(
                                text = { Text(unit.title, fontSize = 12.5.sp) },
                                onClick = {
                                    viewModel.pickUnit(unit.id)
                                    unitExpanded = false
                                },
                            )
                        }
                    }
                }
            }
        }
    }
    if (state.unitsFromCache) {
        Text(
            "Offline — showing your saved unit list.",
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.primary,
        )
    }
}

@Composable
private fun EmptyCard(message: String) {
    Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant)) {
        Text(
            message,
            Modifier.padding(20.dp),
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
    }
}

/**
 * The website's `ComingSoon` for an unindexed unit (downloads-view.tsx):
 * title "Pack for this unit", kind chip "Notes — Under Progress", the honest
 * message, and a "← PYQ bank" link back to /pyqs.
 */
@Composable
private fun PackComingSoon(onOpenPyqBank: () -> Unit) {
    Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant)) {
        Column(
            Modifier
                .fillMaxWidth()
                .padding(24.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            Text(
                "Pack for this unit",
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.Bold,
            )
            Text(
                "Notes — Under Progress",
                style = MaterialTheme.typography.labelSmall,
                fontWeight = FontWeight.Bold,
                color = MaterialTheme.colorScheme.primary,
            )
            Text(
                "No notes, past questions, drills or formulas are indexed for this unit yet.",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            TextButton(onClick = onOpenPyqBank) { Text("← PYQ bank") }
        }
    }
}

@Composable
private fun PackPreviewCard(state: DownloadsUiState, viewModel: DownloadsViewModel) {
    val pack = state.pack ?: return
    Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Row(
                Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.Top,
            ) {
                Column(Modifier.weight(1f)) {
                    Text(pack.title, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold)
                    Text(
                        "${pack.theory.size} concept notes · ${pack.pyqs.size} exam years · " +
                            "${pack.drills.size} drills · ${pack.formulas.size} formulas",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
                if (state.alreadySaved) {
                    Text(
                        "Saved offline",
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.primary,
                        fontWeight = FontWeight.Bold,
                    )
                }
            }
            // Website: disabled while saving/justSaved, outline once saved.
            val saveEnabled = !state.saving && !state.justSaved
            val saveLabel = when {
                state.saving -> "Saving…"
                state.justSaved -> "Saved!"
                state.alreadySaved -> "Update saved pack"
                else -> "Save for offline"
            }
            val onSave = { viewModel.savePackForOffline(java.time.Instant.now().toString()) }
            if (state.alreadySaved) {
                OutlinedButton(onClick = onSave, enabled = saveEnabled) { Text(saveLabel) }
            } else {
                Button(onClick = onSave, enabled = saveEnabled) { Text(saveLabel) }
            }
        }
    }
}

@Composable
private fun SavedPackRow(saved: StoredPack, onRead: () -> Unit, onRemove: () -> Unit) {
    Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
        Row(
            Modifier
                .fillMaxWidth()
                .padding(12.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween,
        ) {
            Column(Modifier.weight(1f)) {
                Text(
                    saved.title,
                    style = MaterialTheme.typography.bodyMedium,
                    fontWeight = FontWeight.SemiBold,
                    maxLines = 1,
                )
                Text(
                    "${formatSaved(saved.savedAt)} · ${saved.count} items",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
            Row(verticalAlignment = Alignment.CenterVertically) {
                OutlinedButton(onClick = onRead) {
                    Icon(Icons.Filled.MenuBook, contentDescription = null)
                    Spacer(Modifier.padding(horizontal = 2.dp))
                    Text("Read")
                }
                IconButton(onClick = onRemove) {
                    Icon(
                        Icons.Filled.DeleteOutline,
                        contentDescription = "Remove from offline storage",
                        tint = MaterialTheme.colorScheme.error,
                    )
                }
            }
        }
    }
}

@Composable
private fun PackReader(pack: StoredPack, onClose: () -> Unit) {
    Column(
        Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Row(
            Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Column {
                Text(pack.title, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                Text(
                    "Saved ${formatSaved(pack.savedAt)} · ${pack.count} items",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
            OutlinedButton(onClick = onClose) { Text("← Back") }
        }
        Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant)) {
            Text(
                pack.markdown,
                Modifier.padding(12.dp),
                style = MaterialTheme.typography.bodySmall,
                fontFamily = FontFamily.Monospace,
            )
        }
    }
}

private val savedFormat = DateTimeFormatter.ofPattern("MMM d, HH:mm")

private fun formatSaved(iso: String): String = try {
    java.time.Instant.parse(iso).atZone(java.time.ZoneId.systemDefault()).format(savedFormat)
} catch (_: Exception) {
    iso
}
