package com.ravikisan.platform.compose.core.contract

import com.ravikisan.platform.compose.ui.screens.rails.RailCard
import com.ravikisan.platform.compose.ui.screens.rails.RailRow
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.JsonElement

/**
 * Wire DTO for the WEBSITE content API `GET /api/ravikishan-notes?path=<key>`
 * (`backend/src/api/content/ravikishan-notes.controller.ts` — the same route
 * `frontend/lib/api/content.ts` uses for classified content files). The
 * response body is the RAW content file (NOT the mobile `{ ok, data }`
 * wrapper), so unknown paths are signalled by the HTTP status (404), never
 * the body.
 *
 * WAVE 1 (class-12 science theory surface): the PYQ bank files
 * (`practice/questions/class-12/<subject>/<unit>/NN-neb-YYYY.json`) carry
 * `questions[].solution` — the worked solutions the website's theory page
 * (`frontend/features/syllabus/components/theory-section-view.tsx` →
 * `getSubjectPyqBank`) renders as step-by-step PYQ year cards. The mobile
 * `/api/mobile/pyqs/file` endpoint serves question LINES only
 * (`MobilePyqFileDto.questions: List<String>`) and drops solutions, so this
 * existing endpoint is the only landed contract that carries the solution
 * payload. Pair it with the `/api/mobile/pyqs` catalog (path/year/unit rows,
 * filtered by class+subject) to reproduce the website's year aggregation
 * with zero new backend work.
 *
 * ADDITIVE + shape-tolerant: classified files vary (theory banks carry
 * `notes`, PYQ banks carry `questions`, textbooks carry extra keys), so every
 * field is optional/defaulted and the shared `Json { ignoreUnknownKeys = true }`
 * converter tolerates the rest.
 */
@Serializable
data class RavikishanContentFile(
    val title: String? = null,
    val year: Int? = null,
    val examSource: String? = null,
    val unitSlug: String? = null,
    /** Theory-block banks (`notes/theory/…`): authored section blocks. */
    val notes: List<String> = emptyList(),
    /** Theory-block banks: optional long-form detail alongside the blocks. */
    val detail: String? = null,
    /** PYQ bank files (`practice/questions/…`): question + marks + solution. */
    val questions: List<RavikishanQuestionDto> = emptyList(),
    // ── Home-rail card files (`visuals/rails/…`, schema "home-rail/v1") ──
    // Additive with defaults so every other classified file still parses.
    val schema: String? = null,
    val draft: Boolean = false,
    val classSlug: String? = null,
    val subjectSlug: String? = null,
    val unitTitle: String? = null,
    val card: RailCard? = null,
    val rows: List<RailRow> = emptyList(),
    // ── Concept notes (`notes/concepts/…`) — the topic companion tabs ────────
    // ADDITIVE (Wave 4, D3): the native topic screen's Bounds & Limits, Exam
    // Tips, Related Topics and Quick 3 Self-check tabs read the authored concept
    // fields the website's `ConceptKnowledgeGrid` renders
    // (`frontend/lib/content/schema/concept.ts` declares `bounds`, `examNotes`,
    // `related`; `self-check` is the optional quick-recall list). Every field is
    // defaulted, so theory/PYQ/rail consumers keep parsing exactly as before.
    /** "Bounds & Limits" lines — where each formula stops being valid. */
    val bounds: List<String> = emptyList(),
    /** Exam Tips lines ("how the exam asks — and how to answer"). */
    val examNotes: List<String> = emptyList(),
    /** Related-topic labels, rendered as chips by the topic screen. */
    val related: List<String> = emptyList(),
    /**
     * Quick-recall checks. Authored as plain strings ("question :: answer") or as
     * objects (`{ question, answer, explanation }`) depending on the pipeline, so
     * the elements stay untyped here and the reader decides. `self-check`
     * (kebab-case, the schema spelling) and `selfCheck` (camel-case) are both
     * accepted; [selfCheck] wins when a file carries only the camel-case key.
     */
    @SerialName("self-check") val selfCheckKebab: List<JsonElement> = emptyList(),
    /** Camel-case spelling of [selfCheckKebab]. */
    val selfCheck: List<JsonElement> = emptyList(),
)

@Serializable
data class RavikishanQuestionDto(
    val question: String = "",
    /** Authored as string OR number across banks — kept raw for the reader. */
    val marks: JsonElement? = null,
    /** Worked step-by-step solution (Markdown/LaTeX) — the parity payload. */
    val solution: String? = null,
)
