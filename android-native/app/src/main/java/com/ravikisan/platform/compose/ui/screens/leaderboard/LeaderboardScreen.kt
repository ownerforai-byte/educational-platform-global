package com.ravikisan.platform.compose.ui.screens.leaderboard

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
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.core.contract.MobileLeaderboardData
import com.ravikisan.platform.compose.core.contract.MobileXpPoint
import com.ravikisan.platform.compose.data.repository.ProgressRepository
import com.ravikisan.platform.compose.data.session.SessionStore
import com.ravikisan.platform.compose.ui.screens.progress.ProgressChip
import com.ravikisan.platform.compose.ui.screens.progress.ProgressErrorCard
import com.ravikisan.platform.compose.ui.screens.progress.ProgressHeader
import com.ravikisan.platform.compose.ui.screens.progress.ProgressLockedCard
import com.ravikisan.platform.compose.ui.screens.progress.ProgressOfflineBanner
import com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel
import com.ravikisan.platform.compose.ui.screens.study.hasStudyLevel
import com.ravikisan.platform.compose.ui.screens.study.studyAccessLevelFor
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

enum class XpTrendDirection { NEUTRAL, ACCELERATED, CONSTANT, DECELERATED }

fun classifyXpTrend(previousXp: Int, xp: Int): XpTrendDirection {
    if (previousXp < 0) return XpTrendDirection.NEUTRAL
    val change = xp - previousXp
    val band = Math.max(1, Math.round(previousXp * 0.1).toInt())
    return when {
        change > band -> XpTrendDirection.ACCELERATED
        change < -band -> XpTrendDirection.DECELERATED
        else -> XpTrendDirection.CONSTANT
    }
}

data class LeaderboardUiState(
    val access: StudyAccessLevel = StudyAccessLevel.GUEST,
    val loading: Boolean = true,
    val fromCache: Boolean = false,
    val error: String? = null,
    val range: String = "all",
    val data: MobileLeaderboardData? = null,
    val trend: List<MobileXpPoint> = emptyList(),
)

@HiltViewModel
class LeaderboardViewModel @Inject constructor(
    private val repository: ProgressRepository,
    private val session: SessionStore,
) : ViewModel() {
    private val _state = MutableStateFlow(LeaderboardUiState())
    val state: StateFlow<LeaderboardUiState> = _state.asStateFlow()

    init {
        val access = studyAccessLevelFor(session.getUser())
        _state.value = _state.value.copy(access = access, loading = hasStudyLevel(access, StudyAccessLevel.PLUS))
        if (hasStudyLevel(access, StudyAccessLevel.PLUS)) refresh()
    }

    fun setRange(range: String) {
        if (range == _state.value.range) return
        _state.value = _state.value.copy(range = range, loading = true, data = null, error = null)
        refresh()
    }

    fun refresh() {
        viewModelScope.launch {
            _state.value = _state.value.copy(loading = true, error = null)
            val board = repository.loadLeaderboard(_state.value.range)
            val trend = repository.loadXpTrend()
            val data = when (board) {
                is ProgressRepository.Result.Fresh ->
                    (board.payload as ProgressRepository.Payload.Leaderboard).data
                is ProgressRepository.Result.Cached ->
                    (board.payload as ProgressRepository.Payload.Leaderboard).data
                is ProgressRepository.Result.Unavailable -> null
            }
            val points = when (trend) {
                is ProgressRepository.Result.Fresh ->
                    (trend.payload as ProgressRepository.Payload.XpTrend).data.points
                is ProgressRepository.Result.Cached ->
                    (trend.payload as ProgressRepository.Payload.XpTrend).data.points
                is ProgressRepository.Result.Unavailable -> emptyList()
            }
            _state.value = _state.value.copy(
                loading = false,
                fromCache = board is ProgressRepository.Result.Cached,
                data = data,
                trend = points,
                error = if (board is ProgressRepository.Result.Unavailable) board.message else null,
            )
        }
    }
}

@Composable
private fun InfoCard(title: String, lines: List<Pair<String, String>>) {
    Card(modifier = Modifier.fillMaxWidth()) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text(title, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
            for ((label, value) in lines) {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text(label, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    Text(value, style = MaterialTheme.typography.bodySmall, fontWeight = FontWeight.SemiBold)
                }
            }
        }
    }
}

@Composable
private fun RankingCard(data: MobileLeaderboardData) {
    Card(modifier = Modifier.fillMaxWidth()) {
        Column(Modifier.padding(12.dp)) {
            for ((index, entry) in data.entries.withIndex()) {
                if (index > 0) HorizontalDivider()
                Row(
                    Modifier.fillMaxWidth().padding(vertical = 12.dp),
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Text("#${entry.rank}", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                    Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(3.dp)) {
                        Text(
                            entry.name.ifBlank { "Student" } + if (entry.isYou) " (you)" else "",
                            style = MaterialTheme.typography.bodyMedium,
                            fontWeight = FontWeight.SemiBold,
                        )
                        Text("${entry.accuracy}% accuracy · ${entry.sets} sets", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                    Text("${entry.xp} XP", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                }
            }
            if (data.entries.isEmpty()) {
                Text("No ranked students yet. Finish a scored set to appear.", Modifier.padding(12.dp), style = MaterialTheme.typography.bodyMedium)
            }
        }
    }
}

@Composable
private fun TrendCard(points: List<MobileXpPoint>) {
    InfoCard(
        "XP trend",
        buildList {
            if (points.isEmpty()) add("Status" to "No XP history yet")
            val recent = points.takeLast(8)
            recent.forEachIndexed { index, point ->
                val previous = recent.getOrNull(index - 1)
                val direction = previous?.let { classifyXpTrend(it.xp, point.xp) } ?: XpTrendDirection.NEUTRAL
                add(point.date to "${point.xp} XP · ${point.sets} sets · ${direction.name.lowercase()}")
            }
        },
    )
}

@Composable
fun LeaderboardScreen(
    onGoHome: () -> Unit = {},
    viewModel: LeaderboardViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsState()
    LaunchedEffect(state.range, state.access) {
        if (hasStudyLevel(state.access, StudyAccessLevel.PLUS)) {
            while (true) {
                delay(30_000)
                viewModel.refresh()
            }
        }
    }
    LazyColumn(
        modifier = Modifier.fillMaxSize().padding(horizontal = 16.dp),
        contentPadding = PaddingValues(vertical = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item { ProgressHeader("Leaderboard", "Anonymous masked names, ranked from scored practice sets.") }
        if (!hasStudyLevel(state.access, StudyAccessLevel.PLUS)) {
            item { ProgressLockedCard("Leaderboard", "Plus", "Upgrade to compare your practice progress.", onGoHome) }
            return@LazyColumn
        }
        item {
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                listOf("week" to "This week", "month" to "This month", "all" to "All time").forEach { (range, label) ->
                    ProgressChip(label, state.range == range) { viewModel.setRange(range) }
                }
            }
        }
        if (state.fromCache) item { ProgressOfflineBanner() }
        state.error?.let { item { ProgressErrorCard("Leaderboard could not load", it, viewModel::refresh) } }
        if (state.loading) item { CircularProgressIndicator(Modifier.padding(16.dp)) }
        val data = state.data
        if (!state.loading && data != null && state.error == null) {
            if (!data.migrated || !data.formatKnown) {
                item {
                    Card(modifier = Modifier.fillMaxWidth()) {
                        Text("The ranking is temporarily unavailable because older scored sets could not be migrated.", Modifier.padding(16.dp), style = MaterialTheme.typography.bodySmall)
                    }
                }
            }
            data.you?.let { you ->
                item {
                    InfoCard(
                        "Your position",
                        listOf(
                            "Rank" to "#${you.rank}",
                            "XP" to you.xp.toString(),
                            "Accuracy" to "${you.accuracy}%",
                            "Correct answers" to "${you.correct}",
                            "Scored sets" to you.sets.toString(),
                        ),
                    )
                }
            }
            item { RankingCard(data) }
            item {
                InfoCard(
                    "XP earning rule",
                    listOf(
                        "Correct choice" to "+${data.rule.correctChoice} XP",
                        "Attempted wrong choice" to "+${data.rule.wrongChoice} XP",
                        "Writing question" to "up to +${data.rule.writingPerQuestion} XP",
                        "80%+ bonus" to "+${data.rule.bonus.at80} XP",
                        "60%+ bonus" to "+${data.rule.bonus.at60} XP",
                        "40%+ bonus" to "+${data.rule.bonus.at40} XP",
                    ),
                )
            }
            item {
                InfoCard(
                    "Cohort summary",
                    listOf(
                        "Students" to data.cohort.students.toString(),
                        "Median XP" to data.cohort.medianXp.toString(),
                        "Median accuracy" to "${data.cohort.medianAccuracy}%",
                        "Your XP percentile" to (data.cohort.yourXpPercentile?.let { "Outscored $it%" } ?: "Not available"),
                    ),
                )
            }
            item { TrendCard(state.trend) }
            item { TextButton(onClick = viewModel::refresh) { Text("Refresh") } }
        }
    }
}
