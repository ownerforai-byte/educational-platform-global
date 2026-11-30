package com.ravikisan.platform.compose.ui.screens.reportcard

import android.content.Intent
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Print
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.foundation.layout.size
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.core.logic.AccuracyBucket
import com.ravikisan.platform.compose.core.logic.GoalSubject
import com.ravikisan.platform.compose.core.logic.ProgressEntryLite
import com.ravikisan.platform.compose.core.logic.daysUntilExam
import com.ravikisan.platform.compose.core.logic.normalizeGoalsJson
import com.ravikisan.platform.compose.data.repository.ProgressGroupLite
import com.ravikisan.platform.compose.data.repository.ProgressRepository
import com.ravikisan.platform.compose.data.repository.ProgressSummaryLite
import com.ravikisan.platform.compose.data.repository.groupProgress
import com.ravikisan.platform.compose.data.repository.summarizeProgress
import com.ravikisan.platform.compose.data.repository.toQuizRowLite
import com.ravikisan.platform.compose.data.session.SessionStore
import com.ravikisan.platform.compose.ui.screens.dashboard.local.weakTopics
import com.ravikisan.platform.compose.ui.screens.progress.ProgressHeader
import com.ravikisan.platform.compose.ui.screens.progress.ProgressLockedCard
import com.ravikisan.platform.compose.ui.screens.progress.ProgressOfflineBanner
import com.ravikisan.platform.compose.ui.screens.progress.ProgressSignInCard
import com.ravikisan.platform.compose.ui.screens.streaks.local.StreakStore
import com.ravikisan.platform.compose.ui.screens.streaks.local.markCheckInRaw
import com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel
import com.ravikisan.platform.compose.ui.screens.study.hasStudyLevel
import com.ravikisan.platform.compose.ui.screens.study.studyAccessLevelFor
import com.ravikisan.platform.compose.ui.screens.studyplan.local.GoalsStore
import com.ravikisan.platform.compose.ui.theme.RnAccent
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.jsonObject
import java.time.LocalDate
import java.time.ZoneOffset
import java.time.format.DateTimeFormatter
import javax.inject.Inject

/**
 * /report-card — printable progress snapshot, port of
 * `frontend/components/study/report-card-view.tsx`: overview (topics, streak,
 * target, exam, daily time), by-subject rows filtered to the goal subjects,
 * and the weak-topic call-out in its report variant. The website's Print
 * button saves a PDF via the browser; the native equivalent shares the same
 * snapshot as text through the system share sheet (documented adaptation).
 */

data class ReportCardUiState(
    val loading: Boolean = true,
    val fromCache: Boolean = false,
    val access: StudyAccessLevel = StudyAccessLevel.GUEST,
    val summary: ProgressSummaryLite? = null,
    val groups: List<ProgressGroupLite> = emptyList(),
    val streak: Int = 0,
    val targetPercent: Int? = null,
    val examDate: String? = null,
    val daysToExam: Int? = null,
    val dailyMinutes: Int = 60,
    val weak: List<AccuracyBucket> = emptyList(),
    val weakFailed: Boolean = false,
    val weakHasAttempts: Boolean = false,
    val dateLabel: String = "",
)

@HiltViewModel
class ReportCardViewModel @Inject constructor(
    private val repository: ProgressRepository,
    private val session: SessionStore,
    private val goalsStore: GoalsStore,
    private val streakStore: StreakStore,
) : ViewModel() {

    internal var scope: CoroutineScope = viewModelScope
    internal var today: LocalDate = LocalDate.now(ZoneOffset.UTC)

    constructor(
        repository: ProgressRepository,
        session: SessionStore,
        goalsStore: GoalsStore,
        streakStore: StreakStore,
        scope: CoroutineScope,
        today: LocalDate = LocalDate.now(ZoneOffset.UTC),
    ) : this(repository, session, goalsStore, streakStore) {
        this.scope = scope
        this.today = today
    }

    private val _state = MutableStateFlow(ReportCardUiState())
    val state: StateFlow<ReportCardUiState> = _state.asStateFlow()

    init {
        _state.value = _state.value.copy(access = studyAccessLevelFor(session.getUser()))
        refresh()
    }

    fun refresh() {
        scope.launch {
            _state.value = _state.value.copy(loading = true)
            val raw = streakStore.readRaw()
            val (streakState, newRaw) = markCheckInRaw(raw, today.toString())
            if (newRaw != raw) streakStore.writeRaw(newRaw)

            val goalsRaw = goalsStore.readRaw()
            val fallbackCatalog = runCatching {
                kotlinx.serialization.json.Json.parseToJsonElement(goalsRaw ?: "{}").jsonObject["subjects"] as? JsonArray
            }.getOrNull()?.mapNotNull { (it as? JsonPrimitive)?.takeIf { p -> p.isString }?.content }
                ?.map { GoalSubject(key = it, classSlug = "", className = "", subjectSlug = "", subjectName = it) }
                ?: emptyList()
            val goals = normalizeGoalsJson(goalsRaw, fallbackCatalog)

            var summary: ProgressSummaryLite? = null
            var entries: List<ProgressEntryLite> = emptyList()
            var names: Map<String, Pair<String, String>> = emptyMap()
            var fromCache = false
            when (val result = repository.loadProgress()) {
                is ProgressRepository.Result.Fresh -> {
                    val p = result.payload as ProgressRepository.Payload.Progress
                    entries = p.entries; names = p.names; summary = summarizeProgress(p.entries)
                }
                is ProgressRepository.Result.Cached -> {
                    fromCache = true
                    val p = result.payload as ProgressRepository.Payload.Progress
                    entries = p.entries; names = p.names; summary = summarizeProgress(p.entries)
                }
                is ProgressRepository.Result.Unavailable -> {}
            }
            // Website: groups filtered to the goal subjects (all when none chosen).
            val groups = groupProgress(entries, names).filter {
                goals.subjects.isEmpty() || it.key in goals.subjects
            }

            val rows = repository.walkQuizRows()
            val weak = rows?.map { it.toQuizRowLite() }?.let { weakTopics(it).take(5) } ?: emptyList()

            _state.value = ReportCardUiState(
                loading = false,
                fromCache = fromCache,
                access = studyAccessLevelFor(session.getUser()),
                summary = summary,
                groups = groups,
                streak = streakState.count,
                targetPercent = goals.targetPercent,
                examDate = goals.examDate,
                daysToExam = daysUntilExam(goals, today),
                dailyMinutes = goals.dailyMinutes,
                weak = weak,
                weakFailed = rows == null,
                weakHasAttempts = (rows?.size ?: 0) > 0,
                dateLabel = today.format(DateTimeFormatter.ofPattern("d MMM yyyy")),
            )
        }
    }

    /** The shareable snapshot text (native Print equivalent). */
    fun reportText(): String {
        val s = _state.value
        val lines = ArrayList<String>()
        lines += "Report card — ${s.dateLabel}"
        lines += "Topics completed: " + (s.summary?.let { "${it.completed} of ${it.total} (${it.percent}%)" } ?: "unavailable")
        lines += "In progress: ${s.summary?.inProgress ?: "…"}"
        lines += "Study streak: ${s.streak} day(s)"
        lines += "Target: ${s.targetPercent?.let { "$it%" } ?: "not set"}"
        lines += "Exam: ${s.examDate ?: "not set"}" + (s.daysToExam?.takeIf { it >= 0 }?.let { " ($it days to go)" } ?: "")
        lines += "Daily study time: ${s.dailyMinutes} minutes"
        lines += ""
        lines += "By subject"
        for (g in s.groups) lines += "${g.subjectName} (${g.className}): ${g.completed} / ${g.total}"
        if (s.weak.isNotEmpty()) {
            lines += ""
            lines += "Weak topics"
            for (w in s.weak) lines += "${w.label}: ${w.correct}/${w.answered} (${w.accuracy}%)"
        }
        return lines.joinToString("\n")
    }
}

@Composable
fun ReportCardScreen(
    onNavigate: (String) -> Unit = {},
    onSignIn: () -> Unit = {},
    viewModel: ReportCardViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsState()
    val context = LocalContext.current
    val minLevel = StudyAccessLevel.PLUS

    LazyColumn(
        modifier = Modifier.fillMaxSize().padding(horizontal = 16.dp),
        contentPadding = PaddingValues(vertical = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.Top) {
                Column(Modifier.weight(1f)) {
                    ProgressHeader("Report card", "A printable snapshot of your progress. Use Print and save as PDF to share it.")
                }
                OutlinedButton(onClick = {
                    val send = Intent(Intent.ACTION_SEND).apply {
                        type = "text/plain"
                        putExtra(Intent.EXTRA_TEXT, viewModel.reportText())
                    }
                    context.startActivity(Intent.createChooser(send, "Share report card"))
                }) {
                    Icon(Icons.Filled.Print, contentDescription = null, modifier = Modifier.size(16.dp))
                    Text("Print")
                }
            }
        }
        if (state.fromCache) item { ProgressOfflineBanner() }

        if (!hasStudyLevel(state.access, minLevel)) {
            item {
                if (state.access == StudyAccessLevel.GUEST) {
                    ProgressSignInCard("Sign in to see your report card", "A printable snapshot of your study progress.", onSignIn)
                } else {
                    ProgressLockedCard("Report Card", minLevel.label, "A printable snapshot of your study progress.", onGoHome = { onNavigate("/home") })
                }
            }
            return@LazyColumn
        }

        if (state.loading) {
            item { Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) { CircularProgressIndicator() } }
            return@LazyColumn
        }

        item {
            Card(Modifier.fillMaxWidth()) {
                Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text("Overview", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold)
                    Text(state.dateLabel, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    val summary = state.summary
                    Text("Topics completed: " + (summary?.let { "${it.completed} of ${it.total} (${it.percent}%)" } ?: "unavailable"), style = MaterialTheme.typography.bodySmall)
                    Text("In progress: ${summary?.inProgress ?: "…"}", style = MaterialTheme.typography.bodySmall)
                    Text("Study streak: ${state.streak} day(s)", style = MaterialTheme.typography.bodySmall)
                    Text("Target: ${state.targetPercent?.let { "$it%" } ?: "not set"}", style = MaterialTheme.typography.bodySmall)
                    Text(
                        "Exam: ${state.examDate ?: "not set"}" + (state.daysToExam?.takeIf { it >= 0 }?.let { " ($it days to go)" } ?: ""),
                        style = MaterialTheme.typography.bodySmall,
                    )
                    Text("Daily study time: ${state.dailyMinutes} minutes", style = MaterialTheme.typography.bodySmall)
                }
            }
        }

        item {
            Card(Modifier.fillMaxWidth()) {
                Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text("By subject", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold)
                    state.groups.forEach { g ->
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                            Text("${g.subjectName} (${g.className})", style = MaterialTheme.typography.bodySmall)
                            Text("${g.completed} / ${g.total}", style = MaterialTheme.typography.bodySmall, fontWeight = FontWeight.SemiBold)
                        }
                    }
                }
            }
        }

        // Weak topics print with the report (report variant: amber card, no practise links).
        item {
            Card(
                Modifier.fillMaxWidth(),
                colors = CardDefaults.cardColors(containerColor = RnAccent.amber.copy(alpha = 0.05f)),
                border = BorderStroke(1.dp, RnAccent.amber.copy(alpha = 0.3f)),
            ) {
                Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text("Weak-topic call-out", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
                    when {
                        state.weakFailed -> Text("Quiz history could not be loaded — the call-out will appear here once it is available.", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        state.weak.isNotEmpty() -> state.weak.forEach { w ->
                            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                Text("${w.label} · ${w.correct}/${w.answered}", style = MaterialTheme.typography.bodySmall)
                                Text("${w.accuracy}%", style = MaterialTheme.typography.bodySmall, fontWeight = FontWeight.Bold, color = RnAccent.rose)
                            }
                        }
                        state.weakHasAttempts -> Text("No weak topics right now — keep the streak going.", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        else -> Text("No quiz attempts yet. Finish a scored practice set and weak topics show up here.", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
            }
        }
    }
}