package com.ravikisan.platform.compose.ui.components.chat

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ravikisan.platform.compose.ui.theme.LocalRnDarkTheme
import com.ravikisan.platform.compose.ui.theme.LocalRnPalette
import com.ravikisan.platform.compose.ui.theme.RnAccent

/**
 * AI "classification tree & connected note cards" view — draws every AI reply
 * (Veer chat, AI tools, and Page Agent) as a space-filling 2D hierarchy of
 * compact cards joined by thin wires across arbitrary depth:
 *
 *   Head → 1, 2, 3, 4, 5… Primary → Secondary → Tertiary → Tetra → Penta+
 *
 * By default it dynamically packs sibling branches into space-filling horizontal
 * rows (no fixed column count, no dead empty space) and nests deeper levels
 * vertically or horizontally, with a 1-tap `↔ Wide` mindmap toggle on the Head
 * card to expand purely left-to-right.
 */
internal data class TreeNode(
    val title: String,
    val level: Int,
    val blocks: List<MdBlock>,
    val children: List<TreeNode>,
)

private class MutableNode(val title: String, val level: Int) {
    val blocks = mutableListOf<MdBlock>()
    val children = mutableListOf<MutableNode>()
    fun freeze(): TreeNode = TreeNode(title, level, blocks.toList(), children.map { it.freeze() })
}

private val BOLD_LABEL = Regex("""^\*\*([^*]{2,70})\*\*\s*[:：—–-]\s*(.+)$""")
private val BOLD_LABEL_INNER_COLON = Regex("""^\*\*([^*]{2,70}):\*\*\s*(.+)$""")
private val PLAIN_LABEL = Regex("""^([A-Za-z\u0900-\u097F][^:*\[\]]{1,44}):\s+(.+)$""")
private val INLINE_BOLD = Regex("""\*\*([^*]{2,48})\*\*""")
private val SENTENCE_BREAK = Regex("""(?<=[.!?;।])\s+(?=[A-Z*(\[\u0900-\u097F])""")

private const val DEFAULT_ROOT_TITLE = "Concept Map"

/** Splits a long prose passage into short note bullets (math-bearing text stays whole). */
internal fun splitIntoNotes(text: String): List<String> {
    val t = text.trim()
    if (t.isEmpty()) return emptyList()
    if (t.length < 110 || t.contains('$') || t.contains("\\(") || t.contains("\\[")) return listOf(t)
    val parts = t.split(SENTENCE_BREAK).map { it.trim() }.filter { it.isNotEmpty() }
    return if (parts.size >= 2) parts else listOf(t)
}

private fun labelOf(item: String): Pair<String, String>? {
    val trimmed = item.trim()
    BOLD_LABEL_INNER_COLON.find(trimmed)?.let { return it.groupValues[1].trim() to it.groupValues[2].trim() }
    BOLD_LABEL.find(trimmed)?.let { return it.groupValues[1].trim() to it.groupValues[2].trim() }
    PLAIN_LABEL.find(trimmed)?.let { m ->
        val label = m.groupValues[1].trim()
        if ("http" in label.lowercase() || label.contains('$')) return null
        return label to m.groupValues[2].trim()
    }
    return null
}

private fun concisePointTitle(text: String, index: Int): String {
    labelOf(text)?.let { return it.first }
    INLINE_BOLD.find(text)?.let { m ->
        return m.groupValues[1].trim()
    }
    val words = text.replace("*", "").trim().split(Regex("\\s+"))
        .filter { it.isNotBlank() && !it.startsWith("$") }
    return if (words.size >= 2) {
        words.take(4).joinToString(" ").trimEnd(',', '.', ':', ';')
    } else {
        "Point ${index + 1}"
    }
}

private fun appendNoteToNode(node: MutableNode, item: String, ordered: Boolean) {
    val last = node.blocks.lastOrNull()
    if (ordered && last is MdBlock.Numbers) {
        node.blocks[node.blocks.lastIndex] = last.copy(items = last.items + item)
    } else if (!ordered && last is MdBlock.Bullets) {
        node.blocks[node.blocks.lastIndex] = last.copy(items = last.items + item)
    } else if (ordered) {
        node.blocks.add(MdBlock.Numbers(listOf(item)))
    } else {
        node.blocks.add(MdBlock.Bullets(listOf(item)))
    }
}

private fun MdBlock.hasNestedIndents(): Boolean = when (this) {
    is MdBlock.Bullets -> indents.size == items.size && indents.distinct().size >= 2
    is MdBlock.Numbers -> indents.size == items.size && indents.distinct().size >= 2
    else -> false
}

/**
 * Expands an indented list (`indents` with >= 2 distinct levels) into an
 * arbitrarily deep tree (Primary → Secondary → Tertiary → Tetra → Penta…).
 */
private fun expandNestedList(
    parent: MutableNode,
    items: List<String>,
    indents: List<Int>,
    ordered: Boolean,
    baseLevel: Int,
) {
    val stack = ArrayDeque<Pair<Int, MutableNode>>().apply { addLast(-1 to parent) }
    var pointIndex = 0
    for (idx in items.indices) {
        val indent = indents.getOrElse(idx) { 0 }
        val item = items[idx]
        while (stack.size > 1 && stack.last().first >= indent) {
            stack.removeLast()
        }
        val currentParent = stack.last().second
        val hasMoreIndentedChild = idx + 1 < items.size && indents.getOrElse(idx + 1) { 0 } > indent
        val pair = labelOf(item)
        val becomesBranch = hasMoreIndentedChild || pair != null || currentParent === parent
        if (becomesBranch) {
            val branchTitle = pair?.first ?: concisePointTitle(item, pointIndex++)
            val node = MutableNode(branchTitle, baseLevel + stack.size - 1)
            if (pair != null && pair.second.isNotBlank()) {
                splitIntoNotes(pair.second).forEach { appendNoteToNode(node, it, ordered = false) }
            } else if (pair == null && (!hasMoreIndentedChild || item.trim() != branchTitle)) {
                appendNoteToNode(node, item, ordered = ordered)
            }
            currentParent.children.add(node)
            stack.addLast(indent to node)
        } else {
            appendNoteToNode(currentParent, item, ordered = ordered)
        }
    }
}

/**
 * Builds a hierarchical classification tree & connected note cards from parsed
 * markdown blocks. Supports heading levels 1..6+, indented nested lists of any
 * depth, labelled bullets, and multi-block prose. Returns null ONLY for trivial
 * 1-sentence short plain replies (< 110 chars with no headings/lists/tables).
 */
internal fun buildClassificationTree(blocks: List<MdBlock>, rootTitle: String? = null): TreeNode? {
    if (blocks.isEmpty()) return null
    val headings = blocks.filterIsInstance<MdBlock.Heading>()

    val minLevel = headings.minOfOrNull { it.level }
    val first = blocks.first()
    val openingRoot = first is MdBlock.Heading &&
        first.level == minLevel &&
        headings.count { it.level == minLevel } == 1

    val title = when {
        openingRoot -> (first as MdBlock.Heading).text
        !rootTitle.isNullOrBlank() -> rootTitle.trim()
        else -> DEFAULT_ROOT_TITLE
    }
    val root = MutableNode(title, 0)
    val body = if (openingRoot) blocks.drop(1) else blocks
    val branchHeadings = if (openingRoot) headings.size - 1 else headings.size

    // 1. Hierarchical heading skeleton (# Head -> ## Primary -> ### Secondary -> #### Tertiary -> ##### Tetra -> ###### Penta)
    if (branchHeadings >= 2) {
        val stack = ArrayDeque<MutableNode>().apply { addLast(root) }
        for (block in body) {
            when {
                block is MdBlock.Heading -> {
                    while (stack.size > 1 && stack.last().level >= block.level) stack.removeLast()
                    val node = MutableNode(block.text, block.level)
                    stack.last().children.add(node)
                    stack.addLast(node)
                }
                block is MdBlock.Bullets && block.hasNestedIndents() -> {
                    val current = stack.last()
                    expandNestedList(current, block.items, block.indents, ordered = false, baseLevel = current.level + 1)
                }
                block is MdBlock.Numbers && block.hasNestedIndents() -> {
                    val current = stack.last()
                    expandNestedList(current, block.items, block.indents, ordered = true, baseLevel = current.level + 1)
                }
                block !is MdBlock.Divider -> stack.last().blocks.add(block)
            }
        }
        return root.freeze()
    }

    // 1b. Multi-level indented bullet/numbered lists without multi-heading skeleton
    if (body.any { it.hasNestedIndents() }) {
        var currentHeading: MutableNode? = null
        for (block in body) {
            val target = currentHeading ?: root
            when {
                block is MdBlock.Heading -> {
                    val hNode = MutableNode(block.text, block.level)
                    root.children.add(hNode)
                    currentHeading = hNode
                }
                block is MdBlock.Bullets && block.hasNestedIndents() ->
                    expandNestedList(target, block.items, block.indents, ordered = false, baseLevel = target.level + 1)
                block is MdBlock.Numbers && block.hasNestedIndents() ->
                    expandNestedList(target, block.items, block.indents, ordered = true, baseLevel = target.level + 1)
                block is MdBlock.Bullets -> block.items.forEach { item ->
                    val pair = labelOf(item)
                    if (pair != null) {
                        val node = MutableNode(pair.first, target.level + 1)
                        node.blocks.add(MdBlock.Bullets(splitIntoNotes(pair.second)))
                        target.children.add(node)
                    } else {
                        appendNoteToNode(target, item, ordered = false)
                    }
                }
                block is MdBlock.Numbers -> block.items.forEach { item ->
                    val pair = labelOf(item)
                    if (pair != null) {
                        val node = MutableNode(pair.first, target.level + 1)
                        node.blocks.add(MdBlock.Bullets(splitIntoNotes(pair.second)))
                        target.children.add(node)
                    } else {
                        appendNoteToNode(target, item, ordered = true)
                    }
                }
                block !is MdBlock.Divider -> target.blocks.add(block)
            }
        }
        if (root.children.isNotEmpty() || root.blocks.isNotEmpty()) return root.freeze()
    }

    // 2. Labelled bullets (`**Term**: detail` / `Term: detail`) classify into branches.
    val labelled = body.sumOf { b ->
        when (b) {
            is MdBlock.Bullets -> b.items.count { labelOf(it) != null }
            is MdBlock.Numbers -> b.items.count { labelOf(it) != null }
            else -> 0
        }
    }
    if (labelled >= 2 || (branchHeadings == 1 && body.size >= 2)) {
        for (block in body) {
            val items = when (block) {
                is MdBlock.Bullets -> block.items
                is MdBlock.Numbers -> block.items
                else -> null
            }
            if (items == null) {
                if (block is MdBlock.Heading) {
                    root.children.add(MutableNode(block.text, block.level))
                } else if (block !is MdBlock.Divider) {
                    val target = root.children.lastOrNull() ?: root
                    target.blocks.add(block)
                }
                continue
            }
            val loose = mutableListOf<String>()
            for (item in items) {
                val pair = labelOf(item)
                if (pair == null) {
                    loose.add(item)
                } else {
                    val node = MutableNode(pair.first, 2)
                    node.blocks.add(MdBlock.Bullets(splitIntoNotes(pair.second)))
                    root.children.add(node)
                }
            }
            if (loose.isNotEmpty()) {
                val target = root.children.lastOrNull() ?: root
                target.blocks.add(MdBlock.Bullets(loose))
            }
        }
        if (root.children.isNotEmpty()) return root.freeze()
    }

    // 3. Unlabelled list items or multi-block / multi-sentence prose -> connected note branches
    val totalListItems = body.sumOf { b ->
        when (b) {
            is MdBlock.Bullets -> b.items.size
            is MdBlock.Numbers -> b.items.size
            else -> 0
        }
    }
    val nonDividerBlocks = body.filter { it !is MdBlock.Divider }
    val splitSentences = nonDividerBlocks.flatMap { b ->
        when (b) {
            is MdBlock.Para -> splitIntoNotes(b.text).map { MdBlock.Para(it) }
            else -> listOf(b)
        }
    }

    val hasClassifiableContent = openingRoot ||
        totalListItems >= 2 ||
        nonDividerBlocks.size >= 2 ||
        splitSentences.size >= 2

    if (!hasClassifiableContent) return null

    var pointIndex = 0
    nonDividerBlocks.forEach { block ->
        when (block) {
            is MdBlock.Bullets -> block.items.forEach { item ->
                val pair = labelOf(item)
                val branchTitle = pair?.first ?: concisePointTitle(item, pointIndex++)
                val detail = pair?.second ?: item
                val child = MutableNode(branchTitle, 2)
                child.blocks.add(MdBlock.Para(detail))
                root.children.add(child)
            }
            is MdBlock.Numbers -> block.items.forEachIndexed { idx, item ->
                val pair = labelOf(item)
                val branchTitle = pair?.first ?: "Step ${idx + 1}"
                val detail = pair?.second ?: item
                val child = MutableNode(branchTitle, 2)
                child.blocks.add(MdBlock.Para(detail))
                root.children.add(child)
            }
            is MdBlock.Para -> {
                val notes = splitIntoNotes(block.text)
                if (notes.size >= 2 && root.blocks.isEmpty() && root.children.isEmpty()) {
                    root.blocks.add(MdBlock.Para(notes.first()))
                    notes.drop(1).forEach { note ->
                        val child = MutableNode(concisePointTitle(note, pointIndex++), 2)
                        child.blocks.add(MdBlock.Para(note))
                        root.children.add(child)
                    }
                } else if (root.blocks.isEmpty() && nonDividerBlocks.size >= 2 && !openingRoot) {
                    root.blocks.add(block)
                } else {
                    val child = MutableNode(concisePointTitle(block.text, pointIndex++), 2)
                    child.blocks.add(block)
                    root.children.add(child)
                }
            }
            is MdBlock.Heading -> root.children.add(MutableNode(block.text, block.level))
            is MdBlock.Quote -> {
                val child = MutableNode("Key Insight", 2)
                child.blocks.add(block)
                root.children.add(child)
            }
            is MdBlock.Table -> {
                val child = MutableNode("Comparison Table", 2)
                child.blocks.add(block)
                root.children.add(child)
            }
            is MdBlock.Code -> {
                val child = MutableNode("Code / Snippet", 2)
                child.blocks.add(block)
                root.children.add(child)
            }
            is MdBlock.MathBlock -> {
                val child = MutableNode("Formula", 2)
                child.blocks.add(block)
                root.children.add(child)
            }
            is MdBlock.Flows -> {
                val child = MutableNode("Process Flow", 2)
                child.blocks.add(block)
                root.children.add(child)
            }
            is MdBlock.Image -> {
                val child = MutableNode(block.caption.ifBlank { "Visual Diagram" }, 2)
                child.blocks.add(block)
                root.children.add(child)
            }
            is MdBlock.Divider -> Unit
        }
    }

    return if (root.children.isNotEmpty() || root.blocks.isNotEmpty()) root.freeze() else null
}

// ── Dynamic Space-Filling Layout Geometry ───────────────────────────────────

private fun subtreeDepth(node: TreeNode): Int {
    if (node.children.isEmpty()) return 0
    return 1 + node.children.maxOf { subtreeDepth(it) }
}

private fun blockTextLength(block: MdBlock): Int = when (block) {
    is MdBlock.Para -> block.text.length
    is MdBlock.Bullets -> block.items.sumOf { it.length }
    is MdBlock.Numbers -> block.items.sumOf { it.length }
    is MdBlock.Quote -> block.text.length
    is MdBlock.Heading -> block.text.length
    is MdBlock.Code -> block.code.length
    is MdBlock.MathBlock -> block.latex.length
    else -> 40
}

/**
 * Computes relative horizontal weight (`1.0f..1.65f`) for siblings sharing a row
 * so denser branches claim proportionally more space.
 */
internal fun cardWeight(node: TreeNode): Float {
    val chars = node.title.length + node.blocks.sumOf { blockTextLength(it) }
    val densityBoost = (chars / 220f).coerceIn(0f, 0.35f)
    val childBoost = if (node.children.isNotEmpty()) 0.3f else 0f
    return (1.0f + densityBoost + childBoost).coerceIn(1.0f, 1.65f)
}

/**
 * Estimates minimum comfortable card width in dp so content decides column
 * count rather than a fixed grid. Wide blocks (tables, code, flows, images,
 * display math) return +Infinity to receive a full-width row.
 */
internal fun minCardWidthDp(node: TreeNode, depth: Int): Float {
    val hasWideBlock = node.blocks.any {
        it is MdBlock.Table ||
            it is MdBlock.Code ||
            it is MdBlock.Flows ||
            it is MdBlock.Image ||
            it is MdBlock.MathBlock
    }
    if (hasWideBlock) return Float.POSITIVE_INFINITY
    if (node.children.size >= 3 || subtreeDepth(node) >= 2) return 165f
    return when {
        depth <= 1 -> 128f
        depth == 2 -> 114f
        else -> 104f
    }
}

/**
 * Greedily packs sibling indices into dynamic horizontal rows that fit inside
 * [availableWidthDp]. Every returned row fills 100% of available width via
 * weighted Flex (`Modifier.weight`), leaving zero dead empty slots.
 */
internal fun packIntoSpaceFillingRows(
    children: List<TreeNode>,
    availableWidthDp: Float,
    depth: Int,
    gapDp: Float = 6f,
): List<List<Int>> {
    if (children.isEmpty()) return emptyList()
    val rows = mutableListOf<List<Int>>()
    val current = mutableListOf<Int>()
    var usedWidth = 0f

    for (i in children.indices) {
        val minW = minCardWidthDp(children[i], depth)
        if (minW == Float.POSITIVE_INFINITY) {
            if (current.isNotEmpty()) {
                rows.add(current.toList())
                current.clear()
                usedWidth = 0f
            }
            rows.add(listOf(i))
            continue
        }
        val needed = if (current.isEmpty()) minW else usedWidth + gapDp + minW
        if (current.isNotEmpty() && needed > availableWidthDp) {
            rows.add(current.toList())
            current.clear()
            usedWidth = 0f
        }
        usedWidth = if (current.isEmpty()) minW else usedWidth + gapDp + minW
        current.add(i)
    }
    if (current.isNotEmpty()) {
        rows.add(current.toList())
    }
    return rows
}

// ── Rendering ───────────────────────────────────────────────────────────────

private val WIRE_WIDTH = 0.9.dp
private val TRUNK_INSET = 8.dp
private val ELBOW_WIDTH = 10.dp
private val ROW_GAP = 6.dp
private val BRANCH_GAP = 6.dp
private const val ROW_GAP_DP = 6f

@Composable
private fun noteStyle(depth: Int): TextStyle = MaterialTheme.typography.bodySmall.copy(
    fontSize = if (depth >= 3) 9.sp else 9.5.sp,
    lineHeight = if (depth >= 3) 12.sp else 12.5.sp,
)

@Composable
private fun treeRootAccent(): Color = MaterialTheme.colorScheme.primary

@Composable
private fun treeBranchAccents(): List<Color> = if (LocalRnDarkTheme.current) {
    listOf(
        RnAccent.skyDark,
        RnAccent.emeraldDark,
        RnAccent.violetDark,
        RnAccent.amberDark,
        RnAccent.roseDark,
        RnAccent.indigoDark,
    )
} else {
    listOf(
        RnAccent.sky,
        RnAccent.emerald,
        RnAccent.violet,
        RnAccent.amber,
        RnAccent.rose,
        RnAccent.indigo,
    )
}

@Composable
internal fun ClassificationTree(root: TreeNode, modifier: Modifier = Modifier) {
    var wideHorizontal by rememberSaveable(root.title) { mutableStateOf(false) }
    val rootAccent = treeRootAccent()
    val branchAccents = treeBranchAccents()
    BoxWithConstraints(modifier.fillMaxWidth()) {
        val availDp = maxWidth.value.coerceAtLeast(160f)
        if (!wideHorizontal) {
            AdaptiveTreeBranch(
                node = root,
                depth = 0,
                branchNumber = "",
                accent = rootAccent,
                branchAccents = branchAccents,
                availableWidthDp = availDp,
                path = "0",
                isRoot = true,
                wideHorizontal = false,
                onToggleLayout = { wideHorizontal = true },
            )
        } else {
            Box(
                Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState()),
            ) {
                HorizontalMindmapBranch(
                    node = root,
                    depth = 0,
                    branchNumber = "",
                    accent = rootAccent,
                    branchAccents = branchAccents,
                    path = "0",
                    isRoot = true,
                    wideHorizontal = true,
                    onToggleLayout = { wideHorizontal = false },
                )
            }
        }
    }
}

@Composable
private fun AdaptiveTreeBranch(
    node: TreeNode,
    depth: Int,
    branchNumber: String,
    accent: Color,
    branchAccents: List<Color>,
    availableWidthDp: Float,
    path: String,
    isRoot: Boolean = false,
    wideHorizontal: Boolean = false,
    onToggleLayout: (() -> Unit)? = null,
) {
    var expanded by rememberSaveable(path) { mutableStateOf(true) }
    val wire = accent.copy(alpha = 0.42f)

    Column(Modifier.fillMaxWidth()) {
        TreeCard(
            node = node,
            depth = depth,
            branchNumber = branchNumber,
            accent = accent,
            expanded = expanded,
            onToggle = { expanded = !expanded },
            showLayoutToggle = isRoot && node.children.isNotEmpty(),
            wideHorizontal = wideHorizontal,
            onToggleLayout = onToggleLayout,
            cardModifier = Modifier.fillMaxWidth(),
        )

        if (expanded && node.children.isNotEmpty()) {
            val childDepth = depth + 1
            val directRowCap = remember(node.children, availableWidthDp, childDepth) {
                packIntoSpaceFillingRows(node.children, availableWidthDp, childDepth, ROW_GAP_DP)
            }

            if (directRowCap.size == 1 && directRowCap[0].size >= 2) {
                // Single horizontal row directly under the parent card: centered top bus wire
                val row = directRowCap[0]
                val weights = remember(row, node.children) { row.map { cardWeight(node.children[it]) } }
                val sumW = weights.sum().coerceAtLeast(1f)
                val usableDp = (availableWidthDp - ROW_GAP_DP * (row.size - 1)).coerceAtLeast(120f)

                TopBusConnector(
                    weights = weights,
                    wireColor = wire,
                    dotColor = accent,
                    modifier = Modifier.fillMaxWidth().height(12.dp),
                )
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(ROW_GAP),
                    verticalAlignment = Alignment.Top,
                ) {
                    row.forEachIndexed { colIdx, childIdx ->
                        val child = node.children[childIdx]
                        val w = weights[colIdx]
                        val childNum = childNumber(branchNumber, childIdx)
                        val childAccent = if (depth == 0) branchAccents[childIdx % branchAccents.size] else accent
                        val childAvail = (usableDp * (w / sumW)).coerceAtLeast(96f)
                        Box(Modifier.weight(w)) {
                            AdaptiveTreeBranch(
                                node = child,
                                depth = childDepth,
                                branchNumber = childNum,
                                accent = childAccent,
                                branchAccents = branchAccents,
                                availableWidthDp = childAvail,
                                path = "$path.$childIdx",
                            )
                        }
                    }
                }
            } else {
                // Multi-row or single-column: continuous thin left trunk tapping into space-filling rows
                val trunkAvailDp = (availableWidthDp - TRUNK_INSET.value - ELBOW_WIDTH.value - 2f).coerceAtLeast(110f)
                val rows = remember(node.children, trunkAvailDp, childDepth) {
                    packIntoSpaceFillingRows(node.children, trunkAvailDp, childDepth, ROW_GAP_DP)
                }
                Column(
                    Modifier
                        .fillMaxWidth()
                        .padding(start = TRUNK_INSET),
                ) {
                    rows.forEachIndexed { rIdx, row ->
                        val isLastRow = rIdx == rows.lastIndex
                        val isMultiCardRow = row.size >= 2
                        val elbowYDp = if (isMultiCardRow) 6f else 16f

                        Box(
                            Modifier
                                .fillMaxWidth()
                                .drawBehind {
                                    val stroke = WIRE_WIDTH.toPx()
                                    val x = stroke / 2f + 1.dp.toPx()
                                    val elbowY = (elbowYDp + BRANCH_GAP.value).dp.toPx()
                                    val endX = ELBOW_WIDTH.toPx()
                                    drawLine(
                                        color = wire,
                                        start = Offset(x, 0f),
                                        end = Offset(x, if (isLastRow) elbowY else size.height),
                                        strokeWidth = stroke,
                                    )
                                    drawLine(
                                        color = wire,
                                        start = Offset(x, elbowY),
                                        end = Offset(endX, elbowY),
                                        strokeWidth = stroke,
                                    )
                                    if (!isMultiCardRow) {
                                        drawCircle(
                                            color = accent.copy(alpha = 0.25f),
                                            radius = 3.5.dp.toPx(),
                                            center = Offset(endX, elbowY),
                                        )
                                        drawCircle(
                                            color = accent,
                                            radius = 2.dp.toPx(),
                                            center = Offset(endX, elbowY),
                                        )
                                    }
                                }
                                .padding(start = ELBOW_WIDTH + 2.dp, top = BRANCH_GAP),
                        ) {
                            if (!isMultiCardRow) {
                                val childIdx = row[0]
                                val childAccent = if (depth == 0) branchAccents[childIdx % branchAccents.size] else accent
                                AdaptiveTreeBranch(
                                    node = node.children[childIdx],
                                    depth = childDepth,
                                    branchNumber = childNumber(branchNumber, childIdx),
                                    accent = childAccent,
                                    branchAccents = branchAccents,
                                    availableWidthDp = trunkAvailDp,
                                    path = "$path.$childIdx",
                                )
                            } else {
                                val weights = remember(row, node.children) { row.map { cardWeight(node.children[it]) } }
                                val sumW = weights.sum().coerceAtLeast(1f)
                                val usableDp = (trunkAvailDp - ROW_GAP_DP * (row.size - 1)).coerceAtLeast(100f)
                                Column(Modifier.fillMaxWidth()) {
                                    RowTopBusConnector(
                                        weights = weights,
                                        wireColor = wire,
                                        dotColor = accent,
                                        modifier = Modifier.fillMaxWidth().height(10.dp),
                                    )
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.spacedBy(ROW_GAP),
                                        verticalAlignment = Alignment.Top,
                                    ) {
                                        row.forEachIndexed { colIdx, childIdx ->
                                            val w = weights[colIdx]
                                            val childAccent = if (depth == 0) branchAccents[childIdx % branchAccents.size] else accent
                                            val childAvail = (usableDp * (w / sumW)).coerceAtLeast(88f)
                                            Box(Modifier.weight(w)) {
                                                AdaptiveTreeBranch(
                                                    node = node.children[childIdx],
                                                    depth = childDepth,
                                                    branchNumber = childNumber(branchNumber, childIdx),
                                                    accent = childAccent,
                                                    branchAccents = branchAccents,
                                                    availableWidthDp = childAvail,
                                                    path = "$path.$childIdx",
                                                )
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

/**
 * Pure left-to-right horizontal classification tree (Head → Primary → Secondary →
 * Tertiary → Tetra → Penta…) for wide inspection inside a horizontal scroller.
 */
@Composable
private fun HorizontalMindmapBranch(
    node: TreeNode,
    depth: Int,
    branchNumber: String,
    accent: Color,
    branchAccents: List<Color>,
    path: String,
    isRoot: Boolean = false,
    wideHorizontal: Boolean = true,
    onToggleLayout: (() -> Unit)? = null,
) {
    var expanded by rememberSaveable("$path:wide") { mutableStateOf(true) }
    val wire = accent.copy(alpha = 0.45f)

    Row(verticalAlignment = Alignment.CenterVertically) {
        TreeCard(
            node = node,
            depth = depth,
            branchNumber = branchNumber,
            accent = accent,
            expanded = expanded,
            onToggle = { expanded = !expanded },
            showLayoutToggle = isRoot && node.children.isNotEmpty(),
            wideHorizontal = wideHorizontal,
            onToggleLayout = onToggleLayout,
            cardModifier = Modifier.widthIn(min = 132.dp, max = 196.dp),
        )

        if (expanded && node.children.isNotEmpty()) {
            // Horizontal stem from parent card right edge to the child bus
            Spacer(
                Modifier
                    .width(10.dp)
                    .height(12.dp)
                    .drawBehind {
                        val y = size.height / 2f
                        drawLine(
                            color = wire,
                            start = Offset(0f, y),
                            end = Offset(size.width, y),
                            strokeWidth = WIRE_WIDTH.toPx(),
                        )
                    },
            )

            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                node.children.forEachIndexed { idx, child ->
                    val isFirst = idx == 0
                    val isLast = idx == node.children.lastIndex
                    Box(
                        Modifier
                            .drawBehind {
                                val stroke = WIRE_WIDTH.toPx()
                                val x = stroke / 2f
                                val midY = size.height / 2f
                                val gapHalf = 3.dp.toPx()
                                val topY = if (isFirst) midY else -gapHalf
                                val botY = if (isLast) midY else size.height + gapHalf
                                if (topY != botY) {
                                    drawLine(
                                        color = wire,
                                        start = Offset(x, topY),
                                        end = Offset(x, botY),
                                        strokeWidth = stroke,
                                    )
                                }
                                val endX = 10.dp.toPx()
                                drawLine(
                                    color = wire,
                                    start = Offset(x, midY),
                                    end = Offset(endX, midY),
                                    strokeWidth = stroke,
                                )
                                drawCircle(
                                    color = accent,
                                    radius = 2.dp.toPx(),
                                    center = Offset(endX, midY),
                                )
                            }
                            .padding(start = 10.dp),
                    ) {
                        val childAccent = if (depth == 0) branchAccents[idx % branchAccents.size] else accent
                        HorizontalMindmapBranch(
                            node = child,
                            depth = depth + 1,
                            branchNumber = childNumber(branchNumber, idx),
                            accent = childAccent,
                            branchAccents = branchAccents,
                            path = "$path.$idx",
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun TopBusConnector(
    weights: List<Float>,
    wireColor: Color,
    dotColor: Color,
    modifier: Modifier = Modifier,
) {
    Spacer(
        modifier.drawBehind {
            val stroke = WIRE_WIDTH.toPx()
            val gapPx = ROW_GAP.toPx()
            val centers = computeRowCenters(size.width, gapPx, weights)
            if (centers.isEmpty()) return@drawBehind
            val parentX = size.width / 2f
            val midY = size.height * 0.48f
            drawLine(wireColor, Offset(parentX, 0f), Offset(parentX, midY), strokeWidth = stroke)
            val leftX = minOf(parentX, centers.first())
            val rightX = maxOf(parentX, centers.last())
            drawLine(wireColor, Offset(leftX, midY), Offset(rightX, midY), strokeWidth = stroke)
            centers.forEach { cx ->
                drawLine(wireColor, Offset(cx, midY), Offset(cx, size.height), strokeWidth = stroke)
                drawCircle(dotColor, radius = 2.dp.toPx(), center = Offset(cx, size.height - 2.dp.toPx()))
            }
        },
    )
}

@Composable
private fun RowTopBusConnector(
    weights: List<Float>,
    wireColor: Color,
    dotColor: Color,
    modifier: Modifier = Modifier,
) {
    Spacer(
        modifier.drawBehind {
            val stroke = WIRE_WIDTH.toPx()
            val gapPx = ROW_GAP.toPx()
            val centers = computeRowCenters(size.width, gapPx, weights)
            if (centers.isEmpty()) return@drawBehind
            val busY = size.height * 0.55f
            drawLine(wireColor, Offset(0f, busY), Offset(centers.last(), busY), strokeWidth = stroke)
            centers.forEach { cx ->
                drawLine(wireColor, Offset(cx, busY), Offset(cx, size.height), strokeWidth = stroke)
                drawCircle(dotColor, radius = 2.dp.toPx(), center = Offset(cx, size.height - 2.dp.toPx()))
            }
        },
    )
}

private fun computeRowCenters(totalWidth: Float, gapPx: Float, weights: List<Float>): List<Float> {
    if (weights.isEmpty()) return emptyList()
    val sumW = weights.sum().coerceAtLeast(1f)
    val usable = (totalWidth - gapPx * (weights.size - 1)).coerceAtLeast(0f)
    var cursor = 0f
    return weights.map { w ->
        val cardW = usable * (w / sumW)
        val center = cursor + cardW / 2f
        cursor += cardW + gapPx
        center
    }
}

private fun childNumber(parentNumber: String, index: Int): String =
    if (parentNumber.isBlank()) "${index + 1}" else "$parentNumber.${index + 1}"

@Composable
private fun TreeCard(
    node: TreeNode,
    depth: Int,
    branchNumber: String,
    accent: Color,
    expanded: Boolean,
    onToggle: () -> Unit,
    showLayoutToggle: Boolean = false,
    wideHorizontal: Boolean = false,
    onToggleLayout: (() -> Unit)? = null,
    cardModifier: Modifier = Modifier,
) {
    val colors = MaterialTheme.colorScheme
    val palette = LocalRnPalette.current
    val shape = RoundedCornerShape(if (depth == 0) 11.dp else 8.dp)
    val hasChildren = node.children.isNotEmpty()
    val cardBg = if (depth == 0) colors.surfaceVariant else colors.surface
    val borderCol = if (depth == 0) accent.copy(alpha = 0.48f) else accent.copy(alpha = 0.34f)
    val padH = if (depth >= 3) 6.dp else 7.dp
    val padV = if (depth >= 3) 4.dp else 5.dp

    Column(
        cardModifier
            .clip(shape)
            .border(
                width = if (depth == 0) 1.1.dp else 0.8.dp,
                color = borderCol,
                shape = shape,
            )
            .background(cardBg)
            .drawBehind {
                if (depth > 0) {
                    drawRect(
                        color = accent,
                        topLeft = Offset.Zero,
                        size = Size(2.dp.toPx(), size.height),
                    )
                }
            }
            .padding(
                start = if (depth > 0) padH + 2.dp else padH,
                end = padH,
                top = padV,
                bottom = padV,
            ),
        verticalArrangement = Arrangement.spacedBy(3.dp),
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .clickable(enabled = hasChildren, onClick = onToggle),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(4.dp),
        ) {
            if (branchNumber.isNotBlank()) {
                Text(
                    text = branchNumber,
                    fontSize = 8.5.sp,
                    lineHeight = 10.sp,
                    fontWeight = FontWeight.ExtraBold,
                    color = accent,
                    modifier = Modifier
                        .clip(RoundedCornerShape(4.dp))
                        .background(accent.copy(alpha = 0.13f))
                        .padding(horizontal = 4.dp, vertical = 1.dp),
                )
            } else {
                Box(
                    Modifier
                        .size(7.dp)
                        .clip(CircleShape)
                        .background(accent),
                )
            }
            ChatRichText(
                text = node.title,
                style = MaterialTheme.typography.labelSmall.copy(
                    fontSize = when {
                        depth == 0 -> 11.5.sp
                        depth <= 2 -> 10.5.sp
                        else -> 10.sp
                    },
                    lineHeight = if (depth == 0) 14.sp else 12.5.sp,
                    fontWeight = if (depth == 0) FontWeight.ExtraBold else FontWeight.Bold,
                ),
                color = colors.onSurface,
                modifier = Modifier.weight(1f),
            )
            if (showLayoutToggle && onToggleLayout != null) {
                Text(
                    text = if (wideHorizontal) "⊞ Fit" else "↔ Wide",
                    fontSize = 8.5.sp,
                    lineHeight = 10.sp,
                    fontWeight = FontWeight.Bold,
                    color = palette.termHighlightFg,
                    modifier = Modifier
                        .clip(CircleShape)
                        .background(palette.termHighlightBg)
                        .clickable(onClick = onToggleLayout)
                        .padding(horizontal = 5.dp, vertical = 1.5.dp),
                )
            }
            if (hasChildren) {
                Row(
                    modifier = Modifier
                        .clip(CircleShape)
                        .background(palette.termHighlightBg)
                        .padding(horizontal = 5.dp, vertical = 1.5.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(2.dp),
                ) {
                    Text(
                        text = if (depth == 0) "${node.children.size} branches" else "${node.children.size}",
                        fontSize = 8.5.sp,
                        lineHeight = 10.sp,
                        fontWeight = FontWeight.Bold,
                        color = palette.termHighlightFg,
                    )
                    Text(
                        text = if (expanded) "▾" else "▸",
                        fontSize = 8.5.sp,
                        lineHeight = 10.sp,
                        fontWeight = FontWeight.Bold,
                        color = palette.termHighlightFg,
                    )
                }
            }
        }
        node.blocks.forEach { block -> TreeNoteBlock(block, depth, accent) }
    }
}

@Composable
private fun TreeNoteBlock(block: MdBlock, depth: Int, accent: Color) {
    when (block) {
        is MdBlock.Bullets -> ConnectedNoteCardList(block.items, depth, accent, ordered = false)
        is MdBlock.Numbers -> ConnectedNoteCardList(block.items, depth, accent, ordered = true)
        is MdBlock.Para -> {
            val parts = splitIntoNotes(block.text)
            if (parts.size > 1) {
                ConnectedNoteCardList(parts, depth, accent, ordered = false)
            } else {
                ConnectedNoteCard(text = block.text, marker = null, depth = depth)
            }
        }
        is MdBlock.Quote -> ConnectedNoteCard(text = block.text, marker = "›", depth = depth)
        is MdBlock.Heading -> ChatRichText(
            text = block.text,
            style = noteStyle(depth).copy(fontWeight = FontWeight.Bold),
            color = accent,
        )
        is MdBlock.MathBlock -> ChatDisplayMathBlock(block.latex)
        is MdBlock.Table -> ChatTable(block.headers, block.rows)
        is MdBlock.Code -> ChatCodeBlock(block.code)
        is MdBlock.Image -> ChatImage(block)
        is MdBlock.Flows -> com.ravikisan.platform.compose.ui.components.common.FlowChainGroup(block.flows)
        is MdBlock.Divider -> Unit
    }
}

@Composable
private fun ConnectedNoteCardList(
    items: List<String>,
    depth: Int,
    accent: Color,
    ordered: Boolean,
) {
    val lineColor = accent.copy(alpha = 0.35f)
    Column(
        modifier = Modifier.fillMaxWidth(),
        verticalArrangement = Arrangement.spacedBy(3.5.dp),
    ) {
        items.forEachIndexed { idx, item ->
            val isLast = idx == items.lastIndex
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .drawBehind {
                        val nodeX = 3.5.dp.toPx()
                        val nodeY = 9.dp.toPx()
                        val stroke = 0.75.dp.toPx()
                        if (!isLast) {
                            drawLine(
                                color = lineColor,
                                start = Offset(nodeX, nodeY),
                                end = Offset(nodeX, size.height + 3.5.dp.toPx()),
                                strokeWidth = stroke,
                            )
                        }
                        if (idx > 0) {
                            drawLine(
                                color = lineColor,
                                start = Offset(nodeX, 0f),
                                end = Offset(nodeX, nodeY),
                                strokeWidth = stroke,
                            )
                        }
                        drawCircle(
                            color = accent,
                            radius = 2.dp.toPx(),
                            center = Offset(nodeX, nodeY),
                        )
                    }
                    .padding(start = 10.dp),
            ) {
                ConnectedNoteCard(
                    text = item,
                    marker = if (ordered) "${idx + 1}" else null,
                    depth = depth,
                )
            }
        }
    }
}

@Composable
private fun ConnectedNoteCard(
    text: String,
    marker: String?,
    depth: Int,
) {
    val style = noteStyle(depth)
    val colors = MaterialTheme.colorScheme
    val palette = LocalRnPalette.current
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(6.dp))
            .background(colors.surface)
            .border(0.7.dp, colors.outlineVariant, RoundedCornerShape(6.dp))
            .padding(horizontal = 6.dp, vertical = 3.5.dp),
        horizontalArrangement = Arrangement.spacedBy(4.dp),
        verticalAlignment = Alignment.Top,
    ) {
        if (!marker.isNullOrBlank()) {
            Box(
                modifier = Modifier
                    .padding(top = 1.dp)
                    .width(14.dp)
                    .clip(RoundedCornerShape(4.dp))
                    .background(palette.termHighlightBg),
                contentAlignment = Alignment.Center,
            ) {
                Text(
                    text = marker,
                    style = MaterialTheme.typography.labelSmall.copy(fontSize = 8.5.sp, fontWeight = FontWeight.Bold),
                    color = palette.termHighlightFg,
                )
            }
        }
        ChatRichText(
            text = text,
            style = style,
            color = colors.onSurface,
            highlightKeyTerms = true,
            termHighlightBackground = palette.termHighlightBg,
            termHighlightColor = palette.termHighlightFg,
            modifier = Modifier.weight(1f),
        )
    }
}
