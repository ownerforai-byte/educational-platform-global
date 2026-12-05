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
    private var pendingQuizSeed: QuizSeed? = null

    fun setChatPrompt(prompt: String) {
        pendingChatPrompt = prompt.trim().takeIf { it.isNotEmpty() }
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
