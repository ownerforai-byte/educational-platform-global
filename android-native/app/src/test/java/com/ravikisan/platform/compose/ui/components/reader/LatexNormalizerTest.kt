package com.ravikisan.platform.compose.ui.components.reader

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Pure JVM tests for [normalizeLatexForJLatexMath], [simplifyLatexFallback],
 * and [latexToReadableUnicode].
 */
class LatexNormalizerTest {

    @Test
    fun `repairs double and triple escaped commands while preserving matrix row breaks`() {
        assertEquals("""\frac{a}{b}""", normalizeLatexForJLatexMath("""\\frac{a}{b}"""))
        assertEquals("""\sin(\theta)""", normalizeLatexForJLatexMath("""\\\sin(\\\theta)"""))
        val matrix = """\begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}"""
        assertEquals(matrix, normalizeLatexForJLatexMath(matrix))
        val aligned = """x &= 1 \\ y &= 2"""
        assertEquals(aligned, normalizeLatexForJLatexMath(aligned))
    }

    @Test
    fun `translates chemistry ce expressions including ions hydrates and equilibria`() {
        val water = normalizeLatexForJLatexMath("""\ce{2H2O}""")
        assertTrue(water.contains("""2\,\mathrm{H}_{2}\mathrm{O}"""))

        val equilibrium = normalizeLatexForJLatexMath("""\ce{N2(g) + 3H2(g) <=> 2NH3(g)}""")
        assertTrue(equilibrium.contains("""\rightleftharpoons"""))
        assertTrue(equilibrium.contains("""(\mathrm{g})"""))

        val redox = normalizeLatexForJLatexMath("""\ce{Fe^{2+} + MnO4- ->[H+] Fe^{3+}}""")
        assertTrue(redox.contains("""\mathrm{Fe}^{2+}"""))
        assertTrue(redox.contains("""\mathrm{MnO}_{4}^{-}"""))
        assertTrue(redox.contains("""\xrightarrow{\text{H+}}"""))

        val hydrate = normalizeLatexForJLatexMath("""\ce{CuSO4.5H2O}""")
        assertTrue(hydrate.contains("""\cdot"""))
        assertTrue(hydrate.contains("""5\,\mathrm{H}_{2}\mathrm{O}"""))
    }

    @Test
    fun `translates physical units pu expressions`() {
        val unit = normalizeLatexForJLatexMath("""\pu{9.8 m/s^2}""")
        assertEquals("""9.8\,\mathrm{m}/\mathrm{s}^{2}""", unit)

        val enthalpy = normalizeLatexForJLatexMath("""\pu{123 kJ mol^-1}""")
        assertEquals("""123\,\mathrm{kJ}\,\mathrm{mol}^{-1}""", enthalpy)
    }

    @Test
    fun `expands platform KATEX_MACROS faithfully`() {
        assertEquals("""\mathbb{R}""", normalizeLatexForJLatexMath("""\R"""))
        assertEquals("""\frac{\mathrm{d}}{\mathrm{d}x}""", normalizeLatexForJLatexMath("""\ddx"""))
        assertEquals("""\lim_{x \to 0}""", normalizeLatexForJLatexMath("""\limto{x}{0}"""))
        assertEquals("""\left|x + y\right|""", normalizeLatexForJLatexMath("""\abs{x + y}"""))
        assertEquals("""\left\|\vec{v}\right\|""", normalizeLatexForJLatexMath("""\norm{\ve{v}}"""))
        assertEquals("""90^{\circ}""", normalizeLatexForJLatexMath("""90\degree"""))
        assertEquals("""\frac{1}{2} mv^2""", normalizeLatexForJLatexMath("""\half mv^2"""))
        assertEquals("""\left\{\,x\;\middle|\;x > 0\,\right\}""", normalizeLatexForJLatexMath("""\set{x}{x > 0}"""))
        assertEquals("""\text{proj}_{u}\,v""", normalizeLatexForJLatexMath("""\proj{u}{v}"""))
    }

    @Test
    fun `rewrites KaTeX only commands and environments for JLaTeXMath`() {
        assertEquals("""A \Longrightarrow B""", normalizeLatexForJLatexMath("""A \implies B"""))
        assertEquals("""\fbox{E = mc^2}""", normalizeLatexForJLatexMath("""\boxed{E = mc^2}"""))
        assertEquals("""\mathop{\mathrm{lcm}}(a,b)""", normalizeLatexForJLatexMath("""\operatorname{lcm}(a,b)"""))
        assertEquals("""\frac{1}{2} + \frac{3}{4}""", normalizeLatexForJLatexMath("""\dfrac{1}{2} + \tfrac{3}{4}"""))
        assertEquals("""x = 1""", normalizeLatexForJLatexMath("""\begin{equation*} x = 1 \tag{1} \label{eq1} \end{equation*}"""))
        assertEquals("""\begin{align} x &= 1 \end{align}""", normalizeLatexForJLatexMath("""\begin{align*} x &= 1 \end{align*}"""))
        assertEquals("""\begin{aligned} a &= b \end{aligned}""", normalizeLatexForJLatexMath("""\begin{split} a &= b \end{split}"""))
        assertEquals("""\mathbf{F} = m\mathbf{a}""", normalizeLatexForJLatexMath("""\textbf{F} = m\textbf{a}"""))
        assertEquals("""y = mx + c""", normalizeLatexForJLatexMath("""\textcolor{#ef4444}{y = mx + c}"""))
    }

    @Test
    fun `converts stray unicode math and greek characters outside text spans`() {
        val expr = normalizeLatexForJLatexMath("""θ = 30° × π ≤ ∞, \text{at 20°C}""")
        assertTrue(expr.contains("""\theta """))
        assertTrue(expr.contains("""^{\circ}"""))
        assertTrue(expr.contains("""\times """))
        assertTrue(expr.contains("""\pi """))
        assertTrue(expr.contains("""\le """))
        assertTrue(expr.contains("""\infty """))
        assertTrue(expr.contains("""\text{at 20°C}"""))
    }

    @Test
    fun `simplifyLatexFallback strips brittle sizing and balances missing braces`() {
        val raw = """\left(\frac{a}{b\right) + \text{unit"""
        val simplified = simplifyLatexFallback(raw)
        assertFalse(simplified.contains("""\left"""))
        assertFalse(simplified.contains("""\right"""))
        assertTrue(simplified.contains("""\mathrm{unit}"""))
    }

    @Test
    fun `latexToReadableUnicode formats readable fallback text`() {
        val readable = latexToReadableUnicode("""\frac{\alpha + \beta}{2} \to \infty""")
        assertEquals("(α + β)/(2) → ∞", readable)
    }
}
