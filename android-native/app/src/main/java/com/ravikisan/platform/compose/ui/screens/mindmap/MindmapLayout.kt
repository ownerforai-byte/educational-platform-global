package com.ravikisan.platform.compose.ui.screens.mindmap

import com.ravikisan.platform.compose.core.contract.MindmapNodeDto
import kotlin.math.max
import kotlin.math.min

/**
 * Client-side mind-map ASSEMBLY (Wave 3 cluster E) — a layout/render pass over
 * the PRE-BUILT tree from `GET /api/mobile/mindmaps/file`.
 *
 * Field-for-field port of the website's canvas layout
 * (`frontend/features/mindmap/components/mindmap-interface.tsx`): word-wrapped
 * labels, horizontal tree (child x = parent x + 220), branch isolation,
 * progressive disclosure (fold at depth), pan/zoom + fit-to-screen.
 *
 * This is NOT the syllabus tree builder (`topic-map-builder.ts`) — that
 * algorithm is deliberately NOT ported. The tree arrives pre-built; this only
 * positions, folds/unfolds and transforms it.
 */
object MindmapLayout {

    const val LINE_HEIGHT = 15.0
    const val ROOT_LINE_HEIGHT = 19.0
    const val CHILD_GAP = 14.0
    const val X_STEP = 220.0
    const val LEAF_PAD = 20.0
    const val ORIGIN_X = 60.0
    const val ORIGIN_Y = 40.0
    const val MIN_SCALE = 0.2
    const val MAX_SCALE = 4.0

    /** A positioned node. x/y/collapsed mutate during layout + fold/unfold. */
    data class LayoutNode(
        val id: String,
        val label: String,
        val lines: List<String>,
        val depth: Int,
        val branchIndex: Int,
        val parentId: String?,
        var x: Double,
        var y: Double,
        val w: Double,
        val h: Double,
        val children: List<LayoutNode>,
        var collapsed: Boolean,
    )

    data class Transform(val scale: Double, val offsetX: Double, val offsetY: Double)

    /** Wrap a label into readable lines (max 26 chars); every word is kept. */
    fun wrapLabel(label: String, maxChars: Int = 26): List<String> {
        val words = label.split(Regex("\\s+")).filter { it.isNotEmpty() }
        if (words.isEmpty()) return listOf(label)
        val lines = mutableListOf<String>()
        var cur = ""
        for (word in words) {
            val candidate = if (cur.isNotEmpty()) "$cur $word" else word
            if (cur.isNotEmpty() && candidate.length > maxChars) {
                lines.add(cur)
                cur = word
            } else {
                cur = candidate
            }
        }
        if (cur.isNotEmpty()) lines.add(cur)
        return lines
    }

    fun estimateNodeWidth(lines: List<String>): Double {
        val longest = lines.maxOfOrNull { it.length } ?: 0
        return max(140.0, min(320.0, longest * 7.4 + 36))
    }

    fun estimateNodeHeight(lines: List<String>, depth: Int): Double {
        val lineH = if (depth == 0) ROOT_LINE_HEIGHT else LINE_HEIGHT
        return lines.size * lineH + (if (depth == 0) 26 else 18)
    }

    /** Build the positioned tree with branch indexing + progressive disclosure. */
    fun buildLayoutTree(
        node: MindmapNodeDto,
        depth: Int,
        parentId: String?,
        branchIndex: Int,
        collapseAtDepth: Int,
    ): LayoutNode {
        val lines = wrapLabel(node.label)
        val w = estimateNodeWidth(lines)
        val h = estimateNodeHeight(lines, depth)
        val children = (node.children ?: emptyList()).mapIndexed { idx, child ->
            val childBranch = if (depth == 0) idx else branchIndex
            buildLayoutTree(child, depth + 1, node.id, childBranch, collapseAtDepth)
        }
        return LayoutNode(
            id = node.id, label = node.label, lines = lines, depth = depth,
            branchIndex = branchIndex, parentId = parentId, x = 0.0, y = 0.0,
            w = w, h = h, children = children, collapsed = depth >= collapseAtDepth,
        )
    }

    fun subtreeHeight(node: LayoutNode): Double {
        if (node.collapsed || node.children.isEmpty()) return node.h + LEAF_PAD
        return node.children.sumOf { subtreeHeight(it) } + (node.children.size - 1) * CHILD_GAP
    }

    /** Assign x/y top-down, then centre each parent on its children's span. */
    fun layoutTree(node: LayoutNode, x: Double, y: Double): LayoutNode {
        node.x = x
        node.y = y
        if (node.collapsed || node.children.isEmpty()) return node
        var curY = y
        for (child in node.children) {
            val ch = subtreeHeight(child)
            layoutTree(child, x + X_STEP, curY + ch / 2 - child.h / 2)
            curY += ch + CHILD_GAP
        }
        val totalH = node.children.sumOf { subtreeHeight(it) } + (node.children.size - 1) * CHILD_GAP
        node.y = y + totalH / 2 - node.h / 2
        return node
    }

    /** Build + position a tree opened to [expandDepth] (Int.MAX_VALUE = all). */
    fun build(root: MindmapNodeDto, expandDepth: Int): LayoutNode =
        layoutTree(buildLayoutTree(root, 0, null, -1, expandDepth), ORIGIN_X, ORIGIN_Y)

    /** Re-position after a fold/unfold toggle (positions depend on collapsed). */
    fun relayout(root: LayoutNode): LayoutNode = layoutTree(root, ORIGIN_X, ORIGIN_Y)

    /** Visible nodes only — a collapsed node hides its subtree. */
    fun visibleNodes(root: LayoutNode): List<LayoutNode> {
        val acc = mutableListOf<LayoutNode>()
        fun rec(n: LayoutNode) {
            acc.add(n)
            if (!n.collapsed) n.children.forEach { rec(it) }
        }
        rec(root)
        return acc
    }

    fun countVisible(root: LayoutNode): Int = visibleNodes(root).size

    /** Fold/unfold one node by id; returns true when found. Caller re-layouts. */
    fun toggleCollapsed(root: LayoutNode, id: String): Boolean {
        fun rec(n: LayoutNode): Boolean {
            if (n.id == id) {
                n.collapsed = !n.collapsed
                return true
            }
            return n.children.any { rec(it) }
        }
        return rec(root)
    }

    /** True fit-to-screen: shrink/centre the whole visible tree in the canvas. */
    fun fit(root: LayoutNode, canvasWidth: Double, canvasHeight: Double): Transform {
        val arr = visibleNodes(root)
        if (arr.isEmpty()) return Transform(1.0, 0.0, 0.0)
        val minX = arr.minOf { it.x }
        val minY = arr.minOf { it.y }
        val maxX = arr.maxOf { it.x + it.w }
        val maxY = arr.maxOf { it.y + it.h }
        val bw = max(1.0, maxX - minX)
        val bh = max(1.0, maxY - minY)
        val cw = if (canvasWidth > 0) canvasWidth else 920.0
        val ch = if (canvasHeight > 0) canvasHeight else 620.0
        val next = max(MIN_SCALE, min(2.5, min(cw / (bw + 80), ch / (bh + 80))))
        return Transform(
            scale = next,
            offsetX = (cw - bw * next) / 2 - minX * next,
            offsetY = (ch - bh * next) / 2 - minY * next,
        )
    }

    fun zoomIn(scale: Double): Double = min(scale * 1.25, MAX_SCALE)
    fun zoomOut(scale: Double): Double = max(scale / 1.25, MIN_SCALE)
}