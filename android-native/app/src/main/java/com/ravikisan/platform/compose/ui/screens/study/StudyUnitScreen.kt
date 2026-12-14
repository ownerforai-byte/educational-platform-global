package com.ravikisan.platform.compose.ui.screens.study

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.Bookmark
import androidx.compose.material.icons.filled.BookmarkBorder
import androidx.compose.material.icons.filled.CloudOff
import androidx.compose.material3.Button
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ravikisan.platform.compose.ui.components.reader.NoteReader
import com.ravikisan.platform.compose.ui.components.reader.NoteSection
import com.ravikisan.platform.compose.ui.components.web.EmbeddedWebsiteContent

/**
 * Study unit screen — renders the shared website chapter/topic study experience
 * (`/{track}/{subject}/chapters/{unit}`) inside native chrome with shared
 * Firebase session authentication, plus offline Room-cached [NoteReader] fallback.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun StudyUnitScreen(
    unitId: String,
    onBack: (() -> Unit)? = null,
    onNavigatePath: ((String) -> Boolean)? = null,
    viewModel: StudyUnitViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    var preferInteractiveWeb by rememberSaveable(unitId) { mutableStateOf(false) }

    LaunchedEffect(unitId) { viewModel.load(unitId) }

    val showOfflineNotes = state.noteFromCache && state.sections.isNotEmpty()
    // Default to native Kotlin NoteReader + JLaTeXMath whenever native sections are loaded
    // (or still loading); fall back to full interactive web chapter if no r-notes row exists.
    val showNativeReader = showOfflineNotes || (!preferInteractiveWeb &&
        (state.loading || state.error != null || state.sections.isNotEmpty() || state.webPath.isBlank()))
    val displayTitle = state.unit?.title
        ?: state.unitSlug.replace('-', ' ').replaceFirstChar { it.uppercase() }.ifBlank { "Study Unit" }

    LaunchedEffect(unitId, displayTitle, state.subjectSlug, preferInteractiveWeb, state.noteIntro, state.sections) {
        val readerLabel = if (showNativeReader) "Native Study Notes" else "Interactive Web Chapter"
        val headings = state.sections.mapNotNull { it.heading.trim().takeIf { h -> h.isNotEmpty() } }.take(6)
        val excerpt = state.noteIntro.trim().ifBlank {
            state.sections.firstOrNull()?.paragraphs?.firstOrNull()?.trim().orEmpty()
        }.replace(Regex("\\s+"), " ").take(200)
        val digest = buildString {
            append(readerLabel).append(" — ").append(state.subjectSlug).append(": ").append(displayTitle)
            if (headings.isNotEmpty()) append(" | Sections: ").append(headings.joinToString(", "))
            if (excerpt.isNotEmpty()) append(" | ").append(excerpt)
        }.take(480)
        com.ravikisan.platform.compose.ui.components.agent.PageAgentContextBus.updateFrame(
            routePattern = com.ravikisan.platform.compose.navigation.Routes.STUDY_UNIT,
            frameSummary = digest,
            topicOverride = displayTitle,
            titleOverride = displayTitle,
        )
    }

    Scaffold(
        containerColor = androidx.compose.ui.graphics.Color.Transparent,
        topBar = {
            TopAppBar(
                title = {
                    Column {
                        Text(
                            text = displayTitle,
                            style = MaterialTheme.typography.titleMedium,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                        val subtitle = state.unit?.let { u ->
                            "${state.subjectSlug} · Unit ${u.order} · ${u.topicCount} Topic${if (u.topicCount == 1) "" else "s"}"
                        } ?: state.subjectSlug
                        if (subtitle.isNotBlank()) {
                            Text(
                                text = subtitle,
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                            )
                        }
                    }
                },
                navigationIcon = {
                    if (onBack != null) {
                        IconButton(onClick = onBack) {
                            Icon(
                                imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                                contentDescription = "Back",
                            )
                        }
                    }
                },
                actions = {
                    val localContext = androidx.compose.ui.platform.LocalContext.current
                    val bookmarkSync = androidx.hilt.navigation.compose.hiltViewModel<com.ravikisan.platform.compose.ui.screens.bookmarks.BookmarkSyncViewModel>()
                    var bookmarked by remember(unitId) {
                        mutableStateOf(
                            com.ravikisan.platform.compose.data.local.BookmarkStore.isSaved(localContext, unitId),
                        )
                    }
                    IconButton(onClick = {
                        bookmarked = com.ravikisan.platform.compose.data.local.BookmarkStore.toggle(
                            localContext,
                            unitId,
                            displayTitle,
                            state.subjectSlug,
                            href = "/chapters/$unitId",
                            kind = "unit",
                        )
                        // Push the change to the account so the website sees it.
                        bookmarkSync.push(localContext)
                    }) {
                        Icon(
                            imageVector = if (bookmarked) Icons.Filled.Bookmark else Icons.Filled.BookmarkBorder,
                            contentDescription = if (bookmarked) "Remove bookmark" else "Bookmark this chapter",
                            tint = if (bookmarked) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                    if (state.webPath.isNotBlank() && state.sections.isNotEmpty() && !showOfflineNotes) {
                        FilterChip(
                            selected = !showNativeReader,
                            onClick = { preferInteractiveWeb = showNativeReader },
                            label = { Text(if (showNativeReader) "Interactive" else "Native Notes") },
                            modifier = Modifier.padding(end = 8.dp),
                        )
                    }
                },
            )
        },
    ) { innerPadding ->
        if (!showNativeReader && state.webPath.isNotBlank()) {
            EmbeddedWebsiteContent(
                path = state.webPath,
                title = displayTitle,
                modifier = Modifier
                    .fillMaxSize()
                    .padding(innerPadding),
                onNavigatePath = onNavigatePath,
                onFallbackRequested = if (state.sections.isNotEmpty()) {
                    { preferInteractiveWeb = false }
                } else {
                    null
                },
            )
        } else {
            LazyColumn(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(innerPadding),
                contentPadding = PaddingValues(16.dp),
                verticalArrangement = Arrangement.spacedBy(16.dp),
            ) {
                item {
                    when {
                        state.loading -> Text(
                            "Loading unit…",
                            style = MaterialTheme.typography.titleMedium,
                        )
                        state.error != null -> Column {
                            Text(
                                state.error.orEmpty(),
                                style = MaterialTheme.typography.titleMedium,
                                color = MaterialTheme.colorScheme.error,
                            )
                            Spacer(Modifier.height(8.dp))
                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                Button(onClick = { viewModel.load(unitId) }) {
                                    Text("Retry")
                                }
                                if (state.webPath.isNotBlank()) {
                                    Button(onClick = { preferInteractiveWeb = true }) {
                                        Text("Open Interactive View")
                                    }
                                }
                            }
                        }
                        else -> state.unit?.let { unit ->
                            Text(
                                unit.title,
                                style = MaterialTheme.typography.headlineSmall,
                                fontWeight = FontWeight.Bold,
                            )
                            if (state.fromCache || state.noteFromCache) {
                                Spacer(Modifier.height(4.dp))
                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    Icon(
                                        Icons.Filled.CloudOff,
                                        contentDescription = null,
                                        tint = MaterialTheme.colorScheme.onSurfaceVariant,
                                        modifier = Modifier.height(16.dp),
                                    )
                                    Text(
                                        "  Offline — showing saved copy",
                                        style = MaterialTheme.typography.bodySmall,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                                    )
                                }
                            }
                        }
                    }
                }
                val activeUnit = state.unit
                if (state.error == null && activeUnit != null) {
                    val unit = activeUnit
                    if (state.sections.isEmpty() && !state.loading) {
                        item {
                            Column(modifier = Modifier.fillMaxWidth()) {
                                Text(
                                    "No native notes are published for this unit yet.",
                                    style = MaterialTheme.typography.bodyMedium,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                )
                                if (state.webPath.isNotBlank()) {
                                    Spacer(Modifier.height(8.dp))
                                    Button(onClick = { preferInteractiveWeb = true }) {
                                        Text("Open Full Study View")
                                    }
                                }
                            }
                        }
                    } else {
                        item {
                            NoteReader(
                                title = state.noteTitle.ifBlank { unit.title },
                                intro = state.noteIntro,
                                sections = state.sections.map { section ->
                                    NoteSection(heading = section.heading, paragraphs = section.paragraphs)
                                },
                            )
                        }
                    }
                    if (onNavigatePath != null) {
                        item {
                            Button(
                                onClick = { onNavigatePath.invoke("/downloads") },
                                modifier = Modifier.fillMaxWidth(),
                            ) {
                                Text("Open Offline Study Packs")
                            }
                        }
                    }
                }
            }
        }
    }
}
