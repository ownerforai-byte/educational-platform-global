package com.ravikisan.platform.compose.ui.screens.certificates.local

import com.ravikisan.platform.compose.core.logic.ProgressEntryLite
import com.ravikisan.platform.compose.core.logic.ProgressStatusLite
import com.ravikisan.platform.compose.core.logic.entryStatus
import com.ravikisan.platform.compose.data.repository.ProgressGroupLite
import com.ravikisan.platform.compose.data.repository.groupProgress

/**
 * Certificate board — Kotlin port of
 * `frontend/components/certificates/certificates-board.tsx` (pure part).
 * Rule as the page promises: finishing every topic in a unit certifies the
 * unit; certifying every unit in a subject unlocks the subject certificate.
 * The /achievements certificate tile counts the same derivation.
 */

enum class UnitCertState { EARNED, IN_PROGRESS, LOCKED }

data class UnitCert(
    val key: String,
    val title: String,
    val total: Int,
    val completed: Int,
    val percent: Int,
    val state: UnitCertState,
)

data class SubjectCert(
    val key: String,
    val classSlug: String,
    val className: String,
    val subjectSlug: String,
    val subjectName: String,
    val units: List<UnitCert>,
    val mastered: Boolean,
    val certifiedUnits: Int,
    val totalTopics: Int,
    val completedTopics: Int,
)

private fun finishUnit(key: String, title: String, total: Int, completed: Int): UnitCert {
    val percent = if (total > 0) Math.round((completed.toDouble() / total) * 100).toInt() else 0
    val state = when {
        total > 0 && completed == total -> UnitCertState.EARNED
        completed > 0 -> UnitCertState.IN_PROGRESS
        else -> UnitCertState.LOCKED
    }
    return UnitCert(key, title, total, completed, percent, state)
}

private fun certTitleize(slug: String): String =
    slug.replace("-", " ").replace(Regex("\\b\\w")) { it.value.uppercase() }

/** Group the journey into subject → unit certificates (catalogue order). */
fun buildSubjectCerts(
    entries: List<ProgressEntryLite>,
    names: Map<String, Pair<String, String>> = emptyMap(),
): List<SubjectCert> =
    groupProgress(entries, names).map { group ->
        val byUnit = LinkedHashMap<String, Pair<Int, Int>>()
        val unitTitles = HashMap<String, String>()
        for (entry in group.entries) {
            val unitSlug = entry.unitSlug ?: "general"
            val (total, done) = byUnit[unitSlug] ?: (0 to 0)
            val completed = if (entryStatus(entry) == ProgressStatusLite.COMPLETED) 1 else 0
            byUnit[unitSlug] = (total + 1) to (done + completed)
            unitTitles.putIfAbsent(unitSlug, entry.topic?.chapterTitle ?: certTitleize(unitSlug))
        }
        val units = byUnit.map { (slug, counts) ->
            finishUnit("${group.key}/$slug", unitTitles[slug] ?: certTitleize(slug), counts.first, counts.second)
        }
        val certifiedUnits = units.count { it.state == UnitCertState.EARNED }
        SubjectCert(
            key = group.key,
            classSlug = group.classSlug,
            className = group.className,
            subjectSlug = group.subjectSlug,
            subjectName = group.subjectName,
            units = units,
            mastered = units.isNotEmpty() && certifiedUnits == units.size,
            certifiedUnits = certifiedUnits,
            totalTopics = group.total,
            completedTopics = group.completed,
        )
    }

/** /achievements `certificateCounts`: unit + subject certificates earned. */
fun certificateCounts(entries: List<ProgressEntryLite>): Pair<Int, Int> {
    var units = 0
    var subjects = 0
    for (group in buildSubjectCerts(entries)) {
        units += group.certifiedUnits
        if (group.mastered) subjects += 1
    }
    return units to subjects
}

/** Board summary strip numbers. */
data class CertStats(
    val unitCerts: Int,
    val subjectCerts: Int,
    val earned: Int,
    val totalTopics: Int,
    val completedTopics: Int,
    val percent: Int,
    val totalUnits: Int,
)

fun certStats(subjects: List<SubjectCert>): CertStats {
    var unitCerts = 0
    var subjectCerts = 0
    var totalTopics = 0
    var completedTopics = 0
    var totalUnits = 0
    for (s in subjects) {
        unitCerts += s.certifiedUnits
        if (s.mastered) subjectCerts += 1
        totalTopics += s.totalTopics
        completedTopics += s.completedTopics
        totalUnits += s.units.size
    }
    return CertStats(
        unitCerts = unitCerts,
        subjectCerts = subjectCerts,
        earned = unitCerts + subjectCerts,
        totalTopics = totalTopics,
        completedTopics = completedTopics,
        percent = if (totalTopics > 0) Math.round((completedTopics.toDouble() / totalTopics) * 100).toInt() else 0,
        totalUnits = totalUnits,
    )
}