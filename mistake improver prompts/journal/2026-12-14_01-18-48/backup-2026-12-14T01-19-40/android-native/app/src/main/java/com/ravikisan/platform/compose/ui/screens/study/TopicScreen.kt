package com.ravikisan.platform.compose.ui.screens.study

import androidx.compose.animation.AnimatedContent
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.ExpandLess
import androidx.compose.material.icons.filled.ExpandMore
import androidx.compose.material.icons.filled.Link
import androidx.compose.material.icons.filled.Star
import androidx.compose.material3.AssistChip
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.ScrollableTabRow
import androidx.compose.material3.Surface
import androidx.compose.material3.Tab
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ravikisan.platform.compose.data.session.SessionManager
import com.ravikisan.platform.compose.ui.components.reader.MathText
import com.ravikisan.platform.compose.ui.components.reader.NoteReader
import com.ravikisan.platform.compose.ui.components.reader.NoteSection
import com.ravikisan.platform.compose.ui.components.web.EmbeddedWebsiteContent

/** Tab labels — the same eight companion tabs the website's `ContentTabs` renders. */
private val TOPIC_TABS = listOf(
    "Details",
    "Quick 3",
    "Related",
    "Bounds & Limits",
    "Exam Tips",
    "MCQs",
    "Resources",
    "Journal",
)

/**
 * Topic screen — the native counterpart of the website topic page
 * (`/{classSlug}/{subjectSlug}/chapters/{unitId}/topics/{topicSlug}`): Details,
 * Quick 3 Self-check, Related Topics, Bounds & Limits, Exam Tips (Plus gate),
 * MCQs, Resources and Journal, in the same tab order as
 * `frontend/components/content/content-tabs.tsx`.
 *
 * The Details tab renders the native [NoteReader] (JLaTeXMath via [MathText])
 * whenever the r-notes chain resolved, and falls back to the shared website page
 * ([EmbeddedWebsiteContent]) when the topic has no cached note — exactly the
 * unit reader's behaviour, so offline notes and full web parity coexist.
 * The MCQs and Resources tabs are website embeds because their native surfaces
 * are separate screens (quiz runner / document library).
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun TopicScreen(
    classSlug: String,
    subjectSlug: String,
    unitId: String,
    topicSlug: String,
    onBack: () -> Unit = {},
    onNavigatePath: (String) -> Unit = {},
    viewModel: TopicViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    var selectedTab by rememberSaveable { mutableIntStateOf(0) }

    LaunchedEffect(classSlug, subjectSlug, unitId, topicSlug) {
        viewModel.load(classSlug, subjectSlug, unitId, topicSlug)
    }

    val title = state.topicTitle.ifBlank { TopicViewModel.titleFromSlug(topicSlug) }
    val subtitle = listOf(state.subjectSlug, state.unitId.replace('-', ' '))
        .filter { it.isNotBlank() }
        .joinToString(" · ")
    // Web embeds swallow the navigation result; the app navigator is path-only.
    val openWebPath: (String) -> Boolean = { path ->
        onNavigatePath(path)
        true
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Column {
                        Text(
                            text = title.ifBlank { "Topic" },
                            style = MaterialTheme.typography.titleMedium,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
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
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding),
        ) {
            ScrollableTabRow(selectedTabIndex = selectedTab) {
                TOPIC_TABS.forEachIndexed { index, label ->
                    Tab(
                        selected = selectedTab == index,
                        onClick = { selectedTab = index },
                        text = { Text(label) },
                    )
                }
            }

            AnimatedContent(
                targetState = selectedTab,
                modifier = Modifier.weight(1f),
            ) { tab ->
                when (tab) {
                    0 -> DetailsTab(state = state, onNavigatePath = openWebPath)
                    1 -> SelfCheckTab(questions = state.selfCheckQuestions)
                    2 -> RelatedTopicsTab(
                        labels = state.relatedTopics,
                        onOpen = { label ->
                            onNavigatePath(relatedTopicPath(state.webPath, label))
                        },
                    )
                    3 -> BulletLinesTab(
                        items = state.boundsAndLimits,
                        emptyMessage = "No boundary conditions documented yet.",
                    )
                    4 -> AccessGate(
                        minTier = StudyAccessLevel.PLUS,
                        label = "Exam Tips",
                        description = "How the exam asks — and how to answer.",
                    ) {
                        BulletLinesTab(
                            items = state.examTips,
                            emptyMessage = "Exam tips coming soon.",
                            starIcon = true,
                        )
                    }
                    5 -> EmbeddedWebsiteContent(
                        path = "/ai-quiz?topic=$topicSlug&subject=$subjectSlug",
                        title = "MCQs · $title",
                        modifier = Modifier.fillMaxSize(),
                        onNavigatePath = openWebPath,
                    )
                    6 -> if (state.webPath.isBlank()) {
                        EmptyTabState("Chapter resources will appear here once this topic is published.")
                    } else {
                        EmbeddedWebsiteContent(
                            path = state.webPath + "#resources",
                            title = "Resources · $title",
                            modifier = Modifier.fillMaxSize(),
                            onNavigatePath = openWebPath,
                        )
                    }
                    else -> JournalTab(
                        topicTitle = title,
                        onOpenJournal = { onNavigatePath("/journal") },
                    )
                }
            }
        }
    }
}

// ── Details ──────────────────────────────────────────────────────────────────

@Composable
private fun DetailsTab(
    state: TopicUiState,
    onNavigatePath: (String) -> Boolean,
) {
    when {
        state.sections.isNotEmpty() -> Column(
            modifier = Modifier
                .fillMaxSize()
                .verticalScroll(rememberScrollState())
                .padding(16.dp),
        ) {
            NoteReader(
                title = state.noteTitle.ifBlank { state.topicTitle },
                intro = state.noteIntro,
                sections = state.sections.map { section ->
                    NoteSection(heading = section.heading, paragraphs = section.paragraphs)
                },
            )
        }

        state.loading -> Box(
            modifier = Modifier.fillMaxSize(),
            contentAlignment = Alignment.Center,
        ) {
            CircularProgressIndicator()
        }

        state.webPath.isNotBlank() -> EmbeddedWebsiteContent(
            path = state.webPath,
            title = state.topicTitle.ifBlank { "Topic" },
            modifier = Modifier.fillMaxSize(),
            onNavigatePath = onNavigatePath,
        )

        else -> EmptyTabState(state.error ?: "This topic has no study notes yet.")
    }
}

// ── Quick 3 self-check ───────────────────────────────────────────────────────

@Composable
private fun SelfCheckTab(questions: List<SelfCheckQuestion>) {
    if (questions.isEmpty()) {
        EmptyTabState("Self-check questions coming soon for this topic.")
        return
    }
    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(
                    text = "Quick 3-question self-check",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.Bold,
                )
                Text(
                    text = "Answer without reopening the notes — tap a card to reveal the answer.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }
        itemsIndexed(questions) { index, question ->
            SelfCheckCard(index = index, question = question)
        }
    }
}

@Composable
private fun SelfCheckCard(index: Int, question: SelfCheckQuestion) {
    var expanded by rememberSaveable(question.question) { mutableStateOf(false) }
    Card(modifier = Modifier.fillMaxWidth()) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .clickable { expanded = !expanded }
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            Row(
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                verticalAlignment = Alignment.Top,
            ) {
                Surface(
                    color = MaterialTheme.colorScheme.primary.copy(alpha = 0.12f),
                    shape = RoundedCornerShape(100),
                ) {
                    Text(
                        text = "${index + 1}",
                        modifier = Modifier.padding(horizontal = 9.dp, vertical = 3.dp),
                        style = MaterialTheme.typography.labelMedium,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.primary,
                    )
                }
                MathText(
                    text = question.question,
                    modifier = Modifier.weight(1f),
                    style = MaterialTheme.typography.titleSmall,
                    color = MaterialTheme.colorScheme.onSurface,
                )
                Icon(
                    imageVector = if (expanded) Icons.Filled.ExpandLess else Icons.Filled.ExpandMore,
                    contentDescription = if (expanded) "Hide answer" else "Show answer",
                    tint = MaterialTheme.colorScheme.onSurfaceVariant,
                    modifier = Modifier.size(18.dp),
                )
            }
            if (expanded) {
                Text(
                    text = "Answer",
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.primary,
                )
                MathText(
                    text = question.answer.ifBlank { "The answer is not recorded for this check yet." },
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }
    }
}

// ── Related topics ───────────────────────────────────────────────────────────

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun RelatedTopicsTab(
    labels: List<String>,
    onOpen: (String) -> Unit,
) {
    if (labels.isEmpty()) {
        EmptyTabState("No related topics mapped yet.")
        return
    }
    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Text(
            text = "Topics that connect to this one.",
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
        FlowRow(
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            labels.forEach { label ->
                AssistChip(
                    onClick = { onOpen(label) },
                    label = {
                        Text(label, maxLines = 2, overflow = TextOverflow.Ellipsis)
                    },
                    leadingIcon = {
                        Icon(
                            imageVector = Icons.Filled.Link,
                            contentDescription = null,
                            modifier = Modifier.size(16.dp),
                        )
                    },
                )
            }
        }
    }
}

// ── Bullet-list tabs (Bounds & Limits, Exam Tips) ────────────────────────────

@Composable
private fun BulletLinesTab(
    items: List<String>,
    emptyMessage: String,
    starIcon: Boolean = false,
) {
    if (items.isEmpty()) {
        EmptyTabState(emptyMessage)
        return
    }
    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        items(items) { line ->
            Row(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalAlignment = Alignment.Top,
            ) {
                if (starIcon) {
                    Icon(
                        imageVector = Icons.Filled.Star,
                        contentDescription = null,
                        tint = MaterialTheme.colorScheme.primary,
                        modifier = Modifier.size(16.dp),
                    )
                } else {
                    Text(
                        text = "•",
                        style = MaterialTheme.typography.bodyMedium,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.primary,
                    )
                }
                MathText(
                    text = line,
                    modifier = Modifier.weight(1f),
                    style = MaterialTheme.typography.bodyMedium,
                )
            }
        }
    }
}

// ── Journal ──────────────────────────────────────────────────────────────────

@Composable
private fun JournalTab(
    topicTitle: String,
    onOpenJournal: () -> Unit,
) {
    Box(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        contentAlignment = Alignment.TopCenter,
    ) {
        Card(
            modifier = Modifier.fillMaxWidth(),
            colors = CardDefaults.cardColors(
                containerColor = MaterialTheme.colorScheme.surface,
            ),
        ) {
            Column(
                modifier = Modifier.padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                Text(
                    text = "Your study journal",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.Bold,
                )
                Text(
                    text = "Reflections, doubts and revision notes for $topicTitle. Entries stay private to your account.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
                Button(onClick = onOpenJournal) {
                    Text("Open Journal")
                }
            }
        }
    }
}

// ── Tier gate (Exam Tips = plus, per content-tabs.tsx) ───────────────────────

/**
 * Tab-scoped counterpart of the website's `minTier` lock on a companion tab
 * (`frontend/components/content/content-tabs.tsx` → `LockedTabCard`): below the
 * rung the tab keeps its label but shows the muted "unavailable on this plan"
 * card instead of the content.
 */
@Composable
private fun AccessGate(
    minTier: StudyAccessLevel,
    label: String,
    description: String,
    content: @Composable () -> Unit,
) {
    // Same resolver the curriculum gates use (SessionManager → studyAccessLevelFor).
    val context = LocalContext.current
    val access = studyAccessLevelFor(SessionManager(context.applicationContext).getUser())
    if (hasStudyLevel(access, minTier)) {
        content()
    } else {
        LockedTabCard(label = label, description = description, tier = minTier)
    }
}

@Composable
private fun LockedTabCard(
    label: String,
    description: String,
    tier: StudyAccessLevel,
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(24.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center,
    ) {
        Card(
            modifier = Modifier.fillMaxWidth(),
            colors = CardDefaults.cardColors(
                containerColor = MaterialTheme.colorScheme.surfaceVariant,
            ),
        ) {
            Column(
                modifier = Modifier.padding(24.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                Surface(
                    color = MaterialTheme.colorScheme.surface,
                    shape = RoundedCornerShape(100),
                ) {
                    Text(
                        text = tier.label.uppercase(),
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
                Text(
                    text = "$label is unavailable on this plan",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.ExtraBold,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    textAlign = TextAlign.Center,
                )
                if (description.isNotBlank()) {
                    Text(
                        text = description,
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        textAlign = TextAlign.Center,
                    )
                }
                // Restricted content stays visible but inert — no lock icon, no plans link.
                OutlinedButton(onClick = {}, enabled = false) {
                    Text("Unavailable on this plan")
                }
            }
        }
    }
}

// ── Shared bits ──────────────────────────────────────────────────────────────

@Composable
private fun EmptyTabState(message: String) {
    Box(
        modifier = Modifier
            .fillMaxSize()
            .padding(24.dp),
        contentAlignment = Alignment.Center,
    ) {
        Text(
            text = message,
            style = MaterialTheme.typography.bodyMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            textAlign = TextAlign.Center,
        )
    }
}

/** Swap the topic segment of a topic path for a related-topic label's slug. */
private fun relatedTopicPath(webPath: String, label: String): String {
    val base = webPath.substringBefore("/topics/")
    val slug = label.trim().lowercase()
        .replace(Regex("[^a-z0-9]+"), "-")
        .trim('-')
    return if (base.isBlank() || slug.isEmpty()) webPath else "$base/topics/$slug"
}
