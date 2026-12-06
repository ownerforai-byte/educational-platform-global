package com.ravikisan.platform.compose.data.repository

import com.ravikisan.platform.compose.core.logic.ResultKind
import com.ravikisan.platform.compose.core.logic.SearchEngine
import com.ravikisan.platform.compose.core.logic.SearchEntry

/**
 * Where the search index comes from. Production: [SyllabusSearchIndexSource]
 * builds entries from the REAL syllabus tree (fake→real swap, session 3).
 * Tests: [StaticSearchIndexSource] wraps the fake index and is available
 * synchronously, exactly like the pre-swap ViewModel.
 *
 * Relocated from `ui/screens/search/SearchViewModel.kt` (parity plan §0.5
 * task 0 / RQ-12): data-source classes belong to the data layer, so Worker 4's
 * UI tree no longer hosts them. Behavior byte-identical — a move, not a rewrite.
 */
interface SearchIndexSource {
    suspend fun index(): List<SearchEntry>
}

/** Test/demo source — serves a fixed entry list immediately (no async load). */
class StaticSearchIndexSource(val entries: List<SearchEntry>) : SearchIndexSource {
    override suspend fun index(): List<SearchEntry> = entries
}

/** Convenience for tests: wrap a prebuilt engine's entries. */
fun SearchEngine.asSource(): SearchIndexSource = StaticSearchIndexSource(entries)

/**
 * REAL source (session 3): builds search entries from the REAL curriculum —
 * the syllabus tree served by `GET /api/mobile/syllabus` plus each class-scoped
 * subject's units from `GET /api/mobile/units?subject=<slug>&class=<classSlug>` —
 * offline-tolerant through the Room cache. Unit ids use the same
 * `<classSlug>:<subjectSlug>:<unitSlug>` route string the study screens navigate with.
 */
class SyllabusSearchIndexSource(
    private val repository: SyllabusRepository,
) : SearchIndexSource {
    override suspend fun index(): List<SearchEntry> {
        val classes = when (val result = repository.load()) {
            is SyllabusRepository.Result.Fresh ->
                (result.payload as? SyllabusRepository.Payload.SyllabusTree)?.classes
            is SyllabusRepository.Result.Cached ->
                (result.payload as? SyllabusRepository.Payload.SyllabusTree)?.classes
            is SyllabusRepository.Result.Unavailable -> null
        } ?: return emptyList()
        return buildList {
            for (klass in classes) {
                for (subject in klass.subjects) {
                    val units = when (val unitsResult = repository.loadUnits(subject.slug, klass.slug)) {
                        is SyllabusRepository.Result.Fresh ->
                            (unitsResult.payload as? SyllabusRepository.Payload.Units)?.units
                        is SyllabusRepository.Result.Cached ->
                            (unitsResult.payload as? SyllabusRepository.Payload.Units)?.units
                        is SyllabusRepository.Result.Unavailable -> null
                    } ?: continue
                    for (unit in units) {
                        val unitId = "${klass.slug}:${subject.slug}:${unit.slug}"
                        add(
                            SearchEntry(
                                kind = ResultKind.UNIT,
                                unitId = unitId,
                                className = klass.name,
                                subjectName = subject.name,
                                unitTitle = unit.title,
                                matchText = unit.title,
                                snippet = "${klass.name} · ${subject.name} · ${unit.topicCount} topics",
                            ),
                        )
                        add(
                            SearchEntry(
                                kind = ResultKind.CHAPTER,
                                unitId = unitId,
                                className = klass.name,
                                subjectName = subject.name,
                                unitTitle = unit.title,
                                matchText = unit.title,
                                snippet = "Chapter · ${subject.name} · ${klass.name}",
                            ),
                        )
                        addNoteSections(
                            unitId = unitId,
                            klassName = klass.name,
                            subjectName = subject.name,
                            unitTitle = unit.title,
                            repository = repository,
                        )
                    }
                }
            }
        }
    }

    /**
     * Index one unit's note content by its `<h1>` section headings: a section
     * whose heading says Concept / Example / Practical is indexed under that
     * kind, every other heading is a Topic. The note body is fetched through
     * [SyllabusRepository.loadNoteContent] so it shares the Room cache and
     * stays offline-tolerant; a failed fetch just skips that note.
     */
    private suspend fun MutableList<SearchEntry>.addNoteSections(
        unitId: String,
        klassName: String,
        subjectName: String,
        unitTitle: String,
        repository: SyllabusRepository,
    ) {
        val notes = when (val catalog = repository.loadNotes(subject = null, chapter = unitTitle)) {
            is SyllabusRepository.Result.Fresh ->
                (catalog.payload as? SyllabusRepository.Payload.NoteCatalog)?.items
            is SyllabusRepository.Result.Cached ->
                (catalog.payload as? SyllabusRepository.Payload.NoteCatalog)?.items
            is SyllabusRepository.Result.Unavailable -> null
        } ?: return

        for (note in notes) {
            val content = when (val result = repository.loadNoteContent(note.id)) {
                is SyllabusRepository.Result.Fresh -> result.payload as? SyllabusRepository.Payload.NoteContent
                is SyllabusRepository.Result.Cached -> result.payload as? SyllabusRepository.Payload.NoteContent
                is SyllabusRepository.Result.Unavailable -> null
            } ?: continue
            val headings = H1_PATTERN.findAll(content.note.notes.joinToString("\n"))
                .map { it.groupValues[1].replace(TAG_PATTERN, "").trim() }
                .filter { it.isNotEmpty() }
                .distinct()
            for (heading in headings) {
                val lower = heading.lowercase()
                val kind = when {
                    lower.contains("example") || lower.contains("solved") -> ResultKind.EXAMPLE
                    lower.contains("practical") || lower.contains("activity") || lower.contains("experiment") -> ResultKind.PRACTICAL
                    lower.contains("concept") -> ResultKind.CONCEPT
                    else -> ResultKind.TOPIC
                }
                add(
                    SearchEntry(
                        kind = kind,
                        unitId = unitId,
                        className = klassName,
                        subjectName = subjectName,
                        unitTitle = unitTitle,
                        matchText = heading,
                        snippet = "$unitTitle · ${note.title}",
                    ),
                )
            }
        }
    }

    private companion object {
        val H1_PATTERN = Regex("<h1[^>]*>(.*?)</h1>", RegexOption.IGNORE_CASE)
        val TAG_PATTERN = Regex("<[^>]+>")
    }
}
