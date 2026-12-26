package com.ravikisan.platform.compose.ui.components.reader

import android.util.LruCache
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.InlineTextContent
import androidx.compose.foundation.text.appendInlineContent
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.Placeholder
import androidx.compose.ui.text.PlaceholderVerticalAlign
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.isSpecified
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import ru.noties.jlatexmath.JLatexMathDrawable

// ---------------------------------------------------------------------------
// Pure parser — no Android dependencies, JVM-unit-testable.
// ---------------------------------------------------------------------------

/** One run of a math-aware string: plain text, inline math, or display math. */
sealed interface MathRun {
    /** Literal text (escaped dollars already unescaped to a plain '$'). */
    data class Plain(val text: String) : MathRun

    /** Inline math body without its delimiters (web: `$...$` or `\(...\)`). */
    data class Inline(val latex: String) : MathRun

    /** Display math body without its delimiters (web: `$$...$$`, `\[...\]`, or `\begin{env}...\end{env}`). */
    data class Display(val latex: String) : MathRun
}

private val BARE_MATH_ENVS = setOf(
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

/**
 * Splits [text] into plain-text and math runs using the same delimiters as the
 * website's remark-math + KaTeX pipeline (frontend/lib/content/pipeline.ts):
 *
 *  - `` `...` `` (inline code) -> kept as plain text so `$x$` inside code never opens math
 *  - `$$...$$` -> display (checked before single dollars, may span lines)
 *  - `$...$`   -> inline, with remark-math currency guards: the opening dollar
 *    must not be followed by whitespace, the closing dollar must not be
 *    preceded by whitespace nor followed by a digit (so "costs $5 and $10"
 *    stays plain text)
 *  - `\(...\)` -> inline, `\[...\]` -> display (also accepted by remark-math)
 *  - bare `\begin{align|equation|cases|pmatrix|...}...\end{...}` -> display math
 *  - `\$`      -> a literal dollar in plain text; it never opens/closes math
 *  - an unclosed delimiter is emitted as literal text and scanning continues
 *  - the empty string yields an empty list; adjacent plain runs are merged
 */
fun splitMathRuns(rawText: String): List<MathRun> {
    if (rawText.isEmpty()) return emptyList()
    val text = sanitizeAndWrapBareLatex(rawText)
    val runs = mutableListOf<MathRun>()
    val plain = StringBuilder()
    fun flushPlain() {
        if (plain.isNotEmpty()) {
            runs.add(MathRun.Plain(plain.toString()))
            plain.setLength(0)
        }
    }

    var i = 0
    while (i < text.length) {
        val c = text[i]
        // Inline code spans keep literal '$' / '\' delimiters untouched.
        if (c == '`') {
            var tickLen = 1
            while (i + tickLen < text.length && text[i + tickLen] == '`') tickLen++
            val closing = findInlineCodeClose(text, i + tickLen, tickLen)
            if (closing >= 0) {
                plain.append(text, i, closing + tickLen)
                i = closing + tickLen
                continue
            }
            plain.append(text, i, i + tickLen)
            i += tickLen
            continue
        }
        // A \\ pair is consumed atomically so a following '$' stays live.
        if (c == '\\' && i + 1 < text.length && text[i + 1] == '\\') {
            plain.append("\\\\")
            i += 2
            continue
        }
        // Escaped dollar -> literal '$' in the plain run.
        if (c == '\\' && i + 1 < text.length && text[i + 1] == '$') {
            plain.append('$')
            i += 2
            continue
        }
        // Bare top-level LaTeX math environment `\begin{align}...\end{align}`.
        if (c == '\\' && text.startsWith("\\begin{", i)) {
            val envEnd = findBareEnvironmentEnd(text, i)
            if (envEnd > i) {
                flushPlain()
                runs.add(MathRun.Display(text.substring(i, envEnd)))
                i = envEnd
                continue
            }
        }
        // \(...\) inline / \[...\] display.
        if (c == '\\' && i + 1 < text.length && (text[i + 1] == '(' || text[i + 1] == '[')) {
            val display = text[i + 1] == '['
            val close = if (display) "\\]" else "\\)"
            val end = indexOfUnescaped(text, close, i + 2)
            if (end >= 0) {
                flushPlain()
                val body = text.substring(i + 2, end)
                runs.add(if (display) MathRun.Display(body) else MathRun.Inline(body))
                i = end + close.length
            } else {
                plain.append(c)
                i++
            }
            continue
        }
        if (c == '$') {
            // $$...$$ display wins over single-dollar inline.
            if (i + 1 < text.length && text[i + 1] == '$') {
                val end = indexOfUnescaped(text, "$$", i + 2)
                if (end >= 0) {
                    flushPlain()
                    runs.add(MathRun.Display(text.substring(i + 2, end)))
                    i = end + 2
                } else {
                    plain.append('$')
                    i++
                }
                continue
            }
            val end = findInlineClose(text, i + 1)
            if (end >= 0) {
                flushPlain()
                runs.add(MathRun.Inline(text.substring(i + 1, end)))
                i = end + 1
            } else {
                plain.append('$')
                i++
            }
            continue
        }
        plain.append(c)
        i++
    }
    flushPlain()
    return runs
}

private fun findInlineCodeClose(text: String, from: Int, tickLen: Int): Int {
    val fence = "`".repeat(tickLen)
    var i = from
    while (i < text.length) {
        if (text[i] == '\n') return -1
        if (text.startsWith(fence, i)) {
            val after = i + tickLen
            if (after >= text.length || text[after] != '`') {
                return i
            }
            // Skip over longer backtick runs that don't match tickLen
            var run = tickLen
            while (i + run < text.length && text[i + run] == '`') run++
            i += run
            continue
        }
        i++
    }
    return -1
}

private fun findBareEnvironmentEnd(text: String, beginIndex: Int): Int {
    val nameStart = beginIndex + "\\begin{".length
    val nameEnd = text.indexOf('}', nameStart)
    if (nameEnd < 0) return -1
    val envName = text.substring(nameStart, nameEnd).trim()
    if (envName !in BARE_MATH_ENVS) return -1

    val openTag = "\\begin{$envName}"
    val closeTag = "\\end{$envName}"
    var depth = 1
    var cursor = nameEnd + 1
    while (cursor < text.length) {
        val nextOpen = text.indexOf(openTag, cursor)
        val nextClose = text.indexOf(closeTag, cursor)
        if (nextClose < 0) return -1
        if (nextOpen in 0 until nextClose) {
            depth++
            cursor = nextOpen + openTag.length
        } else {
            depth--
            cursor = nextClose + closeTag.length
            if (depth == 0) return cursor
        }
    }
    return -1
}

/** Index of the next [delimiter] at/after [from] that is not backslash-escaped, or -1. */
private fun indexOfUnescaped(text: String, delimiter: String, from: Int): Int {
    var idx = text.indexOf(delimiter, from)
    while (idx >= 0) {
        if (!isEscapedAt(text, idx)) return idx
        idx = text.indexOf(delimiter, idx + 1)
    }
    return -1
}

/** True when the char at [index] is preceded by an odd number of backslashes. */
private fun isEscapedAt(text: String, index: Int): Boolean {
    var count = 0
    var j = index - 1
    while (j >= 0 && text[j] == '\\') {
        count++
        j--
    }
    return count % 2 == 1
}

/**
 * Finds the closing '$' for an inline run whose body starts at [from].
 * Applies remark-math currency guards; returns -1 when no valid close exists.
 */
private fun findInlineClose(text: String, from: Int): Int {
    if (from >= text.length || text[from].isWhitespace()) return -1
    var j = from
    while (j < text.length) {
        val ch = text[j]
        if (ch == '\\' && j + 1 < text.length) {
            j += 2 // skip escaped char (incl. \$); a \\ pair leaves the next $ live
            continue
        }
        if (ch == '$' && !isEscapedAt(text, j)) {
            val before = text[j - 1]
            val after = if (j + 1 < text.length) text[j + 1] else null
            if (!before.isWhitespace() && (after == null || !after.isDigit())) return j
        }
        j++
    }
    return -1
}

/** Groups runs into blocks: each Display run is its own block, the rest merge. */
internal fun groupMathBlocks(runs: List<MathRun>): List<List<IndexedValue<MathRun>>> {
    val blocks = mutableListOf<MutableList<IndexedValue<MathRun>>>()
    var current = mutableListOf<IndexedValue<MathRun>>()
    runs.forEachIndexed { index, run ->
        if (run is MathRun.Display) {
            if (current.isNotEmpty()) {
                blocks.add(current)
                current = mutableListOf()
            }
            blocks.add(mutableListOf(IndexedValue(index, run)))
        } else {
            current.add(IndexedValue(index, run))
        }
    }
    if (current.isNotEmpty()) blocks.add(current)
    return blocks
}

// ---------------------------------------------------------------------------
// Compose rendering — JLaTeXMath Android (ru.noties:jlatexmath-android:0.2.0).
// Explicit init in RnApp + provider fallback; LRU-cached for smooth streaming.
// ---------------------------------------------------------------------------

internal data class MathCacheKey(
    val latex: String,
    val display: Boolean,
    val sizePxInt: Int,
    val argb: Int,
)

internal class CachedMathDrawable(val drawable: JLatexMathDrawable?)

private val mathDrawableCache = LruCache<MathCacheKey, CachedMathDrawable>(256)

private fun getCachedMathDrawable(key: MathCacheKey): CachedMathDrawable? =
    synchronized(mathDrawableCache) { mathDrawableCache.get(key) }

private fun putCachedMathDrawable(key: MathCacheKey, entry: CachedMathDrawable) {
    synchronized(mathDrawableCache) { mathDrawableCache.put(key, entry) }
}

internal fun compileMathDrawable(
    latex: String,
    display: Boolean,
    textSizePx: Float,
    argb: Int,
): JLatexMathDrawable? {
    val sizePx = (if (display) textSizePx * 1.21f else textSizePx).coerceAtLeast(10f)
    val key = MathCacheKey(latex, display, sizePx.toInt(), argb)
    getCachedMathDrawable(key)?.let { return it.drawable }

    val normalized = normalizeLatexForJLatexMath(latex)
    if (normalized.isBlank()) {
        putCachedMathDrawable(key, CachedMathDrawable(null))
        return null
    }

    val align = if (display) JLatexMathDrawable.ALIGN_CENTER else JLatexMathDrawable.ALIGN_LEFT
    fun buildDrawable(expr: String): JLatexMathDrawable? = runCatching {
        JLatexMathDrawable.builder(expr)
            .textSize(sizePx)
            .color(argb)
            .align(align)
            .build()
            .takeIf { it.intrinsicWidth > 0 && it.intrinsicHeight > 0 }
    }.getOrNull()

    val drawable = buildDrawable(normalized) ?: buildDrawable(simplifyLatexFallback(normalized))
    putCachedMathDrawable(key, CachedMathDrawable(drawable))
    return drawable
}

@Composable
internal fun rememberMathDrawables(
    runs: List<MathRun>,
    textSizePx: Float,
    argb: Int,
): Map<Int, JLatexMathDrawable?> {
    val mathSpecs = remember(runs) {
        runs.mapIndexedNotNull { index, run ->
            when (run) {
                is MathRun.Inline -> Triple(index, run.latex, false)
                is MathRun.Display -> Triple(index, run.latex, true)
                else -> null
            }
        }
    }

    var drawables by remember(runs, textSizePx, argb) {
        val initial = mutableMapOf<Int, JLatexMathDrawable?>()
        mathSpecs.forEach { (index, latex, display) ->
            val sizePx = (if (display) textSizePx * 1.21f else textSizePx).coerceAtLeast(10f)
            val key = MathCacheKey(latex, display, sizePx.toInt(), argb)
            getCachedMathDrawable(key)?.let { cached ->
                initial[index] = cached.drawable
            }
        }
        mutableStateOf<Map<Int, JLatexMathDrawable?>>(initial)
    }

    LaunchedEffect(runs, textSizePx, argb) {
        val missing = mathSpecs.filter { (index, _, _) -> !drawables.containsKey(index) }
        if (missing.isEmpty()) return@LaunchedEffect

        val compiled = withContext(Dispatchers.Default) {
            missing.associate { (index, latex, display) ->
                index to compileMathDrawable(latex, display, textSizePx, argb)
            }
        }
        drawables = drawables + compiled
    }

    return drawables
}

private val NOTE_LEAD_TERM = Regex("""^(\s*(?:[-•*]|\d+[.)])?\s*)([A-Z\u0900-\u097F][A-Za-z0-9\u0900-\u097F\s/()\-]{1,38})(\s*[:—–]\s+)""")

/**
 * Formats plain note text for plain-white academic paper cards, highlighting
 * `**key terms**`, `` `formulas/units` ``, and leading `Definition:` terms with
 * crisp soft-tinted pill backgrounds. Pure JVM-testable helper.
 */
internal fun AnnotatedString.Builder.appendNoteHighlighted(
    text: String,
    highlightBg: Color,
    highlightFg: Color,
) {
    val lines = text.split('\n')
    lines.forEachIndexed { lineIdx, rawLine ->
        if (lineIdx > 0) append('\n')
        var remainder = rawLine
        val trimmed = rawLine.trimStart()
        if (!trimmed.startsWith("**") && !trimmed.contains("http://") && !trimmed.contains("https://")) {
            val match = NOTE_LEAD_TERM.find(rawLine)
            if (match != null && !match.groupValues[2].contains('*')) {
                append(match.groupValues[1])
                withStyle(
                    SpanStyle(
                        background = highlightBg,
                        color = highlightFg,
                        fontWeight = FontWeight.Bold,
                    ),
                ) {
                    append(match.groupValues[2].trimEnd())
                }
                append(match.groupValues[3])
                remainder = rawLine.substring(match.range.last + 1)
            }
        }
        var i = 0
        while (i < remainder.length) {
            val c = remainder[i]
            when {
                c == '*' && remainder.getOrNull(i + 1) == '*' -> {
                    val end = remainder.indexOf("**", i + 2)
                    if (end > i + 2) {
                        withStyle(
                            SpanStyle(
                                background = highlightBg,
                                color = highlightFg,
                                fontWeight = FontWeight.Bold,
                            ),
                        ) {
                            append(remainder.substring(i + 2, end))
                        }
                        i = end + 2
                    } else {
                        append("**")
                        i += 2
                    }
                }
                c == '`' -> {
                    val end = remainder.indexOf('`', i + 1)
                    if (end > i + 1) {
                        withStyle(
                            SpanStyle(
                                fontFamily = FontFamily.Monospace,
                                background = highlightBg.copy(alpha = 0.7f),
                                color = highlightFg,
                                fontWeight = FontWeight.SemiBold,
                            ),
                        ) {
                            append(remainder.substring(i + 1, end))
                        }
                        i = end + 1
                    } else {
                        append(c)
                        i += 1
                    }
                }
                c == '*' && remainder.getOrNull(i + 1)?.isWhitespace() == false -> {
                    val end = remainder.indexOf('*', i + 1)
                    if (end > i + 1 && !remainder[end - 1].isWhitespace()) {
                        withStyle(SpanStyle(fontStyle = FontStyle.Italic)) {
                            append(remainder.substring(i + 1, end))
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
}

internal fun buildNoteHighlightedAnnotatedString(
    text: String,
    highlightBg: Color = Color(0xFFDBEAFE),
    highlightFg: Color = Color(0xFF1E3A8A),
): AnnotatedString = buildAnnotatedString {
    appendNoteHighlighted(text, highlightBg, highlightFg)
}

/**
 * Math-aware text for the native readers. Plain runs render with [Text];
 * inline math (`$...$`) flows inside the paragraph via [InlineTextContent]
 * sized to the current font size; display math (`$$...$$`) renders as a
 * centered block (horizontally scrollable when wider than the viewport).
 */
@Composable
fun MathText(
    text: String,
    modifier: Modifier = Modifier,
    style: TextStyle = MaterialTheme.typography.bodyMedium,
    color: Color = Color.Unspecified,
    highlightTerms: Boolean = false,
    highlightBackground: Color = Color(0xFFDBEAFE),
    highlightTextColor: Color = Color(0xFF1E3A8A),
) {
    val runs = remember(text) { splitMathRuns(text) }
    if (runs.isEmpty()) return
    if (runs.all { it is MathRun.Plain }) {
        val plain = runs.joinToString("") { (it as MathRun.Plain).text }
        if (highlightTerms) {
            Text(
                text = buildNoteHighlightedAnnotatedString(plain, highlightBackground, highlightTextColor),
                modifier = modifier,
                style = style,
                color = color,
            )
        } else {
            Text(
                text = plain,
                modifier = modifier,
                style = style,
                color = color,
            )
        }
        return
    }

    val density = LocalDensity.current
    val fontSize = if (style.fontSize.isSpecified) style.fontSize else 12.5.sp
    val textSizePx = with(density) { fontSize.toPx() }
    val textColor = when {
        color != Color.Unspecified -> color
        style.color != Color.Unspecified -> style.color
        else -> LocalContentColor.current
    }
    val argb = textColor.toArgb()

    val drawables = rememberMathDrawables(runs, textSizePx, argb)
    val blocks = remember(runs) { groupMathBlocks(runs) }

    Column(modifier = modifier.fillMaxWidth()) {
        blocks.forEach { block ->
            val first = block.first()
            val run = first.value
            if (run is MathRun.Display) {
                DisplayMathBlock(run.latex, drawables[first.index], style, textColor)
            } else {
                InlineMathRunText(
                    block = block,
                    drawables = drawables,
                    style = style,
                    color = textColor,
                    modifier = Modifier.fillMaxWidth(),
                    appendPlain = { plain ->
                        if (highlightTerms) {
                            appendNoteHighlighted(plain, highlightBackground, highlightTextColor)
                        } else {
                            append(plain)
                        }
                    },
                )
            }
        }
    }
}

/**
 * Renders one paragraph combining plain runs and inline math placeholders in a
 * single [Text], scaling oversized formulas down so they never clip.
 */
@Composable
internal fun InlineMathRunText(
    block: List<IndexedValue<MathRun>>,
    drawables: Map<Int, JLatexMathDrawable?>,
    style: TextStyle,
    color: Color,
    modifier: Modifier = Modifier,
    appendPlain: AnnotatedString.Builder.(String) -> Unit = { append(it) },
) {
    val density = LocalDensity.current
    BoxWithConstraints(modifier = modifier) {
        val maxWidthPx = with(density) { maxWidth.toPx() }.coerceAtLeast(1f)
        val builder = AnnotatedString.Builder()
        val inlineContent = mutableMapOf<String, InlineTextContent>()

        block.forEach { (index, run) ->
            when (run) {
                is MathRun.Plain -> builder.appendPlain(run.text)
                is MathRun.Inline -> {
                    val hasEntry = drawables.containsKey(index)
                    val drawable = drawables[index]
                    if (drawable == null) {
                        val fallbackText = latexToReadableUnicode(run.latex).ifBlank { run.latex }
                        if (!hasEntry) {
                            builder.withStyle(SpanStyle(fontStyle = FontStyle.Italic)) {
                                append(fallbackText)
                            }
                        } else {
                            builder.withStyle(SpanStyle(fontFamily = FontFamily.Serif, fontStyle = FontStyle.Italic)) {
                                append(fallbackText)
                            }
                        }
                    } else {
                        val id = "math-$index"
                        val rawW = drawable.intrinsicWidth.toFloat().coerceAtLeast(1f)
                        val rawH = drawable.intrinsicHeight.toFloat().coerceAtLeast(1f)
                        val scale = if (rawW > maxWidthPx) (maxWidthPx / rawW).coerceIn(0.6f, 1f) else 1f
                        val width = with(density) { (rawW * scale).toSp() }.let { if (it.value < 1f) 1.sp else it }
                        val height = with(density) { (rawH * scale).toSp() }.let { if (it.value < 1f) 1.sp else it }

                        builder.appendInlineContent(id, run.latex)
                        inlineContent[id] = InlineTextContent(
                            Placeholder(width, height, PlaceholderVerticalAlign.TextCenter),
                        ) {
                            Canvas(Modifier.fillMaxSize()) {
                                val canvas = drawContext.canvas.nativeCanvas
                                drawable.setBounds(
                                    0,
                                    0,
                                    drawable.intrinsicWidth.coerceAtLeast(1),
                                    drawable.intrinsicHeight.coerceAtLeast(1),
                                )
                                canvas.save()
                                canvas.scale(scale, scale)
                                drawable.draw(canvas)
                                canvas.restore()
                            }
                        }
                    }
                }
                is MathRun.Display -> Unit
            }
        }

        Text(
            text = builder.toAnnotatedString(),
            style = style,
            color = color,
            inlineContent = inlineContent,
        )
    }
}

/** Centered display-math block inside a subtle card; scrolls horizontally when wider than the viewport. */
@Composable
internal fun DisplayMathBlock(
    latex: String,
    drawable: JLatexMathDrawable?,
    style: TextStyle,
    color: Color,
    modifier: Modifier = Modifier,
) {
    BoxWithConstraints(
        modifier = modifier
            .fillMaxWidth()
            .padding(vertical = 6.dp)
            .clip(RoundedCornerShape(10.dp))
            .background(MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.25f)),
    ) {
        if (drawable == null) {
            val readable = latexToReadableUnicode(latex).ifBlank { latex }
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 12.dp, vertical = 10.dp),
                contentAlignment = Alignment.Center,
            ) {
                Text(
                    text = readable,
                    style = style.copy(fontFamily = FontFamily.Serif),
                    color = color,
                )
            }
        } else {
            val viewportWidth = this.maxWidth
            val density = LocalDensity.current
            val widthDp = with(density) { drawable.intrinsicWidth.coerceAtLeast(1).toDp() }
            val heightDp = with(density) { drawable.intrinsicHeight.coerceAtLeast(1).toDp() }
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState()),
            ) {
                Box(
                    modifier = Modifier
                        .widthIn(min = viewportWidth)
                        .padding(horizontal = 10.dp, vertical = 8.dp),
                    contentAlignment = Alignment.Center,
                ) {
                    Canvas(Modifier.size(widthDp, heightDp)) {
                        drawable.setBounds(
                            0,
                            0,
                            size.width.toInt().coerceAtLeast(1),
                            size.height.toInt().coerceAtLeast(1),
                        )
                        drawable.draw(drawContext.canvas.nativeCanvas)
                    }
                }
            }
        }
    }
}
