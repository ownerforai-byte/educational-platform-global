package com.ravikisan.platform.compose.ui.screens.study

import com.ravikisan.platform.compose.core.contract.RavikishanContentFile
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonPrimitive

/**
 * Theory & PYQs domain models + the year-aggregation port of the website's
 * `getSubjectPyqBank` (`frontend/features/pyqs/pyq-bank.ts`). The THEORY surface
 * (`frontend/features/syllabus/components/theory-section-view.tsx`) renders
 * `bank.theory` (authored blocks, else the r-export chapter fallback) followed by
 * `bank.pyqs` (year buckets, newest first, each question revealing its worked
 * solution). These pure functions reproduce that aggregation rule-for-rule so
 * the native surface shows the SAME year cards in the SAME order.
 *
 * Kept UI-shape-agnostic and JVM-testable; the ViewModel fetches the banks
 * through `RnApi.ravikishanContent` and feeds them here.
 */

/** A theory block rendered as a card (title + note lines + optional detail). */
data class CurriculumTheoryBlock(
    val title: String,
    val notes: List<String>,
    val detail: String? = null,
)

/** One PYQ question with its raw marks (stringified) and worked solution. */
data class CurriculumPyqQuestion(
    val question: String,
    val marks: String? = null,
    val solution: String? = null,
)

/** One PYQ card = one exam year for one subject (aggregated across units). */
data class CurriculumPyqYear(
    val year: Int,
    val title: String,
    val examSource: String,
    val units: List<String>,
    val questions: List<CurriculumPyqQuestion>,
)

/** `marks` is authored as string OR number across banks — stringify at the boundary. */
fun curriculumMarksString(marks: JsonElement?): String? {
    val primitive = marks as? JsonPrimitive ?: return null
    return primitive.content.takeIf { it.isNotBlank() }
}

/**
 * Longest shared leading substring of several titles, trimmed of the trailing
 * separator so it can be re-joined with a year. Port of `commonPrefix` — a
 * prefix shorter than 4 chars is noise and yields "" (caller falls back to the
 * year alone).
 */
fun curriculumCommonPrefix(titles: List<String>): String {
    val minMeaningful = 4
    if (titles.isEmpty()) return ""
    var prefix = titles[0]
    for (t in titles.drop(1)) {
        var i = 0
        while (i < prefix.length && i < t.length && prefix[i] == t[i]) i++
        prefix = prefix.substring(0, i)
        if (prefix.isEmpty()) break
    }
    val trimmed = prefix.replace(Regex("[\\s\u2014\u2013\\-:|/]+$"), "")
    return if (trimmed.length >= minMeaningful) trimmed else ""
}

/** Declared year, else the `neb-YYYY`/`YYYY` token in the path; null when none. */
fun curriculumYearOfBank(path: String, file: RavikishanContentFile): Int? {
    file.year?.let { return it }
    val normalized = path.replace('\\', '/')
    val match = Regex("neb-(\\d{4})").find(normalized) ?: Regex("(\\d{4})").find(normalized)
    return match?.groupValues?.get(1)?.toIntOrNull()
}

/** Map one fetched theory bank to a block; null when it carries no content. */
fun curriculumTheoryBlockOf(file: RavikishanContentFile): CurriculumTheoryBlock? {
    if (file.notes.isEmpty() && file.detail.isNullOrBlank()) return null
    return CurriculumTheoryBlock(
        title = file.title ?: "Theory",
        notes = file.notes,
        detail = file.detail,
    )
}

private class YearBucket {
    val questions = mutableListOf<CurriculumPyqQuestion>()
    val units = mutableListOf<String>()
    var examSource: String? = null
    val titles = mutableListOf<String>()
}

/**
 * Aggregate fetched PYQ banks into year cards, newest first, sliced to the last
 * [maxYears] years — the website's `absorb` + `byYear` + `pyqs.slice` pipeline.
 * [banks] must arrive in website iteration order (path-sorted, see
 * [CurriculumContentCatalog]) so questions concatenate in the same sequence.
 */
fun buildCurriculumPyqYears(
    banks: List<Pair<String, RavikishanContentFile>>,
    maxYears: Int = 10,
): List<CurriculumPyqYear> {
    val byYear = LinkedHashMap<Int, YearBucket>()
    for ((path, file) in banks) {
        val questions = file.questions
        if (questions.isEmpty()) continue
        val year = curriculumYearOfBank(path, file) ?: continue
        val unit = file.unitSlug ?: "general"
        val bucket = byYear.getOrPut(year) { YearBucket() }
        for (q in questions) {
            bucket.questions += CurriculumPyqQuestion(
                question = q.question,
                marks = curriculumMarksString(q.marks),
                solution = q.solution,
            )
        }
        if (unit !in bucket.units) bucket.units += unit
        if (bucket.examSource == null) bucket.examSource = file.examSource
        val title = file.title
        if (title != null && title !in bucket.titles) bucket.titles += title
    }
    return byYear.entries
        .sortedByDescending { it.key }
        .map { (year, bucket) ->
            val title = when {
                bucket.titles.size <= 1 -> bucket.titles.firstOrNull() ?: "NEB $year"
                else -> {
                    val prefix = curriculumCommonPrefix(bucket.titles)
                    if (prefix.isNotEmpty()) "$prefix \u2014 $year" else "NEB $year"
                }
            }
            CurriculumPyqYear(
                year = year,
                title = title,
                examSource = bucket.examSource ?: "NEB",
                units = bucket.units.toList(),
                questions = bucket.questions.toList(),
            )
        }
        .take(maxOf(1, maxYears))
}