package com.ravikisan.platform.compose.ui.screens.analytics

import com.ravikisan.platform.compose.ui.components.common.RnStatsAndChartSkeleton
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Card
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.HorizontalDivider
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
import com.ravikisan.platform.compose.core.contract.MobileLeaderboardYou
import com.ravikisan.platform.compose.core.contract.MobileQuizHistoryRow
import com.ravikisan.platform.compose.core.logic.AccuracyBucket
import com.ravikisan.platform.compose.core.logic.DayStudyPoint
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
import com.ravikisan.platform.compose.ui.screens.progress.ProgressOfflineBanner
import com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel
import com.ravikisan.platform.compose.ui.screens.study.hasStudyLevel
import com.ravikisan.platform.compose.ui.screens.study.studyAccessLevelFor
import com.ravikisan.platform.compose.ui.theme.tabular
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
    val you: MobileLeaderboardYou? = null,
    val migrated: Boolean = true,
    val quizFailed: Boolean = false,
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
        // Web getQuizHistory(): only a hard failure is "could not be loaded";
        // an empty list is the honest "no scored quizzes yet" state.
        val walked = repository.walkQuizRows()
        val rows = walked
            ?: when (val cached = repository.loadQuizHistory(limit = 50)) {
                is ProgressRepository.Result.Fresh ->
                    (cached.payload as ProgressRepository.Payload.QuizHistoryPage).page.items
                is ProgressRepository.Result.Cached ->
                    (cached.payload as ProgressRepository.Payload.QuizHistoryPage).page.items
                is ProgressRepository.Result.Unavailable -> emptyList()
            }
        val quizRows = rows.map { it.toQuizRowLite() }
        val board = when (val result = repository.loadLeaderboard("all")) {
            is ProgressRepository.Result.Fresh ->
                (result.payload as ProgressRepository.Payload.Leaderboard).data
            is ProgressRepository.Result.Cached ->
                (result.payload as ProgressRepository.Payload.Leaderboard).data
            is ProgressRepository.Result.Unavailable -> null
        }
        _state.value = _state.value.copy(
            loading = false,
            fromCache = fromCache,
            entries = progress.entries,
            rows = quizRows,
            cohort = board?.cohort,
            you = board?.you,
            migrated = board?.migrated ?: true,
            quizFailed = walked == null,
        )
    }
}

@Composable
private fun SectionCard(
    title: String,
    description: String? = null,
    content: @Composable ColumnScope.() -> Unit,
) {
    Card(modifier = Modifier.fillMaxWidth()) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Text(title, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
            if (description != null) {
                Text(description, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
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

/**
 * The web `Bar`: `h-2 w-full rounded bg-muted` with a primary fill — the
 * taller analytics bar (the 6dp mini bar lives in ProgressMiniBar).
 */
@Composable
private fun Bar(percent: Int) {
    val clamped = percent.coerceIn(0, 100)
    Box(
        Modifier
            .fillMaxWidth()
            .height(8.dp)
            .clip(RoundedCornerShape(percent = 50))
            .background(MaterialTheme.colorScheme.surfaceVariant),
    ) {
        Box(
            Modifier
                .fillMaxWidth(clamped / 100f)
                .height(8.dp)
                .clip(RoundedCornerShape(percent = 50))
                .background(MaterialTheme.colorScheme.primary),
        )
    }
}

/** Web accuracy/unit row: "label …… N%" over a bar. */
@Composable
private fun BucketRow(label: String, right: String, percent: Int) {
    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
            Text(label, style = MaterialTheme.typography.bodySmall, modifier = Modifier.weight(1f))
            Text(right, style = MaterialTheme.typography.bodySmall, fontWeight = FontWeight.Medium)
        }
        Bar(percent)
    }
}

@Composable
private fun AccuracyRows(items: List<AccuracyBucket>) {
    if (items.isEmpty()) {
        Text("No scored sets yet.", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
    for (item in items) {
        BucketRow(item.label, "${item.accuracy}%", item.accuracy)
    }
}

@Composable
private fun UnitRows(items: List<UnitCompletion>) {
    if (items.isEmpty()) {
        Text("Complete a topic to see unit progress.", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
    for (item in items) {
        BucketRow(item.label, "${item.completed}/${item.total}", item.percent)
    }
}

/**
 * Study activity — the web's per-day ROWS (day · bar · "N topics · N quizzes
 * · N pts"), not a column chart. Bar width = points × 4, capped at 100.
 */
@Composable
private fun ActivityRows(daily: List<DayStudyPoint>) {
    if (daily.all { it.points == 0 }) {
        Text("Complete a topic or take a quiz to start the chart.", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
        return
    }
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        for (day in daily) {
            Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                Text(
                    day.day,
                    style = MaterialTheme.typography.labelMedium.tabular(),
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    modifier = Modifier.width(88.dp),
                )
                Box(Modifier.weight(1f).height(8.dp).clip(RoundedCornerShape(percent = 50)).background(MaterialTheme.colorScheme.surfaceVariant)) {
                    val pct = (day.points * 4).coerceAtMost(100)
                    Box(
                        Modifier
                            .fillMaxWidth(pct / 100f)
                            .height(8.dp)
                            .clip(RoundedCornerShape(percent = 50))
                            .background(MaterialTheme.colorScheme.primary),
                    )
                }
                Text(
                    "${day.topicsCompleted} topics · ${day.quizzes} quizzes · ${day.points} pts",
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    modifier = Modifier.width(132.dp),
                    maxLines = 1,
                )
            }
        }
    }
}

/** Web weekly trend table: Week of / Quizzes / Accuracy / Topics done. */
@Composable
private fun WeekTable(items: List<WeekPoint>) {
    if (items.isEmpty()) {
        Text("Nothing recorded yet.", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
        return
    }
    Column {
        Row(Modifier.fillMaxWidth().padding(bottom = 4.dp)) {
            Text("Week of", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.weight(2f))
            Text("Quizzes", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.weight(1f))
            Text("Accuracy", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.weight(1f))
            Text("Topics done", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.weight(1f))
        }
        for (p in items.takeLast(8)) {
            HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.4f))
            Row(Modifier.fillMaxWidth().padding(vertical = 4.dp)) {
                Text(p.week, style = MaterialTheme.typography.bodySmall, modifier = Modifier.weight(2f))
                Text("${p.quizzes}", style = MaterialTheme.typography.bodySmall, modifier = Modifier.weight(1f))
                Text(if (p.answered > 0) "${p.accuracy}%" else "-", style = MaterialTheme.typography.bodySmall, modifier = Modifier.weight(1f))
                Text("${p.topicsCompleted}", style = MaterialTheme.typography.bodySmall, modifier = Modifier.weight(1f))
            }
        }
    }
}

/** Web CohortComparison card — medians + your own percentile only. */
@Composable
private fun CohortCard(cohort: MobileCohortSummary?, you: MobileLeaderboardYou?, migrated: Boolean) {
    SectionCard(
        "Cohort comparison",
        "Anonymous by design — medians and percentiles only, never another student's data.",
    ) {
        val comparable = migrated && cohort != null && cohort.students > 0
        when {
            cohort == null -> Text("The cohort could not be loaded right now — try again later.", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            !comparable -> Text(
                "No scored sets across the platform yet. The comparison appears as soon as students finish practice sets.",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            else -> Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                MetricRow("Students with scored sets", cohort.students.toString())
                if (you != null) {
                    MetricRow("Your rank", "#${you.rank} of ${cohort.students}" + (cohort.yourXpPercentile?.let { "  (outscored $it%)" } ?: ""))
                    MetricRow("Your XP vs cohort median", "${you.xp} vs ${cohort.medianXp}")
                    MetricRow("Your accuracy vs cohort median", "${you.accuracy}% vs ${cohort.medianAccuracy}%")
                } else {
                    MetricRow("Cohort medians", "${cohort.medianXp} XP · ${cohort.medianAccuracy}% accuracy")
                }
            }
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
        item {
            val overall = overallAccuracy(state.rows)
            val overallNote = if (overall.quizzes > 0) " Overall ${overall.accuracy}% across ${overall.quizzes} quizzes." else ""
            ProgressHeader(
                "Analytics",
                "Built from your AI quiz history and your topic progress.$overallNote",
            )
        }
        if (!hasStudyLevel(state.access, StudyAccessLevel.PRO)) {
            item {
                ProgressLockedCard(
                    "Analytics",
                    "Analytics will be added soon for Pro members. See your complete learning analytics.",
                    onGoHome,
                )
            }
            return@LazyColumn
        }
        if (state.fromCache) item { ProgressOfflineBanner() }
        state.error?.let { item { ProgressErrorCard("Analytics could not load", it, viewModel::refresh) } }
        if (state.loading) item { RnStatsAndChartSkeleton() }
        if (!state.loading && state.error == null) {
            val daily = dailyStudyActivity(state.rows, state.entries, today = LocalDate.now(ZoneOffset.UTC))
            item {
                SectionCard(
                    "Study activity (14 days)",
                    "Topics finished and quizzes per day · ${daily.sumOf { it.points }} live points in this window",
                ) {
                    ActivityRows(daily)
                }
            }
            if (state.quizFailed) {
                item {
                    Text("Quiz history could not be loaded.", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
            } else if (state.rows.isEmpty()) {
                item {
                    Text("No scored quizzes yet. Take an AI quiz and your accuracy shows up here.", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
            } else {
                item { SectionCard("Accuracy by subject", "Weakest first") { AccuracyRows(accuracyBySubject(state.rows)) } }
                item { SectionCard("Accuracy by topic", "Weakest eight quiz topics") { AccuracyRows(accuracyByTopic(state.rows).take(8)) } }
            }
            item {
                SectionCard("Units you are working through", "Completed topics per unit") {
                    UnitRows(completionByUnit(state.entries).filter { it.completed > 0 }.take(8))
                }
            }
            item {
                SectionCard("Weekly trend", "Last eight active weeks") {
                    WeekTable(weeklyTrend(state.rows, state.entries))
                }
            }
            item { CohortCard(state.cohort, state.you, state.migrated) }
        }
    }
}
