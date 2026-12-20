package com.ravikisan.platform.compose.ui.screens.practicehistory

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Card
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.data.session.SessionStore
import com.ravikisan.platform.compose.ui.screens.practicehistory.local.PracticeAttempt
import com.ravikisan.platform.compose.ui.screens.practicehistory.local.PracticeLogStore
import com.ravikisan.platform.compose.ui.screens.practicehistory.local.parsePracticeLog
import com.ravikisan.platform.compose.ui.screens.progress.ProgressHeader
import com.ravikisan.platform.compose.ui.screens.progress.ProgressLockedCard
import com.ravikisan.platform.compose.ui.screens.progress.quizHistoryDate
import com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel
import com.ravikisan.platform.compose.ui.screens.study.hasStudyLevel
import com.ravikisan.platform.compose.ui.screens.study.studyAccessLevelFor
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

/**
 * Mistake bank — every question answered WRONG in a practice set on this
 * device, with the question, the chosen (wrong) option, the correct answer and
 * its explanation. Derived from the same account-scoped practice log as
 * PracticeHistoryScreen (`PracticeLogStore`), newest attempt first, deduped by
 * prompt so a repeated question shows once.
 */
data class MistakeEntry(
    val prompt: String,
    val topic: String,
    val chosen: String,
    val answer: String,
    val explanation: String,
    val subjectLabel: String,
    val createdAt: String,
)

/** Flatten wrong review items across attempts (newest first, one per prompt). */
fun buildMistakeEntries(attempts: List<PracticeAttempt>): List<MistakeEntry> {
    val seen = mutableSetOf<String>()
    val entries = mutableListOf<MistakeEntry>()
    for (attempt in attempts) {
        for (item in attempt.review) {
            if (item.correct) continue
            val prompt = item.prompt.trim()
            if (prompt.isEmpty() || !seen.add(prompt)) continue
            entries += MistakeEntry(
                prompt = prompt,
                topic = item.topic.ifBlank { attempt.topic.orEmpty() },
                chosen = item.chosen,
                answer = item.answer,
                explanation = item.explanation,
                subjectLabel = attempt.subjectLabel.ifBlank { attempt.subjectSlug },
                createdAt = attempt.createdAt,
            )
        }
    }
    return entries
}

data class MistakeBankUiState(
    val access: StudyAccessLevel = StudyAccessLevel.GUEST,
    val loading: Boolean = true,
    val entries: List<MistakeEntry> = emptyList(),
)

@HiltViewModel
class MistakeBankViewModel @Inject constructor(
    private val store: PracticeLogStore,
    private val session: SessionStore,
) : ViewModel() {
    private val _state = MutableStateFlow(MistakeBankUiState())
    val state: StateFlow<MistakeBankUiState> = _state.asStateFlow()

    init {
        val access = studyAccessLevelFor(session.getUser())
        _state.value = _state.value.copy(access = access, loading = hasStudyLevel(access, StudyAccessLevel.PLUS))
        if (hasStudyLevel(access, StudyAccessLevel.PLUS)) refresh()
    }

    fun refresh() {
        viewModelScope.launch {
            _state.value = _state.value.copy(
                loading = false,
                entries = buildMistakeEntries(parsePracticeLog(store.readRaw())),
            )
        }
    }
}

@Composable
private fun MistakeCard(entry: MistakeEntry) {
    Card(modifier = Modifier.fillMaxWidth()) {
        Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
            Text(
                listOfNotNull(
                    entry.subjectLabel.ifBlank { null },
                    entry.topic.ifBlank { null },
                    quizHistoryDate(entry.createdAt),
                ).joinToString(" · "),
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            Text(entry.prompt, style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.SemiBold)
            Text(
                if (entry.chosen.isBlank()) "You did not answer this question" else "Your answer: ${entry.chosen}",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.error,
            )
            Text(
                "Correct answer: ${entry.answer}",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.primary,
            )
            entry.explanation.takeIf { it.isNotBlank() }?.let {
                Text(it, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
        }
    }
}

@Composable
fun MistakeBankScreen(
    onGoHome: () -> Unit = {},
    onStartPractice: () -> Unit = {},
    viewModel: MistakeBankViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsState()
    LazyColumn(
        modifier = Modifier.fillMaxSize().padding(horizontal = 16.dp),
        contentPadding = PaddingValues(vertical = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            ProgressHeader(
                "Mistake bank",
                "Every question you answered wrong in a practice set on this device, with the correct answer and its explanation.",
            )
        }
        if (!hasStudyLevel(state.access, StudyAccessLevel.PLUS)) {
            item { ProgressLockedCard("Mistake bank", "The mistake bank is available for Plus members. Review your saved practice results.", onGoHome) }
            return@LazyColumn
        }
        if (state.loading) item { Text("Loading mistakes…", style = MaterialTheme.typography.bodySmall) }
        if (!state.loading && state.entries.isEmpty()) {
            item {
                Card(modifier = Modifier.fillMaxWidth()) {
                    Column(Modifier.padding(24.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text("No mistakes recorded yet", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
                        Text("Finish a practice set: every wrong answer lands here with the correct answer and explanation.", style = MaterialTheme.typography.bodySmall)
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            TextButton(onClick = onStartPractice) { Text("Start practising") }
                            TextButton(onClick = viewModel::refresh) { Text("Refresh") }
                        }
                    }
                }
            }
        }
        if (state.entries.isNotEmpty()) {
            item {
                Text(
                    "${state.entries.size} to revisit",
                    style = MaterialTheme.typography.titleSmall,
                    fontWeight = FontWeight.Bold,
                )
            }
        }
        items(state.entries, key = { it.prompt }) { entry -> MistakeCard(entry) }
    }
}
