package com.ravikisan.platform.compose.ui.screens.ai

import com.ravikisan.platform.compose.ui.screens.aiquiz.QUIZ_SUBJECTS
import kotlin.concurrent.Volatile

/**
 * Lightweight in-memory cross-screen handoff for AI actions that match the website's
 * `sessionStorage` / query-seed flows:
 * - Workspace "Study suggestions" → `/chat` with an immediate starter prompt.
 * - Chat "Quiz me" action → `/ai-quiz` pre-seeded with the inferred subject + topic.
 */
object AiDraftHandoff {

    data class QuizSeed(
        val subjectSlug: String,
        val topic: String,
    )

    @Volatile
    private var pendingChatPrompt: String? = null

    @Volatile
    private var pendingChatAttachments: List<String> = emptyList()

    @Volatile
    private var pendingQuizSeed: QuizSeed? = null

    @Volatile
    private var pendingOpenSession: String? = null

    @Volatile
    private var pendingClassroomSession: Pair<String, String>? = null

    /**
     * History → classroom handoff. The classroom route declares only
     * `{subject}`, so a saved thread cannot ride a `?session=` query — the
     * history console hands it here instead, keyed by slug so the RIGHT
     * classroom consumes it (mirrors the Veer-tutor [setOpenSession] flow).
     */
    fun setClassroomSession(slug: String, session: String) {
        val cleanSlug = slug.trim().lowercase()
        val cleanSession = session.trim()
        if (cleanSlug.isNotEmpty() && cleanSession.isNotEmpty()) {
            pendingClassroomSession = cleanSlug to cleanSession
        }
    }

    /**
     * Consumed only by the classroom whose slug matches, so a Physics thread
     * can never open inside another console. A stale handoff for a different
     * slug is left untouched (the matching classroom still picks it up).
     */
    fun consumeClassroomSession(slug: String): String? {
        val current = pendingClassroomSession ?: return null
        if (current.first != slug.trim().lowercase()) return null
        pendingClassroomSession = null
        return current.second
    }

    /**
     * Owner 2026-12-08: "conversations saved in history open properly — not
     * only Veer chat but all AI to their place". The history screen hands the
     * tapped session here; the Veer tutor consumes it on arrival and loads
     * that conversation (subject classrooms receive it through a nav argument
     * instead, so each classroom only ever opens its own thread).
     */
    fun setOpenSession(session: String) {
        pendingOpenSession = session.trim().takeIf { it.isNotEmpty() }
    }

    fun consumeOpenSession(): String? {
        val current = pendingOpenSession
        pendingOpenSession = null
        return current
    }

    fun setChatPrompt(prompt: String) {
        pendingChatPrompt = prompt.trim().takeIf { it.isNotEmpty() }
    }

    fun setChatAttachments(urls: List<String>) {
        pendingChatAttachments = urls.filter { it.isNotBlank() }.take(5)
    }

    fun consumeChatAttachments(): List<String> {
        val current = pendingChatAttachments
        pendingChatAttachments = emptyList()
        return current
    }

    fun consumeChatPrompt(): String? {
        val current = pendingChatPrompt
        pendingChatPrompt = null
        return current
    }

    fun setQuizSeed(subjectSlug: String, topic: String) {
        val cleanSubject = subjectSlug.trim().lowercase()
        val resolvedSubject = if (QUIZ_SUBJECTS.any { it.first == cleanSubject }) cleanSubject else "physics"
        val cleanTopic = topic.trim().replace(Regex("\\s+"), " ").take(120)
        pendingQuizSeed = QuizSeed(subjectSlug = resolvedSubject, topic = cleanTopic)
    }

    fun consumeQuizSeed(): QuizSeed? {
        val current = pendingQuizSeed
        pendingQuizSeed = null
        return current
    }

    fun inferSubjectSlug(text: String): String {
        val lower = text.lowercase()
        return when {
            listOf("atom", "mole", "reaction", "acid", "alkane", "bond", "orbital", "kinetics", "enthalpy").any { it in lower } -> "chemistry"
            listOf("cell", "dna", "rna", "gene", "photosynthesis", "respiration", "enzyme", "mitosis", "evolution").any { it in lower } -> "biology"
            listOf("integral", "derivative", "limit", "matrix", "determinant", "calculus", "trigonometry", "vector").any { it in lower } -> "mathematics"
            listOf("व्याकरण", "निबन्ध", "गद्यांश", "नेपाली", "समास").any { it in lower } -> "nepali"
            listOf("grammar", "clause", "tense", "essay", "vocabulary", "syntax").any { it in lower } -> "english"
            else -> "physics"
        }
    }
}
