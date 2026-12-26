package com.ravikisan.platform.compose.ui.screens.notes

import android.content.Context
import com.ravikisan.platform.compose.data.repository.NotesChapterResult
import com.ravikisan.platform.compose.data.repository.NotesManifestDto
import com.ravikisan.platform.compose.data.repository.NotesRepository
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive

/**
 * Study notes models and loader backed by [NotesRepository] (Cloudflare R2 +
 * CDN with SWR + persistent device cache under `filesDir/notes_cache`).
 *
 * Raw note bodies are no longer bundled in `assets/notes/`. Instead, chapter
 * JSONs omit duplicated `sections[]` and this mapper derives `sections`, `tabs`,
 * `filledTabs`, and summary `tables` locally on the device.
 */

@Serializable
data class NoteIndex(
    val classes: List<NoteClass> = emptyList(),
)

@Serializable
data class NoteClass(
    val slug: String = "",
    val label: String = "",
    val noteCount: Int = 0,
    val subjects: List<NoteSubject> = emptyList(),
)

@Serializable
data class NoteSubject(
    val slug: String = "",
    val label: String = "",
    val shard: String = "",
    val noteCount: Int = 0,
    val units: List<NoteUnit> = emptyList(),
)

@Serializable
data class NoteUnit(
    val slug: String = "",
    val title: String = "",
    val count: Int = 0,
    val topics: List<NoteTopicRef> = emptyList(),
)

@Serializable
data class NoteTopicRef(
    val slug: String = "",
    val title: String = "",
    val topicSlug: String = "",
)

@Serializable
data class NoteShard(
    val `class`: String = "",
    val subject: String = "",
    val notes: List<TopicNote> = emptyList(),
    val unitGuides: List<UnitGuide> = emptyList(),
)

@Serializable
data class TopicNote(
    val id: String = "",
    val unitSlug: String = "",
    val unitTitle: String = "",
    val topicSlug: String = "",
    val title: String = "",
    val summary: String = "",
    val tabs: List<String> = emptyList(),
    val filledTabs: List<String> = emptyList(),
    val sections: List<NoteSection> = emptyList(),
    val tables: List<NoteTableData> = emptyList(),
    val diagrams: List<NoteDiagramSlot> = emptyList(),
    val mcqs: List<NoteMcq> = emptyList(),
    val exercises: List<NoteExercise> = emptyList(),
    val mindmap: NoteMindmap? = null,
    val itemCount: Int = 0,
)

@Serializable
data class NoteSection(
    val key: String = "",
    val heading: String = "",
    val tab: String = "",
    val items: List<String> = emptyList(),
)

@Serializable
data class NoteTableData(
    val caption: String = "",
    val headers: List<String> = emptyList(),
    val rows: List<List<String>> = emptyList(),
)

@Serializable
data class NoteDiagramSlot(
    val caption: String = "",
    val imageUrl: String? = null,
    val searchQuery: String = "",
)

@Serializable
data class NoteMcq(
    val question: String = "",
    val options: List<String> = emptyList(),
    val answer: String = "",
)

@Serializable
data class NoteExercise(
    val question: String = "",
    val steps: List<String> = emptyList(),
    val answer: String = "",
)

@Serializable
data class NoteMindmap(
    val central: String = "",
    val branches: List<NoteMindmapBranch> = emptyList(),
)

@Serializable
data class NoteMindmapBranch(
    val topic: String = "",
    val subtopics: List<NoteMindmapLeaf> = emptyList(),
)

@Serializable
data class NoteMindmapLeaf(
    val name: String = "",
    val points: List<String> = emptyList(),
)

@Serializable
data class UnitGuide(
    val id: String = "",
    val slug: String = "",
    val title: String = "",
    val summary: String = "",
    val sections: List<NoteSection> = emptyList(),
    val tables: List<NoteTableData> = emptyList(),
    val flows: List<NoteFlowData> = emptyList(),
    val diagrams: List<NoteDiagramSlot> = emptyList(),
)

@Serializable
data class NoteFlowData(
    val label: String = "",
    val steps: List<String> = emptyList(),
)

val TopicNote.availableTabs: List<String>
    get() = tabs.ifEmpty { sections.map { it.tab }.filter { it.isNotBlank() }.distinct() }

fun TopicNote.readerTabs(includePost: Boolean): List<String> =
    availableTabs + "Resources" + if (includePost) listOf("Post") else emptyList()

fun TopicNote.hasContent(tab: String): Boolean = when (tab) {
    "MCQs" -> mcqs.isNotEmpty()
    "Numericals" -> exercises.isNotEmpty() || sections.any { it.tab == "Numericals" && it.items.isNotEmpty() }
    "Tables" -> tables.isNotEmpty()
    "Diagrams" -> diagrams.isNotEmpty()
    "Mindmap" -> mindmap != null
    "Resources", "Post" -> true
    else -> sections.any { it.tab == tab && it.items.isNotEmpty() }
}

private val noteJson = Json { ignoreUnknownKeys = true }
private val ALL_TABS = listOf("Notes", "MCQs", "Numericals", "Exam Tips", "Bounds & Limits", "Tables", "Diagrams", "Mindmap")

private fun titleCase(slug: String): String =
    slug.replace('-', ' ').replace('_', ' ')
        .split(' ')
        .filter { it.isNotBlank() }
        .joinToString(" ") { w -> w.replaceFirstChar { it.uppercase() } }

private fun JsonElement?.asLines(): List<String> = when (this) {
    null -> emptyList()
    is JsonPrimitive -> if (this.isString && this.content.isNotBlank()) listOf(this.content.trim()) else emptyList()
    is JsonArray -> this.mapNotNull { item ->
        when (item) {
            is JsonPrimitive -> item.content.trim().takeIf { it.isNotEmpty() }
            else -> item.toString().takeIf { it.isNotBlank() }
        }
    }
    is JsonObject -> listOf(this.toString())
}

private fun JsonObject.str(key: String): String =
    (this[key] as? JsonPrimitive)?.content?.trim().orEmpty()

private fun buildGlanceTable(keyPoints: List<String>): NoteTableData? {
    if (keyPoints.size < 4) return null
    val rows = keyPoints.take(8).map { pt ->
        val at = pt.indexOf(':')
        if (at in 1..59) listOf(pt.substring(0, at).trim(), pt.substring(at + 1).trim())
        else listOf(pt)
    }
    return NoteTableData(caption = "At a glance", headers = listOf("Point", "Detail"), rows = rows)
}

private fun buildFormulaTable(formulas: List<String>): NoteTableData? {
    if (formulas.size < 3) return null
    val rows = formulas.mapNotNull { line ->
        val at = line.indexOf(':')
        if (at !in 1..80) null
        else listOf(line.substring(0, at).trim(), line.substring(at + 1).trim())
    }
    if (rows.size < 3) return null
    return NoteTableData(caption = "Formula sheet", headers = listOf("Quantity / name", "Formula"), rows = rows)
}

private fun buildConfusionTable(confusion: List<String>): NoteTableData? {
    val rows = confusion.mapNotNull { line ->
        val wrong = line.substringAfter("❌", "").substringBefore("✅", "").trim()
        val right = line.substringAfter("✅", "").trim()
        if (wrong.isEmpty() || right.isEmpty()) null else listOf(wrong, right)
    }
    if (rows.size < 2) return null
    return NoteTableData(caption = "Common confusions", headers = listOf("Instead of thinking", "Correct idea"), rows = rows)
}

private fun buildBoundsTable(bounds: List<String>): NoteTableData? {
    if (bounds.size < 2) return null
    val rows = bounds.take(8).map { b ->
        val at = b.indexOf(':')
        if (at in 1..59) listOf(b.substring(0, at).trim(), b.substring(at + 1).trim())
        else listOf(b)
    }
    return NoteTableData(caption = "Bounds & limits", headers = listOf("Case", "Where it stops holding"), rows = rows)
}

internal fun parseTopicFromCanonicalJson(obj: JsonObject): TopicNote {
    val sections = mutableListOf<NoteSection>()
    fun push(key: String, heading: String, tab: String) {
        val items = obj[key].asLines()
        if (items.isNotEmpty()) sections += NoteSection(key = key, heading = heading, tab = tab, items = items)
    }
    push("notes", "Notes", "Notes")
    push("summary", "Summary", "Notes")
    push("keyPoints", "Key points", "Notes")
    push("importantConcepts", "Important concepts", "Notes")
    push("importantStatements", "Important statements", "Notes")
    push("universalFacts", "Universal facts", "Notes")
    push("examNotes", "Exam notes", "Exam Tips")
    push("examShortTricks", "Short tricks", "Exam Tips")
    push("specialNotes", "Special notes", "Exam Tips")
    push("importantNotes", "Important notes", "Exam Tips")
    push("importantTasks", "Important tasks", "Exam Tips")
    push("confusion", "Common confusions", "Bounds & Limits")
    push("bounds", "Bounds & limits", "Bounds & Limits")
    push("specificConditions", "Specific conditions", "Bounds & Limits")
    push("numericals", "Numericals", "Numericals")
    push("examples", "Worked examples", "Numericals")
    push("practice", "Practice", "Numericals")
    push("practiceQuestions", "Practice questions", "Numericals")

    val keyPoints = obj["keyPoints"].asLines()
    val formulas = obj["formulas"].asLines()
    val confusion = obj["confusion"].asLines()
    val bounds = obj["bounds"].asLines()
    val tables = listOfNotNull(
        buildGlanceTable(keyPoints),
        buildFormulaTable(formulas),
        buildConfusionTable(confusion),
        buildBoundsTable(bounds),
    )

    val mcqs = (obj["mcqs"] as? JsonArray)?.mapNotNull { el ->
        runCatching { noteJson.decodeFromString(NoteMcq.serializer(), el.toString()) }.getOrNull()
    }?.filter { it.question.isNotBlank() && it.options.size >= 2 }.orEmpty()

    val exercises = (obj["exercises"] as? JsonArray)?.mapNotNull { el ->
        runCatching { noteJson.decodeFromString(NoteExercise.serializer(), el.toString()) }.getOrNull()
    }?.filter { it.question.isNotBlank() }.orEmpty()

    val diagrams = (obj["diagrams"] as? JsonArray)?.mapNotNull { el ->
        runCatching { noteJson.decodeFromString(NoteDiagramSlot.serializer(), el.toString()) }.getOrNull()
    }.orEmpty()

    val mindmap = (obj["mindmap"] as? JsonObject)?.let { el ->
        runCatching { noteJson.decodeFromString(NoteMindmap.serializer(), el.toString()) }.getOrNull()
    }

    val filled = sections.map { it.tab }.toMutableSet()
    if (tables.isNotEmpty()) filled += "Tables"
    if (mcqs.isNotEmpty()) filled += "MCQs"
    if (exercises.isNotEmpty()) filled += "Numericals"
    if (mindmap != null) filled += "Mindmap"
    filled += "Diagrams"

    return TopicNote(
        id = obj.str("id"),
        unitSlug = obj.str("unitSlug"),
        unitTitle = obj.str("unitTitle"),
        topicSlug = obj.str("topicSlug"),
        title = obj.str("title"),
        summary = obj.str("summary"),
        tabs = ALL_TABS,
        filledTabs = filled.toList(),
        sections = sections,
        tables = tables,
        diagrams = diagrams,
        mcqs = mcqs,
        exercises = exercises,
        mindmap = mindmap,
        itemCount = sections.sumOf { it.items.size } + mcqs.size + exercises.size + tables.sumOf { it.rows.size },
    )
}

internal fun parseChapterPayloadToShard(rawJson: String): NoteShard {
    val root = runCatching { noteJson.parseToJsonElement(rawJson).jsonObject }.getOrNull() ?: return NoteShard()
    val grade = (root["grade"] as? JsonPrimitive)?.content?.toIntOrNull()
    val classDir = if (grade != null) "class-$grade" else ""
    val subject = root.str("subject")
    val topics = (root["topics"] as? JsonArray)?.mapNotNull { el ->
        (el as? JsonObject)?.let { parseTopicFromCanonicalJson(it) }
    }.orEmpty()
    val unitGuide = (root["unitGuide"] as? JsonObject)?.let { g ->
        runCatching { noteJson.decodeFromString(UnitGuide.serializer(), g.toString()) }.getOrNull()
    }
    return NoteShard(
        `class` = classDir,
        subject = subject,
        notes = topics,
        unitGuides = listOfNotNull(unitGuide),
    )
}

internal fun manifestDtoToNoteIndex(manifest: NotesManifestDto?): NoteIndex {
    if (manifest == null || manifest.chapters.isEmpty()) return NoteIndex()
    val byGrade = manifest.chapters.groupBy { it.grade }.toSortedMap()
    val classes = byGrade.map { (grade, gradeChapters) ->
        val classSlug = "class-$grade"
        val bySubject = gradeChapters.groupBy { it.subject }.toSortedMap()
        val subjects = bySubject.map { (subject, subjChapters) ->
            val units = subjChapters.sortedBy { it.chapterSlug }.map { ch ->
                NoteUnit(
                    slug = ch.chapterSlug,
                    title = ch.title.ifBlank { titleCase(ch.chapterSlug) },
                    count = ch.topicCount.takeIf { it > 0 } ?: ch.topics.size,
                    topics = ch.topics.map { t ->
                        NoteTopicRef(slug = t.slug, title = t.title, topicSlug = t.topicSlug)
                    },
                )
            }
            NoteSubject(
                slug = subject,
                label = titleCase(subject),
                shard = "$classSlug/$subject",
                noteCount = units.sumOf { it.count },
                units = units,
            )
        }
        NoteClass(
            slug = classSlug,
            label = "Class $grade",
            noteCount = subjects.sumOf { it.noteCount },
            subjects = subjects,
        )
    }
    return NoteIndex(classes = classes)
}

sealed interface TopicLoadResult {
    data class Loaded(val note: TopicNote, val unitGuide: UnitGuide?) : TopicLoadResult
    data class OfflineUncached(val chapterTitle: String) : TopicLoadResult
    data object Missing : TopicLoadResult
}

/** Synchronous cached manifest view (zero network, instant startup render). */
fun loadNoteIndex(context: Context): NoteIndex =
    manifestDtoToNoteIndex(NotesRepository.getInstance(context).getCachedManifestSync())

/** SWR manifest loader: returns cached immediately, then fires [onUpdated] if newer. */
suspend fun loadNoteIndexSwr(
    context: Context,
    onUpdated: ((NoteIndex) -> Unit)? = null,
): NoteIndex {
    val repo = NotesRepository.getInstance(context)
    val dto = repo.getManifestSwr { fresh -> onUpdated?.invoke(manifestDtoToNoteIndex(fresh)) }
    return manifestDtoToNoteIndex(dto)
}

/** Load one chapter (with SWR + offline caching) and return its [NoteShard]. */
suspend fun loadChapterShardResult(
    context: Context,
    classSlug: String,
    subjectSlug: String,
    unitSlug: String,
): Pair<NotesChapterResult, NoteShard?> {
    val res = NotesRepository.getInstance(context).getChapter(classSlug, subjectSlug, unitSlug)
    return when (res) {
        is NotesChapterResult.Success -> res to parseChapterPayloadToShard(res.json)
        else -> res to null
    }
}

/** Async single-topic loader used by TopicScreen and NoteLibraryScreen. */
suspend fun loadTopicNoteResult(
    context: Context,
    classSlug: String,
    subjectSlug: String,
    unitId: String,
    topicSlug: String,
): TopicLoadResult {
    val (res, shard) = loadChapterShardResult(context, classSlug, subjectSlug, unitId)
    return when (res) {
        is NotesChapterResult.OfflineUncached -> TopicLoadResult.OfflineUncached(res.title)
        is NotesChapterResult.Failure -> TopicLoadResult.Missing
        is NotesChapterResult.Success -> {
            val note = shard?.notes?.firstOrNull {
                it.topicSlug == topicSlug || it.id.endsWith("/$topicSlug")
            }
            if (note != null) {
                TopicLoadResult.Loaded(
                    note = note,
                    unitGuide = shard.unitGuides.firstOrNull { it.slug == note.unitSlug },
                )
            } else {
                TopicLoadResult.Missing
            }
        }
    }
}

/** Cached-only lookup (zero network) for synchronous callers. */
fun bundledTopicNote(
    context: Context,
    classSlug: String,
    subjectSlug: String,
    unitId: String,
    topicSlug: String,
): TopicNote? {
    val repo = NotesRepository.getInstance(context)
    val cls = classSlug.removeSuffix("-notes").lowercase()
    val entry = repo.resolveChapterEntry(repo.getCachedManifestSync(), cls, subjectSlug, unitId)
    val key = entry?.id ?: "$cls/${subjectSlug.lowercase()}/${unitId.lowercase()}"
    val raw = repo.getCachedChapterJsonSync(key)
    if (raw.isBlank()) return null
    val shard = parseChapterPayloadToShard(raw)
    return shard.notes.firstOrNull { it.topicSlug == topicSlug || it.id.endsWith("/$topicSlug") }
}

/** Cached-only shard read kept for legacy callers passing `class-11/physics`. */
fun loadNoteShard(context: Context, shard: String): NoteShard {
    if (shard.isBlank()) return NoteShard()
    val parts = shard.removePrefix("notes/").removeSuffix(".json").split("/")
    if (parts.size < 3) return NoteShard()
    val raw = NotesRepository.getInstance(context)
        .getCachedChapterJsonSync("${parts[0]}/${parts[1]}/${parts[2]}")
    return if (raw.isBlank()) NoteShard() else parseChapterPayloadToShard(raw)
}
