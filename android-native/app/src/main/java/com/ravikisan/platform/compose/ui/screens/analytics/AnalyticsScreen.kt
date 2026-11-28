package com.ravikisan.platform.compose.ui.screens.analytics

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Card
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.core.contract.MobileCohortSummary
import com.ravikisan.platform.compose.core.contract.MobileLeaderboardData
import com.ravikisan.platform.compose.core.contract.MobileQuizHistoryRow
import com.ravikisan.platform.compose.core.logic.AccuracyBucket
import com.ravikisan.platform.compose.core.logic.ProgressEntryLite
import com.ravikisan.platform.compose.core.logic.QuizRowLite
import com.ravikisan.platform.compose.core.logic.UnitCompletion
import com.ravikisan.platform.compose.core.logic.WeekPoint
import com.ravikisan.platform.compose.core.logic.accuracyBySubject
import com.ravikisan.platform.compose.core.logic.accuracyByTopic
import com.ravikisan.platform.compose.core.logic.completionByUnit
import com.ravikisan.platform.compose.core.logic.dailyStudyActivity
import com.ravikisan.platform.compose.core.logic.overallAccuracy
import com.ravikisan.platform.compose.core.logic.weeklyTrend
import com.ravikisan.platform.compose.data.repository.ProgressRepository
import com.ravikisan.platform.compose.data.repository.toQuizRowLite
import com.ravikisan.platform.compose.data.session.SessionStore
import com.ravikisan.platform.compose.ui.screens.progress.ProgressErrorCard
import com.ravikisan.platform.compose.ui.screens.progress.ProgressHeader
import com.ravikisan.platform.compose.ui.screens.progress.ProgressLockedCard
import com.ravikisan.platform.compose.ui.screens.progress.ProgressMiniBar
import com.ravikisan.platform.compose.ui.screens.progress.ProgressOfflineBanner
import com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel
import com.ravikisan.platform.compose.ui.screens.study.hasStudyLevel
import com.ravikisan.platform.compose.ui.screens.study.studyAccessLevelFor
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import java.time.LocalDate
import java.time.ZoneOffset
import javax.inject.Inject

data class AnalyticsUiState(
    val access: StudyAccessLevel = StudyAccessLevel.GUEST,
    val loading: Boolean = true,
    val fromCache: Boolean = false,
    val error: String? = null,
    val entries: List<ProgressEntryLite> = emptyList(),
    val rows: List<QuizRowLite> = emptyList(),
    val cohort: MobileCohortSummary? = null,
)

@HiltViewModel
class AnalyticsViewModel @Inject constructor(
    private val repository: ProgressRepository,
    private val session: SessionStore,
) : ViewModel() {
    private val _state = MutableStateFlow(AnalyticsUiState())
    val state: StateFlow<AnalyticsUiState> = _state.asStateFlow()

    init {
        val access = studyAccessLevelFor(session.getUser())
        _state.value = _state.value.copy(access = access, loading = !hasStudyLevel(access, StudyAccessLevel.PRO))
        if (hasStudyLevel(access, StudyAccessLevel.PRO)) refresh()
    }

    fun refresh() {
        viewModelScope.launch {
            _state.value = _state.value.copy(loading = true, error = null)
            when (val progress = repository.loadProgress()) {
                is ProgressRepository.Result.Unavailable -> {
                    _state.value = _state.value.copy(loading = false, error = progress.message)
                }
                is ProgressRepository.Result.Fresh -> applyProgress(progress.payload as ProgressRepository.Payload.Progress, false)
                is ProgressRepository.Result.Cached -> applyProgress(progress.payload as ProgressRepository.Payload.Progress, true)
            }
        }
    }

    private suspend fun applyProgress(
        progress: ProgressRepository.Payload.Progress,
        fromCache: Boolean,
    ) {
        val rows = repository.walkQuizRows()
            ?: when (val cached = repository.loadQuizHistory(limit = 50)) {
                is ProgressRepository.Result.Fresh ->
                    (cached.payload as ProgressRepository.Payload.QuizHistoryPage).page.items
                is ProgressRepository.Result.Cached ->
                    (cached.payload as ProgressRepository.Payload.QuizHistoryPage).page.items
                is ProgressRepository.Result.Unavailable -> emptyList()
            }
        val quizRows = rows.map { it.toQuizRowLite() }
        val cohort = when (val board = repository.loadLeaderboard("all")) {
            is ProgressRepository.Result.Fresh ->
                (board.payload as ProgressRepository.Payload.Leaderboard).data.cohort
            is ProgressRepository.Result.Cached ->
                (board.payload as ProgressRepository.Payload.Leaderboard).data.cohort
            is ProgressRepository.Result.Unavailable -> null
        }
        _state.value = _state.value.copy(
            loading = false,
            fromCache = fromCache,
            entries = progress.entries,
            rows = quizRows,
            cohort = cohort,
        )
    }
}

@Composable
private fun SectionCard(title: String, content: @Composable ColumnScope.() -> Unit) {
    Card(modifier = Modifier.fillMaxWidth()) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Text(title, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
            content()
        }
    }
}

@Composable
private fun MetricRow(label: String, value: String) {
    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
        Text(label, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
        Text(value, style = MaterialTheme.typography.bodySmall, fontWeight = FontWeight.SemiBold)
    }
}

@Composable
private fun AccuracyRows(items: List<AccuracyBucket>) {
    if (items.isEmpty()) {
        Text("No scored sets yet.", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
    for (item in items) {
        Column(verticalArrangement = Arrangement.spacedBy(5.dp)) {
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                Text(item.label, style = MaterialTheme.typography.bodySmall, modifier = Modifier.weight(1f))
                Text("${item.accuracy}% · ${item.quizzes} sets", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
            ProgressMiniBar(item.accuracy)
        }
    }
}

@Composable
private fun UnitRows(items: List<UnitCompletion>) {
    if (items.isEmpty()) {
        Text("No topic progress yet.", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
    for (item in items) {
        Column(verticalArrangement = Arrangement.spacedBy(5.dp)) {
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                Text(item.label, style = MaterialTheme.typography.bodySmall, modifier = Modifier.weight(1f))
                Text("${item.completed}/${item.total}", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
            ProgressMiniBar(item.percent)
        }
    }
}

@Composable
private fun WeekRows(items: List<WeekPoint>) {
    if (items.isEmpty()) {
        Text("No active weeks yet.", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
    for (item in items.takeLast(8)) {
        MetricRow(item.week, "${item.quizzes} sets · ${item.accuracy}% · ${item.topicsCompleted} topics")
    }
}

@Composable
private fun CohortCard(cohort: MobileCohortSummary?) {
    SectionCard("Cohort comparison") {
        Text(
            "Anonymous by design — medians and your percentile only, never another student's data.",
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
        if (cohort == null || cohort.students == 0) {
            Text("No scored sets across the platform yet.", style = MaterialTheme.typography.bodySmall)
        } else {
            MetricRow("Students with scored sets", cohort.students.toString())
            MetricRow("Cohort median", "${cohort.medianXp} XP · ${cohort.medianAccuracy}% accuracy")
            cohort.yourXpPercentile?.let { MetricRow("Your percentile", "Outscored $it%") }
        }
    }
}

@Composable
fun AnalyticsScreen(
    onGoHome: () -> Unit = {},
    viewModel: AnalyticsViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsState()
    LazyColumn(
        modifier = Modifier.fillMaxSize().padding(horizontal = 16.dp),
        contentPadding = PaddingValues(vertical = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item { ProgressHeader("Analytics", "Understand your accuracy, study activity and topic completion.") }
        if (!hasStudyLevel(state.access, StudyAccessLevel.PRO)) {
            item {
                ProgressLockedCard(
                    "Analytics", "Pro",
                    "Upgrade to see your complete learning analytics.",
                    onGoHome,
                )
            }
            return@LazyColumn
        }
        if (state.fromCache) item { ProgressOfflineBanner() }
        state.error?.let { item { ProgressErrorCard("Analytics could not load", it, viewModel::refresh) } }
        if (state.loading) item { CircularProgressIndicator(Modifier.padding(16.dp)) }
        if (!state.loading && state.error == null) {
            val overall = overallAccuracy(state.rows)
            val daily = dailyStudyActivity(state.rows, state.entries, today = LocalDate.now(ZoneOffset.UTC))
            item {
                SectionCard("Overall accuracy") {
                    Text("${overall.accuracy}%", style = MaterialTheme.typography.displaySmall, fontWeight = FontWeight.Bold)
                    MetricRow("Scored sets", overall.quizzes.toString())
                    MetricRow("Questions answered", overall.answered.toString())
                }
            }
            item {
                SectionCard("14-day study activity") {
                    Row(
                        Modifier.fillMaxWidth().height(92.dp),
                        horizontalArrangement = Arrangement.spacedBy(4.dp),
                        verticalAlignment = Alignment.Bottom,
                    ) {
                        val maxPoints = daily.maxOfOrNull { it.points }?.coerceAtLeast(1) ?: 1
                        for (day in daily) {
                            Box(
                                Modifier.weight(1f).fillMaxHeight()
                                    .clip(RoundedCornerShape(3.dp)),
                                contentAlignment = Alignment.BottomCenter,
                            ) {
                                Box(
                                    Modifier.fillMaxWidth()
                                        .height((day.points * 84 / maxPoints).coerceAtLeast(2).dp)
                                        .clip(RoundedCornerShape(3.dp))
                                        .background(MaterialTheme.colorScheme.primary),
                                )
                            }
                        }
                    }
                    MetricRow("Active days", daily.count { it.points > 0 }.toString())
                    MetricRow("Topics completed", daily.sumOf { it.topicsCompleted }.toString())
                }
            }
            item { SectionCard("Accuracy by subject — weakest first") { AccuracyRows(accuracyBySubject(state.rows)) } }
            item { SectionCard("Weakest quiz topics") { AccuracyRows(accuracyByTopic(state.rows).take(8)) } }
            item { SectionCard("Completed-topic progress by unit") { UnitRows(completionByUnit(state.entries)) } }
            item { SectionCard("Weekly trend") { WeekRows(weeklyTrend(state.rows, state.entries)) } }
            item { CohortCard(state.cohort) }
        }
    }
}
