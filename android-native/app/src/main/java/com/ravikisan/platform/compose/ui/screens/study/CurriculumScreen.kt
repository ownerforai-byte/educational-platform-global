package com.ravikisan.platform.compose.ui.screens.study

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.filled.CloudOff
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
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

/** One configuration for the 28 web curriculum routes; the navigation owner maps paths to this value. */
data class CurriculumEntry(
    val surface: CurriculumSurface,
    val classSlug: String? = null,
    val subjectSlug: String? = null,
)

enum class CurriculumSurface { SYLLABUS, SUBJECTS, CLASS_HUB, SUBJECT_HUB, THEORY }

/**
 * Canonical path map + the single-segment slug encoding the parent-owned pattern
 * routes (`class-hub/{slug}`, `class-hub/{slug}/theory`) carry.
 *
 * SLUG ENCODING: one nav segment encodes class + subject as
 *   `<trackSlug>`                 → the class hub (e.g. `class-11-notes`)
 *   `<trackSlug>.<subjectSlug>`   → a subject hub / theory (e.g. `class-11-notes.physics`)
 * The dot keeps the whole coordinate inside one `{slug}` argument (a slash would
 * break the pattern). [slugFor] builds it, [entryForSlug] parses it.
 *
 * DEEP LINKS: the web paths carry the class as a literal segment and the subject
 * as the next segment, so a URI deep link fills `{slug}` with the BARE subject
 * (or nothing for a hub). [resolveDestination] therefore prefers a fully-encoded
 * slug (in-app navigation) and otherwise resolves the deep-link web path.
 */
object CurriculumRouteMap {
    private val subjectSlugs = listOf("physics", "chemistry", "biology", "mathematics", "english", "nepali")
    private val classes = listOf("class-11-notes", "class-12-notes")

    val paths: Set<String> = buildSet {
        add("/syllabus")
        add("/subjects")
        classes.forEach { classSlug ->
            add("/$classSlug")
            subjectSlugs.forEach { subjectSlug ->
                add("/$classSlug/$subjectSlug")
                add("/$classSlug/$subjectSlug/theory")
            }
        }
    }

    fun resolve(path: String): CurriculumEntry? {
        val normalized = path.trim().trimEnd('/').ifEmpty { "/" }
        if (normalized == "/syllabus") return CurriculumEntry(CurriculumSurface.SYLLABUS)
        if (normalized == "/subjects") return CurriculumEntry(CurriculumSurface.SUBJECTS)
        val segments = normalized.removePrefix("/").split('/')
        val classSlug = segments.getOrNull(0)?.takeIf { it in classes } ?: return null
        return when (segments.size) {
            1 -> CurriculumEntry(CurriculumSurface.CLASS_HUB, classSlug)
            2 -> segments[1].takeIf { it in subjectSlugs }?.let {
                CurriculumEntry(CurriculumSurface.SUBJECT_HUB, classSlug, it)
            }
            3 -> if (segments[1] in subjectSlugs && segments[2] == "theory") {
                CurriculumEntry(CurriculumSurface.THEORY, classSlug, segments[1])
            } else null
            else -> null
        }
    }

    /** Build the single-segment slug for a class hub or subject coordinate. */
    fun slugFor(classSlug: String, subjectSlug: String? = null): String =
        if (subjectSlug.isNullOrBlank()) classSlug else "$classSlug.$subjectSlug"

    /** Parse a fully-encoded slug back into its entry (null when not encoded). */
    fun entryForSlug(slug: String): CurriculumEntry? {
        val trimmed = slug.trim()
        if (trimmed.isEmpty()) return null
        val dot = trimmed.indexOf('.')
        return if (dot < 0) {
            trimmed.takeIf { it in classes }?.let { CurriculumEntry(CurriculumSurface.CLASS_HUB, it) }
        } else {
            val classSlug = trimmed.substring(0, dot)
            val subjectSlug = trimmed.substring(dot + 1)
            if (classSlug in classes && subjectSlug in subjectSlugs) {
                CurriculumEntry(CurriculumSurface.SUBJECT_HUB, classSlug, subjectSlug)
            } else null
        }
    }

    /**
     * Resolve a destination from the route's `{slug}` argument plus the optional
     * deep-link web path. In-app navigation passes a fully-encoded slug; a URI
     * deep link passes a bare subject (or empty) slug, so the web path decides.
     * [theory] selects the THEORY surface for an encoded subject slug.
     */
    fun resolveDestination(slugArg: String?, deepLinkPath: String?, theory: Boolean = false): CurriculumEntry? {
        val encoded = slugArg?.let { entryForSlug(it) }
        if (encoded != null) {
            return if (theory && encoded.surface == CurriculumSurface.SUBJECT_HUB) {
                encoded.copy(surface = CurriculumSurface.THEORY)
            } else encoded
        }
        val fromPath = deepLinkPath?.let { resolve(it) } ?: return null
        return if (theory && fromPath.surface == CurriculumSurface.SUBJECT_HUB) {
            fromPath.copy(surface = CurriculumSurface.THEORY)
        } else fromPath
    }

    /**
     * The native route string for a web path (parent wiring helper). Mirrors the
     * `Routes` constants: `class-hub/{slug}`, `class-hub/{slug}/theory`,
     * `syllabus`, `subjects`. Null for paths outside this family.
     */
    fun nativeRouteForPath(path: String): String? {
        val entry = resolve(path) ?: return null
        return when (entry.surface) {
            CurriculumSurface.SYLLABUS -> "syllabus"
            CurriculumSurface.SUBJECTS -> "subjects"
            CurriculumSurface.CLASS_HUB -> "class-hub/${slugFor(entry.classSlug!!)}"
            CurriculumSurface.SUBJECT_HUB -> "class-hub/${slugFor(entry.classSlug!!, entry.subjectSlug)}"
            CurriculumSurface.THEORY -> "class-hub/${slugFor(entry.classSlug!!, entry.subjectSlug)}/theory"
        }
    }
}

/**
 * Shared native surface for the class hubs, subject hubs, theory variants,
 * /subjects and /syllabus. Data always comes from SyllabusViewModel →
 * SyllabusRepository → RnApi/Room; this composable never substitutes fixtures.
 *
 * Navigation mirrors the website's multi-route structure through [onNavigatePath]
 * (web href → the parent resolves it to a native route). [onOpenUnit] opens the
 * unit reader with the class-scoped `<classSlug>:<subjectSlug>:<unitSlug>` id.
 * [onOpenAuth] / [onGoHome] drive the sign-in wall and the locked-section card.
 */
@Composable
fun CurriculumScreen(
    entry: CurriculumEntry,
    onOpenUnit: (unitId: String) -> Unit = {},
    onNavigatePath: (path: String) -> Unit = {},
    onOpenAuth: () -> Unit = {},
    onGoHome: () -> Unit = {},
    viewModel: SyllabusViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsStateWithLifecycle()

    LaunchedEffect(Unit) { viewModel.loadTree() }
    LaunchedEffect(entry) {
        when (entry.surface) {
            CurriculumSurface.SUBJECT_HUB -> {
                viewModel.loadUnits(entry.subjectSlug!!, entry.classSlug)
            }
            CurriculumSurface.THEORY -> {
                viewModel.loadUnits(entry.subjectSlug!!, entry.classSlug)
                viewModel.loadTheory(entry.classSlug!!, entry.subjectSlug)
            }
            else -> {}
        }
    }

    val access = state.access
    val section = CurriculumSections.forTrack(entry.classSlug)
    val needsSignIn = access == StudyAccessLevel.GUEST
    val locked = section != null && !hasStudyLevel(access, section.minTier)

    Column(Modifier.fillMaxSize()) {
        when {
            needsSignIn -> SignInCard(onOpenAuth)
            locked -> LockedSectionCard(section!!, onGoHome)
            else -> SurfaceContent(entry, state, viewModel, onOpenUnit, onNavigatePath)
        }
    }
}

@Composable
private fun SurfaceContent(
    entry: CurriculumEntry,
    state: SyllabusUiState,
    viewModel: SyllabusViewModel,
    onOpenUnit: (String) -> Unit,
    onNavigatePath: (String) -> Unit,
) {
    val klass = state.tree.firstOrNull { it.slug == entry.classSlug }
    val subject = klass?.subjects?.firstOrNull { it.slug == entry.subjectSlug }
    when (entry.surface) {
        CurriculumSurface.SYLLABUS -> SyllabusSurface(state, viewModel, onNavigatePath)
        CurriculumSurface.SUBJECTS -> SubjectsSurface(state, viewModel, onNavigatePath)
        CurriculumSurface.CLASS_HUB -> ClassHubSurface(entry, state, klass, viewModel, onNavigatePath)
        CurriculumSurface.SUBJECT_HUB -> SubjectHubSurface(entry, state, klass, subject, viewModel, onOpenUnit, onNavigatePath)
        CurriculumSurface.THEORY -> TheorySurface(entry, state, subject, viewModel, onNavigatePath)
    }
}

// ── Class hub (/class-11-notes, /class-12-notes) ──────────────────────────────

@Composable
private fun ClassHubSurface(
    entry: CurriculumEntry,
    state: SyllabusUiState,
    klass: com.ravikisan.platform.compose.core.contract.MobileClassDto?,
    viewModel: SyllabusViewModel,
    onNavigatePath: (String) -> Unit,
) {
    SurfaceScaffold(
        title = klass?.name ?: "Class Hub",
        eyebrow = "Official NEB 2076 / 2078 Curriculum Order",
        subtitle = "Every subject structured in official board syllabus sequence. Access deep chapter notes, verified step-by-step derivations, rigorous mathematical proofs, and 3D virtual videos.",
    ) {
        when {
            state.loading -> item { LoadingMessage() }
            state.error != null -> item { ErrorMessage(state.error!!, viewModel::loadTree) }
            klass == null -> item {
                if (state.tree.isEmpty()) LoadingMessage()
                else ErrorMessage("This class is not in the published syllabus.", viewModel::loadTree)
            }
            else -> {
                if (state.fromCache) item { OfflineMessage() }
                item { StatRow("${klass.subjects.size} subjects") }
                items(klass.subjects, key = { it.slug }) { row ->
                    val tagline = CurriculumSurfaceMeta.subjectTagline(row.name)
                    CurriculumCard(
                        title = "${CurriculumSurfaceMeta.subjectGlyph(row.slug)} ${row.name}",
                        subtitle = tagline ?: "Official NEB subject",
                        action = "Open Complete Subject Hub",
                    ) { onNavigatePath("/${entry.classSlug}/${row.slug}") }
                }
            }
        }
    }
}

// ── Subject hub (/class-{11,12}-notes/{subject}) ──────────────────────────────

@Composable
private fun SubjectHubSurface(
    entry: CurriculumEntry,
    state: SyllabusUiState,
    klass: com.ravikisan.platform.compose.core.contract.MobileClassDto?,
    subject: com.ravikisan.platform.compose.core.contract.MobileSubjectDto?,
    viewModel: SyllabusViewModel,
    onOpenUnit: (String) -> Unit,
    onNavigatePath: (String) -> Unit,
) {
    val basePath = "/${entry.classSlug}/${entry.subjectSlug}"
    SurfaceScaffold(
        title = subject?.let { "${CurriculumSurfaceMeta.subjectGlyph(it.slug)} ${it.name}" } ?: "Subject",
        eyebrow = "NEB Curriculum Subject Hub",
        subtitle = CurriculumSurfaceMeta.subjectTagline(subject?.name ?: "") ?: "${klass?.name.orEmpty()} · official curriculum order",
    ) {
        item {
            SectionNav(
                basePath = basePath,
                active = "hub",
                onNavigatePath = onNavigatePath,
            )
        }
        when {
            subject == null -> item { ErrorMessage("This subject is not in the official syllabus for this class track.", null) }
            state.unitsLoading -> item { LoadingMessage("Loading syllabus units…") }
            state.error != null -> item { ErrorMessage(state.error!!, { viewModel.loadUnits(entry.subjectSlug!!, entry.classSlug) }) }
            else -> {
                if (state.unitsFromCache) item { OfflineMessage() }
                item { SectionHeading("Syllabus Units (${state.units.size})") }
                if (state.units.isEmpty()) item {
                    EmptyMessage("No units published", "No units are available for this subject in the current syllabus feed.")
                }
                items(state.units, key = { it.id }) { unit ->
                    CurriculumCard(
                        title = "Unit ${unit.order} · ${unit.title}",
                        subtitle = "${unit.topicCount} curriculum topics",
                        action = "Open Unit Chapters & Topics",
                    ) { onOpenUnit("${entry.classSlug}:${entry.subjectSlug}:${unit.slug}") }
                }
            }
        }
    }
}

// ── Theory & PYQs (/class-{11,12}-notes/{subject}/theory) ─────────────────────

@Composable
private fun TheorySurface(
    entry: CurriculumEntry,
    state: SyllabusUiState,
    subject: com.ravikisan.platform.compose.core.contract.MobileSubjectDto?,
    viewModel: SyllabusViewModel,
    onNavigatePath: (String) -> Unit,
) {
    val basePath = "/${entry.classSlug}/${entry.subjectSlug}"
    val yearCount = maxOf(1, state.pyqYears.size.takeIf { it > 0 } ?: 10)
    SurfaceScaffold(
        title = "${subject?.name ?: "Subject"} — Theory & PYQs",
        subtitle = "Unit-by-unit theory summaries followed by the last $yearCount years of board-style previous year questions with worked solutions.",
    ) {
        item { SectionNav(basePath = basePath, active = "theory", onNavigatePath = onNavigatePath) }
        if (state.theoryFromCache || state.pyqFromCache) item { OfflineMessage() }

        // Theory half
        item { SectionHeading("\uD83D\uDCD8 Theory") }
        when {
            state.theoryLoading -> item { LoadingMessage("Loading theory…") }
            state.theoryError != null -> item { ErrorMessage(state.theoryError!!, { viewModel.loadTheory(entry.classSlug!!, entry.subjectSlug!!) }) }
            state.theoryBlocks.isEmpty() -> item {
                EmptyMessage("Theory coming soon", "Hand-written theory notes for this subject will appear here once published.")
            }
            else -> items(state.theoryBlocks, key = { it.title }) { block -> TheoryCard(block) }
        }

        // PYQ half
        item { SectionHeading("\uD83D\uDCDD Previous Year Questions") }
        item {
            Text(
                "Questions are ordered by year, newest first. Expand a year to read the questions, then each question to reveal its step-by-step solution.",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
        when {
            state.pyqLoading -> item { LoadingMessage("Loading previous year questions…") }
            state.pyqError != null -> item { ErrorMessage(state.pyqError!!, { viewModel.loadTheory(entry.classSlug!!, entry.subjectSlug!!) }) }
            state.pyqYears.isEmpty() -> item {
                EmptyMessage("No PYQs yet", "Year-wise previous year questions for this subject will appear here once published.")
            }
            else -> items(state.pyqYears, key = { it.year }) { year -> PyqYearCard(year) }
        }
    }
}

// ── Official syllabus (/syllabus) ─────────────────────────────────────────────

@Composable
private fun SyllabusSurface(
    state: SyllabusUiState,
    viewModel: SyllabusViewModel,
    onNavigatePath: (String) -> Unit,
) {
    SurfaceScaffold(
        title = "Syllabus & Curriculum Guidelines",
        eyebrow = "Curriculum Development Centre (CDC) NEB",
        subtitle = "Comprehensive curriculum structures, teaching hour allocations, unit weightages, and historical revisions for Class 11 and Class 12.",
    ) {
        when {
            state.loading -> item { LoadingMessage() }
            state.error != null -> item { ErrorMessage(state.error!!, viewModel::loadTree) }
            else -> {
                if (state.fromCache) item { OfflineMessage() }
                item {
                    CrossLinkBanner(
                        title = "Looking for Practical Syllabi & Lab Manuals?",
                        detail = "Access certified NEB Class 11 & 12 practical experiment records, apparatus videos, observation calculation tools, and examiner viva voce questions.",
                        action = "Open Practical Suite",
                    ) { onNavigatePath("/practical") }
                }
                item {
                    CrossLinkBanner(
                        title = "Study the syllabus as it was actually added — year by year",
                        detail = "All +added / −removed / ~modified items across every subject for every BS year (2073–2082).",
                        action = "Year-wise Syllabus Build-Up",
                    ) { onNavigatePath("/syllabus/additions") }
                }
                // Aggregate UNIQUE subjects across the class tracks (website subjectMap).
                val aggregated = state.tree.flatMap { row -> row.subjects.map { row to it } }
                    .groupBy { it.second.slug }
                items(aggregated.keys.toList(), key = { it }) { slug ->
                    val offerings = aggregated[slug].orEmpty()
                    val label = offerings.firstOrNull()?.second?.name ?: slug
                    CurriculumCard(
                        title = "${CurriculumSurfaceMeta.subjectGlyph(slug)} $label",
                        subtitle = "Class 11 & 12 Unified · ${offerings.size} tracks",
                        action = "Theory Syllabus",
                    ) {
                        offerings.firstOrNull()?.let { (offeredClass, offeredSubject) ->
                            onNavigatePath("/${offeredClass.slug}/${offeredSubject.slug}")
                        }
                    }
                }
            }
        }
    }
}

// ── Subjects picker (/subjects) ───────────────────────────────────────────────

@Composable
private fun SubjectsSurface(
    state: SyllabusUiState,
    viewModel: SyllabusViewModel,
    onNavigatePath: (String) -> Unit,
) {
    var classFilter by rememberSaveable { mutableStateOf("Class 11") }
    val notesSlug = CurriculumSurfaceMeta.notesSlugForFilter(classFilter)
    val klass = state.tree.firstOrNull { it.slug == notesSlug }
    val liveSubjects = klass?.subjects.orEmpty()
    val lowerGrade = CurriculumSurfaceMeta.lowerGradeSubjects[classFilter].orEmpty()
    val totalSubjects = if (notesSlug == null) lowerGrade.size else liveSubjects.size

    SurfaceScaffold(
        title = "My Subjects",
        subtitle = "$classFilter · Pick a subject to study",
    ) {
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                CurriculumSurfaceMeta.classFilters.forEach { filter ->
                    FilterChip(
                        selected = classFilter == filter,
                        onClick = { classFilter = filter },
                        label = { Text(filter) },
                    )
                }
            }
        }
        item { Text("$totalSubjects subjects", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant) }
        when {
            state.loading && notesSlug != null -> item { LoadingMessage() }
            state.error != null && notesSlug != null -> item { ErrorMessage(state.error!!, viewModel::loadTree) }
            notesSlug == null -> {
                items(lowerGrade, key = { it }) { name ->
                    CurriculumCard(
                        title = "${CurriculumSurfaceMeta.subjectGlyph(name)} $name",
                        subtitle = "$classFilter · Notes are being written — on the way.",
                        enabled = false,
                    ) {}
                }
            }
            else -> {
                if (state.fromCache) item { OfflineMessage() }
                if (liveSubjects.isEmpty()) item {
                    EmptyMessage(
                        "No syllabus published for $classFilter yet",
                        "When the curriculum for this grade is added, its subjects will appear here. Class 11 and 12 are live today.",
                    )
                }
                items(liveSubjects, key = { it.slug }) { row ->
                    CurriculumCard(
                        title = "${CurriculumSurfaceMeta.subjectGlyph(row.slug)} ${row.name}",
                        subtitle = classFilter,
                        action = "Open subject",
                    ) { onNavigatePath("/$notesSlug/${row.slug}") }
                }
            }
        }
    }
}

// ── Shared presentational pieces ──────────────────────────────────────────────

@Composable
private fun SurfaceScaffold(
    title: String,
    subtitle: String,
    eyebrow: String? = null,
    content: androidx.compose.foundation.lazy.LazyListScope.() -> Unit,
) {
    Column(Modifier.fillMaxSize()) {
        Column(Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 12.dp)) {
            if (eyebrow != null) {
                Text(
                    eyebrow,
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.SemiBold,
                    color = MaterialTheme.colorScheme.primary,
                )
                Spacer(Modifier.height(2.dp))
            }
            Text(title, style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
            Spacer(Modifier.height(2.dp))
            Text(subtitle, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
        LazyColumn(
            modifier = Modifier.fillMaxSize(),
            contentPadding = PaddingValues(horizontal = 16.dp, vertical = 8.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
            content = content,
        )
    }
}

@Composable
private fun SectionNav(basePath: String, active: String, onNavigatePath: (String) -> Unit) {
    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
        FilterChip(selected = active == "hub", onClick = { onNavigatePath(basePath) }, label = { Text("Hub") })
        FilterChip(selected = active == "theory", onClick = { onNavigatePath("$basePath/theory") }, label = { Text("Theory & PYQs") })
    }
}

@Composable
private fun StatRow(text: String) {
    Text(text, style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.SemiBold, color = MaterialTheme.colorScheme.primary)
}

@Composable
private fun SectionHeading(text: String) {
    Text(text, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold, modifier = Modifier.padding(top = 8.dp))
}

@Composable
private fun CrossLinkBanner(title: String, detail: String, action: String, onClick: () -> Unit) {
    Card(modifier = Modifier.fillMaxWidth().clickable(onClick = onClick)) {
        Column(Modifier.padding(16.dp)) {
            Text(title, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold)
            Spacer(Modifier.height(4.dp))
            Text(detail, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            Spacer(Modifier.height(6.dp))
            Text(action, style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.SemiBold, color = MaterialTheme.colorScheme.primary)
        }
    }
}

@Composable
private fun TheoryCard(block: CurriculumTheoryBlock) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant),
    ) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
            Text(block.title, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold)
            block.notes.forEach { note -> Text("• $note", style = MaterialTheme.typography.bodySmall) }
            block.detail?.let {
                Text(it, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
        }
    }
}

/** Web behaviour mirrored: a year card expands to its questions (newest first). */
@Composable
private fun PyqYearCard(year: CurriculumPyqYear) {
    var open by rememberSaveable(year.year) { mutableStateOf(false) }
    Card(modifier = Modifier.fillMaxWidth()) {
        Column(Modifier.clickable { open = !open }) {
            Column(Modifier.padding(16.dp)) {
                Text(year.title, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold)
                Text(
                    buildString {
                        append("${year.questions.size} question${if (year.questions.size == 1) "" else "s"}")
                        append(" · ${year.examSource}")
                        append(" · units: ${year.units.joinToString()}")
                    },
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
                Text(
                    if (open) "Hide questions" else "Show questions",
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.SemiBold,
                    color = MaterialTheme.colorScheme.primary,
                )
            }
            AnimatedVisibility(visible = open) {
                Column(Modifier.padding(start = 16.dp, end = 16.dp, bottom = 16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    year.questions.forEach { q -> ExpandableQuestion(q) }
                }
            }
        }
    }
}

/** Web behaviour mirrored: question row expands to reveal the solution. */
@Composable
private fun ExpandableQuestion(q: CurriculumPyqQuestion) {
    var open by rememberSaveable(q.question) { mutableStateOf(false) }
    Card(
        modifier = Modifier.fillMaxWidth(),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp),
    ) {
        Column(Modifier.clickable { open = !open }) {
            Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    q.marks?.let {
                        Text(
                            "$it mark${if (it == "1") "" else "s"}",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            modifier = Modifier.padding(end = 8.dp),
                        )
                    }
                    Text(
                        if (open) "Hide solution" else "Show solution",
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.SemiBold,
                        color = MaterialTheme.colorScheme.primary,
                    )
                }
                Text(q.question, style = MaterialTheme.typography.bodyMedium)
            }
            AnimatedVisibility(visible = open) {
                Column(Modifier.padding(start = 16.dp, end = 16.dp, bottom = 16.dp)) {
                    q.solution?.let {
                        Text(it, style = MaterialTheme.typography.bodySmall)
                    } ?: Text(
                        "Solution not provided yet.",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }
        }
    }
}

/** RequireApproval wall — a signed-out viewer must sign in (website access screen). */
@Composable
private fun SignInCard(onOpenAuth: () -> Unit) {
    Column(
        Modifier.fillMaxWidth().padding(24.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Text("Sign in to study", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.ExtraBold)
        Text(
            "Every curriculum section requires a signed-in, approved account.",
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
        Button(onClick = onOpenAuth) { Text("Sign in / Create account") }
    }
}

/** SparkGate route mode — the muted locked-section card (copy verbatim). */
@Composable
private fun LockedSectionCard(section: CurriculumSection, onGoHome: () -> Unit) {
    Column(
        Modifier.fillMaxWidth().padding(24.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant)) {
            Column(
                Modifier.padding(32.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                Text(
                    "${section.title} is unavailable on this plan",
                    style = MaterialTheme.typography.headlineSmall,
                    fontWeight = FontWeight.ExtraBold,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
                Text(
                    "Available to ${section.minTier.label} and above",
                    style = MaterialTheme.typography.labelMedium,
                    fontWeight = FontWeight.SemiBold,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
                Text(section.description, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                OutlinedButton(onClick = onGoHome) { Text("Go to my home") }
            }
        }
    }
}

@Composable
private fun CurriculumCard(
    title: String,
    subtitle: String,
    enabled: Boolean = true,
    action: String? = null,
    onClick: () -> Unit,
) {
    Card(modifier = Modifier.fillMaxWidth().clickable(enabled = enabled, onClick = onClick)) {
        Row(Modifier.padding(16.dp), verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) {
                Text(title, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
                Spacer(Modifier.height(3.dp))
                Text(subtitle, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                if (action != null && enabled) {
                    Spacer(Modifier.height(3.dp))
                    Text(action, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.SemiBold, color = MaterialTheme.colorScheme.primary)
                }
                if (!enabled) Text("Unit detail is not available for this catalog entry", style = MaterialTheme.typography.labelSmall)
            }
            Icon(Icons.AutoMirrored.Filled.ArrowForward, contentDescription = null, tint = MaterialTheme.colorScheme.onSurfaceVariant)
        }
    }
}

@Composable
private fun LoadingMessage(message: String = "Loading curriculum…") {
    Row(Modifier.fillMaxWidth().padding(24.dp), horizontalArrangement = Arrangement.Center, verticalAlignment = Alignment.CenterVertically) {
        CircularProgressIndicator()
        Spacer(Modifier.width(12.dp))
        Text(message, style = MaterialTheme.typography.bodyMedium)
    }
}

@Composable
private fun OfflineMessage() {
    Row(Modifier.fillMaxWidth().padding(vertical = 4.dp), verticalAlignment = Alignment.CenterVertically) {
        Icon(Icons.Filled.CloudOff, contentDescription = null, modifier = Modifier.height(16.dp), tint = MaterialTheme.colorScheme.onSurfaceVariant)
        Spacer(Modifier.width(6.dp))
        Text("Offline — showing saved copy", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
}

@Composable
private fun ErrorMessage(message: String, retry: (() -> Unit)?) {
    Column(Modifier.fillMaxWidth().padding(16.dp)) {
        Text(message, color = MaterialTheme.colorScheme.error)
        if (retry != null) Button(onClick = retry, modifier = Modifier.padding(top = 8.dp)) { Text("Retry") }
    }
}

@Composable
private fun EmptyMessage(title: String, detail: String) {
    Column(Modifier.fillMaxWidth().padding(16.dp)) {
        Text(title, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
        Text(detail, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
}