package com.ravikisan.platform.compose.ui.screens.study

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.AnimatedVisibility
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
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.Check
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
import androidx.compose.material3.OutlinedTextField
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
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import android.content.Intent
import android.net.Uri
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
 * The MCQs tab renders the concept file's authored `mcs` natively (the
 * website's vertical instant-feedback cards), and the Resources tab lists
 * the chapter's filed documents natively — neither is a website embed.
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
    /**
     * Reactive shell access rung (`AppShellViewModel` via RnNavHost), when
     * the caller has it. Null keeps the synchronous SessionManager read in
     * [AccessGate] (previews/tests with no shell).
     */
    accessLevel: StudyAccessLevel? = null,
    viewModel: TopicViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    // Keyed by the topic coordinates: related-topic navigation reuses this
    // destination via launchSingleTop, and an unkeyed rememberSaveable would
    // carry the previous topic's tab (e.g. Journal) into the new topic.
    // Every fresh topic therefore opens on Details (index 0); rotation or
    // process restore for the same topic keeps the chosen tab.
    var selectedTab by rememberSaveable(classSlug, subjectSlug, unitId, topicSlug) {
        mutableIntStateOf(0)
    }

    LaunchedEffect(classSlug, subjectSlug, unitId, topicSlug) {
        viewModel.load(classSlug, subjectSlug, unitId, topicSlug)
    }

    val title = state.topicTitle.ifBlank { TopicViewModel.titleFromSlug(topicSlug) }
    // Human breadcrumb from the resolved state titles (class dir → "Class 11",
    // subject slug → "Physics", unit slug → the units payload's chapter
    // title), never the raw route slugs.
    val subtitle = listOf(
        humanizeSlug(state.classSlug),
        humanizeSlug(state.subjectSlug),
        state.chapterTitle.ifBlank { humanizeSlug(state.unitId) },
    )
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
                        access = accessLevel,
                    ) {
                        BulletLinesTab(
                            items = state.examTips,
                            emptyMessage = "Exam tips coming soon.",
                            starIcon = true,
                        )
                    }
                    5 -> McqTab(mcqs = state.mcqs)
                    6 -> ResourcesTab(
                        resources = state.resources,
                        onNavigatePath = onNavigatePath,
                    )
                    else -> AccessGate(
                        minTier = StudyAccessLevel.PLUS,
                        label = "Journal",
                        description = "Your private study journal for this topic.",
                        access = accessLevel,
                    ) {
                        JournalTab(
                            topicTitle = title,
                            onOpenJournal = { onNavigatePath("/journal") },
                        )
                    }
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
    var userAnswer by rememberSaveable(question.question) { mutableStateOf("") }
    var revealed by rememberSaveable(question.question) { mutableStateOf(false) }

    Card(modifier = Modifier.fillMaxWidth()) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            // ── Question header ──────────────────────────────────────────────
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
            }

            // ── Text input ───────────────────────────────────────────────────
            // Student writes their answer here before revealing the correct one.
            // Disabled once revealed so it stays as a record of what they wrote.
            OutlinedTextField(
                value = userAnswer,
                onValueChange = { if (!revealed) userAnswer = it },
                modifier = Modifier.fillMaxWidth(),
                label = { Text("Your answer") },
                placeholder = { Text("Write your answer…") },
                enabled = !revealed,
                minLines = 2,
                maxLines = 4,
                keyboardOptions = KeyboardOptions(imeAction = ImeAction.Done),
                keyboardActions = KeyboardActions(onDone = { revealed = true }),
                shape = RoundedCornerShape(12.dp),
            )

            // ── Check / Reveal button ────────────────────────────────────────
            AnimatedVisibility(visible = !revealed) {
                Button(
                    onClick = { revealed = true },
                    modifier = Modifier.fillMaxWidth(),
                    enabled = userAnswer.isNotBlank(),
                ) {
                    Icon(
                        imageVector = Icons.Filled.Check,
                        contentDescription = null,
                        modifier = Modifier.size(16.dp),
                    )
                    Text(
                        text = "  Check answer",
                        style = MaterialTheme.typography.labelLarge,
                    )
                }
            }

            // ── Correct answer reveal ────────────────────────────────────────
            AnimatedVisibility(visible = revealed) {
                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Surface(
                        color = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.35f),
                        shape = RoundedCornerShape(10.dp),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Column(
                            modifier = Modifier.padding(12.dp),
                            verticalArrangement = Arrangement.spacedBy(4.dp),
                        ) {
                            Text(
                                text = "Correct answer",
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.Bold,
                                color = MaterialTheme.colorScheme.primary,
                            )
                            MathText(
                                text = question.answer.ifBlank { "The answer is not recorded yet." },
                                style = MaterialTheme.typography.bodyMedium,
                                color = MaterialTheme.colorScheme.onSurface,
                            )
                        }
                    }
                    // Let them reset and try again.
                    OutlinedButton(
                        onClick = {
                            userAnswer = ""
                            revealed = false
                        },
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Text("Try again")
                    }
                }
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

// ── MCQs ───────────────────────────────────────────────────────────────────

/**
 * Native counterpart of the website's MCQ learning section
 * (`topic-vertical-notes.tsx` section="mcq"): the concept file's authored
 * `mcs` as vertical cards — pick an option and the correct one reveals
 * immediately (plus the authored explanation, when the item carries one).
 * The web page previously embedded here (`/ai-quiz?topic=&subject=`)
 * ignores those parameters and cannot scope to this topic; the scored
 * `PracticeQuizScreen` runner is set-id driven, so it cannot host authored
 * per-topic items without inventing a parallel set.
 */
@Composable
private fun McqTab(mcqs: List<TopicMcq>) {
    if (mcqs.isEmpty()) {
        EmptyTabState("No MCQs for this topic yet.")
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
                    text = "Topic MCQs — ${mcqs.size} questions",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.Bold,
                )
                Text(
                    text = "Choose an answer to reveal the correct option immediately.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }
        itemsIndexed(mcqs) { index, mcq ->
            McqCard(index = index, mcq = mcq)
        }
    }
}

@Composable
private fun McqCard(index: Int, mcq: TopicMcq) {
    var selected by rememberSaveable(mcq.question) { mutableStateOf<Int?>(null) }
    val correctIndex = TopicViewModel.correctOptionIndex(mcq.answer, mcq.options)
    val revealed = selected != null
    Card(modifier = Modifier.fillMaxWidth()) {
        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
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
                    text = mcq.question,
                    modifier = Modifier.weight(1f),
                    style = MaterialTheme.typography.titleSmall,
                    color = MaterialTheme.colorScheme.onSurface,
                )
            }
            mcq.options.forEachIndexed { optionIndex, option ->
                val isCorrect = revealed && optionIndex == correctIndex
                val isSelected = revealed && optionIndex == selected
                Surface(
                    color = when {
                        isCorrect -> MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.45f)
                        isSelected -> MaterialTheme.colorScheme.errorContainer.copy(alpha = 0.45f)
                        else -> MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.35f)
                    },
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier
                        .fillMaxWidth()
                        .clickable { selected = optionIndex },
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 10.dp),
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                        verticalAlignment = Alignment.Top,
                    ) {
                        Text(
                            text = "${'A' + optionIndex}.",
                            style = MaterialTheme.typography.bodyMedium,
                            fontWeight = FontWeight.Bold,
                            color = MaterialTheme.colorScheme.primary,
                        )
                        MathText(
                            text = option,
                            modifier = Modifier.weight(1f),
                            style = MaterialTheme.typography.bodyMedium.copy(
                                fontWeight = if (isCorrect) FontWeight.Bold else FontWeight.Normal,
                            ),
                        )
                        if (isCorrect) {
                            Text(
                                text = "Correct",
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.Bold,
                                color = MaterialTheme.colorScheme.primary,
                            )
                        }
                    }
                }
            }
            if (revealed) {
                // The web footer reveals the authored answer verbatim; when
                // it resolves to an option, show that option's text.
                val correctText = when {
                    correctIndex >= 0 -> mcq.options.getOrNull(correctIndex).orEmpty()
                    mcq.answer.isNotBlank() -> mcq.answer
                    else -> ""
                }
                Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    if (correctText.isNotBlank()) {
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            Text(
                                text = "Correct answer:",
                                style = MaterialTheme.typography.bodySmall,
                                fontWeight = FontWeight.Bold,
                                color = MaterialTheme.colorScheme.primary,
                            )
                            MathText(
                                text = correctText,
                                style = MaterialTheme.typography.bodySmall,
                                modifier = Modifier.weight(1f),
                            )
                        }
                    }
                    if (mcq.explanation.isNotBlank()) {
                        MathText(
                            text = mcq.explanation,
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                }
            }
        }
    }
}

// ── Resources ────────────────────────────────────────────────────────────────

/**
 * The chapter's filed documents (`/api/mobile/notes/resources`) — the
 * native counterpart of the website Resources tab's `DocumentsAndPdfs`
 * shelf plus its chapter-scoped stream entries. Site-relative documents
 * open through the web PDF viewer (`/pdfs/read`, the web's
 * `pdfViewerHref`); `docx` opens directly, exactly like the web list.
 * External (Drive preview) URLs open in the system handler, the same
 * pattern `WebContentScreen` uses for off-origin links.
 */
@Composable
private fun ResourcesTab(
    resources: List<TopicResource>,
    onNavigatePath: (String) -> Unit,
) {
    if (resources.isEmpty()) {
        EmptyTabState("No chapter documents filed yet for this chapter.")
        return
    }
    val context = LocalContext.current
    val openResource: (TopicResource) -> Unit = { resource ->
        when {
            resource.url.startsWith("/") && resource.kind.equals("docx", ignoreCase = true) ->
                onNavigatePath(resource.url)
            resource.url.startsWith("/") ->
                onNavigatePath(
                    "/pdfs/read?src=${Uri.encode(resource.url)}&title=${Uri.encode(resource.title)}",
                )
            else -> runCatching {
                context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(resource.url)))
            }
        }
    }
    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(
                    text = "Chapter Documents & PDFs",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.Bold,
                )
                Text(
                    text = "Only the documents filed under this chapter.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }
        items(resources, key = { it.id }) { resource ->
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .clickable { openResource(resource) },
            ) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    Text(
                        text = resource.title,
                        style = MaterialTheme.typography.bodyMedium,
                        fontWeight = FontWeight.SemiBold,
                    )
                    val meta = listOfNotNull(
                        resource.kind.takeIf { it.isNotBlank() }?.uppercase(),
                        resource.source.takeIf { it.isNotBlank() },
                    ).joinToString(" · ")
                    if (meta.isNotBlank()) {
                        Text(
                            text = meta,
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                    if (resource.description.isNotBlank()) {
                        Text(
                            text = resource.description,
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            maxLines = 3,
                            overflow = TextOverflow.Ellipsis,
                        )
                    }
                    Text(
                        text = "Open",
                        style = MaterialTheme.typography.labelMedium,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.primary,
                    )
                }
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

// ── Tier gate (Exam Tips & Journal = plus, per content-tabs.tsx) ─────────────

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
    access: StudyAccessLevel? = null,
    content: @Composable () -> Unit,
) {
    // Prefer the caller's reactive shell rung (AppShellViewModel state via
    // RnNavHost); fall back to the same synchronous resolver the curriculum
    // gates use (SessionManager → studyAccessLevelFor) when no shell rung
    // was supplied. SessionStore exposes no flow of its own, so the shell
    // value is the only reactive source available to this screen.
    val context = LocalContext.current
    val resolved = access
        ?: studyAccessLevelFor(SessionManager(context.applicationContext).getUser())
    val hasAccess = hasStudyLevel(resolved, minTier)
    if (hasAccess) {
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

/** `class-11-notes` → `Class 11`, `physics` → `Physics` for the top-bar breadcrumb. */
private fun humanizeSlug(slug: String): String = slug.trim()
    .removeSuffix("-notes")
    .replace('-', ' ')
    .replaceFirstChar { it.uppercase() }

/** Swap the topic segment of a topic path for a related-topic label's slug. */
private fun relatedTopicPath(webPath: String, label: String): String {
    val base = webPath.substringBefore("/topics/")
    val slug = label.trim().lowercase()
        .replace(Regex("[^a-z0-9]+"), "-")
        .trim('-')
    return if (base.isBlank() || slug.isEmpty()) webPath else "$base/topics/$slug"
}
