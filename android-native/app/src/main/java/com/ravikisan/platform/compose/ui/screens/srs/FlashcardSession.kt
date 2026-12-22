package com.ravikisan.platform.compose.ui.screens.srs

import com.ravikisan.platform.compose.core.logic.SrsCard
import com.ravikisan.platform.compose.core.logic.SrsState
import kotlin.math.roundToInt

enum class ReviewMode { DUE, FREE, CRAM }

/** Each original card can affect its schedule once. Appended attempts are always practice. */
data class FlashcardSession(
    val mode: ReviewMode,
    val cards: List<SrsCard>,
    private val retries: List<SrsCard> = emptyList(),
    private val position: Int = 0,
) {
    val missed get() = retries.size
    val total get() = cards.size + missed
    val remaining get() = total - position
    val complete get() = remaining == 0
    val retry get() = !complete && position >= cards.size
    val current get() = cards.getOrNull(position) ?: retries.getOrNull(position - cards.size)

    fun advance(again: Boolean): FlashcardSession {
        val card = current ?: return this
        return copy(position = position + 1, retries = if (again) retries + card else retries)
    }
}

internal fun SrsState.needsPractice(): Boolean =
    reps == 0 || (lastQuality?.let { it <= 3 } ?: (ease < 2.5))

/** A progress estimate, not a measured probability of recall. Unseen cards contribute zero. */
internal fun estimateMemory(cards: List<SrsCard>, reviews: Map<String, SrsState>): Int {
    if (cards.isEmpty()) return 0
    val sum = cards.sumOf { card ->
        val state = reviews[card.id] ?: return@sumOf 0.0
        if (state.reps == 0) 15.0
        else (50.0 + 12.0 * state.reps - 8.0 * state.lapses + 10.0 * (state.ease - 2.5)).coerceIn(15.0, 100.0)
    }
    return (sum / cards.size).roundToInt()
}
