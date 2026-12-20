package com.ravikisan.platform.compose.ui.components.quiz

import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToLong

/**
 * Pure analytics for the quiz results modal — plans/quiz-pro-upgrade-plan.md
 * Aspect 5 (scoring) + Aspect 1 (score tiers).
 *
 * Deterministic and UI-free so it is unit-testable on the JVM
 * (`QuizAnalyticsCalculatorTest.kt`) and so web + Android compute identical
 * numbers. All inputs are plain values; no Android types leak in.
 */
object QuizAnalyticsCalculator {

    /** Score tiers for the hero header. */
    enum class ScoreTier(val headline: String) {
        LOW("Keep Learning!"),
        MID("Good Progress!"),
        HIGH("Mastered!"),
        ;

        companion object {
            /** <50% LOW · 50–79% MID · 80–100% HIGH. */
            fun of(percent: Double): ScoreTier = when {
                percent < 50.0 -> LOW
                percent < 80.0 -> MID
                else -> HIGH
            }
        }
    }

    /** Difficulty buckets used by the points formula. */
    enum class Difficulty(val label: String, val pointsPerCorrect: Int) {
        EASY("Easy", 5),
        INTERMEDIATE("Intermediate", 5),
        HARD("Hard", 10),
        ;

        companion object {
            /** Tolerant parse: unknown → INTERMEDIATE (the middle tier). */
            fun of(value: String?): Difficulty = when (value?.lowercase()) {
                "easy" -> EASY
                "hard" -> HARD
                else -> INTERMEDIATE
            }
        }
    }

    /** Quiz mode: study gives instant feedback, exam defers, drill follows a parent. */
    enum class Mode { STUDY, EXAM, MISTAKE_DRILL }

    /** One answered question's contribution to the run. */
    data class QuestionResult(
        val correct: Boolean,
        val difficulty: Difficulty,
        val elapsedMs: Long,
        val answered: Boolean = true,
    )

    /** The full computed summary shown in the modal. */
    data class Summary(
        val total: Int,
        val answered: Int,
        val correctCount: Int,
        val wrongCount: Int,
        val skippedCount: Int,
        val percent: Double,
        val tier: ScoreTier,
        val pointsEarned: Int,
        val maxPoints: Int,
        val totalSeconds: Long,
        val avgSecondsPerQuestion: Double,
        val mistakeIndices: List<Int>,
    )

    /**
     * Compute the results summary.
     *
     * Zero-division safe: `percent` is 0 when [results] is empty, and
     * `avgSecondsPerQuestion` is 0 when nothing was attempted. Points follow
     * the plan's deterministic formula (Easy 5 · Intermediate 5 · Hard 10 per
     * correct); max is the same formula applied to every item as if correct.
     */
    fun summarize(results: List<QuestionResult>): Summary {
        val total = results.size
        val answered = results.count { it.answered }
        val correctCount = results.count { it.correct && it.answered }
        val wrongCount = results.count { !it.correct && it.answered }
        val skippedCount = total - answered
        val percent = if (total == 0) 0.0 else (correctCount * 100.0) / total
        val pointsEarned = results.sumOf { if (it.correct && it.answered) it.difficulty.pointsPerCorrect else 0 }
        val maxPoints = results.sumOf { it.difficulty.pointsPerCorrect }
        val totalMs = results.sumOf { max(0L, it.elapsedMs) }
        val avgSeconds = if (total == 0) 0.0 else (totalMs / 1000.0) / total
        val mistakes = results.indices.filter { i -> !results[i].correct || !results[i].answered }
        return Summary(
            total = total,
            answered = answered,
            correctCount = correctCount,
            wrongCount = wrongCount,
            skippedCount = skippedCount,
            percent = percent,
            tier = ScoreTier.of(percent),
            pointsEarned = pointsEarned,
            maxPoints = maxPoints,
            totalSeconds = totalMs / 1000,
            avgSecondsPerQuestion = avgSeconds,
            mistakeIndices = mistakes,
        )
    }

    /** `MM:SS` (or `H:MM:SS` past an hour) for the time-taken metric. */
    fun formatDuration(totalSeconds: Long): String {
        val s = max(0L, totalSeconds)
        val hours = s / 3600
        val minutes = (s % 3600) / 60
        val seconds = s % 60
        return if (hours > 0) "%d:%02d:%02d".format(hours, minutes, seconds)
        else "%02d:%02d".format(minutes, seconds)
    }

    /** `M:SS` or `SS.Ss` for the per-question average (one decimal under a minute). */
    fun formatAvg(seconds: Double): String {
        val safe = if (seconds.isNaN() || seconds < 0) 0.0 else seconds
        return if (safe < 60.0) "%.1fs".format(safe) else formatDuration(safe.roundToLong())
    }

    /**
     * Progress percentage clamped to 0..100 and rounded for display.
     * All arithmetic stays in Long — mixing Int/Long here is what the
     * 2026-12-20 compile caught (`max(0, …)` type mismatch).
     */
    fun progressPercent(answered: Int, total: Int): Int =
        if (total <= 0) 0 else min(100L, max(0L, (answered * 100L) / total)).toInt()

    /** Timer urgency: coral-red when under 60s left or under 15% of the budget. */
    fun isUrgent(remainingMs: Long, totalMs: Long): Boolean {
        if (remainingMs <= 0) return true
        val fraction = if (totalMs <= 0) 1.0 else remainingMs.toDouble() / totalMs
        return remainingMs < 60_000 || fraction < 0.15
    }
}