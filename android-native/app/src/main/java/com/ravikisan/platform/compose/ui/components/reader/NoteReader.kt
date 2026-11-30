package com.ravikisan.platform.compose.ui.components.reader

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

/** One reader section: a heading plus its paragraphs, in curriculum order. */
data class NoteSection(
    val heading: String,
    val paragraphs: List<String>,
)

/**
 * Note reader v3 — presentation parity with the website's document reader
 * (features/docs/doc-view.tsx + academic-doc-layout.tsx): ONE continuous
 * document flow — a document title, optional standfirst, then sections with
 * rule-underlined headings (web `DocSectionHeading`) and body paragraphs.
 * Paragraphs are parsed for LaTeX delimiters (`$...$`, `$$...$$`, `\(...\)`,
 * `\[...\]`) and rendered via JLaTeXMath with KaTeX parity (inline 1em,
 * display 1.21em centered).
 *
 * Pure presentational component: content comes in, no data source of its own,
 * so it can be reused by the study screen, notes archive, search results and
 * AI answers.
 */
@Composable
fun NoteReader(
    title: String,
    intro: String?,
    sections: List<NoteSection>,
    modifier: Modifier = Modifier,
) {
    Column(modifier = modifier.fillMaxWidth()) {
        MathText(title, style = MaterialTheme.typography.headlineSmall, color = MaterialTheme.colorScheme.onSurface)
        Spacer(Modifier.height(4.dp))
        HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
        if (!intro.isNullOrBlank()) {
            Spacer(Modifier.height(8.dp))
            MathText(intro, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
        Spacer(Modifier.height(16.dp))
        sections.forEachIndexed { sectionIndex, section ->
            if (sectionIndex > 0) Spacer(Modifier.height(20.dp))
            // Web DocSectionHeading: rule-underlined bold section heading.
            MathText(
                section.heading,
                style = MaterialTheme.typography.titleMedium,
                color = MaterialTheme.colorScheme.onSurface,
            )
            Spacer(Modifier.height(6.dp))
            HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
            Spacer(Modifier.height(8.dp))
            section.paragraphs.forEachIndexed { index, paragraph ->
                if (index > 0) Spacer(Modifier.height(10.dp))
                MathText(paragraph, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurface)
            }
        }
    }
}
