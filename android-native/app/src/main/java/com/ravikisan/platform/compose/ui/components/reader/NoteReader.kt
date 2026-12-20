package com.ravikisan.platform.compose.ui.components.reader

import androidx.compose.foundation.background
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.ravikisan.platform.compose.ui.theme.LocalRnPalette

/** One reader section: a heading plus its paragraphs, in curriculum order. */
data class NoteSection(
    val heading: String,
    val paragraphs: List<String>,
)

private val PaperInk = Color(0xFF09090B)
private val PaperMutedInk = Color(0xFF3F3F46)
private val PaperBorder = Color(0xFFE4E4E7)
private val PaperHighlightBg = Color(0xFFF1F5F9)

/**
 * Note reader — renders academic study notes on crisp plain white (`#FFFFFF`)
 * paper with black (`#09090B`) ink and monochrome pill highlights around key terms,
 * preserving inline/display LaTeX via [MathText].
 */
/** One piece of a note item: prose, or a markdown pipe table. */
sealed interface NoteBlock {
    data class Text(val text: String) : NoteBlock
    data class Table(val header: List<String>, val rows: List<List<String>>) : NoteBlock
}

/** A `| a | b |` row split into trimmed cells (an optional trailing pipe is dropped). */
internal fun tableCells(line: String): List<String> {
    var body = line.trim()
    if (body.startsWith("|")) body = body.substring(1)
    if (body.endsWith("|")) body = body.dropLast(1)
    return body.split('|').map { it.trim() }
}

/** `|---|---|` / `|:--|--:|` - the alignment row under a table header. */
internal fun isTableDivider(line: String): Boolean {
    val cells = tableCells(line)
    return cells.isNotEmpty() && cells.all { it.matches(Regex(""":?-{1,}:?""")) }
}

/**
 * Splits one note item into prose and tables. A table is a `| … |` header line,
 * an alignment divider and zero or more body rows; consecutive lines form one
 * table. Blank separators are kept inside prose so paragraph breaks survive.
 */
internal fun splitNoteBlocks(item: String): List<NoteBlock> {
    val lines = item.split('\n')
    val blocks = mutableListOf<NoteBlock>()
    val prose = StringBuilder()
    fun flushProse() {
        val text = prose.toString().trim('\n')
        if (text.isNotBlank()) blocks.add(NoteBlock.Text(text))
        prose.setLength(0)
    }
    var i = 0
    while (i < lines.size) {
        val line = lines[i]
        val next = lines.getOrNull(i + 1)
        if (line.trim().startsWith("|") && next != null && isTableDivider(next)) {
            flushProse()
            val header = tableCells(line)
            val rows = mutableListOf<List<String>>()
            var j = i + 2
            while (j < lines.size && lines[j].trim().startsWith("|")) {
                rows.add(tableCells(lines[j]))
                j += 1
            }
            blocks.add(NoteBlock.Table(header, rows))
            i = j
        } else {
            prose.append(line).append('\n')
            i += 1
        }
    }
    flushProse()
    return blocks
}

@Composable
fun NoteReader(
    title: String,
    intro: String?,
    sections: List<NoteSection>,
    modifier: Modifier = Modifier,
) {
    val accent = PaperInk
    val highlightBg = PaperHighlightBg
    val shape = RoundedCornerShape(18.dp)

    Column(
        modifier = modifier
            .fillMaxWidth()
            .clip(shape)
            .background(Color.White)
            .border(1.dp, PaperBorder, shape)
            .padding(horizontal = 18.dp, vertical = 18.dp),
    ) {
        MathText(
            text = title,
            style = MaterialTheme.typography.headlineSmall.copy(fontWeight = FontWeight.Bold),
            color = PaperInk,
        )
        Spacer(Modifier.height(6.dp))
        HorizontalDivider(color = PaperBorder)
        if (!intro.isNullOrBlank()) {
            Spacer(Modifier.height(10.dp))
            MathText(
                text = intro,
                style = MaterialTheme.typography.bodyMedium,
                color = PaperMutedInk,
                highlightTerms = true,
                highlightBackground = highlightBg,
                highlightTextColor = accent,
            )
        }
        Spacer(Modifier.height(16.dp))
        sections.forEachIndexed { sectionIndex, section ->
            if (sectionIndex > 0) Spacer(Modifier.height(20.dp))
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(8.dp))
                    .background(highlightBg.copy(alpha = 0.55f))
                    .padding(horizontal = 10.dp, vertical = 7.dp),
            ) {
                Box(
                    Modifier
                        .width(3.dp)
                        .height(16.dp)
                        .clip(RoundedCornerShape(2.dp))
                        .background(accent),
                )
                MathText(
                    text = section.heading,
                    style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                    color = accent,
                )
            }
            Spacer(Modifier.height(10.dp))
            section.paragraphs.forEachIndexed { index, paragraph ->
                if (index > 0) Spacer(Modifier.height(10.dp))
                splitNoteBlocks(paragraph).forEach { block ->
                    when (block) {
                        is NoteBlock.Text -> MathText(
                            text = block.text,
                            style = MaterialTheme.typography.bodyMedium,
                            color = PaperInk,
                            highlightTerms = true,
                            highlightBackground = highlightBg,
                            highlightTextColor = accent,
                        )
                        is NoteBlock.Table -> NoteTable(block.header, block.rows)
                    }
                }
            }
        }
    }
}

/**
 * A markdown pipe table as a real table: shaded header row, one row per line,
 * each cell's text going through MathText so LaTeX inside cells still renders.
 * Wide tables scroll horizontally instead of squeezing their cells.
 */
@Composable
private fun NoteTable(header: List<String>, rows: List<List<String>>) {
    val columns = maxOf(header.size, rows.maxOfOrNull { it.size } ?: 0)
    if (columns == 0) return
    val border = PaperBorder
    Column(
        Modifier
            .fillMaxWidth()
            .horizontalScroll(rememberScrollState())
            .clip(RoundedCornerShape(8.dp))
            .border(1.dp, border, RoundedCornerShape(8.dp)),
    ) {
        Row(Modifier.fillMaxWidth().background(PaperHighlightBg.copy(alpha = 0.6f))) {
            for (c in 0 until columns) {
                TableCell(header.getOrNull(c).orEmpty(), bold = true, Modifier.weight(1f))
            }
        }
        rows.forEachIndexed { r, row ->
            HorizontalDivider(color = border)
            Row(Modifier.fillMaxWidth().background(if (r % 2 == 0) Color.White else Color(0xFFFAFAFA))) {
                for (c in 0 until columns) {
                    TableCell(row.getOrNull(c).orEmpty(), bold = false, Modifier.weight(1f))
                }
            }
        }
    }
}

@Composable
private fun TableCell(text: String, bold: Boolean, modifier: Modifier = Modifier) {
    Box(modifier.padding(horizontal = 8.dp, vertical = 6.dp)) {
        MathText(
            text = text,
            style = MaterialTheme.typography.bodySmall.copy(fontWeight = if (bold) FontWeight.SemiBold else FontWeight.Normal),
            color = PaperInk,
        )
    }
}
