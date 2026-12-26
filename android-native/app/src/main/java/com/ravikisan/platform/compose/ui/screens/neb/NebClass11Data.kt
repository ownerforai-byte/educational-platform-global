package com.ravikisan.platform.compose.ui.screens.neb

import android.content.Context
import com.ravikisan.platform.compose.data.repository.NotesChapterResult
import com.ravikisan.platform.compose.data.repository.NotesManifestDto
import com.ravikisan.platform.compose.data.repository.NotesRepository
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.jsonObject

/**
 * Offline reader for the canonical NEB Class 11 topic corpus.
 *
 * Layout (written by `content-tools/build-neb-native-assets.mjs` from
 * `content/notes/neb/class-11/`):
 *   assets/neb/class-11-index.json       subject plans + NEB priority order
 *   assets/neb/class-11/<subject>.json   full canonical NEB note per topic
 *
 * The index is small and read once; a subject shard is read only when the
 * student opens that subject, so the app never pays for all six subjects at once.
 */

private val nebJson = Json { ignoreUnknownKeys = true }
private val shardCache = HashMap<String, NebClass11Shard>()

@Serializable
data class NebClass11Index(
    val classSlug: String = "class-11-notes",
    val subjects: List<NebSubjectPlan> = emptyList(),
)

@Serializable
data class NebSubjectPlan(
    val slug: String = "",
    val name: String = "",
    val paperPattern: String = "",
    val cognitiveDistribution: String = "",
    val remarks: String = "",
    val totalUnits: Int = 0,
    val totalTopics: Int = 0,
    val priorityByTier: NebTierCounts = NebTierCounts(),
    val priorityOrder: List<NebPriorityEntry> = emptyList(),
    val shard: String = "",
)

@Serializable
data class NebTierCounts(
    val high: Int = 0,
    val medium: Int = 0,
    val low: Int = 0,
)

@Serializable
data class NebPriorityEntry(
    val rank: Int = 0,
    val subject: String = "",
    val unitId: String = "",
    val unitTitle: String = "",
    val topicSlug: String = "",
    val topicTitle: String = "",
    val priorityScore: Int = 0,
    val tier: String = "low",
    val askingPattern: String = "",
    val questionNumbers: String = "",
)

@Serializable
data class NebClass11Shard(
    val subject: String = "",
    val subjectName: String = "",
    val paperPattern: String = "",
    val topics: List<NebClass11Topic> = emptyList(),
)

@Serializable
data class NebClass11Topic(
    val format: String = "",
    val subject: String = "",
    val unitId: String = "",
    val unitTitle: String = "",
    val topicSlug: String = "",
    val topicTitle: String = "",
    val syllabusOrder: Int = 0,
    val neb: NebTopicMeta = NebTopicMeta(),
    val wiredSources: NebWiredSources = NebWiredSources(),
    val notes: List<String> = emptyList(),
    val summary: List<String> = emptyList(),
    val specificConditions: List<String> = emptyList(),
    val importantStatements: List<String> = emptyList(),
    val legend: NebLegend = NebLegend(),
    val examShortcuts: List<String> = emptyList(),
    val timeSavers: List<String> = emptyList(),
    val pyqPractice: List<NebPracticeItem> = emptyList(),
    val nebAnswerBlueprint: NebAnswerBlueprint = NebAnswerBlueprint(),
    val highDefinition: NebHighDefinition? = null,
    val comprehension: NebComprehension? = null,
    val tables: List<NebTable> = emptyList(),
    val graphs: List<NebGraph> = emptyList(),
    val hdDiagrams: List<NebHdDiagram> = emptyList(),
    val mindmap: NebMindmap? = null,
    val nebStudyPrompt: NebStudyPrompt = NebStudyPrompt(),
    val improvements: NebImprovements = NebImprovements(),
)

@Serializable
data class NebTopicMeta(
    val priorityScore: Int = 0,
    val priorityTier: String = "low",
    val priorityRankInSubject: Int = 0,
    val unitHours: Int? = null,
    val estimatedUnitMarks: Int = 0,
    val contentArea: String = "",
    val contentAreaMarks: Int = 0,
    val askingPattern: String = "",
    val questionNumbers: String = "",
    val cognitiveLevels: String = "",
    val paperPattern: String = "",
    val cognitiveDistribution: String = "",
    val markingRemarks: String = "",
)

@Serializable
data class NebWiredSources(
    val conceptFiles: List<String> = emptyList(),
    val noteArchives: List<String> = emptyList(),
    val canonicalTopicHref: String = "",
    val legendHref: String = "",
    val exercisesHref: String = "",
)

@Serializable
data class NebLegend(
    val keyFacts: List<NebFact> = emptyList(),
    val formulas: List<NebFact> = emptyList(),
    val definitions: List<NebFact> = emptyList(),
    val confusions: List<NebConfusion> = emptyList(),
)

@Serializable
data class NebFact(
    val type: String = "fact",
    val content: String = "",
)

@Serializable
data class NebConfusion(
    val misconception: String = "",
    val clarification: String = "",
)

@Serializable
data class NebPracticeItem(
    val type: String = "short-answer",
    val content: String? = null,
    val question: String? = null,
    val options: List<String> = emptyList(),
    val answer: String? = null,
    val explanation: String? = null,
    val group: String = "",
)

@Serializable
data class NebAnswerBlueprint(
    val oneMarkPoints: List<String> = emptyList(),
    val saq5Marks: List<String> = emptyList(),
    val laq8Marks: List<String> = emptyList(),
    val mcqCheck: NebMcqCheck = NebMcqCheck(),
    val timeBudget: String = "",
    val markingRule: String = "",
)

@Serializable
data class NebMcqCheck(
    val question: String = "",
    val options: List<String> = emptyList(),
    val answer: String = "",
    val explanation: String? = null,
)

@Serializable
data class NebStudyPrompt(
    val mcq: String = "",
    val saq: String = "",
    val laq: String = "",
)

@Serializable
data class NebHighDefinition(
    val context: String = "",
    val coreConcept: String = "",
    val conceptualExplanation: List<NebConceptStage> = emptyList(),
    val learningSequence: List<String> = emptyList(),
    val coverageAreas: Map<String, List<String>> = emptyMap(),
    val summary: String = "",
)

@Serializable
data class NebConceptStage(
    val stage: String = "",
    val content: String = "",
)

@Serializable
data class NebComprehension(
    val bloomLevel: String = "",
    val conceptualQuestions: List<String> = emptyList(),
    val selfCheckChecklist: List<String> = emptyList(),
    val masteryCriteria: String = "",
)

@Serializable
data class NebTable(
    val title: String = "",
    val kind: String = "",
    val headers: List<String> = emptyList(),
    val rows: List<List<String>> = emptyList(),
)

@Serializable
data class NebGraph(
    val title: String = "",
    val type: String = "",
    val xAxis: String = "",
    val yAxis: String = "",
    val relation: String = "",
    val shapeDescription: String = "",
    val examUse: String = "",
    val schematic: Boolean = true,
)

@Serializable
data class NebHdDiagram(
    val title: String = "",
    val type: String = "",
    val caption: String = "",
    val nodes: List<String> = emptyList(),
    val schematic: Boolean = true,
)

@Serializable
data class NebMindmap(
    val centralConcept: String = "",
    val classification: String = "",
    val branches: List<NebMindmapBranch> = emptyList(),
)

@Serializable
data class NebMindmapBranch(
    val topic: String = "",
    val details: List<String> = emptyList(),
)

@Serializable
data class NebImprovements(
    val wiredConceptFilesMerged: Int = 0,
    val wiredArchiveFiles: Int = 0,
    val authoredNotesMerged: Int = 0,
)

private fun manifestToNebIndex(manifest: NotesManifestDto?): NebClass11Index {
    val plans = manifest?.nebClass11Plans.orEmpty()
    if (plans.isEmpty()) return NebClass11Index()
    return NebClass11Index(
        classSlug = "class-11-notes",
        subjects = plans.map { p ->
            NebSubjectPlan(
                slug = p.slug,
                name = p.name,
                paperPattern = p.paperPattern,
                cognitiveDistribution = p.cognitiveDistribution,
                remarks = p.remarks,
                totalUnits = p.totalUnits,
                totalTopics = p.totalTopics,
                priorityByTier = NebTierCounts(
                    high = p.priorityByTier.high,
                    medium = p.priorityByTier.medium,
                    low = p.priorityByTier.low,
                ),
                priorityOrder = p.priorityOrder.map { e ->
                    NebPriorityEntry(
                        rank = e.rank,
                        subject = e.subject,
                        unitId = e.unitId,
                        unitTitle = e.unitTitle,
                        topicSlug = e.topicSlug,
                        topicTitle = e.topicTitle,
                        priorityScore = e.priorityScore,
                        tier = e.tier,
                        askingPattern = e.askingPattern,
                        questionNumbers = e.questionNumbers,
                    )
                },
                shard = "neb/class-11/${p.slug}",
            )
        },
    )
}

fun loadNebClass11Index(context: Context): NebClass11Index =
    manifestToNebIndex(NotesRepository.getInstance(context).getCachedManifestSync())

suspend fun loadNebClass11IndexSwr(
    context: Context,
    onUpdated: ((NebClass11Index) -> Unit)? = null,
): NebClass11Index {
    val dto = NotesRepository.getInstance(context).getManifestSwr { fresh ->
        onUpdated?.invoke(manifestToNebIndex(fresh))
    }
    return manifestToNebIndex(dto)
}

fun loadNebClass11Shard(context: Context, subject: String): NebClass11Shard {
    if (subject.isBlank()) return NebClass11Shard()
    val repo = NotesRepository.getInstance(context)
    val manifest = repo.getCachedManifestSync() ?: return NebClass11Shard()
    val chapters = manifest.chapters.filter { it.grade == 11 && it.subject == subject && !it.nebPath.isNullOrBlank() }
    val topics = chapters.flatMap { ch ->
        val raw = repo.getCachedChapterJsonSync("${ch.id}/neb")
        if (raw.isBlank()) emptyList()
        else runCatching {
            val obj = nebJson.parseToJsonElement(raw).jsonObject
            (obj["topics"] as? JsonArray)?.mapNotNull { el ->
                runCatching { nebJson.decodeFromString<NebClass11Topic>(el.toString()) }.getOrNull()
            }.orEmpty()
        }.getOrDefault(emptyList())
    }
    return NebClass11Shard(subject = subject, topics = topics)
}

sealed interface NebTopicLoadResult {
    data class Loaded(val topic: NebClass11Topic) : NebTopicLoadResult
    data class OfflineUncached(val title: String) : NebTopicLoadResult
    data object Missing : NebTopicLoadResult
}

suspend fun loadNebClass11TopicRemote(
    context: Context,
    subject: String,
    unitId: String,
    topicSlug: String,
): NebTopicLoadResult {
    val res = NotesRepository.getInstance(context).getChapter(
        classSlugOrDir = "class-11",
        subjectSlug = subject,
        unitSlug = unitId,
        nebSheet = true,
    )
    return when (res) {
        is NotesChapterResult.OfflineUncached -> NebTopicLoadResult.OfflineUncached(res.title)
        is NotesChapterResult.Failure -> NebTopicLoadResult.Missing
        is NotesChapterResult.Success -> {
            val topic = runCatching {
                val obj = nebJson.parseToJsonElement(res.json).jsonObject
                (obj["topics"] as? JsonArray)?.mapNotNull { el ->
                    runCatching { nebJson.decodeFromString<NebClass11Topic>(el.toString()) }.getOrNull()
                }?.firstOrNull { it.topicSlug == topicSlug }
            }.getOrNull()
            if (topic != null) NebTopicLoadResult.Loaded(topic) else NebTopicLoadResult.Missing
        }
    }
}

fun nebClass11Topic(
    context: Context,
    subject: String,
    unitId: String,
    topicSlug: String,
): NebClass11Topic? {
    val repo = NotesRepository.getInstance(context)
    val entry = repo.resolveChapterEntry(repo.getCachedManifestSync(), "class-11", subject, unitId)
    val key = "${entry?.id ?: "class-11/$subject/$unitId"}/neb"
    val raw = repo.getCachedChapterJsonSync(key)
    if (raw.isBlank()) return null
    return runCatching {
        val obj = nebJson.parseToJsonElement(raw).jsonObject
        (obj["topics"] as? JsonArray)?.mapNotNull { el ->
            runCatching { nebJson.decodeFromString<NebClass11Topic>(el.toString()) }.getOrNull()
        }?.firstOrNull { it.topicSlug == topicSlug }
    }.getOrNull()
}

fun NebClass11Index.nebPriorityNeighbors(
    subject: String,
    unitId: String,
    topicSlug: String,
): Pair<NebPriorityEntry?, NebPriorityEntry?> {
    val list = subjects.firstOrNull { it.slug == subject }?.priorityOrder.orEmpty()
    val idx = list.indexOfFirst { it.unitId == unitId && it.topicSlug == topicSlug }
    if (idx < 0) return null to null
    val prev = if (idx > 0) list[idx - 1] else null
    val next = if (idx < list.lastIndex) list[idx + 1] else null
    return prev to next
}
