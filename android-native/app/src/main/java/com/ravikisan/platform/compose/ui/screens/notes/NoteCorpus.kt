package com.ravikisan.platform.compose.ui.screens.notes

import android.content.Context
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json

/**
 * The bundled note library: every website note, read straight off the device.
 *
 * Layout (written by `content-tools/native-note-library.mjs`):
 *
 *   assets/notes/index.json              class → subject → unit tree + counts
 *   assets/notes/<class>/<subject>.json  every note body for that shard
 *
 * The index is small and is read once; a shard is read only when the student
 * opens that subject, so a class-11 physics reader never pays for class-12
 * chemistry. Both come from the per-topic concept records — the same ones the
 * website's topic pages render — so the app cannot show different notes.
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
    /** Every topic in this unit — the search index, so no shard has to load. */
    val topics: List<NoteTopicRef> = emptyList(),
)

@Serializable
data class NoteTopicRef(
    /** File slug — the last segment of `TopicNote.id`, so a tap resolves directly. */
    val slug: String = "",
    val title: String = "",
    /** The record's own topic slug, when it differs from the filename. */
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
    /** The website's tab set, in order — always shown so the surface matches. */
    val tabs: List<String> = emptyList(),
    /** Which of those tabs this note can actually fill. */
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

/** The 26 class-11 theory notes, one per unit, shown above that unit's topics. */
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

/** Reader-side helpers: the tabs a note can open, and whether a tab has content. */
val TopicNote.availableTabs: List<String>
    get() = tabs.ifEmpty { sections.map { it.tab }.filter { it.isNotBlank() }.distinct() }

/**
 * Everything the reader's chip row shows: the bundled corpus tabs plus the
 * chapter-level `Resources` shelf and the owner-only `Post` model paper,
 * which load from the API instead of the shard.
 */
fun TopicNote.readerTabs(includePost: Boolean): List<String> =
    availableTabs + "Resources" + if (includePost) listOf("Post") else emptyList()

fun TopicNote.hasContent(tab: String): Boolean = when (tab) {
    "MCQs" -> mcqs.isNotEmpty()
    "Numericals" -> exercises.isNotEmpty() || sections.any { it.tab == "Numericals" && it.items.isNotEmpty() }
    "Tables" -> tables.isNotEmpty()
    "Diagrams" -> diagrams.isNotEmpty()
    "Mindmap" -> mindmap != null
    // API-backed tabs always render their own surface (shelf, paper or its
    // honest empty state), so they never carry the "·" unfilled marker.
    "Resources", "Post" -> true
    else -> sections.any { it.tab == tab && it.items.isNotEmpty() }
}

private val noteJson = Json { ignoreUnknownKeys = true }

/**
 * Shard cache. A shard is 0.02–3.6 MB, so re-reading it on every recomposition
 * would be wasteful; the reader opens a handful of notes per session, all from
 * the same subject. Keyed by path, dropped when the app process dies.
 */
private val shardCache = HashMap<String, NoteShard>()

/**
 * One topic note from the bundled corpus, or null. The corpus is the offline
 * source of truth, so a topic that has a bundled note never needs the website.
 */
fun bundledTopicNote(
    context: Context,
    classSlug: String,
    subjectSlug: String,
    unitId: String,
    topicSlug: String,
): TopicNote? {
    val index = loadNoteIndex(context)
    val classDir = classSlug.removeSuffix("-notes")
    val subject = index.classes.firstOrNull { it.slug == classDir }
        ?.subjects?.firstOrNull { it.slug == subjectSlug } ?: return null
    val unit = subject.units.firstOrNull { it.slug == unitId }
        ?: subject.units.firstOrNull { u -> u.slug.startsWith(unitId) || unitId.startsWith(u.slug) }
        ?: return null
    if (unit.topics.none { it.slug == topicSlug }) return null
    val shard = loadNoteShard(context, subject.shard)
    return shard.notes.firstOrNull { it.topicSlug == topicSlug || it.id.endsWith("/$topicSlug") }
}

/**
 * Reads the class → subject index. Returns an empty index on any failure so a
 * corrupt asset degrades to "no notes" instead of crashing the library screen.
 */
fun loadNoteIndex(context: Context): NoteIndex = try {
    context.assets.open("notes/index.json").bufferedReader().use { reader ->
        noteJson.decodeFromString(NoteIndex.serializer(), reader.readText())
    }
} catch (_: Exception) {
    NoteIndex()
}

/**
 * Reads one subject shard. [shard] is the relative path the index carries
 * (`notes/class-11/physics.json`).
 */
fun loadNoteShard(context: Context, shard: String): NoteShard {
    if (shard.isBlank()) return NoteShard()
    shardCache[shard]?.let { return it }
    val loaded = try {
        context.assets.open(shard).bufferedReader().use { reader ->
            noteJson.decodeFromString(NoteShard.serializer(), reader.readText())
        }
    } catch (_: Exception) {
        NoteShard()
    }
    shardCache[shard] = loaded
    return loaded
}
