package com.ravikisan.platform.compose.ui.components.reader

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * JVM unit tests for the pure math-run parser (no Android, no coroutines).
 * Delimiter rules mirror the web remark-math + KaTeX pipeline.
 */
class MathRunParserTest {

    @Test
    fun `empty string yields no runs`() {
        assertEquals(emptyList<MathRun>(), splitMathRuns(""))
    }

    @Test
    fun `plain text is a single plain run`() {
        assertEquals(
            listOf(MathRun.Plain("hello world")),
            splitMathRuns("hello world"),
        )
    }

    @Test
    fun `single dollars produce inline math`() {
        assertEquals(
            listOf(MathRun.Inline("x^2")),
            splitMathRuns("\$x^2\$"),
        )
    }

    @Test
    fun `double dollars produce display math`() {
        assertEquals(
            listOf(MathRun.Display("\\frac{a}{b}")),
            splitMathRuns("\$\$\\frac{a}{b}\$\$"),
        )
    }

    @Test
    fun `display wins over inline at the same position`() {
        assertEquals(
            listOf(MathRun.Display("x")),
            splitMathRuns("\$\$x\$\$"),
        )
    }

    @Test
    fun `mixed text and inline math keeps order`() {
        assertEquals(
            listOf(
                MathRun.Plain("Energy "),
                MathRun.Inline("E=mc^2"),
                MathRun.Plain(" is famous."),
            ),
            splitMathRuns("Energy \$E=mc^2\$ is famous."),
        )
    }

    @Test
    fun `display math splits surrounding text into blocks`() {
        assertEquals(
            listOf(
                MathRun.Plain("Before\n"),
                MathRun.Display("x=1"),
                MathRun.Plain("\nAfter"),
            ),
            splitMathRuns("Before\n\$\$x=1\$\$\nAfter"),
        )
    }

    @Test
    fun `display body may span lines`() {
        assertEquals(
            listOf(MathRun.Display("line1\nline2")),
            splitMathRuns("\$\$line1\nline2\$\$"),
        )
    }

    @Test
    fun `multiple math runs merge adjacent plain text`() {
        assertEquals(
            listOf(
                MathRun.Plain("a"),
                MathRun.Inline("x"),
                MathRun.Plain("b"),
                MathRun.Inline("y"),
                MathRun.Plain("c"),
            ),
            splitMathRuns("a\$x\$b\$y\$c"),
        )
    }

    @Test
    fun `adjacent inline runs produce no empty plain run`() {
        assertEquals(
            listOf(MathRun.Inline("a"), MathRun.Inline("b")),
            splitMathRuns("\$a\$\$b\$"),
        )
    }

    @Test
    fun `escaped dollar becomes literal and never opens math`() {
        assertEquals(
            listOf(MathRun.Plain("Price \$5")),
            splitMathRuns("Price \\\$5"),
        )
        assertEquals(
            listOf(MathRun.Plain("\$x\$")),
            splitMathRuns("\\\$x\\\$"),
        )
    }

    @Test
    fun `escaped dollar inside a body does not close the run`() {
        assertEquals(
            listOf(MathRun.Inline("a\\\$b")),
            splitMathRuns("\$a\\\$b\$"),
        )
    }

    @Test
    fun `double backslash pair leaves the next dollar live`() {
        assertEquals(
            listOf(MathRun.Plain("\\\\"), MathRun.Inline("x")),
            splitMathRuns("\\\\\$x\$"),
        )
    }

    @Test
    fun `unclosed inline delimiter stays literal`() {
        assertEquals(
            listOf(MathRun.Plain("a \$x + y")),
            splitMathRuns("a \$x + y"),
        )
    }

    @Test
    fun `unclosed display delimiter stays literal`() {
        assertEquals(
            listOf(MathRun.Plain("a \$\$x")),
            splitMathRuns("a \$\$x"),
        )
    }

    @Test
    fun `trailing lone dollar stays literal`() {
        assertEquals(
            listOf(MathRun.Plain("cost \$")),
            splitMathRuns("cost \$"),
        )
    }

    @Test
    fun `currency amounts are not math`() {
        assertEquals(
            listOf(MathRun.Plain("costs \$5 and \$10")),
            splitMathRuns("costs \$5 and \$10"),
        )
    }

    @Test
    fun `closing dollar followed by a digit is rejected`() {
        assertEquals(
            listOf(MathRun.Plain("\$x\$5")),
            splitMathRuns("\$x\$5"),
        )
    }

    @Test
    fun `opening dollar followed by whitespace is rejected`() {
        assertEquals(
            listOf(MathRun.Plain("\$ x\$")),
            splitMathRuns("\$ x\$"),
        )
    }

    @Test
    fun `closing dollar preceded by whitespace is rejected`() {
        assertEquals(
            listOf(MathRun.Plain("\$x \$")),
            splitMathRuns("\$x \$"),
        )
    }

    @Test
    fun `parenthesis delimiters produce inline math`() {
        assertEquals(
            listOf(MathRun.Plain("a "), MathRun.Inline("x"), MathRun.Plain(" b")),
            splitMathRuns("a \\(x\\) b"),
        )
    }

    @Test
    fun `bracket delimiters produce display math`() {
        assertEquals(
            listOf(MathRun.Display("x=1")),
            splitMathRuns("\\[x=1\\]"),
        )
    }

    @Test
    fun `unclosed parenthesis delimiter stays literal`() {
        assertEquals(
            listOf(MathRun.Plain("a \\(x")),
            splitMathRuns("a \\(x"),
        )
    }

    @Test
    fun `inline code spans keep dollar signs literal`() {
        assertEquals(
            listOf(MathRun.Plain("Use `\$x$` for inline math and "), MathRun.Inline("y")),
            splitMathRuns("Use `\$x$` for inline math and \$y$"),
        )
    }

    @Test
    fun `bare align and equation environments become display math`() {
        val alignBlock = "\\begin{align}\na &= b \\\\\nc &= d\n\\end{align}"
        assertEquals(
            listOf(MathRun.Plain("Solve:\n"), MathRun.Display(alignBlock)),
            splitMathRuns("Solve:\n$alignBlock"),
        )

        val eqStar = "\\begin{equation*}E = mc^2\\end{equation*}"
        assertEquals(
            listOf(MathRun.Display(eqStar)),
            splitMathRuns(eqStar),
        )
    }

    @Test
    fun `multi-line bracket delimiters produce display math`() {
        assertEquals(
            listOf(MathRun.Display("\nx = 1 \\\\\ny = 2\n")),
            splitMathRuns("\\[\nx = 1 \\\\\ny = 2\n\\]"),
        )
    }

    @Test
    fun `study note highlighter pills bold key terms and lead-in definitions`() {
        val highlightBg = Color(0xFFDBEAFE)
        val highlightFg = Color(0xFF1E3A8A)
        val annotated = buildNoteHighlightedAnnotatedString(
            "Inertia: Tendency to resist **state of rest** or `v = 0`.",
            highlightBg = highlightBg,
            highlightFg = highlightFg,
        )
        assertEquals("Inertia: Tendency to resist state of rest or v = 0.", annotated.text)
        assertTrue(
            "expected highlighted span styles for lead-in term, bold key term, and inline code",
            annotated.spanStyles.count { it.item.background != Color.Unspecified } >= 3,
        )
        assertTrue(
            annotated.spanStyles.any {
                it.start == 0 && it.end == "Inertia".length && it.item.fontWeight == FontWeight.Bold
            },
        )
    }
}