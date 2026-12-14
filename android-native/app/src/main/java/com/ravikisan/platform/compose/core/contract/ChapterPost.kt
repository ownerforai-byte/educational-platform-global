package com.ravikisan.platform.compose.core.contract

import kotlinx.serialization.Serializable

/**
 * Wire DTOs for `GET /api/ai/chapter-post?scope=<class>/<subject>/<chapter>`
 * (owner-only, `backend/src/api/ai/chapter-post.controller.ts`) — the saved
 * daily AI-written 75-mark NEB model paper + solved answer key behind the
 * topic page's Post tab. Response: `{ paper }`, where `paper` is null when
 * the chapter's paper has not been generated yet ("queued" on the web).
 * Mirrors the website's `ChapterExamPaper` types in
 * `frontend/components/content/content-tabs.tsx`. Every field defaults so
 * partially-filled papers still parse; diagrams carry an SVG payload the
 * native reader does not render, so only their captions surface.
 */
@Serializable
data class ChapterPostResponse(
    val paper: ChapterPostPaper? = null,
)

@Serializable
data class ChapterPostPaper(
    val setId: String = "",
    val classSlug: String = "",
    val subjectSlug: String = "",
    val unitId: String = "",
    val subjectName: String = "",
    val chapterTitle: String = "",
    val generatedAt: String = "",
    val totalMarks: Double? = null,
    val questions: List<ChapterPostQuestion> = emptyList(),
    val template: ChapterPostTemplate? = null,
)

@Serializable
data class ChapterPostQuestion(
    val id: String = "",
    val format: String = "",
    val prompt: String = "",
    val marks: Double? = null,
    val options: List<String> = emptyList(),
    val correctAnswer: String = "",
    val explanation: String = "",
    val modelAnswer: String = "",
    val diagrams: List<ChapterPostDiagram> = emptyList(),
)

@Serializable
data class ChapterPostTemplate(
    val day: String? = null,
    val filledAt: String? = null,
    val sections: List<ChapterPostTemplateSection> = emptyList(),
    val corrections: List<String> = emptyList(),
)

@Serializable
data class ChapterPostTemplateSection(
    val id: String = "",
    val title: String = "",
    val items: List<ChapterPostTemplateItem> = emptyList(),
)

@Serializable
data class ChapterPostTemplateItem(
    val id: String = "",
    val question: String = "",
    val answer: String = "",
    val options: List<String> = emptyList(),
    val correctAnswer: String = "",
    val explanation: String = "",
    val hint: String = "",
    val diagrams: List<ChapterPostDiagram> = emptyList(),
)

@Serializable
data class ChapterPostDiagram(
    val svg: String = "",
    val caption: String = "",
)
