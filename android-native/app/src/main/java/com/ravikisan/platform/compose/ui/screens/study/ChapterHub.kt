package com.ravikisan.platform.compose.ui.screens.study

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material.icons.outlined.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.ravikisan.platform.compose.core.contract.MobileUnitDto
import com.ravikisan.platform.compose.ui.components.common.StudyNotice
import com.ravikisan.platform.compose.ui.screens.HomeViewModel
import com.ravikisan.platform.compose.ui.screens.downloads.DownloadsViewModel
import com.ravikisan.platform.compose.ui.screens.practice.ChapterQuiz
import com.ravikisan.platform.compose.ui.screens.practice.InteractiveQuiz
import kotlinx.coroutines.launch

internal enum class ChapterSort(val label: String) {
    BOOK("Chapter number"), MASTERY("Lowest mastery first"), TITLE("Title A–Z")
}

internal fun chapterRows(groups: List<SyllabusClassificationGroup>, query: String, sort: ChapterSort,
                         mastery: (String) -> Int): List<BookOrderedUnit> {
    val rows = groups.flatMap { it.units }.filter { it.unit.title.contains(query.trim(), true) }
    return when (sort) {
        ChapterSort.BOOK -> rows
        ChapterSort.MASTERY -> rows.sortedBy { mastery(it.unit.slug) }
        ChapterSort.TITLE -> rows.sortedBy { it.unit.title.lowercase() }
    }
}

@Composable
internal fun ChapterHub(track: String, subject: String, name: String, units: List<MobileUnitDto>,
                        access: StudyAccessLevel, account: String?, open: (String) -> Unit) {
    if (units.isEmpty()) {
        Text("Chapters coming soon")
        return
    }
    val context = LocalContext.current
    val prefs = remember(account, track, subject) {
        context.getSharedPreferences("chapters-$account-$track-$subject", 0)
    }
    var revision by remember(prefs) { mutableIntStateOf(0) }
    val saved = remember(prefs, revision) { prefs.all }
    val groups = remember(track, subject, units) { SyllabusBookClassification.groupUnits(track, subject, units) }
    var query by rememberSaveable(track, subject) { mutableStateOf("") }
    var sort by rememberSaveable(track, subject) { mutableStateOf(ChapterSort.BOOK) }
    var menu by remember { mutableStateOf(false) }
    var download by remember { mutableStateOf(false) }
    var quiz by rememberSaveable(account, track, subject) { mutableStateOf<String?>(null) }
    var notice by remember { mutableStateOf("") }
    if (notice.isNotBlank()) StudyNotice(notice, { notice = "" })
    fun complete(id: String) = saved["done.$id"] == true
    fun visit(id: String) {
        prefs.edit().putBoolean("seen.$id", true).apply()
        revision++
    }
    val done = units.count { complete(it.slug) }
    val rows = chapterRows(groups, query, sort) { id ->
        if (complete(id)) 100 else saved["score.$id"] as? Int ?: -1
    }
    val primary = MaterialTheme.colorScheme.primary
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text("$done / ${units.size} chapters", style = MaterialTheme.typography.labelLarge, color = primary)
                LinearProgressIndicator(progress = { done.toFloat() / units.size }, modifier = Modifier.fillMaxWidth())
            }
            Text("${done * 100 / units.size}%", fontWeight = FontWeight.Bold, color = primary)
            OutlinedButton(onClick = {
                if (hasStudyLevel(access, StudyAccessLevel.OWNER)) download = true
                else notice = "Offline study packs require Owner access."
            }, contentPadding = PaddingValues(horizontal = 10.dp)) {
                Icon(Icons.Outlined.Download, "Download all chapters", Modifier.size(18.dp))
                Text(" All")
            }
            Box {
                IconButton({ menu = true }) { Icon(Icons.Outlined.Sort, "Sort chapters", tint = primary) }
                DropdownMenu(menu, { menu = false }) {
                    ChapterSort.entries.forEach { option ->
                        DropdownMenuItem(text = { Text(option.label) }, trailingIcon = {
                            if (sort == option) Icon(Icons.Filled.Check, "Selected")
                        }, onClick = { sort = option; menu = false })
                    }
                }
            }
        }
        OutlinedTextField(query, { query = it }, Modifier.fillMaxWidth(), singleLine = true,
            leadingIcon = { Icon(Icons.Outlined.Search, null) }, placeholder = { Text("Search chapters") },
            shape = RoundedCornerShape(16.dp))
        if (rows.isEmpty()) Text("No matching chapters")
        val headers = if (sort == ChapterSort.BOOK) groups.associateBy { group ->
            group.units.firstOrNull { it in rows }?.unit?.slug
        } else emptyMap()
        rows.forEach { row ->
            val unit = row.unit
            val id = unit.slug
            headers[id]?.let { ClassificationSectionBanner(it) }
            val checked = complete(id)
            val started = saved["seen.$id"] == true
            val accent = when {
                checked -> Color(0xFF07956E)
                started -> Color(0xFFC36512)
                else -> MaterialTheme.colorScheme.onSurfaceVariant
            }
            Card(onClick = { visit(id); open(id) }, modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(18.dp), elevation = CardDefaults.cardElevation(2.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                Row(Modifier.padding(12.dp), verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    Surface(shape = RoundedCornerShape(12.dp), color = primary.copy(alpha = .11f)) {
                        Box(Modifier.size(40.dp), contentAlignment = Alignment.Center) {
                            Text(row.bookOrder.toString(), color = primary, fontWeight = FontWeight.Bold)
                        }
                    }
                    Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text(unit.title, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                        Text(if (unit.topicCount == 1) "1 topic" else "${unit.topicCount} topics",
                            style = MaterialTheme.typography.labelMedium, color = primary)
                    }
                    Column(horizontalAlignment = Alignment.End) {
                        Surface(shape = RoundedCornerShape(24.dp), color = accent.copy(alpha = .11f)) {
                            Text(if (checked) "Completed" else if (started) "In progress" else "Not started",
                                Modifier.padding(horizontal = 9.dp, vertical = 4.dp),
                                color = accent, style = MaterialTheme.typography.labelMedium)
                        }
                        Row {
                            IconButton({
                                if (account == null) notice = "Sign in to take a chapter quiz."
                                else { visit(id); quiz = id }
                            }) {
                                Icon(Icons.Outlined.Quiz, "Quiz on ${unit.title}", tint = primary)
                            }
                            IconToggleButton(checked, {
                                prefs.edit().putBoolean("done.$id", it).putBoolean("seen.$id", true).apply()
                                revision++
                                notice = if (it) "Chapter completed!" else "Marked incomplete"
                            }) {
                                Icon(if (checked) Icons.Filled.CheckCircle else Icons.Outlined.CheckCircle,
                                    if (checked) "Mark incomplete" else "Mark completed", tint = if (checked) accent else primary)
                            }
                        }
                    }
                }
            }
        }
    }
    if (download && hasStudyLevel(access, StudyAccessLevel.OWNER)) {
        DownloadChapters(name, "$track/$subject", units) { download = false }
    }
    units.find { it.slug == quiz }?.let { unit ->
        if (account != null) {
            val model: HomeViewModel = hiltViewModel()
            InteractiveQuiz(account, model::requestQuiz,
                ChapterQuiz("Class " + track.removeSuffix("-notes").substringAfterLast('-'), name, unit.title) {
                    prefs.edit().putInt("score.${unit.slug}", it).apply()
                    revision++
                }) { quiz = null }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun DownloadChapters(name: String, key: String, units: List<MobileUnitDto>, dismiss: () -> Unit) {
    val model: DownloadsViewModel = hiltViewModel()
    var running by remember { mutableStateOf(false) }
    var message by remember { mutableStateOf("") }
    val scope = rememberCoroutineScope()
    ModalBottomSheet(onDismissRequest = dismiss) {
        Column(Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
            Text("Download all chapters", style = MaterialTheme.typography.titleLarge)
            Text("$name · ${units.size} chapters")
            Text("Notes are included in the app. Save available questions and formulas for offline study. Saved chapters will be skipped.")
            if (running) LinearProgressIndicator(Modifier.fillMaxWidth())
            if (message.isNotBlank()) Text(message)
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                OutlinedButton(dismiss, Modifier.weight(1f)) { Text(if (running) "Cancel" else "Close") }
                Button(onClick = {
                    running = true
                    scope.launch {
                        try {
                            model.downloadChapters(key, units) { message = it }
                        } catch (e: kotlinx.coroutines.CancellationException) { throw e }
                        catch (_: Exception) { message = "Couldn’t save all chapters. Retry to continue." }
                        finally { running = false }
                    }
                }, enabled = !running, modifier = Modifier.weight(1f)) { Text(if (message.isBlank()) "Start" else "Retry") }
            }
        }
    }
}
