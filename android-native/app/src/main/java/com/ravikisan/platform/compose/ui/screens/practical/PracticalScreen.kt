package com.ravikisan.platform.compose.ui.screens.practical

import com.ravikisan.platform.compose.ui.components.common.RnHeroAndCardsSkeleton
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material3.Card
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import android.content.Context
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ravikisan.platform.compose.ui.components.chat.ChatMarkdown
import com.ravikisan.platform.compose.ui.screens.corpus.CorpusViewModel
import kotlinx.serialization.json.Json
import com.ravikisan.platform.compose.ui.screens.progress.ProgressErrorCard
import com.ravikisan.platform.compose.ui.screens.progress.ProgressLockedCard
import com.ravikisan.platform.compose.ui.screens.progress.ProgressOfflineBanner
import com.ravikisan.platform.compose.ui.screens.progress.ProgressSignInCard
import com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel
import com.ravikisan.platform.compose.ui.screens.study.hasStudyLevel
import com.ravikisan.platform.compose.ui.theme.RnShapes

/**
 * /practical, /practical/{subject} and /practical/{subject}/{experiment} in one
 * native surface, mirroring the website's practical family
 * (`frontend/app/(app)/practical/…`):
 *
 *  • no [subjectSlug]           → the subject grid (hero copy + per-subject cards);
 *  • subject, no experiment     → that subject's units with every experiment;
 *  • subject + experiment slug  → the full NEB practical-record notebook.
 *
 * The payload is the shared `practical-syllabus` corpus. Since the WebView
 * retirement the corpus is ALSO bundled in the APK at `assets/info/practical.json`
 * (written by the same `scripts/build/build-practical-corpus.mjs` from
 * `frontend/lib/practical-syllabus.ts`), so every practical reads offline, in
 * aeroplane mode, with no network call at all; the backend corpus endpoint
 * remains only as a fallback for an unreadable asset.
 */

private val bundledPracticalJson = Json { ignoreUnknownKeys = true }

/** Every practical subject shipped inside the APK (works with the network off). */
fun loadBundledPracticals(context: Context): List<PracticalSubject> = try {
    val text = context.assets.open("info/practical.json").bufferedReader().use { it.readText() }
    practicalSubjects(bundledPracticalJson.parseToJsonElement(text))
} catch (_: Exception) {
    emptyList()
}

@Composable
fun PracticalScreen(
    subjectSlug: String? = null,
    experimentSlugParam: String? = null,
    onBack: () -> Unit = {},
    onSignIn: () -> Unit = {},
    onGoHome: () -> Unit = {},
    onOpenSubject: (String) -> Unit = {},
    onOpenExperiment: (String, String) -> Unit = { _, _ -> },
    /** Opens the experiment's live interactive lab (website surface) in the in-app WebView. */
    onOpenLab: (String, String) -> Unit = { _, _ -> },
    viewModel: CorpusViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    val context = LocalContext.current
    val bundledSubjects = remember { loadBundledPracticals(context) }
    var refreshKey by remember { mutableStateOf(0) }
    LaunchedEffect(refreshKey) { viewModel.open("practical-syllabus", StudyAccessLevel.PLUS) }

    Column(Modifier.fillMaxSize().padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Row(verticalAlignment = androidx.compose.ui.Alignment.CenterVertically) {
            IconButton(onClick = onBack) { Icon(Icons.Filled.ArrowBack, contentDescription = "Back") }
            Text(
                "Practical Manuals",
                style = MaterialTheme.typography.headlineSmall,
                fontWeight = FontWeight.Bold,
                modifier = Modifier.weight(1f),
            )
            IconButton(onClick = { refreshKey++ }, enabled = !state.loading) {
                Icon(Icons.Filled.Refresh, contentDescription = "Refresh")
            }
        }
        when {
            !hasStudyLevel(state.access, state.minLevel) -> {
                if (state.access == StudyAccessLevel.GUEST) {
                    ProgressSignInCard("Sign in to continue", "Sign in to open the practical manuals.", onSignIn)
                } else {
                    ProgressLockedCard("Practical Manuals", "Choose a plan with access to continue.", onGoHome)
                }
            }
            state.loading -> RnHeroAndCardsSkeleton(cardCount = 3)
            state.error != null -> ProgressErrorCard("Library unavailable", state.error ?: "Unknown error") { refreshKey++ }
            bundledSubjects.isNotEmpty() -> {
                // Offline-first: the whole practical corpus ships in the APK, so
                // the manuals render immediately with no network at all.
                PracticalBody(bundledSubjects, subjectSlug, experimentSlugParam, onOpenSubject, onOpenExperiment, onOpenLab)
            }
            else -> {
                if (state.fromCache) ProgressOfflineBanner()
                val subjects = remember(state.data) { state.data?.let(::practicalSubjects).orEmpty() }
                if (subjects.isEmpty()) {
                    ProgressErrorCard("Nothing to show", "This catalog has no readable records.") { refreshKey++ }
                } else {
                    PracticalBody(subjects, subjectSlug, experimentSlugParam, onOpenSubject, onOpenExperiment, onOpenLab)
                }
            }
        }
    }
}

@Composable
private fun PracticalBody(
    subjects: List<PracticalSubject>,
    subjectSlug: String?,
    experimentSlugParam: String?,
    onOpenSubject: (String) -> Unit,
    onOpenExperiment: (String, String) -> Unit,
    onOpenLab: (String, String) -> Unit,
) {
    if (subjectSlug == null) {
        SubjectGrid(subjects, onOpenSubject)
        return
    }
    val subject = subjects.firstOrNull { it.slug == subjectSlug }
    if (subject == null) {
        ProgressErrorCard("Subject not found", "The requested practical subject is not in this catalog.")
        return
    }
    if (experimentSlugParam == null) {
        SubjectDetail(subject, onOpenExperiment = { slug -> onOpenExperiment(subject.slug, slug) })
        return
    }
    val found = subject.units.firstNotNullOfOrNull { unit ->
        unit.experiments.firstOrNull { experimentSlug(it.title) == experimentSlugParam }
            ?.let { unit to it }
    }
    if (found == null) {
        ProgressErrorCard("Experiment not found", "The requested practical experiment is not in this subject.")
    } else {
        PracticalNotebook(found.first, found.second, subject.slug, subject.name, onOpenLab)
    }
}

@Composable
private fun SubjectGrid(subjects: List<PracticalSubject>, onOpenSubject: (String) -> Unit) {
    val total = subjects.sumOf { it.experimentCount }
    LazyColumn(
        contentPadding = PaddingValues(bottom = 24.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        item {
            Text(
                "NEB Class 11 & 12 Practical Laboratory Suite",
                style = MaterialTheme.typography.labelSmall,
                fontWeight = FontWeight.ExtraBold,
                color = MaterialTheme.colorScheme.primary,
            )
            Text(
                "Virtual Science Practicals & Pro Practical Examination Studio",
                style = MaterialTheme.typography.titleLarge,
                fontWeight = FontWeight.Black,
                modifier = Modifier.padding(top = 6.dp),
            )
            Text(
                "Master the complete practical syllabus for Physics, Chemistry and Biology: " +
                    "aims, apparatus, theory, step-by-step procedures, observations, calculations, " +
                    "results and precautions in the official NEB practical-record order.",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                modifier = Modifier.padding(top = 6.dp),
            )
            Text(
                "${subjects.size} subjects · $total experiments",
                style = MaterialTheme.typography.labelMedium,
                fontWeight = FontWeight.SemiBold,
                modifier = Modifier.padding(top = 6.dp),
            )
        }
        items(subjects, key = { it.slug }) { subject ->
            Card(onClick = { onOpenSubject(subject.slug) }, modifier = Modifier.fillMaxWidth(), shape = RnShapes.xl) {
                Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text(
                        "${subject.emoji}  ${subject.name}",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold,
                    )
                    Text(
                        subject.description,
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        maxLines = 3,
                        overflow = TextOverflow.Ellipsis,
                    )
                    Text(
                        "${subject.units.size} units · ${subject.experimentCount} experiments",
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.SemiBold,
                        color = MaterialTheme.colorScheme.primary,
                    )
                    if (subject.labCount > 0) {
                        Text(
                            "⚡ ${subject.labCount} interactive labs",
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.SemiBold,
                            color = MaterialTheme.colorScheme.tertiary,
                        )
                    }
                }
            }
        }
    }
}

/**
 * Every experiment renders its own mind map as a classification tree: the
 * experiment title as the Head card, each notebook section (Aim → Apparatus →
 * Theory → Procedure → Observation → Calculation → Result → Precautions) as a
 * branch and every line inside it as a note card — the same tree style the AI
 * answers use (`ui/components/chat/ClassificationTree.kt`). The tree is derived
 * from the experiment data at render time, so ALL practicals get one with no
 * per-experiment authoring.
 */
internal fun practicalMindmapMarkdown(experiment: PracticalExperiment): String {
    val sb = StringBuilder()
    fun section(title: String, lines: List<String>, numbered: Boolean = false) {
        val clean = lines.map { it.trim() }.filter { it.isNotEmpty() }
        if (clean.isEmpty()) return
        sb.append("## ").append(title).append('\n')
        clean.forEachIndexed { index, line ->
            sb.append(if (numbered) "${index + 1}. " else "- ").append(line).append('\n')
        }
        sb.append('\n')
    }
    section("Aim", listOf(experiment.aim))
    section("Apparatus & Chemicals", experiment.requirement)
    section("Theory", experiment.theory)
    section("Procedure", experiment.procedure, numbered = true)
    section("Observation", experiment.observation)
    section("Calculation", experiment.calculation)
    section("Result", listOfNotNull(experiment.result.takeIf(String::isNotBlank)))
    section("Precautions", experiment.precautions)
    return sb.toString()
}

/** Subject overview tree: every unit as a branch, every experiment as a note. */
internal fun subjectMindmapMarkdown(subject: PracticalSubject): String {
    val sb = StringBuilder()
    subject.units.forEach { unit ->
        sb.append("## ").append(unit.title).append(" (").append(gradeLabel(unit.grade)).append(")\n")
        unit.experiments.forEach { sb.append("- ").append(it.title).append('\n') }
        sb.append('\n')
    }
    return sb.toString()
}

@Composable
private fun SubjectDetail(subject: PracticalSubject, onOpenExperiment: (String) -> Unit) {
    // The website's four-tab subject surface: Interactive Visual Studio (the
    // subject's simulator workbench, science subjects only, default tab),
    // Complete Practical Experiments, Viva Voce Mastery and the Observation
    // & Graph Tool — all ported natively (PracticalStudio*.kt / PracticalViva.kt /
    // PracticalObservationEngine.kt).
    val hasStudio = subject.slug in setOf("physics", "chemistry", "biology")
    var activeTab by rememberSaveable(subject.slug) {
        mutableStateOf(if (hasStudio) "studio" else "experiments")
    }
    var query by remember(subject.slug) { mutableStateOf("") }
    var gradeFilter by remember(subject.slug) { mutableStateOf<String?>(null) }
    var showMindMap by rememberSaveable(subject.slug) { mutableStateOf(false) }
    val grades = subject.units.map { it.grade }.filter { it.isNotBlank() }.distinct()
    val units = subject.units
        .filter { gradeFilter == null || it.grade == gradeFilter }
        .map { unit ->
            unit to unit.experiments.filter { experiment ->
                query.isBlank() ||
                    listOf(experiment.title, experiment.aim).any { it.contains(query, ignoreCase = true) }
            }
        }
        .filter { it.second.isNotEmpty() }

    LazyColumn(
        contentPadding = PaddingValues(bottom = 24.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        item {
            Text("${subject.emoji}  ${subject.name}", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
            Text(subject.description, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
        item(key = "tabs") {
            Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                if (hasStudio) {
                    FilterChip(
                        selected = activeTab == "studio",
                        onClick = { activeTab = "studio" },
                        label = { Text("⚡ Visual Studio") },
                    )
                }
                FilterChip(
                    selected = activeTab == "experiments",
                    onClick = { activeTab = "experiments" },
                    label = { Text("📓 Experiments") },
                )
                FilterChip(
                    selected = activeTab == "viva",
                    onClick = { activeTab = "viva" },
                    label = { Text("🏅 Viva Voce") },
                )
                FilterChip(
                    selected = activeTab == "graph",
                    onClick = { activeTab = "graph" },
                    label = { Text("📊 Graph Tool") },
                )
            }
        }
        if (activeTab == "studio") {
            item(key = "studio") {
                when (subject.slug) {
                    "physics" -> PhysicsPracticalStudio()
                    "chemistry" -> ChemistryPracticalStudio()
                    "biology" -> BiologyPracticalStudio()
                    else -> {}
                }
            }
        }
        if (activeTab == "viva") {
            item(key = "viva") { PracticalVivaVoce(subject.slug) }
        }
        if (activeTab == "graph") {
            item(key = "graph") { PracticalObservationEngine(subject.slug) }
        }
        if (activeTab == "experiments") {
            item {
                OutlinedTextField(
                value = query,
                onValueChange = { query = it },
                modifier = Modifier.fillMaxWidth(),
                singleLine = true,
                placeholder = { Text("Search title or aim") },
            )
            }
            item {
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                FilterChip(
                    selected = !showMindMap,
                    onClick = { showMindMap = false },
                    label = { Text("Units & Experiments") },
                )
                FilterChip(
                    selected = showMindMap,
                    onClick = { showMindMap = true },
                    label = { Text("🕸 Mind Map") },
                )
            }
            }
        if (activeTab == "experiments" && showMindMap) {
            item(key = "subject-mindmap") {
                ChatMarkdown(
                    subjectMindmapMarkdown(subject),
                    modifier = Modifier.fillMaxWidth(),
                    classificationTree = true,
                    treeTitle = "${subject.emoji} ${subject.name}",
                )
            }
        }
        if (activeTab == "experiments" && !showMindMap && grades.size > 1) {
            item {
                Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    FilterChip(selected = gradeFilter == null, onClick = { gradeFilter = null }, label = { Text("All") })
                    grades.forEach { grade ->
                        FilterChip(
                            selected = gradeFilter == grade,
                            onClick = { gradeFilter = if (gradeFilter == grade) null else grade },
                            label = { Text(gradeLabel(grade)) },
                        )
                    }
                }
            }
        }
        if (activeTab == "experiments" && !showMindMap) {
        units.forEach { (unit, experiments) ->
            item(key = "unit:${unit.id}") {
                Text(
                    unit.title,
                    style = MaterialTheme.typography.titleSmall,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.primary,
                    modifier = Modifier.padding(top = 8.dp),
                )
                Text(gradeLabel(unit.grade), style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
            items(experiments, key = { "exp:${unit.id}:${it.title}" }) { experiment ->
                Card(
                    onClick = { onOpenExperiment(experimentSlug(experiment.title)) },
                    modifier = Modifier.fillMaxWidth(),
                    shape = RnShapes.lg,
                ) {
                    Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(3.dp)) {
                        Text(experiment.title, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold)
                        Text(
                            experiment.aim,
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            maxLines = 2,
                            overflow = TextOverflow.Ellipsis,
                        )
                        if (experiment.lab != null) {
                            Text(
                                "⚡ Interactive lab",
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.SemiBold,
                                color = MaterialTheme.colorScheme.tertiary,
                            )
                        }
                    }
                }
            }
        }
        if (units.isEmpty()) {
            item {
                Text(
                    "No experiments match your search.",
                    modifier = Modifier.padding(24.dp),
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }
        }
        } // activeTab == "experiments"
    }
}

@Composable
private fun PracticalNotebook(
    unit: PracticalUnit,
    experiment: PracticalExperiment,
    subjectSlug: String,
    subjectName: String,
    onOpenLab: (String, String) -> Unit,
) {
    // Practical record and mind map are two separate views of the same experiment.
    var showMindMap by rememberSaveable(unit.id, experiment.title) { mutableStateOf(false) }
    LazyColumn(
        contentPadding = PaddingValues(bottom = 32.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            Text(
                "OFFICIAL PRACTICAL RECORD NOTEBOOK FORMAT",
                style = MaterialTheme.typography.labelSmall,
                fontWeight = FontWeight.ExtraBold,
                color = MaterialTheme.colorScheme.primary,
            )
            Text(
                experiment.title,
                style = MaterialTheme.typography.titleLarge,
                fontWeight = FontWeight.Bold,
            )
            Text(
                "$subjectName Practical Blueprint · ${unit.title} · ${gradeLabel(unit.grade)}",
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                FilterChip(
                    selected = !showMindMap,
                    onClick = { showMindMap = false },
                    label = { Text("📓 Notebook") },
                )
                FilterChip(
                    selected = showMindMap,
                    onClick = { showMindMap = true },
                    label = { Text("🕸 Mind Map") },
                )
            }
        }
        if (showMindMap) {
            // The classification tree: Head = experiment, branches = notebook sections.
            item(key = "experiment-mindmap") {
                ChatMarkdown(
                    practicalMindmapMarkdown(experiment),
                    modifier = Modifier.fillMaxWidth(),
                    classificationTree = true,
                    treeTitle = experiment.title,
                )
            }
            return@LazyColumn
        }
        experiment.lab?.let { lab ->
            item(key = "lab-card") {
                Card(modifier = Modifier.fillMaxWidth(), shape = RnShapes.lg) {
                    Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(5.dp)) {
                        Text(
                            "⚡ INTERACTIVE LAB · " +
                                if (lab.mode == "observation") "RECORD SHEET" else "LIVE CALCULATION",
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.ExtraBold,
                            color = MaterialTheme.colorScheme.primary,
                        )
                        Text(lab.title, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold)
                        Text(lab.goal, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        if (lab.instrument.isNotBlank()) {
                            Text(lab.instrument, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                        if (lab.formula.isNotBlank()) {
                            Text(lab.formula, style = MaterialTheme.typography.bodySmall, fontWeight = FontWeight.Medium)
                        }
                        lab.tips.forEach { tip ->
                            Text("• $tip", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                        TextButton(onClick = { onOpenLab(subjectSlug, experimentSlug(experiment.title)) }) {
                            Text("Open the live lab →")
                        }
                    }
                }
            }
        }
        item { NotebookSection("1. Aim / Objective", listOf(experiment.aim)) }
        if (experiment.requirement.isNotEmpty()) item { NotebookSection("2. Apparatus & Chemicals Required", experiment.requirement, bullet = true) }
        if (experiment.theory.isNotEmpty()) item { NotebookSection("3. Principle & Theory", experiment.theory) }
        if (experiment.procedure.isNotEmpty()) item { NotebookSection("4. Step-by-Step Procedure", experiment.procedure, numbered = true) }
        if (experiment.observation.isNotEmpty()) item { NotebookSection("5. Observations & Record Data", experiment.observation, bullet = true) }
        if (experiment.calculation.isNotEmpty()) item { NotebookSection("6. Calculations & Error Analysis", experiment.calculation, bullet = true) }
        if (experiment.result.isNotBlank()) item { NotebookSection("7. Final Result & Conclusion", listOf(experiment.result)) }
        if (experiment.precautions.isNotEmpty()) item { NotebookSection("8. Precautions & Sources of Error", experiment.precautions, bullet = true) }
    }
}

@Composable
private fun NotebookSection(title: String, lines: List<String>, bullet: Boolean = false, numbered: Boolean = false) {
    Card(modifier = Modifier.fillMaxWidth(), shape = RnShapes.lg) {
        Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(5.dp)) {
            Text(title, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.primary)
            lines.forEachIndexed { index, line ->
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    if (bullet || numbered) {
                        Text(
                            if (numbered) "${index + 1}." else "•",
                            style = MaterialTheme.typography.bodySmall,
                            fontWeight = FontWeight.SemiBold,
                        )
                    }
                    Text(line, style = MaterialTheme.typography.bodyMedium)
                }
            }
        }
    }
}
