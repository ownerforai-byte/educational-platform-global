package com.ravikisan.platform.compose.ui.screens.study

import com.ravikisan.platform.compose.core.contract.MobileUnitDto
import com.ravikisan.platform.compose.ui.screens.practice.FreeQuestion
import com.ravikisan.platform.compose.ui.screens.practice.attemptStats
import org.junit.Assert.assertEquals
import org.junit.Test

class ChapterHubTest {
    @Test fun sortingAndSearchPreserveBookNumbers() {
        val groups = listOf("Vectors", "Atoms", "Motion").mapIndexed { i, title ->
            val unit = MobileUnitDto(title, title, title, i + 1, 4)
            SyllabusClassificationGroup(title, title, "", listOf(BookOrderedUnit(unit, i + 1)), 1)
        }
        fun numbers(sort: ChapterSort, query: String = "") =
            chapterRows(groups, query, sort) { if (it == "Motion") 0 else 100 }.map { it.bookOrder }
        assertEquals(listOf(1, 2, 3), numbers(ChapterSort.BOOK))
        assertEquals(listOf(3, 1, 2), numbers(ChapterSort.MASTERY))
        assertEquals(listOf(2, 3, 1), numbers(ChapterSort.TITLE))
        assertEquals(listOf(2), numbers(ChapterSort.BOOK, " ATom "))
    }

    @Test fun unansweredQuestionsStaySeparateFromWrongAnswers() {
        val q = FreeQuestion("Question", listOf("a", "b"), 0, "Why", "Topic", 0)
        val result = attemptStats(List(3) { q }, listOf(0, 1, -1), 12)
        assertEquals(33, result.percent)
        assertEquals(1, result.wrong)
        assertEquals(1, result.skipped)
        assertEquals(4.0, result.average, 0.01)
        assertEquals(100, attemptStats(listOf(q), listOf(0), 0).percent)
    }
}
