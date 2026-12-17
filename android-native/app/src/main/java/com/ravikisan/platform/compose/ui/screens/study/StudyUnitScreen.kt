package com.ravikisan.platform.compose.ui.screens.study

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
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
 * Study unit screen — ONE merged reading experience for every unit: the native
 * [NoteReader] notes on top (offline Room-cached), the shared website chapter
 * (`/{track}/{subject}/chapters/{unit}`) webview merged underneath. No split
 * screens or mode toggle: the webview always sits at the bottom; it takes the
 * full screen only when there are no native notes for the unit.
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

    LaunchedEffect(unitId) { viewModel.load(unitId) }

    // Merged view: native notes on top when they exist, webview merged below.
    val webMerged = state.webPath.isNotBlank() && state.sections.isNotEmpty()
    val displayTitle = state.unit?.title
        ?: state.unitSlug.replace('-', ' ').replaceFirstChar { it.uppercase() }.ifBlank { "Study Unit" }

    LaunchedEffect(unitId, displayTitle, state.subjectSlug, state.noteIntro, state.sections) {
        val readerLabel = if (state.sections.isNotEmpty()) "Native Study Notes" else "Interactive Web Chapter"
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
                },
            )
        },
    ) { innerPadding ->
        when {
            // Nothing loaded yet and nothing to show — plain loading state.
            state.webPath.isBlank() && state.sections.isEmpty() && state.loading -> Box(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(innerPadding),
                contentAlignment = Alignment.Center,
            ) {
                Text("Loading unit…", style = MaterialTheme.typography.titleMedium)
            }

            // No native notes: the website chapter alone, full screen.
            !webMerged && state.webPath.isNotBlank() -> EmbeddedWebsiteContent(
                path = state.webPath,
                title = displayTitle,
                modifier = Modifier
                    .fillMaxSize()
                    .padding(innerPadding),
                onNavigatePath = onNavigatePath,
                onFallbackRequested = null,
            )

            // Merged view: native notes on top (55%), website chapter at the
            // bottom (45%) — one screen, webview always last.
            else -> Column(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(innerPadding),
            ) {
                LazyColumn(
                    modifier = Modifier
                        .fillMaxWidth()
                        .weight(0.55f),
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
                    state.unit?.let { unit ->
                        if (state.sections.isNotEmpty()) {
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
                // Merged web section — always at the BOTTOM.
                EmbeddedWebsiteContent(
                    path = state.webPath,
                    title = displayTitle,
                    modifier = Modifier
                        .fillMaxWidth()
                        .weight(0.45f)
                        .padding(horizontal = 12.dp, vertical = 8.dp),
                    onNavigatePath = onNavigatePath,
                    onFallbackRequested = null,
                )
            }
        }
    }
}