package com.ravikisan.platform.compose.ui.screens.study

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyListScope
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.AccountTree
import androidx.compose.material.icons.filled.Description
import androidx.compose.material.icons.filled.Bookmark
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.filled.CloudOff
import androidx.compose.material.icons.filled.Forum
import androidx.compose.material.icons.filled.GridView
import androidx.compose.material.icons.filled.LibraryBooks
import androidx.compose.material.icons.automirrored.filled.MenuBook
import androidx.compose.material.icons.filled.Calculate
import androidx.compose.material.icons.filled.Functions
import androidx.compose.material.icons.filled.Science
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Verified
import androidx.compose.material.icons.outlined.Circle
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.ScrollableTabRow
import androidx.compose.material3.Surface
import androidx.compose.material3.Tab
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.compose.material3.Surface
import androidx.compose.material3.TextButton
import com.ravikisan.platform.compose.ui.components.common.RnListCardSkeleton
import com.ravikisan.platform.compose.ui.components.common.RnSubjectGridSkeleton
import com.ravikisan.platform.compose.ui.components.common.SwitchableTabItem
import com.ravikisan.platform.compose.ui.components.common.SwitchableTabStyle
import com.ravikisan.platform.compose.ui.components.common.SwitchableTabsContainer
import com.ravikisan.platform.compose.ui.components.reader.MathText
import com.ravikisan.platform.compose.ui.components.web.DirectStreamWebBlock
import com.ravikisan.platform.compose.ui.theme.subjectVisual
import com.ravikisan.platform.compose.ui.theme.tabular

/** One configuration for the 28 web curriculum routes; the navigation owner maps paths to this value. */
data class CurriculumEntry(
    val surface: CurriculumSurface,
    val classSlug: String? = null,
    val subjectSlug: String? = null,
)

enum class CurriculumSurface { SYLLABUS, SUBJECTS, CLASS_HUB, SUBJECT_HUB, THEORY }

/**
 * Canonical study-unit route id: `<classSlug>:<subjectSlug>:<unitSlug>`.
 * Every syllabus surface builds unit links through this one helper so a unit
 * row opens the same study page everywhere (Learn list, subject hub Chapters
 * tab, the official-syllabus panel, and the bundled lower-grade hubs). The
 * unit slug is the caller's choice — DB `slug` for API units, bundled `id`
 * for lower grades — because [StudyUnitViewModel] resolves both, and the
 * route parser accepts exactly this 3-part shape.
 */
internal fun unitRouteId(classSlug: String, subjectSlug: String, unitSlug: String): String =
    "$classSlug:$subjectSlug:$unitSlug"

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

    /** Classes 6–10 (static website syllabus) accepted alongside 11–12. */
    private val lowerClasses = LowerGradeSyllabus.trackSlugs
    private val allClasses = classes + lowerClasses

    private fun isKnownClass(classSlug: String): Boolean = classSlug in allClasses

    private fun isKnownSubject(classSlug: String, subjectSlug: String): Boolean {
        if (LowerGradeSyllabus.isLowerGradeTrack(classSlug)) {
            return LowerGradeSyllabus.canonicalSubject(classSlug, subjectSlug) != null
        }
        return subjectSlug in subjectSlugs
    }

    val paths: Set<String> = buildSet {
        add("/syllabus")
        add("/subjects")
        allClasses.forEach { classSlug ->
            add("/$classSlug")
            if (classSlug in lowerClasses) {
                LowerGradeSyllabus.subjectSlugs(classSlug).forEach { subjectSlug ->
                    add("/$classSlug/$subjectSlug")
                }
            } else {
                subjectSlugs.forEach { subjectSlug ->
                    add("/$classSlug/$subjectSlug")
                    add("/$classSlug/$subjectSlug/theory")
                }
            }
        }
    }

    fun resolve(path: String): CurriculumEntry? {
        val normalized = path.trim().trimEnd('/').ifEmpty { "/" }
        if (normalized == "/syllabus") return CurriculumEntry(CurriculumSurface.SYLLABUS)
        if (normalized == "/subjects") return CurriculumEntry(CurriculumSurface.SUBJECTS)
        val segments = normalized.removePrefix("/").split('/')
        // /syllabus/{subject}: the per-subject syllabus view. The native
        // SYLLABUS surface aggregates every subject across tracks, so the
        // subject segment narrows to that surface (the website's per-subject
        // history tables are web-only data). Unknown subjects fall through.
        if (segments.size == 2 && segments[0] == "syllabus") {
            return if (segments[1] in subjectSlugs) CurriculumEntry(CurriculumSurface.SYLLABUS) else null
        }
        val classSlug = segments.getOrNull(0)?.takeIf { isKnownClass(it) } ?: return null
        return when (segments.size) {
            1 -> CurriculumEntry(CurriculumSurface.CLASS_HUB, classSlug)
            2 -> segments[1].takeIf { isKnownSubject(classSlug, it) }?.let {
                CurriculumEntry(CurriculumSurface.SUBJECT_HUB, classSlug, it)
            }
            3 -> if (isKnownSubject(classSlug, segments[1]) && segments[2] == "theory" && classSlug in classes) {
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
            trimmed.takeIf { isKnownClass(it) }?.let { CurriculumEntry(CurriculumSurface.CLASS_HUB, it) }
        } else {
            val classSlug = trimmed.substring(0, dot)
            val subjectSlug = trimmed.substring(dot + 1)
            if (isKnownClass(classSlug) && isKnownSubject(classSlug, subjectSlug)) {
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
            CurriculumSurface.CLASS_HUB -> "class-hub/${slugFor(entry.classSlug.orEmpty())}"
            CurriculumSurface.SUBJECT_HUB -> "class-hub/${slugFor(entry.classSlug.orEmpty(), entry.subjectSlug)}"
            CurriculumSurface.THEORY -> "class-hub/${slugFor(entry.classSlug.orEmpty(), entry.subjectSlug)}/theory"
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
    val lifecycleOwner = androidx.compose.ui.platform.LocalLifecycleOwner.current
    androidx.compose.runtime.DisposableEffect(lifecycleOwner) {
        val observer = androidx.lifecycle.LifecycleEventObserver { _, event ->
            if (event == androidx.lifecycle.Lifecycle.Event.ON_RESUME) {
                viewModel.refreshAccess()
            }
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        onDispose { lifecycleOwner.lifecycle.removeObserver(observer) }
    }

    LaunchedEffect(Unit) {
        viewModel.refreshAccess()
        viewModel.loadTree()
    }
    LaunchedEffect(entry) {
        viewModel.refreshAccess()
        when (entry.surface) {
            CurriculumSurface.SUBJECT_HUB -> {
                entry.subjectSlug?.let { viewModel.loadUnits(it, entry.classSlug) }
            }
            CurriculumSurface.THEORY -> {
                val subj = entry.subjectSlug
                if (subj != null) {
                    viewModel.loadUnits(subj, entry.classSlug)
                    entry.classSlug?.let { cls -> viewModel.loadTheory(cls, subj) }
                }
            }
            else -> {}
        }
    }

    val access = state.access
    // Classes 6–10 have no owning section on the website, so SparkGate leaves
    // them open above sign-in (CurriculumSections.forTrack returns null for them).
    val section = CurriculumSections.forTrack(entry.classSlug)
    // A guest (Free) sees nothing on class 11/12 hubs; Member opens Hubs for Chapters;
    // Theory & PYQs requires Plus (enforced inside SubjectHubSurface per tab too).
    val needsSignIn = access == StudyAccessLevel.GUEST && section != null
    val surfaceMinTier = minTierForCurriculumSurface(entry.surface, section)
    val locked = surfaceMinTier != null && !hasStudyLevel(access, surfaceMinTier)

    Column(Modifier.fillMaxSize()) {
        when {
            needsSignIn -> SignInCard(onOpenAuth)
            locked && section != null -> LockedSectionCard(section, onGoHome)
            else -> SurfaceContent(entry, state, viewModel, onOpenUnit, onNavigatePath)
        }
    }
}

private fun matchesClassTrack(apiSlug: String, targetSlug: String?): Boolean {
    if (targetSlug.isNullOrBlank()) return false
    return apiSlug.equals(targetSlug, ignoreCase = true) ||
        apiSlug.removeSuffix("-notes").equals(targetSlug.removeSuffix("-notes"), ignoreCase = true)
}

@Composable
private fun SurfaceContent(
    entry: CurriculumEntry,
    state: SyllabusUiState,
    viewModel: SyllabusViewModel,
    onOpenUnit: (String) -> Unit,
    onNavigatePath: (String) -> Unit,
) {
    val lowerClass = LowerGradeSyllabus.classFor(entry.classSlug)
    val lowerSubject = LowerGradeSyllabus.subjectFor(entry.classSlug, entry.subjectSlug)
    val klass = state.tree.firstOrNull { matchesClassTrack(it.slug, entry.classSlug) }
    val subject = klass?.subjects?.firstOrNull { it.slug == entry.subjectSlug }
    when (entry.surface) {
        CurriculumSurface.SYLLABUS -> SyllabusSurface(state, viewModel, onOpenUnit, onNavigatePath)
        CurriculumSurface.SUBJECTS -> SubjectsSurface(state, viewModel, onNavigatePath)
        CurriculumSurface.CLASS_HUB ->
            if (lowerClass != null) LowerClassHubSurface(entry, lowerClass, onNavigatePath)
            else ClassHubSurface(entry, state, klass, viewModel, onNavigatePath)
        CurriculumSurface.SUBJECT_HUB ->
            if (lowerSubject != null) LowerSubjectHubSurface(entry, lowerSubject, onOpenUnit, onNavigatePath)
            else SubjectHubSurface(entry, state, klass, subject, viewModel, onOpenUnit, onNavigatePath)
        CurriculumSurface.THEORY -> TheorySurface(entry, state, subject, viewModel, onNavigatePath)
    }
}

// ── Lower-grade hubs (classes 6–10; static website syllabus) ─────────────────
//
// The website renders these grades straight from frontend/lib/core/syllabus.ts
// (class hub → subject page → unit page with its topic list). The DB-backed
// /api/mobile endpoints only carry classes 11–12, so the native hubs read the
// same static syllabus through the bundled LowerGradeSyllabus asset.

@Composable
private fun LowerClassHubSurface(
    entry: CurriculumEntry,
    klass: LowerGradeClass,
    onNavigatePath: (String) -> Unit,
) {
    SurfaceScaffold(
        title = klass.name,
        eyebrow = "Official NEB Curriculum Order",
        subtitle = klass.description
            ?: "Every subject structured in official board syllabus sequence.",
    ) {
        item { StatPillRow(stats = listOf("Subjects" to klass.subjects.size.toString())) }
        subjectPairs("lower:" + entry.classSlug, klass.subjects.size) { index, modifier ->
            val row = klass.subjects[index]
            SubjectIdentityCard(
                glyph = CurriculumSurfaceMeta.subjectGlyph(row.slug),
                name = row.name,
                accentKey = row.slug,
                tagline = CurriculumSurfaceMeta.subjectTagline(row.name)
                    ?: (row.name + " \u2014 official NEB subject"),
                meta = "${row.units.size} Units",
                dock = emptyList(),
                action = "Open Subject",
                modifier = modifier,
                onClick = { onNavigatePath("/${entry.classSlug}/${row.slug}") },
            )
        }
    }
}

@Composable
private fun LowerSubjectHubSurface(
    entry: CurriculumEntry,
    subject: LowerGradeSubject,
    onOpenUnit: (String) -> Unit,
    onNavigatePath: (String) -> Unit,
) {
    SurfaceScaffold(
        title = "${CurriculumSurfaceMeta.subjectGlyph(subject.slug)} ${subject.name}",
        eyebrow = "NEB Curriculum Subject Hub",
        subtitle = subject.description.ifBlank { "Official curriculum order" },
    ) {
        item {
            OfficialSyllabusPanelCard(
                heading = "Complete Official Subject Syllabus",
                description = "Official Curriculum Development Centre (CDC) syllabus guidelines. Units and topics are listed in official order.",
                units = subject.units.map { unit ->
                    com.ravikisan.platform.compose.core.contract.MobileUnitDto(
                        id = unit.id,
                        slug = unit.id,
                        title = unit.title,
                        order = subject.units.indexOf(unit) + 1,
                        topicCount = unit.topics.size,
                    )
                },
                onOpenUnit = { unitSlug ->
                    onOpenUnit(unitRouteId(entry.classSlug.orEmpty(), entry.subjectSlug.orEmpty(), unitSlug))
                },
            )
        }
        item {
            Column {
                SectionHeading("Syllabus Units (${subject.units.size})")
                Text(
                    "Select any unit to open its topics and study notes.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }
        if (subject.units.isEmpty()) item {
            EmptyMessage("No units published", "No units are available for this subject in the syllabus.")
        }
        itemsIndexed(subject.units, key = { _, unit -> unit.id }) { index, unit ->
            UnitCard(
                order = index + 1,
                title = unit.title,
                topics = unit.topics.size,
                onClick = { onOpenUnit(unitRouteId(entry.classSlug.orEmpty(), entry.subjectSlug.orEmpty(), unit.id)) },
            )
        }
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
            state.loading || (state.tree.isEmpty() && state.error == null) -> item(key = "class-hub-skeleton") {
                RnSubjectGridSkeleton(cardCount = 4)
            }
            state.error != null -> item { ErrorMessage(state.error.orEmpty(), viewModel::loadTree) }
            klass == null -> item {
                ErrorMessage("This class is not in the published syllabus.", viewModel::loadTree)
            }
            else -> {
                if (state.fromCache) item { OfflineMessage() }
                // Web banner quick-stats: Subjects / Hours / Units. Only the
                // subject count is in the mobile syllabus contract — Units and
                // Hours totals need the syllabus payload to carry them (REPORTED).
                item { StatPillRow(stats = listOf("Subjects" to klass.subjects.size.toString())) }
                subjectPairs("class:" + entry.classSlug, klass.subjects.size) { index, modifier ->
                    val row = klass.subjects[index]
                    SubjectIdentityCard(
                        glyph = CurriculumSurfaceMeta.subjectGlyph(row.slug),
                        name = row.name,
                        accentKey = row.slug,
                        tagline = CurriculumSurfaceMeta.subjectTagline(row.name)
                            ?: (row.name + " — official NEB subject"),
                        // Web card header line "N Units · X Teaching Hours" needs
                        // unit counts/hours in the syllabus payload (REPORTED).
                        meta = null,
                        dock = buildList {
                            add(
                                DockLink("Notes", Icons.AutoMirrored.Filled.MenuBook) {
                                    onNavigatePath("/${entry.classSlug}/${row.slug}")
                                },
                            )
                            // Web dock links the subject subpages; native resolves
                            // the family hubs today (subject subpages REPORTED).
                            add(DockLink("Derivations", Icons.Filled.Functions) { onNavigatePath("/derivations") })
                            add(DockLink("Proofs", Icons.Filled.Functions) { onNavigatePath("/theorems") })
                            if (row.slug in SCIENCE_SUBJECTS) {
                                add(
                                    DockLink("Practicals", Icons.Filled.Science) {
                                        onNavigatePath("/practical/${row.slug}")
                                    },
                                )
                            }
                        },
                        action = "Open Complete Subject Hub",
                        modifier = modifier,
                        onClick = { onNavigatePath("/${entry.classSlug}/${row.slug}") },
                    )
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
    val appContext = androidx.compose.ui.platform.LocalContext.current
    // A syllabus topic opened as its bundled note: (note, unitSlug, subjectSlug).
    var openedBundledNote by remember { mutableStateOf<Triple<com.ravikisan.platform.compose.ui.screens.notes.TopicNote, String, String>?>(null) }
    val current = openedBundledNote
    if (current != null) {
        Column(Modifier.fillMaxSize()) {
            Row(
                Modifier
                    .fillMaxWidth()
                    .clickable { openedBundledNote = null }
                    .padding(12.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text("← Back to syllabus", style = MaterialTheme.typography.labelLarge, color = MaterialTheme.colorScheme.primary)
            }
            com.ravikisan.platform.compose.ui.components.reader.NoteReader(
                title = current.first.title,
                intro = current.first.summary,
                sections = current.first.sections.map {
                    com.ravikisan.platform.compose.ui.components.reader.NoteSection(heading = it.heading, paragraphs = it.items)
                },
                modifier = Modifier.padding(horizontal = 16.dp),
            )
        }
        return
    }
    var selectedTab by rememberSaveable { mutableIntStateOf(SubjectHubTab.CHAPTERS.index) }
    val isScienceSubject = entry.subjectSlug.orEmpty() in SCIENCE_SUBJECTS
    var locked by remember { mutableStateOf("") }
    if (locked.isNotBlank()) com.ravikisan.platform.compose.ui.components.common.StudyNotice(locked, { locked = "" })
    val availableTabs = availableSubjectHubTabs(state.access)
    val displayTab = remember(selectedTab, availableTabs) {
        availableTabs.firstOrNull { it.index == selectedTab } ?: availableTabs.firstOrNull()
    }
    LaunchedEffect(selectedTab, displayTab) {
        if (displayTab != null && selectedTab != displayTab.index) selectedTab = displayTab.index
    }
    // Books tab: load the subject's filed documents once unlocked and active.
    LaunchedEffect(displayTab, state.units.size, state.access) {
        if (displayTab == SubjectHubTab.BOOKS &&
            isSubjectHubTabAvailable(state.access, SubjectHubTab.BOOKS) &&
            !state.booksLoading &&
            state.books.isEmpty() &&
            state.booksError == null
        ) {
            val cls = entry.classSlug
            val subj = entry.subjectSlug
            if (cls != null && subj != null) viewModel.loadBooks(cls, subj)
        }
    }
    var reading by remember(entry.classSlug, entry.subjectSlug, displayTab) { mutableStateOf<MobileBookEntry?>(null) }
    if (displayTab == SubjectHubTab.BOOKS && isSubjectHubTabAvailable(state.access, SubjectHubTab.BOOKS)) {
        reading?.let { book ->
            androidx.compose.ui.window.Dialog(
                onDismissRequest = { reading = null },
                properties = androidx.compose.ui.window.DialogProperties(usePlatformDefaultWidth = false),
            ) {
                androidx.compose.material3.Surface(Modifier.fillMaxSize()) {
                    Column {
                        Row(Modifier.fillMaxWidth().padding(horizontal = 12.dp), verticalAlignment = Alignment.CenterVertically) {
                            Text(book.title, Modifier.weight(1f), maxLines = 2, overflow = TextOverflow.Ellipsis,
                                style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                            OpenBookLink(book.url)
                            TextButton(onClick = { reading = null }) { Text("Close") }
                        }
                        DirectStreamWebBlock(book.url, book.title, Modifier.fillMaxWidth().weight(1f))
                    }
                }
            }
        }
    }
    var activeClassSlug by rememberSaveable(entry.classSlug, entry.subjectSlug) {
        mutableStateOf(entry.classSlug ?: "class-11-notes")
    }

    LaunchedEffect(activeClassSlug, entry.subjectSlug) {
        entry.subjectSlug?.let { viewModel.loadUnits(it, activeClassSlug) }
    }

    var showDictionary by remember { mutableStateOf(false) }
    if (showDictionary) {
        com.ravikisan.platform.compose.ui.components.common.DictionaryBottomSheet(
            onDismiss = { showDictionary = false },
        )
    }

    Column(Modifier.fillMaxSize()) {
        com.ravikisan.platform.compose.ui.components.common.LearnTealHeader(
            title = subject?.let { "${CurriculumSurfaceMeta.subjectGlyph(it.slug)} ${it.name}" }
                ?: (entry.subjectSlug?.replaceFirstChar { it.uppercase() } ?: "Subject"),
            subtitle = "NEB Curriculum Subject Hub · " + (CurriculumSurfaceMeta.subjectTagline(subject?.name ?: "")
                ?: "${if (activeClassSlug.contains("12")) "Class 12" else "Class 11"} · official curriculum order"),
            onOpenSearch = { onNavigatePath("/search") },
            onOpenDictionary = { showDictionary = true },
        )
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 6.dp),
            horizontalArrangement = Arrangement.spacedBy(10.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            listOf("Class 11" to "class-11-notes", "Class 12" to "class-12-notes").forEach { (label, slug) ->
                val selected = activeClassSlug.contains(slug.removePrefix("class-").removeSuffix("-notes"))
                FilterChip(
                    selected = selected,
                    onClick = {
                        if (activeClassSlug != slug) {
                            activeClassSlug = slug
                            entry.subjectSlug?.let { viewModel.loadUnits(it, slug) }
                        }
                    },
                    label = { Text(label, fontWeight = if (selected) FontWeight.Bold else FontWeight.SemiBold) },
                    shape = CircleShape,
                    colors = FilterChipDefaults.filterChipColors(
                        selectedContainerColor = MaterialTheme.colorScheme.primary,
                        selectedLabelColor = MaterialTheme.colorScheme.onPrimary,
                    ),
                )
            }
        }
        if (availableTabs.isEmpty() || displayTab == null) {
            Box(Modifier.fillMaxSize().padding(16.dp)) {
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant),
                ) {
                    Column(
                        Modifier.fillMaxWidth().padding(28.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        Text(
                            "Will be available here soon",
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.SemiBold,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                }
            }
            return@Column
        }
        val hubTabItems = remember(availableTabs) {
            SubjectHubTab.entries.map { tab ->
                SwitchableTabItem(
                    id = tab.name,
                    label = tab.label,
                    icon = if (tab !in availableTabs) Icons.Filled.Lock else when (tab) {
                        SubjectHubTab.CHAPTERS -> Icons.Filled.Bookmark
                        SubjectHubTab.SYLLABUS -> Icons.Filled.Description
                        SubjectHubTab.BOOKS -> Icons.AutoMirrored.Filled.MenuBook
                        SubjectHubTab.MATERIALS -> Icons.Filled.LibraryBooks
                        SubjectHubTab.MIND_MAP -> Icons.Filled.AccountTree
                        SubjectHubTab.PRACTICALS -> Icons.Filled.Science
                        SubjectHubTab.FORMULAS -> Icons.Filled.Functions
                        SubjectHubTab.POSTS -> Icons.Filled.Forum
                    },
                )
            }
        }
        SwitchableTabsContainer(
            tabs = hubTabItems,
            selectedIndex = displayTab.index,
            onSelectIndex = { idx -> selectedTab = idx },
            style = SwitchableTabStyle.SURFACE_SCROLLABLE,
            modifier = Modifier.weight(1f).fillMaxWidth(),
        ) { pageIdx ->
            val pageTab = SubjectHubTab.entries.getOrNull(pageIdx) ?: displayTab
            val pageListState = androidx.compose.foundation.lazy.rememberLazyListState()
            com.ravikisan.platform.compose.ui.components.shell.BottomBarScrollSignal.observe(pageListState)
            LazyColumn(
                state = pageListState,
                modifier = Modifier.fillMaxSize(),
                contentPadding = PaddingValues(horizontal = 16.dp, vertical = 10.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                when {
                    subject == null -> item { ErrorMessage("This subject is not in the official syllabus for this class track.", null) }
                    state.unitsLoading -> item { LoadingMessage("Loading syllabus units…") }
                    state.error != null -> item { ErrorMessage(state.error.orEmpty(), { entry.subjectSlug?.let { viewModel.loadUnits(it, entry.classSlug) } }) }
                    pageTab == SubjectHubTab.BOOKS -> {
                        if (state.unitsFromCache) item { OfflineMessage() }
                        booksTabItems(
                            state = state,
                            onRetry = {
                                val cls = entry.classSlug
                                val subj = entry.subjectSlug
                                if (cls != null && subj != null) viewModel.loadBooks(cls, subj)
                            },
                            onOpenFullScreen = { reading = it },
                        )
                    }
                    else -> {
                        if (state.unitsFromCache) item { OfflineMessage() }
                        item {
                            when (pageTab) {
                                SubjectHubTab.CHAPTERS -> ChapterHub(
                                    entry.classSlug.orEmpty(), subject.slug, subject.name,
                                    state.units, state.access, viewModel.chapterAccount(),
                                ) { slug ->
                                    onNavigatePath("chapter-detail/${android.net.Uri.encode(entry.classSlug.orEmpty())}/${android.net.Uri.encode(subject.slug)}/${android.net.Uri.encode(slug)}")
                                }
                                SubjectHubTab.SYLLABUS -> OfficialSyllabusPanelCard(
                                    heading = "Complete Official Subject Syllabus",
                                    description = "Official Curriculum Development Centre (CDC) syllabus guidelines in textbook order. All notes, 3D labs, and formulas are mapped strictly according to these units and topics.",
                                    units = state.units,
                                    classSlug = entry.classSlug,
                                    subjectSlug = entry.subjectSlug.orEmpty(),
                                    onOpenUnit = { unitSlug ->
                                        onOpenUnit(unitRouteId(entry.classSlug.orEmpty(), entry.subjectSlug.orEmpty(), unitSlug))
                                    },
                                    onOpenTopic = { unitSlug, _ ->
                                        onOpenUnit(unitRouteId(entry.classSlug.orEmpty(), entry.subjectSlug.orEmpty(), unitSlug))
                                    },
                                )
                                SubjectHubTab.MATERIALS -> InlineHubTabPanel(
                                    title = "Theory & Materials · ${subject.name}",
                                    subtitle = "Read structured theory notes, worked examples, and topic guides for ${subject.name}.",
                                    actionLabel = "Open Theory Notes",
                                    onAction = { onNavigatePath("$basePath/theory") },
                                )
                                SubjectHubTab.MIND_MAP -> com.ravikisan.platform.compose.ui.screens.mindmap.MindmapScreen(
                                    initialSubject = subject.slug,
                                    embedded = true,
                                    onOpenAuth = { onNavigatePath("/login") },
                                )
                                SubjectHubTab.PRACTICALS -> InlineHubTabPanel(
                                    title = "Practicals · ${subject.name}",
                                    subtitle = if (isScienceSubject) "NEB practical records, observations, and viva guides for ${subject.name}."
                                    else "Practicals for ${subject.name} are coming soon.",
                                    actionLabel = if (isScienceSubject) "Open Practicals" else null,
                                    onAction = { onNavigatePath("/practical?subject=${android.net.Uri.encode(subject.slug)}") },
                                )
                                SubjectHubTab.FORMULAS -> com.ravikisan.platform.compose.ui.screens.corpus.ManifestBankScreen(
                                    kind = com.ravikisan.platform.compose.ui.screens.corpus.BankKind.FORMULAS,
                                    classDir = entry.classSlug,
                                    subject = subject.slug,
                                    embedded = true,
                                    onSignIn = { onNavigatePath("/login") },
                                    onGoHome = { onNavigatePath("/home") },
                                )
                                SubjectHubTab.POSTS -> SubjectCommunityPostsPanel(
                                    subjectName = subject.name,
                                    subjectSlug = subject.slug,
                                    onOpenCommunity = { onNavigatePath("/community") },
                                )
                                else -> Unit
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun SubjectCommunityPostsPanel(
    subjectName: String,
    subjectSlug: String,
    onOpenCommunity: () -> Unit,
    postsViewModel: com.ravikisan.platform.compose.ui.screens.social.CommunityPostsViewModel = hiltViewModel(),
) {
    val postsState by postsViewModel.state.collectAsStateWithLifecycle()
    val subjectPosts = remember(postsState.posts, subjectName, subjectSlug) {
        postsState.posts.filter { post ->
            val cat = post.category.lowercase()
            val title = post.title.lowercase()
            val body = post.body.lowercase()
            val slug = subjectSlug.lowercase()
            val name = subjectName.lowercase()
            cat.contains(slug) || cat.contains(name) || title.contains(name) || body.contains(name)
        }
    }

    Column(
        modifier = Modifier.fillMaxWidth(),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Text(
                text = "Posts · $subjectName",
                fontSize = 15.sp,
                fontWeight = FontWeight.Bold,
                color = Color(0xFF0F172A),
            )
            Button(
                onClick = onOpenCommunity,
                shape = CircleShape,
                colors = androidx.compose.material3.ButtonDefaults.buttonColors(
                    containerColor = Color(0xFF0B6B8A),
                ),
                contentPadding = PaddingValues(horizontal = 14.dp, vertical = 6.dp),
            ) {
                Text("Create post", fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = Color.White)
            }
        }

        when {
            postsState.loading && subjectPosts.isEmpty() -> {
                RnListCardSkeleton(count = 3)
            }
            subjectPosts.isEmpty() -> {
                Surface(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(16.dp),
                    color = Color.White,
                    border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                ) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 20.dp, vertical = 28.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(10.dp),
                    ) {
                        Text(
                            text = "No post yet",
                            fontSize = 15.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFF0F172A),
                        )
                        Text(
                            text = "Be the first to share a question or note for $subjectName in Community.",
                            fontSize = 12.5.sp,
                            color = Color(0xFF64748B),
                            textAlign = androidx.compose.ui.text.style.TextAlign.Center,
                        )
                        Button(
                            onClick = onOpenCommunity,
                            shape = CircleShape,
                            colors = androidx.compose.material3.ButtonDefaults.buttonColors(
                                containerColor = Color(0xFF0B6B8A),
                            ),
                        ) {
                            Text("Create post", fontSize = 13.sp, fontWeight = FontWeight.SemiBold, color = Color.White)
                        }
                    }
                }
            }
            else -> {
                subjectPosts.forEach { post ->
                    Surface(
                        onClick = onOpenCommunity,
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(16.dp),
                        color = Color.White,
                        border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                    ) {
                        Column(
                            modifier = Modifier.padding(14.dp),
                            verticalArrangement = Arrangement.spacedBy(6.dp),
                        ) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                val authorLabel = post.author?.fullName?.takeIf { it.isNotBlank() }
                                    ?: post.author?.username?.takeIf { it.isNotBlank() }
                                    ?: "Student"
                                val handle = post.author?.username?.takeIf { it.isNotBlank() }?.let { " @$it" }.orEmpty()
                                Text(
                                    text = "$authorLabel$handle",
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.SemiBold,
                                    color = Color(0xFF334155),
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis,
                                    modifier = Modifier.weight(1f),
                                )
                                Surface(
                                    shape = CircleShape,
                                    color = Color(0xFFE6F3F8),
                                ) {
                                    Text(
                                        text = post.category.replaceFirstChar { it.uppercase() },
                                        fontSize = 10.sp,
                                        fontWeight = FontWeight.Bold,
                                        color = Color(0xFF0B6B8A),
                                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 2.dp),
                                    )
                                }
                            }
                            if (post.title.isNotBlank()) {
                                Text(
                                    text = post.title,
                                    fontSize = 14.5.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = Color(0xFF0F172A),
                                    maxLines = 2,
                                    overflow = TextOverflow.Ellipsis,
                                )
                            }
                            if (post.body.isNotBlank()) {
                                Text(
                                    text = post.body,
                                    fontSize = 13.sp,
                                    color = Color(0xFF475569),
                                    maxLines = 3,
                                    overflow = TextOverflow.Ellipsis,
                                )
                            }
                            Row(
                                horizontalArrangement = Arrangement.spacedBy(14.dp),
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                Text(
                                    text = "${post.likeCount} likes",
                                    fontSize = 11.5.sp,
                                    color = Color(0xFF64748B),
                                )
                                Text(
                                    text = "${post.commentCount} comments",
                                    fontSize = 11.5.sp,
                                    color = Color(0xFF64748B),
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun InlineHubTabPanel(
    title: String,
    subtitle: String,
    actionLabel: String?,
    onAction: () -> Unit,
) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
    ) {
        Column(
            modifier = Modifier.padding(18.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            Text(title, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
            Text(subtitle, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            if (actionLabel != null) {
                Button(onClick = onAction) {
                    Text(actionLabel)
                }
            }
        }
    }
}

// ── Books tab (subject hub direct stream blocks) ──────────────────────────────
//
// Emits each document as its own lazy card containing an inline WebView stream
// (DirectStreamWebBlock, mirroring the website's DirectStreamPdfBlocks) so
// off-screen WebViews are disposed cleanly while scrolling.

private fun LazyListScope.booksTabItems(
    state: SyllabusUiState,
    onRetry: () -> Unit,
    onOpenFullScreen: (MobileBookEntry) -> Unit,
) {
    item(key = "books-header") {
        Column {
            SectionHeading("Direct stream (${state.books.size})")
            Text(
                "Live read directly here — textbook solutions, guides, note PDFs, and subject references.",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
    }
    when {
        state.booksLoading -> item(key = "books-loading") { LoadingMessage("Loading books…") }
        state.booksError != null -> item(key = "books-error") { ErrorMessage(state.booksError, onRetry) }
        state.books.isEmpty() -> item(key = "books-empty") {
            EmptyMessage(
                "No books filed yet",
                "Documents for this subject's units will appear here once they are filed on the platform.",
            )
        }
        else -> {
            val grouped = state.books.groupBy { it.unitTitle }
            val unitGroups = grouped.filterKeys { it != SUBJECT_REFERENCE_GROUP }
            val referenceGroup = grouped[SUBJECT_REFERENCE_GROUP]?.let { listOf(SUBJECT_REFERENCE_GROUP to it) }.orEmpty()
            (unitGroups + referenceGroup).forEach { (unitTitle, entries) ->
                item(key = "books-group:$unitTitle") {
                    Text(
                        text = unitTitle,
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.Bold,
                        modifier = Modifier.padding(top = 8.dp),
                    )
                }
                itemsIndexed(
                    items = entries,
                    key = { idx, book -> "book:$unitTitle:$idx:${book.url}:${book.title}" },
                ) { _, book ->
                    DirectStreamBookCard(
                        unitTitle = unitTitle,
                        book = book,
                        onOpenFullScreen = { onOpenFullScreen(book) },
                    )
                }
            }
        }
    }
}

@Composable
private fun DirectStreamBookCard(
    unitTitle: String,
    book: MobileBookEntry,
    onOpenFullScreen: () -> Unit,
) {
    val scopeLabel = if (book.scope == "subject" || unitTitle == SUBJECT_REFERENCE_GROUP) {
        SUBJECT_REFERENCE_GROUP
    } else {
        "This chapter"
    }
    Card(
        modifier = Modifier.fillMaxWidth(),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.7f)),
    ) {
        Column(
            modifier = Modifier.padding(12.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text(
                    text = scopeLabel,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis,
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.primary,
                    modifier = Modifier
                        .weight(1f, fill = false)
                        .background(MaterialTheme.colorScheme.primary.copy(alpha = 0.1f), RoundedCornerShape(100))
                        .padding(horizontal = 8.dp, vertical = 2.dp),
                )
                TextButton(onClick = onOpenFullScreen) { Text("Full screen", style = MaterialTheme.typography.labelMedium) }
                OpenBookLink(book.url)
            }
            Text(
                text = book.title,
                style = MaterialTheme.typography.titleSmall,
                fontWeight = FontWeight.SemiBold,
            )
            // Chapter name above the reader, per the app's document-open rule.
            if (unitTitle != SUBJECT_REFERENCE_GROUP && unitTitle.isNotBlank()) {
                Text(
                    text = unitTitle,
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
            }
            val meta = listOfNotNull(
                book.kind.ifBlank { null },
                book.source.ifBlank { null },
            ).joinToString(" · ")
            val sub = if (book.description.isNotBlank()) book.description else meta
            if (sub.isNotBlank()) {
                Text(
                    text = sub,
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis,
                )
            }
            DirectStreamWebBlock(
                url = book.url,
                title = book.title,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(500.dp)
                    .clip(RoundedCornerShape(12.dp)),
            )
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
        item {
            SubjectSectionNav(
                basePath = basePath,
                subjectSlug = entry.subjectSlug.orEmpty(),
                active = "theory",
                access = state.access,
                onNavigatePath = onNavigatePath,
            )
        }
        if (state.theoryFromCache || state.pyqFromCache) item { OfflineMessage() }

        // Theory half
        item { SectionHeading("\uD83D\uDCD8 Theory") }
        when {
            state.theoryLoading -> item { LoadingMessage("Loading theory…") }
            state.theoryError != null -> item { ErrorMessage(state.theoryError.orEmpty(), { val cls = entry.classSlug; val subj = entry.subjectSlug; if (cls != null && subj != null) viewModel.loadTheory(cls, subj) }) }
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
            state.pyqError != null -> item { ErrorMessage(state.pyqError.orEmpty(), { val cls = entry.classSlug; val subj = entry.subjectSlug; if (cls != null && subj != null) viewModel.loadTheory(cls, subj) }) }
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
    onOpenUnit: (String) -> Unit,
    onNavigatePath: (String) -> Unit,
) {
    SurfaceScaffold(
        title = "Syllabus & Curriculum Guidelines",
        eyebrow = "Curriculum Development Centre (CDC) NEB",
        subtitle = "Comprehensive curriculum structures, teaching hour allocations, unit weightages, and historical revisions for Class 11 and Class 12.",
    ) {
        when {
            state.loading -> item { LoadingMessage() }
            state.error != null -> item { ErrorMessage(state.error.orEmpty(), viewModel::loadTree) }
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
                val subjectSlugs = aggregated.keys.toList()
                subjectPairs("syllabus", subjectSlugs.size) { index, modifier ->
                    val slug = subjectSlugs[index]
                    val offerings = aggregated[slug].orEmpty()
                    val label = offerings.firstOrNull()?.second?.name ?: slug
                    SubjectIdentityCard(
                        glyph = CurriculumSurfaceMeta.subjectGlyph(slug),
                        name = label,
                        accentKey = slug,
                        tagline = "Class 11 & 12 Unified · ${offerings.size} tracks",
                        // Web card shows "N Units Total · CDC 2076/2078" — unit
                        // totals are not in the syllabus payload (REPORTED).
                        meta = "CDC 2076/2078",
                        dock = buildList {
                            // Web links /syllabus/{slug}#by-year and /practical/{slug}
                            // subpages; native resolves the family surfaces today
                            // (per-subject subpages REPORTED to Worker 1/2).
                            add(DockLink("Year-wise", Icons.Filled.Calculate) { onNavigatePath("/syllabus/additions") })
                            if (slug in SCIENCE_SUBJECTS) {
                                add(DockLink("Practicals", Icons.Filled.Science) { onNavigatePath("/practical") })
                            }
                        },
                        action = "Theory Syllabus",
                        modifier = modifier,
                        onClick = {
                            offerings.firstOrNull()?.let { (offeredClass, offeredSubject) ->
                                val trackSlug = "${offeredClass.slug.removeSuffix("-notes")}-notes"
                                onNavigatePath("/$trackSlug/${offeredSubject.slug}")
                            }
                        },
                    )
                }
            }
        }
    }
}

// ── Subjects picker (/subjects) ───────────────────────────────────────────────

private data class SubjectCardModel(
    val slug: String,
    val name: String,
    val accentKey: String,
    val classLabel: String,
    val totalChapters: Int,
    val completedChapters: Int,
    val routePath: String,
) {
    val progressPct: Int
        get() = if (totalChapters > 0) ((completedChapters * 100f) / totalChapters).toInt().coerceIn(0, 100) else 0
}

@Composable
private fun SubjectsSurface(
    state: SyllabusUiState,
    viewModel: SyllabusViewModel,
    onNavigatePath: (String) -> Unit,
) {
    val context = LocalContext.current
    var classFilter by rememberSaveable { mutableStateOf("Class 11") }
    var statusFilter by rememberSaveable { mutableStateOf("All") }
    val notesSlug = CurriculumSurfaceMeta.notesSlugForFilter(classFilter)
    val klass = state.tree.firstOrNull { matchesClassTrack(it.slug, notesSlug) }
    val liveSubjects = klass?.subjects.orEmpty()
    val lowerTrack = "class-" + classFilter.removePrefix("Class ").trim() + "-notes"
    val lowerSubjects = remember(lowerTrack) {
        LowerGradeSyllabus.classFor(lowerTrack)?.subjects.orEmpty()
    }

    // Lookup bundled chapter counts from syllabus-tree.json so every subject card
    // shows real chapter totals (e.g. 0/11 ch) even before opening the subject.
    val bundledChapterCounts = remember(context) {
        runCatching {
            val raw = context.assets.open("syllabus/syllabus-tree.json").bufferedReader().use { it.readText() }
            val arr = org.json.JSONArray(raw)
            val map = mutableMapOf<String, Int>()
            for (i in 0 until arr.length()) {
                val cls = arr.optJSONObject(i) ?: continue
                val cSlug = cls.optString("slug")
                val subs = cls.optJSONArray("subjects") ?: continue
                for (j in 0 until subs.length()) {
                    val sub = subs.optJSONObject(j) ?: continue
                    val sSlug = sub.optString("slug")
                    val units = sub.optJSONArray("units")
                    if (cSlug.isNotBlank() && sSlug.isNotBlank() && units != null) {
                        map["$cSlug:$sSlug"] = units.length()
                    }
                }
            }
            map.toMap()
        }.getOrDefault(emptyMap())
    }

    val allItems = remember(notesSlug, liveSubjects, lowerSubjects, lowerTrack, classFilter, bundledChapterCounts) {
        if (notesSlug == null) {
            lowerSubjects.map { sub ->
                SubjectCardModel(
                    slug = sub.slug,
                    name = sub.name,
                    accentKey = sub.name,
                    classLabel = classFilter,
                    totalChapters = sub.units.size,
                    completedChapters = 0,
                    routePath = "/$lowerTrack/${sub.slug}",
                )
            }
        } else {
            liveSubjects.map { row ->
                val chCount = bundledChapterCounts["$notesSlug:${row.slug}"]
                    ?: bundledChapterCounts["${notesSlug.removeSuffix("-notes")}:${row.slug}"]
                    ?: 0
                SubjectCardModel(
                    slug = row.slug,
                    name = row.name,
                    accentKey = row.slug,
                    classLabel = classFilter,
                    totalChapters = chCount,
                    completedChapters = 0,
                    routePath = "/$notesSlug/${row.slug}",
                )
            }
        }
    }

    val notStartedItems = remember(allItems) { allItems.filter { it.progressPct == 0 } }
    val filteredItems = if (statusFilter == "Not Started") notStartedItems else allItems
    val masteredCount = remember(allItems) { allItems.count { it.progressPct >= 100 } }
    val overallPct = remember(allItems) {
        if (allItems.isEmpty()) 0 else allItems.sumOf { it.progressPct } / allItems.size
    }

    val listState = androidx.compose.foundation.lazy.rememberLazyListState()
    com.ravikisan.platform.compose.ui.components.shell.BottomBarScrollSignal.observe(listState)
    var showDictionary by remember { mutableStateOf(false) }

    if (showDictionary) {
        com.ravikisan.platform.compose.ui.components.common.DictionaryBottomSheet(
            onDismiss = { showDictionary = false },
        )
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFF4F7FA)),
    ) {
        // Dedicated Learn / Subjects header with right-corner Dictionary book icon
        Surface(color = Color(0xFF0B6986)) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .statusBarsPadding()
                    .padding(horizontal = 16.dp, vertical = 12.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = "My Subjects",
                        fontSize = 18.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color.White,
                    )
                    Text(
                        text = "$classFilter · Pick a subject to study",
                        fontSize = 11.5.sp,
                        color = Color.White.copy(alpha = 0.85f),
                    )
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Surface(
                        onClick = { onNavigatePath("/search") },
                        shape = RoundedCornerShape(12.dp),
                        color = Color.White.copy(alpha = 0.16f),
                        modifier = Modifier.size(36.dp),
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Icon(
                                imageVector = Icons.Filled.Search,
                                contentDescription = "Search subjects",
                                tint = Color.White,
                                modifier = Modifier.size(18.dp),
                            )
                        }
                    }
                    Surface(
                        onClick = { showDictionary = true },
                        shape = RoundedCornerShape(12.dp),
                        color = Color.White.copy(alpha = 0.16f),
                        modifier = Modifier.size(36.dp),
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Icon(
                                imageVector = Icons.AutoMirrored.Filled.MenuBook,
                                contentDescription = "Dictionary",
                                tint = Color.White,
                                modifier = Modifier.size(18.dp),
                            )
                        }
                    }
                }
            }
        }

        // Switchable Class 6..12 tabs (tap or swipe horizontally)
        val classTabItems = remember {
            CurriculumSurfaceMeta.classFilters.map { filter ->
                SwitchableTabItem(id = filter, label = filter)
            }
        }
        val selectedClassIdx = CurriculumSurfaceMeta.classFilters.indexOf(classFilter).let { if (it >= 0) it else 0 }

        SwitchableTabsContainer(
            tabs = classTabItems,
            selectedIndex = selectedClassIdx,
            onSelectIndex = { idx -> classFilter = CurriculumSurfaceMeta.classFilters[idx] },
            style = SwitchableTabStyle.PILL_ROW,
            tabBarPaddingHorizontal = 16.dp,
            modifier = Modifier
                .fillMaxWidth()
                .weight(1f),
        ) { pageIdx ->
            val pageClassFilter = CurriculumSurfaceMeta.classFilters[pageIdx]
            val pageNotesSlug = CurriculumSurfaceMeta.notesSlugForFilter(pageClassFilter)
            val pageKlass = state.tree.firstOrNull { matchesClassTrack(it.slug, pageNotesSlug) }
            val pageLiveSubjects = pageKlass?.subjects.orEmpty()
            val pageLowerTrack = "class-" + pageClassFilter.removePrefix("Class ").trim() + "-notes"
            val pageLowerSubjects = remember(pageLowerTrack) {
                LowerGradeSyllabus.classFor(pageLowerTrack)?.subjects.orEmpty()
            }
            val pageAllItems = remember(pageNotesSlug, pageLiveSubjects, pageLowerSubjects, pageLowerTrack, pageClassFilter, bundledChapterCounts) {
                if (pageNotesSlug == null) {
                    pageLowerSubjects.map { sub ->
                        SubjectCardModel(
                            slug = sub.slug,
                            name = sub.name,
                            accentKey = sub.name,
                            classLabel = pageClassFilter,
                            totalChapters = sub.units.size,
                            completedChapters = 0,
                            routePath = "/$pageLowerTrack/${sub.slug}",
                        )
                    }
                } else {
                    pageLiveSubjects.map { row ->
                        val chCount = bundledChapterCounts["$pageNotesSlug:${row.slug}"]
                            ?: bundledChapterCounts["${pageNotesSlug.removeSuffix("-notes")}:${row.slug}"]
                            ?: 0
                        SubjectCardModel(
                            slug = row.slug,
                            name = row.name,
                            accentKey = row.slug,
                            classLabel = pageClassFilter,
                            totalChapters = chCount,
                            completedChapters = 0,
                            routePath = "/$pageNotesSlug/${row.slug}",
                        )
                    }
                }
            }
            val pageNotStartedItems = remember(pageAllItems) { pageAllItems.filter { it.progressPct == 0 } }
            val pageFilteredItems = if (statusFilter == "Not Started") pageNotStartedItems else pageAllItems
            val pageMasteredCount = remember(pageAllItems) { pageAllItems.count { it.progressPct >= 100 } }
            val pageOverallPct = remember(pageAllItems) {
                if (pageAllItems.isEmpty()) 0 else pageAllItems.sumOf { it.progressPct } / pageAllItems.size
            }
            val pageListState = androidx.compose.foundation.lazy.rememberLazyListState()
            com.ravikisan.platform.compose.ui.components.shell.BottomBarScrollSignal.observe(pageListState)

            LazyColumn(
                state = pageListState,
                modifier = Modifier.fillMaxSize(),
                contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 10.dp, bottom = 120.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                // Overall Mastery Card
                item {
                    Surface(
                        shape = RoundedCornerShape(18.dp),
                        color = MaterialTheme.colorScheme.surface,
                        border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                        shadowElevation = 1.dp,
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Column(
                            modifier = Modifier.padding(horizontal = 14.dp, vertical = 12.dp),
                            verticalArrangement = Arrangement.spacedBy(10.dp),
                        ) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(10.dp),
                            ) {
                                Box(
                                    modifier = Modifier
                                        .size(30.dp)
                                        .clip(CircleShape)
                                        .background(Color(0xFFFEE2E2)),
                                    contentAlignment = Alignment.Center,
                                ) {
                                    Icon(
                                        imageVector = Icons.Filled.Verified,
                                        contentDescription = null,
                                        tint = Color(0xFFDC2626),
                                        modifier = Modifier.size(16.dp),
                                    )
                                }
                                Text(
                                    text = "$pageMasteredCount of ${pageAllItems.size} subjects mastered",
                                    style = MaterialTheme.typography.bodyMedium.copy(
                                        fontSize = 13.5.sp,
                                        fontWeight = FontWeight.Bold,
                                    ),
                                    color = Color(0xFF0F172A),
                                    modifier = Modifier.weight(1f),
                                )
                                Text(
                                    text = "$pageOverallPct% overall",
                                    style = MaterialTheme.typography.labelMedium.copy(
                                        fontSize = 12.sp,
                                        fontWeight = FontWeight.Bold,
                                    ).tabular(),
                                    color = if (pageOverallPct > 0) Color(0xFF0B6B8A) else Color(0xFFDC2626),
                                )
                            }
                            Box(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(4.dp)
                                    .clip(CircleShape)
                                    .background(Color(0xFFE2E8F0)),
                            ) {
                                Box(
                                    modifier = Modifier
                                        .fillMaxWidth((pageOverallPct / 100f).coerceIn(0.02f, 1f))
                                        .height(4.dp)
                                        .clip(CircleShape)
                                        .background(if (pageOverallPct > 0) Color(0xFF0B6B8A) else Color(0xFFDC2626)),
                                )
                            }
                        }
                    }
                }

                // All / Not Started Filter Pills
                item {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                    ) {
                        listOf(
                            Triple("All", pageAllItems.size, Icons.Filled.GridView),
                            Triple("Not Started", pageNotStartedItems.size, Icons.Outlined.Circle),
                        ).forEach { (label, count, icon) ->
                            val selected = statusFilter == label
                            Surface(
                                onClick = { statusFilter = label },
                                shape = CircleShape,
                                color = if (selected) Color(0xFF0B6B8A) else MaterialTheme.colorScheme.surface,
                                border = BorderStroke(
                                    1.dp,
                                    if (selected) Color(0xFF0B6B8A) else Color(0xFFE2E8F0),
                                ),
                            ) {
                                Row(
                                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 7.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                                ) {
                                    Icon(
                                        imageVector = icon,
                                        contentDescription = null,
                                        tint = if (selected) Color.White else Color(0xFF334155),
                                        modifier = Modifier.size(15.dp),
                                    )
                                    Text(
                                        text = label,
                                        style = MaterialTheme.typography.labelMedium.copy(fontSize = 12.5.sp),
                                        fontWeight = FontWeight.SemiBold,
                                        color = if (selected) Color.White else Color(0xFF0F172A),
                                    )
                                    Surface(
                                        shape = CircleShape,
                                        color = if (selected) Color.White.copy(alpha = 0.22f) else Color(0xFFF1F5F9),
                                    ) {
                                        Text(
                                            text = "$count",
                                            style = MaterialTheme.typography.labelSmall.copy(fontSize = 11.sp).tabular(),
                                            fontWeight = FontWeight.Bold,
                                            color = if (selected) Color.White else Color(0xFF334155),
                                            modifier = Modifier.padding(horizontal = 7.dp, vertical = 2.dp),
                                        )
                                    }
                                }
                            }
                        }
                    }
                }

                item {
                    Text(
                        text = "${pageFilteredItems.size} subjects",
                        style = MaterialTheme.typography.bodySmall.copy(fontSize = 12.sp),
                        color = Color(0xFF64748B),
                    )
                }

                when {
                    state.loading && pageNotesSlug != null -> item { LoadingMessage() }
                    state.error != null && pageNotesSlug != null -> item { ErrorMessage(state.error.orEmpty(), viewModel::loadTree) }
                    pageFilteredItems.isEmpty() -> item {
                        EmptyMessage(
                            if (pageNotesSlug == null) "Notes are being written — on the way."
                            else "No subjects match this filter in $pageClassFilter",
                            "Try switching to All or picking another class above.",
                        )
                    }
                    else -> {
                        if (state.fromCache && pageNotesSlug != null) item { OfflineMessage() }
                        subjectPairs("subjects:$pageClassFilter:$statusFilter", pageFilteredItems.size) { index, modifier ->
                            val item = pageFilteredItems[index]
                            SubjectPickerCard(
                                glyph = CurriculumSurfaceMeta.subjectGlyph(item.accentKey),
                                name = item.name,
                                accentKey = item.accentKey,
                                classLabel = item.classLabel,
                                detail = null,
                                enabled = true,
                                totalChapters = item.totalChapters,
                                completedChapters = item.completedChapters,
                                progressPct = item.progressPct,
                                modifier = modifier,
                                onClick = { onNavigatePath(item.routePath) },
                            )
                        }
                    }
                }

                item(key = "reference") {
                    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        LearnHighlightBannerChip(
                            title = "Class 11 Topics (NEB Priority)",
                            subtitle = "425 NEB notes · 1-mark answer blueprints & key facts",
                            badge = "NEB",
                            icon = Icons.Filled.AutoAwesome,
                            onClick = { onNavigatePath("/topics/class-11") },
                        )
                        LearnHighlightBannerChip(
                            title = "Legend & Key Facts",
                            subtitle = "High-yield definitions, laws & quick facts",
                            badge = "Key Facts",
                            icon = Icons.Filled.AutoAwesome,
                            onClick = { onNavigatePath("/legend") },
                        )
                        LearnHighlightBannerChip(
                            title = "Note Archives",
                            subtitle = "Curated chapter notes & study summaries",
                            badge = "Archives",
                            icon = Icons.AutoMirrored.Filled.MenuBook,
                            onClick = { onNavigatePath("/notes") },
                        )
                    }
                }
                if (state.access == StudyAccessLevel.OWNER) item(key = "offline") {
                    CrossLinkBanner(
                        title = "Keep a unit ready offline",
                        detail = "Build and save an offline study pack for a subject unit on this device.",
                        action = "Open Offline Study",
                        onClick = { onNavigatePath("/downloads") },
                    )
                }
            }
        }
    }
}

@Composable
private fun LearnHighlightBannerChip(
    title: String,
    subtitle: String,
    badge: String,
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    onClick: () -> Unit,
) {
    Surface(
        onClick = onClick,
        shape = RoundedCornerShape(18.dp),
        color = Color(0xFF0B6B8A),
        modifier = Modifier.fillMaxWidth(),
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 14.dp, vertical = 12.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Box(
                modifier = Modifier
                    .size(40.dp)
                    .clip(CircleShape)
                    .background(Color.White.copy(alpha = 0.16f)),
                contentAlignment = Alignment.Center,
            ) {
                Icon(
                    imageVector = icon,
                    contentDescription = null,
                    tint = Color.White,
                    modifier = Modifier.size(20.dp),
                )
            }
            Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                Text(
                    text = title,
                    style = MaterialTheme.typography.titleSmall.copy(fontSize = 14.sp),
                    fontWeight = FontWeight.Bold,
                    color = Color.White,
                )
                Text(
                    text = subtitle,
                    style = MaterialTheme.typography.bodySmall.copy(fontSize = 11.5.sp),
                    color = Color.White.copy(alpha = 0.88f),
                )
            }
            Surface(
                shape = CircleShape,
                color = Color.White.copy(alpha = 0.18f),
            ) {
                Text(
                    text = badge,
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color.White,
                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp),
                )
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
    onOpenSearch: () -> Unit = {},
    onOpenDictionary: () -> Unit = {},
    content: androidx.compose.foundation.lazy.LazyListScope.() -> Unit,
) {
    val listState = androidx.compose.foundation.lazy.rememberLazyListState()
    com.ravikisan.platform.compose.ui.components.shell.BottomBarScrollSignal.observe(listState)
    var showDictionary by remember { mutableStateOf(false) }

    if (showDictionary) {
        com.ravikisan.platform.compose.ui.components.common.DictionaryBottomSheet(
            onDismiss = { showDictionary = false },
        )
    }

    Column(Modifier.fillMaxSize()) {
        com.ravikisan.platform.compose.ui.components.common.LearnTealHeader(
            title = title,
            subtitle = if (eyebrow != null) "$eyebrow · $subtitle" else subtitle,
            onOpenSearch = onOpenSearch,
            onOpenDictionary = { showDictionary = true },
        )
        LazyColumn(
            state = listState,
            modifier = Modifier.fillMaxSize(),
            contentPadding = PaddingValues(horizontal = 16.dp, vertical = 8.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
            content = content,
        )
    }
}

/** Science subjects carrying the Practicals dock link (web `SubjectSectionNav`). */
private val SCIENCE_SUBJECTS = setOf("physics", "chemistry", "biology")

/**
 * Web `SubjectSectionNav` — the five subject sections plus the Practicals
 * direct link, in website order. `syllabus`/`chapters` resolve to the subject
 * hub (it embeds the official-syllabus panel and the unit list); `curriculum`
 * and `mindmap`/practical subpages are emitted as web paths verbatim and need
 * parent wiring (REPORTED).
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun SubjectSectionNav(
    basePath: String,
    subjectSlug: String,
    active: String,
    access: StudyAccessLevel,
    onNavigatePath: (String) -> Unit,
) {
    if (access == StudyAccessLevel.GUEST) return
    val science = subjectSlug in SCIENCE_SUBJECTS
    FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
        if (hasStudyLevel(access, StudyAccessLevel.MEMBER)) {
            SectionChip("Chapters", active == "chapters") { onNavigatePath(basePath) }
        }
        if (hasStudyLevel(access, StudyAccessLevel.PLUS)) {
            SectionChip("Syllabus", active == "syllabus") { onNavigatePath(basePath) }
            SectionChip("Curriculum", active == "curriculum") { onNavigatePath(basePath) }
            SectionChip("Theory & PYQs", active == "theory") { onNavigatePath("$basePath/theory") }
        }
        if (hasStudyLevel(access, StudyAccessLevel.PRO)) {
            SectionChip("Mind Maps", active == "mindmap") { onNavigatePath("$basePath/mindmap") }
            FilterChip(
                selected = active == "practical",
                onClick = { onNavigatePath(if (science) "/practical/$subjectSlug" else "/practical") },
                label = { Text(if (science) "${subjectSlug.replaceFirstChar { it.uppercase() }} Practicals" else "Practical Labs") },
            )
        }
        if (hasStudyLevel(access, StudyAccessLevel.OWNER)) {
            SectionChip("Formulas", active == "formulas") { onNavigatePath("$basePath/formulas") }
        }
    }
}

@Composable
private fun SectionChip(label: String, selected: Boolean, onClick: () -> Unit) {
    FilterChip(selected = selected, onClick = onClick, label = { Text(label) })
}

/** Web banner quick-stats: a row of rounded stat pills (Subjects / Hours / Units). */
@Composable
private fun StatPillRow(stats: List<Pair<String, String>>) {
    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        stats.forEach { (label, value) ->
            Card(
                colors = CardDefaults.cardColors(
                    containerColor = MaterialTheme.colorScheme.surfaceVariant,
                ),
            ) {
                Column(Modifier.padding(horizontal = 14.dp, vertical = 10.dp)) {
                    Text(label, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    Text(value, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.ExtraBold)
                }
            }
        }
    }
}

/** One dock chip of the web class-hub card (`Direct Cross-Links Dock`). */
private data class DockLink(val label: String, val icon: androidx.compose.ui.graphics.vector.ImageVector, val onClick: () -> Unit)

/**
 * Two subject cards side by side — the web's `class-subjects-grid` is a grid
 * (`grid gap-6 sm:grid-cols-2 lg:grid-cols-3`), so a phone shows two per row,
 * not one card per screen. An odd last card keeps its half-width slot instead of
 * stretching across the row.
 *
 * A phone is narrower than the site's `sm` breakpoint, so growing to three
 * columns would truncate the card names; two is the honest floor.
 */
private fun LazyListScope.subjectPairs(
    keyPrefix: String,
    count: Int,
    card: @Composable (index: Int, modifier: Modifier) -> Unit,
) {
    val rows = (count + 1) / 2
    items(rows, key = { "$keyPrefix:row:$it" }) { rowIndex ->
        Row(
            modifier = Modifier.fillMaxWidth().height(IntrinsicSize.Min),
            horizontalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            val first = rowIndex * 2
            card(first, Modifier.weight(1f).fillMaxHeight())
            if (first + 1 < count) {
                card(first + 1, Modifier.weight(1f).fillMaxHeight())
            } else {
                Spacer(Modifier.weight(1f))
            }
        }
    }
}

/**
 * Web subject card (`class-subjects-grid`): accent-tinted glyph badge, name,
 * units/hours meta line, tagline, cross-link dock and the primary footer action.
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun SubjectIdentityCard(
    glyph: String,
    name: String,
    accentKey: String,
    tagline: String,
    meta: String?,
    dock: List<DockLink>,
    action: String,
    modifier: Modifier = Modifier,
    onClick: () -> Unit,
) {
    // Accent = theme token (ui/theme/AccentColors.kt, light/dark aware);
    // glyph comes from CurriculumSurfaceMeta, whose port covers every subject
    // the class tracks list (the theme map is still growing — peer-owned).
    val accent = subjectVisual(accentKey).accent
    Card(modifier = modifier.fillMaxWidth().clickable(onClick = onClick)) {
        Column(Modifier.padding(16.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Box(
                    modifier = Modifier
                        .size(44.dp)
                        .background(
                            accent.copy(alpha = 0.15f), // web `bg-<c>-500/15`
                            RoundedCornerShape(12.dp),
                        ),
                    contentAlignment = Alignment.Center,
                ) {
                    Text(glyph, style = MaterialTheme.typography.titleLarge)
                }
                Spacer(Modifier.width(12.dp))
                Column {
                    Text(name, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.ExtraBold)
                    meta?.let {
                        Text(it, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
            }
            Spacer(Modifier.height(10.dp))
            Text(tagline, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            Spacer(Modifier.height(10.dp))
            FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                dock.forEach { link ->
                    Card(
                        onClick = link.onClick,
                        shape = RoundedCornerShape(10.dp),
                        colors = CardDefaults.cardColors(
                            containerColor = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.6f),
                        ),
                    ) {
                        Row(
                            Modifier.padding(horizontal = 8.dp, vertical = 5.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Icon(link.icon, contentDescription = null, modifier = Modifier.size(12.dp), tint = MaterialTheme.colorScheme.primary)
                            Spacer(Modifier.width(4.dp))
                            Text(link.label, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.SemiBold)
                        }
                    }
                }
            }
            Spacer(Modifier.height(10.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(action, style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.primary)
                Spacer(Modifier.width(4.dp))
                Icon(Icons.AutoMirrored.Filled.ArrowForward, contentDescription = null, modifier = Modifier.size(14.dp), tint = MaterialTheme.colorScheme.primary)
            }
        }
    }
}

/**
 * Web `/subjects` card (`SubjectCard` / `LowerGradeSubjectCard`): accent-tinted
 * glyph circle header, name + class badge, optional detail line. The web card's
 * progress ring/percent bar needs the live-progress store (REPORTED).
 */
@Composable
private fun SubjectPickerCard(
    glyph: String,
    name: String,
    accentKey: String,
    classLabel: String,
    detail: String?,
    enabled: Boolean,
    totalChapters: Int = 0,
    completedChapters: Int = 0,
    progressPct: Int = 0,
    modifier: Modifier = Modifier,
    onClick: () -> Unit,
) {
    val accent = subjectVisual(accentKey).accent
    val darkHeader = Color(0xFF0E5E7A)
    val gradColors = listOf(
        accent.copy(alpha = 0.88f),
        darkHeader,
    )
    Surface(
        onClick = onClick,
        enabled = enabled,
        shape = RoundedCornerShape(18.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
        shadowElevation = 1.5.dp,
        modifier = modifier.fillMaxWidth(),
    ) {
        Column {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(104.dp)
                    .background(Brush.linearGradient(gradColors)),
            ) {
                Canvas(modifier = Modifier.matchParentSize()) {
                    drawCircle(
                        color = Color.White.copy(alpha = 0.09f),
                        radius = size.minDimension * 0.48f,
                        center = Offset(size.width * 0.90f, size.height * 0.16f),
                    )
                    drawCircle(
                        color = Color.White.copy(alpha = 0.06f),
                        radius = size.minDimension * 0.36f,
                        center = Offset(size.width * 0.12f, size.height * 0.88f),
                    )
                }

                if (progressPct == 0) {
                    Surface(
                        shape = CircleShape,
                        color = Color.Black.copy(alpha = 0.24f),
                        modifier = Modifier
                            .align(Alignment.TopEnd)
                            .padding(8.dp),
                    ) {
                        Text(
                            text = "New",
                            style = MaterialTheme.typography.labelSmall.copy(fontSize = 10.5.sp),
                            fontWeight = FontWeight.SemiBold,
                            color = Color.White,
                            modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp),
                        )
                    }
                }

                // Circular progress ring
                Box(
                    modifier = Modifier
                        .align(Alignment.Center)
                        .size(54.dp),
                    contentAlignment = Alignment.Center,
                ) {
                    Canvas(modifier = Modifier.fillMaxSize()) {
                        val stroke = 4.dp.toPx()
                        val inset = stroke / 2f
                        val arcSize = Size(size.width - stroke, size.height - stroke)
                        drawArc(
                            color = Color.White.copy(alpha = 0.28f),
                            startAngle = 0f,
                            sweepAngle = 360f,
                            useCenter = false,
                            topLeft = Offset(inset, inset),
                            size = arcSize,
                            style = Stroke(stroke, cap = StrokeCap.Round),
                        )
                        if (progressPct > 0) {
                            drawArc(
                                color = Color(0xFFEF4444),
                                startAngle = -90f,
                                sweepAngle = (progressPct / 100f) * 360f,
                                useCenter = false,
                                topLeft = Offset(inset, inset),
                                size = arcSize,
                                style = Stroke(stroke, cap = StrokeCap.Round),
                            )
                        }
                    }
                    Text(
                        text = "$progressPct%",
                        style = MaterialTheme.typography.labelMedium.copy(fontSize = 12.sp).tabular(),
                        fontWeight = FontWeight.Bold,
                        color = Color.White,
                    )
                }
            }

            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 12.dp, vertical = 12.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                Text(
                    text = name,
                    style = MaterialTheme.typography.titleSmall.copy(
                        fontSize = 13.5.sp,
                        lineHeight = 18.sp,
                        fontWeight = FontWeight.Bold,
                    ),
                    color = Color(0xFF0F172A),
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis,
                )
                Surface(
                    shape = CircleShape,
                    color = Color(0xFFE7F0F5),
                ) {
                    Text(
                        text = classLabel,
                        style = MaterialTheme.typography.labelSmall.copy(fontSize = 10.5.sp),
                        fontWeight = FontWeight.SemiBold,
                        color = Color(0xFF0B6B8A),
                        modifier = Modifier.padding(horizontal = 9.dp, vertical = 3.dp),
                    )
                }
                if (detail != null) {
                    Text(
                        text = detail,
                        style = MaterialTheme.typography.bodySmall.copy(fontSize = 11.5.sp),
                        color = Color(0xFF64748B),
                    )
                }
                Column(verticalArrangement = Arrangement.spacedBy(5.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Text(
                            text = "$completedChapters/$totalChapters ch",
                            style = MaterialTheme.typography.labelSmall.copy(fontSize = 11.sp).tabular(),
                            color = Color(0xFF64748B),
                        )
                        Text(
                            text = "$progressPct%",
                            style = MaterialTheme.typography.labelSmall.copy(fontSize = 11.sp).tabular(),
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFF0B6B8A),
                        )
                    }
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(3.dp)
                            .clip(CircleShape)
                            .background(Color(0xFFE2E8F0)),
                    ) {
                        if (progressPct > 0) {
                            Box(
                                modifier = Modifier
                                    .fillMaxWidth((progressPct / 100f).coerceIn(0.03f, 1f))
                                    .height(3.dp)
                                    .clip(CircleShape)
                                    .background(Color(0xFF0B6B8A)),
                            )
                        }
                    }
                }
            }
        }
    }
}

/**
 * Web `OfficialSyllabusPanel` — the syllabus card above the unit grid. Topic
 * names are not in the mobile units payload, so unit rows carry the count only
 * (topic lists REPORTED to Worker 2's units endpoint).
 */
@Composable
private fun OfficialSyllabusPanelCard(
    heading: String,
    description: String,
    units: List<com.ravikisan.platform.compose.core.contract.MobileUnitDto>,
    classSlug: String? = null,
    subjectSlug: String = "",
    onOpenUnit: ((unitSlug: String) -> Unit)? = null,
    onOpenTopic: ((unitSlug: String, topicSlug: String) -> Unit)? = null,
) {
    val groups = SyllabusBookClassification.groupUnits(classSlug, subjectSlug, units)
    Card(
        modifier = Modifier.fillMaxWidth(),
        colors = CardDefaults.cardColors(
            containerColor = MaterialTheme.colorScheme.primary.copy(alpha = 0.05f),
        ),
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.primary.copy(alpha = 0.3f)),
    ) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Column {
                Text(heading, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                Spacer(Modifier.height(2.dp))
                Text(description, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
            if (units.isEmpty()) {
                Text(
                    "Official syllabus has not been added for this section yet.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            } else {
                groups.forEach { group ->
                    ClassificationSectionBanner(group)
                    group.units.forEach { ordered ->
                        val unit = ordered.unit
                        val open = onOpenUnit
                        // Same shape as the website's syllabus card: a unit row that
                        // expands to its numbered topic list, each topic a link.
                        var expanded by remember(unit.slug) { mutableStateOf(false) }
                        Column(Modifier.fillMaxWidth()) {
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clickable(enabled = open != null) { expanded = !expanded }
                                    .padding(vertical = 6.dp),
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                Text(
                                    "Unit ${ordered.bookOrder}: ${unit.title}",
                                    style = MaterialTheme.typography.bodyMedium,
                                    fontWeight = FontWeight.SemiBold,
                                    color = MaterialTheme.colorScheme.primary,
                                    modifier = Modifier.weight(1f),
                                    maxLines = 2,
                                    overflow = TextOverflow.Ellipsis,
                                )
                                Text(
                                    if (unit.topics.isNotEmpty()) "${unit.topics.size} topics" else "${unit.topicCount} topics",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                )
                            }
                            if (expanded && unit.topics.isNotEmpty()) {
                                unit.topics.sortedBy { it.order }.forEachIndexed { index, topic ->
                                    Row(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .clickable(enabled = open != null || onOpenTopic != null) {
                                                if (onOpenTopic != null) onOpenTopic(unit.slug, topic.slug) else open?.invoke(unit.slug)
                                            }
                                            .padding(start = 12.dp, top = 3.dp, bottom = 3.dp),
                                    ) {
                                        Text(
                                            "${index + 1}.",
                                            style = MaterialTheme.typography.bodySmall,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                                            modifier = Modifier.padding(end = 8.dp),
                                        )
                                        Text(
                                            topic.title,
                                            style = MaterialTheme.typography.bodySmall,
                                            color = MaterialTheme.colorScheme.onSurface,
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

/** Web unit card: "Unit N" eyebrow badge, title, topic count, footer action. */
@Composable
private fun UnitCard(
    order: Int,
    title: String,
    topics: Int,
    onClick: () -> Unit,
) {
    Card(modifier = Modifier.fillMaxWidth().clickable(onClick = onClick)) {
        Column(Modifier.padding(16.dp)) {
            Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                Text(
                    "Unit $order",
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.primary,
                    modifier = Modifier
                        .background(MaterialTheme.colorScheme.primary.copy(alpha = 0.1f), RoundedCornerShape(100))
                        .padding(horizontal = 10.dp, vertical = 2.dp),
                )
            }
            Spacer(Modifier.height(8.dp))
            Text(title, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
            Spacer(Modifier.height(2.dp))
            Text(
                "$topics Topic${if (topics == 1) "" else "s"}",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            Spacer(Modifier.height(12.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(
                    "Open Unit Chapters & Topics",
                    style = MaterialTheme.typography.labelMedium,
                    fontWeight = FontWeight.SemiBold,
                    color = MaterialTheme.colorScheme.primary,
                )
                Spacer(Modifier.width(4.dp))
                Icon(Icons.AutoMirrored.Filled.ArrowForward, contentDescription = null, modifier = Modifier.size(14.dp), tint = MaterialTheme.colorScheme.primary)
            }
        }
    }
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
    Card(modifier = Modifier.fillMaxWidth()) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
            Text(block.title, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold)
            // Web theory blocks render each note line as a bordered row through
            // MathMarkdown — native keeps the same structure with MathText.
            block.notes.forEach { note ->
                Card(
                    colors = CardDefaults.cardColors(
                        containerColor = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.5f),
                    ),
                ) {
                    MathText(note, modifier = Modifier.fillMaxWidth().padding(horizontal = 12.dp, vertical = 10.dp), style = MaterialTheme.typography.bodySmall)
                }
            }
            block.detail?.let {
                MathText(it, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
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
                    "${section.title} will be added soon",
                    style = MaterialTheme.typography.headlineSmall,
                    fontWeight = FontWeight.ExtraBold,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
                Text(
                    "${section.title} will be added soon for ${section.minTier.label} members. ${section.description}",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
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
    val isGrid = message.contains("subject", ignoreCase = true) || message.contains("curriculum", ignoreCase = true)
    Column(
        Modifier.fillMaxWidth().padding(vertical = 8.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        if (isGrid) {
            RnSubjectGridSkeleton(cardCount = 4)
        } else {
            RnListCardSkeleton(count = 5)
        }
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
@Composable
private fun OpenBookLink(raw: String) {
    val context = LocalContext.current
    TextButton(onClick = {
        val url = raw.trim()
        val uri = android.net.Uri.parse(if (url.startsWith("/") && !url.startsWith("//")) {
            com.ravikisan.platform.compose.core.network.WebSessionCookieSync.WEB_ORIGIN + url
        } else url)
        runCatching {
            require(uri.scheme in setOf("https", "http") && !uri.host.isNullOrEmpty())
            val intent = android.content.Intent(android.content.Intent.ACTION_VIEW, uri)
                .addCategory(android.content.Intent.CATEGORY_BROWSABLE)
            context.startActivity(android.content.Intent.createChooser(intent, "Open book with"))
        }.onFailure {
            android.widget.Toast.makeText(context, "Unable to open this book link", android.widget.Toast.LENGTH_SHORT).show()
        }
    }) { Text("Open ↗", style = MaterialTheme.typography.labelMedium) }
}
