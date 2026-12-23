package com.ravikisan.platform.compose.ui.screens.pyqs

import org.junit.Assert.*
import org.junit.Test

class PaperStudioTest {
    @Test fun preservesChapterAndNeverGuessesAcrossUnits() {
        val paper = PyqYear(2080, "Exam", units = listOf("waves", "light"), questions = listOf(
            PyqQuestion("First", "1", "Answer", "waves", "Group A"),
            PyqQuestion("Second", "1+2"),
        ))
        val items = SubjectPyqBank(emptyList(), listOf(paper), emptyList()).paperItems()
        assertEquals("waves", items.first().q.unit)
        assertEquals("Group A", items.first().group)
        assertEquals("Answer", items.first().q.solution)
        assertNull(items.last().q.unit)
        assertNotEquals(items.first().id, items.last().id)
        assertEquals("1+2 marks", items.last().group)
    }
}
