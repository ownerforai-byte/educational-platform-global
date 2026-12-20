package com.ravikisan.platform.compose.ui.screens.study

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.filled.MenuBook
import androidx.compose.material.icons.filled.CloudOff
import androidx.compose.material3.AssistChip
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ravikisan.platform.compose.core.contract.MobileClassDto
import com.ravikisan.platform.compose.core.contract.MobileSubjectDto
import com.ravikisan.platform.compose.core.contract.MobileUnitDto
import com.ravikisan.platform.compose.ui.components.common.RnListCardSkeleton

/**
 * Syllabus drill-down: class → subject → unit lists.
 *
 * REAL DATA (fake→real swap, study phase 1): the class/subject tree comes from
 * `GET /api/mobile/syllabus` and the units of a subject from
 * `GET /api/mobile/units?subject=<slug>`, both through [SyllabusViewModel] →
 * [com.ravikisan.platform.compose.data.repository.SyllabusRepository] with the
 * Room cache serving airplane mode (offline banner via [OfflineBanner]).
 * Tapping a unit fires [onOpenUnit] with `<subjectSlug>:<unitSlug>` — the
 * route string stays a single segment so navigation is untouched.
 *
 * Fakes (`local/FakeSyllabus`) are for unit tests only — never rendered here.
 */
@Composable
fun SyllabusScreen(
    onOpenUnit: (unitId: String) -> Unit = {},
    viewModel: SyllabusViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsStateWithLifecycle()

    // Drill-down state survives process death and bottom-bar tab switches.
    var selectedClassSlug by rememberSaveable { mutableStateOf<String?>(null) }
    var selectedSubjectSlug by rememberSaveable { mutableStateOf<String?>(null) }

    LaunchedEffect(Unit) { viewModel.loadTree() }

    // Classes 6–10 come from the bundled static syllabus (the DB tree only
    // carries 11–12); one unified row list keeps every grade reachable here.
    val lowerClass = LowerGradeSyllabus.classFor(selectedClassSlug)
    val lowerSubject = LowerGradeSyllabus.subjectFor(selectedClassSlug, selectedSubjectSlug)
    val selectedClass = state.tree.firstOrNull { it.slug == selectedClassSlug }
    val selectedSubject = selectedClass?.subjects?.firstOrNull { it.slug == selectedSubjectSlug }

    // Load class-scoped units when entering level 3; clear them on the way back.
    val pendingSubjectSlug = selectedSubjectSlug
    val pendingClassSlug = selectedClassSlug
    LaunchedEffect(pendingSubjectSlug, pendingClassSlug) {
        if (pendingSubjectSlug != null && pendingClassSlug != null && lowerSubject == null) {
            viewModel.loadUnits(pendingSubjectSlug, pendingClassSlug)
        }
    }

    BackHandler(enabled = selectedClassSlug != null) {
        if (selectedSubjectSlug != null) {
            selectedSubjectSlug = null
            viewModel.closeUnits()
        } else {
            selectedClassSlug = null
        }
    }

    when {
        lowerClass != null && lowerSubject == null -> LowerSubjectList(
            klass = lowerClass,
            onBack = {
                selectedSubjectSlug = null
                selectedClassSlug = null
            },
            onPickSubject = { selectedSubjectSlug = it },
        )
        lowerClass != null && lowerSubject != null -> LowerUnitList(
            klass = lowerClass,
            subject = lowerSubject,
            onBack = { selectedSubjectSlug = null },
            onOpenUnit = onOpenUnit,
        )
        selectedClass == null -> ClassList(
            state = state,
            onPickClass = {
                selectedSubjectSlug = null
                selectedClassSlug = it
            },
            onRetry = viewModel::loadTree,
        )
        selectedSubject == null -> SubjectList(
            klass = selectedClass,
            onBack = {
                selectedSubjectSlug = null
                selectedClassSlug = null
            },
            onPickSubject = { selectedSubjectSlug = it },
        )
        else -> UnitList(
            state = state,
            klass = selectedClass,
            subject = selectedSubject,
            onBack = {
                selectedSubjectSlug = null
                viewModel.closeUnits()
            },
            onOpenUnit = onOpenUnit,
            onRetry = { viewModel.loadUnits(selectedSubject.slug, selectedClass.slug) },
        )
    }
}

/** Lower-grade subject list (classes 6–10, bundled syllabus). */
@Composable
private fun LowerSubjectList(
    klass: LowerGradeClass,
    onBack: () -> Unit,
    onPickSubject: (String) -> Unit,
) {
    ScreenScaffold(title = klass.name, subtitle = "Choose a subject", onBack = onBack) {
        items(klass.subjects.chunked(2), key = { pair -> pair.joinToString("|") { it.slug } }) { pair ->
            SubjectCardRow(pair) { subject ->
                SubjectCard(
                    title = "${CurriculumSurfaceMeta.subjectGlyph(subject.slug)} ${subject.name}",
                    subtitle = CurriculumSurfaceMeta.subjectTagline(subject.name) ?: "${subject.units.size} units",
                    onClick = { onPickSubject(subject.slug) },
                )
            }
        }
    }
}

/** Lower-grade unit list (classes 6–10, bundled syllabus). */
@Composable
private fun LowerUnitList(
    klass: LowerGradeClass,
    subject: LowerGradeSubject,
    onBack: () -> Unit,
    onOpenUnit: (String) -> Unit,
) {
    ScreenScaffold(
        title = subject.name,
        subtitle = "${klass.name} · official NEB curriculum order",
        onBack = onBack,
    ) {
        itemsIndexed(subject.units, key = { _, unit -> unit.id }) { index, unit ->
            ListCard(
                title = "Unit ${index + 1} · ${unit.title}",
                subtitle = "${unit.topics.size} Topic${if (unit.topics.size == 1) "" else "s"}" +
                    (unit.hours?.let { " · $it teaching hours" } ?: ""),
                action = "Open Unit Topics",
                onClick = { onOpenUnit(unitRouteId(klass.slug, subject.slug, unit.id)) },
            )
        }
    }
}

@Composable
private fun ClassList(
    state: SyllabusUiState,
    onPickClass: (String) -> Unit,
    onRetry: () -> Unit,
) {
    ScreenScaffold(title = "Syllabus", subtitle = "Choose a class") {
        if (state.loading) item { LoadingRow() }
        if (state.error != null) item {
            ErrorCard(message = state.error.orEmpty(), onRetry = onRetry)
        }
        if (state.fromCache) item { OfflineBanner() }

        // Keep the full website syllabus browsable when the live 11–12 feed is
        // unavailable, and present grades in canonical 6 → 12 order.
        val bundledClasses = LowerGradeSyllabus.file.classes
        val bundledSlugs = bundledClasses.mapTo(mutableSetOf()) { it.slug }
        items(bundledClasses, key = { it.slug }) { klass ->
            ListCard(
                title = klass.name,
                subtitle = "${klass.subjects.size} subjects",
                onClick = { onPickClass(klass.slug) },
            )
        }
        items(state.tree.filterNot { it.slug in bundledSlugs }, key = { it.slug }) { klass ->
            ListCard(
                title = klass.name,
                subtitle = "${klass.subjects.size} subjects",
                onClick = { onPickClass(klass.slug) },
            )
        }
        if (!state.loading && state.error == null && bundledClasses.isEmpty() && state.tree.isEmpty()) {
            item { EmptyMessage("Syllabus unavailable", "No classes are available right now. Check your connection and retry.") }
        }
    }
}

@Composable
private fun SubjectList(
    klass: MobileClassDto,
    onBack: () -> Unit,
    onPickSubject: (String) -> Unit,
) {
    ScreenScaffold(
        title = klass.name,
        subtitle = "Choose a subject",
        onBack = onBack,
    ) {
        // Two cards per row, like the web Learn grid.
        if (klass.subjects.isEmpty()) item {
            EmptyMessage("No subjects published", "No subjects are available for this class in the current syllabus feed.")
        }
        items(klass.subjects.chunked(2), key = { pair -> pair.joinToString("|") { it.slug } }) { pair ->
            SubjectCardRow(pair) { subject ->
                // Web class-hub subject cards carry the glyph + tagline identity.
                SubjectCard(
                    title = "${CurriculumSurfaceMeta.subjectGlyph(subject.slug)} ${subject.name}",
                    subtitle = CurriculumSurfaceMeta.subjectTagline(subject.name) ?: "Open units",
                    onClick = { onPickSubject(subject.slug) },
                )
            }
        }
    }
}

@Composable
private fun UnitList(
    state: SyllabusUiState,
    klass: MobileClassDto,
    subject: MobileSubjectDto,
    onBack: () -> Unit,
    onOpenUnit: (String) -> Unit,
    onRetry: () -> Unit,
) {
    ScreenScaffold(
        title = subject.name,
        subtitle = "${klass.name} · official NEB curriculum order",
        onBack = onBack,
    ) {
        when {
            state.unitsLoading -> item { LoadingRow() }
            state.error != null -> item { ErrorCard(message = state.error.orEmpty(), onRetry = onRetry) }
            state.units.isEmpty() -> item {
                EmptyMessage("No units published", "No units are available for this subject in the current syllabus feed.")
            }
            else -> {
                if (state.unitsFromCache) item { OfflineBanner() }
                val groups = SyllabusBookClassification.groupUnits(klass.slug, subject.slug, state.units)
                groups.forEach { group ->
                    item(key = "section-${group.code}-${group.title}") {
                        ClassificationSectionBanner(group)
                    }
                    items(group.units, key = { it.unit.id }) { ordered ->
                        val unit = ordered.unit
                        // Web unit cards: "Unit N" eyebrow, topic count, footer action.
                        ListCard(
                            title = "Unit ${ordered.bookOrder} · ${unit.title}",
                            subtitle = "${unit.topicCount} Topic${if (unit.topicCount == 1) "" else "s"}",
                            action = "Open Unit Chapters & Topics",
                            onClick = { onOpenUnit(unitRouteId(klass.slug, subject.slug, unit.slug)) },
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun EmptyMessage(title: String, message: String) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant),
    ) {
        Column(Modifier.padding(16.dp)) {
            Text(title, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold)
            Spacer(Modifier.height(4.dp))
            Text(message, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
    }
}

@Composable
private fun LoadingRow() {
    RnListCardSkeleton(
        count = 5,
        modifier = Modifier.padding(vertical = 8.dp),
    )
}

/** Honest offline marker: the list came from the Room cache, not the network. */
@Composable
private fun OfflineBanner() {
    Row(
        modifier = Modifier.fillMaxWidth().padding(bottom = 4.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Icon(
            Icons.Filled.CloudOff,
            contentDescription = null,
            tint = MaterialTheme.colorScheme.onSurfaceVariant,
            modifier = Modifier.height(16.dp),
        )
        Spacer(Modifier.width(6.dp))
        Text(
            "Offline — showing saved copy",
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
    }
}

@Composable
private fun ErrorCard(message: String, onRetry: (() -> Unit)?) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        colors = CardDefaults.cardColors(
            containerColor = MaterialTheme.colorScheme.errorContainer,
        ),
    ) {
        Column(Modifier.padding(16.dp)) {
            Text(message, color = MaterialTheme.colorScheme.onErrorContainer)
            if (onRetry != null) {
                Spacer(Modifier.height(8.dp))
                Text(
                    "Tap to retry",
                    style = MaterialTheme.typography.labelMedium,
                    color = MaterialTheme.colorScheme.onErrorContainer,
                    modifier = Modifier.clickable(onClick = onRetry),
                )
            }
        }
    }
}

/** Shared list scaffold for all three drill-down levels. */
@Composable
private fun ScreenScaffold(
    title: String,
    subtitle: String,
    onBack: (() -> Unit)? = null,
    content: androidx.compose.foundation.lazy.LazyListScope.() -> Unit,
) {
    Column(Modifier.fillMaxSize()) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 8.dp, vertical = 8.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            if (onBack != null) {
                IconButton(onClick = onBack) {
                    Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back")
                }
                Spacer(Modifier.width(4.dp))
            }
            Column {
                Text(title, style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                Text(
                    subtitle,
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }
        LazyColumn(
            modifier = Modifier.fillMaxSize(),
            contentPadding = androidx.compose.foundation.layout.PaddingValues(horizontal = 16.dp, vertical = 8.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
            content = content,
        )
    }
}

@Composable
private fun ListCard(
    title: String,
    subtitle: String,
    action: String? = null,
    onClick: () -> Unit,
) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp),
    ) {
        Row(
            modifier = Modifier.padding(16.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Column(Modifier.weight(1f)) {
                Text(title, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
                Spacer(Modifier.height(2.dp))
                Text(
                    subtitle,
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
                if (action != null) {
                    Spacer(Modifier.height(3.dp))
                    Text(
                        action,
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.SemiBold,
                        color = MaterialTheme.colorScheme.primary,
                    )
                }
            }
            Icon(
                Icons.AutoMirrored.Filled.ArrowForward,
                contentDescription = null,
                tint = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
    }
}

/** Two cards side by side; an odd last card keeps half the row. */
@Composable
private fun <T> SubjectCardRow(
    pair: List<T>,
    card: @Composable (T) -> Unit,
) {
    Row(
        modifier = Modifier.fillMaxWidth().height(IntrinsicSize.Min),
        horizontalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        pair.forEach { item ->
            Column(Modifier.weight(1f).fillMaxHeight()) { card(item) }
        }
        if (pair.size == 1) Spacer(Modifier.weight(1f))
    }
}

/**
 * Compact subject card for the two-column Learn grid. The old full-width
 * ListCard stayed readable side by side; this keeps it short (title, tagline,
 * arrow) so long NEB subject names still wrap cleanly in half width.
 */
@Composable
private fun SubjectCard(
    title: String,
    subtitle: String,
    onClick: () -> Unit,
) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .fillMaxHeight()
            .clickable(onClick = onClick),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp),
    ) {
        Column(Modifier.padding(12.dp)) {
            Text(
                title,
                style = MaterialTheme.typography.titleSmall,
                fontWeight = FontWeight.SemiBold,
                maxLines = 2,
            )
            Spacer(Modifier.height(2.dp))
            Text(
                subtitle,
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                maxLines = 1,
            )
            Spacer(Modifier.height(6.dp))
            Icon(
                Icons.AutoMirrored.Filled.ArrowForward,
                contentDescription = null,
                tint = MaterialTheme.colorScheme.primary,
                modifier = Modifier.height(16.dp),
            )
        }
    }
}

/** Hours chip — the web shows it only when the unit carries teaching hours. */
@Composable
fun UnitHoursChip(hours: Int?) {
    if (hours == null) return // web never renders an "hours n/a" chip
    AssistChip(
        onClick = {},
        label = { Text(hours?.let { "$it hours" } ?: "hours n/a") },
        leadingIcon = { Icon(Icons.Filled.MenuBook, contentDescription = null, Modifier.height(18.dp)) },
    )
}
