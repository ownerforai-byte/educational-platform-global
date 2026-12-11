package com.ravikisan.platform.compose.ui.screens.profile.local

import com.ravikisan.platform.compose.core.logic.ProgressEntryLite
import com.ravikisan.platform.compose.core.logic.ProgressStatusLite
import com.ravikisan.platform.compose.core.logic.entryStatus

/**
 * Subject mastery for the Info board — the native port of the website's
 * `learningProgress(entries).subjects` row shape
 * (`frontend/features/profile/profile-derived.ts`): one row per subject with
 * the completed share of that subject's catalogue.
 *
 * The native catalogue merges every class of a subject slug, so a slug's topics
 * are summed across classes (class 11 + class 12 physics). Rows keep the
 * catalogue order they arrive in; a subject with no catalogue topic is dropped
 * rather than shown as a fake 0%.
 */
data class SubjectMastery(
    val subjectSlug: String,
    val subjectName: String,
    val completed: Int,
    val total: Int,
    val percent: Int,
)

/**
 * Build the mastery rows.
 *
 * [names] is the catalogue's `classSlug/subjectSlug` → (className, subjectName)
 * map (see `catalogNames`). A subject without a catalogue label falls back to a
 * titleised slug, exactly like the website's `subjectDisplayName`.
 */
fun buildSubjectMastery(
    entries: List<ProgressEntryLite>,
    names: Map<String, Pair<String, String>> = emptyMap(),
): List<SubjectMastery> {
    val order = LinkedHashMap<String, Unit>()
    val completed = HashMap<String, Int>()
    val total = HashMap<String, Int>()

    for (entry in entries) {
        val slug = entry.subjectSlug?.takeIf { it.isNotBlank() } ?: continue
        if (!order.containsKey(slug)) {
            order[slug] = Unit
            completed[slug] = 0
            total[slug] = 0
        }
        total[slug] = (total[slug] ?: 0) + 1
        if (entryStatus(entry) == ProgressStatusLite.COMPLETED) {
            completed[slug] = (completed[slug] ?: 0) + 1
        }
    }

    return order.keys.map { slug ->
        val totalTopics = total[slug] ?: 0
        val done = completed[slug] ?: 0
        SubjectMastery(
            subjectSlug = slug,
            subjectName = subjectNameFor(slug, names),
            completed = done,
            total = totalTopics,
            percent = if (totalTopics > 0) {
                Math.round((done.toDouble() / totalTopics) * 100).toInt()
            } else {
                0
            },
        )
    }.filter { it.total > 0 }
}

/** Catalogue label for a subject slug; titleised slug when unknown. */
internal fun subjectNameFor(
    slug: String,
    names: Map<String, Pair<String, String>>,
): String {
    val match = names.entries.firstOrNull { it.key.substringAfterLast('/') == slug }
    val label = match?.value?.second?.takeIf { it.isNotBlank() }
    return label ?: titleizeSubject(slug)
}

/** `physical-chemistry` → `Physical Chemistry`. */
internal fun titleizeSubject(slug: String): String =
    slug.split('-')
        .filter { it.isNotEmpty() }
        .joinToString(" ") { word -> word.replaceFirstChar { it.uppercase() } }
