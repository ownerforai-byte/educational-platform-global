package com.ravikisan.platform.compose.ui.components.chat

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.TextLayoutResult
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.drawText
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.dp
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.min

/**
 * Renders model-authored Mermaid diagrams (` ```mermaid ... ``` `) natively as
 * Compose vector graphics instead of printing raw code in Verner replies.
 *
 * Supports `graph`/`flowchart` (TD/TB/BT/LR/RL) with the common node shapes
 * (`[rect]`, `(round)`, `([stadium])`, `((circle))`, `{diamond}`, `[[subroutine]]`)
 * and arrows (`-->`, `---`, `-.->`, `==>`, with optional `|label|`). Any other
 * Mermaid kind (sequence / mindmap / class / state) or an unparseable source
 * degrades to a readable arrow-line card — never a monospace code dump.
 */

enum class MermaidShape { BOX, ROUND, STADIUM, CIRCLE, DIAMOND, SUBROUTINE }

data class MermaidNode(val id: String, val label: String, val shape: MermaidShape = MermaidShape.BOX)

data class MermaidEdge(val from: String, val to: String, val label: String = "")

data class MermaidGraph(
    val direction: String,
    val nodes: List<MermaidNode>,
    val edges: List<MermaidEdge>,
)

private val MERMAID_HEADER = Regex("^(graph|flowchart)\\s+(\\w+)\\s*;?\\s*$", RegexOption.IGNORE_CASE)
private val MERMAID_ARROW = Regex("\\s*(-->|---|-\\.->|==>)\\s*(?:\\|([^|]*)\\||\\s*([^|\\s-][^|]*?)\\s*(?=-->|---|-\\.->|==>))?")
private val MERMAID_SKIP_LINE = Regex("^(subgraph\\b.*|end\\s*;?|direction\\s+\\w+.*|classDef\\b.*|class\\b.*|style\\b.*|linkStyle\\b.*|click\\b.*)$", RegexOption.IGNORE_CASE)

internal fun parseMermaidFlowchart(source: String): MermaidGraph? {
    val rawLines = source.replace("\r\n", "\n").split("\n")
        .map { it.trim() }
        .filter { it.isNotEmpty() && !it.startsWith("%%") }
    if (rawLines.isEmpty()) return null
    val header = MERMAID_HEADER.matchEntire(rawLines.first()) ?: return null
    val direction = header.groupValues[2].uppercase()

    val nodes = LinkedHashMap<String, MermaidNode>()
    val edges = mutableListOf<MermaidEdge>()

    fun nodeFor(token: String): MermaidNode? {
        val parsed = parseMermaidNodeToken(token) ?: return null
        val existing = nodes[parsed.id]
        if (existing == null || (existing.label == existing.id && parsed.label != parsed.id)) {
            nodes[parsed.id] = parsed
        }
        return nodes[parsed.id]
    }

    val statements = rawLines.drop(1).flatMap { it.split(";") }.map { it.trim() }.filter { it.isNotEmpty() }
    for (statement in statements) {
        if (MERMAID_SKIP_LINE.matches(statement)) continue
        val arrows = MERMAID_ARROW.findAll(statement).toList()
        if (arrows.isEmpty()) {
            nodeFor(statement)
            continue
        }
        val parts = mutableListOf<String>()
        var cursor = 0
        for (m in arrows) {
            parts.add(statement.substring(cursor, m.range.first))
            cursor = m.range.last + 1
        }
        parts.add(statement.substring(cursor))
        if (parts.size != arrows.size + 1) continue
        var previous: MermaidNode? = null
        for ((index, part) in parts.withIndex()) {
            val node = nodeFor(part.trim()) ?: run {
                previous = null
                null
            } ?: continue
            if (previous != null) {
                val arrow = arrows[index - 1]
                val edgeLabel = (arrow.groupValues[2].ifBlank { arrow.groupValues[3] }).trim().trim('"')
                if (previous.id != node.id || edgeLabel.isNotEmpty()) {
                    edges.add(MermaidEdge(previous.id, node.id, edgeLabel))
                }
            }
            previous = node
        }
    }
    if (nodes.isEmpty()) return null
    return MermaidGraph(direction = direction, nodes = nodes.values.toList(), edges = edges)
}

private fun parseMermaidNodeToken(raw: String): MermaidNode? {
    var token = raw.trim()
    if (token.isEmpty()) return null
    // Drop an inline `:::className` style suffix mermaid allows.
    val styleIdx = token.indexOf(":::")
    if (styleIdx > 0) token = token.substring(0, styleIdx).trim()
    val idEnd = token.indexOfFirst { !(it.isLetterOrDigit() || it == '_' || it == '-') }
    if (idEnd == 0) return null
    val id = if (idEnd < 0) token else token.substring(0, idEnd)
    val rest = if (idEnd < 0) "" else token.substring(idEnd).trim()
    if (rest.isEmpty()) return MermaidNode(id, id)
    val (shape, rawLabel) = when {
        rest.startsWith("[[") && rest.endsWith("]]") -> MermaidShape.SUBROUTINE to rest.substring(2, rest.length - 2)
        rest.startsWith("((") && rest.endsWith("))") -> MermaidShape.CIRCLE to rest.substring(2, rest.length - 2)
        rest.startsWith("([") && rest.endsWith("])") -> MermaidShape.STADIUM to rest.substring(2, rest.length - 2)
        rest.startsWith("[") && rest.endsWith("]") -> MermaidShape.BOX to rest.substring(1, rest.length - 1)
        rest.startsWith("(") && rest.endsWith(")") -> MermaidShape.ROUND to rest.substring(1, rest.length - 1)
        rest.startsWith("{") && rest.endsWith("}") -> MermaidShape.DIAMOND to rest.substring(1, rest.length - 1)
        rest.startsWith(">") && rest.endsWith("]") -> MermaidShape.BOX to rest.substring(1, rest.length - 1)
        else -> return null
    }
    val label = rawLabel.trim().trim('"')
        .replace("<br/>", "\n", ignoreCase = true)
        .replace("<br>", "\n", ignoreCase = true)
        .replace(Regex("[ \\t]+"), " ")
        .trim()
        .ifEmpty { id }
    return MermaidNode(id, label, shape)
}

private data class PositionedNode(
    val node: MermaidNode,
    val x: Float,
    val y: Float,
    val w: Float,
    val h: Float,
    val text: TextLayoutResult,
)

private data class MermaidLayout(
    val width: Float,
    val height: Float,
    val nodes: List<PositionedNode>,
    val nodeIndex: Map<String, Int>,
    val edges: List<MermaidEdge>,
)

private fun buildMermaidLayout(
    graph: MermaidGraph,
    measure: (MermaidNode) -> TextLayoutResult,
    padH: Float,
    padV: Float,
    layerGap: Float,
    nodeGap: Float,
    minNodeH: Float,
    minNodeW: Float,
): MermaidLayout {
    val ranks = LinkedHashMap<String, Int>()
    graph.nodes.forEach { ranks[it.id] = 0 }
    // Longest-path layering, bounded by node count so cycles stay finite.
    repeat(graph.nodes.size.coerceAtMost(80)) {
        var changed = false
        for (edge in graph.edges) {
            val from = ranks[edge.from] ?: continue
            val to = ranks[edge.to] ?: continue
            if (to < from + 1) {
                ranks[edge.to] = from + 1
                changed = true
            }
        }
        if (!changed) return@repeat
    }
    val layers = ranks.entries.groupBy({ it.value }, { it.key }).toSortedMap()
    val vertical = graph.direction !in setOf("LR", "RL")
    val reverse = graph.direction in setOf("BT", "RL")
    val layerKeys = if (reverse) layers.keys.sortedDescending() else layers.keys.sorted()
    val measured = graph.nodes.associate { node ->
        val layout = measure(node)
        val w = max(layout.size.width + padH * 2f, minNodeW)
        val h = max(layout.size.height + padV * 2f, minNodeH)
        val extraW = if (node.shape == MermaidShape.DIAMOND) w * 0.28f else 0f
        val extraH = if (node.shape == MermaidShape.DIAMOND) h * 0.25f else 0f
        node.id to Triple(layout, w + extraW, h + extraH)
    }
    val nodeById = graph.nodes.associateBy { it.id }

    val positioned = mutableListOf<PositionedNode>()
    var totalWidth: Float
    var totalHeight: Float

    if (vertical) {
        totalWidth = layerKeys.maxOfOrNull { key ->
            val ids = layers[key].orEmpty()
            ids.sumOf { (measured[it]?.second ?: 0f).toDouble() }.toFloat() + nodeGap * (ids.size - 1).coerceAtLeast(0)
        } ?: 0f
        var y = 0f
        for (key in layerKeys) {
            val ids = layers[key].orEmpty()
            val rowW = ids.sumOf { (measured[it]?.second ?: 0f).toDouble() }.toFloat() + nodeGap * (ids.size - 1).coerceAtLeast(0)
            val rowH = ids.maxOfOrNull { measured[it]?.third ?: 0f } ?: 0f
            var x = (totalWidth - rowW) / 2f
            for (id in ids) {
                val (layout, w, h) = measured.getValue(id)
                positioned.add(PositionedNode(nodeById.getValue(id), x, y + (rowH - h) / 2f, w, h, layout))
                x += w + nodeGap
            }
            y += rowH + layerGap
        }
        totalHeight = (y - layerGap).coerceAtLeast(0f)
    } else {
        totalHeight = layerKeys.maxOfOrNull { key ->
            val ids = layers[key].orEmpty()
            ids.sumOf { (measured[it]?.third ?: 0f).toDouble() }.toFloat() + nodeGap * (ids.size - 1).coerceAtLeast(0)
        } ?: 0f
        var x = 0f
        for (key in layerKeys) {
            val ids = layers[key].orEmpty()
            val colH = ids.sumOf { (measured[it]?.third ?: 0f).toDouble() }.toFloat() + nodeGap * (ids.size - 1).coerceAtLeast(0)
            val colW = ids.maxOfOrNull { measured[it]?.second ?: 0f } ?: 0f
            var y = (totalHeight - colH) / 2f
            for (id in ids) {
                val (layout, w, h) = measured.getValue(id)
                positioned.add(PositionedNode(nodeById.getValue(id), x + (colW - w) / 2f, y, w, h, layout))
                y += h + nodeGap
            }
            x += colW + layerGap
        }
        totalWidth = (x - layerGap).coerceAtLeast(0f)
    }

    val nodeIndex = positioned.withIndex().associate { it.value.node.id to it.index }
    val edges = graph.edges.filter { it.from in nodeIndex && it.to in nodeIndex }
    return MermaidLayout(
        width = totalWidth.coerceAtLeast(1f),
        height = totalHeight.coerceAtLeast(1f),
        nodes = positioned,
        nodeIndex = nodeIndex,
        edges = edges,
    )
}

@Composable
fun MermaidDiagram(source: String, modifier: Modifier = Modifier) {
    val graph = remember(source) { parseMermaidFlowchart(source) }
    if (graph == null || graph.nodes.isEmpty() || graph.nodes.size > 80) {
        ReadableDiagramFallback(source, modifier)
        return
    }
    val density = LocalDensity.current
    val textMeasurer = rememberTextMeasurer()
    val nodeStyle = MaterialTheme.typography.labelMedium.copy(
        color = MaterialTheme.colorScheme.onSurface,
        fontWeight = FontWeight.SemiBold,
    )
    val edgeStyle = MaterialTheme.typography.labelSmall.copy(
        color = MaterialTheme.colorScheme.onSurfaceVariant,
        fontWeight = FontWeight.Medium,
    )
    val boxFill = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.55f)
    val boxStroke = MaterialTheme.colorScheme.outlineVariant
    val edgeColor = MaterialTheme.colorScheme.onSurfaceVariant
    val accent = MaterialTheme.colorScheme.primary
    val edgeLabelBg = MaterialTheme.colorScheme.surface

    val padH = with(density) { 14.dp.toPx() }
    val padV = with(density) { 10.dp.toPx() }
    val layerGap = with(density) { 56.dp.toPx() }
    val nodeGap = with(density) { 18.dp.toPx() }
    val minNodeH = with(density) { 40.dp.toPx() }
    val minNodeW = with(density) { 72.dp.toPx() }
    val maxTextW = with(density) { 170.dp.toPx() }.toInt()

    val layout = remember(graph, nodeStyle, textMeasurer, padH, padV, layerGap, nodeGap, minNodeH, minNodeW, maxTextW) {
        buildMermaidLayout(
            graph = graph,
            measure = { node ->
                textMeasurer.measure(
                    text = AnnotatedString(node.label),
                    style = nodeStyle,
                    constraints = Constraints(maxWidth = maxTextW),
                )
            },
            padH = padH,
            padV = padV,
            layerGap = layerGap,
            nodeGap = nodeGap,
            minNodeH = minNodeH,
            minNodeW = minNodeW,
        )
    }

    val widthDp = with(density) { layout.width.toDp() }
    val heightDp = with(density) { layout.height.toDp() }
    Box(
        modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(12.dp))
            .border(1.dp, MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.7f), RoundedCornerShape(12.dp))
            .background(MaterialTheme.colorScheme.surface)
            .horizontalScroll(rememberScrollState())
            .padding(8.dp),
    ) {
        Canvas(Modifier.width(widthDp).height(heightDp)) {
            // Edges first so nodes paint over their ends.
            for (edge in layout.edges) {
                val from = layout.nodes[layout.nodeIndex.getValue(edge.from)]
                val to = layout.nodes[layout.nodeIndex.getValue(edge.to)]
                val fromCenter = Offset(from.x + from.w / 2f, from.y + from.h / 2f)
                val toCenter = Offset(to.x + to.w / 2f, to.y + to.h / 2f)
                val dx = toCenter.x - fromCenter.x
                val dy = toCenter.y - fromCenter.y
                val start = rectEdgePoint(fromCenter, from.w, from.h, dx, dy)
                val end = rectEdgePoint(toCenter, to.w, to.h, -dx, -dy)
                drawLine(color = edgeColor.copy(alpha = 0.75f), start = start, end = end, strokeWidth = 1.6.dp.toPx())
                drawArrowHead(end = end, from = start, color = edgeColor.copy(alpha = 0.85f), sizePx = 9.dp.toPx())
                if (edge.label.isNotBlank()) {
                    val measured = textMeasurer.measure(AnnotatedString(edge.label), style = edgeStyle, constraints = Constraints(maxWidth = maxTextW))
                    val mid = Offset((start.x + end.x) / 2f, (start.y + end.y) / 2f)
                    val labelW = measured.size.width + 8.dp.toPx()
                    val labelH = measured.size.height + 4.dp.toPx()
                    val topLeft = Offset(mid.x - labelW / 2f, mid.y - labelH / 2f)
                    drawRoundRect(
                        color = edgeLabelBg,
                        topLeft = topLeft,
                        size = Size(labelW, labelH),
                        cornerRadius = CornerRadius(6.dp.toPx(), 6.dp.toPx()),
                    )
                    drawText(measured, topLeft = Offset(topLeft.x + 4.dp.toPx(), topLeft.y + 2.dp.toPx()))
                }
            }
            // Nodes.
            for (item in layout.nodes) {
                val stroke = Stroke(width = 1.4.dp.toPx())
                val radius = when (item.node.shape) {
                    MermaidShape.STADIUM, MermaidShape.ROUND -> item.h / 2f
                    else -> 10.dp.toPx()
                }
                when (item.node.shape) {
                    MermaidShape.DIAMOND -> {
                        val cx = item.x + item.w / 2f
                        val cy = item.y + item.h / 2f
                        val path = Path().apply {
                            moveTo(cx, item.y)
                            lineTo(item.x + item.w, cy)
                            lineTo(cx, item.y + item.h)
                            lineTo(item.x, cy)
                            close()
                        }
                        drawPath(path, color = boxFill)
                        drawPath(path, color = accent.copy(alpha = 0.8f), style = stroke)
                    }
                    MermaidShape.CIRCLE -> {
                        drawOval(
                            color = boxFill,
                            topLeft = Offset(item.x, item.y),
                            size = Size(item.w, item.h),
                        )
                        drawOval(
                            color = accent.copy(alpha = 0.8f),
                            topLeft = Offset(item.x, item.y),
                            size = Size(item.w, item.h),
                            style = stroke,
                        )
                    }
                    else -> {
                        drawRoundRect(
                            color = boxFill,
                            topLeft = Offset(item.x, item.y),
                            size = Size(item.w, item.h),
                            cornerRadius = CornerRadius(radius, radius),
                        )
                        drawRoundRect(
                            color = if (item.node.shape == MermaidShape.SUBROUTINE) accent.copy(alpha = 0.85f) else boxStroke,
                            topLeft = Offset(item.x, item.y),
                            size = Size(item.w, item.h),
                            cornerRadius = CornerRadius(radius, radius),
                            style = stroke,
                        )
                    }
                }
                drawText(
                    textLayoutResult = item.text,
                    topLeft = Offset(
                        item.x + (item.w - item.text.size.width) / 2f,
                        item.y + (item.h - item.text.size.height) / 2f,
                    ),
                )
            }
        }
    }
}

private fun rectEdgePoint(center: Offset, w: Float, h: Float, dx: Float, dy: Float): Offset {
    if (dx == 0f && dy == 0f) return center
    val halfW = w / 2f
    val halfH = h / 2f
    val scaleX = if (dx != 0f) halfW / abs(dx) else Float.MAX_VALUE
    val scaleY = if (dy != 0f) halfH / abs(dy) else Float.MAX_VALUE
    val scale = min(scaleX, scaleY)
    return Offset(center.x + dx * scale, center.y + dy * scale)
}

private fun androidx.compose.ui.graphics.drawscope.DrawScope.drawArrowHead(
    end: Offset,
    from: Offset,
    color: Color,
    sizePx: Float,
) {
    val dx = end.x - from.x
    val dy = end.y - from.y
    val len = kotlin.math.sqrt(dx * dx + dy * dy)
    if (len < 0.001f) return
    val ux = dx / len
    val uy = dy / len
    val base = Offset(end.x - ux * sizePx, end.y - uy * sizePx)
    val perpX = -uy
    val perpY = ux
    val half = sizePx * 0.45f
    val path = Path().apply {
        moveTo(end.x, end.y)
        lineTo(base.x + perpX * half, base.y + perpY * half)
        lineTo(base.x - perpX * half, base.y - perpY * half)
        close()
    }
    drawPath(path, color = color)
}

/** Mid-stream drawing fence indicator — never shows raw SVG/Mermaid source. */
@Composable
fun DiagramPendingNote(label: String = "Drawing diagram…", modifier: Modifier = Modifier) {
    Row(
        modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(12.dp))
            .background(MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.5f))
            .padding(horizontal = 12.dp, vertical = 10.dp),
        horizontalArrangement = Arrangement.spacedBy(8.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text("🎨", style = MaterialTheme.typography.bodyMedium)
        Text(
            label,
            style = MaterialTheme.typography.labelMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
    }
}

/**
 * Readable, non-code rendering for Mermaid kinds the native flowchart engine
 * does not draw (sequence / mindmap / class / state) or unparseable sources:
 * strips the fence keywords and turns arrows into plain `A → B: message` lines.
 */
@Composable
fun ReadableDiagramFallback(source: String, modifier: Modifier = Modifier) {
    val lines = remember(source) {
        source.replace("\r\n", "\n").split("\n")
            .map { it.trim() }
            .filter { it.isNotEmpty() && !it.startsWith("%%") && !it.startsWith("```") }
            .map { line ->
                line.replace(Regex("(-{1,2}>>?|->>|-->|->|-\\.->|==>|---|\\.->)"), " → ")
                    .replace(Regex("[ \\t]+"), " ")
                    .trim()
            }
            .filter { line ->
                val lower = line.lowercase()
                !MERMAID_HEADER.matches(line) &&
                    lower != "sequencediagram" &&
                    lower != "mindmap" &&
                    lower != "classdiagram" &&
                    lower != "statediagram" &&
                    lower != "statediagram-v2" &&
                    lower != "gantt" &&
                    lower != "pie" &&
                    lower != "journey" &&
                    lower != "end"
            }
            .take(30)
    }
    Column(
        modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(12.dp))
            .border(1.dp, MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.7f), RoundedCornerShape(12.dp))
            .background(MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.35f))
            .padding(12.dp),
        verticalArrangement = Arrangement.spacedBy(6.dp),
    ) {
        Text(
            "Diagram",
            style = MaterialTheme.typography.labelSmall,
            fontWeight = FontWeight.Bold,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
        if (lines.isEmpty()) {
            Text(
                "Diagram preview is not available for this figure.",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        } else {
            lines.forEach { line ->
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text(
                        "•",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                    Text(
                        line,
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurface,
                    )
                }
            }
        }
    }
}
