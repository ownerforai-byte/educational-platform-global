package com.ravikisan.platform.compose.ui.components.common

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * The flow parser is the only thing standing between a model that follows the
 * `FLOW n · label` wire format and a screen that shows a real 1 → 2 → 3 chain.
 * If it silently returns nothing, the answer degrades to plain text and nobody
 * notices, so the shapes we rely on are pinned here.
 */
class ReasoningFlowTest {

    @Test
    fun `parses an inline arrow chain`() {
        val text = "FLOW 1 · Conceptual: find given → pick relation → substitute → solve"

        val flows = parseReasoningFlows(text)

        assertEquals(1, flows.size)
        assertEquals(1, flows[0].index)
        assertEquals("Conceptual", flows[0].label)
        assertEquals(
            listOf("find given", "pick relation", "substitute", "solve"),
            flows[0].steps,
        )
    }

    @Test
    fun `parses bullet steps and keeps flows separate`() {
        val text = """
            FLOW 1 · Formula-first
            - write the governing equation
            - rearrange for the unknown
            - substitute and solve

            FLOW 2 · Exam shortcut: inspect the units → eliminate two options
        """.trimIndent()

        val flows = parseReasoningFlows(text)

        assertEquals(2, flows.size)
        assertEquals("Formula-first", flows[0].label)
        assertEquals(3, flows[0].steps.size)
        assertEquals("Exam shortcut", flows[1].label)
        assertEquals(2, flows[1].steps.size)
    }

    @Test
    fun `parses four owner flows`() {
        val text = (1..4).joinToString("\n") { n ->
            "FLOW $n · Route $n: assess → plan → execute"
        }

        val flows = parseReasoningFlows(text)

        assertEquals(4, flows.size)
        assertTrue(flows.all { it.steps.size == 3 })
    }

    @Test
    fun `joins a wrapped continuation line into the previous step`() {
        val text = """
            FLOW 1 · Conceptual: substitute the values
            and state the answer with units
        """.trimIndent()

        val flows = parseReasoningFlows(text)

        assertEquals(1, flows.size)
        assertEquals("substitute the values and state the answer with units", flows[0].steps.single())
    }

    @Test
    fun `ignores text without a flow header`() {
        assertTrue(parseReasoningFlows("Just a normal explanation with no chains.").isEmpty())
    }

    @Test
    fun `header detection matches what the markdown parser asks for`() {
        assertTrue(looksLikeFlowHeader("FLOW 1 · Conceptual: a → b"))
        assertTrue(looksLikeFlowHeader("### FLOW 3 · Error check"))
        assertTrue(!looksLikeFlowHeader("Flowcharts are useful"))
    }
}
