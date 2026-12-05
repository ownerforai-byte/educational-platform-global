package com.ravikisan.platform.compose.ui.components.chat

import com.ravikisan.platform.compose.ui.components.reader.MathRun
import com.ravikisan.platform.compose.ui.components.reader.splitMathRuns
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * JVM tests for [parseBlocks] and math/markdown ordering invariants.
 */
class ChatMarkdownParserTest {

    @Test
    fun `parses multiline double dollar display math block`() {
        val md = """
            Here is the derivation:

            $$
            F = ma
            W = F \cdot d
            $$

            Done.
        """.trimIndent()

        val blocks = parseBlocks(md)
        assertEquals(3, blocks.size)
        assertTrue(blocks[0] is MdBlock.Para)
        assertEquals(MdBlock.MathBlock("F = ma\nW = F \\cdot d"), blocks[1])
        assertEquals(MdBlock.Para("Done."), blocks[2])
    }

    @Test
    fun `parses multiline bracket display math block`() {
        val md = """
            \[
            \int_0^1 x^2 \, dx = \frac{1}{3}
            \]
        """.trimIndent()

        val blocks = parseBlocks(md)
        assertEquals(listOf(MdBlock.MathBlock("""\int_0^1 x^2 \, dx = \frac{1}{3}""")), blocks)
    }

    @Test
    fun `preserves align environment containing dashes numbers and blank lines as single math block`() {
        val md = """
            \begin{aligned}
            - x + 1 &= 0 \\

            1. y &= 2
            \end{aligned}
        """.trimIndent()

        val blocks = parseBlocks(md)
        assertEquals(1, blocks.size)
        assertTrue(blocks[0] is MdBlock.MathBlock)
        val math = (blocks[0] as MdBlock.MathBlock).latex
        assertTrue(math.contains("- x + 1 &= 0"))
        assertTrue(math.contains("1. y &= 2"))
    }

    @Test
    fun `unclosed mid-stream display delimiter degrades gracefully to paragraph`() {
        val md = "Step 1:\n$$\nF = ma"
        val blocks = parseBlocks(md)
        assertTrue(blocks.all { it is MdBlock.Para })
        assertTrue(blocks.joinToString("\n") { (it as MdBlock.Para).text }.contains("F = ma"))
    }

    @Test
    fun `fenced code block leaves math delimiters verbatim`() {
        val md = """
            ```tex
            $$\frac{1}{2}$$
            ```
        """.trimIndent()

        val blocks = parseBlocks(md)
        assertEquals(listOf(MdBlock.Code("""$$\frac{1}{2}$$""")), blocks)
    }

    @Test
    fun `parses GFM table alongside math cells`() {
        val md = """
            | Quantity | Formula |
            | --- | --- |
            | Force | ${'$'}F = ma${'$'} |
            | Energy | ${'$'}K = \frac{1}{2}mv^2${'$'} |
        """.trimIndent()

        val blocks = parseBlocks(md)
        assertEquals(1, blocks.size)
        val table = blocks[0] as MdBlock.Table
        assertEquals(listOf("Quantity", "Formula"), table.headers)
        assertEquals(2, table.rows.size)
        assertEquals(listOf("Force", "\$F = ma\$"), table.rows[0])
    }

    @Test
    fun `splitting math runs before chatAnnotated protects subscripts from italicization`() {
        val runs = splitMathRuns("Let \$x_1 + x_2 = y\$ hold for *every* \$x_i\$.")
        assertEquals(
            listOf(
                MathRun.Plain("Let "),
                MathRun.Inline("x_1 + x_2 = y"),
                MathRun.Plain(" hold for *every* "),
                MathRun.Inline("x_i"),
                MathRun.Plain("."),
            ),
            runs,
        )
        // Only plain text reaches chatAnnotated; subscripts stay inside MathRun.Inline intact
        val plainAnnotated = chatAnnotated(" hold for *every* ")
        assertEquals(" hold for every ", plainAnnotated.text)
    }
}
