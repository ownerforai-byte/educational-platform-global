package com.ravikisan.platform.compose.ui.screens.srs

import com.ravikisan.platform.compose.core.logic.SrsState

data class ChapterSelection(val grade: Int, val title: String, val subject: String, val slug: String) {
    val key get() = "$grade/$slug/${title.trim().lowercase()}"
}

data class ChapterPlan(
    val level: String, val difficulty: String, val reviewed: Int, val weak: Int, val instructions: String,
)

fun chapterPlan(chapter: ChapterSelection, decks: List<FlashcardDeck>, reviews: Map<String, SrsState>): ChapterPlan {
    val history = decks.filter { it.chapterKey == chapter.key }.flatMap(::flashcardDeckCardsAsSrs)
        .mapNotNull { card -> reviews[card.id]?.let { card.front to it } }
    val weak = history.filter { it.second.needsPractice() }
    val strong = history.count { !it.second.needsPractice() && it.second.reps >= 2 }
    val (level, difficulty) = when {
        history.size < 3 || weak.size * 2 >= history.size -> "Foundations" to "easy"
        strong * 4 >= history.size * 3 -> "Mastery" to "hard"
        else -> "Application" to "intermediate"
    }
    val focus = weak.take(4).joinToString(" | ") { it.first.take(110) }
    val instructions = buildString {
        append("Class ${chapter.grade}, ${chapter.subject}: ${chapter.title}. Start at $level. ")
        append("Order by increasing challenge, from prerequisites to application and synthesis. ")
        if (focus.isNotBlank()) append("Revisit these difficult questions using new examples: $focus. ")
        append("Give a concise self-contained answer for each card.")
    }
    return ChapterPlan(level, difficulty, history.size, weak.size, instructions)
}
