package com.ravikisan.platform.compose.data.search

import android.content.Context
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.contentOrNull
import kotlinx.serialization.json.jsonArray

enum class InstantItemKind(val label: String) {
    CHAPTER("Chapter"),
    TOPIC("Topic"),
    CONCEPT("Concept"),
    SUBJECT("Subject"),
    PRACTICAL("Practical"),
    NOTE("Note"),
}

data class InstantSearchHit(
    val id: String,
    val title: String,
    val breadcrumb: String,
    val kind: InstantItemKind,
    val classSlug: String,
    val subjectSlug: String,
    val unitSlug: String,
    val titleLower: String,
    val haystackLower: String,
    val snippet: String = "",
    val badge: String = "",
)

/**
 * Blazing-fast in-memory search index warmed up ONCE from bundled
 * `assets/syllabus/syllabus-tree.json`. Delivers ranked instant results from
 * 1–2 characters (e.g. "Bi" -> Biotechnology, Binomial distribution, Biodiversity)
 * in < 2ms, 100% offline or online.
 */
object InstantSearchEngine {
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)

    @Volatile
    private var index: List<InstantSearchHit> = emptyList()

    @Volatile
    private var warmed = false

    private val _ready = MutableStateFlow(false)
    val ready: StateFlow<Boolean> = _ready.asStateFlow()

    fun warmUp(context: Context) {
        if (warmed) return
        warmed = true
        val appContext = context.applicationContext
        scope.launch {
            val built = runCatching { buildFromAssets(appContext) }.getOrDefault(emptyList())
            if (built.isNotEmpty()) {
                index = built
                _ready.value = true
            } else {
                warmed = false
            }
        }
    }

    private fun buildFromAssets(context: Context): List<InstantSearchHit> {
        val raw = context.assets.open("syllabus/syllabus-tree.json").bufferedReader().use { it.readText() }
        val classes = Json.parseToJsonElement(raw).jsonArray
        val out = ArrayList<InstantSearchHit>(3500)

        for (classElem in classes) {
            val clsObj = classElem as? JsonObject ?: continue
            val classSlug = clsObj.str("slug")
            val className = clsObj.str("name").replace(" Notes", "")
            val subjects = clsObj["subjects"] as? JsonArray ?: continue

            for (subjElem in subjects) {
                val subjObj = subjElem as? JsonObject ?: continue
                val subjectSlug = subjObj.str("slug")
                val subjectName = subjObj.str("name")

                out += InstantSearchHit(
                    id = "s:$classSlug:$subjectSlug",
                    title = subjectName,
                    breadcrumb = "$className · Subject",
                    kind = InstantItemKind.SUBJECT,
                    classSlug = classSlug,
                    subjectSlug = subjectSlug,
                    unitSlug = "",
                    titleLower = subjectName.lowercase(),
                    haystackLower = "$subjectName $className".lowercase(),
                    badge = className,
                )

                val units = subjObj["units"] as? JsonArray ?: continue
                units.forEachIndexed { uIdx, unitElem ->
                    val unitObj = unitElem as? JsonObject ?: return@forEachIndexed
                    val unitId = unitObj.str("id").ifBlank { "unit-${uIdx + 1}" }
                    val unitTitle = unitObj.str("title")
                    val chapterNum = "Chapter ${uIdx + 1}"

                    out += InstantSearchHit(
                        id = "u:$classSlug:$subjectSlug:$unitId",
                        title = unitTitle,
                        breadcrumb = "$chapterNum · $subjectName",
                        kind = InstantItemKind.CHAPTER,
                        classSlug = classSlug,
                        subjectSlug = subjectSlug,
                        unitSlug = unitId,
                        titleLower = unitTitle.lowercase(),
                        haystackLower = "$unitTitle $subjectName $className $chapterNum".lowercase(),
                        badge = "$className · $subjectName",
                    )

                    val topics = unitObj["topics"] as? JsonArray ?: return@forEachIndexed
                    topics.forEachIndexed { tIdx, topicElem ->
                        val topicTitle = (topicElem as? JsonPrimitive)?.contentOrNull?.trim().orEmpty()
                        if (topicTitle.isEmpty()) return@forEachIndexed
                        val kind = if (topicTitle.contains(":") || topicTitle.length > 48) {
                            InstantItemKind.CONCEPT
                        } else {
                            InstantItemKind.TOPIC
                        }
                        out += InstantSearchHit(
                            id = "t:$classSlug:$subjectSlug:$unitId:$tIdx",
                            title = topicTitle,
                            breadcrumb = "$subjectName · $unitTitle",
                            kind = kind,
                            classSlug = classSlug,
                            subjectSlug = subjectSlug,
                            unitSlug = unitId,
                            titleLower = topicTitle.lowercase(),
                            haystackLower = "$topicTitle $unitTitle $subjectName $className".lowercase(),
                            snippet = "$unitTitle — $topicTitle",
                            badge = "$className · $subjectName",
                        )
                    }
                }
            }
        }

        // Index practical experiments from assets/info/practical.json
        runCatching {
            val pracRaw = context.assets.open("info/practical.json").bufferedReader().use { it.readText() }
            val subjects = Json.parseToJsonElement(pracRaw).jsonArray
            for (subjElem in subjects) {
                val subjObj = subjElem as? JsonObject ?: continue
                val subjectSlug = subjObj.str("slug")
                val subjectName = subjObj.str("name")
                val units = subjObj["units"] as? JsonArray ?: continue
                for (uElem in units) {
                    val uObj = uElem as? JsonObject ?: continue
                    val grade = uObj.str("grade").replace("-", " ").replaceFirstChar { it.uppercase() }
                    val unitTitle = uObj.str("title")
                    val exps = uObj["experiments"] as? JsonArray ?: continue
                    exps.forEachIndexed { eIdx, eElem ->
                        val eObj = eElem as? JsonObject ?: return@forEachIndexed
                        val title = eObj.str("title")
                        if (title.isBlank()) return@forEachIndexed
                        val aim = eObj.str("aim")
                        out += InstantSearchHit(
                            id = "p:$subjectSlug:${uObj.str("id")}:$eIdx",
                            title = title,
                            breadcrumb = "$subjectName · $unitTitle",
                            kind = InstantItemKind.PRACTICAL,
                            classSlug = grade,
                            subjectSlug = subjectSlug,
                            unitSlug = title,
                            titleLower = title.lowercase(),
                            haystackLower = "$title $aim $unitTitle $subjectName $grade".lowercase(),
                            snippet = aim,
                            badge = if (grade.isNotBlank()) "$grade · Practical" else "Practical",
                        )
                    }
                }
            }
        }

        // Index chapter notes from assets/notes/index.json
        runCatching {
            val notesRaw = context.assets.open("notes/index.json").bufferedReader().use { it.readText() }
            val notesRoot = Json.parseToJsonElement(notesRaw) as? JsonObject
            val noteClasses = notesRoot?.get("classes") as? JsonArray ?: return@runCatching
            for (cElem in noteClasses) {
                val cObj = cElem as? JsonObject ?: continue
                val cSlug = cObj.str("slug")
                val cLabel = cObj.str("label").ifBlank { cSlug.replace("-", " ") }
                val subjs = cObj["subjects"] as? JsonArray ?: continue
                for (sElem in subjs) {
                    val sObj = sElem as? JsonObject ?: continue
                    val sSlug = sObj.str("slug")
                    val sLabel = sObj.str("label")
                    val nUnits = sObj["units"] as? JsonArray ?: continue
                    nUnits.forEachIndexed { idx, nuElem ->
                        val nuObj = nuElem as? JsonObject ?: return@forEachIndexed
                        val uId = nuObj.str("id").ifBlank { "unit-${idx + 1}" }
                        val uTitle = nuObj.str("title")
                        if (uTitle.isBlank()) return@forEachIndexed
                        out += InstantSearchHit(
                            id = "n:$cSlug:$sSlug:$uId",
                            title = "$uTitle — Study Notes",
                            breadcrumb = "$cLabel · $sLabel · Notes",
                            kind = InstantItemKind.NOTE,
                            classSlug = cSlug,
                            subjectSlug = sSlug,
                            unitSlug = uId,
                            titleLower = uTitle.lowercase(),
                            haystackLower = "$uTitle $sLabel $cLabel notes".lowercase(),
                            snippet = "Chapter notes and key summaries for $uTitle ($sLabel).",
                            badge = "$cLabel · $sLabel",
                        )
                    }
                }
            }
        }

        return out
    }

    fun search(query: String, limit: Int = 30): List<InstantSearchHit> {
        val q = query.trim().lowercase()
        if (q.isEmpty()) return emptyList()
        val snapshot = index
        if (snapshot.isEmpty()) return emptyList()

        val tokens = q.split(Regex("\\s+")).filter { it.isNotEmpty() }
        val scored = ArrayList<Pair<Int, InstantSearchHit>>(64)

        for (hit in snapshot) {
            val title = hit.titleLower
            val score = when {
                title == q -> 1000
                title.startsWith(q) -> 800 + kindPriority(hit.kind)
                title.contains(" $q") -> 620 + kindPriority(hit.kind)
                title.contains(q) -> 420 + kindPriority(hit.kind)
                tokens.size > 1 && tokens.all { hit.haystackLower.contains(it) } -> 260 + kindPriority(hit.kind)
                hit.haystackLower.contains(q) -> 120 + kindPriority(hit.kind)
                else -> 0
            }
            if (score > 0) {
                scored += score to hit
            }
        }

        return scored
            .sortedWith(compareByDescending<Pair<Int, InstantSearchHit>> { it.first }.thenBy { it.second.title.length })
            .take(limit)
            .map { it.second }
    }

    private fun kindPriority(kind: InstantItemKind): Int = when (kind) {
        InstantItemKind.CHAPTER -> 30
        InstantItemKind.SUBJECT -> 25
        InstantItemKind.PRACTICAL -> 20
        InstantItemKind.NOTE -> 18
        InstantItemKind.TOPIC -> 15
        InstantItemKind.CONCEPT -> 10
    }

    private fun JsonObject.str(key: String): String =
        (this[key] as? JsonPrimitive)?.contentOrNull?.trim().orEmpty()
}
