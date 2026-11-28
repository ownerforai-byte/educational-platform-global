package com.ravikisan.platform.compose.data.repository

import com.ravikisan.platform.compose.core.contract.JourneyRowDto
import com.ravikisan.platform.compose.core.contract.ProgressCatalogClass
import com.ravikisan.platform.compose.core.logic.ProgressEntryLite
import com.ravikisan.platform.compose.core.logic.ProgressStatusLite
import com.ravikisan.platform.compose.core.logic.ProgressTopicLite
import com.ravikisan.platform.compose.core.logic.entryStatus

/**
 * Pure ports of `frontend/features/progress/catalog.ts` for the Cluster A
 * screens — the catalogue merge, summary and subject grouping the website
 * computes client-side over the static SYLLABUS. Native receives the same
 * catalogue from `GET /api/mobile/progress/catalog` (same classes/subjects/
 * chapters/topics tables, website track slugs) and merges journey rows into
 * it rule-for-rule:
 *
 * - every catalogue topic appears, tracked or not (`not_started` until touched);
 * - tracked rows whose path left the catalogue are APPENDED, never dropped;
 * - order follows the catalogue (class → subject → unit → topic).
 *
 * When the catalogue is unavailable the merge degrades to journey-rows-only
 * with the website's `titleize` fallback labels (same adaptation the landed
 * [JourneyRepository] documents for the planner).
 */

/** Stable journey id: the syllabus path (`class/subject/unit/topic`). */
fun progressTopicPathId(classSlug: String, subjectSlug: String, unitSlug: String, topicSlug: String): String =
    "$classSlug/$subjectSlug/$unitSlug/$topicSlug"

/** `equations-of-motion` → `Equations Of Motion` (website fallback labels). */
internal fun progressTitleize(slug: String): String =
    slug.split(Regex("[-_]+"))
        .filter { it.isNotEmpty() }
        .joinToString(" ") { word -> word.replaceFirstChar { it.uppercase() } }

private fun rowEntry(
    row: JourneyRowDto,
    title: String,
    unitTitle: String,
): ProgressEntryLite {
    val completed = row.status == "completed"
    return ProgressEntryLite(
        id = row.id,
        completed = completed,
        completedAt = row.completedAt,
        status = if (completed) "completed" else "in_progress",
        classSlug = row.classSlug,
        subjectSlug = row.subjectSlug,
        unitSlug = row.unitSlug,
        topicSlug = row.topicSlug,
        topic = ProgressTopicLite(slug = row.topicSlug, title = title, chapterTitle = unitTitle),
    )
}

/**
 * Merge tracked journey rows into the catalogue. [classes] null → rows-only
 * fallback (catalogue offline and uncached); the caller flags the result
 * `catalogComplete = false` so the UI can stay honest about the totals.
 */
fun buildProgressCatalog(
    rows: List<JourneyRowDto>,
    classes: List<ProgressCatalogClass>?,
): List<ProgressEntryLite> {
    val tracked = LinkedHashMap<String, JourneyRowDto>()
    for (row in rows) {
        val id = progressTopicPathId(row.classSlug, row.subjectSlug, row.unitSlug, row.topicSlug)
        if (!tracked.containsKey(id)) tracked[id] = row
    }
    if (classes == null) {
        return tracked.values.map { row ->
            rowEntry(row, progressTitleize(row.topicSlug), progressTitleize(row.unitSlug))
        }
    }

    val entries = ArrayList<ProgressEntryLite>()
    val matched = HashSet<String>()
    for (cls in classes) {
        for (subject in cls.subjects) {
            for (unit in subject.units) {
                for (topic in unit.topics) {
                    val id = progressTopicPathId(cls.slug, subject.slug, unit.slug, topic.slug)
                    matched.add(id)
                    val row = tracked[id]
                    entries.add(
                        if (row != null) {
                            rowEntry(row, topic.title, unit.title)
                        } else {
                            ProgressEntryLite(
                                id = "new:$id",
                                completed = false,
                                completedAt = null,
                                status = "not_started",
                                classSlug = cls.slug,
                                subjectSlug = subject.slug,
                                unitSlug = unit.slug,
                                topicSlug = topic.slug,
                                topic = ProgressTopicLite(slug = topic.slug, title = topic.title, chapterTitle = unit.title),
                            )
                        },
                    )
                }
            }
        }
    }
    // Recorded work never disappears: append rows the catalogue no longer lists.
    for ((id, row) in tracked) {
        if (id in matched) continue
        entries.add(rowEntry(row, progressTitleize(row.topicSlug), progressTitleize(row.unitSlug)))
    }
    return entries
}

/** Website `JourneySummary` — completed share of the WHOLE catalogue. */
data class ProgressSummaryLite(
    val total: Int,
    val completed: Int,
    val inProgress: Int,
    val notStarted: Int,
    val percent: Int,
)

fun summarizeProgress(entries: List<ProgressEntryLite>): ProgressSummaryLite {
    var completed = 0
    var inProgress = 0
    for (entry in entries) {
        when (entryStatus(entry)) {
            ProgressStatusLite.COMPLETED -> completed++
            ProgressStatusLite.IN_PROGRESS -> inProgress++
            ProgressStatusLite.NOT_STARTED -> {}
        }
    }
    val total = entries.size
    return ProgressSummaryLite(
        total = total,
        completed = completed,
        inProgress = inProgress,
        notStarted = total - completed - inProgress,
        percent = if (total > 0) Math.round((completed.toDouble() / total) * 100).toInt() else 0,
    )
}

/** Website `JourneyGroup` — class+subject bucket in catalogue order. */
data class ProgressGroupLite(
    val key: String,
    val classSlug: String,
    val className: String,
    val subjectSlug: String,
    val subjectName: String,
    val entries: List<ProgressEntryLite>,
    val completed: Int,
    val inProgress: Int,
    val total: Int,
)

/**
 * [names] maps `classSlug/subjectSlug` → (className, subjectName) from the
 * catalogue; missing keys fall back to the website's `titleize`.
 */
fun groupProgress(
    entries: List<ProgressEntryLite>,
    names: Map<String, Pair<String, String>> = emptyMap(),
): List<ProgressGroupLite> {
    val groups = LinkedHashMap<String, MutableList<ProgressEntryLite>>()
    for (entry in entries) {
        val classSlug = entry.classSlug ?: "syllabus"
        val subjectSlug = entry.subjectSlug ?: "general"
        groups.getOrPut("$classSlug/$subjectSlug") { ArrayList() }.add(entry)
    }
    return groups.map { (key, list) ->
        val classSlug = list.first().classSlug ?: "syllabus"
        val subjectSlug = list.first().subjectSlug ?: "general"
        val label = names[key]
        var completed = 0
        var inProgress = 0
        for (entry in list) {
            when (entryStatus(entry)) {
                ProgressStatusLite.COMPLETED -> completed++
                ProgressStatusLite.IN_PROGRESS -> inProgress++
                ProgressStatusLite.NOT_STARTED -> {}
            }
        }
        ProgressGroupLite(
            key = key,
            classSlug = classSlug,
            className = label?.first ?: progressTitleize(classSlug),
            subjectSlug = subjectSlug,
            subjectName = label?.second ?: progressTitleize(subjectSlug),
            entries = list,
            completed = completed,
            inProgress = inProgress,
            total = list.size,
        )
    }
}

/** Catalogue display names for [groupProgress] (class/subject → names). */
fun catalogNames(classes: List<ProgressCatalogClass>): Map<String, Pair<String, String>> {
    val names = HashMap<String, Pair<String, String>>()
    for (cls in classes) {
        for (subject in cls.subjects) {
            names["${cls.slug}/${subject.slug}"] = cls.name to subject.name
        }
    }
    return names
}