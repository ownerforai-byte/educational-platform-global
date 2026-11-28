package com.ravikisan.platform.compose.ui.screens.study

import com.ravikisan.platform.compose.core.contract.RavikishanContentFile
import com.ravikisan.platform.compose.core.contract.RavikishanQuestionDto
import kotlinx.serialization.json.JsonPrimitive
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

/**
 * Rule-for-rule locks for the Theory & PYQs aggregation port of
 * `frontend/features/pyqs/pyq-bank.ts` (`getSubjectPyqBank`). These prove the
 * native year cards match the website's: newest-first ordering, the maxYears
 * slice, the common-prefix title fallback, raw marks stringification, and the
 * declared-year-then-filename year resolution.
 */
class CurriculumTheoryTest {

    private fun q(question: String, marks: kotlinx.serialization.json.JsonElement? = null, solution: String? = null) =
        RavikishanQuestionDto(question = question, marks = marks, solution = solution)

    @Test
    fun `commonPrefix keeps a meaningful shared prefix and trims trailing separators`() {
        assertEquals(
            "NEB Class 11 Physics",
            curriculumCommonPrefix(
                listOf("NEB Class 11 Physics — Dynamics — 2024", "NEB Class 11 Physics — Electrostatics — 2024"),
            ),
        )
        // A one-letter shared prefix is noise → "" (caller falls back to year alone).
        assertEquals("", curriculumCommonPrefix(listOf("Physics", "Polarity")))
        assertEquals("", curriculumCommonPrefix(emptyList()))
        assertEquals("Algebra", curriculumCommonPrefix(listOf("Algebra")))
    }

    @Test
    fun `year resolves from the declared field then the filename token`() {
        val declared = RavikishanContentFile(year = 2023)
        assertEquals(2023, curriculumYearOfBank("practice/questions/class-11/physics/x/01-neb-2024.json", declared))
        val fromNeb = RavikishanContentFile()
        assertEquals(2024, curriculumYearOfBank("practice/questions/class-12/physics/current-electricity/01-neb-2024.json", fromNeb))
        val fromBare = RavikishanContentFile()
        assertEquals(2022, curriculumYearOfBank("practice/questions/class-11/physics/x/03-2022.json", fromBare))
        assertNull(curriculumYearOfBank("practice/questions/class-11/physics/x/01.json", RavikishanContentFile()))
    }

    @Test
    fun `marks stringify raw string or number at the boundary`() {
        assertEquals("4", curriculumMarksString(JsonPrimitive(4)))
        assertEquals("2", curriculumMarksString(JsonPrimitive("2")))
        assertNull(curriculumMarksString(null))
    }

    @Test
    fun `theory block maps title notes and detail and skips empty banks`() {
        val block = curriculumTheoryBlockOf(
            RavikishanContentFile(title = "Kinematics", notes = listOf("a", "b"), detail = "long form"),
        )
        assertEquals("Kinematics", block?.title)
        assertEquals(listOf("a", "b"), block?.notes)
        assertEquals("long form", block?.detail)
        // No title → "Theory"; no notes and no detail → null (website skips it).
        assertEquals("Theory", curriculumTheoryBlockOf(RavikishanContentFile(notes = listOf("x")))?.title)
        assertNull(curriculumTheoryBlockOf(RavikishanContentFile()))
    }

    @Test
    fun `years aggregate across units newest first with the maxYears slice`() {
        val banks = listOf(
            "practice/questions/class-11/physics/dynamics/01-neb-2023.json" to
                RavikishanContentFile(year = 2023, unitSlug = "dynamics", examSource = "NEB", title = "NEB Class 11 Physics — Dynamics — 2023", questions = listOf(q("Q2023", JsonPrimitive(4), "S2023"))),
            "practice/questions/class-11/physics/vectors/01-neb-2024.json" to
                RavikishanContentFile(year = 2024, unitSlug = "vectors", examSource = "NEB", title = "NEB Class 11 Physics — Vectors — 2024", questions = listOf(q("Q2024a"))),
            "practice/questions/class-11/physics/dynamics/02-neb-2024.json" to
                RavikishanContentFile(year = 2024, unitSlug = "dynamics", examSource = "NEB", title = "NEB Class 11 Physics — Dynamics — 2024", questions = listOf(q("Q2024b"))),
        )
        val years = buildCurriculumPyqYears(banks)
        assertEquals(listOf(2024, 2023), years.map { it.year })
        val y2024 = years.first()
        // Two titles share a prefix → "<prefix> — year"; units in first-seen order.
        assertEquals("NEB Class 11 Physics — 2024", y2024.title)
        assertEquals(listOf("vectors", "dynamics"), y2024.units)
        assertEquals(listOf("Q2024a", "Q2024b"), y2024.questions.map { it.question })
        assertEquals("NEB", y2024.examSource)
        // Single-title year keeps its own title.
        assertEquals("NEB Class 11 Physics — Dynamics — 2023", years[1].title)
        assertEquals("S2023", years[1].questions.single().solution)
    }

    @Test
    fun `maxYears slices to the newest N years and single title falls back to NEB year`() {
        val banks = (2014..2024).map { year ->
            "practice/questions/class-11/physics/u/01-neb-$year.json" to
                RavikishanContentFile(year = year, unitSlug = "u", questions = listOf(q("Q$year")))
        }
        val years = buildCurriculumPyqYears(banks, maxYears = 10)
        assertEquals(10, years.size)
        assertEquals(2024, years.first().year)
        assertEquals(2015, years.last().year) // 2014 dropped by the slice
        // No titles → "NEB <year>".
        assertEquals("NEB 2024", years.first().title)
    }

    @Test
    fun `empty question banks and missing years are not absorbed`() {
        val banks = listOf(
            "practice/questions/class-11/physics/u/01.json" to RavikishanContentFile(questions = emptyList()),
            "practice/questions/class-11/physics/u/02.json" to RavikishanContentFile(unitSlug = "u"), // no year, no questions
        )
        assertEquals(emptyList<CurriculumPyqYear>(), buildCurriculumPyqYears(banks))
    }
}