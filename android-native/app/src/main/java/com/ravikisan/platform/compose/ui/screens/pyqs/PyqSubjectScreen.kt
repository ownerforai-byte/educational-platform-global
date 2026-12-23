package com.ravikisan.platform.compose.ui.screens.pyqs

import com.ravikisan.platform.compose.ui.components.common.RnListCardSkeleton
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FilterChip
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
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
import com.ravikisan.platform.compose.ui.components.reader.MathText
import com.ravikisan.platform.compose.ui.screens.progress.ProgressErrorCard
import com.ravikisan.platform.compose.ui.screens.progress.ProgressLockedCard
import com.ravikisan.platform.compose.ui.screens.progress.ProgressSignInCard
import com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel
import com.ravikisan.platform.compose.ui.screens.study.hasStudyLevel

/** Native counterpart of the website's `class-11-notes/[subject]/theory` page. */
@Composable
fun PyqSubjectScreen(
    classSlug: String,
    subjectSlug: String,
    onBack: () -> Unit,
    onSignIn: () -> Unit,
    onGoHome: () -> Unit,
    onNavigatePath: (String) -> Unit = {},
    modifier: Modifier = Modifier,
    viewModel: PyqsViewModel = hiltViewModel(),
) {
    val state by viewModel.subject.collectAsStateWithLifecycle()
    var studio by rememberSaveable(classSlug, subjectSlug) { mutableStateOf<String?>(null) }
    if (studio != null) {
        androidx.activity.compose.BackHandler { studio = null }
        PaperStudio(studio.orEmpty(), { studio = null }, modifier)
        return
    }
    val bank = state.bank
    LaunchedEffect(classSlug, subjectSlug) { viewModel.openSubject(classSlug, subjectSlug) }

    Column(
        modifier = modifier.fillMaxSize().padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Row {
            TextButton(onClick = onBack) { Text("Back") }
            if (hasStudyLevel(state.access, StudyAccessLevel.PLUS)) {
                TextButton(onClick = { studio = "/pyqs?grade=$classSlug&subject=$subjectSlug" }) { Text("Exam practice") }
            }
        }
        when {
            !hasStudyLevel(state.access, StudyAccessLevel.PLUS) -> {
                if (state.access == StudyAccessLevel.GUEST) {
                    ProgressSignInCard(
                        "Sign in to continue",
                        "Sign in to open theory and past questions.",
                        onSignIn,
                    )
                } else {
                    ProgressLockedCard(
                        "Theory & PYQs",
                        "Choose a plan with access to continue.",
                        onGoHome,
                    )
                }
            }
            state.loading -> RnListCardSkeleton(count = 5)
            state.error != null -> ProgressErrorCard(
                "Bank unavailable",
                state.error ?: "Unable to load this subject bank.",
            ) { viewModel.openSubject(classSlug, subjectSlug) }
            bank == null -> {
                Text(
                    text = "${state.subjectName.ifEmpty { "Subject" }} — Theory & PYQs",
                    style = MaterialTheme.typography.headlineSmall,
                    fontWeight = FontWeight.Bold,
                )
                Text(
                    text = "No PYQ bank is published for this subject yet.",
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
            else -> SubjectBank(
                bank = bank,
                solve = { row -> studio = "/pyqs?grade=$classSlug&subject=$subjectSlug&year=${row.year}&item=${row.id}&solve=1" },
                subjectName = state.subjectName,
                subjectSlug = subjectSlug,
                basePath = "/$classSlug/$subjectSlug",
                onNavigatePath = onNavigatePath,
            )
        }
    }
}

@Composable
private fun ColumnScope.SubjectBank(
    bank: SubjectPyqBank,
    solve: (PaperItem) -> Unit,
    subjectName: String,
    subjectSlug: String,
    basePath: String,
    onNavigatePath: (String) -> Unit,
) {
    var expandedYears by rememberSaveable(subjectName) { mutableStateOf(emptyList<Int>()) }
    LazyColumn(
        modifier = Modifier.weight(1f),
        contentPadding = PaddingValues(bottom = 24.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text(
                    text = "${subjectName.ifEmpty { "Subject" }} — Theory & PYQs",
                    style = MaterialTheme.typography.headlineSmall,
                    fontWeight = FontWeight.Bold,
                )
                val years = bank.pyqs.size.takeIf { it > 0 } ?: 10
                Text(
                    text = "Unit-by-unit theory summaries followed by the last $years years of board-style previous year questions with worked solutions.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }
        item { SubjectSectionNav(basePath, subjectSlug, onNavigatePath) }
        item { SectionHeading("Theory") }
        if (bank.theory.isEmpty()) {
            item {
                Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text("Theory coming soon", style = MaterialTheme.typography.titleSmall)
                    Text(
                        "Hand-written theory notes for this subject will appear here once published.",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }
        } else {
            items(bank.theory) { block -> TheoryCard(block) }
        }
        item { SectionHeading("Previous Year Questions") }
        item {
            Text(
                "Questions are ordered by year, newest first. Expand a year to read the questions, then each question to reveal its step-by-step solution.",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
        if (bank.pyqs.isEmpty()) {
            item {
                Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text("No PYQs yet", style = MaterialTheme.typography.titleSmall)
                    Text(
                        "Year-wise previous year questions for this subject will appear here once published.",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }
        }
        bank.pyqs.forEach { year ->
            val expanded = expandedYears.contains(year.year)
            item(key = "year-${year.year}") {
                YearCard(
                    year = year,
                    expanded = expanded,
                    onToggle = {
                        expandedYears = if (expanded) {
                            expandedYears - year.year
                        } else {
                            expandedYears + year.year
                        }
                    },
                )
            }
            if (expanded) {
                itemsIndexed(
                    year.questions,
                    key = { index, _ -> "question-${year.year}-$index" },
                ) { index, question ->
                    ExpandableQuestion(index + 1, question) { solve(PaperItem(year.year, index + 1, question)) }
                }
            }
        }
        if (bank.drills.isNotEmpty()) {
            item {
                SectionHeading(
                    if (bank.drills.any { it.kind == "practical" }) "Concept drills & practicals"
                    else "Concept drills",
                )
            }
            items(bank.drills, key = { it.id }) { drill -> DrillCard(drill) }
        }
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                TextButton(onClick = { onNavigatePath("$basePath/chapters") }) {
                    Text("Browse chapters →")
                }
                TextButton(onClick = { onNavigatePath("$basePath/syllabus") }) {
                    Text("View syllabus →")
                }
            }
        }
        item { Spacer(Modifier.height(8.dp)) }
    }
}

@Composable
private fun SubjectSectionNav(
    basePath: String,
    subjectSlug: String,
    onNavigatePath: (String) -> Unit,
) {
    val science = subjectSlug in setOf("physics", "chemistry", "biology")
    val practicalLabel = if (science) {
        "${subjectSlug.replaceFirstChar { it.uppercase() }} Practicals"
    } else {
        "Practical Labs"
    }
    LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        item {
            FilterChip(
                selected = false,
                onClick = { onNavigatePath("$basePath/syllabus") },
                label = { Text("Syllabus") },
            )
        }
        item {
            FilterChip(
                selected = false,
                onClick = { onNavigatePath("$basePath/chapters") },
                label = { Text("Chapters") },
            )
        }
        item {
            FilterChip(
                selected = true,
                onClick = {},
                label = { Text("Theory & PYQs") },
            )
        }
        item {
            FilterChip(
                selected = false,
                onClick = { onNavigatePath("$basePath/mindmap") },
                label = { Text("Mind Maps") },
            )
        }
        item {
            FilterChip(
                selected = false,
                onClick = {
                    onNavigatePath(if (science) "/practical/$subjectSlug" else "/practical")
                },
                label = { Text(practicalLabel) },
            )
        }
    }
}

@Composable
private fun SectionHeading(text: String) {
    Row(
        modifier = Modifier.fillMaxWidth().padding(top = 8.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        androidx.compose.material3.HorizontalDivider(Modifier.weight(1f), color = MaterialTheme.colorScheme.outlineVariant)
        Text(text, style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
        androidx.compose.material3.HorizontalDivider(Modifier.weight(1f), color = MaterialTheme.colorScheme.outlineVariant)
    }
}

@Composable
private fun TheoryCard(block: TheoryBlock) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant),
    ) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
            Text(block.title, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold)
            block.notes.forEach { note ->
                MathText("• $note", style = MaterialTheme.typography.bodySmall)
            }
            block.detail?.let {
                MathText(
                    it,
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }
    }
}

@Composable
private fun YearCard(
    year: PyqYear,
    expanded: Boolean,
    onToggle: () -> Unit,
) {
    Card(
        modifier = Modifier.fillMaxWidth().clickable(onClick = onToggle),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.55f)),
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 12.dp, vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            androidx.compose.material3.Surface(
                shape = MaterialTheme.shapes.small,
                color = MaterialTheme.colorScheme.primary,
                contentColor = MaterialTheme.colorScheme.onPrimary,
            ) {
                Text(
                    text = year.year.toString(),
                    style = MaterialTheme.typography.labelLarge,
                    fontWeight = FontWeight.Bold,
                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 8.dp),
                )
            }
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(
                    text = year.title,
                    style = MaterialTheme.typography.titleSmall,
                    fontWeight = FontWeight.SemiBold,
                )
                val unitCount = year.units.size
                Text(
                    text = buildString {
                        append("${year.questions.size} question${if (year.questions.size == 1) "" else "s"}")
                        append(" · $unitCount unit${if (unitCount == 1) "" else "s"}")
                        append(" · ${year.examSource ?: "NEB"}")
                    },
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
            Text(
                text = if (expanded) "Collapse" else "Expand",
                style = MaterialTheme.typography.labelSmall,
                fontWeight = FontWeight.SemiBold,
                color = MaterialTheme.colorScheme.primary,
            )
        }
    }
}

@Composable
private fun ExpandableQuestion(index: Int, q: PyqQuestion, solve: () -> Unit) {
    var open by rememberSaveable(q.question) { mutableStateOf(false) }
    Card(
        modifier = Modifier.fillMaxWidth(),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface.copy(alpha = 0.72f)),
        elevation = CardDefaults.cardElevation(defaultElevation = 0.dp),
    ) {
        Column {
            Column(Modifier.clickable { open = !open }.padding(horizontal = 14.dp, vertical = 12.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        androidx.compose.material3.Surface(
                            shape = androidx.compose.foundation.shape.CircleShape,
                            color = MaterialTheme.colorScheme.primary.copy(alpha = 0.12f),
                        ) {
                            Text(
                                text = index.toString(),
                                style = MaterialTheme.typography.labelMedium,
                                fontWeight = FontWeight.Bold,
                                color = MaterialTheme.colorScheme.primary,
                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 5.dp),
                            )
                        }
                        q.marks?.let {
                            androidx.compose.material3.Surface(
                                shape = androidx.compose.foundation.shape.CircleShape,
                                color = MaterialTheme.colorScheme.surfaceVariant,
                            ) {
                                Text(
                                    text = "$it mark${if (it.toString() == "1") "" else "s"}",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                                )
                            }
                        }
                        Spacer(Modifier.weight(1f))
                        Text(
                            text = if (open) "Hide" else "Show",
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.SemiBold,
                            color = MaterialTheme.colorScheme.primary,
                        )
                    }
                    MathText(
                        q.question,
                        style = MaterialTheme.typography.bodyMedium,
                        modifier = Modifier.padding(top = 8.dp),
                    )
                }
            AnimatedVisibility(visible = open) {
                Column(
                    Modifier
                        .fillMaxWidth()
                        .background(MaterialTheme.colorScheme.primary.copy(alpha = 0.05f))
                        .padding(horizontal = 14.dp, vertical = 12.dp),
                ) {
                    q.solution?.takeIf { it.isNotBlank() }?.let {
                        MathText(it, style = MaterialTheme.typography.bodyMedium)
                    } ?: TextButton(onClick = solve) { Text("Solve with AI") }
                }
            }
        }
    }
}

@Composable
private fun DrillCard(drill: ConceptDrill) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant),
    ) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(
                    text = if (drill.kind == "practical") "Practical" else "Concept",
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.primary,
                    modifier = Modifier.padding(end = 8.dp),
                )
                drill.concept?.let {
                    Text(it, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
            }
            MathText(drill.question, style = MaterialTheme.typography.bodyMedium)
            drill.solution?.let {
                MathText(
                    it,
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }
    }
}
