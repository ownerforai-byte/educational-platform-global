package com.ravikisan.platform.compose.ui.components.chat

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.border
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.LinkAnnotation
import androidx.compose.ui.text.LinkInteractionListener
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.TextLinkStyles
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.withLink
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.isSpecified
import androidx.compose.ui.unit.sp
import com.ravikisan.platform.compose.ui.components.agent.normalizeExternalUrl
import com.ravikisan.platform.compose.ui.components.agent.openExternalSite
import com.ravikisan.platform.compose.ui.components.reader.DisplayMathBlock
import com.ravikisan.platform.compose.ui.components.reader.InlineMathRunText
import com.ravikisan.platform.compose.ui.components.reader.MathRun
import com.ravikisan.platform.compose.ui.components.reader.groupMathBlocks
import com.ravikisan.platform.compose.ui.components.reader.rememberMathDrawables
import com.ravikisan.platform.compose.ui.components.reader.splitMathRuns
import com.ravikisan.platform.compose.ui.screens.ai.sanitizeSvgForDisplay

/**
 * Markdown + KaTeX/LaTeX renderer for Veer replies — the native twin of the
 * website's "report body" styling in `AiReplyCard`: bordered heading chips,
 * dashed list boxes, left-bar blockquotes, muted code blocks, GFM tables,
 * centered display equations (`$$...$$`, `\[...\]`, `\begin{align}...`), and
 * inline LaTeX (`$...$`, `\(...\)`).
 */

internal sealed class MdBlock {
    data class Heading(val level: Int, val text: String) : MdBlock()
    data class Para(val text: String) : MdBlock()
    data class MathBlock(val latex: String) : MdBlock()
    data class Bullets(val items: List<String>, val indents: List<Int> = emptyList()) : MdBlock()
    data class Numbers(val items: List<String>, val indents: List<Int> = emptyList()) : MdBlock()
    data class Quote(val text: String) : MdBlock()
    data class Code(val code: String, val lang: String = "") : MdBlock()
    data class Image(val caption: String, val url: String) : MdBlock()
    data class Table(val headers: List<String>, val rows: List<List<String>>) : MdBlock()

    /** Labelled reasoning chains (1 -> 2 -> 3 ...), see ReasoningFlow. */
    data class Flows(
        val flows: List<com.ravikisan.platform.compose.ui.components.common.ReasoningFlow>,
    ) : MdBlock()
    object Divider : MdBlock()
}

private val ORDERED = Regex("^\\s*\\d+[.)]\\s+(.*)$")
private val OBJECTIVE_Q_START = Regex("^\\s*(?:#{1,4}\\s*)?(?:\\*\\*)?Q\\d+[.):]")
private val BULLET = Regex("^\\s*[-*•]\\s+(.*)$")
private val HEADING = Regex("^#{1,6}\\s+(.*)$")
private val IMAGE = Regex("""!\[([^]]*)]\(<?([^)\s>]+)>?(?:\s+(?:"[^"]*"|'[^']*'))?\)""")

/**
 * The "Graphs & diagrams" bullet the AI layer appends:
 * `- [caption](<https://…/diagram.png>) — via example.com`.
 *
 * It points at a REAL image file (Google / Wikimedia direct image URLs), so it
 * must be drawn as a picture — as bullet text the student could only see a link
 * they never could open.
 */
private val DIAGRAM_BULLET = Regex(
    """^\s*[-*•]\s*\[([^\]]+)]\(<?(https?://[^)\s]+?\.(?:svg|png|jpe?g|gif|webp)(?:\?[^)\s]*)?)>?\).*$""",
    RegexOption.IGNORE_CASE,
)
private val TABLE_SEPARATOR = Regex("^\\s*\\|?\\s*:?-{3,}:?\\s*(\\|\\s*:?-{3,}:?\\s*)+\\|?\\s*$")
private val ENV_BEGIN_LINE = Regex("^\\s*\\\\begin\\{([A-Za-z]+\\*?)\\}")

private val MATH_BLOCK_ENVS = setOf(
    "align",
    "align*",
    "aligned",
    "equation",
    "equation*",
    "gather",
    "gather*",
    "eqnarray",
    "eqnarray*",
    "cases",
    "pmatrix",
    "bmatrix",
    "vmatrix",
    "Bmatrix",
    "Vmatrix",
    "matrix",
)

private fun leadingIndent(line: String): Int {
    var count = 0
    for (ch in line) {
        when (ch) {
            ' ' -> count += 1
            '\t' -> count += 2
            else -> return count
        }
    }
    return count
}

internal fun parseBlocks(content: String): List<MdBlock> {
    val blocks = mutableListOf<MdBlock>()
    val para = mutableListOf<String>()
    val bullets = mutableListOf<String>()
    val bulletIndents = mutableListOf<Int>()
    val numbers = mutableListOf<String>()
    val numberIndents = mutableListOf<Int>()
    val quote = mutableListOf<String>()

    fun flushPara() {
        if (para.isNotEmpty()) {
            blocks.add(MdBlock.Para(para.joinToString(" ").trim()))
            para.clear()
        }
    }

    fun flushLists() {
        if (bullets.isNotEmpty()) {
            blocks.add(MdBlock.Bullets(bullets.toList(), bulletIndents.toList()))
            bullets.clear()
            bulletIndents.clear()
        }
        if (numbers.isNotEmpty()) {
            blocks.add(MdBlock.Numbers(numbers.toList(), numberIndents.toList()))
            numbers.clear()
            numberIndents.clear()
        }
    }

    fun flushQuote() {
        if (quote.isNotEmpty()) {
            blocks.add(MdBlock.Quote(quote.joinToString("\n")))
            quote.clear()
        }
    }

    fun flushAll() {
        flushPara()
        flushLists()
        flushQuote()
    }

    val lines = content.replace("\r\n", "\n").split("\n")
    var i = 0
    while (i < lines.size) {
        val line = lines[i]
        val trimmed = line.trim()

        // 1. Fenced code blocks (` ``` `) stay verbatim, tagged with their
        // language so svg/xml/html/mermaid fences render as diagrams instead
        // of raw code.
        if (trimmed.startsWith("```")) {
            flushAll()
            val lang = trimmed.removePrefix("```").trim().substringBefore(' ').substringBefore('\t').lowercase()
            val code = mutableListOf<String>()
            i += 1
            var closed = false
            while (i < lines.size) {
                if (lines[i].trim().startsWith("```")) {
                    closed = true
                    break
                }
                code.add(lines[i])
                i += 1
            }
            if (code.isNotEmpty()) blocks.add(MdBlock.Code(code.joinToString("\n"), lang))
            i = if (closed) i + 1 else lines.size
            continue
        }

        // 1a. Raw unfenced `<svg …>…</svg>` blocks: draw the figure, never text.
        if (trimmed.startsWith("<svg", ignoreCase = true)) {
            flushAll()
            val svgLines = mutableListOf<String>()
            var j = i
            while (j < lines.size) {
                svgLines.add(lines[j])
                if (lines[j].contains("</svg>", ignoreCase = true)) {
                    j += 1
                    break
                }
                j += 1
            }
            blocks.add(MdBlock.Code(svgLines.joinToString("\n"), "svg"))
            i = j
            continue
        }

        // 1b. Labelled reasoning flows. Consume the contiguous run of flow
        // headers, steps and wrapped lines, then hand it to the parser in
        // ReasoningFlow.kt — one parser shared with the notes library.
        if (com.ravikisan.platform.compose.ui.components.common.looksLikeFlowHeader(trimmed)) {
            flushAll()
            val run = mutableListOf<String>()
            while (i < lines.size) {
                val current = lines[i].trim()
                if (current.isEmpty()) break
                val isFlowLine =
                    com.ravikisan.platform.compose.ui.components.common.looksLikeFlowHeader(current) ||
                        current.startsWith("- ") || current.startsWith("* ") ||
                        current.startsWith("• ") || current.firstOrNull()?.isDigit() == true
                if (!isFlowLine) {
                    if (run.isEmpty()) break
                    // Wrapped continuation of the previous step.
                    run[run.lastIndex] = run.last() + " " + current
                    i += 1
                    continue
                }
                run.add(current)
                i += 1
            }
            val parsed = com.ravikisan.platform.compose.ui.components.common
                .parseReasoningFlows(run.joinToString("\n"))
            when {
                parsed.isNotEmpty() -> blocks.add(MdBlock.Flows(parsed))
                run.isNotEmpty() -> blocks.add(MdBlock.Para(run.joinToString(" ")))
            }
            continue
        }

        // 2. Display math blocks: $$...$$, \[...\], and \begin{env}...\end{env}.
        if (trimmed.startsWith("$$")) {
            val mathResult = consumeDelimitedMathBlock(lines, i, "$$", "$$")
            if (mathResult != null) {
                flushAll()
                blocks.add(MdBlock.MathBlock(mathResult.first))
                i = mathResult.second
                continue
            }
        }
        if (trimmed.startsWith("\\[")) {
            val mathResult = consumeDelimitedMathBlock(lines, i, "\\[", "\\]")
            if (mathResult != null) {
                flushAll()
                blocks.add(MdBlock.MathBlock(mathResult.first))
                i = mathResult.second
                continue
            }
        }
        val envMatch = ENV_BEGIN_LINE.find(trimmed)
        if (envMatch != null && envMatch.groupValues[1] in MATH_BLOCK_ENVS) {
            val envResult = consumeEnvironmentMathBlock(lines, i, envMatch.groupValues[1])
            if (envResult != null) {
                flushAll()
                blocks.add(MdBlock.MathBlock(envResult.first))
                i = envResult.second
                continue
            }
        }

        // 3. GFM tables (`| h1 | h2 |` followed by `| --- | --- |`).
        if (trimmed.contains('|') && i + 1 < lines.size && TABLE_SEPARATOR.matches(lines[i + 1].trim())) {
            flushAll()
            val headers = splitTableRow(trimmed)
            val rows = mutableListOf<List<String>>()
            var j = i + 2
            while (j < lines.size) {
                val rowTrimmed = lines[j].trim()
                if (rowTrimmed.isEmpty() || !rowTrimmed.contains('|')) break
                rows.add(splitTableRow(rowTrimmed))
                j += 1
            }
            blocks.add(MdBlock.Table(headers, rows))
            i = j
            continue
        }

        when {
            trimmed == "---" || trimmed == "***" || trimmed == "___" -> {
                flushAll()
                blocks.add(MdBlock.Divider)
            }
            HEADING.matches(trimmed) -> {
                flushAll()
                val level = trimmed.takeWhile { it == '#' }.length
                val text = HEADING.find(trimmed)?.groupValues?.getOrNull(1)?.trim() ?: trimmed.trimStart('#').trim()
                blocks.add(MdBlock.Heading(level, text))
            }
            trimmed.startsWith(">") -> {
                flushPara()
                flushLists()
                quote.add(trimmed.removePrefix(">").trim())
            }
            // Draw the AI's own diagram references as pictures (see DIAGRAM_BULLET).
            DIAGRAM_BULLET.containsMatchIn(trimmed) -> {
                val match = DIAGRAM_BULLET.find(trimmed)
                flushAll()
                if (match != null) {
                    blocks.add(MdBlock.Image(match.groupValues[1].trim(), match.groupValues[2]))
                }
            }
            BULLET.matches(line) -> {
                flushPara()
                flushQuote()
                val item = BULLET.find(line)?.groupValues?.getOrNull(1)?.trim() ?: trimmed
                bullets.add(item)
                bulletIndents.add(leadingIndent(line))
            }
            ORDERED.matches(line) -> {
                flushPara()
                flushQuote()
                val item = ORDERED.find(line)?.groupValues?.getOrNull(1)?.trim() ?: trimmed
                numbers.add(item)
                numberIndents.add(leadingIndent(line))
            }
            trimmed.isEmpty() -> flushAll()
            IMAGE.containsMatchIn(trimmed) -> {
                var rest = trimmed
                while (true) {
                    val match = IMAGE.find(rest) ?: break
                    val before = rest.substring(0, match.range.first).trim()
                    if (before.isNotEmpty()) {
                        flushAll()
                        blocks.add(MdBlock.Para(before))
                    }
                    flushAll()
                    blocks.add(MdBlock.Image(match.groupValues[1], match.groupValues[2]))
                    rest = rest.substring(match.range.last + 1)
                }
                if (rest.trim().isNotEmpty()) {
                    flushAll()
                    blocks.add(MdBlock.Para(rest.trim()))
                }
            }
            else -> {
                flushLists()
                flushQuote()
                para.add(trimmed)
            }
        }
        i += 1
    }
    flushAll()
    return blocks
}

private fun consumeDelimitedMathBlock(
    lines: List<String>,
    startIndex: Int,
    open: String,
    close: String,
): Pair<String, Int>? {
    val firstTrimmed = lines[startIndex].trim()
    val afterOpen = firstTrimmed.removePrefix(open)
    // Single-line form (`$$expr$$` or `\[expr\]` with no trailing prose after close)
    val closeOnSameLine = afterOpen.indexOf(close)
    if (closeOnSameLine >= 0) {
        val tail = afterOpen.substring(closeOnSameLine + close.length).trim()
        if (tail.isEmpty()) {
            return afterOpen.substring(0, closeOnSameLine).trim() to (startIndex + 1)
        }
        return null
    }
    // Multi-line form
    val body = mutableListOf<String>()
    if (afterOpen.isNotBlank()) body.add(afterOpen.trim())
    for (j in startIndex + 1 until lines.size) {
        val currentTrimmed = lines[j].trim()
        if (currentTrimmed.endsWith(close)) {
            val beforeClose = currentTrimmed.removeSuffix(close).trim()
            if (beforeClose.isNotEmpty()) body.add(beforeClose)
            return body.joinToString("\n").trim() to (j + 1)
        }
        body.add(lines[j])
    }
    // Unclosed mid-stream: fall back to Para so partial text still streams visibly.
    return null
}

private fun consumeEnvironmentMathBlock(
    lines: List<String>,
    startIndex: Int,
    envName: String,
): Pair<String, Int>? {
    val closeToken = "\\end{$envName}"
    val body = mutableListOf<String>()
    for (j in startIndex until lines.size) {
        val line = lines[j]
        body.add(line)
        if (line.contains(closeToken)) {
            val tail = line.substringAfter(closeToken).trim()
            if (tail.isEmpty()) {
                return body.joinToString("\n").trim() to (j + 1)
            }
            return null
        }
    }
    return null
}

private fun splitTableRow(line: String): List<String> =
    line.trim()
        .removePrefix("|")
        .removeSuffix("|")
        .split('|')
        .map { it.trim() }

/**
 * Appends inline markdown (bold/italic/code/links) into an [AnnotatedString.Builder].
 * Unclosed delimiters pass through verbatim so streaming text never loses characters.
 */
internal fun AnnotatedString.Builder.appendChatAnnotated(
    text: String,
    inlineCodeBackground: Color = Color.Unspecified,
    linkColor: Color = Color.Unspecified,
    highlightKeyTerms: Boolean = false,
    termHighlightBackground: Color = Color.Unspecified,
    termHighlightColor: Color = Color.Unspecified,
    onOpenUrl: ((String) -> Unit)? = null,
) {
    var i = 0
    while (i < text.length) {
        val c = text[i]
        when {
            c == '*' && text.getOrNull(i + 1) == '*' -> {
                val end = text.indexOf("**", i + 2)
                if (end > i + 2) {
                    val boldStyle = if (highlightKeyTerms && termHighlightBackground != Color.Unspecified) {
                        SpanStyle(
                            fontWeight = FontWeight.Bold,
                            background = termHighlightBackground,
                            color = termHighlightColor,
                        )
                    } else {
                        SpanStyle(fontWeight = FontWeight.SemiBold)
                    }
                    withStyle(boldStyle) {
                        append(text.substring(i + 2, end))
                    }
                    i = end + 2
                } else {
                    append("**")
                    i += 2
                }
            }
            (c == '*' || c == '_') && !text.getOrNull(i + 1).isWhitespaceOrNullOrEmpty() -> {
                val end = text.indexOf(c, i + 1)
                if (end > i + 1 && !text.getOrNull(end - 1).isWhitespaceOrNullOrEmpty()) {
                    withStyle(SpanStyle(fontStyle = FontStyle.Italic)) {
                        append(text.substring(i + 1, end))
                    }
                    i = end + 1
                } else {
                    append(c)
                    i += 1
                }
            }
            c == '`' -> {
                val end = text.indexOf('`', i + 1)
                if (end > i + 1) {
                    withStyle(
                        SpanStyle(
                            fontFamily = FontFamily.Monospace,
                            background = inlineCodeBackground,
                        ),
                    ) {
                        append(text.substring(i + 1, end))
                    }
                    i = end + 1
                } else {
                    append(c)
                    i += 1
                }
            }
            c == '[' -> {
                val close = text.indexOf(']', i + 1)
                val paren = text.indexOf('(', close + 1)
                val end = text.indexOf(')', paren + 1)
                if (close > i + 1 && paren == close + 1 && end > paren + 1) {
                    // The AI layer emits autolink targets — `[label](<https://…>)`.
                    // Keeping the angle brackets made the tapped URL literally
                    // "<https://…>", so reference links in answers never opened.
                    val target = text.substring(paren + 1, end)
                    val resolvedUrl = normalizeExternalUrl(target)
                    val label = text.substring(i + 1, close)
                    val linkStyle = SpanStyle(
                        color = linkColor,
                        textDecoration = TextDecoration.Underline,
                        fontWeight = FontWeight.Medium,
                    )
                    if (resolvedUrl != null) {
                        // withLink + explicit listener opens any browser reliably,
                        // including when URLs target our own App Link domain.
                        withLink(
                            LinkAnnotation.Url(
                                url = resolvedUrl,
                                styles = TextLinkStyles(style = linkStyle),
                                linkInteractionListener = onOpenUrl?.let { opener ->
                                    LinkInteractionListener { opener(resolvedUrl) }
                                },
                            ),
                        ) { append(label) }
                    } else {
                        // Unsafe or unlaunchable target: keep the words, drop a tap
                        // that would open nothing.
                        withStyle(linkStyle) { append(label) }
                    }
                    i = end + 1
                } else {
                    append(c)
                    i += 1
                }
            }
            (c == 'h' || c == 'H' || c == 'w' || c == 'W') &&
                (text.startsWith("https://", i, ignoreCase = true) ||
                    text.startsWith("http://", i, ignoreCase = true) ||
                    text.startsWith("www.", i, ignoreCase = true)) -> {
                var end = i
                while (end < text.length && !text[end].isWhitespace() && text[end] !in charArrayOf('<', '>', '"', '\'')) {
                    end += 1
                }
                var trimmedEnd = end
                while (trimmedEnd > i && text[trimmedEnd - 1] in charArrayOf('.', ',', ';', ':', '!', '?', ')', ']')) {
                    trimmedEnd -= 1
                }
                val rawUrl = text.substring(i, trimmedEnd)
                val resolvedUrl = normalizeExternalUrl(rawUrl)
                if (resolvedUrl != null && trimmedEnd > i + 4) {
                    val linkStyle = SpanStyle(
                        color = linkColor,
                        textDecoration = TextDecoration.Underline,
                        fontWeight = FontWeight.Medium,
                    )
                    withLink(
                        LinkAnnotation.Url(
                            url = resolvedUrl,
                            styles = TextLinkStyles(style = linkStyle),
                            linkInteractionListener = onOpenUrl?.let { opener ->
                                LinkInteractionListener { opener(resolvedUrl) }
                            },
                        ),
                    ) { append(rawUrl) }
                    i = trimmedEnd
                } else {
                    append(c)
                    i += 1
                }
            }
            else -> {
                append(c)
                i += 1
            }
        }
    }
}

/**
 * Inline markdown → AnnotatedString. Bold/italic/code/links; anything else
 * passes through verbatim so partial (mid-stream) text never loses characters.
 */
fun chatAnnotated(
    text: String,
    inlineCodeBackground: Color = Color.Unspecified,
    linkColor: Color = Color.Unspecified,
    highlightKeyTerms: Boolean = false,
    termHighlightBackground: Color = Color.Unspecified,
    termHighlightColor: Color = Color.Unspecified,
    onOpenUrl: ((String) -> Unit)? = null,
): AnnotatedString = buildAnnotatedString {
    appendChatAnnotated(
        text = text,
        inlineCodeBackground = inlineCodeBackground,
        linkColor = linkColor,
        highlightKeyTerms = highlightKeyTerms,
        termHighlightBackground = termHighlightBackground,
        termHighlightColor = termHighlightColor,
        onOpenUrl = onOpenUrl,
    )
}

private fun Char?.isWhitespaceOrNullOrEmpty(): Boolean = this == null || this.isWhitespace()

/**
 * Renders rich chat text combining LaTeX (`$...$`, `$$...$$`, `\(...\)`,
 * `\[...\]`, `\begin{...}`) and inline markdown (`**bold**`, `*italic*`,
 * `` `code` ``, `[text](url)`). Splits math runs FIRST so subscripts like
 * `$x_1 + x_2$` are never corrupted by markdown `_italic_` parsing.
 */
@Composable
fun ChatRichText(
    text: String,
    style: TextStyle,
    color: Color,
    modifier: Modifier = Modifier,
    uppercasePlain: Boolean = false,
    inlineCodeBackground: Color = inlineCodeColor(),
    linkTextColor: Color = linkColor(),
    highlightKeyTerms: Boolean = false,
    termHighlightBackground: Color = com.ravikisan.platform.compose.ui.theme.LocalRnPalette.current.termHighlightBg,
    termHighlightColor: Color = com.ravikisan.platform.compose.ui.theme.LocalRnPalette.current.termHighlightFg,
) {
    val resolvedColor = when {
        color != Color.Unspecified -> color
        style.color != Color.Unspecified -> style.color
        else -> LocalContentColor.current
    }
    val context = androidx.compose.ui.platform.LocalContext.current
    val openLink: (String) -> Unit = remember(context) { { url -> openExternalSite(context, url) } }
    val runs = remember(text) { splitMathRuns(text) }
    if (runs.isEmpty()) return

    if (runs.all { it is MathRun.Plain }) {
        val plain = runs.joinToString("") { (it as MathRun.Plain).text }
        Text(
            text = chatAnnotated(
                text = if (uppercasePlain) plain.uppercase() else plain,
                inlineCodeBackground = inlineCodeBackground,
                linkColor = linkTextColor,
                highlightKeyTerms = highlightKeyTerms,
                termHighlightBackground = termHighlightBackground,
                termHighlightColor = termHighlightColor,
                onOpenUrl = openLink,
            ),
            modifier = modifier,
            style = style,
            color = resolvedColor,
        )
        return
    }

    val density = LocalDensity.current
    val fontSize = if (style.fontSize.isSpecified) style.fontSize else 14.sp
    val textSizePx = with(density) { fontSize.toPx() }
    val argb = resolvedColor.toArgb()

    val drawables = rememberMathDrawables(runs, textSizePx, argb)
    val blocks = remember(runs) { groupMathBlocks(runs) }

    Column(modifier = modifier, verticalArrangement = Arrangement.spacedBy(6.dp)) {
        blocks.forEach { block ->
            val first = block.first()
            val run = first.value
            if (run is MathRun.Display) {
                DisplayMathBlock(run.latex, drawables[first.index], style, resolvedColor)
            } else {
                InlineMathRunText(
                    block = block,
                    drawables = drawables,
                    style = style,
                    color = resolvedColor,
                    appendPlain = { plain ->
                        appendChatAnnotated(
                            text = if (uppercasePlain) plain.uppercase() else plain,
                            inlineCodeBackground = inlineCodeBackground,
                            linkColor = linkTextColor,
                            highlightKeyTerms = highlightKeyTerms,
                            termHighlightBackground = termHighlightBackground,
                            termHighlightColor = termHighlightColor,
                            onOpenUrl = openLink,
                        )
                    },
                )
            }
        }
    }
}

/** Dashed rounded border — the website's `border-dashed rounded-xl` boxes. */
fun Modifier.dashedBorder(
    color: Color,
    radius: Dp,
    strokeWidth: Dp = 1.dp,
    dashLength: Dp = 5.dp,
    gapLength: Dp = 4.dp,
): Modifier = drawBehind {
    val strokePx = strokeWidth.toPx()
    drawRoundRect(
        color = color,
        cornerRadius = CornerRadius(radius.toPx()),
        style = Stroke(
            width = strokePx,
            pathEffect = PathEffect.dashPathEffect(floatArrayOf(dashLength.toPx(), gapLength.toPx())),
        ),
        topLeft = Offset(strokePx / 2, strokePx / 2),
        size = Size(size.width - strokePx, size.height - strokePx),
    )
}

/**
 * The website's `.chat-reading` report body.
 *
 * [classificationTree] = true (AI replies) draws structured answers as a tree
 * of small connected cards with tiny bullet notes (see ClassificationTree.kt);
 * replies without classifiable structure keep the normal report body.
 */
@Composable
fun ChatMarkdown(
    content: String,
    modifier: Modifier = Modifier,
    classificationTree: Boolean = false,
    treeTitle: String? = null,
    highlightKeyTerms: Boolean = classificationTree,
    objectiveSpacing: Boolean = false,
) {
    val blocks = remember(content) { parseBlocks(content) }
    if (classificationTree) {
        val tree = remember(blocks, treeTitle) { buildClassificationTree(blocks, treeTitle) }
        if (tree != null) {
            ClassificationTree(tree, modifier)
            return
        }
    }
    // Owner 2026-12-08: "use the gap in answers of ai (skip of line to make
    // its look pure and understandable" — 10dp block gaps became 16dp so every
    // paragraph, step and list reads as its own clear block.
    var seenObjectiveQuestion = false
    Column(modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(16.dp)) {
        blocks.forEach { block ->
            if (objectiveSpacing) {
                val rawStart = when (block) {
                    is MdBlock.Para -> block.text
                    is MdBlock.Heading -> block.text
                    else -> null
                }
                if (rawStart != null && OBJECTIVE_Q_START.containsMatchIn(rawStart)) {
                    if (seenObjectiveQuestion) {
                        Spacer(modifier = Modifier.height(28.dp))
                    }
                    seenObjectiveQuestion = true
                }
            }
            when (block) {
                is MdBlock.Heading -> ChatHeading(block)
                is MdBlock.Para -> ChatRichText(
                    text = block.text,
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurface,
                    highlightKeyTerms = highlightKeyTerms,
                    modifier = Modifier.fillMaxWidth(),
                )
                is MdBlock.MathBlock -> ChatDisplayMathBlock(block.latex)
                is MdBlock.Bullets -> ChatList(block.items, ordered = false, highlightKeyTerms = highlightKeyTerms)
                is MdBlock.Numbers -> ChatList(block.items, ordered = true, highlightKeyTerms = highlightKeyTerms)
                is MdBlock.Quote -> ChatQuote(block.text, highlightKeyTerms = highlightKeyTerms)
                is MdBlock.Code -> ChatCodeOrDiagram(block)
                is MdBlock.Image -> ChatImage(block)
                is MdBlock.Table -> ChatTable(block.headers, block.rows)
                is MdBlock.Flows -> com.ravikisan.platform.compose.ui.components.common
                    .FlowChainGroup(block.flows)
                is MdBlock.Divider -> HorizontalDivider(
                    color = MaterialTheme.colorScheme.outlineVariant,
                )
            }
        }
    }
}

@Composable
internal fun ChatDisplayMathBlock(latex: String) {
    val style = MaterialTheme.typography.bodySmall
    val color = MaterialTheme.colorScheme.onSurface
    val density = LocalDensity.current
    val fontSize = if (style.fontSize.isSpecified) style.fontSize else 13.sp
    val textSizePx = with(density) { fontSize.toPx() }
    val runs = remember(latex) { listOf(MathRun.Display(latex)) }
    val drawables = rememberMathDrawables(runs, textSizePx, color.toArgb())
    DisplayMathBlock(
        latex = latex,
        drawable = drawables[0],
        style = style,
        color = color,
    )
}

/** h2 chip (`rounded-lg border bg-muted/50 uppercase tracking`) and h3/h4 kickers. */
@Composable
private fun ChatHeading(heading: MdBlock.Heading) {
    if (heading.level <= 2) {
        Column(
            Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(8.dp))
                .border(1.dp, MaterialTheme.colorScheme.outlineVariant, RoundedCornerShape(8.dp))
                .background(MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.5f))
                .padding(horizontal = 10.dp, vertical = 6.dp),
        ) {
            ChatRichText(
                text = heading.text,
                style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.ExtraBold),
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                uppercasePlain = true,
            )
        }
    } else {
        ChatRichText(
            text = heading.text,
            style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            modifier = Modifier.padding(top = 4.dp),
            uppercasePlain = true,
        )
    }
}

/** ol/ul — dashed rounded-xl box with spaced items (website report body). */
@Composable
private fun ChatList(items: List<String>, ordered: Boolean, highlightKeyTerms: Boolean = false) {
    Column(
        Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(12.dp))
            .background(MaterialTheme.colorScheme.background.copy(alpha = 0.8f))
            .dashedBorder(MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.8f), 12.dp)
            .padding(start = 20.dp, end = 12.dp, top = 8.dp, bottom = 8.dp),
        verticalArrangement = Arrangement.spacedBy(6.dp),
    ) {
        items.forEachIndexed { index, item ->
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(
                    if (ordered) "${index + 1}." else "•",
                    style = MaterialTheme.typography.bodySmall,
                    fontWeight = FontWeight.SemiBold,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
                ChatRichText(
                    text = item,
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurface,
                    highlightKeyTerms = highlightKeyTerms,
                    modifier = Modifier.weight(1f),
                )
            }
        }
    }
}

/** blockquote — rounded-xl, muted fill, 3px primary left bar. */
@Composable
private fun ChatQuote(text: String, highlightKeyTerms: Boolean = false) {
    val barColor = MaterialTheme.colorScheme.primary.copy(alpha = 0.5f)
    Column(
        Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(12.dp))
            .background(MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.4f))
            .border(1.dp, MaterialTheme.colorScheme.outlineVariant, RoundedCornerShape(12.dp))
            .drawBehind {
                drawLine(
                    color = barColor,
                    start = Offset(1.5.dp.toPx(), 6.dp.toPx()),
                    end = Offset(1.5.dp.toPx(), size.height - 6.dp.toPx()),
                    strokeWidth = 3.dp.toPx(),
                )
            }
            .padding(start = 18.dp, end = 14.dp, top = 10.dp, bottom = 10.dp),
    ) {
        ChatRichText(
            text = text,
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurface,
            highlightKeyTerms = highlightKeyTerms,
            modifier = Modifier.fillMaxWidth(),
        )
    }
}

/** Horizontally scrollable GFM table with math-enabled cells. */
@Composable
internal fun ChatTable(headers: List<String>, rows: List<List<String>>) {
    val colCount = maxOf(headers.size, rows.maxOfOrNull { it.size } ?: 0)
    if (colCount == 0) return

    val colWidths = remember(headers, rows, colCount) {
        List(colCount) { col ->
            val maxChars = maxOf(
                headers.getOrNull(col)?.length ?: 0,
                rows.maxOfOrNull { it.getOrNull(col)?.length ?: 0 } ?: 0,
            )
            (maxChars * 7 + 24).coerceIn(92, 220).dp
        }
    }

    Box(
        Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(10.dp))
            .border(1.dp, MaterialTheme.colorScheme.outlineVariant, RoundedCornerShape(10.dp))
            .horizontalScroll(rememberScrollState()),
    ) {
        Column {
            Row(
                Modifier.background(MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.55f)),
            ) {
                for (c in 0 until colCount) {
                    Box(
                        Modifier
                            .width(colWidths[c])
                            .padding(horizontal = 10.dp, vertical = 8.dp),
                    ) {
                        ChatRichText(
                            text = headers.getOrNull(c).orEmpty(),
                            style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                            color = MaterialTheme.colorScheme.onSurface,
                        )
                    }
                }
            }
            rows.forEach { row ->
                HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.7f))
                Row {
                    for (c in 0 until colCount) {
                        Box(
                            Modifier
                                .width(colWidths[c])
                                .padding(horizontal = 10.dp, vertical = 8.dp),
                        ) {
                            ChatRichText(
                                text = row.getOrNull(c).orEmpty(),
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurface,
                            )
                        }
                    }
                }
            }
        }
    }
}

/** Theme colours for inline markdown spans (composable context). */
@Composable
fun inlineCodeColor(): Color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.7f)

@Composable
fun linkColor(): Color = MaterialTheme.colorScheme.primary

/**
 * Fenced block renderer with diagram awareness:
 * - `svg` / `xml` / `html` fences (or any fence whose body is `<svg …>`) draw
 *   as a sanitised vector figure — never raw markup;
 * - `mermaid` fences draw as a native flowchart (or readable arrow lines);
 * - everything else stays a monospace code block.
 */
@Composable
private fun ChatCodeOrDiagram(block: MdBlock.Code) {
    val lang = block.lang.lowercase()
    val trimmed = block.code.trim()
    val isSvgLang = lang in setOf("svg", "xml", "html", "xhtml")
    val startsWithSvg = trimmed.startsWith("<svg", ignoreCase = true)
    if (isSvgLang || startsWithSvg) {
        val safe = remember(block.code) { sanitizeSvgForDisplay(trimmed) }
        if (safe != null) {
            com.ravikisan.platform.compose.ui.screens.ai.SvgFigure(safe)
        } else if (isSvgLang || trimmed.contains("<svg", ignoreCase = true)) {
            // Mid-stream or stripped-to-empty drawing: placeholder, not raw code.
            DiagramPendingNote(if (lang == "svg") "Drawing diagram…" else "Rendering diagram…")
        } else {
            ChatCodeBlock(block.code)
        }
        return
    }
    if (lang == "mermaid" || looksLikeMermaid(trimmed)) {
        MermaidDiagram(trimmed)
        return
    }
    ChatCodeBlock(block.code)
}

private fun looksLikeMermaid(text: String): Boolean {
    val first = text.lineSequence().firstOrNull()?.trim()?.lowercase() ?: return false
    return first.startsWith("graph ") || first.startsWith("flowchart ") ||
        first.startsWith("sequencediagram") || first.startsWith("classdiagram") ||
        first.startsWith("statediagram") || first.startsWith("mindmap")
}

/** Fenced code — muted rounded-xl monospace block. */
@Composable
internal fun ChatCodeBlock(code: String) {
    Column(
        Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(12.dp))
            .background(MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.7f))
            .padding(12.dp),
    ) {
        Text(
            code,
            style = MaterialTheme.typography.bodySmall,
            fontFamily = FontFamily.Monospace,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
    }
}

/** Web figure block — the rendered image (PNG/JPG/WebP/SVG) with its caption below. */
@Composable
internal fun ChatImage(image: MdBlock.Image) {
    val context = androidx.compose.ui.platform.LocalContext.current
    val isSvg = remember(image.url) {
        image.url.substringBefore('?').substringBefore('#').endsWith(".svg", ignoreCase = true)
    }
    val request = remember(image.url, isSvg) {
        coil.request.ImageRequest.Builder(context)
            .data(image.url)
            .crossfade(true)
            .apply {
                if (isSvg) decoderFactory(coil.decode.SvgDecoder.Factory())
            }
            .build()
    }
    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
        coil.compose.AsyncImage(
            model = request,
            contentDescription = image.caption.ifEmpty { null },
            contentScale = androidx.compose.ui.layout.ContentScale.Crop,
            modifier = Modifier
                .fillMaxWidth()
                .heightIn(min = 140.dp, max = 260.dp)
                .clip(RoundedCornerShape(12.dp))
                .background(MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.45f))
                // A diagram is tappable: opens the full-size source image.
                .clickable {
                    openExternalSite(context, image.url)
                },
        )
        if (image.caption.isNotEmpty()) {
            Text(
                image.caption,
                style = MaterialTheme.typography.labelMedium,
                fontWeight = FontWeight.SemiBold,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
    }
}
