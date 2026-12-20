package com.ravikisan.platform.compose.ui.screens.practicehistory

import com.ravikisan.platform.compose.ui.screens.practicehistory.local.PracticeAttempt
import com.ravikisan.platform.compose.ui.screens.practicehistory.local.PracticeReviewItem
import org.junit.Assert.assertEquals
import org.junit.Test

class MistakeBankTest {

    private fun attempt(
        id: String = "a1",
        createdAt: String = "2026-12-20T00:00:00.000Z",
        topic: String? = "Kinematics",
        review: List<PracticeReviewItem>,
    ) = PracticeAttempt(
        id = id,
        createdAt = createdAt,
        subjectLabel = "Physics",
        subjectSlug = "physics",
        topic = topic,
        review = review,
    )

    @Test
    fun `keeps only wrong items with answer and explanation`() {
        val entries = buildMistakeEntries(
            listOf(
                attempt(
                    review = listOf(
                        PracticeReviewItem(id = "r1", prompt = "v = u + at?", topic = "Motion", chosen = "v = u - at", answer = "v = u + at", correct = false, explanation = "Acceleration adds."),
                        PracticeReviewItem(id = "r2", prompt = "Unit of force?", topic = "Motion", chosen = "N", answer = "N", correct = true),
                    ),
                ),
            ),
        )
        assertEquals(1, entries.size)
        assertEquals("v = u - at", entries[0].chosen)
        assertEquals("v = u + at", entries[0].answer)
        assertEquals("Acceleration adds.", entries[0].explanation)
        assertEquals("Physics", entries[0].subjectLabel)
    }

    @Test
    fun `dedupes by prompt keeping the newest attempt first`() {
        val newer = attempt(
            id = "new",
            createdAt = "2026-12-20T10:00:00.000Z",
            review = listOf(PracticeReviewItem(id = "r1", prompt = "Same question", chosen = "B", answer = "C", correct = false, explanation = "new")),
        )
        val older = attempt(
            id = "old",
            createdAt = "2026-12-19T10:00:00.000Z",
            review = listOf(PracticeReviewItem(id = "r2", prompt = "Same question", chosen = "A", answer = "C", correct = false, explanation = "old")),
        )
        val entries = buildMistakeEntries(listOf(newer, older))
        assertEquals(1, entries.size)
        assertEquals("new", entries[0].explanation)
    }

    @Test
    fun `skips blank prompts and falls back to attempt topic`() {
        val entries = buildMistakeEntries(
            listOf(
                attempt(
                    topic = "Fallback topic",
                    review = listOf(
                        PracticeReviewItem(id = "r1", prompt = "   ", chosen = "A", answer = "B", correct = false),
                        PracticeReviewItem(id = "r2", prompt = "Real question", chosen = "A", answer = "B", correct = false),
                    ),
                ),
            ),
        )
        assertEquals(1, entries.size)
        assertEquals("Fallback topic", entries[0].topic)
    }

    @Test
    fun `empty log gives empty bank`() {
        assertEquals(emptyList<MistakeEntry>(), buildMistakeEntries(emptyList()))
    }
}
