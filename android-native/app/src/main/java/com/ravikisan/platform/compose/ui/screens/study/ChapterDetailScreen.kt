package com.ravikisan.platform.compose.ui.screens.study

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ravikisan.platform.compose.core.contract.MobileUnitDto
import com.ravikisan.platform.compose.ui.components.web.EmbeddedWebsiteContent

private data class ChapterTopicItem(
    val number: Int,
    val title: String,
    val slug: String,
)

@OptIn(ExperimentalLayoutApi::class, ExperimentalMaterial3Api::class)
@Composable
fun ChapterDetailScreen(
    classSlug: String,
    subjectSlug: String,
    unitId: String,
    onBack: () -> Unit = {},
    onOpenTopic: (classSlug: String, subjectSlug: String, unitId: String, topicSlug: String) -> Unit = { _, _, _, _ -> },
    onNavigatePath: (String) -> Unit = {},
    viewModel: SyllabusViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsStateWithLifecycle()

    LaunchedEffect(subjectSlug, classSlug) {
        // The units payload now carries each unit's official topics (real
        // titles + website-valid slugs) — see MobileUnitDto.topics. No
        // second catalog fetch and no client-side slug fabrication.
        viewModel.loadUnits(subjectSlug, classSlug)
    }

    val unit = state.units.firstOrNull { it.id == unitId }
        ?: state.units.firstOrNull { it.slug == unitId }
    val displayTitle = unit?.title ?: unitId
        .replace('-', ' ')
        .replaceFirstChar { it.titlecase() }
        .ifBlank { "Chapter" }

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Text(
                        text = displayTitle,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                    )
                },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                            contentDescription = "Back",
                        )
                    }
                },
            )
        },
    ) { innerPadding ->
        when {
            state.unitsLoading -> Box(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(innerPadding),
                contentAlignment = Alignment.Center,
            ) {
                CircularProgressIndicator()
            }

            unit == null -> Column(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(innerPadding)
                    .padding(24.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                Text(
                    text = state.error?.let { "Couldn't load this chapter: $it" }
                        ?: "This chapter isn't available in the syllabus yet.",
                    style = MaterialTheme.typography.bodyLarge,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
                if (!state.error.isNullOrBlank()) {
                    Button(onClick = { viewModel.loadUnits(subjectSlug, classSlug) }) {
                        Text("Try again")
                    }
                }
            }

            else -> {
                // Official topics straight from the units payload, in
                // curriculum order. Slugs come from the backend's port of
                // the website's slugifySyllabusTopic, so every card opens a
                // topic slug the web static-params route actually has.
                val topics = unit.topics
                    .filter { it.slug.isNotBlank() && it.title.isNotBlank() }
                    .sortedBy { it.order }
                    .mapIndexed { index, topic ->
                        ChapterTopicItem(number = index + 1, title = topic.title, slug = topic.slug)
                    }

                LazyColumn(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(innerPadding),
                    contentPadding = PaddingValues(16.dp),
                    verticalArrangement = Arrangement.spacedBy(16.dp),
                ) {
                    item(key = "official-syllabus") {
                        OfficialSyllabusPanelCard(
                            heading = "Official Syllabus",
                            description = "Official curriculum outline for this chapter.",
                            units = listOf(unit),
                        )
                    }

                    item(key = "topics-heading") {
                        // Heading row mirrors web chapter-detail-view: title +
                        // subtitle left, teaching-hours chip right (when the
                        // syllabus source carries hours for this unit).
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Column(
                                modifier = Modifier.weight(1f),
                                verticalArrangement = Arrangement.spacedBy(4.dp),
                            ) {
                                Text(
                                    text = "Topics (${topics.size})",
                                    style = MaterialTheme.typography.titleLarge,
                                    fontWeight = FontWeight.Bold,
                                )
                                Text(
                                    text = "Choose a topic to open its study notes.",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                )
                            }
                            unit.hours?.let { hours ->
                                Spacer(Modifier.size(12.dp))
                                Surface(
                                    color = MaterialTheme.colorScheme.primary.copy(alpha = 0.1f),
                                    shape = RoundedCornerShape(100),
                                ) {
                                    Text(
                                        text = "$hours Hours",
                                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp),
                                        style = MaterialTheme.typography.labelMedium,
                                        color = MaterialTheme.colorScheme.primary,
                                        fontWeight = FontWeight.SemiBold,
                                    )
                                }
                            }
                        }
                    }

                    if (topics.isEmpty()) {
                        // No official topics in the payload (legacy cached
                        // units): an honest empty state — never fabricate a
                        // card or a slug. (Web parity: "No topics listed in
                        // this unit yet.")
                        item(key = "topics-empty") {
                            Card(modifier = Modifier.fillMaxWidth()) {
                                Text(
                                    text = "No topics listed in this unit yet.",
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(24.dp),
                                    style = MaterialTheme.typography.bodyMedium,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                )
                            }
                        }
                    } else {
                        items(topics, key = { it.slug }) { topic ->
                            TopicCard(
                                topic = topic,
                                onClick = {
                                    onOpenTopic(classSlug, subjectSlug, unitId, topic.slug)
                                },
                            )
                        }
                    }

                    item(key = "chapter-resources") {
                        // Force-web embed, NOT onNavigatePath: the chapter
                        // web path now resolves (F2's resolver) back to this
                        // very CHAPTER_DETAIL destination, so navigating to
                        // it looped onto itself. EmbeddedWebsiteContent loads
                        // WEB_ORIGIN+path directly — the StudyUnitScreen /
                        // TopicScreen Details precedent for forcing web
                        // content inside a native screen — bypassing the
                        // resolver without changing its semantics. The web
                        // chapter page carries id="resources"
                        // (chapter-detail-view.tsx), so the anchor lands on
                        // its streamed PDF blocks. Internal links stay inside
                        // the embed (no onNavigatePath override).
                        var showWebResources by rememberSaveable(classSlug, subjectSlug, unitId) {
                            mutableStateOf(false)
                        }
                        Card(modifier = Modifier.fillMaxWidth()) {
                            Column(
                                modifier = Modifier.padding(16.dp),
                                verticalArrangement = Arrangement.spacedBy(10.dp),
                            ) {
                                Text(
                                    text = "Chapter Resources",
                                    style = MaterialTheme.typography.titleMedium,
                                    fontWeight = FontWeight.Bold,
                                )
                                Text(
                                    text = "Streamed PDFs and documents for this chapter on the website.",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                )
                                OutlinedButton(
                                    onClick = { showWebResources = !showWebResources },
                                    modifier = Modifier.fillMaxWidth(),
                                ) {
                                    Text(
                                        if (showWebResources) {
                                            "Hide web resources"
                                        } else {
                                            "Open chapter resources in web view"
                                        },
                                    )
                                }
                                if (showWebResources) {
                                    // The website routes live under the class TRACK slug
                                    // ("class-11-notes"), not the bare class dir ("class-11");
                                    // the bare dir 404s.
                                    val track = if (classSlug.endsWith("-notes")) classSlug else "$classSlug-notes"
                                    EmbeddedWebsiteContent(
                                        path = "/$track/$subjectSlug/chapters/$unitId#resources",
                                        title = "Chapter Resources",
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .height(640.dp),
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun TopicCard(
    topic: ChapterTopicItem,
    onClick: () -> Unit,
) {
    Card(modifier = Modifier.fillMaxWidth()) {
        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Surface(
                color = MaterialTheme.colorScheme.primary.copy(alpha = 0.1f),
                shape = RoundedCornerShape(100),
            ) {
                Text(
                    text = "Topic #${topic.number}",
                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp),
                    style = MaterialTheme.typography.labelMedium,
                    color = MaterialTheme.colorScheme.primary,
                    fontWeight = FontWeight.SemiBold,
                )
            }

            Text(
                text = topic.title,
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.Bold,
            )

            FlowRow(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                FeaturePill("Concept Notes")
                FeaturePill("3D Diagram")
                FeaturePill("Mindmap")
                FeaturePill("Formulas")
            }

            OutlinedButton(
                onClick = onClick,
                modifier = Modifier.align(Alignment.End),
            ) {
                Text("Open Notes →")
            }
        }
    }
}

@Composable
private fun FeaturePill(label: String) {
    Surface(
        color = MaterialTheme.colorScheme.secondaryContainer.copy(alpha = 0.65f),
        shape = RoundedCornerShape(100),
    ) {
        Text(
            text = label,
            modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp),
            style = MaterialTheme.typography.labelSmall,
            color = MaterialTheme.colorScheme.onSecondaryContainer,
        )
    }
}

/** Mirrors the existing curriculum syllabus panel's unit summary without changing its file-private API. */
@Composable
private fun OfficialSyllabusPanelCard(
    heading: String,
    description: String,
    units: List<MobileUnitDto>,
) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        colors = androidx.compose.material3.CardDefaults.cardColors(
            containerColor = MaterialTheme.colorScheme.primary.copy(alpha = 0.05f),
        ),
    ) {
        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            Text(heading, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
            Text(
                text = description,
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            Spacer(Modifier.height(2.dp))
            if (units.isEmpty()) {
                Text(
                    text = "Official syllabus has not been added for this section yet.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            } else {
                units.forEach { syllabusUnit ->
                    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            // Web official-syllabus-panel parity: the BS
                            // addition chip sits in front of its unit.
                            syllabusUnit.introducedIn?.let { year ->
                                FeaturePill("Added in $year BS")
                            }
                            Text(
                                text = "Unit ${syllabusUnit.order}: ${syllabusUnit.title}",
                                modifier = Modifier.weight(1f),
                                style = MaterialTheme.typography.bodyMedium,
                                fontWeight = FontWeight.SemiBold,
                                color = MaterialTheme.colorScheme.primary,
                                maxLines = 2,
                                overflow = TextOverflow.Ellipsis,
                            )
                            syllabusUnit.hours?.let { hours ->
                                FeaturePill("$hours hrs")
                            }
                            Text(
                                text = "${syllabusUnit.topicCount} topics",
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                        }
                        // Each official topic title under its unit, in
                        // curriculum order (web panel's numbered list).
                        syllabusUnit.topics
                            .filter { it.title.isNotBlank() }
                            .sortedBy { it.order }
                            .forEachIndexed { index, topic ->
                                Text(
                                    text = "${index + 1}. ${topic.title}",
                                    modifier = Modifier.padding(start = 12.dp),
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                )
                            }
                    }
                }
            }
        }
    }
}
