package com.ravikisan.platform.compose.core.contract

import kotlinx.serialization.Serializable

/**
 * Wire DTOs for `GET /api/mobile/notes/concept?class=&subject=&unit=&topic=`
 * — pinned to `backend/src/api/contracts/public-schemas.ts::
 * mobileTopicConceptResponseSchema`:
 * `{ ok: true, data: { path, title, topicSlug, unitSlug, summary, notes,
 * keyPoints, importantConcepts, importantNotes, importantStatements,
 * specialNotes, universalFacts, confusion, examShortTricks,
 * practiceQuestions, exercises, bounds, examNotes, related, quick3, mcs } }`.
 *
 * The backend resolves the classified concept file by the manifest entry's
 * embedded `topicSlug` (the website's `useTopicConcept` mechanism), never by
 * guessing a filename, and attaches the topic's fact-bank entrance traps as
 * `quick3` (the source of the website's Quick 3 self-check). Every list is
 * always present — empty when the concept file carries no lines for it — so
 * the topic screen renders honest empty companion tabs instead of inventing
 * content. All fields default so older cached payloads still parse.
 */
@Serializable
data class MobileTopicConceptResponse(
    val ok: Boolean? = null,
    val data: MobileTopicConceptData? = null,
)

@Serializable
data class MobileTopicConceptData(
    /** Manifest path of the resolved file, e.g. `notes/concepts/class-11/physics/gravitation/01-….json`. */
    val path: String = "",
    /** Authored concept title (`data.title`). */
    val title: String = "",
    /** The entry's own `data.topicSlug` — the slug that resolved this file. */
    val topicSlug: String = "",
    val unitSlug: String = "",
    /** One-paragraph summary (`data.summary`), "" when absent. */
    val summary: String = "",
    /** Authored body lines (`data.notes`). */
    val notes: List<String> = emptyList(),
    val keyPoints: List<String> = emptyList(),
    val importantConcepts: List<String> = emptyList(),
    val importantNotes: List<String> = emptyList(),
    val importantStatements: List<String> = emptyList(),
    val specialNotes: List<String> = emptyList(),
    val universalFacts: List<String> = emptyList(),
    val confusion: List<String> = emptyList(),
    val examShortTricks: List<String> = emptyList(),
    val practiceQuestions: List<String> = emptyList(),
    /** Worked exercises: question → working steps → answer. */
    val exercises: List<MobileConceptExerciseDto> = emptyList(),
    /**
     * Authored step-by-step numerical problems (`data.numericals[]`) — the
     * website Numericals tab's "Additional numerical" cards. Verbatim
     * markdown/LaTeX strings; empty when the concept file carries none.
     */
    val numericals: List<String> = emptyList(),
    /** Authored formula lines (`data.formulas[]`) — the website's formula rows. */
    val formulas: List<String> = emptyList(),
    /** "Bounds & Limits": where a formula stops being valid. */
    val bounds: List<String> = emptyList(),
    /** Exam Tips lines. */
    val examNotes: List<String> = emptyList(),
    /** Related-topic labels (empty corpus-wide today; honest when absent). */
    val related: List<String> = emptyList(),
    /** First three fact-bank entrance traps — the Quick 3 source. */
    val quick3: List<MobileConceptQuick3Dto> = emptyList(),
    /** Authored topic MCQs (`data.mcs[]`) — the website MCQ tab's source. */
    val mcs: List<MobileConceptMcsDto> = emptyList(),
)

/**
 * One authored topic MCQ (`data.mcs[]`). `answer` is verbatim authored data
 * (a letter A–H in the corpus schema, or the correct option's text in
 * legacy files); the client resolves it to an option index exactly like
 * the website's `answerIndex` (`topic-vertical-notes.tsx`). `explanation`
 * is "" when the authored item carries none — never invented client-side.
 */
@Serializable
data class MobileConceptMcsDto(
    val question: String = "",
    val options: List<String> = emptyList(),
    val answer: String = "",
    val explanation: String = "",
)

/** One authored worked exercise (`data.exercises[]`). */
@Serializable
data class MobileConceptExerciseDto(
    val question: String = "",
    val steps: List<String> = emptyList(),
    val answer: String = "",
)

/**
 * One fact-bank entrance trap. The website renders `[trap, truth]` as the
 * two options of a concept check and reveals `truth (examRef)` as the
 * explanation; the native Quick 3 card shows the trap as the prompt and
 * reveals the same truth/examRef as the answer.
 */
@Serializable
data class MobileConceptQuick3Dto(
    val trap: String = "",
    val truth: String = "",
    val examRef: String = "",
)

// ── Chapter resources ───────────────────────────────────────────────────────
//
// Wire DTOs for `GET /api/mobile/notes/resources?class=&subject=&unit=`
// — pinned to `backend/src/api/contracts/public-schemas.ts::
// mobileTopicResourcesResponseSchema`: the documents filed under ONE
// chapter (unit) — the mobile port of the website's `getChapterDocs`
// plus its chapter-scoped stream entries. `items` is always present;
// empty when nothing is filed under the chapter (honest empty state).

@Serializable
data class MobileTopicResourcesResponse(
    val ok: Boolean? = null,
    val data: MobileTopicResourcesData? = null,
)

@Serializable
data class MobileTopicResourcesData(
    val classSlug: String = "",
    val subjectSlug: String = "",
    val unitSlug: String = "",
    val items: List<MobileTopicResourceDto> = emptyList(),
)

@Serializable
data class MobileTopicResourceDto(
    val id: String = "",
    val title: String = "",
    /** Ready-to-open URL: site-relative document path or an https Drive preview. */
    val url: String = "",
    /** Document kind from the web catalog (`pdf`, `html`, `docx`, …). */
    val kind: String = "",
    val description: String = "",
    /** Origin stream (`platform`, `webnotee`, `nepalenotes`, …). */
    val source: String = "",
    /** `chapter` = filed under this unit; `subject` = subject-wide reference. */
    val scope: String = "chapter",
)
