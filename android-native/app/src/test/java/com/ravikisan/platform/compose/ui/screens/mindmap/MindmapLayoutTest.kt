package com.ravikisan.platform.compose.ui.screens.mindmap

import com.ravikisan.platform.compose.core.contract.MindmapNodeDto
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Client-side mind-map ASSEMBLY tests — the layout/fold/pan-zoom pass over a
 * PRE-BUILT tree (port of mindmap-interface.tsx). No tree builder is involved.
 */
class MindmapLayoutTest {

    private val sample = MindmapNodeDto(
        id = "r", label = "Root",
        children = listOf(
            MindmapNodeDto(id = "a", label = "A", children = listOf(MindmapNodeDto(id = "a1", label = "A1"))),
            MindmapNodeDto(id = "b", label = "B"),
        ),
    )

    @Test
    fun `wrapLabel keeps short labels on one line and wraps long ones`() {
        assertEquals(listOf("Temperature"), MindmapLayout.wrapLabel("Temperature"))
        val lines = MindmapLayout.wrapLabel("one two three four five six seven")
        assertEquals(2, lines.size)
        assertEquals("one two three four five", lines[0])
        assertEquals("six seven", lines[1])
    }

    @Test
    fun `node width clamps to 140 to 320 and height differs for root`() {
        assertEquals(140.0, MindmapLayout.estimateNodeWidth(listOf("Temperature")), 0.001)
        assertEquals(320.0, MindmapLayout.estimateNodeWidth(listOf("x".repeat(40))), 0.001)
        assertEquals(45.0, MindmapLayout.estimateNodeHeight(listOf("Root"), 0), 0.001)
        assertEquals(33.0, MindmapLayout.estimateNodeHeight(listOf("A"), 1), 0.001)
    }

    @Test
    fun `buildLayoutTree assigns branch indices and progressive disclosure`() {
        val tree = MindmapLayout.buildLayoutTree(sample, 0, null, -1, collapseAtDepth = 1)
        assertEquals(-1, tree.branchIndex)
        assertEquals(0, tree.children[0].branchIndex)
        assertEquals(1, tree.children[1].branchIndex)
        assertFalse(tree.collapsed)
        assertTrue(tree.children[0].collapsed) // depth 1 >= 1
        // grandchildren inherit the branch index
        assertEquals(0, tree.children[0].children[0].branchIndex)
    }

    @Test
    fun `layoutTree steps children by 220 and centres the parent`() {
        val tree = MindmapLayout.build(sample, expandDepth = Int.MAX_VALUE)
        assertEquals(MindmapLayout.ORIGIN_X, tree.x, 0.001)
        assertEquals(MindmapLayout.ORIGIN_X + 220.0, tree.children[0].x, 0.001)
        assertEquals(MindmapLayout.ORIGIN_X + 440.0, tree.children[0].children[0].x, 0.001)
    }

    @Test
    fun `collapsed nodes hide their subtree from the visible set`() {
        val depth1 = MindmapLayout.build(sample, expandDepth = 1)
        assertEquals(3, MindmapLayout.countVisible(depth1)) // root, A, B (A1 hidden)
        val depth2 = MindmapLayout.build(sample, expandDepth = 2)
        assertEquals(4, MindmapLayout.countVisible(depth2)) // root, A, A1, B
    }

    @Test
    fun `toggleCollapsed folds and unfolds a node then re-layouts`() {
        val tree = MindmapLayout.build(sample, expandDepth = 1)
        assertEquals(3, MindmapLayout.countVisible(tree))
        assertTrue(MindmapLayout.toggleCollapsed(tree, "a"))
        MindmapLayout.relayout(tree)
        assertEquals(4, MindmapLayout.countVisible(tree))
        assertTrue(MindmapLayout.toggleCollapsed(tree, "a"))
        MindmapLayout.relayout(tree)
        assertEquals(3, MindmapLayout.countVisible(tree))
        assertFalse(MindmapLayout.toggleCollapsed(tree, "missing"))
    }

    @Test
    fun `leaf subtree height adds the leaf padding`() {
        val tree = MindmapLayout.build(sample, expandDepth = Int.MAX_VALUE)
        val a1 = tree.children[0].children[0]
        assertEquals(a1.h + 20.0, MindmapLayout.subtreeHeight(a1), 0.001)
    }

    @Test
    fun `fit clamps scale and zoom helpers clamp to the canvas range`() {
        val tree = MindmapLayout.build(sample, expandDepth = Int.MAX_VALUE)
        val t = MindmapLayout.fit(tree, 920.0, 620.0)
        assertTrue(t.scale in 0.2..2.5)
        assertEquals(4.0, MindmapLayout.zoomIn(10.0), 0.001)
        assertEquals(0.2, MindmapLayout.zoomOut(0.01), 0.001)
        assertEquals(1.25, MindmapLayout.zoomIn(1.0), 0.001)
    }
}