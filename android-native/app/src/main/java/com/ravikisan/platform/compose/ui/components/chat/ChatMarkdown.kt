package com.ravikisan.platform.compose.ui.components.chat

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

/**
 * Markdown-lite renderer for Veer replies — the native twin of the website's
 * "report body" styling in `AiReplyCard` (`frontend/features/ai/components/
 * ai-reply-card.tsx`): bordered heading chips, dashed list boxes, the
 * left-bar blockquote, muted code blocks and the thin divider. Inline
 * `**bold**`, `*italic*`, `` `code` `` and `[text](url)` follow the same
 * report hierarchy. Everything derives from MaterialTheme tokens.
 */

private sealed class MdBlock {
    data class Heading(val level: Int, val text: String) : MdBlock()
    data class Para(val text: String) : MdBlock()
    data class Bullets(val items: List<String>) : MdBlock()
    data class Numbers(val items: List<String>) : MdBlock()
    data class Quote(val text: String) : MdBlock()
    data class Code(val code: String) : MdBlock()
    data class Image(val caption: String, val url: String) : MdBlock()
    object Divider : MdBlock()
}

private val ORDERED = Regex("^\\s*\\d+[.)]\\s+(.*)$")
private val BULLET = Regex("^\\s*[-*•]\\s+(.*)$")
private val HEADING = Regex("^#{1,6}\\s+(.*)$")
private val IMAGE = Regex("!\\[([^]]*)]\\(([^)\\s]+)\\)")

private fun parseBlocks(content: String): List<MdBlock> {
    val blocks = mutableListOf<MdBlock>()
    val para = mutableListOf<String>()
    val bullets = mutableListOf<String>()
    val numbers = mutableListOf<String>()
    val quote = mutableListOf<String>()

    fun flushPara() {
        if (para.isNotEmpty()) {
            blocks.add(MdBlock.Para(para.joinToString(" ").trim()))
            para.clear()
        }
    }

    fun flushLists() {
        if (bullets.isNotEmpty()) {
            blocks.add(MdBlock.Bullets(bullets.toList()))
            bullets.clear()
        }
        if (numbers.isNotEmpty()) {
            blocks.add(MdBlock.Numbers(numbers.toList()))
            numbers.clear()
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

    val lines = content.split("\n")
    var i = 0
    while (i < lines.size) {
        val line = lines[i]
        val trimmed = line.trim()
        when {
            trimmed.startsWith("```") -> {
                flushAll()
                val code = mutableListOf<String>()
                i += 1
                while (i < lines.size && !lines[i].trim().startsWith("```")) {
                    code.add(lines[i])
                    i += 1
                }
                if (code.isNotEmpty()) blocks.add(MdBlock.Code(code.joinToString("\n")))
            }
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
            BULLET.matches(line) -> {
                flushPara()
                flushQuote()
                val item = BULLET.find(line)?.groupValues?.getOrNull(1)?.trim() ?: trimmed
                bullets.add(item)
            }
            ORDERED.matches(line) -> {
                flushPara()
                flushQuote()
                val item = ORDERED.find(line)?.groupValues?.getOrNull(1)?.trim() ?: trimmed
                numbers.add(item)
            }
            trimmed.isEmpty() -> flushAll()
            IMAGE.containsMatchIn(trimmed) -> {
                // Web image blocks (`![caption](url)`): render as figures; any
                // surrounding text stays prose before/after them.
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

/**
 * Inline markdown → AnnotatedString. Bold/italic/code/links; anything else
 * passes through verbatim so partial (mid-stream) text never loses characters.
 * Colors are passed in so this stays pure (no composable context needed).
 */
fun chatAnnotated(
    text: String,
    inlineCodeBackground: Color = Color.Unspecified,
    linkColor: Color = Color.Unspecified,
): AnnotatedString = buildAnnotatedString {
    var i = 0
    while (i < text.length) {
        val c = text[i]
        when {
            c == '*' && text.getOrNull(i + 1) == '*' -> {
                val end = text.indexOf("**", i + 2)
                if (end > i + 2) {
                    withStyle(SpanStyle(fontWeight = FontWeight.SemiBold)) {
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
                    // Link text is shown; the URL never renders as raw text
                    // (website clean-copy rule — links work, URLs stay hidden).
                    withStyle(
                        SpanStyle(
                            color = linkColor,
                            textDecoration = TextDecoration.Underline,
                            fontWeight = FontWeight.Medium,
                        ),
                    ) {
                        pushStringAnnotation("link", text.substring(paren + 1, end))
                        append(text.substring(i + 1, close))
                        pop()
                    }
                    i = end + 1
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

private fun Char?.isWhitespaceOrNullOrEmpty(): Boolean = this == null || this.isWhitespace()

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

/** The website's `.chat-reading` report body. */
@Composable
fun ChatMarkdown(
    content: String,
    modifier: Modifier = Modifier,
) {
    val blocks = parseBlocks(content)
    Column(modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        blocks.forEach { block ->
            when (block) {
                is MdBlock.Heading -> ChatHeading(block)
                is MdBlock.Para -> Text(
                    chatAnnotated(block.text, inlineCodeColor(), linkColor()),
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurface,
                )
                is MdBlock.Bullets -> ChatList(block.items, ordered = false)
                is MdBlock.Numbers -> ChatList(block.items, ordered = true)
                is MdBlock.Quote -> ChatQuote(block.text)
                is MdBlock.Code -> ChatCodeBlock(block.code)
                is MdBlock.Image -> ChatImage(block)
                is MdBlock.Divider -> HorizontalDivider(
                    color = MaterialTheme.colorScheme.outlineVariant,
                )
            }
        }
    }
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
            Text(
                heading.text.uppercase(),
                style = MaterialTheme.typography.labelSmall,
                fontWeight = FontWeight.ExtraBold,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
    } else {
        Text(
            heading.text.uppercase(),
            style = MaterialTheme.typography.labelSmall,
            fontWeight = FontWeight.Bold,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            modifier = Modifier.padding(top = 4.dp),
        )
    }
}

/** ol/ul — dashed rounded-xl box with spaced items (website report body). */
@Composable
private fun ChatList(items: List<String>, ordered: Boolean) {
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
                Text(
                    chatAnnotated(item, inlineCodeColor(), linkColor()),
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurface,
                    modifier = Modifier.weight(1f),
                )
            }
        }
    }
}

/** blockquote — rounded-xl, muted fill, 3px primary left bar. */
@Composable
private fun ChatQuote(text: String) {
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
        Text(
            chatAnnotated(text, inlineCodeColor(), linkColor()),
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurface,
        )
    }
}

/** Theme colours for inline markdown spans (composable context). */
@Composable
fun inlineCodeColor(): Color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.7f)

@Composable
fun linkColor(): Color = MaterialTheme.colorScheme.primary

/** Fenced code — muted rounded-xl monospace block. */
@Composable
private fun ChatCodeBlock(code: String) {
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

/** Web figure block — the rendered image with its caption below. */
@Composable
private fun ChatImage(image: MdBlock.Image) {
    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
        coil.compose.AsyncImage(
            model = image.url,
            contentDescription = image.caption.ifEmpty { null },
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(12.dp)),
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
