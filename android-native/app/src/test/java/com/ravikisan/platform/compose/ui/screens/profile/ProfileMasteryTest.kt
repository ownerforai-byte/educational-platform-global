package com.ravikisan.platform.compose.ui.screens.profile

import com.ravikisan.platform.compose.core.logic.ProgressEntryLite
import com.ravikisan.platform.compose.ui.screens.profile.local.buildSubjectMastery
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * The Info board's subject-mastery rows: real completion per subject, catalog
 * order kept, no invented zero-rows. Pins the website's `learningProgress()
 * .subjects` shape (completed share of the subject's catalogue).
 */
class ProfileMasteryTest {

    private fun entry(
        subject: String,
        topic: String,
        completed: Boolean,
        classSlug: String = "class-11-notes",
    ) = ProgressEntryLite(
        id = "$classSlug/$subject/unit/$topic",
        completed = completed,
        completedAt = if (completed) "2026-01-01T00:00:00Z" else null,
        status = if (completed) "completed" else "in_progress",
        classSlug = classSlug,
        subjectSlug = subject,
        unitSlug = "unit",
        topicSlug = topic,
    )

    @Test
    fun `mastery counts the completed share of every subject`() {
        val rows = buildSubjectMastery(
            listOf(
                entry("physics", "a", true),
                entry("physics", "b", false),
                entry("physics", "c", true),
                entry("chemistry", "d", true),
            ),
        )
        assertEquals(2, rows.size)
        val physics = rows.first { it.subjectSlug == "physics" }
        assertEquals(2, physics.completed)
        assertEquals(3, physics.total)
        assertEquals(67, physics.percent)
        val chemistry = rows.first { it.subjectSlug == "chemistry" }
        assertEquals(1, chemistry.completed)
        assertEquals(1, chemistry.total)
        assertEquals(100, chemistry.percent)
    }

    @Test
    fun `rows keep catalogue order and never invent an empty subject`() {
        val rows = buildSubjectMastery(
            listOf(
                entry("nepali", "a", false),
                entry("physics", "b", false),
                entry("english", "c", false),
            ),
        )
        assertEquals(listOf("nepali", "physics", "english"), rows.map { it.subjectSlug })
        assertTrue(rows.all { it.total == 1 && it.percent == 0 })
    }

    @Test
    fun `the same subject slug rolls up across classes`() {
        val rows = buildSubjectMastery(
            listOf(
                entry("physics", "a", true, classSlug = "class-11-notes"),
                entry("physics", "b", false, classSlug = "class-12-notes"),
            ),
        )
        assertEquals(1, rows.size)
        assertEquals(1, rows.first().completed)
        assertEquals(2, rows.first().total)
        assertEquals(50, rows.first().percent)
    }

    @Test
    fun `catalog names win and unknown subjects fall back to a titleised slug`() {
        val rows = buildSubjectMastery(
            listOf(
                entry("physics", "a", true),
                entry("physical-chemistry", "b", true),
            ),
            names = mapOf("class-11-notes/physics" to ("Class 11 Notes" to "Physics")),
        )
        assertEquals("Physics", rows.first { it.subjectSlug == "physics" }.subjectName)
        assertEquals("Physical Chemistry", rows.first { it.subjectSlug == "physical-chemistry" }.subjectName)
    }

    @Test
    fun `no tracked topics means no rows (the board shows its empty state)`() {
        assertTrue(buildSubjectMastery(emptyList()).isEmpty())
    }
}
