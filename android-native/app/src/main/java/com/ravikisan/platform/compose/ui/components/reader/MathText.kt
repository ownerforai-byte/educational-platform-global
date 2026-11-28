package com.ravikisan.platform.compose.ui.components.reader

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.foundation.text.InlineTextContent
import androidx.compose.foundation.text.appendInlineContent
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.Placeholder
import androidx.compose.ui.text.PlaceholderVerticalAlign
import androidx.compose.ui.text.TextStyle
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

    /** Display math body without its delimiters (web: `$$...$$` or `\[...\]`). */
    data class Display(val latex: String) : MathRun
}

/**
 * Splits [text] into plain-text and math runs using the same delimiters as the
 * website's remark-math + KaTeX pipeline (frontend/lib/content/pipeline.ts):
 *
 *  - `$$...$$` -> display (checked before single dollars, may span lines)
 *  - `$...$`   -> inline, with remark-math currency guards: the opening dollar
 *    must not be followed by whitespace, the closing dollar must not be
 *    preceded by whitespace nor followed by a digit (so "costs $5 and $10"
 *    stays plain text)
 *  - `\(...\)` -> inline, `\[...\]` -> display (also accepted by remark-math)
 *  - `\$`      -> a literal dollar in plain text; it never opens/closes math
 *  - an unclosed delimiter is emitted as literal text and scanning continues
 *  - the empty string yields an empty list; adjacent plain runs are merged
 *
 * Spike simplification vs remark-math: inline bodies may span newlines (the
 * web forbids blank lines inside text math). Bodies are kept verbatim.
 */
fun splitMathRuns(text: String): List<MathRun> {
    if (text.isEmpty()) return emptyList()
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

// ---------------------------------------------------------------------------
// Compose rendering — JLaTeXMath Android (ru.noties:jlatexmath-android:0.2.0).
// The library auto-initializes via its manifest-merged JLatexMathInitProvider;
// no WebView, no native .so, fully offline.
// ---------------------------------------------------------------------------

/**
 * Math-aware text for the native readers. Plain runs render with [Text];
 * inline math (`$...$`) flows inside the paragraph via [InlineTextContent]
 * sized to the current font size; display math (`$$...$$`) renders as a
 * centered block (horizontally scrollable when wider than the viewport).
 *
 * Rendering happens off the main thread; while it is in flight the raw source
 * text is shown. Any formula that fails to parse falls back to its raw LaTeX
 * source — this composable never throws for bad input.
 *
 * Requires `implementation("ru.noties:jlatexmath-android:0.2.0")` in
 * app/build.gradle.kts (orchestrator-owned).
 */
@Composable
fun MathText(
    text: String,
    modifier: Modifier = Modifier,
    style: TextStyle = MaterialTheme.typography.bodyMedium,
    color: Color = Color.Unspecified,
) {
    val runs = remember(text) { splitMathRuns(text) }
    if (runs.isEmpty()) return
    if (runs.all { it is MathRun.Plain }) {
        Text(
            text = runs.joinToString("") { (it as MathRun.Plain).text },
            modifier = modifier,
            style = style,
            color = color,
        )
        return
    }

    val density = LocalDensity.current
    val fontSize = if (style.fontSize.isSpecified) style.fontSize else 14.sp
    val textSizePx = with(density) { fontSize.toPx() }
    val textColor = when {
        color != Color.Unspecified -> color
        style.color != Color.Unspecified -> style.color
        else -> LocalContentColor.current
    }
    val argb = textColor.toArgb()

    // Parse every math run off the main thread. null value = render failure.
    val drawables by produceState<Map<Int, JLatexMathDrawable?>?>(null, runs, textSizePx, argb) {
        value = withContext(Dispatchers.Default) {
            runs.mapIndexedNotNull { index, run ->
                val latex = when (run) {
                    is MathRun.Inline -> run.latex
                    is MathRun.Display -> run.latex
                    else -> return@mapIndexedNotNull null
                }
                // KaTeX parity: inline 1em, display 1.21em.
                val sizePx = if (run is MathRun.Display) textSizePx * 1.21f else textSizePx
                val align = if (run is MathRun.Display) {
                    JLatexMathDrawable.ALIGN_CENTER
                } else {
                    JLatexMathDrawable.ALIGN_LEFT
                }
                index to runCatching {
                    JLatexMathDrawable.builder(latex)
                        .textSize(sizePx)
                        .color(argb)
                        .align(align)
                        .build()
                }.getOrNull()
            }.toMap()
        }
    }

    val resolved = drawables
    if (resolved == null) {
        // Still rendering: show the raw source rather than an empty gap.
        Text(text = text, modifier = modifier, style = style, color = color)
        return
    }

    val blocks = remember(runs) { groupMathBlocks(runs) }
    Column(modifier = modifier.fillMaxWidth()) {
        blocks.forEach { block ->
            val first = block.first()
            val run = first.value
            if (run is MathRun.Display) {
                DisplayMathBlock(run, resolved[first.index], style, color)
            } else {
                MathSegmentText(block, resolved, style, color)
            }
        }
    }
}

/** Groups runs into blocks: each Display run is its own block, the rest merge. */
private fun groupMathBlocks(runs: List<MathRun>): List<List<IndexedValue<MathRun>>> {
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

/** One paragraph: plain runs + inline math placeholders in a single Text. */
@Composable
private fun MathSegmentText(
    block: List<IndexedValue<MathRun>>,
    drawables: Map<Int, JLatexMathDrawable?>,
    style: TextStyle,
    color: Color,
) {
    val density = LocalDensity.current
    val builder = AnnotatedString.Builder()
    val inlineContent = mutableMapOf<String, InlineTextContent>()
    block.forEach { (index, run) ->
        when (run) {
            is MathRun.Plain -> builder.append(run.text)
            is MathRun.Inline -> {
                val drawable = drawables[index]
                if (drawable == null) {
                    builder.append("$" + run.latex + "$") // raw-LaTeX fallback
                } else {
                    val id = "math-$index"
                    val width = with(density) { drawable.intrinsicWidth.toSp() }
                    val height = with(density) { drawable.intrinsicHeight.toSp() }
                    builder.appendInlineContent(id, run.latex)
                    inlineContent[id] = InlineTextContent(
                        Placeholder(width, height, PlaceholderVerticalAlign.TextCenter),
                    ) {
                        Canvas(Modifier.fillMaxSize()) {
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
            is MathRun.Display -> Unit // display runs are their own blocks
        }
    }
    Text(
        text = builder.toAnnotatedString(),
        modifier = Modifier.fillMaxWidth(),
        style = style,
        color = color,
        inlineContent = inlineContent,
    )
}

/** Centered display-math block; scrolls horizontally when wider than the viewport. */
@Composable
private fun DisplayMathBlock(
    run: MathRun.Display,
    drawable: JLatexMathDrawable?,
    style: TextStyle,
    color: Color,
) {
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 8.dp),
        contentAlignment = Alignment.Center,
    ) {
        if (drawable == null) {
            Text(text = "$$" + run.latex + "$$", style = style, color = color)
        } else {
            val density = LocalDensity.current
            val width = with(density) { drawable.intrinsicWidth.toDp() }
            val height = with(density) { drawable.intrinsicHeight.toDp() }
            Canvas(
                Modifier
                    .horizontalScroll(rememberScrollState())
                    .size(width, height),
            ) {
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