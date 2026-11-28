package com.ravikisan.platform.compose.ui.screens.exams

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Static exam-hub content parity with the website pages
 * (app/(app)/exams/page.tsx + exams/neb|cee|ioe/page.tsx).
 */
class ExamHubContentTest {

    @Test
    fun `hub has the three entrance tracks in website order`() {
        assertEquals(listOf("neb", "cee", "ioe"), ExamHubContent.cards.map { it.track })
        assertEquals("NEB Board Exam", ExamHubContent.cards[0].title)
        assertEquals("Board", ExamHubContent.cards[0].badge)
        assertEquals("Medical", ExamHubContent.cards[1].badge)
        assertEquals("Engineering", ExamHubContent.cards[2].badge)
    }

    @Test
    fun `track step and resource counts match the website`() {
        assertEquals(4, ExamHubContent.neb.steps.size)
        assertEquals(6, ExamHubContent.neb.resources.size)
        assertEquals(4, ExamHubContent.cee.steps.size)
        assertEquals(9, ExamHubContent.cee.resources.size)
        assertEquals(4, ExamHubContent.ioe.steps.size)
        assertEquals(14, ExamHubContent.ioe.resources.size)
    }

    @Test
    fun `track lookup is case-insensitive and unknown slugs are null`() {
        assertNotNull(ExamHubContent.track("NEB"))
        assertEquals("CEE Medical Entrance", ExamHubContent.track("cee")?.title)
        assertEquals(null, ExamHubContent.track("loksewa"))
    }

    @Test
    fun `resources link to the existing study routes (aggregation, not duplication)`() {
        assertTrue(ExamHubContent.neb.resources.any { it.href == "/pyqs" })
        assertTrue(ExamHubContent.neb.resources.any { it.href == "/mock-exams" })
        assertTrue(ExamHubContent.cee.resources.any { it.href == "/quiz" })
        assertTrue(ExamHubContent.ioe.resources.any { it.href == "/formulas" })
        assertTrue(ExamHubContent.ioe.resources.any { it.href == "/practice" })
    }

    @Test
    fun `every track carries its academic notice`() {
        assertTrue(ExamHubContent.neb.note.isNotBlank())
        assertTrue(ExamHubContent.cee.note.contains("examination authority"))
        assertTrue(ExamHubContent.ioe.note.contains("examination authority"))
    }
}