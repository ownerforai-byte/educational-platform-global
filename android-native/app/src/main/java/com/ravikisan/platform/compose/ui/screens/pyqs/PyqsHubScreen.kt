package com.ravikisan.platform.compose.ui.screens.pyqs

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ravikisan.platform.compose.ui.components.common.RnSubjectGridSkeleton
import com.ravikisan.platform.compose.ui.screens.progress.ProgressErrorCard
import com.ravikisan.platform.compose.ui.screens.progress.ProgressLockedCard
import com.ravikisan.platform.compose.ui.screens.progress.ProgressSignInCard
import com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel
import com.ravikisan.platform.compose.ui.screens.study.hasStudyLevel
import com.ravikisan.platform.compose.ui.theme.subjectVisual

/** Native counterpart of the website's Class 11 `/pyqs` subject hub. */
@Composable
fun PyqsHubScreen(
    onOpenSubject: (classSlug: String, subjectSlug: String) -> Unit,
    onBack: () -> Unit,
    onSignIn: () -> Unit,
    onGoHome: () -> Unit,
    onOpenPractice: () -> Unit,
    modifier: Modifier = Modifier,
    viewModel: PyqsViewModel = hiltViewModel(),
    target: String = "",
    openTool: (String) -> Unit = {},
) {
    val classic = androidx.compose.runtime.saveable.rememberSaveable { androidx.compose.runtime.mutableStateOf(false) }
    if (!classic.value) {
        Column(modifier.fillMaxSize()) {
            PaperStudio(target, onBack, Modifier.weight(1f))
            LazyRow {
                items(listOf("Bookmarks" to "bookmarks", "Progress" to "progress", "Mistakes" to "practice/mistakes",
                    "Flashcards" to "srs", "Community" to "community", "Search" to "search")) { (label, path) ->
                    TextButton(onClick = { openTool(path) }) { Text(label) }
                }
                item { TextButton(onClick = { classic.value = true }) { Text("Theory library") } }
                item { TextButton(onClick = onOpenPractice) { Text("Quiz practice") } }
            }
        }
        return
    }
    val state by viewModel.hub.collectAsStateWithLifecycle()
    LaunchedEffect(Unit) { viewModel.openHub() }

    Column(
        modifier = modifier.fillMaxSize().padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        TextButton(onClick = { classic.value = false }) { Text("Exam practice") }
        Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(
                text = "Previous Year Questions",
                style = MaterialTheme.typography.headlineSmall,
                fontWeight = FontWeight.Bold,
            )
            Text(
                text = "Explore Class 11 theory and worked examples by subject.",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
        when {
            !hasStudyLevel(state.access, StudyAccessLevel.PLUS) -> {
                if (state.access == StudyAccessLevel.GUEST) {
                    ProgressSignInCard(
                        "Sign in to continue",
                        "Sign in to open past-year questions.",
                        onSignIn,
                    )
                } else {
                    ProgressLockedCard(
                        "Previous Year Questions",
                        "Choose a plan with access to continue.",
                        onGoHome,
                    )
                }
            }
            state.loading -> RnSubjectGridSkeleton(cardCount = 4)
            state.error != null -> ProgressErrorCard(
                "Bank unavailable",
                state.error ?: "Unable to load the PYQ bank.",
            ) { viewModel.openHub() }
            else -> {
                val totalQuestions = state.subjects.sumOf { it.questionCount }
                val subjectsWithPapers = state.subjects.count { it.questionCount > 0 }
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    PyqTotal("Questions", totalQuestions.toString(), Modifier.weight(1f))
                    PyqTotal("Subjects covered", "$subjectsWithPapers / ${state.subjects.size}", Modifier.weight(1f))
                    PyqTotal("Window shown", "10 yrs", Modifier.weight(1f))
                }
                LazyColumn(
                    modifier = Modifier.weight(1f),
                    contentPadding = PaddingValues(bottom = 24.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    if (state.subjects.isEmpty()) {
                        item {
                            Text(
                                "No PYQ banks are published yet.",
                                style = MaterialTheme.typography.bodyMedium,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                        }
                    }
                    items(state.subjects, key = { "${it.classSlug}:${it.subjectSlug}" }) { subject ->
                        PyqSubjectCard(subject = subject, onClick = {
                            onOpenSubject(subject.classSlug, subject.subjectSlug)
                        })
                    }
                    item {
                        Card(
                            modifier = Modifier.fillMaxWidth(),
                            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant),
                        ) {
                            Column(
                                modifier = Modifier.padding(16.dp),
                                verticalArrangement = Arrangement.spacedBy(8.dp),
                            ) {
                                Text(
                                    "Looking for generated practice sets?",
                                    style = MaterialTheme.typography.titleMedium,
                                    fontWeight = FontWeight.SemiBold,
                                )
                                Text(
                                    "This bank is the real past-paper archive. For freshly generated quizzes built from the same bank, use the Practice Quiz Bank instead.",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                )
                                Button(onClick = onOpenPractice) { Text("Practice Quiz Bank") }
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun PyqTotal(label: String, value: String, modifier: Modifier = Modifier) {
    Card(
        modifier = modifier,
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
    ) {
        Column(Modifier.padding(10.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(label, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            Text(value, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
        }
    }
}

@Composable
private fun PyqSubjectCard(subject: PyqSubjectSummary, onClick: () -> Unit) {
    val visual = subjectVisual(subject.subjectSlug)
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant),
    ) {
        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(6.dp),
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = androidx.compose.ui.Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                Text(visual.glyph, style = MaterialTheme.typography.headlineSmall)
                Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text(
                        text = subject.subjectName,
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.SemiBold,
                    )
                    if (subject.questionCount > 0 && subject.newestYear != null && subject.oldestYear != null) {
                        Surface(shape = MaterialTheme.shapes.small, color = visual.accent.copy(alpha = 0.14f)) {
                            Text(
                                text = if (subject.oldestYear == subject.newestYear) "${subject.newestYear}"
                                else "${subject.oldestYear}–${subject.newestYear}",
                                style = MaterialTheme.typography.labelSmall,
                                color = visual.accent,
                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp),
                            )
                        }
                    }
                }
            }
            val years = if (subject.newestYear != null && subject.oldestYear != null) {
                if (subject.newestYear == subject.oldestYear) "${subject.newestYear}"
                else "${subject.oldestYear}–${subject.newestYear}"
            } else {
                null
            }
            Text(
                text = buildString {
                    if (subject.questionCount == 0) {
                        append("No questions indexed yet")
                    } else {
                        append("${subject.questionCount} questions")
                        append(" · ${subject.yearCount} year${if (subject.yearCount == 1) "" else "s"}")
                        append(" · ${subject.unitCount} unit${if (subject.unitCount == 1) "" else "s"}")
                        years?.let { append(" · $it") }
                    }
                },
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            if (subject.description.isNotBlank()) {
                Text(
                    text = subject.description,
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
            if (subject.papers.isNotEmpty()) {
                Text(
                    text = "Papers in this bank",
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.SemiBold,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
                LazyRow(
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    items(subject.papers, key = { it.year }) { paper ->
                        Surface(
                            shape = MaterialTheme.shapes.small,
                            color = MaterialTheme.colorScheme.surface,
                        ) {
                            Text(
                                text = "${paper.year} · ${paper.questionCount}",
                                style = MaterialTheme.typography.labelSmall,
                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                            )
                        }
                    }
                }
            }
        }
    }
}
