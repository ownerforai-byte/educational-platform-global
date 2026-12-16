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
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.lazy.rememberLazyListState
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
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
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
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.outlined.Warning
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import android.content.Intent
import android.net.Uri
import com.ravikisan.platform.compose.data.session.SessionManager
import com.ravikisan.platform.compose.ui.screens.ai.AiHistorySessions
import com.ravikisan.platform.compose.ui.screens.ai.AiStatusDot
import com.ravikisan.platform.compose.ui.screens.ai.ChatRole
import com.ravikisan.platform.compose.ui.screens.ai.GO_DEEPER_INSTRUCTION
import com.ravikisan.platform.compose.ui.screens.ai.KEEP_IT_SHORT_INSTRUCTION
import com.ravikisan.platform.compose.ui.screens.ai.VeerChatViewModel
import com.ravikisan.platform.compose.ui.screens.ai.curatedNotesPrompt
import com.ravikisan.platform.compose.ui.components.chat.ChatBubble
import com.ravikisan.platform.compose.ui.components.chat.ChatComposer
import com.ravikisan.platform.compose.ui.components.chat.ChatThinkingBubble
import com.ravikisan.platform.compose.ui.theme.RnAccent
import com.ravikisan.platform.compose.ui.screens.mockexams.local.entranceQuestionsFor
import com.ravikisan.platform.compose.ui.screens.journal.JournalSyncViewModel
import com.ravikisan.platform.compose.ui.components.reader.MathText
import com.ravikisan.platform.compose.ui.components.reader.NoteReader
import com.ravikisan.platform.compose.ui.components.reader.NoteSection
import com.ravikisan.platform.compose.ui.components.web.EmbeddedWebsiteContent

/**
 * Topic screen — the native counterpart of the website topic page
 * (`/{classSlug}/{subjectSlug}/chapters/{unitId}/topics/{topicSlug}`).
 *
 * ALL tabs come from the single registry in [TopicTabs.kt] — the twelve
 * website companion tabs (`frontend/components/content/content-tabs.tsx`)
 * with their website rungs, or the eight-tab language-pro subset for
 * English/Nepali. Dispatch is by stable tab id (never by index), locked
 * tabs show their rung badge, and every tab body passes through the same
 * [AccessGate] — one structure for every note, instead of the old private
 * eight-label list with per-tab special cases.
 *
 * The Details tab renders the native [NoteReader] (JLaTeXMath via [MathText])
 * whenever the r-notes chain resolved, and falls back to the shared website page
 * ([EmbeddedWebsiteContent]) when the topic has no cached note — exactly the
 * unit reader's behaviour, so offline notes and full web parity coexist.
 * The MCQs tab renders the concept file's authored `mcs` natively (the
 * website's vertical instant-feedback cards), the Numericals tab renders the
 * authored `exercises` step-by-step, the Entrance tab reuses the same card
 * runner over the entrance bank (`entranceQuestionsFor`), and the Resources
 * tab lists the chapter's filed documents natively — none of them is a
 * website embed.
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
            // All tabs from the shared registry (TopicTabs.kt): the twelve
            // website companion tabs, or the eight-tab language-pro subset.
            val tabs = topicTabsFor(subjectSlug)
            val selectedIndex = selectedTab.coerceIn(0, tabs.lastIndex)
            // One resolved rung for the lock badges + every tab gate below
            // (shell value when supplied, else the synchronous resolver —
            // the same fallback AccessGate uses).
            val resolvedAccess = accessLevel ?: studyAccessLevelFor(
                SessionManager(LocalContext.current.applicationContext).getUser(),
            )
            // Entrance bank for this unit (website: getEntranceQuestions),
            // mapped onto the shared MCQ card shape so one runner serves both.
            val entranceMcqs = remember(subjectSlug, unitId) {
                entranceQuestionsFor(subjectSlug, unitId).map { question ->
                    TopicMcq(
                        question = question.q,
                        options = question.options,
                        answer = question.options.getOrNull(question.answer).orEmpty(),
                        explanation = listOfNotNull(
                            question.why.takeIf { it.isNotBlank() },
                            question.exam?.takeIf { it.isNotBlank() }?.let { "($it)" },
                        ).joinToString(" "),
                    )
                }
            }
            ScrollableTabRow(selectedTabIndex = selectedIndex) {
                tabs.forEachIndexed { index, tab ->
                    val locked = !hasStudyLevel(resolvedAccess, tab.minTier)
                    Tab(
                        selected = selectedIndex == index,
                        onClick = { selectedTab = index },
                        text = {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(4.dp),
                            ) {
                                Text(tab.label)
                                if (locked) {
                                    // Website locked-tab rung badge (content-tabs.tsx).
                                    Text(
                                        text = tab.minTier.label.uppercase(),
                                        style = MaterialTheme.typography.labelSmall,
                                        fontWeight = FontWeight.Bold,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = 0.6f),
                                    )
                                }
                            }
                        },
                    )
                }
            }

            AnimatedContent(
                targetState = selectedIndex,
                modifier = Modifier.weight(1f),
            ) { index ->
                val tab = tabs[index]
                // One gate for every tab: below the tab's rung the body is the
                // muted "unavailable on this plan" card (LockedTabCard),
                // exactly like the web's LockedTabCard.
                AccessGate(
                    minTier = tab.minTier,
                    label = tab.label,
                    description = tab.description,
                    access = resolvedAccess,
                ) {
                    when (tab.id) {
                        "notes" -> DetailsTab(state = state, onNavigatePath = openWebPath)
                        "mcq" -> McqTab(mcqs = state.mcqs)
                        "numericals" -> NumericalsTab(
                            exercises = state.exercises,
                            numericals = state.numericals,
                            practiceQuestions = state.practiceQuestions,
                        )
                        "entrance" -> McqTab(
                            mcqs = entranceMcqs,
                            title = "Entrance Question Bank",
                            emptyMessage = "No entrance questions are authored for this unit yet.",
                        )
                        "self-check" -> SelfCheckTab(questions = state.selfCheckQuestions)
                        "curated-notes" -> CuratedNotesTab(
                            topicTitle = title,
                            classSlug = state.classSlug.ifBlank { classSlug },
                            subjectSlug = state.subjectSlug.ifBlank { subjectSlug },
                            chapterLabel = state.chapterTitle.ifBlank { humanizeSlug(state.unitId) },
                        )
                        "related" -> RelatedTopicsTab(
                            labels = state.relatedTopics,
                            onOpen = { label ->
                                onNavigatePath(relatedTopicPath(state.webPath, label))
                            },
                        )
                        "bounds" -> BulletLinesTab(
                            items = state.boundsAndLimits,
                            emptyMessage = "No boundary conditions documented yet.",
                        )
                        "exam-tips" -> BulletLinesTab(
                            items = state.examTips,
                            emptyMessage = "Exam tips coming soon.",
                            starIcon = true,
                        )
                        "journal" -> JournalTab(
                            topicTitle = title,
                            topicKey = "topic:$classSlug:$subjectSlug:$unitId:$topicSlug",
                            onOpenJournal = { onNavigatePath("/journal") },
                        )
                        "resources" -> ResourcesTab(
                            resources = state.resources,
                            classSlug = classSlug,
                            subjectSlug = subjectSlug,
                            unitId = unitId,
                            resolvedUnitId = state.resolvedUnitId,
                            topicSlug = topicSlug,
                            onNavigatePath = onNavigatePath,
                        )
                        "post" -> PostTab(
                            chapterTitle = state.chapterTitle.ifBlank { humanizeSlug(unitId) },
                            scope = "$classSlug/$subjectSlug/$unitId",
                        )
                        else -> EmptyTabState("This section is not available yet.")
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
private fun McqTab(
    mcqs: List<TopicMcq>,
    title: String = "Topic MCQs",
    emptyMessage: String = "No MCQs for this topic yet.",
) {
    if (mcqs.isEmpty()) {
        EmptyTabState(emptyMessage)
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
                    text = "$title — ${mcqs.size} questions",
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
    classSlug: String,
    subjectSlug: String,
    unitId: String,
    resolvedUnitId: String,
    topicSlug: String,
    onNavigatePath: (String) -> Unit,
) {
    val context = LocalContext.current
    val track = if (classSlug.endsWith("-notes")) classSlug else "$classSlug-notes"
    // Embed URLs resolve by the website's canonical syllabus unit id (the
    // backend's `syllabusId`), not the raw DB chapter slug: the site 404s on
    // a slug that is not an exact/legacy id ("classification-elements" vs
    // "classification-of-elements-and-periodic-table"). Fall back to the
    // route's unitId while unresolved or when no syllabus unit matched.
    val unitSegment = resolvedUnitId.ifBlank { unitId }
    val streamPath = if (topicSlug.isNotBlank()) {
        "/$track/$subjectSlug/$unitSegment/$topicSlug?tab=resources#resources"
    } else {
        "/$track/$subjectSlug/chapters/$unitSegment#resources"
    }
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
        if (resources.isNotEmpty()) {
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
        item(key = "web-resources-stream") {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(
                    text = "Streamed Resources & Docs",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.Bold,
                )
                EmbeddedWebsiteContent(
                    path = streamPath,
                    title = "Resources & Docs",
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(640.dp),
                )
            }
        }
    }
}

// ── Journal ──────────────────────────────────────────────────────────────────

@Composable
private fun JournalTab(
    topicTitle: String,
    topicKey: String,
    onOpenJournal: () -> Unit,
) {
    val journalVm: JournalSyncViewModel = hiltViewModel()
    val allEntries by journalVm.entries.collectAsStateWithLifecycle()
    val entries = remember(allEntries, topicKey) {
        allEntries.filter { it.topicKey == topicKey }
    }
    var draft by remember(topicKey) { mutableStateOf("") }
    var saved by remember(topicKey) { mutableStateOf(false) }

    // Pull the account copy once so an entry written on the website appears here.
    LaunchedEffect(topicKey) { journalVm.syncNow() }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text(
                    text = "Journal · $topicTitle",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.Bold,
                )
                Text(
                    text = "Private reflections for this topic. Only you can read them.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }

        item {
            OutlinedTextField(
                value = draft,
                onValueChange = { draft = it },
                label = { Text("Write a reflection") },
                placeholder = { Text("What clicked for you here? What is still unclear?") },
                minLines = 3,
                maxLines = 8,
                modifier = Modifier.fillMaxWidth(),
            )
        }

        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text(
                    text = "${draft.trim().length} characters",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
                Button(
                    onClick = {
                        journalVm.addToTopic(
                            topicKey = topicKey,
                            topicLabel = topicTitle,
                            title = "$topicTitle — reflection",
                            body = draft,
                        )
                        draft = ""
                        saved = true
                    },
                    enabled = draft.isNotBlank(),
                ) {
                    Text(if (saved) "Saved" else "Save to journal")
                }
            }
        }

        if (entries.isEmpty()) {
            item {
                Text(
                    text = "No entries for this topic yet. Everything you write appears on the Journal page too.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        } else {
            items(entries, key = { it.id }) { entry ->
                Card(modifier = Modifier.fillMaxWidth()) {
                    Column(
                        modifier = Modifier.padding(14.dp),
                        verticalArrangement = Arrangement.spacedBy(6.dp),
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Text(
                                text = entry.createdAt.take(16).replace("T", " "),
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                            TextButton(
                                onClick = { journalVm.delete(entry.id) },
                            ) { Text("Delete") }
                        }
                        Text(
                            text = entry.body,
                            style = MaterialTheme.typography.bodyMedium,
                        )
                    }
                }
            }
        }

        item {
            TextButton(onClick = onOpenJournal) { Text("Open the full journal") }
        }
    }
}

// ── Step-by-step Numericals ──────────────────────────────────────────────────

/**
 * Native counterpart of the website's numericals learning section
 * (`topic-vertical-notes.tsx` section="numericals"): the concept file's
 * authored `exercises[]` as worked cards — question, numbered working
 * steps, final answer — followed by the authored `practiceQuestions[]`
 * for the student to try. Empty lists render the web's honest empty state.
 */
@Composable
private fun NumericalsTab(
    exercises: List<ConceptExercise>,
    numericals: List<String>,
    practiceQuestions: List<String>,
) {
    if (exercises.isEmpty() && numericals.isEmpty() && practiceQuestions.isEmpty()) {
        EmptyTabState("No worked numericals are authored for this topic yet.")
        return
    }
    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        if (exercises.isNotEmpty()) {
            item {
                Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text(
                        text = "Step-by-step numericals",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold,
                    )
                    Text(
                        text = "Follow each worked problem, then try the practice questions below.",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }
            itemsIndexed(exercises) { index, exercise ->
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
                                text = exercise.question,
                                modifier = Modifier.weight(1f),
                                style = MaterialTheme.typography.titleSmall,
                                color = MaterialTheme.colorScheme.onSurface,
                            )
                        }
                        exercise.steps.forEachIndexed { stepIndex, step ->
                            Row(
                                horizontalArrangement = Arrangement.spacedBy(8.dp),
                                verticalAlignment = Alignment.Top,
                            ) {
                                Text(
                                    text = "${stepIndex + 1}.",
                                    style = MaterialTheme.typography.bodyMedium,
                                    fontWeight = FontWeight.Bold,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                )
                                MathText(
                                    text = step,
                                    modifier = Modifier.weight(1f),
                                    style = MaterialTheme.typography.bodyMedium,
                                )
                            }
                        }
                        if (exercise.answer.isNotBlank()) {
                            Surface(
                                color = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.35f),
                                shape = RoundedCornerShape(10.dp),
                                modifier = Modifier.fillMaxWidth(),
                            ) {
                                Row(
                                    modifier = Modifier.padding(12.dp),
                                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                                    verticalAlignment = Alignment.Top,
                                ) {
                                    Text(
                                        text = "Answer:",
                                        style = MaterialTheme.typography.bodySmall,
                                        fontWeight = FontWeight.Bold,
                                        color = MaterialTheme.colorScheme.primary,
                                    )
                                    MathText(
                                        text = exercise.answer,
                                        modifier = Modifier.weight(1f),
                                        style = MaterialTheme.typography.bodyMedium.copy(
                                            fontWeight = FontWeight.SemiBold,
                                        ),
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }
        if (numericals.isNotEmpty()) {
            item {
                Text(
                    text = "Additional numericals",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.Bold,
                )
            }
            itemsIndexed(numericals) { index, numerical ->
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    colors = CardDefaults.cardColors(
                        containerColor = MaterialTheme.colorScheme.secondaryContainer.copy(alpha = 0.35f),
                    ),
                ) {
                    Row(
                        modifier = Modifier.padding(16.dp),
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                        verticalAlignment = Alignment.Top,
                    ) {
                        Surface(
                            color = MaterialTheme.colorScheme.secondary.copy(alpha = 0.14f),
                            shape = RoundedCornerShape(100),
                        ) {
                            Text(
                                text = "${index + 1}",
                                modifier = Modifier.padding(horizontal = 9.dp, vertical = 3.dp),
                                style = MaterialTheme.typography.labelMedium,
                                fontWeight = FontWeight.Bold,
                                color = MaterialTheme.colorScheme.secondary,
                            )
                        }
                        MathText(
                            text = numerical,
                            modifier = Modifier.weight(1f),
                            style = MaterialTheme.typography.bodyMedium,
                        )
                    }
                }
            }
        }
        if (practiceQuestions.isNotEmpty()) {
            item {
                Text(
                    text = "Practice questions",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.Bold,
                )
            }
            itemsIndexed(practiceQuestions) { index, question ->
                Row(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.Top,
                ) {
                    Text(
                        text = "${index + 1}.",
                        style = MaterialTheme.typography.bodyMedium,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.primary,
                    )
                    MathText(
                        text = question,
                        modifier = Modifier.weight(1f),
                        style = MaterialTheme.typography.bodyMedium,
                    )
                }
            }
        }
    }
}

// ── Curated Notes ────────────────────────────────────────────────────────────

/**
 * Native counterpart of the website's Curated Notes tab
 * (`curated-notes-tab.tsx`): on the web Veer writes compact revision notes
 * from the student's progress and quiz history.
 *
 * Owner 2026-12-16: "under 'curated notes' currently clicking on it leaves to
 * veer chat but make it trigger the veer chat directly there giving the
 * overview there with follow ups like real chat at other place — just save it
 * inside as history". So this tab IS the chat: one tap sends the topic-scoped
 * overview request as a normal Veer turn through the SAME
 * [VeerChatViewModel] the full chat screen uses, so the server saves the
 * transcript (chat-history sessions) and every follow-up streams here. No
 * second notes generator, no separate storage.
 */
@Composable
private fun CuratedNotesTab(
    topicTitle: String,
    classSlug: String,
    subjectSlug: String,
    chapterLabel: String,
    viewModel: VeerChatViewModel = hiltViewModel(),
) {
    val messages by viewModel.messages.collectAsStateWithLifecycle()
    val isStreaming by viewModel.isStreaming.collectAsStateWithLifecycle()
    val phase by viewModel.phase.collectAsStateWithLifecycle()
    val error by viewModel.error.collectAsStateWithLifecycle()
    val errorStatus by viewModel.errorStatus.collectAsStateWithLifecycle()
    val online by viewModel.online.collectAsStateWithLifecycle()
    val spark by viewModel.spark.collectAsStateWithLifecycle()
    var input by rememberSaveable { mutableStateOf("") }
    var sentOverview by rememberSaveable(classSlug, subjectSlug, chapterLabel, topicTitle) {
        mutableStateOf(false)
    }
    // Whether the session's transcript has been loaded at least once (the
    // greeting alone is not a conversation; the overview must wait for the
    // saved history so it never fires against a not-yet-loaded thread).
    var loadedOnce by remember { mutableStateOf(false) }
    val listState = rememberLazyListState()

    LaunchedEffect(topicTitle) {
        viewModel.refresh()
    }
    // Wait for the shared session's transcript (refresh → restoreActiveSession
    // → load), then settle the overview decision. The session itself is the
    // shared Veer thread; opening the same id again would be a no-op, and a
    // drifted thread is the full chat's business, never this tab's.
    LaunchedEffect(messages) {
        if (!loadedOnce && messages.isNotEmpty()) loadedOnce = true
    }
    // First visit: send the topic-scoped overview request once. It is a
    // normal Veer turn, so the server persists it as chat history. The
    // overview is sent only when the shared thread has no real turns yet, so
    // a returning student keeps their saved conversation instead of a repeat.
    LaunchedEffect(loadedOnce, topicTitle, sentOverview) {
        if (!loadedOnce || sentOverview) return@LaunchedEffect
        if (isStreaming) return@LaunchedEffect
        val realTurns = messages.any { it.role == ChatRole.USER } ||
            viewModel.activeSession.value != AiHistorySessions.VEER
        if (!realTurns && messages.none { it.role == ChatRole.ASSISTANT && it.text.isNotBlank() && it != VeerChatViewModel.INITIAL_GREETING }) {
            viewModel.send(
                curatedNotesPrompt(
                    classLabel = humanizeSlug(classSlug),
                    subjectLabel = humanizeSlug(subjectSlug),
                    chapterLabel = chapterLabel,
                    topicTitle = topicTitle,
                ),
            )
        }
        // Marked done either way: a thread with history keeps it untouched,
        // and the effect must not re-fire on every messages emission.
        sentOverview = true
    }
    val lastAssistantIndex = messages.indexOfLast { it.role == ChatRole.ASSISTANT }
    val thinking = isStreaming && (
        messages.lastOrNull()?.let { it.role == ChatRole.ASSISTANT && it.text.isEmpty() } == true ||
            phase != null
        )
    LaunchedEffect(messages.size, messages.lastOrNull()?.text?.length) {
        if (messages.isNotEmpty()) listState.animateScrollToItem(messages.lastIndex)
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(horizontal = 12.dp),
    ) {
        // Veer header — same status dot + spark line as the full chat.
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(vertical = 8.dp),
            horizontalArrangement = Arrangement.spacedBy(10.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Box(
                Modifier
                    .size(30.dp)
                    .clip(RoundedCornerShape(10.dp))
                    .background(
                        Brush.linearGradient(
                            listOf(MaterialTheme.colorScheme.primary, RnAccent.violet),
                        ),
                    ),
                contentAlignment = Alignment.Center,
            ) {
                Icon(
                    Icons.Filled.AutoAwesome,
                    contentDescription = null,
                    modifier = Modifier.size(16.dp),
                    tint = MaterialTheme.colorScheme.onPrimary,
                )
            }
            Column(Modifier.weight(1f)) {
                Row(
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Text(
                        "Veer · curated notes",
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.ExtraBold,
                    )
                    AiStatusDot(online = online)
                }
                Text(
                    if (!spark.signedIn) "Sign in to keep these notes in your history"
                    else if (spark.metered) "${spark.remaining}/${spark.limit} sparks left"
                    else "Unlimited AI sparks · saved to your chat history",
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
            }
        }

        // Message stream — the same ChatBubble cards as the full chat.
        Box(Modifier.weight(1f).fillMaxWidth()) {
            LazyColumn(
                state = listState,
                modifier = Modifier.fillMaxWidth(),
                contentPadding = PaddingValues(bottom = 8.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                itemsIndexed(messages, key = { index, message -> "$index-${message.hashCode()}" }) { index, message ->
                    val isLatestAssistant = message.role == ChatRole.ASSISTANT && index == lastAssistantIndex
                    ChatBubble(
                        message = message,
                        onRegenerate = if (isLatestAssistant && !isStreaming) {
                            {
                                messages.lastOrNull { it.role == ChatRole.USER }?.let { viewModel.send(it.text) }
                            }
                        } else null,
                        onDeeper = if (isLatestAssistant && !isStreaming) {
                            { viewModel.send(GO_DEEPER_INSTRUCTION) }
                        } else null,
                        onShorter = if (isLatestAssistant && !isStreaming) {
                            { viewModel.send(KEEP_IT_SHORT_INSTRUCTION) }
                        } else null,
                        onSummarize = if (isLatestAssistant && !isStreaming) {
                            { viewModel.send(VeerChatViewModel.SUMMARIZE_INSTRUCTION) }
                        } else null,
                    )
                }
                if (thinking) {
                    item { ChatThinkingBubble(phase = phase) }
                }
                error?.let { message ->
                    item {
                        Row(
                            Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(16.dp))
                                .background(MaterialTheme.colorScheme.error.copy(alpha = 0.1f))
                                .border(
                                    1.dp,
                                    MaterialTheme.colorScheme.error.copy(alpha = 0.3f),
                                    RoundedCornerShape(16.dp),
                                )
                                .padding(12.dp),
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Icon(
                                Icons.Outlined.Warning,
                                contentDescription = null,
                                modifier = Modifier.size(16.dp),
                                tint = MaterialTheme.colorScheme.error,
                            )
                            Text(
                                message,
                                style = MaterialTheme.typography.labelMedium,
                                color = MaterialTheme.colorScheme.error,
                                modifier = Modifier.weight(1f),
                            )
                            if (errorStatus == 401 || !spark.signedIn) {
                                // Sign-in is the app shell's job; the topic screen
                                // cannot navigate there, so the honest line stays.
                            }
                        }
                    }
                }
            }
        }

        // Composer — the full chat's composer; follow-ups stream in-place.
        ChatComposer(
            value = input,
            onValueChange = { input = it },
            onSend = {
                viewModel.send(input)
                input = ""
            },
            onStop = viewModel::stopStreaming,
            isStreaming = isStreaming,
            placeholder = "Ask a follow-up about $topicTitle…",
            footerHint = "Answers stream here and are saved to your Veer chat history.",
        )
    }
}

// ── Post (owner-only chapter paper) ──────────────────────────────────────────

/**
 * Native counterpart of the website's Post tab (`ChapterPostPanel`): the
 * daily AI-written 75-mark NEB model paper + solved answer key for this
 * chapter, served by `GET /api/ai/chapter-post?scope=` (owner-only
 * server-side; the shared [AccessGate] owner rung above this body keeps
 * everyone else on the locked card — the same double gate as the web).
 * Template sections render first when the paper carries one, else the
 * flat question list; a null paper is the web's honest "queued" state.
 */
@Composable
private fun PostTab(
    chapterTitle: String,
    scope: String,
    viewModel: ChapterPostViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    var retryKey by remember(scope) { mutableIntStateOf(0) }
    LaunchedEffect(scope, retryKey) {
        viewModel.load(scope, force = retryKey > 0)
    }
    when {
        state.loading -> Box(
            modifier = Modifier.fillMaxSize().padding(24.dp),
            contentAlignment = Alignment.Center,
        ) {
            CircularProgressIndicator()
        }
        state.error != null -> Box(
            modifier = Modifier.fillMaxSize().padding(16.dp),
            contentAlignment = Alignment.TopCenter,
        ) {
            Card(modifier = Modifier.fillMaxWidth()) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    Text(
                        text = "Chapter model paper",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold,
                    )
                    Text(
                        text = state.error.orEmpty(),
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                    OutlinedButton(onClick = { retryKey++ }) {
                        Text("Retry")
                    }
                }
            }
        }
        state.paper == null -> EmptyTabState(
            "No paper is ready for $chapterTitle yet — the daily chapter set is queued and will appear here once generated.",
        )
        else -> {
            val paper = state.paper!!
            LazyColumn(
                modifier = Modifier.fillMaxSize(),
                contentPadding = PaddingValues(16.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                item {
                    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text(
                            text = listOfNotNull(
                                paper.subjectName.ifBlank { null },
                                paper.chapterTitle.ifBlank { chapterTitle },
                            ).joinToString(" · "),
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold,
                        )
                        Text(
                            text = buildString {
                                append("NEB model paper")
                                paper.totalMarks?.let { append(" · ${it.toInt()} marks") }
                                if (paper.generatedAt.isNotBlank()) {
                                    append(" · ${paper.generatedAt.take(10)}")
                                }
                            },
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                }
                val template = paper.template
                if (template != null && template.sections.isNotEmpty()) {
                    template.sections.forEach { section ->
                        item(key = "section-${section.id}") {
                            Text(
                                text = section.title,
                                style = MaterialTheme.typography.titleSmall,
                                fontWeight = FontWeight.Bold,
                                color = MaterialTheme.colorScheme.primary,
                            )
                        }
                        itemsIndexed(section.items) { index, item ->
                            Card(modifier = Modifier.fillMaxWidth()) {
                                Column(
                                    modifier = Modifier.padding(16.dp),
                                    verticalArrangement = Arrangement.spacedBy(8.dp),
                                ) {
                                    MathText(
                                        text = "${index + 1}. ${item.question}",
                                        style = MaterialTheme.typography.bodyMedium.copy(
                                            fontWeight = FontWeight.SemiBold,
                                        ),
                                    )
                                    item.options.forEachIndexed { optionIndex, option ->
                                        Text(
                                            text = "${'A' + optionIndex}. $option",
                                            style = MaterialTheme.typography.bodyMedium,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                                        )
                                    }
                                    val answerText = item.answer.ifBlank { item.correctAnswer }
                                    if (answerText.isNotBlank() || item.explanation.isNotBlank() || item.hint.isNotBlank()) {
                                        Surface(
                                            color = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.35f),
                                            shape = RoundedCornerShape(10.dp),
                                            modifier = Modifier.fillMaxWidth(),
                                        ) {
                                            Column(
                                                modifier = Modifier.padding(12.dp),
                                                verticalArrangement = Arrangement.spacedBy(4.dp),
                                            ) {
                                                if (answerText.isNotBlank()) {
                                                    MathText(
                                                        text = "Answer: $answerText",
                                                        style = MaterialTheme.typography.bodySmall.copy(
                                                            fontWeight = FontWeight.SemiBold,
                                                        ),
                                                    )
                                                }
                                                if (item.explanation.isNotBlank()) {
                                                    MathText(
                                                        text = item.explanation,
                                                        style = MaterialTheme.typography.bodySmall,
                                                    )
                                                }
                                                if (item.hint.isNotBlank()) {
                                                    Text(
                                                        text = "Hint: ${item.hint}",
                                                        style = MaterialTheme.typography.bodySmall,
                                                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                                                    )
                                                }
                                            }
                                        }
                                    }
                                    item.diagrams.forEach { diagram ->
                                        if (diagram.caption.isNotBlank()) {
                                            Text(
                                                text = diagram.caption,
                                                style = MaterialTheme.typography.labelSmall,
                                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }
                } else {
                    itemsIndexed(paper.questions) { index, question ->
                        Card(modifier = Modifier.fillMaxWidth()) {
                            Column(
                                modifier = Modifier.padding(16.dp),
                                verticalArrangement = Arrangement.spacedBy(8.dp),
                            ) {
                                MathText(
                                    text = "${index + 1}. ${question.prompt}",
                                    style = MaterialTheme.typography.bodyMedium.copy(
                                        fontWeight = FontWeight.SemiBold,
                                    ),
                                )
                                question.options.forEachIndexed { optionIndex, option ->
                                    Text(
                                        text = "${'A' + optionIndex}. $option",
                                        style = MaterialTheme.typography.bodyMedium,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                                    )
                                }
                                val answerText = question.correctAnswer.ifBlank { question.modelAnswer }
                                if (answerText.isNotBlank() || question.explanation.isNotBlank()) {
                                    Surface(
                                        color = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.35f),
                                        shape = RoundedCornerShape(10.dp),
                                        modifier = Modifier.fillMaxWidth(),
                                    ) {
                                        Column(
                                            modifier = Modifier.padding(12.dp),
                                            verticalArrangement = Arrangement.spacedBy(4.dp),
                                        ) {
                                            if (answerText.isNotBlank()) {
                                                MathText(
                                                    text = "Answer: $answerText",
                                                    style = MaterialTheme.typography.bodySmall.copy(
                                                        fontWeight = FontWeight.SemiBold,
                                                    ),
                                                )
                                            }
                                            if (question.explanation.isNotBlank()) {
                                                MathText(
                                                    text = question.explanation,
                                                    style = MaterialTheme.typography.bodySmall,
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
        }
    }
}

// ── Tier gate (Exam Tips & Journal = plus, Post = owner, per content-tabs.tsx) ──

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
        LockedTabCard(label = label, description = description, tier = minTier, current = resolved)
    }
}

@Composable
private fun LockedTabCard(
    label: String,
    description: String,
    tier: StudyAccessLevel,
    current: StudyAccessLevel = StudyAccessLevel.MEMBER,
) {
    val signedOut = current == StudyAccessLevel.GUEST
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
                    text = if (signedOut) "Please sign in" else "$label will be added soon",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.ExtraBold,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    textAlign = TextAlign.Center,
                )
                if (description.isNotBlank()) {
                    Text(
                        text = if (signedOut) {
                            "$label is part of the member area. Sign in with your account to open it."
                        } else {
                            "$label will be added soon for ${tier.label} members. $description"
                        },
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        textAlign = TextAlign.Center,
                    )
                }
                // Restricted content stays visible but inert — no lock icon, no plans link.
                OutlinedButton(onClick = {}, enabled = false) {
                    Text(if (signedOut) "Sign in to continue" else "Coming soon")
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
