package com.ravikisan.platform.compose.ui.screens.ai

/**
 * Reply shaping for the AI surfaces — a mechanical Kotlin port of the
 * website's PURE CLIENT string work (`frontend/lib/content/steps-blocks.ts`),
 * so a Veer answer reads the same on both platforms: ```steps fences become
 * numbered step cards, ```svg fences become figures, everything else is prose.
 * No prompt logic lives here — the server wrote the fences.
 */

data class AiStepCard(val title: String, val body: String)

sealed class AiReplySegment {
    data class Prose(val text: String) : AiReplySegment()
    data class Steps(val steps: List<AiStepCard>) : AiReplySegment()
    data class Figure(val caption: String, val svg: String) : AiReplySegment()
}

private val CARD_HEADING = Regex("^###\\s+(.+?)\\s*$")
private val STEPS_OPEN = Regex("^```steps\\b")
private val SVG_OPEN = Regex("^```svg\\b(.*)$")
private val FENCE_OPEN = Regex("^```\\S")
private val FENCE_CLOSE = Regex("^```\\s*$")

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
 * Unclosed fences (mid-stream) stay verbatim prose — nothing silently dropped.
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
            prose.addAll(lines.subList(i, lines.size))
            break
        }
        val inner = lines.subList(i + 1, close).joinToString("\n")
        if (svgOpen != null) {
            val svg = inner.trim()
            if (svg.startsWith("<svg") && isGuardedSvg(svg)) {
                flushProse()
                segments.add(AiReplySegment.Figure(svgOpen.groupValues[1].trim(), svg))
            } else {
                // Unusable drawing: keep the text, never draw half-stripped.
                prose.addAll(lines.subList(i, close + 1))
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
 * The website's figure guard (`frontend/lib/content/visuals.ts`): no script /
 * style / defs / gradients / markers / use / external fetches / url(#…) /
 * inline on* handlers. An unusable drawing is skipped, never half-rendered.
 */
fun isGuardedSvg(svg: String): Boolean {
    val lower = svg.lowercase()
    val banned = listOf("<script", "<style", "<defs", "<foreignobject", "<use", "<image", "<a ", "gradient", "marker", "url(#", "http://", "https://", "xlink:href")
    if (banned.any { lower.contains(it) }) return false
    if (Regex("\\son\\w+\\s*=").containsMatchIn(lower)) return false
    return true
}