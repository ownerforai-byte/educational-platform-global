package com.ravikisan.platform.compose.ui.components.reader

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

/** JVM tests for the note item splitter (prose vs markdown pipe tables). */
class NoteBlocksTest {

    @Test
    fun `a pipe table becomes a table block with its header and rows`() {
        val item = "Intro line\n\n| Pairs | Shape | Example |\n|---|---|---|\n| 2, 0 | Linear | BeCl2 |\n| 3, 1 | Pyramidal | NH3 |"
        val blocks = splitNoteBlocks(item)
        assertEquals(2, blocks.size)
        assertTrue(blocks[0] is NoteBlock.Text)
        val table = blocks[1] as NoteBlock.Table
        assertEquals(listOf("Pairs", "Shape", "Example"), table.header)
        assertEquals(listOf(listOf("2, 0", "Linear", "BeCl2"), listOf("3, 1", "Pyramidal", "NH3")), table.rows)
    }

    @Test
    fun `a single pipe line without a divider stays prose`() {
        val blocks = splitNoteBlocks("a | b | c is not a table")
        assertEquals(1, blocks.size)
        assertTrue(blocks[0] is NoteBlock.Text)
    }

    @Test
    fun `prose after a table is kept as its own block`() {
        val blocks = splitNoteBlocks("| x | y |\n| --- | --- |\n| 1 | 2 |\ntrailing words")
        assertEquals(2, blocks.size)
        assertEquals("trailing words", (blocks[1] as NoteBlock.Text).text)
    }

    @Test
    fun `alignment divider forms are accepted`() {
        assertTrue(isTableDivider("|:--|--:|:-:|"))
        assertTrue(isTableDivider("--- | ---"))
        assertTrue(!isTableDivider("| a | b |"))
    }
}
