package com.ravikisan.platform.compose.ui.components.quiz

import com.ravikisan.platform.compose.core.contract.QuizHistoryRowDto
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class QuizAnalyticsCalculatorTest {

    @Test
    fun `score tiers map accurately across boundaries`() {
        val low = computeQuizAnalytics(correct = 4, total = 10, elapsedSec = 1200, difficulty = "intermediate")
        assertEquals(40, low.accuracyPct)
        assertEquals(6, low.wrong)
        assertEquals(QuizScoreTier.KEEP_LEARNING, low.tier)
        assertEquals("Keep Learning!", low.headline)
        assertEquals(20, low.pointsEarned)
        assertEquals(50, low.maxPoints)
        assertEquals("120.0s", formatAvgSeconds(low.avgSecPerQuestion))
        assertEquals("20:00", formatClock(low.elapsedSec))
        assertEquals("Intermediate", low.difficultyLabel)

        val mid = computeQuizAnalytics(correct = 6, total = 10, elapsedSec = 300, difficulty = "easy")
        assertEquals(60, mid.accuracyPct)
        assertEquals(QuizScoreTier.GOOD_PROGRESS, mid.tier)
        assertEquals("Good Progress!", mid.headline)
        assertEquals(30, mid.pointsEarned)
        assertEquals(50, mid.maxPoints)

        val high = computeQuizAnalytics(correct = 8, total = 10, elapsedSec = 450, difficulty = "hard")
        assertEquals(80, high.accuracyPct)
        assertEquals(QuizScoreTier.MASTERED, high.tier)
        assertEquals("Mastered!", high.headline)
        assertEquals(80, high.pointsEarned)
        assertEquals(100, high.maxPoints)
        assertEquals("Hard", high.difficultyLabel)
    }

    @Test
    fun `handles zero questions and negative durations safely`() {
        val empty = computeQuizAnalytics(correct = 0, total = 0, elapsedSec = -10, difficulty = "easy")
        assertEquals(0, empty.accuracyPct)
        assertEquals(0, empty.wrong)
        assertEquals(0.0, empty.avgSecPerQuestion, 0.001)
        assertEquals("00:00", formatClock(-10))
    }

    @Test
    fun `urgent timer triggers under 60s or under 15 percent remaining`() {
        assertTrue(isUrgentTime(remainingSec = 23, totalSec = 900))
        assertTrue(isUrgentTime(remainingSec = 100, totalSec = 1000))
        assertFalse(isUrgentTime(remainingSec = 300, totalSec = 900))
        assertFalse(isUrgentTime(remainingSec = 0, totalSec = 900))
    }

    @Test
    fun `computes hub KPIs from quiz history rows`() {
        val kpis = computeHubKpis(
            listOf(
                QuizHistoryRowDto(title = "Biology — 10 questions", subjectSlug = "biology", answered = 10, correct = 8, scorePct = 80),
                QuizHistoryRowDto(title = "Physics — 10 questions", subjectSlug = "physics", answered = 10, correct = 4, scorePct = 40),
            ),
        )
        assertEquals(2, kpis.completed)
        assertEquals(60, kpis.avgScorePct)
        assertEquals("Biology", kpis.bestSubject)
    }
}
