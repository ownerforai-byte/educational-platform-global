package com.ravikisan.platform.compose.ui.screens.practice

import android.net.Uri
import android.widget.VideoView
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.KeyboardArrowDown
import androidx.compose.material.icons.filled.KeyboardArrowUp
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import com.ravikisan.platform.compose.ui.components.reader.MathText
import com.ravikisan.platform.compose.ui.components.quiz.QuizBottomNavBar
import com.ravikisan.platform.compose.ui.components.quiz.QuizCollapsibleHero
import com.ravikisan.platform.compose.ui.components.quiz.QuizExitConfirmSheet
import com.ravikisan.platform.compose.ui.components.quiz.QuizExplanationCard
import com.ravikisan.platform.compose.ui.components.quiz.QuizHubKpis
import com.ravikisan.platform.compose.ui.components.quiz.QuizOptionCard
import com.ravikisan.platform.compose.ui.components.quiz.QuizOptionState
import com.ravikisan.platform.compose.ui.components.quiz.QuizPauseOverlay
import com.ravikisan.platform.compose.ui.components.quiz.QuizProgressStepper
import com.ravikisan.platform.compose.ui.components.quiz.QuizQuestionCard
import com.ravikisan.platform.compose.ui.components.quiz.QuizResultsModal
import com.ravikisan.platform.compose.ui.components.quiz.QuizRunnerHeaderBar
import com.ravikisan.platform.compose.ui.components.quiz.QuizSectionTitle
import com.ravikisan.platform.compose.ui.components.quiz.QuizSettingsCard
import com.ravikisan.platform.compose.ui.components.quiz.QuizStepStatus
import com.ravikisan.platform.compose.ui.components.quiz.QuizStickyStartBar
import com.ravikisan.platform.compose.ui.components.quiz.QuizSubjectFlowGrid
import com.ravikisan.platform.compose.ui.components.quiz.QuizThemeTokens
import com.ravikisan.platform.compose.ui.components.quiz.computeQuizAnalytics
import com.ravikisan.platform.compose.ui.screens.notes.loadNoteIndex
import kotlinx.coroutines.*
import kotlinx.serialization.json.*
import org.json.JSONArray
import org.json.JSONObject

private val sea = QuizThemeTokens.TealPrimary
private val mint = QuizThemeTokens.Emerald
private val round = RoundedCornerShape(16.dp)

@Composable
private fun Header(title: String, back: () -> Unit, extra: @Composable ColumnScope.() -> Unit) {
    Column(Modifier.fillMaxWidth().background(Brush.linearGradient(listOf(sea, Color(0xFF104565))))
        .padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            TextButton(onClick = back) { Text("← Back", color = Color.White) }
            Text(title, color = Color.White, style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
        }
        extra()
    }
}

@Composable
private fun Options(labels: List<String>, selected: Set<String>, pick: (String) -> Unit) {
    Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        labels.forEach { name ->
            FilterChip(name in selected, { pick(name) }, { Text(name) }, shape = round,
                colors = FilterChipDefaults.filterChipColors(selectedContainerColor = sea, selectedLabelColor = Color.White))
        }
    }
}

@Composable
private fun Action(label: String, enabled: Boolean = true, click: () -> Unit) {
    Button(onClick = click, enabled = enabled, shape = round, colors = ButtonDefaults.buttonColors(containerColor = sea),
        modifier = Modifier.fillMaxWidth().padding(12.dp).heightIn(min = 52.dp)) {
        Text(label, fontWeight = FontWeight.Bold)
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun InteractiveQuiz(account: String, request: suspend (JsonObject, Boolean) -> String, chapter: ChapterQuiz? = null, close: () -> Unit) {
    val context = LocalContext.current
    val network by com.ravikisan.platform.compose.core.network.LiveConnectionObserver.state.collectAsState()
    val isTrulyOffline = !network.isOnline && !network.awaitingValidation
    val prefs = remember(account) { context.getSharedPreferences("quiz-v1-$account", 0) }
    val catalog by produceState(initialValue = emptyList<com.ravikisan.platform.compose.ui.screens.notes.NoteClass>()) {
        value = withContext(Dispatchers.IO) { loadNoteIndex(context).classes.filter { it.subjects.isNotEmpty() }.sortedBy { it.slug.substringAfterLast('-').toIntOrNull() } }
    }
    var grade by rememberSaveable {
        mutableStateOf(chapter?.grade ?: prefs.getString("setting.grade", "Class 11") ?: "Class 11")
    }
    var subject by rememberSaveable {
        mutableStateOf(chapter?.subject ?: prefs.getString("setting.subject", "") ?: "")
    }
    var chapters by rememberSaveable { mutableStateOf(listOfNotNull(chapter?.title)) }
    var chaptersDropdownOpen by rememberSaveable { mutableStateOf(false) }
    var chapterSearch by rememberSaveable { mutableStateOf("") }
    var lastRows by rememberSaveable { mutableStateOf(intArrayOf()) }
    var elapsed by rememberSaveable { mutableIntStateOf(0) }
    var difficulty by rememberSaveable {
        mutableStateOf(prefs.getString("setting.difficulty", "Intermediate") ?: "Intermediate")
    }
    var count by rememberSaveable {
        mutableIntStateOf(prefs.getInt("setting.count", 10).coerceIn(5, 20))
    }
    var format by rememberSaveable {
        mutableStateOf(prefs.getString("setting.format", "mixed") ?: "mixed")
    }
    var expanded by rememberSaveable { mutableStateOf(false) }

    LaunchedEffect(grade, subject, difficulty, count, format) {
        if (chapter == null) {
            prefs.edit()
                .putString("setting.grade", grade)
                .putString("setting.subject", subject)
                .putString("setting.difficulty", difficulty)
                .putInt("setting.count", count)
                .putString("setting.format", format)
                .apply()
        }
    }
    var retry by rememberSaveable { mutableStateOf(false) }
    var page by rememberSaveable { mutableStateOf("setup") }
    var selected by rememberSaveable { mutableStateOf("") }
    var error by remember { mutableStateOf("") }
    var revision by remember { mutableIntStateOf(0) }
    val sets = remember(revision) { prefs.all.filterKeys { it.startsWith("set.") }.values.mapNotNull {
        runCatching { QuizSet(JSONObject(it as String)) }.getOrNull()
    }.sortedByDescending { it.data.optLong("saved") } }
    val active = sets.find { it.id == selected }
    val history = remember(revision) { JSONArray(prefs.getString("history", "[]") ?: "[]").let { array ->
        List(array.length()) { array.getJSONObject(it) }
    } }
    val course = catalog.find { it.label == grade }?.subjects.orEmpty()
    val units = course.find { it.label == subject }?.units.orEmpty().map { it.title }.distinct()
    val video = remember { context.resources.getIdentifier("verner_quiz", "raw", context.packageName) }
    fun exit() {
        when (page) {
            "setup" -> close()
            "play" -> page = "leave"
            "leave" -> page = "play"
            else -> { error = ""; page = "setup" }
        }
    }
    Dialog(onDismissRequest = { exit() }, properties = DialogProperties(usePlatformDefaultWidth = false, decorFitsSystemWindows = false)) {
        Surface(Modifier.fillMaxSize(), color = MaterialTheme.colorScheme.background) {
            Column(Modifier.safeDrawingPadding().fillMaxSize()) {
                when {
                    page == "loading" -> {
                        Header("Preparing your quiz", { exit() }) {}
                        LinearProgressIndicator(Modifier.fillMaxWidth())
                        Text("Verner is generating $count questions for $subject\u2026", Modifier.padding(22.dp))
                        repeat(3) {
                            Card(Modifier.padding(14.dp).fillMaxWidth()) {
                                repeat(4) { Box(Modifier.padding(10.dp).fillMaxWidth(if (it == 3) .55f else .9f)
                                    .height(10.dp).background(sea.copy(alpha = .12f), round)) }
                            }
                        }
                        LaunchedEffect(Unit) {
                            try {
                                val body = buildJsonObject {
                                    put("subject", subject)
                                    put("grade", grade.substringAfterLast(' ').toInt())
                                    put("chapters", JsonArray(chapters.map { JsonPrimitive(it) }))
                                    val normalizedDifficulty = when (difficulty.trim().lowercase()) {
                                        "easy" -> "Easy"
                                        "hard" -> "Hard"
                                        else -> "Intermediate"
                                    }
                                    put("difficulty", normalizedDifficulty)
                                    put("count", count)
                                }
                                val data = JSONObject(request(body, false))
                                val config = JSONObject(body.toString())
                                body.keys.forEach { data.put(it, config.get(it)) }
                                val set = QuizSet(data.put("saved", System.currentTimeMillis()))
                                prefs.edit().putString("set." + set.id, data.toString()).apply()
                                revision++
                                selected = set.id
                                page = if (video == 0) "play" else "video"
                            } catch (e: CancellationException) { throw e }
                            catch (e: Exception) {
                                val msg = e.message.orEmpty()
                                error = when {
                                    msg.contains("429") -> "Please wait a few seconds before starting another quiz."
                                    msg.contains("401") -> "Please sign in to generate a quiz."
                                    else -> "Couldn't generate this quiz. Check your connection and retry, or use Downloads."
                                }
                                page = "setup"
                            }
                        }
                    }
                    page == "video" -> {
                        Header("Verner · Sponsor", { page = "play" }) {}
                        AndroidView(factory = { ctx -> VideoView(ctx).apply {
                            setOnCompletionListener { page = "play" }
                            setOnErrorListener { _, _, _ -> page = "play"; true }
                            setVideoURI(Uri.parse("android.resource://${ctx.packageName}/$video"))
                            start()
                        } }, modifier = Modifier.weight(1f).fillMaxWidth(), onRelease = { it.stopPlayback() })
                        LaunchedEffect(video) { delay(10000); page = "play" }
                    }
                    page in listOf("play", "leave") && active != null -> {
                        val previous = JSONArray(prefs.getString("answers.$selected", "[]") ?: "[]")
                        val indices = active.questions.indices.filter { !retry || previous.optInt(it, -1) != active.questions[it].correct }
                        val items = indices.map { active.questions[it] }
                        QuizPlayer(
                            set = active,
                            questions = items,
                            leaving = page == "leave",
                            prefs = prefs,
                            resumeAllowed = !retry,
                            difficulty = difficulty,
                            back = { exit() },
                            discard = {
                                prefs.edit().remove("progress.${active.id}").apply()
                                revision++
                                page = "setup"
                            },
                            saveAndExit = {
                                revision++
                                page = "setup"
                            },
                        ) { answers, time ->
                            lastRows = indices.toIntArray()
                            elapsed = time
                            val first = !prefs.contains("done.$selected")
                            val score = items.indices.count { answers[it] == items[it].correct }
                            val summary = JSONObject().put("title", active.title).put("score", score * 100 / answers.size)
                            val edit = prefs.edit().remove("progress.${active.id}")
                            if (!retry) edit.putString("answers.$selected", JSONArray(answers).toString())
                            else {
                                items.forEachIndexed { i, _ -> previous.put(indices[i], answers[i]) }
                                edit.putString("answers.$selected", previous.toString())
                            }
                            retry = false
                            if (first) {
                                edit.putString("history", JSONArray(history + summary).toString())
                                edit.putBoolean("done.$selected", true)
                                edit.putString("pending.$selected", JSONArray(answers).toString())
                            }
                            edit.apply()
                            revision++
                            if (indices.size == active.questions.size) chapter?.onScore?.invoke(score * 100 / answers.size)
                            page = "result"
                        }
                    }
                    page == "result" && active != null -> {
                        val answers = JSONArray(prefs.getString("answers.$selected", "[]") ?: "[]")
                        QuizResult(active, lastRows.map { active.questions[it] }, lastRows.map { answers.optInt(it, -1) },
                            elapsed, replay = { mistakes -> retry = mistakes; page = "play" },
                            newQuiz = { retry = false; page = "setup" }, done = close)
                    }
                    page == "history" || page == "downloads" -> {
                        Header(if (page == "history") "Quiz analytics" else "My downloads", { exit() }) {
                            Text("Quizzes · ${sets.size} saved offline", color = Color.White)
                        }
                        Column(Modifier.verticalScroll(rememberScrollState()).padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                            if (page == "history") {
                                if (history.isEmpty()) Text("Finish a quiz to see your progress.")
                                history.asReversed().forEach { Text(it.getString("title") + "   ·   " + it.getInt("score") + "%") }
                            }
                            var search by remember { mutableStateOf("") }
                            OutlinedTextField(search, { search = it }, label = { Text("Search quizzes") }, shape = round)
                            sets.filter { it.title.contains(search, true) }.forEach { set ->
                                OutlinedCard(Modifier.fillMaxWidth(), shape = round) {
                                    Column(Modifier.padding(14.dp)) {
                                        Text(set.title, fontWeight = FontWeight.Bold)
                                        Text("${set.questions.size} questions · ${set.data.getString("difficulty")}")
                                        Text(prefs.getString("rows.${set.id}", null) ?: set.stages.distinct().joinToString())
                                        val pending = prefs.contains("pending.${set.id}")
                                        if (pending) Text("Result saved on device · Waiting to sync")
                                        Row {
                                            TextButton({ retry = false; selected = set.id; page = "play" }) { Text("Play") }
                                            TextButton({ selected = set.id; page = "review" }, enabled = prefs.contains("answers." + set.id)) { Text("Review") }
                                            TextButton({
                                                prefs.edit().remove("set.${set.id}").remove("answers.${set.id}")
                                                    .remove("rows.${set.id}").remove("done.${set.id}").apply()
                                                revision++
                                            }, enabled = !pending) { Text("Remove") }
                                        }
                                    }
                                }
                            }
                        }
                    }
                    page == "review" && active != null -> {
                        Header("Mistake bank", { exit() }) {}
                        val answers = JSONArray(prefs.getString("answers.$selected", "[]") ?: "[]")
                        Column(Modifier.verticalScroll(rememberScrollState()).padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                            if (active.questions.indices.any { answers.optInt(it) != active.questions[it].correct }) {
                                Action("Retry mistakes") { retry = true; page = "play" }
                            }
                            if (answers.length() == 0) Text("Play this quiz first.")
                            else active.questions.forEachIndexed { i, q ->
                                MathText(
                                    text = (if (answers.optInt(i) == q.correct) "✓ " else "✗ ") + q.prompt,
                                    style = MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.Bold),
                                )
                                Explanation(q)
                            }
                        }
                    }
                    chapter != null -> {
                        Header(chapter.title, close) {}
                        Column(Modifier.verticalScroll(rememberScrollState()).padding(18.dp),
                            verticalArrangement = Arrangement.spacedBy(12.dp)) {
                            Text("$grade · $subject", color = sea)
                            Text("10 questions", style = MaterialTheme.typography.titleLarge)
                            Options(listOf("Easy", "Intermediate", "Hard"), setOf(difficulty)) { difficulty = it }
                            Text("Your first result syncs to your account. Verner receives your score, chapter progress, account ID and email by email. Replays are for practice.")
                            if (error.isNotEmpty()) Text(error, color = MaterialTheme.colorScheme.error)
                            if (isTrulyOffline) Text("Connect to create a new quiz or try a saved one.")
                            Action("Start chapter quiz", enabled = true) { retry = false; error = ""; page = "loading" }
                            sets.filter { it.title == "$grade · $subject" && it.chapters == chapters }.forEach { set ->
                                OutlinedButton({ selected = set.id; retry = false; page = "play" }) {
                                    Text("Practice saved quiz · " + java.util.Date(set.data.optLong("saved")))
                                }
                            }
                        }
                    }
                    else -> {
                        val best = history.groupBy { it.getString("title") }.maxByOrNull { entry -> entry.value.map { it.getInt("score") }.average() }
                        val avgScore = if (history.isEmpty()) 0 else history.sumOf { it.getInt("score") } / history.size
                        val setupScroll = rememberScrollState()
                        val collapseFraction = (setupScroll.value / 240f).coerceIn(0f, 1f)
                        Column(
                            modifier = Modifier
                                .fillMaxSize()
                                .background(QuizThemeTokens.MistCanvas),
                        ) {
                            QuizCollapsibleHero(
                                kpis = QuizHubKpis(
                                    completed = history.size,
                                    avgScorePct = avgScore,
                                    bestSubject = best?.key?.substringAfter(" · ") ?: "—",
                                ),
                                collapseFraction = collapseFraction,
                                onBack = { exit() },
                                onOpenAnalytics = { page = "history" },
                            )
                            Column(
                                Modifier
                                    .weight(1f)
                                    .verticalScroll(setupScroll)
                                    .padding(horizontal = 16.dp, vertical = 14.dp),
                                verticalArrangement = Arrangement.spacedBy(14.dp),
                            ) {
                                if (isTrulyOffline) {
                                    Text(
                                        "Offline · Play a saved quiz in Downloads.",
                                        style = MaterialTheme.typography.bodySmall,
                                        color = QuizThemeTokens.AmberDark,
                                    )
                                } else if (error.isNotEmpty()) {
                                    Text(
                                        error,
                                        style = MaterialTheme.typography.bodySmall,
                                        color = MaterialTheme.colorScheme.error,
                                    )
                                }
                                val savedResume = sets.firstOrNull { prefs.contains("progress.${it.id}") }
                                if (savedResume != null) {
                                    Surface(
                                        onClick = {
                                            selected = savedResume.id
                                            retry = false
                                            page = "play"
                                        },
                                        shape = round,
                                        color = QuizThemeTokens.SkySoft,
                                        border = BorderStroke(1.dp, QuizThemeTokens.SkyBorder),
                                        modifier = Modifier.fillMaxWidth(),
                                    ) {
                                        Row(
                                            modifier = Modifier.padding(12.dp),
                                            verticalAlignment = Alignment.CenterVertically,
                                            horizontalArrangement = Arrangement.SpaceBetween,
                                        ) {
                                            Column(Modifier.weight(1f)) {
                                                Text(
                                                    "Resume saved quiz",
                                                    style = MaterialTheme.typography.labelLarge,
                                                    fontWeight = FontWeight.Bold,
                                                    color = QuizThemeTokens.SkyFg,
                                                )
                                                Text(
                                                    savedResume.title,
                                                    style = MaterialTheme.typography.bodySmall,
                                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                                )
                                            }
                                            Text(
                                                "Resume →",
                                                style = MaterialTheme.typography.labelMedium,
                                                fontWeight = FontWeight.Bold,
                                                color = QuizThemeTokens.SkyFg,
                                            )
                                        }
                                    }
                                }
                                QuizSectionTitle("Your Class")
                                Options(catalog.map { it.label }, setOf(grade)) {
                                    grade = it; subject = ""; chapters = emptyList()
                                    chapterSearch = ""; chaptersDropdownOpen = false
                                }
                                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                    TextButton({ page = "history" }) { Text("Analytics") }
                                    TextButton({ page = "downloads" }) { Text("Downloads (${sets.size})") }
                                }
                                QuizSubjectFlowGrid(
                                    subjects = course.map { it.slug to it.label },
                                    selectedSlug = course.find { it.label == subject }?.slug.orEmpty(),
                                    onSelectSubject = { slug ->
                                        subject = course.find { it.slug == slug }?.label.orEmpty()
                                        chapters = emptyList()
                                        chapterSearch = ""
                                        chaptersDropdownOpen = false
                                    },
                                )
                                if (units.isNotEmpty()) {
                                    val maxChapters = minOf(count, 10)
                                    val filteredUnits = remember(units, chapterSearch) {
                                        val q = chapterSearch.trim()
                                        if (q.isEmpty()) units else units.filter { it.contains(q, ignoreCase = true) }
                                    }
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                    ) {
                                        QuizSectionTitle("Chapters · ${chapters.size} selected")
                                        TextButton({
                                            chapters = if (chapters.isEmpty()) units.take(maxChapters) else emptyList()
                                        }) {
                                            Text(if (chapters.isNotEmpty()) "Clear" else "Mix ${minOf(maxChapters, units.size)}")
                                        }
                                    }
                                    // Searchable dropdown trigger
                                    Surface(
                                        onClick = { chaptersDropdownOpen = !chaptersDropdownOpen },
                                        shape = round,
                                        color = MaterialTheme.colorScheme.surface,
                                        border = BorderStroke(
                                            if (chaptersDropdownOpen) 1.5.dp else 1.dp,
                                            if (chaptersDropdownOpen) sea else MaterialTheme.colorScheme.outlineVariant,
                                        ),
                                        modifier = Modifier.fillMaxWidth(),
                                    ) {
                                        Row(
                                            modifier = Modifier.padding(horizontal = 14.dp, vertical = 14.dp),
                                            verticalAlignment = Alignment.CenterVertically,
                                            horizontalArrangement = Arrangement.SpaceBetween,
                                        ) {
                                            Text(
                                                text = when (chapters.size) {
                                                    0 -> "Select chapters..."
                                                    1 -> chapters.first()
                                                    else -> "${chapters.size} chapters selected"
                                                },
                                                style = MaterialTheme.typography.bodyMedium,
                                                fontWeight = if (chapters.isEmpty()) FontWeight.Normal else FontWeight.SemiBold,
                                                color = if (chapters.isEmpty()) MaterialTheme.colorScheme.onSurfaceVariant else MaterialTheme.colorScheme.onSurface,
                                                maxLines = 1,
                                                overflow = TextOverflow.Ellipsis,
                                                modifier = Modifier.weight(1f),
                                            )
                                            Icon(
                                                imageVector = if (chaptersDropdownOpen) Icons.Filled.KeyboardArrowUp else Icons.Filled.KeyboardArrowDown,
                                                contentDescription = if (chaptersDropdownOpen) "Collapse chapters" else "Expand chapters",
                                                tint = sea,
                                            )
                                        }
                                    }
                                    if (chapters.isNotEmpty()) {
                                        FlowRow(
                                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                                            verticalArrangement = Arrangement.spacedBy(6.dp),
                                        ) {
                                            chapters.forEach { title ->
                                                InputChip(
                                                    selected = true,
                                                    onClick = { chapters = chapters - title },
                                                    label = { Text(title, maxLines = 1, overflow = TextOverflow.Ellipsis) },
                                                    trailingIcon = {
                                                        Icon(
                                                            Icons.Filled.Close,
                                                            contentDescription = "Remove $title",
                                                            modifier = Modifier.size(16.dp),
                                                        )
                                                    },
                                                    shape = RoundedCornerShape(10.dp),
                                                )
                                            }
                                        }
                                    }
                                    AnimatedVisibility(
                                        visible = chaptersDropdownOpen,
                                        enter = fadeIn() + expandVertically(),
                                        exit = fadeOut() + shrinkVertically(),
                                    ) {
                                        Surface(
                                            shape = round,
                                            color = MaterialTheme.colorScheme.surface,
                                            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                                            shadowElevation = 2.dp,
                                            modifier = Modifier.fillMaxWidth(),
                                        ) {
                                            Column(
                                                modifier = Modifier.padding(12.dp),
                                                verticalArrangement = Arrangement.spacedBy(8.dp),
                                            ) {
                                                OutlinedTextField(
                                                    value = chapterSearch,
                                                    onValueChange = { chapterSearch = it },
                                                    placeholder = { Text("Search chapters...") },
                                                    leadingIcon = { Icon(Icons.Filled.Search, contentDescription = null) },
                                                    trailingIcon = {
                                                        if (chapterSearch.isNotEmpty()) {
                                                            IconButton(onClick = { chapterSearch = "" }) {
                                                                Icon(Icons.Filled.Close, contentDescription = "Clear search")
                                                            }
                                                        }
                                                    },
                                                    singleLine = true,
                                                    shape = RoundedCornerShape(12.dp),
                                                    modifier = Modifier.fillMaxWidth(),
                                                )
                                                Column(
                                                    modifier = Modifier
                                                        .fillMaxWidth()
                                                        .heightIn(max = 260.dp)
                                                        .verticalScroll(rememberScrollState()),
                                                    verticalArrangement = Arrangement.spacedBy(4.dp),
                                                ) {
                                                    if (filteredUnits.isEmpty()) {
                                                        Text(
                                                            "No chapters found for \"$chapterSearch\"",
                                                            style = MaterialTheme.typography.bodySmall,
                                                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                                                            modifier = Modifier.padding(vertical = 12.dp, horizontal = 4.dp),
                                                        )
                                                    } else {
                                                        filteredUnits.forEach { title ->
                                                            val checked = title in chapters
                                                            val enabled = checked || chapters.size < maxChapters
                                                            Row(
                                                                modifier = Modifier
                                                                    .fillMaxWidth()
                                                                    .clickable(enabled = enabled) {
                                                                        chapters = if (checked) chapters - title else chapters + title
                                                                    }
                                                                    .padding(horizontal = 6.dp, vertical = 6.dp),
                                                                verticalAlignment = Alignment.CenterVertically,
                                                            ) {
                                                                Checkbox(
                                                                    checked = checked,
                                                                    onCheckedChange = null,
                                                                    enabled = enabled,
                                                                )
                                                                Text(
                                                                    text = title,
                                                                    style = MaterialTheme.typography.bodyMedium,
                                                                    color = if (enabled) MaterialTheme.colorScheme.onSurface
                                                                    else MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = 0.6f),
                                                                    modifier = Modifier.padding(start = 10.dp),
                                                                )
                                                            }
                                                        }
                                                    }
                                                }
                                                Row(
                                                    modifier = Modifier.fillMaxWidth(),
                                                    horizontalArrangement = Arrangement.SpaceBetween,
                                                    verticalAlignment = Alignment.CenterVertically,
                                                ) {
                                                    Text(
                                                        "Max $maxChapters chapters",
                                                        style = MaterialTheme.typography.labelSmall,
                                                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                                                    )
                                                    TextButton(onClick = { chaptersDropdownOpen = false }) {
                                                        Text("Done", fontWeight = FontWeight.Bold, color = sea)
                                                    }
                                                }
                                            }
                                        }
                                    }
                                }
                                QuizSettingsCard(
                                    difficulty = difficulty,
                                    count = count,
                                    format = format,
                                    expanded = expanded,
                                    onToggleExpand = { expanded = !expanded },
                                    onSelectDifficulty = { difficulty = it },
                                    onSelectCount = { count = it; chapters = chapters.take(it) },
                                    onSelectFormat = { format = it },
                                    showFormatPicker = false,
                                )
                                Text(
                                    "Start with basics. Score 80% in a chapter to advance. Your first result syncs to your account. Replays are for practice.",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                )
                            }
                            QuizStickyStartBar(
                                questionCount = count,
                                generating = false,
                                enabled = chapters.isNotEmpty(),
                                onStart = { retry = false; error = ""; page = "loading" },
                            )
                        }
                    }
                }
            }
        }
    }
    LaunchedEffect(revision, network.reconnectEpoch, network.isOnline, network.awaitingValidation) {
        if (!network.isOnline && !network.awaitingValidation) return@LaunchedEffect
        for ((name, value) in prefs.all.filterKeys { it.startsWith("pending.") }) {
            val id = name.removePrefix("pending.")
            try {
                val result = JSONObject(request(buildJsonObject {
                    put("id", id)
                    put("answers", Json.parseToJsonElement(value as String))
                }, true))
                prefs.edit().remove(name).putString("rows.$id", result.getJSONArray("rows").strings().joinToString("\n")).apply()
                revision++
            } catch (e: CancellationException) { throw e }
            catch (_: Exception) { /* retry on reopening */ }
        }
    }
}

@Composable
private fun Explanation(q: FreeQuestion) {
    Column(Modifier.fillMaxWidth().background(mint.copy(alpha = .09f), round).padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Text("Explanation", fontWeight = FontWeight.Bold)
        MathText(q.explanation)
        MathText("Correct option · " + q.rightOption, style = MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.Bold))
    }
}

@Composable
private fun QuizPlayer(
    set: QuizSet,
    questions: List<FreeQuestion>,
    leaving: Boolean,
    prefs: android.content.SharedPreferences,
    resumeAllowed: Boolean,
    difficulty: String,
    back: () -> Unit,
    discard: () -> Unit,
    saveAndExit: () -> Unit,
    finish: (List<Int>, Int) -> Unit,
) {
    val size = questions.size
    val savedProgress = remember(set.id, resumeAllowed) {
        if (!resumeAllowed) null
        else prefs.getString("progress.${set.id}", null)?.let { raw ->
            runCatching { JSONObject(raw) }.getOrNull()
        }
    }
    var index by rememberSaveable(set.id) {
        mutableIntStateOf((savedProgress?.optInt("index", 0) ?: 0).coerceIn(0, (size - 1).coerceAtLeast(0)))
    }
    var answers by rememberSaveable(set.id) {
        val arr = savedProgress?.optJSONArray("answers")
        mutableStateOf(
            IntArray(size) { i ->
                if (arr != null && i < arr.length()) arr.optInt(i, -1) else -1
            },
        )
    }
    var paused by rememberSaveable { mutableStateOf(false) }
    val totalTimerSec = size * 120
    var seconds by rememberSaveable(set.id) {
        mutableIntStateOf((savedProgress?.optInt("seconds", totalTimerSec) ?: totalTimerSec).coerceIn(1, totalTimerSec.coerceAtLeast(1)))
    }
    var bookmarked by rememberSaveable(set.id) { mutableStateOf(setOf<Int>()) }
    val q = questions[index]
    val pick = answers[index]

    LaunchedEffect(paused, leaving) {
        if (!paused && !leaving) {
            while (seconds > 0) { delay(1000); seconds-- }
            finish(answers.toList(), totalTimerSec - seconds)
        }
    }

    val statuses = remember(questions, answers) {
        questions.mapIndexed { i, item ->
            val picked = answers[i]
            when {
                picked < 0 -> QuizStepStatus.UNANSWERED
                picked == item.correct -> QuizStepStatus.CORRECT
                else -> QuizStepStatus.WRONG
            }
        }
    }

    if (leaving) {
        QuizExitConfirmSheet(
            onContinue = back,
            onSaveAndExit = {
                val payload = JSONObject()
                    .put("index", index)
                    .put("seconds", seconds)
                    .put("answers", JSONArray(answers.toList()))
                prefs.edit().putString("progress.${set.id}", payload.toString()).apply()
                saveAndExit()
            },
        )
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(QuizThemeTokens.MistCanvas),
    ) {
        Column(modifier = Modifier.fillMaxSize()) {
            QuizRunnerHeaderBar(
                title = set.chapters.singleOrNull() ?: "${set.subject} Quiz",
                remainingSec = seconds,
                totalSec = totalTimerSec,
                paused = paused,
                onCloseRequest = back,
                onTogglePause = { paused = !paused },
            )
            QuizProgressStepper(
                currentIndex = index,
                statuses = statuses,
                total = size,
                bookmarkedIndices = bookmarked,
                onSelectQuestion = { index = it },
            )

            key(index) {
                val scroll = rememberScrollState()
                LaunchedEffect(index) { scroll.scrollTo(0) }
                Column(
                    modifier = Modifier
                        .weight(1f)
                        .verticalScroll(scroll)
                        .padding(horizontal = 16.dp, vertical = 14.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    QuizQuestionCard(
                        position = index + 1,
                        total = size,
                        difficulty = difficulty,
                        prompt = q.prompt,
                        isBookmarked = index in bookmarked,
                        onToggleBookmark = {
                            bookmarked = if (index in bookmarked) bookmarked - index else bookmarked + index
                        },
                    )
                    q.options.forEachIndexed { i, option ->
                        val right = pick >= 0 && i == q.correct
                        val wrong = pick == i && !right
                        val optState = when {
                            right -> QuizOptionState.CORRECT
                            wrong -> QuizOptionState.WRONG
                            else -> QuizOptionState.NEUTRAL
                        }
                        QuizOptionCard(
                            text = option,
                            state = optState,
                            enabled = pick < 0,
                            onClick = { answers = answers.copyOf().also { it[index] = i } },
                        )
                    }
                    if (pick >= 0) {
                        QuizExplanationCard(
                            title = if (pick == q.correct) "Correct Answer!" else "Explanation",
                            explanation = q.explanation.ifBlank { "Correct option: ${q.rightOption}" },
                            onChangeAnswer = { answers = answers.copyOf().also { it[index] = -1 } },
                        )
                    }
                }
            }

            QuizBottomNavBar(
                answered = answers.count { it >= 0 },
                total = size,
                canGoBack = index > 0,
                primaryLabel = if (index == size - 1) "Finish" else if (pick < 0) "Skip" else "Next",
                primaryEnabled = true,
                onBack = { if (index > 0) index-- },
                onPrimary = {
                    if (index == size - 1) finish(answers.toList(), totalTimerSec - seconds) else index++
                },
            )
        }

        if (paused) {
            QuizPauseOverlay(
                onResume = { paused = false },
                onExit = back,
            )
        }
    }
}

data class ChapterQuiz(val grade: String, val subject: String, val title: String, val onScore: (Int) -> Unit)

internal data class AttemptStats(val correct: Int, val wrong: Int, val skipped: Int, val seconds: Int) {
    val total = correct + wrong + skipped
    val percent = correct * 100 / total
    val average = seconds.toDouble() / total
}

internal fun attemptStats(questions: List<FreeQuestion>, picks: List<Int>, seconds: Int): AttemptStats {
    require(questions.isNotEmpty() && questions.size == picks.size)
    val correct = questions.indices.count { picks[it] == questions[it].correct }
    val skipped = picks.count { it < 0 }
    return AttemptStats(correct, picks.size - correct - skipped, skipped, seconds)
}

@Composable
private fun QuizResult(set: QuizSet, questions: List<FreeQuestion>, picks: List<Int>, seconds: Int,
                       replay: (Boolean) -> Unit, newQuiz: () -> Unit, done: () -> Unit) {
    val stats = attemptStats(questions, picks, seconds)
    val missed = questions.indices.filter { picks[it] != questions[it].correct }
    val title = set.chapters.singleOrNull() ?: set.subject
    var reviewMode by rememberSaveable { mutableStateOf(false) }

    if (!reviewMode) {
        val summary = remember(stats, set) {
            computeQuizAnalytics(
                correct = stats.correct,
                total = stats.total,
                elapsedSec = seconds,
                difficulty = set.data.optString("difficulty", "intermediate"),
            )
        }
        QuizResultsModal(
            quizTitle = title,
            summary = summary,
            onFixMistakes = if (missed.isNotEmpty()) { { replay(true) } } else null,
            onReviewAnswers = { reviewMode = true },
            onNewQuiz = newQuiz,
        )
        return
    }

    Header(title, { reviewMode = false }) {}
    Column(Modifier.fillMaxWidth().verticalScroll(rememberScrollState()).padding(16.dp),
        horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(12.dp)) {
        if (missed.isNotEmpty()) {
            Text("Review missed concepts (${missed.size})", fontWeight = FontWeight.Bold)
            Action("Retry missed questions (${missed.size})") { replay(true) }
            missed.forEach { i ->
                val q = questions[i]
                OutlinedCard(Modifier.fillMaxWidth()) {
                    Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        MathText("Q" + (i + 1) + "  " + q.prompt, style = MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.Bold))
                        if (picks[i] < 0) Text("Skipped")
                        q.options.forEachIndexed { j, option ->
                            val tint = when (j) {
                                q.correct -> mint
                                picks[i] -> MaterialTheme.colorScheme.error
                                else -> MaterialTheme.colorScheme.outlineVariant
                            }
                            Surface(Modifier.fillMaxWidth(), shape = round, border = BorderStroke(1.dp, tint),
                                color = tint.copy(alpha = .08f)) {
                                MathText(
                                    (when (j) { q.correct -> "✓ "; picks[i] -> "✗ "; else -> "" }) + option,
                                    modifier = Modifier.padding(12.dp),
                                )
                            }
                        }
                        Explanation(q)
                    }
                }
            }
        }
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            OutlinedButton({ replay(false) }, Modifier.weight(1f)) { Text("Try again") }
            Button(newQuiz, Modifier.weight(1f)) { Text("New quiz") }
        }
        Action("Done", click = done)
    }
}
