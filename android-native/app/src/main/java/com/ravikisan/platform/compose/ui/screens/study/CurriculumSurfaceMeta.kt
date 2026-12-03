package com.ravikisan.platform.compose.ui.screens.study

/**
 * Per-subject ACCENT colors are theme tokens now — see
 * `ui/theme/AccentColors.kt` (`subjectVisual`); this object keeps only the
 * authored COPY tokens (glyphs/taglines/filters) below.
 *
 * Authored surface metadata ported from the website so the curriculum screens
 * carry the SAME copy and identity tokens (no ad-hoc invention):
 *  - subject glyphs: `frontend/lib/ui/subject-visuals.ts` (`getSubjectVisual`).
 *  - subject taglines: `frontend/components/layout/class-subjects-grid.tsx`
 *    (`SUBJECT_META`).
 *  - grade 8-10 subject sets + class filters: `frontend/app/(app)/subjects/page.tsx`
 *    (`LOWER_GRADE_SUBJECTS`, `CLASS_FILTERS`, `NOTES_SLUG`).
 *
 * These are static display tokens, not curriculum data — the live class/subject
 * tree still comes from `GET /api/mobile/syllabus`.
 */
object CurriculumSurfaceMeta {

    /** `getSubjectVisual(key).glyph` — accepts slugs, composite keys or names. */
    fun subjectGlyph(key: String?): String {
        if (key.isNullOrBlank()) return "\uD83D\uDCD8" // 📘 fallback
        val tail = if (key.contains("/")) key.substringAfterLast("/") else key
        return when (tail.trim().lowercase()) {
            "mathematics" -> "\u2600\uFE0F" // ☀️
            "physics" -> "\uD83C\uDF0C" // 🌌
            "chemistry" -> "\uD83E\uDDEA" // 🧪
            "biology" -> "\uD83C\uDF3F" // 🌿
            "english" -> "\uD83D\uDCD6" // 📖
            "nepali" -> "\uD83C\uDDF3\uD83C\uDDF5" // 🇳🇵
            "science" -> "\uD83D\uDD2C" // 🔬
            "social studies" -> "\uD83C\uDF0D" // 🌍
            "health" -> "\uD83C\uDF4E" // 🍎
            "health & pe" -> "\uD83C\uDFC3" // 🏃
            "optional maths" -> "\uD83D\uDCD0" // 📐
            else -> "\uD83D\uDCD8" // 📘
        }
    }

    /** `SUBJECT_META[name].tagline` (class-subjects-grid) — null when unlisted. */
    fun subjectTagline(subjectName: String): String? = when (subjectName) {
        "Physics" -> "Mechanics, Heat, Waves, Electromagnetism & Modern Physics"
        "Chemistry" -> "Physical, Inorganic, Organic Chemistry & 118 Elements"
        "Biology" -> "Botany, Zoology, Cell Biology, Genetics & Human Physiology"
        "Mathematics" -> "Algebra, Trigonometry, Calculus, Vectors & Coordinate Geometry"
        "English" -> "Literary Texts, Critical Writing, Grammar & Rhetoric"
        "Nepali" -> "\u0905\u0928\u093F\u0935\u093E\u0930\u094D\u092F \u0928\u0947\u092A\u093E\u0932\u0940 \u2014 \u0935\u094D\u092F\u093E\u0915\u0930\u0923, \u0938\u093E\u0939\u093F\u0924\u094D\u092F, \u092C\u094B\u0927 \u0930 \u0905\u092D\u093F\u0935\u094D\u092F\u0915\u094D\u0924\u093F"
        else -> null
    }

    /** `/subjects` class filter pills, in website order. */
    val classFilters: List<String> = listOf("Class 6", "Class 7", "Class 8", "Class 9", "Class 10", "Class 11", "Class 12")

    /** Only grades 11-12 have published syllabus notes today (`NOTES_SLUG`). */
    fun notesSlugForFilter(filter: String): String? = when (filter) {
        "Class 11" -> "class-11-notes"
        "Class 12" -> "class-12-notes"
        else -> null
    }

    /** Grade 6-10 subjects (`LOWER_GRADE_SUBJECTS`) — honest "being written" cards. */
    val lowerGradeSubjects: Map<String, List<String>> = mapOf(
        "Class 6" to listOf("Science", "Mathematics", "English", "Nepali", "Social Studies", "Health & PE"),
        "Class 7" to listOf("Science", "Mathematics", "English", "Nepali", "Social Studies", "Health & PE"),
        "Class 8" to listOf("Science", "Mathematics", "English", "Nepali", "Social Studies", "Health"),
        "Class 9" to listOf("Science", "Mathematics", "English", "Nepali", "Social Studies", "Health & PE"),
        "Class 10" to listOf("Science", "Mathematics", "English", "Nepali", "Social Studies", "Optional Maths"),
    )
}