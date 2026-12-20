package com.ravikisan.platform.compose.ui.components.quiz

import com.ravikisan.platform.compose.ui.components.quiz.QuizAnalyticsCalculator.Difficulty
import com.ravikisan.platform.compose.ui.components.quiz.QuizAnalyticsCalculator.Mode
import com.ravikisan.platform.compose.ui.components.quiz.QuizAnalyticsCalculator.QuestionResult
import com.ravikisan.platform.compose.ui.components.quiz.QuizAnalyticsCalculator.ScoreTier
import com.ravikisan.platform.compose.ui.components.quiz.QuizAnalyticsCalculator.formatAvg
import com.ravikisan.platform.compose.ui.components.quiz.QuizAnalyticsCalculator.formatDuration
import com.ravikisan.platform.compose.ui.components.quiz.QuizAnalyticsCalculator.isUrgent
import com.ravikisan.platform.compose.ui.components.quiz.QuizAnalyticsCalculator.progressPercent
import com.ravikisan.platform.compose.ui.components.quiz.QuizAnalyticsCalculator.summarize
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * JVM unit tests for [QuizAnalyticsCalculator] — the pure math behind the
 * results modal (plan Aspect 5 + acceptance criteria). No Android, no Compose.
 */
class QuizAnalyticsCalculatorTest {

    // ── Score tiers ─────────────────────────────────────────────────────────
    @Test
    fun `tier boundaries are 50 and 80 percent`() {
        assertEquals(ScoreTier.LOW, ScoreTier.of(0.0))
        assertEquals(ScoreTier.LOW, ScoreTier.of(49.9))
        assertEquals(ScoreTier.MID, ScoreTier.of(50.0))
        assertEquals(ScoreTier.MID, ScoreTier.of(79.9))
        assertEquals(ScoreTier.HIGH, ScoreTier.of(80.0))
        assertEquals(ScoreTier.HIGH, ScoreTier.of(100.0))
    }

    @Test
    fun `tier headlines match the plan`() {
        assertEquals("Keep Learning!", ScoreTier.LOW.headline)
        assertEquals("Good Progress!", ScoreTier.MID.headline)
        assertEquals("Mastered!", ScoreTier.HIGH.headline)
    }

    // ── Points formula ──────────────────────────────────────────────────────
    @Test
    fun `ten easy questions are fifty points max`() {
        val results = List(10) { QuestionResult(correct = true, difficulty = Difficulty.EASY, elapsedMs = 30_000) }
        val summary = summarize(results)
        assertEquals(50, summary.maxPoints)
        assertEquals(50, summary.pointsEarned)
        assertEquals(100.0, summary.percent, 0.001)
    }

    @Test
    fun `hard questions are worth ten points each`() {
        val results = List(5) { QuestionResult(correct = it < 2, difficulty = Difficulty.HARD, elapsedMs = 10_000) }
        val summary = summarize(results)
        assertEquals(50, summary.maxPoints)
        assertEquals(20, summary.pointsEarned)
    }

    @Test
    fun `wrong and skipped answers earn nothing`() {
        val results = listOf(
            QuestionResult(correct = true, difficulty = Difficulty.EASY, elapsedMs = 5_000),
            QuestionResult(correct = false, difficulty = Difficulty.EASY, elapsedMs = 5_000),
            QuestionResult(correct = false, difficulty = Difficulty.EASY, elapsedMs = 0, answered = false),
        )
        val summary = summarize(results)
        assertEquals(1, summary.correctCount)
        assertEquals(1, summary.wrongCount)
        assertEquals(1, summary.skippedCount)
        assertEquals(5, summary.pointsEarned)
        assertEquals(15, summary.maxPoints)
    }

    // ── Mistake drill indices ───────────────────────────────────────────────
    @Test
    fun `mistake indices cover wrong AND skipped items`() {
        val results = listOf(
            QuestionResult(correct = true, difficulty = Difficulty.EASY, elapsedMs = 1_000),
            QuestionResult(correct = false, difficulty = Difficulty.EASY, elapsedMs = 1_000),
            QuestionResult(correct = true, difficulty = Difficulty.EASY, elapsedMs = 1_000),
            QuestionResult(correct = false, difficulty = Difficulty.EASY, elapsedMs = 0, answered = false),
        )
        assertEquals(listOf(1, 3), summarize(results).mistakeIndices)
    }

    @Test
    fun `perfect run has no mistakes`() {
        val results = List(4) { QuestionResult(correct = true, difficulty = Difficulty.EASY, elapsedMs = 1_000) }
        assertTrue(summarize(results).mistakeIndices.isEmpty())
    }

    // ── Zero-division safety ────────────────────────────────────────────────
    @Test
    fun `empty run is safe everywhere`() {
        val summary = summarize(emptyList())
        assertEquals(0, summary.total)
        assertEquals(0.0, summary.percent, 0.001)
        assertEquals(0.0, summary.avgSecondsPerQuestion, 0.001)
        assertEquals(0, summary.pointsEarned)
        assertEquals(ScoreTier.LOW, summary.tier)
        assertEquals(0, progressPercent(0, 0))
    }

    @Test
    fun `average time per question ignores zero-total`() {
        val results = listOf(QuestionResult(correct = true, difficulty = Difficulty.EASY, elapsedMs = 45_000))
        assertEquals(45.0, summarize(results).avgSecondsPerQuestion, 0.001)
    }

    // ── Formatting ──────────────────────────────────────────────────────────
    @Test
    fun `duration formats as MM SS and H MM SS`() {
        assertEquals("00:00", formatDuration(0))
        assertEquals("01:05", formatDuration(65))
        assertEquals("59:59", formatDuration(3599))
        assertEquals("1:00:00", formatDuration(3600))
        assertEquals("00:00", formatDuration(-5))
    }

    @Test
    fun `avg formatting switches under and over a minute`() {
        assertEquals("45.0s", formatAvg(45.0))
        assertEquals("01:30", formatAvg(90.0))
        assertEquals("0.0s", formatAvg(-1.0))
        assertEquals("0.0s", formatAvg(Double.NaN))
    }

    // ── Progress + urgency ──────────────────────────────────────────────────
    @Test
    fun `progress percent clamps to zero hundred`() {
        assertEquals(0, progressPercent(0, 10))
        assertEquals(50, progressPercent(5, 10))
        assertEquals(100, progressPercent(10, 10))
        assertEquals(0, progressPercent(11, 10)) // over-answered clamps, never exceeds
    }

    @Test
    fun `timer urgency triggers under sixty seconds or fifteen percent`() {
        assertTrue(isUrgent(59_000, 600_000))
        assertFalse(isUrgent(61_000, 600_000))
        assertTrue(isUrgent(90_000, 610_000)) // 14.8% < 15% (above 60s)
        assertFalse(isUrgent(90_000, 500_000))
        assertTrue(isUrgent(70_000, 500_000)) // 14% < 15%
        assertTrue(isUrgent(0, 500_000))
    }

    // ── Difficulty + mode parsing ───────────────────────────────────────────
    @Test
    fun `difficulty parse is tolerant and defaults to intermediate`() {
        assertEquals(Difficulty.EASY, Difficulty.of("easy"))
        assertEquals(Difficulty.HARD, Difficulty.of("HARD"))
        assertEquals(Difficulty.INTERMEDIATE, Difficulty.of("medium"))
        assertEquals(Difficulty.INTERMEDIATE, Difficulty.of(null))
        assertEquals(Difficulty.INTERMEDIATE, Difficulty.of("garbage"))
    }

    @Test
    fun `mode enum covers study exam and drill`() {
        assertEquals(3, Mode.values().size)
        assertEquals(Mode.MISTAKE_DRILL, Mode.valueOf("MISTAKE_DRILL"))
    }
}