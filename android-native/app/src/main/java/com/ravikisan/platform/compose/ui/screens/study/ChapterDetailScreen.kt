package com.ravikisan.platform.compose.ui.screens.study

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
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
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.MenuBook
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.foundation.clickable
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.ScrollableTabRow
import androidx.compose.material3.Tab
import android.content.Intent
import android.net.Uri
import com.ravikisan.platform.compose.data.session.SessionManager
import com.ravikisan.platform.compose.ui.components.common.SwitchableTabItem
import com.ravikisan.platform.compose.ui.components.common.SwitchableTabStyle
import com.ravikisan.platform.compose.ui.components.common.SwitchableTabsContainer
import com.ravikisan.platform.compose.data.local.JournalEntry
import com.ravikisan.platform.compose.ui.components.common.RnHeroAndCardsSkeleton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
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
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ravikisan.platform.compose.core.contract.MobileUnitDto
import com.ravikisan.platform.compose.navigation.Routes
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
    onOpenUrl: (String) -> Unit = {},
    viewModel: SyllabusViewModel = hiltViewModel(),
    extrasViewModel: ChapterExtrasViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    val extras by extrasViewModel.state.collectAsStateWithLifecycle()
    LaunchedEffect(classSlug, subjectSlug, unitId) {
        extrasViewModel.open(classSlug, subjectSlug, unitId)
    }

    LaunchedEffect(subjectSlug, classSlug) {
        // The units payload now carries each unit's official topics (real
        // titles + website-valid slugs) — see MobileUnitDto.topics. No
        // second catalog fetch and no client-side slug fabrication.
        viewModel.loadUnits(subjectSlug, classSlug)
    }

    val unit = state.units.firstOrNull { it.id == unitId }
        ?: state.units.firstOrNull { it.slug == unitId }

    // Notes come from NotesRepository (Cloudflare R2 + CDN with SWR + offline cache).
    val context = androidx.compose.ui.platform.LocalContext.current
    var noteIndex by remember { mutableStateOf(com.ravikisan.platform.compose.ui.screens.notes.loadNoteIndex(context)) }
    LaunchedEffect(context) {
        val loaded = com.ravikisan.platform.compose.ui.screens.notes.loadNoteIndexSwr(context) { updated ->
            noteIndex = updated
        }
        if (loaded.classes.isNotEmpty()) noteIndex = loaded
    }
    val classDir = classSlug.removeSuffix("-notes")
    val bundledTopics = remember(noteIndex, classDir, subjectSlug, unitId, unit?.slug) {
        val subject = noteIndex.classes.firstOrNull { it.slug == classDir }
            ?.subjects?.firstOrNull { it.slug == subjectSlug }
            ?: return@remember emptyList()
        val match = subject.units.firstOrNull { it.slug == unitId || it.slug == unit?.slug }
            ?: subject.units.firstOrNull { u ->
                val a = u.slug.replace("-", "")
                val b = unitId.replace("-", "")
                a == b || a.startsWith(b) || b.startsWith(a)
            }
            ?: return@remember emptyList()
        match.topics.filter { it.slug.isNotBlank() && it.slug != "_placeholder" }
    }
    var openedTopic by rememberSaveable(unitId) { mutableStateOf<String?>(null) }
    // Selected Documents/Post section tab (persisted per chapter).
    var selectedSectionId by rememberSaveable(unitId) { mutableStateOf("resources") }
    var openedNote by remember(openedTopic, classDir, subjectSlug, unitId) {
        mutableStateOf<com.ravikisan.platform.compose.ui.screens.notes.TopicNote?>(null)
    }
    LaunchedEffect(openedTopic, classDir, subjectSlug, unitId) {
        val slug = openedTopic ?: run { openedNote = null; return@LaunchedEffect }
        val res = com.ravikisan.platform.compose.ui.screens.notes.loadTopicNoteResult(
            context, classDir, subjectSlug, unitId, slug,
        )
        openedNote = (res as? com.ravikisan.platform.compose.ui.screens.notes.TopicLoadResult.Loaded)?.note
    }
    val currentOpenedNote = openedNote
    if (currentOpenedNote != null) {
        com.ravikisan.platform.compose.ui.screens.notes.NoteReader(
            note = currentOpenedNote,
            unitGuide = null,
            onBack = { openedTopic = null },
            onNavigatePath = onNavigatePath,
        )
        return
    }
    val displayTitle = unit?.title ?: unitId
        .replace('-', ' ')
        .replaceFirstChar { it.titlecase() }
        .ifBlank { "Chapter" }

    var showDictionary by remember { mutableStateOf(false) }
    if (showDictionary) {
        com.ravikisan.platform.compose.ui.components.common.DictionaryBottomSheet(
            onDismiss = { showDictionary = false },
        )
    }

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
                actions = {
                    IconButton(onClick = { showDictionary = true }) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Filled.MenuBook,
                            contentDescription = "Dictionary",
                        )
                    }
                },
            )
        },
    ) { innerPadding ->
        when {
            state.unitsLoading -> RnHeroAndCardsSkeleton(
                cardCount = 4,
                modifier = Modifier
                    .fillMaxSize()
                    .padding(innerPadding)
                    .padding(16.dp),
            )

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
                // Whichever source knows more topics wins: the API in official
                // order, the bundled corpus when the API only carries its
                // placeholder row - so notes are never hidden.
                val apiTopics = unit.topics
                    .filter { it.slug.isNotBlank() && it.title.isNotBlank() }
                    .sortedBy { it.order }
                val topics = (
                    if (apiTopics.size >= bundledTopics.size) apiTopics.map { it.title to it.slug }
                    else bundledTopics.map { it.title to it.slug }
                    )
                    .distinctBy { it.second }
                    .mapIndexed { index, (title, slug) ->
                        ChapterTopicItem(number = index + 1, title = title, slug = slug)
                    }
                // Website embed URLs resolve by the canonical syllabus unit id
                // the backend matched (`syllabusId`), never the raw DB chapter
                // slug: the site 404s on a slug that is not an exact/legacy id
                // ("classification-elements" vs
                // "classification-of-elements-and-periodic-table"). Fall back
                // to the route's unitId while unresolved or when no syllabus
                // unit matched.
                val unitSegment = unit.syllabusId?.trim()?.takeIf { it.isNotEmpty() } ?: unitId
                val openTopic: (ChapterTopicItem) -> Unit = { topic ->
                    if (bundledTopics.any { it.slug == topic.slug }) {
                        openedTopic = topic.slug
                    } else {
                        onOpenTopic(classSlug, subjectSlug, unitSegment, topic.slug)
                    }
                }

                LazyColumn(
                    modifier = Modifier
                        .fillMaxSize()
                        .background(Color(0xFFF4F7FA))
                        .padding(innerPadding),
                    contentPadding = PaddingValues(16.dp),
                    verticalArrangement = Arrangement.spacedBy(14.dp),
                ) {
                    item(key = "official-syllabus") {
                        OfficialSyllabusPanelCard(
                            heading = "Official Syllabus",
                            description = "Official curriculum outline for this chapter.",
                            units = listOf(unit),
                            onClickUnit = { topics.firstOrNull()?.let(openTopic) },
                            onClickSyllabusTopic = { syllabusTitle, idx ->
                                val norm = syllabusTitle.lowercase().replace(Regex("[^a-z0-9]+"), " ").trim()
                                val matched = topics.firstOrNull { t ->
                                    val tn = t.title.lowercase().replace(Regex("[^a-z0-9]+"), " ").trim()
                                    tn == norm || tn.contains(norm) || norm.contains(tn)
                                } ?: topics.getOrNull(idx) ?: topics.firstOrNull()
                                matched?.let(openTopic)
                            },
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
                                verticalArrangement = Arrangement.spacedBy(3.dp),
                            ) {
                                Text(
                                    text = "Topics (${topics.size})",
                                    fontSize = 18.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = Color(0xFF0F172A),
                                )
                                Text(
                                    text = "Choose a topic to open its study notes.",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = Color(0xFF64748B),
                                )
                            }
                            unit.hours?.let { hours ->
                                Spacer(Modifier.size(12.dp))
                                Surface(
                                    color = Color(0xFFE6F3F8),
                                    shape = CircleShape,
                                    border = BorderStroke(1.dp, Color(0xFFBAE6FD)),
                                ) {
                                    Text(
                                        text = "$hours Hours",
                                        modifier = Modifier.padding(horizontal = 11.dp, vertical = 5.dp),
                                        fontSize = 11.5.sp,
                                        color = Color(0xFF0B6B8A),
                                        fontWeight = FontWeight.Bold,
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
                                onClick = { openTopic(topic) },
                                onOpenNotes = { openTopic(topic) },
                                onOpenDiagram = { onNavigatePath("/ai/diagrams") },
                                onOpenMindmap = { onNavigatePath("/mindmap") },
                                onOpenFormulas = { onNavigatePath("/formulas") },
                            )
                        }
                    }

                    // ── This chapter's Resources & Post sections ───────────
                    item(key = "chapter-sections-header") {
                        Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            Text(
                                text = "Documents & Post",
                                style = MaterialTheme.typography.titleLarge,
                                fontWeight = FontWeight.Bold,
                            )
                            Text(
                                text = "Filed chapter documents and the daily model paper.",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                        }
                    }

                    item(key = "chapter-sections-tabs") {
                        val isOwner = studyAccessLevelFor(
                            SessionManager(context.applicationContext).getUser(),
                        ) == StudyAccessLevel.OWNER
                        // Post is owner-only, exactly like the website's tab rung;
                        // non-owners never see the tab (the endpoint is owner-gated
                        // server-side anyway).
                        val sectionIds = if (isOwner) listOf("resources", "post") else listOf("resources")
                        val selectedSection = selectedSectionId.takeIf { it in sectionIds } ?: "resources"
                        val sectionTabItems = remember(sectionIds) {
                            sectionIds.map { id ->
                                SwitchableTabItem(
                                    id = id,
                                    label = if (id == "resources") "Resources" else "Post",
                                )
                            }
                        }
                        val renderSection: @Composable (String) -> Unit = { id ->
                            when (id) {
                                "post" -> ChapterPostPanel(
                                    chapterTitle = displayTitle,
                                    scope = "${if (Regex("^class-\\\\d+$").matches(classSlug)) "$classSlug-notes" else classSlug}/$subjectSlug/$unitSegment",
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .height(540.dp),
                                )
                                else -> Card(Modifier.fillMaxWidth()) {
                                    Column(
                                        Modifier.padding(16.dp),
                                        verticalArrangement = Arrangement.spacedBy(8.dp),
                                    ) {
                                        Text(
                                            "Chapter Books & Resources",
                                            style = MaterialTheme.typography.titleMedium,
                                            fontWeight = FontWeight.Bold,
                                        )
                                        ChapterResourcesBody(
                                            state = extras,
                                            onRetry = { extrasViewModel.loadResources(classSlug.removeSuffix("-notes"), subjectSlug, unitId) },
                                            onOpen = { url ->
                                                val route = Routes.documentViewer(url, displayTitle)
                                                if (route != null) {
                                                    onNavigatePath(route)
                                                } else if (url.startsWith("/")) {
                                                    onNavigatePath(
                                                        Routes.webPage(
                                                            "/pdfs/read?src=${Uri.encode(url)}&title=${Uri.encode(displayTitle)}",
                                                            displayTitle,
                                                        ),
                                                    )
                                                } else {
                                                    runCatching {
                                                        context.startActivity(
                                                            Intent(Intent.ACTION_VIEW, Uri.parse(url)),
                                                        )
                                                    }
                                                }
                                            },
                                        )
                                    }
                                }
                            }
                        }
                        if (sectionIds.size > 1) {
                            SwitchableTabsContainer(
                                tabs = sectionTabItems,
                                selectedIndex = sectionIds.indexOf(selectedSection).coerceAtLeast(0),
                                onSelectIndex = { idx -> selectedSectionId = sectionIds[idx] },
                                style = SwitchableTabStyle.SURFACE_SCROLLABLE,
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(600.dp),
                            ) { pageIdx ->
                                Box(
                                    modifier = Modifier
                                        .fillMaxSize()
                                        .padding(top = 12.dp),
                                ) {
                                    renderSection(sectionIds[pageIdx])
                                }
                            }
                        } else {
                            renderSection("resources")
                        }
                    }

                    // ── This chapter's own Journal ──────────────────────────
                    item(key = "chapter-journal") {
                        ChapterJournalCard(
                            entries = extras.journal,
                            onAdd = { text -> extrasViewModel.addJournal(text, displayTitle) },
                        )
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
    onOpenNotes: () -> Unit = onClick,
    onOpenDiagram: () -> Unit = onClick,
    onOpenMindmap: () -> Unit = onClick,
    onOpenFormulas: () -> Unit = onClick,
) {
    Surface(
        onClick = onClick,
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(16.dp),
        color = Color.White,
        border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
    ) {
        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Surface(
                    color = Color(0xFFE6F3F8),
                    shape = CircleShape,
                ) {
                    Text(
                        text = "Topic #${topic.number}",
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
                        fontSize = 11.sp,
                        color = Color(0xFF0B6B8A),
                        fontWeight = FontWeight.Bold,
                    )
                }
                Text(
                    text = "Open Notes →",
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFF0B6B8A),
                )
            }

            Text(
                text = topic.title,
                fontSize = 15.5.sp,
                fontWeight = FontWeight.Bold,
                color = Color(0xFF0F172A),
            )

            FlowRow(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                FeaturePill("Concept Notes", onClick = onOpenNotes)
                FeaturePill("3D Diagram", onClick = onOpenDiagram)
                FeaturePill("Mindmap", onClick = onOpenMindmap)
                FeaturePill("Formulas", onClick = onOpenFormulas)
            }
        }
    }
}

@Composable
private fun FeaturePill(
    label: String,
    onClick: (() -> Unit)? = null,
) {
    val bg = if (onClick != null) Color(0xFFF1F5F9) else Color(0xFFE6F3F8)
    val fg = if (onClick != null) Color(0xFF0F172A) else Color(0xFF0B6B8A)
    val borderColor = if (onClick != null) Color(0xFFCBD5E1) else Color(0xFFBAE6FD)
    if (onClick != null) {
        Surface(
            onClick = onClick,
            color = bg,
            shape = CircleShape,
            border = BorderStroke(1.dp, borderColor),
        ) {
            Text(
                text = label,
                modifier = Modifier.padding(horizontal = 11.dp, vertical = 6.dp),
                fontSize = 11.5.sp,
                fontWeight = FontWeight.SemiBold,
                color = fg,
            )
        }
    } else {
        Surface(
            color = bg,
            shape = CircleShape,
            border = BorderStroke(1.dp, borderColor),
        ) {
            Text(
                text = label,
                modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp),
                fontSize = 11.sp,
                fontWeight = FontWeight.SemiBold,
                color = fg,
            )
        }
    }
}

/** Mirrors the existing curriculum syllabus panel's unit summary with clickable unit & topic links. */
@Composable
private fun OfficialSyllabusPanelCard(
    heading: String,
    description: String,
    units: List<MobileUnitDto>,
    onClickUnit: () -> Unit = {},
    onClickSyllabusTopic: (String, Int) -> Unit = { _, _ -> },
) {
    Surface(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(16.dp),
        color = Color.White,
        border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
    ) {
        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            Text(
                heading,
                fontSize = 16.sp,
                fontWeight = FontWeight.Bold,
                color = Color(0xFF0F172A),
            )
            Text(
                text = description,
                style = MaterialTheme.typography.bodySmall,
                color = Color(0xFF64748B),
            )
            Spacer(Modifier.height(2.dp))
            if (units.isEmpty()) {
                Text(
                    text = "Official syllabus has not been added for this section yet.",
                    style = MaterialTheme.typography.bodySmall,
                    color = Color(0xFF64748B),
                )
            } else {
                units.forEach { syllabusUnit ->
                    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(10.dp))
                                .clickable(onClick = onClickUnit)
                                .background(Color(0xFFF0F9FF))
                                .padding(horizontal = 10.dp, vertical = 8.dp),
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            syllabusUnit.introducedIn?.let { year ->
                                FeaturePill("Added in $year BS")
                            }
                            Text(
                                text = "Unit ${syllabusUnit.order}: ${syllabusUnit.title}",
                                modifier = Modifier.weight(1f),
                                fontSize = 13.5.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color(0xFF0B6B8A),
                                maxLines = 2,
                                overflow = TextOverflow.Ellipsis,
                            )
                            syllabusUnit.hours?.let { hours ->
                                FeaturePill("$hours hrs")
                            }
                            Text(
                                text = "${syllabusUnit.topicCount} topics",
                                fontSize = 11.sp,
                                color = Color(0xFF475569),
                            )
                        }
                        syllabusUnit.topics
                            .filter { it.title.isNotBlank() }
                            .sortedBy { it.order }
                            .forEachIndexed { index, topic ->
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clip(RoundedCornerShape(10.dp))
                                        .clickable { onClickSyllabusTopic(topic.title, index) }
                                        .padding(horizontal = 10.dp, vertical = 7.dp),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically,
                                ) {
                                    Text(
                                        text = "${index + 1}. ${topic.title}",
                                        modifier = Modifier.weight(1f),
                                        fontSize = 13.sp,
                                        color = Color(0xFF334155),
                                    )
                                    Text(
                                        text = "→",
                                        fontSize = 13.sp,
                                        fontWeight = FontWeight.Bold,
                                        color = Color(0xFF0B6B8A),
                                        modifier = Modifier.padding(start = 8.dp),
                                    )
                                }
                            }
                    }
                }
            }
        }
    }
}

/**
 * This chapter's journal: the entries written here for THIS chapter only
 * (JournalStore keyed by chapter) plus a box to add a new one.
 */
@Composable
private fun ChapterJournalCard(entries: List<JournalEntry>, onAdd: (String) -> Boolean) {
    var draft by rememberSaveable { mutableStateOf("") }
    Card(Modifier.fillMaxWidth()) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text("Chapter Journal", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
            Text(
                "Your notes for this chapter, saved on this device.",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            OutlinedTextField(
                value = draft,
                onValueChange = { draft = it },
                placeholder = { Text("What did you learn or get stuck on?") },
                modifier = Modifier.fillMaxWidth(),
                minLines = 2,
                maxLines = 5,
                shape = RoundedCornerShape(12.dp),
            )
            Button(
                onClick = { if (onAdd(draft)) draft = "" },
                enabled = draft.isNotBlank(),
                modifier = Modifier.fillMaxWidth(),
            ) { Text("Add to this chapter's journal") }
            if (entries.isEmpty()) {
                Text(
                    "No entries yet for this chapter.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            } else {
                entries.take(20).forEach { entry ->
                    Column(Modifier.fillMaxWidth()) {
                        Text(entry.title, style = MaterialTheme.typography.bodySmall, fontWeight = FontWeight.SemiBold)
                        Text(
                            entry.body,
                            style = MaterialTheme.typography.bodySmall,
                            maxLines = 4,
                            overflow = TextOverflow.Ellipsis,
                        )
                        Text(
                            entry.updatedAt.take(10),
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                }
            }
        }
    }
}

/** The documents filed under this chapter (native list, same rows as the website). */
@Composable
private fun ChapterResourcesBody(
    state: ChapterExtrasState,
    onRetry: () -> Unit,
    onOpen: (String) -> Unit,
) {
    Card(Modifier.fillMaxWidth()) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text("Chapter Books & Resources", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
            when {
                state.resourcesLoading -> Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    CircularProgressIndicator(Modifier.size(16.dp), strokeWidth = 2.dp)
                    Text("Loading documents…", style = MaterialTheme.typography.bodySmall)
                }
                state.resourcesError != null -> {
                    Text(state.resourcesError, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.error)
                    OutlinedButton(onClick = onRetry) { Text("Try again") }
                }
                state.resources.isEmpty() -> Text(
                    "No documents are filed under this chapter yet.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
                else -> state.resources.forEach { doc ->
                    Row(
                        Modifier
                            .fillMaxWidth()
                            .clickable { onOpen(doc.url) }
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
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                    maxLines = 2,
                                    overflow = TextOverflow.Ellipsis,
                                )
                            }
                        }
                        Text("Open", style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.primary)
                    }
                }
            }
        }
    }
}
