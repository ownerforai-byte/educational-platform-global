package com.ravikisan.platform.compose.ui.components.chat

import com.ravikisan.platform.compose.core.contract.PageAgentFactDto
import com.ravikisan.platform.compose.ui.components.agent.agentTreeMarkdown
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class ClassificationTreeTest {

    @Test
    fun `heading skeleton becomes nested branches under the opening root`() {
        val md = """
            # Cell organelles
            Cells hold specialised parts.

            ## Membrane bound
            - Nucleus: stores DNA
            ### Energy
            - Mitochondria make ATP

            ## Non-membrane
            - Ribosome builds proteins
        """.trimIndent()
        val tree = buildClassificationTree(parseBlocks(md))!!
        assertEquals("Cell organelles", tree.title)
        assertEquals(listOf("Membrane bound", "Non-membrane"), tree.children.map { it.title })
        assertEquals("Energy", tree.children[0].children.single().title)
        assertTrue(tree.blocks.single() is MdBlock.Para)
    }

    @Test
    fun `labelled bullets classify into branches when there are no headings`() {
        val md = """
            - **Speed**: scalar rate of distance
            - **Velocity**: vector rate of displacement
            - **Acceleration**: rate of change of velocity
        """.trimIndent()
        val tree = buildClassificationTree(parseBlocks(md), rootTitle = "Motion")!!
        assertEquals("Motion", tree.title)
        assertEquals(listOf("Speed", "Velocity", "Acceleration"), tree.children.map { it.title })
    }

    @Test
    fun `plain prose stays as normal report body`() {
        assertNull(buildClassificationTree(parseBlocks("Just one friendly sentence.")))
    }

    @Test
    fun `long prose splits into short note bullets but math stays whole`() {
        val prose = "Gravity pulls masses together. It weakens with the square of distance. " +
            "Newton described it first in his Principia."
        assertEquals(3, splitIntoNotes(prose).size)
        assertEquals(1, splitIntoNotes("Force is ${'$'}F = ma${'$'}. " + prose).size)
    }

    @Test
    fun `agent facts render as a facts branch with one card per fact`() {
        val md = agentTreeMarkdown(
            title = "Periodic Table",
            summary = "# Overview\nTrends repeat by period.",
            factsHeading = "Key Facts",
            facts = listOf(PageAgentFactDto("Atomic radius", "Decreases across a period"), PageAgentFactDto("IE", "Increases across")),
        )
        val tree = buildClassificationTree(parseBlocks(md))!!
        assertEquals("Periodic Table", tree.title)
        val facts = tree.children.last()
        assertEquals("Key Facts", facts.title)
        assertEquals(listOf("Atomic radius", "IE"), facts.children.map { it.title })
    }

    @Test
    fun `multi-sentence prose and unlabelled lists promote into connected branches`() {
        val multiPara = """
            **Momentum** is the product of mass and velocity of a moving body.

            It obeys conservation in isolated systems. Always measure it in $\mathrm{kg\cdot m/s}$.
        """.trimIndent()
        val tree = buildClassificationTree(parseBlocks(multiPara), rootTitle = "Mechanics")!!
        assertEquals("Mechanics", tree.title)
        assertTrue(tree.children.isNotEmpty())
        assertTrue(tree.blocks.isNotEmpty())

        val bullets = """
            - First observe the current reading carefully
            - Second record potential difference with zero error correction
        """.trimIndent()
        val listTree = buildClassificationTree(parseBlocks(bullets), rootTitle = "Ohm's Law Lab")!!
        assertEquals(2, listTree.children.size)
    }

    @Test
    fun `deep heading hierarchy preserves Head through 5 primary branches and Penta depth`() {
        val md = """
            # Organic Reactions
            ## 1. Substitution
            ### SN1 Mechanism
            #### Carbocation Intermediate
            ##### Rearrangement
            ###### Hydride Shift: 1,2-H shift forms more stable 3° carbocation
            ## 2. Elimination
            ## 3. Addition
            ## 4. Oxidation
            ## 5. Reduction
        """.trimIndent()
        val tree = buildClassificationTree(parseBlocks(md))!!
        assertEquals("Organic Reactions", tree.title)
        assertEquals(5, tree.children.size)
        val secondary = tree.children[0].children.single()
        val tertiary = secondary.children.single()
        val tetra = tertiary.children.single()
        val penta = tetra.children.single()
        assertEquals("SN1 Mechanism", secondary.title)
        assertEquals("Carbocation Intermediate", tertiary.title)
        assertEquals("Rearrangement", tetra.title)
        assertEquals("Hydride Shift: 1,2-H shift forms more stable 3° carbocation", penta.title)
    }

    @Test
    fun `indented nested bullet lists build 5-level deep tree`() {
        val md = """
            - **Mechanics**: Study of motion
              - **Dynamics**: Forces and Newton's laws
                - **Friction**: Opposes relative motion
                  - **Static Friction**: Self-adjusting up to $\mu_s N$
                    - **Limiting Value**: Maximum before slip starts
                      - **Angle of Friction**: $\tan\theta = \mu_s$
            - **Thermodynamics**: Heat and work
        """.trimIndent()
        val tree = buildClassificationTree(parseBlocks(md), rootTitle = "Physics")!!
        assertEquals("Physics", tree.title)
        assertEquals(listOf("Mechanics", "Thermodynamics"), tree.children.map { it.title })
        val sec = tree.children[0].children.single()
        val tert = sec.children.single()
        val tetra = tert.children.single()
        val penta = tetra.children.single()
        val hexa = penta.children.single()
        assertEquals("Dynamics", sec.title)
        assertEquals("Friction", tert.title)
        assertEquals("Static Friction", tetra.title)
        assertEquals("Limiting Value", penta.title)
        assertEquals("Angle of Friction", hexa.title)
    }

    @Test
    fun `space-filling row packing adapts to width and isolates wide blocks`() {
        val simpleLeaf = TreeNode("Branch", 1, listOf(MdBlock.Bullets(listOf("Compact note"))), emptyList())
        val branches = List(5) { simpleLeaf.copy(title = "Branch ${it + 1}") }

        // Phone width (~340dp): packs 2+2+1 without fixed columns
        val phoneRows = packIntoSpaceFillingRows(branches, availableWidthDp = 340f, depth = 1)
        assertEquals(listOf(listOf(0, 1), listOf(2, 3), listOf(4)), phoneRows)

        // Tablet / wide width (~720dp): all 5 branches share a single horizontal row
        val tabletRows = packIntoSpaceFillingRows(branches, availableWidthDp = 720f, depth = 1)
        assertEquals(listOf(listOf(0, 1, 2, 3, 4)), tabletRows)

        // Wide block (table) receives its own full row
        val withTable = listOf(
            simpleLeaf.copy(title = "A"),
            TreeNode("Comparison", 1, listOf(MdBlock.Table(listOf("X", "Y"), listOf(listOf("1", "2")))), emptyList()),
            simpleLeaf.copy(title = "B"),
        )
        val tableRows = packIntoSpaceFillingRows(withTable, availableWidthDp = 720f, depth = 1)
        assertEquals(listOf(listOf(0), listOf(1), listOf(2)), tableRows)
    }
}
