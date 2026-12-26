package com.ravikisan.platform.compose.ui.screens.neb

import android.content.Context
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Lightbulb
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ravikisan.platform.compose.ui.components.reader.MathText

private val TierGreen = Color(0xFF047857)
private val TierAmber = Color(0xFFB45309)
private val TierSlate = Color(0xFF475569)

private fun tierColor(tier: String): Color = when (tier.lowercase()) {
    "high" -> TierGreen
    "medium" -> TierAmber
    else -> TierSlate
}

@Composable
private fun NebSectionTitle(text: String) {
    Text(
        text = text,
        style = MaterialTheme.typography.titleMedium,
        fontWeight = FontWeight.Bold,
        color = MaterialTheme.colorScheme.primary,
        modifier = Modifier.padding(top = 10.dp, bottom = 6.dp),
    )
}

@Composable
private fun NebBulletList(items: List<String>) {
    items.forEach { item ->
        if (item.isBlank()) return@forEach
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(vertical = 3.dp),
        ) {
            Text("• ", fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.primary)
            MathText(
                text = item,
                style = MaterialTheme.typography.bodyMedium,
                modifier = Modifier.weight(1f),
            )
        }
    }
}

@Composable
private fun NebNumberedList(items: List<String>) {
    items.forEachIndexed { index, item ->
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(vertical = 3.dp),
        ) {
            Text("${index + 1}. ", fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.primary)
            MathText(
                text = item,
                style = MaterialTheme.typography.bodyMedium,
                modifier = Modifier.weight(1f),
            )
        }
    }
}

/**
 * `/topics/class-11` — native hub. Subject → NEB priority ordered topic list →
 * topic content, matching the website hub and the Learn unit/subject/chapter flow.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun NebClass11TopicsScreen(
    onBack: () -> Unit = {},
    onOpenTopic: (subject: String, unitId: String, topicSlug: String) -> Unit = { _, _, _ -> },
    context: Context = LocalContext.current,
) {
    var index by remember(context) { mutableStateOf(loadNebClass11Index(context)) }
    LaunchedEffect(context) {
        val loaded = loadNebClass11IndexSwr(context) { updated -> index = updated }
        if (loaded.subjects.isNotEmpty()) index = loaded
    }
    var activeSubject by remember { mutableStateOf(index.subjects.firstOrNull()?.slug ?: "physics") }
    var nebOrder by remember { mutableStateOf(true) }
    var tierFilter by remember { mutableStateOf("all") }
    var query by remember { mutableStateOf("") }
    val subject = index.subjects.firstOrNull { it.slug == activeSubject } ?: index.subjects.firstOrNull()

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Column {
                        Text("Class 11 Topic Hub", fontWeight = FontWeight.Bold)
                        Text("NEB priority notes · 6 subjects", style = MaterialTheme.typography.labelSmall)
                    }
                },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back")
                    }
                },
            )
        },
    ) { padding ->
        if (subject == null) {
            Column(
                modifier = Modifier.fillMaxSize().padding(padding).padding(24.dp),
                verticalArrangement = Arrangement.Center,
            ) {
                Text("Connect to the internet once to load NEB Class 11 notes — cached chapters stay available offline.")
            }
            return@Scaffold
        }
        val rows = remember(subject, nebOrder, tierFilter, query) {
            val q = query.trim().lowercase()
            val list = if (nebOrder) {
                subject.priorityOrder.map {
                    NebRow(it.rank, it.unitId, it.unitTitle, it.topicSlug, it.topicTitle, it.priorityScore, it.tier, it.questionNumbers)
                }
            } else {
                val byKey = subject.priorityOrder.associateBy { "${it.unitId}/${it.topicSlug}" }
                loadNebClass11Shard(context, subject.slug).topics
                    .sortedBy { it.syllabusOrder }
                    .map { t ->
                        val p = byKey["${t.unitId}/${t.topicSlug}"]
                        NebRow(p?.rank ?: 0, t.unitId, t.unitTitle, t.topicSlug, t.topicTitle, t.neb.priorityScore, t.neb.priorityTier, t.neb.questionNumbers)
                    }
            }
            list.filter { (tierFilter == "all" || it.tier == tierFilter) &&
                (q.isBlank() || it.title.lowercase().contains(q) || it.unitTitle.lowercase().contains(q)) }
        }

        LazyColumn(
            modifier = Modifier.fillMaxSize().padding(padding),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            item {
                Card(
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.35f)),
                    shape = RoundedCornerShape(16.dp),
                ) {
                    Column(Modifier.padding(14.dp)) {
                        Text("NEB Grade 11 · 75 marks / 3 hours", fontWeight = FontWeight.Bold)
                        Spacer(Modifier.height(4.dp))
                        Text(subject.paperPattern, style = MaterialTheme.typography.labelSmall)
                        Text("High ${subject.priorityByTier.high} · Medium ${subject.priorityByTier.medium} · Low ${subject.priorityByTier.low}",
                            style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
            }
            item {
                Row(
                    modifier = Modifier.horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    index.subjects.forEach { s ->
                        FilterChip(
                            selected = s.slug == subject.slug,
                            onClick = { activeSubject = s.slug; query = "" },
                            label = { Text("${s.name} (${s.totalTopics})") },
                        )
                    }
                }
            }
            item {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    FilterChip(selected = nebOrder, onClick = { nebOrder = true }, label = { Text("NEB priority") })
                    FilterChip(selected = !nebOrder, onClick = { nebOrder = false }, label = { Text("Syllabus order") })
                    OutlinedTextField(
                        value = query,
                        onValueChange = { query = it },
                        placeholder = { Text("Search…") },
                        singleLine = true,
                        modifier = Modifier.weight(1f),
                    )
                }
            }
            item {
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    listOf("all", "high", "medium", "low").forEach { t ->
                        FilterChip(
                            selected = tierFilter == t,
                            onClick = { tierFilter = t },
                            label = { Text(if (t == "all") "All" else t.replaceFirstChar { c -> c.uppercase() }) },
                        )
                    }
                }
            }
            item { Text("${rows.size} topics · ${if (nebOrder) "NEB priority order" else "official syllabus order"}",
                style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant) }
            items(rows, key = { "${it.unitId}/${it.topicSlug}" }) { row ->
                Card(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clickable { onOpenTopic(subject.slug, row.unitId, row.topicSlug) },
                    shape = RoundedCornerShape(12.dp),
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth().padding(12.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Text(
                            if (row.rank > 0) "#${row.rank}" else "—",
                            style = MaterialTheme.typography.labelMedium,
                            fontWeight = FontWeight.Bold,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            modifier = Modifier.width(36.dp),
                        )
                        Column(Modifier.weight(1f)) {
                            Text(row.title, fontWeight = FontWeight.SemiBold, maxLines = 2, overflow = TextOverflow.Ellipsis)
                            Text("${row.unitTitle} · ${row.askingPattern}",
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                                maxLines = 1, overflow = TextOverflow.Ellipsis)
                        }
                        Surface(
                            shape = RoundedCornerShape(999.dp),
                            color = tierColor(row.tier).copy(alpha = 0.14f),
                        ) {
                            Text(
                                row.tier.uppercase(),
                                color = tierColor(row.tier),
                                fontWeight = FontWeight.Bold,
                                fontSize = 10.sp,
                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp),
                            )
                        }
                        Spacer(Modifier.width(6.dp))
                        Text("${row.score}", fontWeight = FontWeight.Bold,
                            style = MaterialTheme.typography.labelMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant)
                        Icon(
                            Icons.AutoMirrored.Filled.ArrowForward,
                            contentDescription = null,
                            modifier = Modifier.size(16.dp),
                            tint = MaterialTheme.colorScheme.primary,
                        )
                    }
                }
            }
        }
    }
}

private data class NebRow(
    val rank: Int,
    val unitId: String,
    val unitTitle: String,
    val topicSlug: String,
    val title: String,
    val score: Int,
    val tier: String,
    val askingPattern: String,
)

/**
 * Compact NEB priority + answer-blueprint card shown above the existing
 * Details tab in the native unit → subject → chapter → topic → content flow.
 */
@Composable
fun NebClass11InlineCard(
    topic: NebClass11Topic,
    onOpenFullNeb: () -> Unit = {},
) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.35f)),
        shape = RoundedCornerShape(14.dp),
    ) {
        Column(Modifier.padding(12.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(Icons.Filled.AutoAwesome, contentDescription = null, tint = tierColor(topic.neb.priorityTier))
                Spacer(Modifier.width(8.dp))
                Text(
                    "NEB PRIORITY #${topic.neb.priorityRankInSubject} · ${topic.neb.priorityScore}/100 (${topic.neb.priorityTier.uppercase()})",
                    fontWeight = FontWeight.Bold,
                    color = tierColor(topic.neb.priorityTier),
                    style = MaterialTheme.typography.labelMedium,
                )
            }
            Spacer(Modifier.height(4.dp))
            Text("Asking: ${topic.neb.questionNumbers} · ${topic.neb.contentArea}",
                style = MaterialTheme.typography.labelSmall)
            val saq = topic.nebAnswerBlueprint.saq5Marks.take(3)
            if (saq.isNotEmpty()) {
                Spacer(Modifier.height(6.dp))
                Text("5-mark SAQ key points", fontWeight = FontWeight.SemiBold,
                    style = MaterialTheme.typography.labelSmall, color = TierGreen)
                NebNumberedList(saq)
            }
            TextButton(onClick = onOpenFullNeb, modifier = Modifier.padding(top = 2.dp)) {
                Text("Open full NEB study sheet →", style = MaterialTheme.typography.labelSmall)
            }
        }
    }
}

/** `/topics/class-11/{subject}/{unit}/{topicSlug}` — canonical NEB note content. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun NebClass11TopicContentScreen(
    subject: String,
    unitId: String,
    topicSlug: String,
    onBack: () -> Unit = {},
    onOpenTopic: (subject: String, unitId: String, topicSlug: String) -> Unit = { _, _, _ -> },
    context: Context = LocalContext.current,
) {
    var retryTick by remember { mutableStateOf(0) }
    var topicResult by remember(context, subject, unitId, topicSlug) {
        mutableStateOf<NebTopicLoadResult?>(
            nebClass11Topic(context, subject, unitId, topicSlug)?.let { NebTopicLoadResult.Loaded(it) },
        )
    }
    var index by remember(context) { mutableStateOf(loadNebClass11Index(context)) }
    LaunchedEffect(context, subject, unitId, topicSlug, retryTick) {
        if (index.subjects.isEmpty()) {
            val loadedIdx = loadNebClass11IndexSwr(context) { updated -> index = updated }
            if (loadedIdx.subjects.isNotEmpty()) index = loadedIdx
        }
        topicResult = loadNebClass11TopicRemote(context, subject, unitId, topicSlug)
    }
    val topic = (topicResult as? NebTopicLoadResult.Loaded)?.topic
    val (previous, next) = remember(index, subject, unitId, topicSlug) {
        index.nebPriorityNeighbors(subject, unitId, topicSlug)
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Column {
                        Text(topic?.topicTitle ?: "NEB Topic", fontWeight = FontWeight.Bold, maxLines = 1, overflow = TextOverflow.Ellipsis)
                        Text("${topic?.unitTitle.orEmpty()} · ${subject.replaceFirstChar { it.uppercase() }}",
                            style = MaterialTheme.typography.labelSmall,
                            maxLines = 1, overflow = TextOverflow.Ellipsis)
                    }
                },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back")
                    }
                },
            )
        },
    ) { padding ->
        if (topic == null) {
            Column(
                modifier = Modifier.fillMaxSize().padding(padding).padding(24.dp),
                verticalArrangement = Arrangement.Center,
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                when (val r = topicResult) {
                    is NebTopicLoadResult.OfflineUncached -> {
                        Text("Chapter not available offline", fontWeight = FontWeight.Bold)
                        Spacer(Modifier.height(8.dp))
                        Text(
                            "\"${r.title}\" isn't saved on this device yet. Connect to the internet once to open it — after that, it stays available offline.",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                        Spacer(Modifier.height(12.dp))
                        androidx.compose.material3.Button(onClick = { retryTick += 1 }) { Text("Retry") }
                    }
                    is NebTopicLoadResult.Missing -> {
                        Text("This NEB topic could not be loaded right now.")
                        Spacer(Modifier.height(12.dp))
                        androidx.compose.material3.Button(onClick = { retryTick += 1 }) { Text("Retry") }
                    }
                    else -> androidx.compose.material3.CircularProgressIndicator()
                }
            }
            return@Scaffold
        }
        val bp = topic.nebAnswerBlueprint
        LazyColumn(
            modifier = Modifier.fillMaxSize().padding(padding),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            item {
                Card(
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.35f)),
                    shape = RoundedCornerShape(16.dp),
                ) {
                    Column(Modifier.padding(14.dp)) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(Icons.Filled.AutoAwesome, contentDescription = null, tint = tierColor(topic.neb.priorityTier))
                            Spacer(Modifier.width(8.dp))
                            Text("NEB PRIORITY #${topic.neb.priorityRankInSubject} · ${topic.neb.priorityScore}/100 (${topic.neb.priorityTier.uppercase()})",
                                fontWeight = FontWeight.Bold, color = tierColor(topic.neb.priorityTier))
                        }
                        Spacer(Modifier.height(6.dp))
                        Text("${topic.neb.contentArea} · ${topic.neb.contentAreaMarks} marks · ${topic.neb.unitHours ?: "—"} unit hrs")
                        Text("Asking: ${topic.neb.questionNumbers}", style = MaterialTheme.typography.bodySmall)
                        Text(topic.neb.cognitiveLevels, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        Text(topic.neb.markingRemarks, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        Text(bp.timeBudget, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
            }
            item {
                Card(shape = RoundedCornerShape(14.dp)) {
                    Column(Modifier.padding(14.dp)) {
                        NebSectionTitle("NEB Answer Blueprint — 1 mark per element")
                        Text("5-mark SAQ", fontWeight = FontWeight.SemiBold, color = TierGreen)
                        NebNumberedList(bp.saq5Marks.ifEmpty { listOf(topic.nebStudyPrompt.saq) })
                        Spacer(Modifier.height(6.dp))
                        Text("8-mark LAQ", fontWeight = FontWeight.SemiBold, color = TierAmber)
                        NebNumberedList(bp.laq8Marks.ifEmpty { listOf(topic.nebStudyPrompt.laq) })
                        if (bp.mcqCheck.question.isNotBlank()) {
                            Spacer(Modifier.height(6.dp))
                            Text("1-mark MCQ check", fontWeight = FontWeight.SemiBold)
                            MathText(text = bp.mcqCheck.question)
                            bp.mcqCheck.options.forEachIndexed { i, opt ->
                                Text("${('A' + i)}. $opt", style = MaterialTheme.typography.bodySmall)
                            }
                            if (bp.mcqCheck.answer.isNotBlank()) {
                                Text("Answer: ${bp.mcqCheck.answer}", fontWeight = FontWeight.Bold, color = TierGreen)
                            }
                        }
                    }
                }
            }
            item {
                Card(shape = RoundedCornerShape(14.dp)) {
                    Column(Modifier.padding(14.dp)) {
                        NebSectionTitle("Concept Notes")
                        topic.summary.forEach { NebBulletList(listOf(it)) }
                        topic.notes.forEach { note ->
                            MathText(text = note, style = MaterialTheme.typography.bodyMedium)
                            Spacer(Modifier.height(6.dp))
                        }
                        if (topic.specificConditions.isNotEmpty()) {
                            NebSectionTitle("Conditions & specific cases")
                            NebBulletList(topic.specificConditions)
                        }
                    }
                }
            }
            topic.highDefinition?.let { hd ->
                item {
                    Card(shape = RoundedCornerShape(14.dp)) {
                        Column(Modifier.padding(14.dp)) {
                            NebSectionTitle("High-definition concept & context")
                            MathText(text = hd.context, style = MaterialTheme.typography.bodySmall)
                            Spacer(Modifier.height(6.dp))
                            Text("Core concept", fontWeight = FontWeight.SemiBold)
                            MathText(text = hd.coreConcept, style = MaterialTheme.typography.bodySmall)
                            if (hd.conceptualExplanation.isNotEmpty()) {
                                NebSectionTitle("Conceptual explanation chain")
                                NebNumberedList(hd.conceptualExplanation.map { "${it.stage}: ${it.content}" })
                            }
                        }
                    }
                }
            }
            topic.tables.forEach { table ->
                item {
                    Card(shape = RoundedCornerShape(14.dp)) {
                        Column(Modifier.padding(14.dp)) {
                            NebSectionTitle(table.title)
                            val colCount = table.headers.size.coerceAtLeast(1)
                            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                table.headers.forEach { h ->
                                    Text(h, fontWeight = FontWeight.SemiBold,
                                        style = MaterialTheme.typography.labelSmall,
                                        modifier = Modifier.weight(1f))
                                }
                            }
                            table.rows.forEach { row ->
                                Spacer(Modifier.height(4.dp))
                                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                    row.take(colCount).forEach { cell ->
                                        MathText(
                                            text = cell,
                                            style = MaterialTheme.typography.labelSmall,
                                            modifier = Modifier.weight(1f),
                                        )
                                    }
                                }
                            }
                        }
                    }
                }
            }
            if (topic.graphs.isNotEmpty() || topic.hdDiagrams.isNotEmpty()) {
                item {
                    Card(shape = RoundedCornerShape(14.dp)) {
                        Column(Modifier.padding(14.dp)) {
                            NebSectionTitle("Graphs & diagrams (schematic study aids)")
                            topic.graphs.forEach { g ->
                                Text("Graph: ${g.title}", fontWeight = FontWeight.SemiBold)
                                Text("${g.xAxis} (x) · ${g.yAxis} (y) · ${g.relation}",
                                    style = MaterialTheme.typography.labelSmall)
                                Text(g.shapeDescription, style = MaterialTheme.typography.labelSmall)
                                Spacer(Modifier.height(6.dp))
                            }
                            topic.hdDiagrams.forEach { d ->
                                Text("Diagram: ${d.title}", fontWeight = FontWeight.SemiBold)
                                Text(d.nodes.joinToString(" → "), style = MaterialTheme.typography.labelSmall)
                                Spacer(Modifier.height(6.dp))
                            }
                        }
                    }
                }
            }
            topic.mindmap?.let { mm ->
                if (mm.branches.isNotEmpty()) item {
                    Card(shape = RoundedCornerShape(14.dp)) {
                        Column(Modifier.padding(14.dp)) {
                            NebSectionTitle("Mindmap — ${mm.centralConcept}")
                            mm.branches.forEach { b ->
                                Text("• ${b.topic}", fontWeight = FontWeight.SemiBold,
                                    style = MaterialTheme.typography.bodySmall)
                                NebBulletList(b.details)
                            }
                        }
                    }
                }
            }
            item {
                Card(shape = RoundedCornerShape(14.dp)) {
                    Column(Modifier.padding(14.dp)) {
                        NebSectionTitle("Legend & Key Facts")
                        if (topic.legend.formulas.isNotEmpty()) {
                            Text("Formulas & relations", fontWeight = FontWeight.SemiBold)
                            NebBulletList(topic.legend.formulas.map { it.content })
                        }
                        if (topic.legend.definitions.isNotEmpty()) {
                            Text("Definitions", fontWeight = FontWeight.SemiBold)
                            NebBulletList(topic.legend.definitions.map { it.content })
                        }
                        if (topic.legend.keyFacts.isNotEmpty()) {
                            Text("Key facts", fontWeight = FontWeight.SemiBold)
                            NebBulletList(topic.legend.keyFacts.map { it.content })
                        }
                        topic.legend.confusions.forEach { c ->
                            Text("⚠ ${c.misconception}", fontWeight = FontWeight.SemiBold, color = Color(0xFFBE123C))
                            NebBulletList(listOf(c.clarification))
                        }
                    }
                }
            }
            if (topic.examShortcuts.isNotEmpty() || topic.timeSavers.isNotEmpty()) {
                item {
                    Card(shape = RoundedCornerShape(14.dp)) {
                        Column(Modifier.padding(14.dp)) {
                            NebSectionTitle("Exam Shortcuts & Time-Saving Notes")
                            if (topic.examShortcuts.isNotEmpty()) {
                                Text("Exam shortcuts", fontWeight = FontWeight.SemiBold)
                                NebBulletList(topic.examShortcuts)
                            }
                            if (topic.timeSavers.isNotEmpty()) {
                                Text("Rapid revision", fontWeight = FontWeight.SemiBold)
                                NebBulletList(topic.timeSavers)
                            }
                        }
                    }
                }
            }
            if (topic.pyqPractice.isNotEmpty()) {
                item {
                    Card(shape = RoundedCornerShape(14.dp)) {
                        Column(Modifier.padding(14.dp)) {
                            NebSectionTitle("PYQ-Style Practice with Answers")
                            topic.pyqPractice.forEach { p ->
                                if (p.type == "mcq") {
                                    MathText(text = p.question.orEmpty(), style = MaterialTheme.typography.bodySmall)
                                    p.options.forEachIndexed { i, opt ->
                                        Text("${('A' + i)}. $opt", style = MaterialTheme.typography.labelSmall)
                                    }
                                    if (!p.answer.isNullOrBlank()) {
                                        Text("Answer: ${p.answer}", style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold, color = TierGreen)
                                    }
                                } else {
                                    MathText(text = p.content.orEmpty(), style = MaterialTheme.typography.bodySmall)
                                }
                                Spacer(Modifier.height(8.dp))
                            }
                        }
                    }
                }
            }
            item {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                ) {
                    previous?.let { p ->
                        TextButton(onClick = { onOpenTopic(p.subject, p.unitId, p.topicSlug) }) {
                            Text("← #${p.rank} ${p.topicTitle.take(28)}", maxLines = 1)
                        }
                    } ?: Spacer(Modifier.width(1.dp))
                    next?.let { n ->
                        TextButton(onClick = { onOpenTopic(n.subject, n.unitId, n.topicSlug) }) {
                            Text("#${n.rank} ${n.topicTitle.take(28)} →", maxLines = 1)
                        }
                    }
                }
            }
        }
    }
}
