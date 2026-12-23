package com.ravikisan.platform.compose.ui.screens.practice

import android.net.Uri
import android.widget.VideoView
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import com.ravikisan.platform.compose.ui.screens.notes.loadNoteIndex
import kotlinx.coroutines.*
import kotlinx.serialization.json.*
import org.json.JSONArray
import org.json.JSONObject

private val sea = Color(0xFF086C82)
private val mint = Color(0xFF07845D)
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
    val prefs = remember(account) { context.getSharedPreferences("quiz-v1-$account", 0) }
    val catalog by produceState(initialValue = emptyList<com.ravikisan.platform.compose.ui.screens.notes.NoteClass>()) {
        value = withContext(Dispatchers.IO) { loadNoteIndex(context).classes.filter { it.subjects.isNotEmpty() }.sortedBy { it.slug.substringAfterLast('-').toIntOrNull() } }
    }
    var grade by rememberSaveable { mutableStateOf(chapter?.grade ?: "Class 11") }
    var subject by rememberSaveable { mutableStateOf(chapter?.subject.orEmpty()) }
    var chapters by rememberSaveable { mutableStateOf(listOfNotNull(chapter?.title)) }
    var lastRows by rememberSaveable { mutableStateOf(intArrayOf()) }
    var elapsed by rememberSaveable { mutableIntStateOf(0) }
    var difficulty by rememberSaveable { mutableStateOf("Intermediate") }
    var count by rememberSaveable { mutableIntStateOf(10) }
    var expanded by rememberSaveable { mutableStateOf(false) }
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
                        Text("Verner is generating $count questions for $subject…", Modifier.padding(22.dp))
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
                                    put("difficulty", difficulty)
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
                            catch (_: Exception) {
                                error = "Couldn’t generate this quiz. Check your connection and retry, or use Downloads."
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
                        QuizPlayer(active, items, page == "leave", { exit() }, { page = "setup" }) { answers, time ->
                            lastRows = indices.toIntArray()
                            elapsed = time
                            val first = !prefs.contains("done.$selected")
                            val score = items.indices.count { answers[it] == items[it].correct }
                            val summary = JSONObject().put("title", active.title).put("score", score * 100 / answers.size)
                            val edit = prefs.edit()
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
                                Text((if (answers.optInt(i) == q.correct) "✓ " else "✗ ") + q.prompt, fontWeight = FontWeight.Bold)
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
                            if (!network.isOnline) Text("Connect to create a new quiz or try a saved one.")
                            Action("Start chapter quiz", network.isOnline) { retry = false; error = ""; page = "loading" }
                            sets.filter { it.title == "$grade · $subject" && it.chapters == chapters }.forEach { set ->
                                OutlinedButton({ selected = set.id; retry = false; page = "play" }) {
                                    Text("Practice saved quiz · " + java.util.Date(set.data.optLong("saved")))
                                }
                            }
                        }
                    }
                    else -> {
                        val best = history.groupBy { it.getString("title") }.maxByOrNull { entry -> entry.value.map { it.getInt("score") }.average() }
                        Header("Interactive quizzes", { exit() }) {
                            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                listOf("Completed" to history.size.toString(), "Avg score" to
                                    (if (history.isEmpty()) "—" else "${history.sumOf { it.getInt("score") } / history.size}%"),
                                    "Best subject" to (best?.key?.substringAfter(" · ") ?: "—")).forEach { (label, value) ->
                                    Column(Modifier.weight(1f).background(Color.White.copy(alpha = .13f), round).padding(10.dp)) {
                                        Text(value, color = Color.White, fontWeight = FontWeight.Bold)
                                        Text(label, color = Color.White, style = MaterialTheme.typography.labelMedium)
                                    }
                                }
                            }
                        }
                        Column(Modifier.weight(1f).verticalScroll(rememberScrollState()).padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            if (!network.isOnline) Text("Offline · Play a saved quiz in Downloads.")
                            else if (error.isNotEmpty()) Text(error, color = MaterialTheme.colorScheme.error)
                            Text("Your class", fontWeight = FontWeight.Bold)
                            Options(catalog.map { it.label }, setOf(grade)) { grade = it; subject = ""; chapters = emptyList() }
                            Row {
                                TextButton({ page = "history" }) { Text("Analytics") }
                                TextButton({ page = "downloads" }) { Text("Downloads") }
                            }
                            Text("Subject", fontWeight = FontWeight.Bold)
                            FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                course.forEach { item ->
                                    FilterChip(item.label == subject, { subject = item.label; chapters = emptyList() }, { Text(item.label) })
                                }
                            }
                            if (units.isNotEmpty()) {
                                Text("Chapters · ${chapters.size} selected", fontWeight = FontWeight.Bold)
                                TextButton({ chapters = if (chapters.isEmpty()) units.take(minOf(count,10)) else emptyList() }) {
                                    Text(if (chapters.isNotEmpty()) "Clear selection" else "Mix first ${minOf(count,10,units.size)} chapters")
                                }
                                units.forEach { title ->
                                    val checked = title in chapters
                                    OutlinedCard(onClick = { chapters = if (checked) chapters - title else chapters + title },
                                        enabled = checked || chapters.size < minOf(count,10), shape = round) {
                                        Row(Modifier.fillMaxWidth().padding(12.dp), verticalAlignment = Alignment.CenterVertically) {
                                            Checkbox(checked, null)
                                            Text(title, Modifier.padding(start = 12.dp))
                                        }
                                    }
                                }
                            }
                            TextButton({ expanded = !expanded }) { Text("Quiz settings · $count questions · $difficulty  ${if (expanded) "−" else "+"}") }
                            if (expanded) {
                                Options(listOf("Easy","Intermediate","Hard"), setOf(difficulty)) { difficulty = it }
                                Options(listOf("5","10","15","20"), setOf(count.toString())) { count = it.toInt(); chapters = chapters.take(count) }
                            }
                            Text("Start with basics. Score 80% in a chapter to advance. Your first result syncs to your account. Verner receives your score, chapter progress, account ID and email by email. Replays are for practice.", style = MaterialTheme.typography.bodySmall)
                        }
                        Action("Start $count-question quiz", chapters.isNotEmpty() && network.isOnline) { retry = false; error = ""; page = "loading" }
                    }
                }
            }
        }
    }
    LaunchedEffect(revision, network.reconnectEpoch, network.isOnline) {
        if (!network.isOnline) return@LaunchedEffect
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
        Text(q.explanation)
        Text("Correct option · " + q.rightOption, fontWeight = FontWeight.Bold)
    }
}

@Composable
private fun QuizPlayer(set: QuizSet, questions: List<FreeQuestion>, leaving: Boolean, back: () -> Unit, discard: () -> Unit, finish: (List<Int>, Int) -> Unit) {
    val size = questions.size
    var index by rememberSaveable(set.id) { mutableIntStateOf(0) }
    var answers by rememberSaveable(set.id) { mutableStateOf(IntArray(size) { -1 }) }
    var paused by rememberSaveable { mutableStateOf(false) }
    var seconds by rememberSaveable { mutableIntStateOf(size * 120) }
    val q = questions[index]
    val pick = answers[index]
    LaunchedEffect(paused, leaving) {
        if (!paused && !leaving) {
            while (seconds > 0) { delay(1000); seconds-- }
            finish(answers.toList(), size * 120 - seconds)
        }
    }
    Header(set.chapters.singleOrNull() ?: (set.subject + " quiz"), back) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text("Question ${index+1} of $size", Modifier.weight(1f), color = Color.White)
            Text("%02d:%02d".format(seconds/60, seconds%60), color = Color.White)
            TextButton({ paused = !paused }) { Text(if (paused) "Resume" else "Pause", color = Color.White) }
        }
        LinearProgressIndicator(progress = { (index+1f)/size }, modifier = Modifier.fillMaxWidth(), color = Color(0xFF44DEAE))
    }
    if (leaving) AlertDialog(onDismissRequest = back, title = { Text("Leave this quiz?") },
        text = { Text("This attempt will be discarded. The quiz stays in Downloads.") },
        confirmButton = { TextButton(discard) { Text("Discard") } },
        dismissButton = { TextButton(back) { Text("Continue") } })
    if (paused) {
        Action("Quiz paused · Resume") { paused = false }
        return
    }
    Column(Modifier.fillMaxSize()) {
        Row(Modifier.horizontalScroll(rememberScrollState()).padding(horizontal = 12.dp)) {
            answers.forEachIndexed { i, a ->
                val tint = when {
                    index == i -> sea
                    a < 0 -> Color.Gray
                    a == questions[i].correct -> mint
                    else -> MaterialTheme.colorScheme.error
                }
                TextButton({ index = i }, Modifier.width(48.dp)) {
                    Text((i+1).toString(), Modifier.background(tint, round).padding(6.dp), color = Color.White)
                }
            }
        }
        key(index) {
            val scroll = rememberScrollState()
            LaunchedEffect(index) { scroll.scrollTo(0) }
            Column(Modifier.weight(1f).verticalScroll(scroll).padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Text(set.stages[q.chapter] + " · " + q.concept, color = MaterialTheme.colorScheme.primary)
                Text(q.prompt, style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                q.options.forEachIndexed { i, option ->
                    val right = pick >= 0 && i == q.correct
                    val wrong = pick == i && !right
                    val tint = when {
                        right -> mint
                        wrong -> MaterialTheme.colorScheme.error
                        else -> MaterialTheme.colorScheme.outlineVariant
                    }
                    Surface(onClick = { answers = answers.copyOf().also { it[index] = i } }, enabled = pick < 0,
                        shape = round, border = BorderStroke(1.dp, tint), color = tint.copy(alpha = .08f),
                        contentColor = MaterialTheme.colorScheme.onSurface) {
                        Text((if (right) "✓ " else if (wrong) "✗ " else "") + "${'A'+i}. $option", Modifier.fillMaxWidth().padding(16.dp))
                    }
                }
                if (pick >= 0) {
                    Explanation(q)
                    TextButton({ answers = answers.copyOf().also { it[index] = -1 } }) { Text("Change answer") }
                }
            }
        }
        Text("${answers.count { it >= 0 }} / $size answered", Modifier.align(Alignment.CenterHorizontally))
        Row(verticalAlignment = Alignment.CenterVertically) {
            if (index > 0) TextButton({ index-- }) { Text("Previous") }
            Box(Modifier.weight(1f)) {
                Action(if (index == size-1) "Finish" else if (pick < 0) "Skip" else "Next") {
                    if (index == size-1) finish(answers.toList(), size * 120 - seconds) else index++
                }
            }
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
    val accent = if (stats.percent >= 80) mint else MaterialTheme.colorScheme.error
    val title = set.chapters.singleOrNull() ?: set.subject
    Header(title, done) {}
    Column(Modifier.fillMaxWidth().verticalScroll(rememberScrollState()).padding(16.dp),
        horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text(if (missed.isEmpty()) "Perfect score!" else "Quiz complete", style = MaterialTheme.typography.headlineSmall)
        Box(contentAlignment = Alignment.Center) {
            CircularProgressIndicator(progress = { stats.correct.toFloat() / stats.total },
                modifier = Modifier.size(146.dp), color = accent, strokeWidth = 9.dp)
            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Text(stats.percent.toString() + "%", color = accent, style = MaterialTheme.typography.headlineLarge)
                Text(stats.correct.toString() + " / " + stats.total)
            }
        }
        Text("${stats.correct} correct · ${stats.wrong} wrong · ${stats.skipped} skipped", fontWeight = FontWeight.Bold)
        Text("%d:%02d elapsed · %.1f s per question".format(seconds / 60, seconds % 60, stats.average))
        if (missed.isNotEmpty()) {
            Text("Review these concepts and try again", fontWeight = FontWeight.Bold)
            Text(missed.map { questions[it].concept }.distinct().joinToString(" · "))
            Action("Retry missed questions (${missed.size})") { replay(true) }
            var saving by remember { mutableStateOf(false) }
            var saved by rememberSaveable { mutableStateOf(false) }
            var failed by remember { mutableStateOf(false) }
            val decks: com.ravikisan.platform.compose.ui.screens.srs.SrsViewModel = androidx.hilt.navigation.compose.hiltViewModel()
            val scope = rememberCoroutineScope()
            TextButton(onClick = {
                saving = true
                scope.launch {
                    try {
                        val pairs = missed.map { questions[it].let { q -> q.prompt to (q.rightOption + "\n" + q.explanation) } }
                        saved = decks.saveQuizMistakes("quiz-" + set.id + "-" + pairs.hashCode(), "$title · Mistakes", set.subject, pairs)
                        failed = !saved
                    } catch (e: CancellationException) { throw e }
                    catch (_: Exception) { failed = true }
                    finally { saving = false }
                }
            }, enabled = !saving && !saved) {
                Text(if (saved) "Saved to My Decks" else if (saving) "Saving…" else "Save mistakes to My Decks")
            }
            if (failed) Text("Couldn’t save the deck. Try again.", color = MaterialTheme.colorScheme.error)
            missed.forEach { i ->
                val q = questions[i]
                OutlinedCard(Modifier.fillMaxWidth()) {
                    Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text("Q" + (i + 1) + "  " + q.prompt, fontWeight = FontWeight.Bold)
                        if (picks[i] < 0) Text("Skipped")
                        q.options.forEachIndexed { j, option ->
                            val tint = when (j) {
                                q.correct -> mint
                                picks[i] -> MaterialTheme.colorScheme.error
                                else -> MaterialTheme.colorScheme.outlineVariant
                            }
                            Surface(Modifier.fillMaxWidth(), shape = round, border = BorderStroke(1.dp, tint),
                                color = tint.copy(alpha = .08f)) {
                                Text((when (j) { q.correct -> "✓ "; picks[i] -> "✗ "; else -> "" }) + option,
                                    Modifier.padding(12.dp))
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
