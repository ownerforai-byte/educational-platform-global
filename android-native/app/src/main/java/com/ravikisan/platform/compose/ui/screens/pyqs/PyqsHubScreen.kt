package com.ravikisan.platform.compose.ui.screens.pyqs

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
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
import com.ravikisan.platform.compose.ui.screens.progress.ProgressErrorCard
import com.ravikisan.platform.compose.ui.screens.progress.ProgressLockedCard
import com.ravikisan.platform.compose.ui.screens.progress.ProgressSignInCard
import com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel
import com.ravikisan.platform.compose.ui.screens.study.hasStudyLevel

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
) {
    val state by viewModel.hub.collectAsStateWithLifecycle()
    LaunchedEffect(Unit) { viewModel.openHub() }

    Column(
        modifier = modifier.fillMaxSize().padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        TextButton(onClick = onBack) { Text("Back") }
        Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(
                text = "Previous Year Questions",
                style = MaterialTheme.typography.headlineSmall,
                fontWeight = FontWeight.Bold,
            )
            Text(
                text = "Real NEB papers for Class 11 across every subject. Each paper is grouped by exam year, tagged with the syllabus unit it came from, and every question carries a full worked solution. Deep Thoughts: an exam paper is not just a test — it is the clearest picture of what the board believes a student must know.",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
        when {
            !hasStudyLevel(state.access, StudyAccessLevel.PLUS) -> {
                if (state.access == StudyAccessLevel.GUEST) {
                    ProgressSignInCard(
                        "Sign in to continue",
                        "Available to Plus members and above.",
                        onSignIn,
                    )
                } else {
                    ProgressLockedCard(
                        "Previous Year Questions",
                        "Plus",
                        "Choose a plan with access to continue.",
                        onGoHome,
                    )
                }
            }
            state.loading -> CircularProgressIndicator()
            state.error != null -> ProgressErrorCard(
                "Bank unavailable",
                state.error ?: "Unable to load the PYQ bank.",
            ) { viewModel.openHub() }
            else -> {
                val totalQuestions = state.subjects.sumOf { it.questionCount }
                val subjectsWithPapers = state.subjects.count { it.questionCount > 0 }
                Text(
                    text = "$totalQuestions questions · ${state.subjects.size} subjects · $subjectsWithPapers with papers · 10 yrs",
                    style = MaterialTheme.typography.labelMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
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
private fun PyqSubjectCard(subject: PyqSubjectSummary, onClick: () -> Unit) {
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
            Text(
                text = subject.subjectName,
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.SemiBold,
            )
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
