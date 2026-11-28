package com.ravikisan.platform.compose.ui.screens.mockexams

import com.ravikisan.platform.compose.core.logic.AssembleOptions
import com.ravikisan.platform.compose.core.logic.assembleMock
import com.ravikisan.platform.compose.ui.screens.mockexams.local.entrancePoolFor
import com.ravikisan.platform.compose.ui.screens.mockexams.local.entranceQuestionsFor
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Entrance-bank port tests — the authored MCQs of
 * `frontend/lib/entrance-questions/` must reach the native OMR section
 * field-for-field, keyed and deduped exactly like the website's `mcqPoolFor`
 * (`mock-exams-view.tsx`): syllabus-ordered units, first-match unit banks,
 * `"*"` wildcard fallback, dedupe by question text.
 */
class EntranceBankTest {

    @Test
    fun `class-11 physics pool carries the web questions verbatim`() {
        val pool = entrancePoolFor("class-11-notes/physics")

        // Every class-11 bank matches a syllabus unit: 65 authored MCQs.
        assertEquals(65, pool.size)
        val first = pool.first()
        assertEquals("The dimensional formula of Planck's constant is the same as that of:", first.q)
        assertEquals(listOf("Angular momentum", "Linear momentum", "Energy", "Power"), first.options)
        assertEquals(0, first.answer)
        assertEquals("[h] = [E]/[f] = ML²T⁻¹, identical to angular momentum L = mvr.", first.why)
        assertEquals("CEE 2080", first.exam)
        // Class-12 sets never leak into the class-11 paper.
        assertTrue(pool.none { it.q == "A charge q is placed at the centre of a cube. Electric flux through one face is:" })
    }

    @Test
    fun `class-12 physics pool keeps non-zero answer indices`() {
        val pool = entrancePoolFor("class-12-notes/physics")

        assertEquals(44, pool.size)
        val cube = pool.first { it.q == "A charge q is placed at the centre of a cube. Electric flux through one face is:" }
        assertEquals(2, cube.answer)
        assertEquals("q/6ε₀", cube.options[2])
        val solenoid = pool.first { it.q == "Self-inductance of a solenoid is doubled if its number of turns is:" }
        assertEquals(2, solenoid.answer)
    }

    @Test
    fun `chemistry biology mathematics and language pools match the web sizes`() {
        assertEquals(47, entrancePoolFor("class-11-notes/chemistry").size)
        assertEquals(55, entrancePoolFor("class-12-notes/chemistry").size)
        assertEquals(38, entrancePoolFor("class-11-notes/biology").size)
        assertEquals(46, entrancePoolFor("class-12-notes/biology").size)
        assertEquals(33, entrancePoolFor("class-11-notes/mathematics").size)
        assertEquals(38, entrancePoolFor("class-12-notes/mathematics").size)
        assertEquals(10, entrancePoolFor("class-11-notes/english").size)
        assertEquals(10, entrancePoolFor("class-12-notes/english").size)
        assertEquals(5, entrancePoolFor("class-11-notes/nepali").size)
        assertEquals(5, entrancePoolFor("class-12-notes/nepali").size)

        assertEquals(
            "The number of moles in 11.2 L of a gas at STP is:",
            entrancePoolFor("class-11-notes/chemistry").first().q,
        )
        assertEquals(
            "Mendel's law of segregation corresponds to which meiotic event?",
            entrancePoolFor("class-12-notes/biology").first().q,
        )
        assertEquals(
            "If the roots of x² − 5x + 6 = 0 are α and β, then α² + β² equals:",
            entrancePoolFor("class-11-notes/mathematics").first().q,
        )
        assertEquals("Choose the correct sentence:", entrancePoolFor("class-11-notes/english").first().q)
        val nepali = entrancePoolFor("class-12-notes/nepali").first()
        assertEquals("'नेपाली' शब्दको सन्धि विच्छेद कुन हो?", nepali.q)
        assertEquals("NEB बोर्ड २०८०", nepali.exam)
    }

    @Test
    fun `alias units sharing one bank are deduped by question text`() {
        // The heat bank serves four class-11 syllabus units; its questions
        // appear once, exactly like the web's seen-set in mcqPoolFor.
        val physics = entrancePoolFor("class-11-notes/physics")
        assertEquals(1, physics.count { it.q == "A metal disc is heated. Its hole diameter will:" })
        // The ecology bank serves ecology/vegetation/biota-and-environment/
        // conservation-biology — one copy in the pool.
        val biology = entrancePoolFor("class-11-notes/biology")
        assertEquals(1, biology.count { it.q == "The 10% law of energy transfer was given by:" })
        // No pool ever carries a repeated question text.
        for (key in listOf(
            "class-11-notes/physics", "class-12-notes/physics",
            "class-11-notes/chemistry", "class-12-notes/chemistry",
            "class-11-notes/biology", "class-12-notes/biology",
            "class-11-notes/mathematics", "class-12-notes/mathematics",
            "class-11-notes/english", "class-12-notes/nepali",
        )) {
            val pool = entrancePoolFor(key)
            assertEquals("duplicate text in $key", pool.size, pool.map { it.q }.toSet().size)
        }
    }

    @Test
    fun `class-12 units can resolve to class-11 bank aliases like the web`() {
        // BANKS concatenates class-11 first: class-12 chemistry's hydrocarbons
        // unit serves the class-11 hydrocarbons set (55 = 50 + 5).
        val chemistry = entrancePoolFor("class-12-notes/chemistry")
        assertEquals(1, chemistry.count { it.q == "Markovnikov addition of HBr to propene gives mainly:" })
        // Class-12 mathematics opens with limits-and-continuity, an alias of
        // the class-11 calculus bank — so that set leads the pool (38 = 7 + 31).
        val mathematics = entrancePoolFor("class-12-notes/mathematics")
        assertEquals("lim(x→0) sin x / x equals:", mathematics.first().q)
    }

    @Test
    fun `resolver follows the web alias wildcard and case rules`() {
        // Unit alias: "mechanics" shares the physical-quantities bank.
        assertEquals(
            entranceQuestionsFor("physics", "physical-quantities"),
            entranceQuestionsFor("physics", "mechanics"),
        )
        // Subject alias + lowercasing, exactly like index.ts.
        assertEquals(entranceQuestionsFor("mathematics", "algebra"), entranceQuestionsFor("math", "algebra"))
        assertEquals(entranceQuestionsFor("physics", "vectors"), entranceQuestionsFor("Physics", "VECTORS"))
        // Wildcard "*" bank: english shares one paper; nepali's class-12 unit
        // bhasha-tatha-vyakaran falls back to the shared set.
        assertEquals(entranceQuestionsFor("english", "language-development"), entranceQuestionsFor("english", "anything"))
        assertEquals(entranceQuestionsFor("nepali", "bhasha-ra-vyakarana"), entranceQuestionsFor("nepali", "bhasha-tatha-vyakaran"))
        // Non-listed subjects/units stay empty.
        assertTrue(entranceQuestionsFor("computer", "algorithms").isEmpty())
        assertTrue(entranceQuestionsFor("physics", "not-a-unit").isEmpty())
    }

    @Test
    fun `unknown keys yield an empty pool`() {
        assertTrue(entrancePoolFor("").isEmpty())
        assertTrue(entrancePoolFor("class-11-notes").isEmpty())
        assertTrue(entrancePoolFor("class-10-notes/physics").isEmpty())
        assertTrue(entrancePoolFor("class-11-notes/computer").isEmpty())
    }

    @Test
    fun `the ported pool feeds the golden assembler a full OMR section`() {
        val pool = entrancePoolFor("class-11-notes/physics")

        val paper = assembleMock(AssembleOptions(mcqPool = pool, pyqs = emptyList(), seed = 1))

        // objectiveCount defaults to 20, capped by the pool — the website's
        // Section A now populates instead of carrying 0 MCQs.
        assertEquals(20, paper.objective.size)
        assertEquals(20.0, paper.totalMarks, 0.0)
        val poolTexts = pool.map { it.q }.toSet()
        assertTrue(paper.objective.all { it.q in poolTexts })
        // Every objective item keeps a valid answer index into its options.
        assertTrue(paper.objective.all { it.answer in it.options.indices })
    }
}