package com.ravikisan.platform.compose.ui.screens.pyqs

import android.net.Uri
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.ravikisan.platform.compose.core.contract.MobileClassDto
import com.ravikisan.platform.compose.core.contract.MobileUnitDto
import com.ravikisan.platform.compose.data.local.BookmarkStore
import com.ravikisan.platform.compose.ui.components.chat.ChatMarkdown
import com.ravikisan.platform.compose.ui.components.common.StudyNotice
import com.ravikisan.platform.compose.ui.screens.bookmarks.BookmarkSyncViewModel
import com.ravikisan.platform.compose.ui.screens.study.*
import kotlinx.coroutines.launch

@Composable
internal fun PaperStudio(
    target: String,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    model: PaperStudioModel = hiltViewModel(),
) {
    if (!hasStudyLevel(model.access, StudyAccessLevel.PLUS)) {
        Text("Sign in with Plus to open exam practice.")
        TextButton(onClick = onBack) { Text("Back") }
        return
    }
    val uri = remember(target) { Uri.parse(target) }
    var track by rememberSaveable(target) { mutableStateOf(uri.getQueryParameter("grade") ?: "class-11-notes") }
    var slug by rememberSaveable(target) { mutableStateOf(uri.getQueryParameter("subject").orEmpty()) }
    var classes by remember { mutableStateOf<List<MobileClassDto>?>(null) }
    var refresh by remember { mutableIntStateOf(0) }
    LaunchedEffect(refresh) { classes = paperLoad { model.classes() }.orEmpty() }
    val subjects = classes?.find { it.slug == track }?.subjects.orEmpty()
    val search = uri.getQueryParameter("q").orEmpty()
    val subject = subjects.find { it.slug == slug }
        ?: subjects.filter { search.contains(it.name, ignoreCase = true) }.maxByOrNull { it.name.length }
        ?: subjects.firstOrNull()
    Column(modifier.fillMaxSize().padding(horizontal = 14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
        Row(verticalAlignment = androidx.compose.ui.Alignment.CenterVertically) {
            TextButton(onClick = onBack) { Text("Back") }
            Text("Exam practice", Modifier.weight(1f), style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
            TextButton(onClick = { refresh++ }) { Text("Refresh") }
        }
        if (classes == null) LinearProgressIndicator(Modifier.fillMaxWidth())
        PaperChoices((9..12).map { "Class $it" }, "Class " + track.substringAfter("class-").substringBefore("-")) {
            track = "class-${it.substringAfter(" ")}-notes"
            slug = ""
        }
        if (subject == null && classes != null) Text("No subjects available. Refresh to retry.")
        if (subject != null) {
            PaperChoices(subjects.map { it.name }, subject.name) { name -> slug = subjects.first { it.name == name }.slug }
            key(track, subject.slug, refresh) {
                val initial = if (subject.slug == uri.getQueryParameter("subject") && track == uri.getQueryParameter("grade")) uri else Uri.EMPTY
                SubjectPapers(model, track, subject.slug, subject.name, initial, search)
            }
        }
    }
}

@Composable
private fun PaperChoices(labels: List<String>, current: String, pick: (String) -> Unit) {
    Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
        labels.forEach { name -> FilterChip(name == current, { pick(name) }, label = { Text(name) }) }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun SubjectPapers(model: PaperStudioModel, track: String, slug: String, name: String, initial: Uri, search: String) {
    val context = LocalContext.current
    val sync: BookmarkSyncViewModel = hiltViewModel()
    val scope = rememberCoroutineScope()
    var bank by remember { mutableStateOf<SubjectPyqBank?>(null) }
    var chapters by remember { mutableStateOf<List<MobileUnitDto>>(emptyList()) }
    var loading by remember { mutableStateOf(true) }
    LaunchedEffect(track, slug) {
        launch { chapters = paperLoad { model.units(track, slug) }.orEmpty() }
        bank = paperLoad { model.loadBank(track, slug) }
        loading = false
    }
    val all = remember(bank) { bank?.paperItems().orEmpty() }
    val prefix = "pyq:$track:$slug:"
    val path = "/pyqs?grade=$track&subject=$slug"
    var saved by remember { mutableStateOf(BookmarkStore.all(context).map { it.id }.toSet()) }
    var notice by remember { mutableStateOf("") }
    var tab by rememberSaveable {
        mutableStateOf(
            when (initial.getQueryParameter("tab")) {
                "ai" -> "AI Paper"
                "bank" -> "Past bank"
                "model" -> "Model paper"
                else -> if (search.isNotEmpty() || initial.getQueryParameter("year") != null) "Past bank" else "Model paper"
            },
        )
    }
    var query by rememberSaveable { mutableStateOf(search) }
    var sort by rememberSaveable { mutableStateOf("Syllabus") }
    var year by rememberSaveable { mutableStateOf(initial.getQueryParameter("year")?.toIntOrNull()) }
    var selectedId by rememberSaveable { mutableStateOf(initial.getQueryParameter("item")) }
    var unit by rememberSaveable { mutableStateOf<String?>(null) }
    var marks by rememberSaveable { mutableStateOf("All marks") }
    var repeated by rememberSaveable { mutableStateOf(false) }
    var solution by remember { mutableStateOf<PaperItem?>(null) }
    var task by remember {
        mutableStateOf(
            when (initial.getQueryParameter("task")) {
                "patterns" -> PaperTask.Patterns
                "check" -> PaperTask.Check
                else -> PaperTask.Model
            },
        )
    }
    var material by remember { mutableStateOf("") }
    var answer by remember { mutableStateOf("") }
    var output by remember { mutableStateOf("") }
    var job by remember { mutableStateOf<kotlinx.coroutines.Job?>(null) }
    val labels = if (initial.getQueryParameter("studio") == "3tab") {
        listOf("Model paper", "Past bank", "AI Paper")
    } else {
        listOf("Model paper", "Past bank", "AI Paper", "Grid", "Saved", "Study")
    }
    val grid = bank?.grid
    val byUnit = remember(all) { all.groupBy { it.q.unit } }
    val counts = remember(all) { all.groupingBy { it.q.question.trim().lowercase() }.eachCount() }
    val grade = track.substringAfter("class-").substringBefore("-")
    fun reset() {
        query = ""; year = null; selectedId = null; unit = null; marks = "All marks"; repeated = false
    }
    fun openAI(mode: PaperTask, text: String) {
        job?.cancel(); job = null
        task = mode; material = text; answer = ""; output = ""; tab = "AI Paper"
    }
    fun save(id: String, title: String, link: String) {
        val added = BookmarkStore.toggle(context, prefix + id, title, "Class $grade · $name", link, "pyq")
        saved = BookmarkStore.all(context).map { it.id }.toSet()
        sync.push(context.applicationContext)
        notice = if (added) "Saved in Bookmarks · Papers and questions" else "Removed from Bookmarks"
    }
    LaunchedEffect(bank) {
        if (initial.getQueryParameter("task") == "patterns" && material.isBlank() && all.isNotEmpty()) {
            material = all.take(25).joinToString("\n") { it.label + " " + it.q.question }
        }
        if (initial.getQueryParameter("solve") == "1") {
            all.find { it.id == selectedId }?.let {
                if (it.q.solution.isNullOrBlank()) openAI(PaperTask.Solve, it.label + "\n" + it.q.question)
                else solution = it
            }
        }
    }
    if (notice.isNotEmpty()) StudyNotice(notice, { notice = "" })
    BackHandler(tab != "Model paper") {
        if (tab == "AI Paper" || year != null || unit != null) {
            if (tab != "AI Paper") reset()
            tab = "Past bank"
        } else { reset(); tab = "Model paper" }
    }
    PaperChoices(labels, tab) { if (it != tab) { reset(); tab = it } }
    if (loading) LinearProgressIndicator(Modifier.fillMaxWidth())
    if (!loading && bank == null) Text("The archive could not load. Refresh to retry.")
    key(tab, year, unit) {
        LazyColumn(verticalArrangement = Arrangement.spacedBy(10.dp), contentPadding = PaddingValues(bottom = 90.dp)) {
            when (tab) {
                "Model paper", "Chapters", "Grid" -> {
                    if (tab == "Grid") item {
                        Text("$name · Exam grid", style = MaterialTheme.typography.titleLarge)
                        Text(grid?.source ?: "Exam specifications coming soon")
                        grid?.totalMarks?.let { Text("Theory marks · $it") }
                        Text("Pass marks, internal assessment and duration · Coming soon")
                        Button(onClick = { openAI(PaperTask.Model, chapters.joinToString("\n") { it.title } + "\n" + grid.orEmptySummary()) }) {
                            Text("Build a practice paper")
                        }
                    }
                    item {
                        OutlinedTextField(query, { query = it }, Modifier.fillMaxWidth(), label = { Text("Find a chapter") }, singleLine = true)
                        PaperChoices(listOf("Syllabus", "Priority", "Marks"), sort) { sort = it }
                    }
                    val rows = chapters.filter { it.title.contains(query, true) || it.topics.any { t -> t.title.contains(query, true) } }
                    val ordered = when (sort) {
                        "Priority" -> rows.sortedByDescending { byUnit[it.syllabusId ?: it.slug].orEmpty().size }
                        "Marks" -> rows.sortedByDescending { c -> grid?.units?.find { it.unit == (c.syllabusId ?: c.slug) }?.let { it.marks ?: it.marksEstimate } ?: 0.0 }
                        else -> rows
                    }
                    if (ordered.isEmpty()) item { Text(if (query.isEmpty()) "Chapter list coming soon" else "No matching chapters") }
                    items(ordered) { c ->
                        val id = c.syllabusId ?: c.slug
                        val weight = grid?.units?.find { it.unit == id }
                        val qs = byUnit[id].orEmpty()
                        OutlinedCard(Modifier.fillMaxWidth()) {
                            Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                Text(c.title, fontWeight = FontWeight.Bold)
                                Text(if (qs.isEmpty()) "Past questions coming soon" else "${qs.size} questions", color = MaterialTheme.colorScheme.primary)
                                weight?.let {
                                    val value = it.marks ?: it.marksEstimate
                                    if (value != null) {
                                        Text(if (it.verified && it.marks != null) "$value marks" else "Estimated $value marks")
                                        LinearProgressIndicator(progress = { (value / (grid?.totalMarks ?: 100.0).coerceAtLeast(1.0)).toFloat().coerceIn(0f, 1f) }, modifier = Modifier.fillMaxWidth())
                                    }
                                    if (tab == "Grid") {
                                        Text(it.concepts.joinToString(" · "))
                                        Text("Question mix · " + it.questionTypes.entries.joinToString { e -> "${e.key} ${e.value}" }.ifEmpty { "Coming soon" })
                                        Text("Skills · " + it.cognitive.entries.joinToString { e -> "${e.key} ${e.value}%" }.ifEmpty { "Coming soon" })
                                    }
                                }
                                Row {
                                    TextButton(onClick = { reset(); unit = id; tab = "Past bank" }) { Text("Questions") }
                                    TextButton(onClick = { openAI(PaperTask.Notes, c.title + "\n" + c.topics.joinToString { it.title }) }) { Text("Practice chapter") }
                                }
                            }
                        }
                    }
                    if (tab == "Grid") item { Text("Marking rules · Coming soon") }
                }
                "Study" -> item { FocusPanel() }
                "AI Paper" -> {
                    item {
                        val tasks = PaperTask.values()
                        PaperChoices(tasks.map { it.label }, task.label) { label ->
                            openAI(tasks.first { it.label == label }, material)
                        }
                    }
                    item {
                        OutlinedTextField(material, { material = it; output = "" }, Modifier.fillMaxWidth(),
                            label = { Text("Question, chapter or notes") }, minLines = 4, maxLines = 10, enabled = job == null)
                        if (task == PaperTask.Check) {
                            OutlinedTextField(answer, { answer = it; output = "" }, Modifier.fillMaxWidth(),
                                label = { Text("Your written answer") }, minLines = 4, enabled = job == null)
                            Text("Photo answers · Coming soon")
                        }
                        TextButton(onClick = { tab = "Past bank"; reset() }) { Text("Choose a question") }
                        val input = material.ifBlank {
                            if (task == PaperTask.Model) chapters.joinToString("\n") { it.title } + grid.orEmptySummary() else ""
                        }
                        Button(onClick = {
                            output = ""
                            job = scope.launch {
                                val response = paperLoad { model.ask(task, "Class $grade · $name", input, answer) }
                                output = response ?: "Could not complete the request. Check your connection and Spark balance, then retry."
                                job = null
                            }
                        }, enabled = job == null && input.isNotBlank() && (task != PaperTask.Check || answer.isNotBlank())) {
                            Text(if (job != null) "Preparing…" else "Ask Verner · ${task.label}")
                        }
                        if (job != null) TextButton(onClick = { job?.cancel(); job = null }) { Text("Cancel") }
                    }
                    if (output.isNotEmpty()) item {
                        Text("Verner response", fontWeight = FontWeight.Bold)
                        ChatMarkdown(output)
                        TextButton(onClick = { copyPaper(context, output); notice = "Copied" }) { Text("Copy") }
                    }
                }
                else -> {
                    val savedOnly = tab == "Saved"
                    val papers = bank?.pyqs.orEmpty().filter { !savedOnly || prefix + it.year in saved }
                    if (year == null && unit == null) item {
                        Text(if (savedOnly) "Saved papers" else "Papers by year", fontWeight = FontWeight.Bold)
                        Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            papers.forEach { paper ->
                                OutlinedCard(Modifier.width(220.dp)) {
                                    Column(Modifier.padding(12.dp)) {
                                        Text("${paper.year} · ${paper.questions.size} questions", fontWeight = FontWeight.Bold)
                                        Text(paper.title, maxLines = 2)
                                        Row {
                                            TextButton(onClick = { reset(); year = paper.year; tab = "Past bank" }) { Text("Open") }
                                            TextButton(onClick = { save("${paper.year}", "$name · ${paper.year}", "$path&year=${paper.year}") }) {
                                                Text(if (prefix + paper.year in saved) "Remove" else "Save")
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                    val matches = all.filter { row ->
                        (!savedOnly || prefix + row.id in saved) && (year == null || year == row.year) &&
                            (selectedId == null || selectedId == row.id) && (unit == null || row.q.unit == unit) &&
                            (marks == "All marks" || marks == row.q.marks) &&
                            (!repeated || (counts[row.q.question.trim().lowercase()] ?: 0) > 1) &&
                            "${row.q.question} ${row.q.unit?.replace('-', ' ')} $name ${row.year}".contains(query.trim(), true)
                    }
                    item {
                        if (year != null) {
                            val paper = bank?.pyqs?.find { it.year == year }
                            Text("$name · $year", fontWeight = FontWeight.Bold)
                            if (paper != null) {
                                Text(paper.title)
                                Text("Class $grade · ${paper.questions.size} questions", color = MaterialTheme.colorScheme.primary)
                                Text("Pass marks and duration · Coming soon", style = MaterialTheme.typography.bodySmall)
                                TextButton(onClick = { save("$year", "$name · $year", "$path&year=$year") }) {
                                    Text(if (prefix + year in saved) "Remove bookmark" else "Bookmark paper")
                                }
                            }
                        }
                        unit?.let { Text(it.replace('-', ' '), fontWeight = FontWeight.Bold) }
                        OutlinedTextField(query, { query = it }, Modifier.fillMaxWidth(), label = { Text("Search questions") }, singleLine = true)
                        PaperChoices(listOf("All marks") + all.mapNotNull { it.q.marks }.distinct(), marks) { marks = it }
                        Row {
                            FilterChip(repeated, { repeated = !repeated }, label = { Text("Repeats") })
                            TextButton(onClick = { reset() }) { Text("Reset filters") }
                        }
                        Text("${matches.size} questions", fontWeight = FontWeight.Bold)
                        if (matches.isNotEmpty()) TextButton(onClick = {
                            openAI(PaperTask.Patterns, matches.joinToString("\n") { it.label + " " + it.q.question })
                        }) { Text("Explore patterns") }
                        if (!loading && matches.isEmpty()) Text(when {
                            savedOnly -> "No saved questions for this subject."
                            all.isEmpty() || unit != null && byUnit[unit].isNullOrEmpty() -> "Past questions coming soon"
                            else -> "No matching questions. Reset the filters to see more."
                        })
                    }
                    matches.groupBy { it.group }.forEach { (heading, group) ->
                        item { Text(heading, color = MaterialTheme.colorScheme.primary, fontWeight = FontWeight.Bold) }
                        items(group, key = { it.id }) { row ->
                            val q = row.q
                            var rubric by remember { mutableStateOf(false) }
                            val text = row.label + "\n" + q.question
                            OutlinedCard(Modifier.fillMaxWidth()) {
                                Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                    Text(row.label + " · " + q.unit.orEmpty().replace('-', ' '), color = MaterialTheme.colorScheme.primary)
                                    ChatMarkdown(q.question)
                                    if (rubric) Text(q.rubric?.joinToString("\n")?.ifBlank { null } ?: "Marking guide coming soon")
                                    Row(Modifier.horizontalScroll(rememberScrollState())) {
                                        TextButton(onClick = {
                                            if (q.solution.isNullOrBlank()) openAI(PaperTask.Solve, text) else solution = row
                                        }) { Text("Solve with AI") }
                                        TextButton(onClick = { rubric = !rubric }) { Text(if (rubric) "Hide guide" else "Rubric") }
                                        TextButton(onClick = { save(row.id, "$name · ${row.label}", "$path&year=${row.year}&item=${row.id}") }) {
                                            Text(if (prefix + row.id in saved) "Remove" else "Save")
                                        }
                                        TextButton(onClick = { openAI(PaperTask.Check, text + "\n" + q.rubric.orEmpty().joinToString("\n")) }) { Text("Check answer") }
                                        TextButton(onClick = { openAI(PaperTask.Similar, text) }) { Text("Similar question") }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
    solution?.let { row ->
        ModalBottomSheet(onDismissRequest = { solution = null }) {
            LazyColumn(Modifier.fillMaxWidth().padding(18.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                item { Text("Worked solution · ${row.label}", fontWeight = FontWeight.Bold) }
                item { ChatMarkdown(row.q.question) }
                item { ChatMarkdown(row.q.solution.orEmpty()) }
                item {
                    Row {
                        TextButton(onClick = { copyPaper(context, row.q.solution.orEmpty()); notice = "Copied" }) { Text("Copy") }
                        TextButton(onClick = { solution = null; openAI(PaperTask.Check, row.label + "\n" + row.q.question) }) { Text("Check my answer") }
                    }
                }
            }
        }
    }
}

private fun com.ravikisan.platform.compose.core.contract.PaperGridDto?.orEmptySummary() =
    this?.let { grid -> "\nTheory marks ${grid.totalMarks ?: "unknown"}\n" + grid.units.joinToString("\n") {
        "${it.unit} · ${if (it.verified) it.marks else "estimate ${it.marksEstimate}"} · ${it.questionTypes}"
    } }.orEmpty()

@Composable
private fun FocusPanel() {
    var remaining by rememberSaveable { mutableIntStateOf(25 * 60) }
    var running by rememberSaveable { mutableStateOf(false) }
    LaunchedEffect(running) {
        if (running) {
            val end = android.os.SystemClock.elapsedRealtime() + remaining * 1000L
            while (remaining > 0) {
                kotlinx.coroutines.delay(500)
                remaining = ((end - android.os.SystemClock.elapsedRealtime() + 999) / 1000).toInt().coerceAtLeast(0)
            }
            running = false
        }
    }
    OutlinedCard(Modifier.fillMaxWidth()) {
        Column(Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Text("Study time", fontWeight = FontWeight.Bold)
            Text("%02d:%02d".format(remaining / 60, remaining % 60), style = MaterialTheme.typography.displayMedium)
            LinearProgressIndicator(progress = { 1f - remaining / 1500f }, modifier = Modifier.fillMaxWidth())
            Row {
                Button(onClick = { running = !running }, enabled = remaining > 0) { Text(if (running) "Pause" else "Start focus") }
                TextButton(onClick = { running = false; remaining = 1500 }) { Text("Reset") }
            }
            Text("Daily target and study streak · Coming soon")
            Text("Activity history and weekly totals · Coming soon")
        }
    }
}

private fun copyPaper(context: android.content.Context, value: String) {
    context.getSystemService(android.content.ClipboardManager::class.java)
        ?.setPrimaryClip(android.content.ClipData.newPlainText("Answer", value))
}
