package com.ravikisan.platform.compose.ui.screens.notes

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material3.FilterChip
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.ravikisan.platform.compose.core.design.RnDesign
import com.ravikisan.platform.compose.ui.components.chat.ChatMarkdown

/**
 * One note, in the website's own tab order.
 *
 * The tabs are exactly the website's (`Notes · MCQs · Numericals · Exam Tips ·
 * Bounds & Limits`) plus the two app-only extras that come from generated data
 * (`Tables`, `Diagrams`) and `Mindmap`. Every tab stays visible; a tab this note
 * cannot fill says so instead of disappearing, so the surface never contradicts
 * the site.
 */
@Composable
fun NoteReader(
    note: TopicNote,
    unitGuide: UnitGuide?,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val paperScheme = MaterialTheme.colorScheme.copy(
        background = androidx.compose.ui.graphics.Color.White,
        onBackground = androidx.compose.ui.graphics.Color(0xFF09090B),
        surface = androidx.compose.ui.graphics.Color.White,
        onSurface = androidx.compose.ui.graphics.Color(0xFF09090B),
        surfaceVariant = androidx.compose.ui.graphics.Color(0xFFF5F5F6),
        onSurfaceVariant = androidx.compose.ui.graphics.Color(0xFF3F3F46),
        surfaceContainerLowest = androidx.compose.ui.graphics.Color.White,
        outlineVariant = androidx.compose.ui.graphics.Color(0xFFE4E4E7),
        primary = androidx.compose.ui.graphics.Color(0xFF09090B),
    )
    var activeTab by rememberSaveable(note.id) { mutableStateOf(note.tabs.firstOrNull().orEmpty()) }

    val sections = remember(note, activeTab) {
        note.sections.filter { it.tab == activeTab }
    }

    LaunchedEffect(note.id, activeTab, sections) {
        val headings = sections.mapNotNull { it.heading.trim().takeIf { h -> h.isNotEmpty() } }.take(6)
        val excerpt = note.summary.trim().ifBlank {
            sections.firstOrNull()?.items?.firstOrNull()?.trim().orEmpty()
        }.replace(Regex("\\s+"), " ").take(180)
        val digest = buildString {
            append("Tab: ").append(activeTab.ifBlank { "Notes" })
            if (note.unitTitle.isNotBlank()) append(" · ").append(note.unitTitle)
            if (headings.isNotEmpty()) append(" | Sections: ").append(headings.joinToString(", "))
            if (excerpt.isNotEmpty()) append(" | ").append(excerpt)
        }.take(480)
        com.ravikisan.platform.compose.ui.components.agent.PageAgentContextBus.updateFrame(
            routePattern = null,
            frameSummary = digest,
            topicOverride = note.title.takeIf { it.isNotBlank() },
            titleOverride = note.title.takeIf { it.isNotBlank() },
        )
    }

    MaterialTheme(colorScheme = paperScheme) {
        val scheme = MaterialTheme.colorScheme
        Box(
            modifier = modifier.fillMaxSize().background(androidx.compose.ui.graphics.Color.White),
            contentAlignment = Alignment.TopCenter,
        ) {
        LazyColumn(
            modifier = Modifier.widthIn(max = RnDesign.ProseMaxWidth).fillMaxSize(),
            contentPadding = PaddingValues(
                start = RnDesign.ScreenPadding,
                end = RnDesign.ScreenPadding,
                top = 8.dp,
                bottom = RnDesign.ScreenPaddingWide,
            ),
            verticalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            item(key = "bar") {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    IconButton(onClick = onBack) {
                        Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back to the library")
                    }
                    Text(
                        note.unitTitle,
                        style = MaterialTheme.typography.labelMedium,
                        color = scheme.onSurfaceVariant,
                    )
                }
            }

            item(key = "title") {
                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text(
                        note.title,
                        style = MaterialTheme.typography.headlineSmall,
                        fontWeight = FontWeight.Bold,
                        color = scheme.onSurface,
                    )
                    if (note.summary.isNotBlank()) {
                        Text(
                            note.summary,
                            style = MaterialTheme.typography.bodyMedium,
                            color = scheme.onSurfaceVariant,
                        )
                    }
                    HorizontalDivider(modifier = Modifier.padding(top = 4.dp))
                }
            }

            item(key = "tabs") {
                LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    items(note.availableTabs) { tab ->
                        FilterChip(
                            selected = activeTab == tab,
                            onClick = { activeTab = tab },
                            label = {
                                Text(
                                    if (note.hasContent(tab)) tab else "$tab ·",
                                    style = MaterialTheme.typography.labelSmall,
                                )
                            },
                        )
                    }
                }
            }

            when {
                activeTab == "MCQs" && note.mcqs.isNotEmpty() -> {
                    items(note.mcqs, key = { "mcq:${it.question}" }) { mcq ->
                        McqCard(mcq)
                    }
                }

                activeTab == "Numericals" && note.exercises.isNotEmpty() -> {
                    items(note.exercises, key = { "ex:${it.question}" }) { exercise ->
                        ExerciseCard(exercise)
                    }
                }

                activeTab == "Tables" -> {
                    if (note.tables.isEmpty()) {
                        item(key = "no-tables") { EmptyTabNotice(activeTab) }
                    } else {
                        items(note.tables, key = { "table:${it.caption}" }) { table ->
                            NoteDataTable(table)
                        }
                    }
                }

                activeTab == "Diagrams" -> {
                    item(key = "diagrams-h") { SectionLabel("Diagram") }
                    items(note.diagrams, key = { "diagram:${it.searchQuery}" }) { diagram ->
                        NoteDiagramCard(diagram, caption = note.title)
                    }
                }

                activeTab == "Mindmap" -> {
                    val mindmap = note.mindmap
                    if (mindmap == null) {
                        item(key = "no-mindmap") { EmptyTabNotice(activeTab) }
                    } else {
                        item(key = "mindmap") { MindmapCard(mindmap) }
                    }
                }

                else -> {
                    // Unit guide (class-11 theory note for this unit), shown on the
                    // first tab only — it is unit context, not a per-topic section.
                    if (unitGuide != null && activeTab == note.tabs.firstOrNull()) {
                        item(key = "guide") { UnitGuideCard(unitGuide) }
                    }

                    if (sections.isEmpty()) {
                        item(key = "empty") { EmptyTabNotice(activeTab) }
                    } else {
                        items(sections, key = { "sec:${it.key}" }) { section ->
                            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                SectionLabel(section.heading)
                                section.items.forEach { line ->
                                    Row(
                                        Modifier
                                            .fillMaxWidth()
                                            .border(RnDesign.Hairline, scheme.outlineVariant, RnDesign.RowShape)
                                            .background(androidx.compose.ui.graphics.Color.White, RnDesign.RowShape)
                                            .padding(12.dp),
                                    ) {
                                        ChatMarkdown(content = line, highlightKeyTerms = true, modifier = Modifier.fillMaxWidth())
                                    }
                                }
                            }
                        }
                    }
                }
            }

            item(key = "foot") {
                Text(
                    "Bundled with the app — this note reads without a connection.",
                    style = MaterialTheme.typography.labelSmall,
                    color = scheme.onSurfaceVariant,
                )
            }
        }
        }
    }
}

@Composable
private fun UnitGuideCard(guide: UnitGuide) {
    val scheme = MaterialTheme.colorScheme
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .border(RnDesign.Hairline, scheme.outlineVariant, RnDesign.CardShape)
            .padding(RnDesign.CardPadding),
        verticalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        Text(
            "UNIT GUIDE · ${guide.title.uppercase()}",
            style = MaterialTheme.typography.labelSmall,
            fontWeight = FontWeight.Bold,
            color = scheme.primary,
        )
        guide.sections.filter { it.tab == "Notes" }.forEach { section ->
            section.items.forEach { line ->
                ChatMarkdown(content = line, modifier = Modifier.fillMaxWidth())
            }
        }
        guide.tables.forEach { NoteDataTable(it) }
    }
}

@Composable
private fun McqCard(mcq: NoteMcq) {
    val scheme = MaterialTheme.colorScheme
    var picked by rememberSaveable(mcq.question) { mutableStateOf<String?>(null) }
    val answered = picked != null
    val correctIndex = remember(mcq) {
        val key = mcq.answer.trim().uppercase()
        when {
            key.length == 1 && key[0] in 'A'..'Z' -> key[0] - 'A'
            else -> mcq.options.indexOfFirst { it.equals(mcq.answer.trim(), ignoreCase = true) }
        }
    }

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .border(RnDesign.Hairline, scheme.outlineVariant, RnDesign.CardShape)
            .padding(RnDesign.CardPadding),
        verticalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        ChatMarkdown(content = mcq.question, modifier = Modifier.fillMaxWidth())
        mcq.options.forEachIndexed { index, option ->
            val isCorrect = index == correctIndex
            val isPicked = picked == option
            val tone = when {
                !answered -> scheme.surfaceVariant.copy(alpha = 0.35f)
                isCorrect -> scheme.primary.copy(alpha = 0.18f)
                isPicked -> scheme.error.copy(alpha = 0.15f)
                else -> scheme.surfaceVariant.copy(alpha = 0.2f)
            }
            Surface(
                onClick = { if (!answered) picked = option },
                modifier = Modifier.fillMaxWidth(),
                shape = RnDesign.RowShape,
                color = tone,
            ) {
                Row(Modifier.padding(horizontal = 10.dp, vertical = 8.dp)) {
                    Text(
                        "${'A' + index}. ",
                        style = MaterialTheme.typography.bodySmall,
                        fontWeight = FontWeight.Bold,
                        color = scheme.onSurfaceVariant,
                    )
                    ChatMarkdown(content = option, modifier = Modifier.weight(1f))
                    if (answered && isCorrect) Text(" ✓", color = scheme.primary, fontWeight = FontWeight.Bold)
                    else if (answered && isPicked) Text(" ✕", color = scheme.error, fontWeight = FontWeight.Bold)
                }
            }
        }
        if (answered) {
            Text(
                "Answer: ${mcq.answer}",
                style = MaterialTheme.typography.labelSmall,
                fontWeight = FontWeight.SemiBold,
                color = scheme.primary,
            )
        }
    }
}

@Composable
private fun ExerciseCard(exercise: NoteExercise) {
    val scheme = MaterialTheme.colorScheme
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .border(RnDesign.Hairline, scheme.outlineVariant, RnDesign.CardShape)
            .padding(RnDesign.CardPadding),
        verticalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        ChatMarkdown(content = exercise.question, modifier = Modifier.fillMaxWidth())
        exercise.steps.forEachIndexed { index, step ->
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                Text(
                    "${index + 1}.",
                    style = MaterialTheme.typography.bodySmall,
                    fontWeight = FontWeight.Bold,
                    color = scheme.primary,
                )
                ChatMarkdown(content = step, modifier = Modifier.weight(1f))
            }
        }
        if (exercise.answer.isNotBlank()) {
            Surface(color = scheme.primary.copy(alpha = 0.12f), shape = RnDesign.RowShape) {
                Row(Modifier.padding(10.dp)) {
                    Text(
                        "Answer  ",
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.Bold,
                        color = scheme.primary,
                    )
                    ChatMarkdown(content = exercise.answer, modifier = Modifier.weight(1f))
                }
            }
        }
    }
}

@Composable
private fun MindmapCard(mindmap: NoteMindmap) {
    val scheme = MaterialTheme.colorScheme
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .border(RnDesign.Hairline, scheme.outlineVariant, RnDesign.CardShape)
            .padding(RnDesign.CardPadding),
        verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        if (mindmap.central.isNotBlank()) {
            Text(
                mindmap.central,
                style = MaterialTheme.typography.titleSmall,
                fontWeight = FontWeight.Bold,
                color = scheme.primary,
            )
        }
        mindmap.branches.forEach { branch ->
            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(
                    branch.topic,
                    style = MaterialTheme.typography.labelMedium,
                    fontWeight = FontWeight.SemiBold,
                    color = scheme.onSurface,
                )
                branch.subtopics.forEach { leaf ->
                    Column(Modifier.padding(start = 12.dp), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                        Text(
                            "• ${leaf.name}",
                            style = MaterialTheme.typography.bodySmall,
                            fontWeight = FontWeight.SemiBold,
                            color = scheme.onSurface,
                        )
                        leaf.points.forEach { point ->
                            ChatMarkdown(
                                content = "– $point",
                                highlightKeyTerms = true,
                                modifier = Modifier.padding(start = 8.dp).fillMaxWidth(),
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun EmptyTabNotice(tab: String) {
    val scheme = MaterialTheme.colorScheme
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .background(scheme.surfaceVariant.copy(alpha = 0.3f), RnDesign.CardShape)
            .padding(RnDesign.CardPadding),
        verticalArrangement = Arrangement.spacedBy(4.dp),
    ) {
        Text(
            "$tab is not authored for this topic",
            style = MaterialTheme.typography.titleSmall,
            fontWeight = FontWeight.Bold,
            color = scheme.onSurface,
        )
        Text(
            "The website shows the same gap on this topic. The other tabs carry the full note.",
            style = MaterialTheme.typography.bodySmall,
            color = scheme.onSurfaceVariant,
        )
    }
}

/**
 * A note table drawn with Compose: header row, hairline separators, equal cell
 * weights. Long cells wrap instead of clipping, which is what the website's
 * markdown tables do on mobile.
 */
@Composable
fun NoteDataTable(table: NoteTableData) {
    val scheme = MaterialTheme.colorScheme
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .border(RnDesign.Hairline, scheme.outlineVariant, RnDesign.CardShape),
    ) {
        if (table.caption.isNotBlank()) {
            Text(
                table.caption,
                style = MaterialTheme.typography.labelMedium,
                fontWeight = FontWeight.SemiBold,
                color = scheme.onSurface,
                modifier = Modifier
                    .fillMaxWidth()
                    .background(scheme.surfaceVariant.copy(alpha = 0.5f))
                    .padding(horizontal = 10.dp, vertical = 8.dp),
            )
        }
        if (table.headers.isNotEmpty()) {
            Row(Modifier.fillMaxWidth().padding(horizontal = 10.dp, vertical = 8.dp)) {
                table.headers.forEach { header ->
                    Text(
                        header,
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.Bold,
                        color = scheme.onSurfaceVariant,
                        modifier = Modifier.weight(1f).padding(end = 6.dp),
                    )
                }
            }
            HorizontalDivider(color = scheme.outlineVariant)
        }
        table.rows.forEachIndexed { rowIndex, row ->
            Row(Modifier.fillMaxWidth().padding(horizontal = 10.dp, vertical = 8.dp)) {
                row.forEach { cell ->
                    Text(
                        cell,
                        style = MaterialTheme.typography.bodySmall,
                        color = scheme.onSurface,
                        modifier = Modifier.weight(1f).padding(end = 6.dp),
                    )
                }
            }
            if (rowIndex != table.rows.lastIndex) {
                HorizontalDivider(color = scheme.outlineVariant.copy(alpha = 0.5f))
            }
        }
    }
}

/** Small uppercase section heading, shared by the library and the reader. */
@Composable
internal fun SectionLabel(text: String) {
    Text(
        text.uppercase(),
        style = MaterialTheme.typography.labelSmall,
        fontWeight = FontWeight.Bold,
        color = MaterialTheme.colorScheme.primary,
        modifier = Modifier.padding(top = 8.dp),
    )
}
