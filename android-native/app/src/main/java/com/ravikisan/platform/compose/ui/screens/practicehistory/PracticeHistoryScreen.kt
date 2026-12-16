package com.ravikisan.platform.compose.ui.screens.practicehistory

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Card
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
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

data class PracticeHistoryUiState(
    val access: StudyAccessLevel = StudyAccessLevel.GUEST,
    val loading: Boolean = true,
    val attempts: List<PracticeAttempt> = emptyList(),
    val selected: PracticeAttempt? = null,
)

@HiltViewModel
class PracticeHistoryViewModel @Inject constructor(
    private val store: PracticeLogStore,
    private val session: SessionStore,
) : ViewModel() {
    private val _state = MutableStateFlow(PracticeHistoryUiState())
    val state: StateFlow<PracticeHistoryUiState> = _state.asStateFlow()

    init {
        val access = studyAccessLevelFor(session.getUser())
        _state.value = _state.value.copy(access = access, loading = hasStudyLevel(access, StudyAccessLevel.PLUS))
        if (hasStudyLevel(access, StudyAccessLevel.PLUS)) refresh()
    }

    fun refresh() {
        viewModelScope.launch {
            _state.value = _state.value.copy(loading = true)
            _state.value = _state.value.copy(
                loading = false,
                attempts = parsePracticeLog(store.readRaw()),
            )
        }
    }

    fun open(attempt: PracticeAttempt) {
        _state.value = _state.value.copy(selected = attempt)
    }

    fun closeDetail() {
        _state.value = _state.value.copy(selected = null)
    }
}

@Composable
private fun AttemptRow(attempt: PracticeAttempt, onClick: () -> Unit) {
    Row(
        Modifier.fillMaxWidth()
            .clip(RoundedCornerShape(12.dp))
            .clickable(onClick = onClick)
            .padding(14.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(
                attempt.subjectLabel.ifBlank { attempt.subjectSlug.ifBlank { "Practice set" } },
                style = MaterialTheme.typography.titleSmall,
                fontWeight = FontWeight.SemiBold,
            )
            Text(
                listOfNotNull(
                    if (attempt.mode == "mcq") "Multiple choice" else "Writing",
                    if (attempt.timed) "Timed" else "Untimed",
                    quizHistoryDate(attempt.createdAt),
                    attempt.topic,
                    attempt.difficulty,
                ).joinToString(" · "),
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            Text(
                "${attempt.correct}/${attempt.answered} correct · ${attempt.scorePct}% · ${attempt.xp} XP",
                style = MaterialTheme.typography.bodySmall,
            )
        }
        Text(">", style = MaterialTheme.typography.titleMedium, color = MaterialTheme.colorScheme.primary)
    }
}

@Composable
private fun AttemptDetail(
    attempt: PracticeAttempt,
    onClose: () -> Unit,
    onPracticeAgain: () -> Unit,
) {
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Card(modifier = Modifier.fillMaxWidth()) {
            Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("Practice result", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                Text(attempt.subjectLabel.ifBlank { attempt.subjectSlug }, style = MaterialTheme.typography.bodyMedium)
                Text("${attempt.correct}/${attempt.answered} correct · ${attempt.scorePct}% · ${attempt.xp} XP", style = MaterialTheme.typography.bodyMedium)
                Text(quizHistoryDate(attempt.createdAt), style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    TextButton(onClick = onClose) { Text("Back to history") }
                    TextButton(onClick = onPracticeAgain) { Text("Practice this again") }
                }
            }
        }
        val missed = attempt.review.filterNot { it.correct }
        Text(
            if (missed.isEmpty()) "Nothing to revisit" else "${missed.size} to revisit",
            style = MaterialTheme.typography.titleSmall,
            fontWeight = FontWeight.Bold,
        )
        for (item in if (missed.isEmpty()) attempt.review else missed) {
            Card(modifier = Modifier.fillMaxWidth()) {
                Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text(
                        item.topic,
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                    Text(item.prompt, style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.SemiBold)
                    Text(
                        if (item.chosen.isBlank()) "You did not answer this question" else "You chose: ${item.chosen}",
                        style = MaterialTheme.typography.bodySmall,
                        color = if (item.correct) MaterialTheme.colorScheme.onSurfaceVariant else MaterialTheme.colorScheme.error,
                    )
                    Text("Answer: ${item.answer}", style = MaterialTheme.typography.bodySmall)
                    item.explanation.takeIf { it.isNotBlank() }?.let {
                        Text(it, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
            }
        }
    }
}

@Composable
fun PracticeHistoryScreen(
    onGoHome: () -> Unit = {},
    onPracticeAgain: (PracticeAttempt) -> Unit = {},
    onStartPractice: () -> Unit = {},
    viewModel: PracticeHistoryViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsState()
    LazyColumn(
        modifier = Modifier.fillMaxSize().padding(horizontal = 16.dp),
        contentPadding = PaddingValues(vertical = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            ProgressHeader(
                "Practice history",
                "Every completed set is saved on this device, newest first. Open one to review the questions you missed.",
            )
        }
        if (!hasStudyLevel(state.access, StudyAccessLevel.PLUS)) {
            item { ProgressLockedCard("Practice history", "Practice history will be added soon for Plus members. Review your saved practice results.", onGoHome) }
            return@LazyColumn
        }
        val selected = state.selected
        if (selected != null) {
            item { AttemptDetail(selected, viewModel::closeDetail) { onPracticeAgain(selected) } }
            return@LazyColumn
        }
        if (state.loading) item { Text("Loading practice history…", style = MaterialTheme.typography.bodySmall) }
        if (!state.loading && state.attempts.isEmpty()) {
            item {
                Card(modifier = Modifier.fillMaxWidth()) {
                    Column(Modifier.padding(24.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text("No scored sets on this device yet", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
                        Text("Finish a practice set and its result will be saved here for review.", style = MaterialTheme.typography.bodySmall)
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            TextButton(onClick = onStartPractice) { Text("Start practising") }
                            TextButton(onClick = viewModel::refresh) { Text("Refresh") }
                        }
                    }
                }
            }
        }
        items(state.attempts, key = { it.id }) { attempt ->
            Card(modifier = Modifier.fillMaxWidth()) { AttemptRow(attempt) { viewModel.open(attempt) } }
        }
    }
}
