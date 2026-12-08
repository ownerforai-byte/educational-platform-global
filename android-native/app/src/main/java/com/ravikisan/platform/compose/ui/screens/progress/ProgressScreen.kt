package com.ravikisan.platform.compose.ui.screens.progress

import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowRight
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Schedule
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.core.logic.ProgressEntryLite
import com.ravikisan.platform.compose.core.logic.ProgressStatusLite
import com.ravikisan.platform.compose.core.logic.entryStatus
import com.ravikisan.platform.compose.data.repository.ProgressGroupLite
import com.ravikisan.platform.compose.data.repository.ProgressRepository
import com.ravikisan.platform.compose.data.repository.ProgressSummaryLite
import com.ravikisan.platform.compose.data.repository.groupProgress
import com.ravikisan.platform.compose.data.repository.summarizeProgress
import com.ravikisan.platform.compose.data.session.SessionStore
import com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel
import com.ravikisan.platform.compose.ui.screens.study.hasStudyLevel
import com.ravikisan.platform.compose.ui.screens.study.studyAccessLevelFor
import com.ravikisan.platform.compose.ui.theme.RnAccent
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

/**
 * /progress — "My Progress" panel, port of
 * `frontend/features/progress/components/progress-panel.tsx`: journey ring,
 * per-subject coverage cards, status + search filters, grouped topic rows
 * with the complete/incomplete toggle (POST …/journey), 30 rows per group.
 * Data: `ProgressRepository.loadProgress()` = journey rows merged into the
 * full catalogue, exactly the website `getProgress()`.
 */

data class ProgressUiState(
    val loading: Boolean = true,
    val fromCache: Boolean = false,
    val error: String? = null,
    val needsSignIn: Boolean = false,
    val access: StudyAccessLevel = StudyAccessLevel.GUEST,
    val entries: List<ProgressEntryLite> = emptyList(),
    val names: Map<String, Pair<String, String>> = emptyMap(),
    val summary: ProgressSummaryLite = ProgressSummaryLite(0, 0, 0, 0, 0),
    val statusFilter: String = "started",
    val subjectFilter: String = "all",
    val query: String = "",
    val catalogComplete: Boolean = true,
)

/** Website `matchesFilters` (status chip + subject key + free-text query). */
internal fun matchesProgressFilters(
    entry: ProgressEntryLite,
    statusFilter: String,
    subjectKey: String,
    query: String,
): Boolean {
    val status = entryStatus(entry)
    val byStatus = when (statusFilter) {
        "all" -> true
        "started" -> status != ProgressStatusLite.NOT_STARTED
        "completed" -> status == ProgressStatusLite.COMPLETED
        "not_started" -> status == ProgressStatusLite.NOT_STARTED
        else -> false
    }
    if (!byStatus) return false
    if (subjectKey != "all" && "${entry.classSlug ?: "syllabus"}/${entry.subjectSlug ?: "general"}" != subjectKey) return false
    val q = query.trim().lowercase()
    if (q.isEmpty()) return true
    val haystack = listOfNotNull(
        entry.topic?.title,
        entry.topicSlug,
        entry.topic?.chapterTitle,
        entry.subjectSlug,
        entry.unitSlug,
    ).joinToString(" ").lowercase()
    return haystack.contains(q)
}

private const val ROWS_PER_GROUP = 30

@HiltViewModel
class ProgressViewModel @Inject constructor(
    private val repository: ProgressRepository,
    private val session: SessionStore,
) : ViewModel() {

    internal var scope: CoroutineScope = viewModelScope

    /** JVM-test seam. */
    constructor(repository: ProgressRepository, session: SessionStore, scope: CoroutineScope) : this(repository, session) {
        this.scope = scope
    }

    private val _state = MutableStateFlow(ProgressUiState())
    val state: StateFlow<ProgressUiState> = _state.asStateFlow()

    init {
        _state.value = _state.value.copy(access = studyAccessLevelFor(session.getUser()))
        refresh()
    }

    fun refresh() {
        scope.launch {
            _state.value = _state.value.copy(loading = true, error = null, needsSignIn = false)
            when (val result = repository.loadProgress()) {
                is ProgressRepository.Result.Unavailable -> {
                    val signIn = result.message == ProgressRepository.SIGN_IN_JOURNEY
                    _state.value = _state.value.copy(
                        loading = false,
                        needsSignIn = signIn,
                        error = if (signIn) null else result.message,
                    )
                }
                is ProgressRepository.Result.Fresh -> apply(result.payload, fromCache = false)
                is ProgressRepository.Result.Cached -> apply(result.payload, fromCache = true)
            }
        }
    }

    private fun apply(payload: ProgressRepository.Payload, fromCache: Boolean) {
        val progress = payload as ProgressRepository.Payload.Progress
        _state.value = _state.value.copy(
            loading = false,
            fromCache = fromCache,
            entries = progress.entries,
            names = progress.names,
            catalogComplete = progress.catalogComplete,
            summary = summarizeProgress(progress.entries),
        )
    }

    fun setStatusFilter(value: String) {
        _state.value = _state.value.copy(statusFilter = value)
    }

    fun setSubjectFilter(value: String) {
        _state.value = _state.value.copy(subjectFilter = value)
    }

    fun setQuery(value: String) {
        _state.value = _state.value.copy(query = value)
    }

    fun clearFilters() {
        _state.value = _state.value.copy(statusFilter = "all", subjectFilter = "all", query = "")
    }

    /** Website `toggleProgress`: POST then optimistic row update. */
    fun toggle(entry: ProgressEntryLite, completed: Boolean) {
        val classSlug = entry.classSlug ?: return
        val subjectSlug = entry.subjectSlug ?: return
        val unitSlug = entry.unitSlug ?: return
        val topicSlug = entry.topicSlug ?: return
        scope.launch {
            when (repository.trackTopic(classSlug, subjectSlug, unitSlug, topicSlug, completed)) {
                is ProgressRepository.WriteResult.Failed ->
                    _state.value = _state.value.copy(error = "Failed to update progress")
                is ProgressRepository.WriteResult.Done -> {
                    val next = _state.value.entries.map { e ->
                        if (e.classSlug == classSlug && e.subjectSlug == subjectSlug && e.unitSlug == unitSlug && e.topicSlug == topicSlug) {
                            e.copy(
                                completed = completed,
                                status = if (completed) "completed" else "in_progress",
                                completedAt = if (completed) (e.completedAt ?: java.time.Instant.now().toString()) else null,
                            )
                        } else {
                            e
                        }
                    }
                    _state.value = _state.value.copy(entries = next, summary = summarizeProgress(next), error = null)
                }
            }
        }
    }

    /** Filtered groups with the website's 30-row bound per group. */
    fun visibleGroups(): List<Pair<ProgressGroupLite, Int>> {
        val s = _state.value
        val filtered = s.entries.filter { matchesProgressFilters(it, s.statusFilter, s.subjectFilter, s.query) }
        return groupProgress(filtered, s.names).map { group ->
            group.copy(entries = group.entries.take(ROWS_PER_GROUP)) to maxOf(0, group.total - ROWS_PER_GROUP)
        }
    }

    fun subjectGroups(): List<ProgressGroupLite> = groupProgress(_state.value.entries, _state.value.names)
}

@OptIn(androidx.compose.foundation.layout.ExperimentalLayoutApi::class)
@Composable
fun ProgressScreen(
    onNavigate: (String) -> Unit = {},
    onSignIn: () -> Unit = {},
    viewModel: ProgressViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsState()
    val minLevel = StudyAccessLevel.MEMBER

    LazyColumn(
        modifier = Modifier.fillMaxSize().padding(horizontal = 16.dp),
        contentPadding = PaddingValues(vertical = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            ProgressHeader("My Progress", "Track your learning journey across all subjects.")
        }
        if (state.fromCache) item { ProgressOfflineBanner() }

        if (!hasStudyLevel(state.access, minLevel)) {
            item {
                if (state.access == StudyAccessLevel.GUEST) {
                    ProgressSignInCard(
                        "Sign in to track your journey",
                        "Progress is stored per account — sign in and every topic you open from then on is recorded here automatically.",
                        onSignIn,
                    )
                } else {
                    ProgressLockedCard("My Progress", minLevel.label, "Track your learning journey across all subjects.", onGoHome = { onNavigate("/home") })
                }
            }
            return@LazyColumn
        }

        if (state.loading) {
            item { Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) { CircularProgressIndicator() } }
            return@LazyColumn
        }
        if (state.needsSignIn) {
            item {
                ProgressSignInCard(
                    "Sign in to track your journey",
                    "Progress is stored per account — sign in and every topic you open from then on is recorded here automatically.",
                    onSignIn,
                )
            }
            return@LazyColumn
        }
        state.error?.let { err -> item { ProgressErrorCard("Could not load progress", err) { viewModel.refresh() } } }

        // Journey summary ring
        item {
            Card(Modifier.fillMaxWidth()) {
                Row(Modifier.padding(20.dp), horizontalArrangement = Arrangement.spacedBy(20.dp), verticalAlignment = Alignment.CenterVertically) {
                    Box(contentAlignment = Alignment.Center) {
                        // Web journey ring: 3px stroke, muted track (muted-foreground/20).
                        CircularProgressIndicator(
                            progress = { state.summary.percent / 100f },
                            modifier = Modifier.size(72.dp),
                            trackColor = MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = 0.2f),
                            strokeCap = androidx.compose.ui.graphics.StrokeCap.Round,
                        )
                        Text("${state.summary.percent}%", style = MaterialTheme.typography.labelLarge, fontWeight = FontWeight.Bold)
                    }
                    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text("Syllabus journey", style = MaterialTheme.typography.bodySmall, fontWeight = FontWeight.Medium)
                        Text("${state.summary.completed} / ${state.summary.total} completed", style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold)
                        // Web status pills: completed primary/10 · in progress amber · not started muted.
                        // FlowRow: pills wrap as whole units on narrow screens — a plain Row
                        // squeezed them to letter-per-line vertical text (owner report 2026-12-08:
                        // "6 notes started" reading one letter at a time).
                        androidx.compose.foundation.layout.FlowRow(
                            horizontalArrangement = Arrangement.spacedBy(6.dp),
                            verticalArrangement = Arrangement.spacedBy(6.dp),
                        ) {
                            ProgressStatusPill(
                                "${state.summary.completed} completed",
                                MaterialTheme.colorScheme.primary.copy(alpha = 0.1f),
                                MaterialTheme.colorScheme.primary,
                            )
                            ProgressStatusPill(
                                "${state.summary.inProgress} in progress",
                                RnAccent.amber.copy(alpha = 0.15f),
                                RnAccent.amber,
                            )
                            ProgressStatusPill(
                                "${state.summary.notStarted} not started",
                                MaterialTheme.colorScheme.surfaceVariant,
                                MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                        }
                        if (!state.catalogComplete) {
                            Text("Catalogue offline — showing your tracked topics only.", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                    }
                }
            }
        }

        // Per-subject coverage cards
        val groups = viewModel.subjectGroups()
        if (groups.isNotEmpty()) {
            item {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    groups.chunked(2).forEach { pair ->
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            pair.forEach { group ->
                                val active = state.subjectFilter == group.key
                                val pct = if (group.total > 0) Math.round((group.completed.toDouble() / group.total) * 100).toInt() else 0
                                Card(
                                    onClick = { viewModel.setSubjectFilter(if (active) "all" else group.key) },
                                    modifier = Modifier.weight(1f),
                                    colors = CardDefaults.cardColors(
                                        containerColor = if (active) MaterialTheme.colorScheme.primaryContainer else MaterialTheme.colorScheme.surfaceVariant,
                                    ),
                                ) {
                                    Column(Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                            Text(group.subjectName, style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.SemiBold, maxLines = 1)
                                            Text("${group.completed}/${group.total}", style = MaterialTheme.typography.labelSmall)
                                        }
                                        Text(group.className, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                        ProgressMiniBar(pct, Modifier.fillMaxWidth())
                                    }
                                }
                            }
                            if (pair.size == 1) Box(Modifier.weight(1f))
                        }
                    }
                }
            }
        }

        // Status chips + search
        item {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    listOf("started" to "Started", "not_started" to "Not started", "completed" to "Completed", "all" to "All").forEach { (value, label) ->
                        ProgressChip(label, state.statusFilter == value) { viewModel.setStatusFilter(value) }
                    }
                }
                if (state.subjectFilter != "all") {
                    TextButton(onClick = { viewModel.setSubjectFilter("all") }) { Text("Clear subject ✕") }
                }
                OutlinedTextField(
                    value = state.query,
                    onValueChange = viewModel::setQuery,
                    placeholder = { Text("Search topics, subjects, chapters…") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth(),
                )
            }
        }

        val visible = viewModel.visibleGroups()
        val visibleCount = visible.sumOf { it.first.total }
        if (state.entries.isEmpty()) {
            item { EmptyCard("No progress yet", "Start learning to track your progress here.") }
        } else if (visibleCount == 0) {
            item {
                Card(Modifier.fillMaxWidth()) {
                    Column(Modifier.fillMaxWidth().padding(24.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text("Nothing here yet", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
                        Text("No topics match this filter.", style = MaterialTheme.typography.bodySmall)
                        TextButton(onClick = viewModel::clearFilters) { Text("Show all topics") }
                    }
                }
            }
        } else {
            visible.forEach { (group, hidden) ->
                item {
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text("${group.subjectName} · ${group.className}", style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.SemiBold)
                        Text(
                            "${group.completed} completed · ${group.inProgress} in progress · ${group.total} topics",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                }
                items(group.entries, key = { it.id }) { entry ->
                    val subjectName = state.names["${entry.classSlug}/${entry.subjectSlug}"]?.second
                        ?: entry.subjectSlug?.replace("-", " ")?.replaceFirstChar { it.uppercase() }
                    val subtitle = listOfNotNull(subjectName, entry.topic?.chapterTitle).joinToString(" · ").ifEmpty { "Syllabus topic" }
                    // Web unit route: /<class>/<subject>/chapters/<unit> resolves
                    // to the native study unit, so a row leads where the progress lives.
                    val unitLink = listOfNotNull(entry.classSlug, entry.subjectSlug, entry.unitSlug)
                        .takeIf { it.size == 3 }
                        ?.let { "/${it[0]}/${it[1]}/chapters/${it[2]}" }
                    ProgressTopicRow(
                        entry,
                        subtitle,
                        onToggle = { viewModel.toggle(entry, entryStatus(entry) != ProgressStatusLite.COMPLETED) },
                        onOpen = unitLink?.let { link -> { onNavigate(link) } },
                    )
                }
                if (hidden > 0) {
                    item {
                        Text(
                            "+$hidden more topics in ${group.subjectName} — pick the subject card above to see them all.",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun EmptyCard(title: String, body: String) {
    Card(Modifier.fillMaxWidth()) {
        Column(Modifier.fillMaxWidth().padding(32.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text(title, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
            Text(body, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
    }
}

/** Web STATUS_BADGE colors — completed primary/10, in progress amber, not started muted. */
@Composable
private fun statusBadgeColors(status: ProgressStatusLite): Triple<String, androidx.compose.ui.graphics.Color, androidx.compose.ui.graphics.Color> = when (status) {
    ProgressStatusLite.COMPLETED -> Triple("Completed", MaterialTheme.colorScheme.primary.copy(alpha = 0.1f), MaterialTheme.colorScheme.primary)
    ProgressStatusLite.IN_PROGRESS -> Triple("In progress", RnAccent.amber.copy(alpha = 0.15f), RnAccent.amber)
    ProgressStatusLite.NOT_STARTED -> Triple("Not started", MaterialTheme.colorScheme.surfaceVariant, MaterialTheme.colorScheme.onSurfaceVariant)
}

@Composable
private fun ProgressTopicRow(
    entry: ProgressEntryLite,
    subtitle: String,
    onToggle: () -> Unit,
    onOpen: (() -> Unit)? = null,
) {
    val status = entryStatus(entry)
    val (label, container, content) = statusBadgeColors(status)
    Card(onClick = onOpen ?: {}, enabled = onOpen != null, modifier = Modifier.fillMaxWidth()) {
        Row(Modifier.padding(12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            // Web toggle: bordered circle — primary when done, amber in progress, muted outline otherwise.
            IconButton(onClick = onToggle, modifier = Modifier.size(28.dp)) {
                Box(
                    Modifier
                        .size(24.dp)
                        .border(
                            2.dp,
                            when (status) {
                                ProgressStatusLite.COMPLETED -> MaterialTheme.colorScheme.primary
                                ProgressStatusLite.IN_PROGRESS -> RnAccent.amber
                                ProgressStatusLite.NOT_STARTED -> MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = 0.3f)
                            },
                            CircleShape,
                        ),
                    contentAlignment = Alignment.Center,
                ) {
                    when (status) {
                        ProgressStatusLite.COMPLETED -> Icon(Icons.Filled.CheckCircle, contentDescription = "Mark topic incomplete", tint = MaterialTheme.colorScheme.primary, modifier = Modifier.size(16.dp))
                        ProgressStatusLite.IN_PROGRESS -> Icon(Icons.Filled.Schedule, contentDescription = "Mark topic complete", tint = RnAccent.amber, modifier = Modifier.size(14.dp))
                        ProgressStatusLite.NOT_STARTED -> Unit
                    }
                }
            }
            Column(Modifier.weight(1f)) {
                Text(entry.topic?.title ?: entry.topicSlug ?: entry.id, style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.Medium, maxLines = 1)
                Text(subtitle, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant, maxLines = 1)
            }
            if (onOpen != null) {
                Icon(
                    Icons.AutoMirrored.Filled.KeyboardArrowRight,
                    contentDescription = "Open this topic",
                    tint = MaterialTheme.colorScheme.onSurfaceVariant,
                    modifier = Modifier.size(18.dp),
                )
            }
            Column(horizontalAlignment = Alignment.End, verticalArrangement = Arrangement.spacedBy(2.dp)) {
                ProgressStatusPill(label, container, content)
                // The lite journey model carries completedAt only; the website's
                // "Opened …" fallback needs lastViewedAt (not in the mobile DTO).
                val doneOn = progressShortDate(entry.completedAt)
                Text(
                    if (doneOn != null) "Done $doneOn" else "",
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }
    }
}