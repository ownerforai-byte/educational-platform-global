package com.ravikisan.platform.compose.ui.screens.study

import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json

/**
 * Classes 6–10 syllabus (NEB lower secondary / secondary grades), loaded from
 * the bundled `syllabus/lower-grades.json` resource.
 *
 * WHY BUNDLED: the website renders these grades from its STATIC syllabus
 * module (`frontend/lib/core/syllabus.ts`), not from the database, and
 * `GET /api/mobile/syllabus` only returns the classes seeded in the DB
 * (11–12). The JSON is generated from the real website TS by
 * `android-native/golden/generate-syllabus-asset.ts` so both platforms read
 * the SAME curriculum data; regenerate it when the web syllabus changes.
 *
 * This mirrors the website's ClassSyllabus → SubjectSyllabus → SyllabusUnit
 * shape ([SyllabusModels.kt]) with the lower-grade subject slugs kept exactly
 * as the website declares them (`nepali-6`, `science-9`, `social-studies-10`…).
 */
@Serializable
data class LowerGradeUnit(
    val id: String,
    val title: String,
    val topics: List<String> = emptyList(),
    val hours: Int? = null,
    val introducedIn: Int? = null,
)

@Serializable
data class LowerGradeSubject(
    val slug: String,
    val name: String,
    val description: String = "",
    val units: List<LowerGradeUnit> = emptyList(),
)

@Serializable
data class LowerGradeClass(
    val slug: String,
    val name: String,
    val description: String? = null,
    val subjects: List<LowerGradeSubject> = emptyList(),
)

@Serializable
data class LowerGradeSyllabusFile(
    val source: String = "",
    val classes: List<LowerGradeClass> = emptyList(),
)

/**
 * Pure loader for the bundled lower-grade syllabus. Thread-safe lazy read;
 * a missing/corrupt resource yields an empty catalog so the hub degrades to
 * its honest empty state instead of crashing.
 */
object LowerGradeSyllabus {
    /** Track slugs covered by the bundled asset, in website order. */
    val trackSlugs: List<String> = listOf(
        "class-6-notes", "class-7-notes", "class-8-notes", "class-9-notes", "class-10-notes",
    )

    private val json = Json { ignoreUnknownKeys = true }

    val file: LowerGradeSyllabusFile by lazy {
        runCatching {
            val stream = LowerGradeSyllabus::class.java.classLoader
                ?.getResourceAsStream("syllabus/lower-grades.json")
                ?: return@runCatching LowerGradeSyllabusFile()
            stream.use { json.decodeFromString(LowerGradeSyllabusFile.serializer(), it.readBytes().decodeToString()) }
        }.getOrDefault(LowerGradeSyllabusFile())
    }

    fun isLowerGradeTrack(trackSlug: String?): Boolean = trackSlug in trackSlugs

    /** `class-6-notes` → 6. */
    fun gradeOf(trackSlug: String?): Int? =
        trackSlug?.removePrefix("class-")?.takeWhile { it.isDigit() }?.toIntOrNull()

    /**
     * The syllabus subject slug for a raw URL segment. The website navigation
     * links the short form (`/class-6-notes/nepali`) while the syllabus
     * declares the grade-suffixed slug (`nepali-6`); both resolve here so
     * every website link opens its real subject.
     */
    fun canonicalSubject(trackSlug: String?, raw: String?): String? {
        if (trackSlug == null || raw.isNullOrBlank()) return null
        val slugs = subjectSlugs(trackSlug)
        if (raw in slugs) return raw
        val grade = gradeOf(trackSlug) ?: return null
        return "$raw-$grade".takeIf { it in slugs }
    }

    fun classFor(trackSlug: String?): LowerGradeClass? =
        trackSlug?.let { slug -> file.classes.firstOrNull { it.slug == slug } }

    fun subjectFor(trackSlug: String?, subjectSlug: String?): LowerGradeSubject? {
        val canonical = canonicalSubject(trackSlug, subjectSlug) ?: return null
        return classFor(trackSlug)?.subjects?.firstOrNull { it.slug == canonical }
    }

    fun unitFor(trackSlug: String?, subjectSlug: String?, unitSlug: String?): LowerGradeUnit? {
        if (unitSlug == null) return null
        return subjectFor(trackSlug, subjectSlug)?.units?.firstOrNull { it.id == unitSlug }
    }

    /** Subject slugs of one lower-grade track (website order). */
    fun subjectSlugs(trackSlug: String?): List<String> =
        classFor(trackSlug)?.subjects?.map { it.slug } ?: emptyList()

    /** Every subject slug across classes 6–10 (for the route map). */
    val allSubjectSlugs: Set<String> by lazy {
        file.classes.flatMap { c -> c.subjects.map { it.slug } }.toSet()
    }
}
