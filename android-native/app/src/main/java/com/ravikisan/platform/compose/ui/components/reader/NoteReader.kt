package com.ravikisan.platform.compose.ui.components.reader

import androidx.compose.foundation.background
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
                MathText(
                    text = paragraph,
                    style = MaterialTheme.typography.bodyMedium,
                    color = PaperInk,
                    highlightTerms = true,
                    highlightBackground = highlightBg,
                    highlightTextColor = accent,
                )
            }
        }
    }
}
