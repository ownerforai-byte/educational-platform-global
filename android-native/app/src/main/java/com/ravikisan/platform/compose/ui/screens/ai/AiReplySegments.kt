package com.ravikisan.platform.compose.ui.screens.ai

/**
 * Reply shaping for the AI surfaces — a mechanical Kotlin port of the
 * website's PURE CLIENT string work (`frontend/lib/content/steps-blocks.ts`),
 * so a Verner answer reads the same on both platforms: ```steps fences become
 * numbered step cards, ```svg fences become figures, everything else is prose.
 * No prompt logic lives here — the server wrote the fences.
 */

data class AiStepCard(val title: String, val body: String)

sealed class AiReplySegment {
    data class Prose(val text: String) : AiReplySegment()
    data class Steps(val steps: List<AiStepCard>) : AiReplySegment()
    data class Figure(val caption: String, val svg: String) : AiReplySegment()

    /** Mid-stream drawing fence: show a placeholder, never the raw SVG code. */
    data class PendingFigure(val label: String = "Drawing diagram…") : AiReplySegment()
}

private val CARD_HEADING = Regex("^###\\s+(.+?)\\s*$")
private val STEPS_OPEN = Regex("^```steps\\b")
private val SVG_OPEN = Regex("^```svg\\b(.*)$")
private val FENCE_OPEN = Regex("^```\\S")
private val FENCE_CLOSE = Regex("^```\\s*$")

private val SVG_BLOCKED_BLOCK = Regex(
    "<\\s*(script|foreignObject|iframe|object|embed|style|image|use)\\b[\\s\\S]*?<\\s*/\\s*\\1\\s*>",
    RegexOption.IGNORE_CASE,
)
private val SVG_BLOCKED_SINGLE = Regex(
    "<\\s*(script|foreignObject|iframe|object|embed|style|image|use)\\b[^>]*/?>",
    RegexOption.IGNORE_CASE,
)
private val SVG_EVENT_ATTR = Regex(
    "\\son[a-zA-Z]+\\s*=\\s*(\"[^\"]*\"|'[^']*')",
    RegexOption.IGNORE_CASE,
)
private val SVG_NAMESPACE_DECL = Regex(
    "xmlns(:[a-zA-Z]+)?\\s*=\\s*[\"']http://www\\.w3\\.org/[^\"']*[\"']",
    RegexOption.IGNORE_CASE,
)
private val SVG_EXTERNAL_HREF = Regex(
    "(?:xlink:)?href\\s*=\\s*[\"']\\s*(?:https?:)?//[^\"']*[\"']",
    RegexOption.IGNORE_CASE,
)

/**
 * Sanitise one model-authored `<svg>` block for the JS-disabled WebView.
 *
 * AI diagrams routinely carry the standard `xmlns="http://www.w3.org/2000/svg"`
 * declaration, `<defs>`, gradients, markers and `url(#id)` paint references —
 * all harmless with JavaScript off and the exact things the old guard rejected,
 * which is why figures used to fall through and show raw code. This strips the
 * genuinely active/external constructs (scripts, foreignObject, styles, event
 * handlers, remote hrefs, data URIs) and returns null when nothing safe remains.
 */
fun sanitizeSvgForDisplay(raw: String): String? {
    var svg = raw.trim()
    val start = svg.indexOf("<svg", ignoreCase = true)
    val close = svg.lastIndexOf("</svg>", ignoreCase = true)
    if (start < 0 || close < start) return null
    svg = svg.substring(start, close + "</svg>".length)
    svg = SVG_BLOCKED_BLOCK.replace(svg, "")
    svg = SVG_BLOCKED_SINGLE.replace(svg, "")
    svg = SVG_EVENT_ATTR.replace(svg, "")
    svg = SVG_EXTERNAL_HREF.replace(svg, "")
    val withoutNamespaces = SVG_NAMESPACE_DECL.replace(svg, "")
    val lower = withoutNamespaces.lowercase()
    if (lower.contains("javascript:") || lower.contains("http://") || lower.contains("https://") || lower.contains("data:")) {
        return null
    }
    return svg.trim().takeIf { it.startsWith("<svg", ignoreCase = true) && it.contains("</svg>", ignoreCase = true) }
}

/** Parse the inside of one steps fence into cards (empty = not usable). */
fun parseAiStepBlock(raw: String): List<AiStepCard> {
    val cards = mutableListOf<AiStepCard>()
    var title: String? = null
    val lines = mutableListOf<String>()

    fun finish() {
        val t = title ?: return
        val body = lines.joinToString("\n").trim()
        if (t.isNotEmpty() || body.isNotEmpty()) cards.add(AiStepCard(t, body))
    }

    for (line in raw.split("\r\n", "\n")) {
        val heading = CARD_HEADING.find(line)
        if (heading != null) {
            finish()
            title = heading.groupValues[1]
            lines.clear()
        } else if (title != null) {
            lines.add(line)
        } else if (line.isNotBlank()) {
            title = ""
            lines.add(line)
        }
    }
    finish()
    return cards
}

/**
 * Split a whole reply into prose / step-card / svg-figure segments, in order.
 * Unclosed fences (mid-stream) become a placeholder figure instead of raw code.
 */
fun splitAiReplySegments(content: String): List<AiReplySegment> {
    if (!content.contains("```steps") && !content.contains("```svg")) {
        return listOf(AiReplySegment.Prose(content))
    }
    val lines = content.split("\n")
    val segments = mutableListOf<AiReplySegment>()
    val prose = mutableListOf<String>()

    fun flushProse() {
        if (prose.isNotEmpty()) {
            segments.add(AiReplySegment.Prose(prose.joinToString("\n")))
            prose.clear()
        }
    }

    var i = 0
    while (i < lines.size) {
        val line = lines[i]
        val svgOpen = SVG_OPEN.find(line)
        val stepsOpen = STEPS_OPEN.containsMatchIn(line)
        if (!stepsOpen && svgOpen == null) {
            prose.add(line)
            i += 1
            continue
        }
        // Find the matching close, counting nested language fences.
        var depth = 0
        var close = -1
        for (j in i + 1 until lines.size) {
            if (FENCE_CLOSE.matches(lines[j])) {
                if (depth == 0) { close = j; break }
                depth -= 1
            } else if (FENCE_OPEN.containsMatchIn(lines[j])) {
                depth += 1
            }
        }
        if (close == -1) {
            if (svgOpen != null) {
                // Mid-stream drawing: never dump the half-written SVG source.
                flushProse()
                segments.add(AiReplySegment.PendingFigure())
            } else {
                prose.addAll(lines.subList(i, lines.size))
            }
            break
        }
        val inner = lines.subList(i + 1, close).joinToString("\n")
        if (svgOpen != null) {
            val safeSvg = sanitizeSvgForDisplay(inner)
            if (safeSvg != null) {
                flushProse()
                segments.add(AiReplySegment.Figure(svgOpen.groupValues[1].trim(), safeSvg))
            } else {
                // Unusable drawing: show the caption + placeholder, never raw code.
                flushProse()
                segments.add(AiReplySegment.PendingFigure(svgOpen.groupValues[1].trim().ifBlank { "Diagram unavailable" }))
            }
        } else {
            val steps = parseAiStepBlock(inner)
            if (steps.isEmpty()) {
                prose.addAll(lines.subList(i, close + 1))
            } else {
                flushProse()
                segments.add(AiReplySegment.Steps(steps))
            }
        }
        i = close + 1
    }
    flushProse()
    return segments.ifEmpty { listOf(AiReplySegment.Prose(content)) }
}

/**
 * The website's figure guard (`frontend/lib/content/visuals.ts`) now backed by
 * [sanitizeSvgForDisplay]: active/external constructs are stripped or rejected
 * so an unusable drawing is skipped, never half-rendered.
 */
fun isGuardedSvg(svg: String): Boolean = sanitizeSvgForDisplay(svg) != null
