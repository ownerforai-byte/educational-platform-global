package com.ravikisan.platform.compose.ui.screens.practice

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
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.ravikisan.platform.compose.ui.components.ads.CeeSetAdGate
import com.ravikisan.platform.compose.ui.components.reader.MathText

/**
 * Practice hub — REAL data (`GET /api/mobile/practice` +
 * `GET /api/practice/exams/:slug`): lists the live exam catalog with Room
 * offline fallback, previews a set's questions inline, and launches the
 * scored runner at `quiz/{quizId}`.
 */
@Composable
fun PracticeHubScreen(
    onStartQuiz: (quizId: String) -> Unit = {},
    viewModel: PracticeViewModel = hiltViewModel(),
) {
    val context = LocalContext.current
    val state by viewModel.state.collectAsState()
    val selectedSetId by viewModel.selectedSetId.collectAsState()

    androidx.compose.runtime.LaunchedEffect(Unit) { viewModel.loadCatalog() }

    val selectedSet = state.sets.firstOrNull { it.id == selectedSetId }

    when {
        state.error != null -> ErrorPane(message = state.error.orEmpty(), onRetry = viewModel::loadCatalog)
        selectedSet != null -> SetPreview(
            set = selectedSet,
            questions = state.previewQuestions,
            previewLoading = state.previewLoading,
            onBack = viewModel::closeSet,
            onStartQuiz = {
                CeeSetAdGate.showOpeningAdOnce(context) {
                    onStartQuiz(selectedSet.id)
                }
            },
        )
        else -> SetList(
            sets = state.sets,
            loading = state.loading,
            fromCache = state.fromCache,
            onOpenSet = { setId ->
                CeeSetAdGate.showOpeningAdOnce(context) {
                    viewModel.openSet(setId)
                }
            },
        )
    }
}

@Composable
private fun ErrorPane(message: String, onRetry: () -> Unit) {
    Column(
        modifier = Modifier.fillMaxSize().padding(32.dp),
        verticalArrangement = Arrangement.Center,
    ) {
        Text(message, style = MaterialTheme.typography.titleMedium)
        Spacer(Modifier.height(8.dp))
        Button(onClick = onRetry) { Text("Retry") }
    }
}

@Composable
private fun SetList(sets: List<PracticeSet>, loading: Boolean, fromCache: Boolean, onOpenSet: (String) -> Unit) {
    Column(Modifier.fillMaxSize()) {
        Column(Modifier.padding(horizontal = 16.dp, vertical = 12.dp)) {
            Text("CEE Sets", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
            Text(
                if (loading) "Loading exam catalog…"
                else if (fromCache) "Offline — showing saved catalog"
                else "Mock exam sets — synced from the server",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
        LazyColumn(
            modifier = Modifier.fillMaxSize(),
            contentPadding = PaddingValues(horizontal = 16.dp, vertical = 8.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            items(sets, key = { it.id }) { set ->
                Card(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clickable(onClick = { onOpenSet(set.id) }),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                    elevation = CardDefaults.cardElevation(defaultElevation = 1.dp),
                ) {
                    Row(
                        modifier = Modifier.padding(16.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Column(Modifier.weight(1f)) {
                            Text(set.title, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
                            Spacer(Modifier.height(2.dp))
                            Text(
                                "${set.questionCount} questions · ${set.durationMin} min",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                        }
                        Icon(
                            Icons.AutoMirrored.Filled.ArrowForward,
                            contentDescription = null,
                            tint = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun SetPreview(
    set: PracticeSet,
    questions: List<PracticeQuestion>,
    previewLoading: Boolean,
    onBack: () -> Unit,
    onStartQuiz: () -> Unit,
) {
    var showExplanations by remember(set.id) { mutableStateOf(false) }
    var toggledIds by remember(set.id) { mutableStateOf(setOf<String>()) }
    val context = LocalContext.current
    val adSession = remember(set.id) { CeeSetAdGate.CeeSetAdSession() }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            Row(verticalAlignment = Alignment.CenterVertically) {
                IconButton(onClick = onBack) {
                    Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back")
                }
                Spacer(Modifier.width(4.dp))
                Column {
                    Text(set.title, style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                    Text(
                        "${set.durationMin} min · ${set.questionCount} questions",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }
        }
        item {
            Row(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Button(onClick = onStartQuiz, enabled = questions.isNotEmpty()) {
                    Text(if (previewLoading) "Loading questions…" else "Start scored attempt")
                }
                FilterChip(
                    selected = showExplanations,
                    onClick = {
                        showExplanations = !showExplanations
                        toggledIds = emptySet()
                    },
                    label = { Text("Show Explanations") },
                )
            }
        }
        itemsIndexed(questions, key = { _, question -> question.id }) { idx, question ->
            val reveal = if (showExplanations) question.id !in toggledIds else question.id in toggledIds
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .clickable {
                        if (reveal) {
                            toggledIds = if (showExplanations) toggledIds + question.id else toggledIds - question.id
                        } else {
                            adSession.onExplanationClicked(context, idx + 1) {
                                toggledIds = if (showExplanations) toggledIds - question.id else toggledIds + question.id
                            }
                        }
                    },
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                elevation = CardDefaults.cardElevation(defaultElevation = 1.dp),
            ) {
                Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    MathText(
                        text = question.stem,
                        style = MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.Medium),
                    )
                    question.options.forEachIndexed { index, option ->
                        val isCorrect = reveal && index == question.answerIndex
                        MathText(
                            text = "${'A' + index}. $option",
                            style = MaterialTheme.typography.bodySmall.copy(
                                fontWeight = if (isCorrect) FontWeight.Bold else FontWeight.Normal,
                                color = if (isCorrect) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurfaceVariant,
                            ),
                        )
                    }
                    TextButton(
                        onClick = {
                            if (reveal) {
                                toggledIds = if (showExplanations) toggledIds + question.id else toggledIds - question.id
                            } else {
                                adSession.onExplanationClicked(context, idx + 1) {
                                    toggledIds = if (showExplanations) toggledIds - question.id else toggledIds + question.id
                                }
                            }
                        },
                        contentPadding = PaddingValues(0.dp),
                    ) {
                        Text(if (reveal) "Hide Explanation" else "Show Answer & Explanation")
                    }
                    if (reveal) {
                        val answerLetter = ('A' + question.answerIndex)
                        val answerText = question.options.getOrNull(question.answerIndex).orEmpty()
                        Surface(
                            color = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.35f),
                            shape = RoundedCornerShape(10.dp),
                            modifier = Modifier.fillMaxWidth(),
                        ) {
                            Column(
                                modifier = Modifier.padding(12.dp),
                                verticalArrangement = Arrangement.spacedBy(4.dp),
                            ) {
                                MathText(
                                    text = "Answer: $answerLetter. $answerText",
                                    style = MaterialTheme.typography.bodySmall.copy(fontWeight = FontWeight.SemiBold),
                                )
                                question.explanation?.takeIf { it.isNotBlank() }?.let { explanation ->
                                    MathText(
                                        text = explanation,
                                        style = MaterialTheme.typography.bodySmall,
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
