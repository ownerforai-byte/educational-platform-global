package com.ravikisan.platform.compose.ui.screens.notes

import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FilterChip
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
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
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ravikisan.platform.compose.navigation.Routes
import com.ravikisan.platform.compose.core.contract.MobileTopicResourceDto
import com.ravikisan.platform.compose.core.design.RnDesign
import com.ravikisan.platform.compose.data.session.SessionManager
import com.ravikisan.platform.compose.ui.components.chat.ChatMarkdown
import com.ravikisan.platform.compose.ui.components.common.SwitchableTabItem
import com.ravikisan.platform.compose.ui.components.common.SwitchableTabStyle
import com.ravikisan.platform.compose.ui.components.common.SwitchableTabsContainer
import com.ravikisan.platform.compose.ui.screens.study.ChapterExtrasState
import com.ravikisan.platform.compose.ui.screens.study.ChapterExtrasViewModel
import com.ravikisan.platform.compose.ui.screens.study.ChapterPostPanel
import com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel
import com.ravikisan.platform.compose.ui.screens.study.studyAccessLevelFor

/**
 * One note, in the website's own tab order.
 *
 * The tabs are exactly the website's (`Notes · MCQs · Numericals · Exam Tips ·
 * Bounds & Limits`) plus the two app-only extras that come from generated data
 * (`Tables`, `Diagrams`) and `Mindmap`. Every tab stays visible; a tab this note
 * cannot fill says so instead of disappearing, so the surface never contradicts
 * the site. `Resources` (the chapter's filed documents) and the owner-only
 * `Post` model paper close the row, loaded from the API rather than the shard.
 */
@Composable
fun NoteReader(
    note: TopicNote,
    unitGuide: UnitGuide?,
    onBack: () -> Unit,
    onNavigatePath: (String) -> Unit = {},
    modifier: Modifier = Modifier,
) {
    val context = LocalContext.current
    // The shard id is `<class>/<subject>/<unit>/<topic>` (content dir slugs),
    // which is the chapter scope the resources and Post endpoints resolve.
    val parts = remember(note.id) { note.id.split("/") }
    val classDir = parts.getOrElse(0) { "" }
    val subjectSlug = parts.getOrElse(1) { "" }
    val unitSlug = note.unitSlug.ifBlank { parts.getOrElse(2) { "" } }
    val track = if (classDir.endsWith("-notes")) classDir else "$classDir-notes"
    val isOwner = remember(context) {
        studyAccessLevelFor(SessionManager(context.applicationContext).getUser()) == StudyAccessLevel.OWNER
    }
    val extrasViewModel: ChapterExtrasViewModel = hiltViewModel()
    val extras by extrasViewModel.state.collectAsStateWithLifecycle()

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

    // The Resources shelf is chapter-scoped and comes from the API, so it is
    // fetched when its tab is first opened; a loaded shelf (or one still
    // loading) is not refetched on every re-open, and a failed load retries
    // from the tab's own button or by re-opening it.
    LaunchedEffect(note.id, activeTab) {
        if (
            activeTab == "Resources" &&
            classDir.isNotBlank() && subjectSlug.isNotBlank() && unitSlug.isNotBlank() &&
            extras.resources.isEmpty() && !extras.resourcesLoading
        ) {
            extrasViewModel.loadResources(classDir, subjectSlug, unitSlug)
        }
    }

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
        val readerTabs = remember(note, isOwner) { note.readerTabs(includePost = isOwner) }
        val tabItems = remember(readerTabs, note) {
            readerTabs.map { tab ->
                SwitchableTabItem(
                    id = tab,
                    label = if (note.hasContent(tab)) tab else "$tab ·",
                )
            }
        }
        val selectedIndex = readerTabs.indexOf(activeTab).let { if (it >= 0) it else 0 }

        Column(
            modifier = modifier
                .fillMaxSize()
                .background(androidx.compose.ui.graphics.Color.White),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Column(
                modifier = Modifier
                    .widthIn(max = RnDesign.ProseMaxWidth)
                    .fillMaxWidth()
                    .padding(horizontal = RnDesign.ScreenPadding, vertical = 6.dp),
                verticalArrangement = Arrangement.spacedBy(6.dp),
            ) {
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
                        maxLines = 3,
                        overflow = TextOverflow.Ellipsis,
                    )
                }
                HorizontalDivider(modifier = Modifier.padding(top = 4.dp))
            }

            SwitchableTabsContainer(
                tabs = tabItems,
                selectedIndex = selectedIndex,
                onSelectIndex = { idx -> activeTab = readerTabs[idx] },
                style = SwitchableTabStyle.PILL_ROW,
                tabBarPaddingHorizontal = RnDesign.ScreenPadding,
                modifier = Modifier
                    .widthIn(max = RnDesign.ProseMaxWidth)
                    .fillMaxWidth()
                    .weight(1f),
            ) { pageIdx ->
                val pageTab = readerTabs[pageIdx]
                val pageSections = remember(note, pageTab) { note.sections.filter { it.tab == pageTab } }
                LazyColumn(
                    modifier = Modifier.fillMaxSize(),
                    contentPadding = PaddingValues(
                        start = RnDesign.ScreenPadding,
                        end = RnDesign.ScreenPadding,
                        top = 10.dp,
                        bottom = RnDesign.ScreenPaddingWide,
                    ),
                    verticalArrangement = Arrangement.spacedBy(14.dp),
                ) {
                    when {
                        pageTab == "MCQs" && note.mcqs.isNotEmpty() -> {
                            items(note.mcqs, key = { "mcq:${it.question}" }) { mcq ->
                                McqCard(mcq)
                            }
                        }

                        pageTab == "Numericals" && note.exercises.isNotEmpty() -> {
                            items(note.exercises, key = { "ex:${it.question}" }) { exercise ->
                                ExerciseCard(exercise)
                            }
                        }

                        pageTab == "Tables" -> {
                            if (note.tables.isEmpty()) {
                                item(key = "no-tables") { EmptyTabNotice(pageTab) }
                            } else {
                                items(note.tables, key = { "table:${it.caption}" }) { table ->
                                    NoteDataTable(table)
                                }
                            }
                        }

                        pageTab == "Diagrams" -> {
                            item(key = "diagrams-h") { SectionLabel("Diagram") }
                            items(note.diagrams, key = { "diagram:${it.searchQuery}" }) { diagram ->
                                NoteDiagramCard(diagram, caption = note.title)
                            }
                        }

                        pageTab == "Mindmap" -> {
                            val mindmap = note.mindmap
                            if (mindmap == null) {
                                item(key = "no-mindmap") { EmptyTabNotice(pageTab) }
                            } else {
                                item(key = "mindmap") { MindmapCard(mindmap) }
                            }
                        }

                        pageTab == "Resources" -> {
                            item(key = "resources") {
                                NoteResourcesShelf(
                                    state = extras,
                                    onRetry = { extrasViewModel.loadResources(classDir, subjectSlug, unitSlug) },
                                    onOpen = { resource ->
                                        when {
                                            resource.url.startsWith("/") ->
                                                onNavigatePath(
                                                    Routes.webPage(
                                                        "/pdfs/read?src=${Uri.encode(resource.url)}&title=${Uri.encode(resource.title)}",
                                                        resource.title,
                                                    ),
                                                )
                                            else -> runCatching {
                                                context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(resource.url)))
                                            }
                                        }
                                    },
                                )
                            }
                        }

                        pageTab == "Post" -> {
                            item(key = "post") {
                                ChapterPostPanel(
                                    chapterTitle = note.title,
                                    scope = "$track/$subjectSlug/$unitSlug",
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .height(560.dp),
                                )
                            }
                        }

                        else -> {
                            if (unitGuide != null && pageTab == note.tabs.firstOrNull()) {
                                item(key = "guide") { UnitGuideCard(unitGuide) }
                            }

                            if (pageSections.isEmpty()) {
                                item(key = "empty") { EmptyTabNotice(pageTab) }
                            } else {
                                items(pageSections, key = { "sec:${it.key}" }) { section ->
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

/**
 * The chapter's filed documents (`/api/mobile/notes/resources`) inside the
 * offline reader — the same shelf the chapter screen and the routed topic
 * Resources tab show. Site-relative documents open through the web PDF
 * viewer (or their own route for docx); external Drive previews go to the
 * system handler, [onOpen] decides which.
 */
@Composable
private fun NoteResourcesShelf(
    state: ChapterExtrasState,
    onRetry: () -> Unit,
    onOpen: (MobileTopicResourceDto) -> Unit,
) {
    val scheme = MaterialTheme.colorScheme
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .border(RnDesign.Hairline, scheme.outlineVariant, RnDesign.CardShape)
            .padding(RnDesign.CardPadding),
        verticalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        Text(
            "Chapter Books & Resources",
            style = MaterialTheme.typography.titleMedium,
            fontWeight = FontWeight.Bold,
        )
        when {
            state.resourcesLoading -> Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                CircularProgressIndicator(Modifier.size(16.dp), strokeWidth = 2.dp)
                Text("Loading documents…", style = MaterialTheme.typography.bodySmall)
            }
            state.resourcesError != null -> {
                Text(
                    state.resourcesError,
                    style = MaterialTheme.typography.bodySmall,
                    color = scheme.error,
                )
                OutlinedButton(onClick = onRetry) { Text("Try again") }
            }
            state.resources.isEmpty() -> Text(
                "No documents are filed under this chapter yet.",
                style = MaterialTheme.typography.bodySmall,
                color = scheme.onSurfaceVariant,
            )
            else -> state.resources.forEach { doc ->
                Row(
                    Modifier
                        .fillMaxWidth()
                        .clickable { onOpen(doc) }
                        .padding(vertical = 6.dp),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Column(Modifier.weight(1f)) {
                        Text(doc.title, style = MaterialTheme.typography.bodySmall, fontWeight = FontWeight.SemiBold)
                        val meta = listOfNotNull(doc.kind.ifBlank { null }, doc.source.ifBlank { null }).joinToString(" · ")
                        if (meta.isNotEmpty() || doc.description.isNotBlank()) {
                            Text(
                                if (doc.description.isNotBlank()) doc.description else meta,
                                style = MaterialTheme.typography.labelSmall,
                                color = scheme.onSurfaceVariant,
                                maxLines = 2,
                                overflow = TextOverflow.Ellipsis,
                            )
                        }
                    }
                    Text("Open", style = MaterialTheme.typography.labelMedium, color = scheme.primary)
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
