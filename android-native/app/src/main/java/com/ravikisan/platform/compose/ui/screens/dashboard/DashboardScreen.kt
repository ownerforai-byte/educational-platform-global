package com.ravikisan.platform.compose.ui.screens.dashboard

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
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.core.logic.AccuracyBucket
import com.ravikisan.platform.compose.core.logic.GoalSubject
import com.ravikisan.platform.compose.core.logic.OverallAccuracy
import com.ravikisan.platform.compose.core.logic.PlannerSeedItem
import com.ravikisan.platform.compose.core.logic.ProgressEntryLite
import com.ravikisan.platform.compose.core.logic.ProgressStatusLite
import com.ravikisan.platform.compose.core.logic.buildCards
import com.ravikisan.platform.compose.core.logic.daysUntilExam
import com.ravikisan.platform.compose.core.logic.dueQueue
import com.ravikisan.platform.compose.core.logic.entryStatus
import com.ravikisan.platform.compose.core.logic.isoDay
import com.ravikisan.platform.compose.core.logic.normalizeGoalsJson
import com.ravikisan.platform.compose.core.logic.normalizeStore
import com.ravikisan.platform.compose.core.logic.overallAccuracy
import com.ravikisan.platform.compose.core.logic.seedDailyPlan
import com.ravikisan.platform.compose.data.repository.ProgressRepository
import com.ravikisan.platform.compose.data.repository.ProgressSummaryLite
import com.ravikisan.platform.compose.data.repository.toQuizRowLite
import com.ravikisan.platform.compose.data.session.SessionStore
import com.ravikisan.platform.compose.ui.screens.dashboard.local.WEAK_ACCURACY_BELOW
import com.ravikisan.platform.compose.ui.screens.dashboard.local.WEAK_MIN_ANSWERED
import com.ravikisan.platform.compose.ui.screens.dashboard.local.weakTopics
import kotlinx.serialization.json.jsonObject
import com.ravikisan.platform.compose.ui.screens.progress.ProgressHeader
import com.ravikisan.platform.compose.ui.screens.progress.ProgressLockedCard
import com.ravikisan.platform.compose.ui.screens.progress.ProgressMiniBar
import com.ravikisan.platform.compose.ui.screens.progress.ProgressOfflineBanner
import com.ravikisan.platform.compose.ui.screens.progress.ProgressSignInCard
import com.ravikisan.platform.compose.ui.screens.srs.local.MobileSrsBank
import com.ravikisan.platform.compose.ui.screens.srs.local.SrsCardSource
import com.ravikisan.platform.compose.ui.screens.srs.local.SrsReviewStore
import com.ravikisan.platform.compose.ui.screens.streaks.local.StreakStore
import com.ravikisan.platform.compose.ui.screens.streaks.local.markCheckInRaw
import com.ravikisan.platform.compose.ui.screens.streaks.local.streakLabel
import com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel
import com.ravikisan.platform.compose.ui.screens.study.hasStudyLevel
import com.ravikisan.platform.compose.ui.screens.study.studyAccessLevelFor
import com.ravikisan.platform.compose.ui.screens.studyplan.local.GoalsStore
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import kotlinx.serialization.json.jsonObject
import java.time.LocalDate
import java.time.ZoneOffset
import javax.inject.Inject

/**
 * /dashboard — "your study day in one place", port of
 * `frontend/components/study/dashboard-view.tsx`: streak, exam countdown,
 * journey summary, SRS reviews due, today's plan, next up, practice accuracy,
 * weak-topic call-out and the tier-gated quick-start strip. Every number
 * comes from the same readers the dedicated screens use (goals/streak stores,
 * journey + quiz history via [ProgressRepository], SRS seams).
 */

data class QuickLink(val href: String, val label: String, val minTier: StudyAccessLevel)

/** Website QUICK_LINKS + quickLinkMinTier (navigation.ts registry rungs). */
val DASHBOARD_QUICK_LINKS = listOf(
    QuickLink("/home", "Home", StudyAccessLevel.MEMBER),
    QuickLink("/class-11-notes", "Class 11", StudyAccessLevel.PLUS),
    QuickLink("/class-12-notes", "Class 12", StudyAccessLevel.PLUS),
    QuickLink("/subjects", "Subjects", StudyAccessLevel.PLUS),
    QuickLink("/lab", "Labs", StudyAccessLevel.PLUS),
    QuickLink("/quiz", "Quiz", StudyAccessLevel.PLUS),
    QuickLink("/chat", "AI", StudyAccessLevel.PLUS),
    QuickLink("/ai/math", "Math", StudyAccessLevel.PLUS),
)

data class DashboardUiState(
    val loading: Boolean = true,
    val fromCache: Boolean = false,
    val access: StudyAccessLevel = StudyAccessLevel.GUEST,
    val streak: Int = 0,
    val daysToExam: Int? = null,
    val goalsReady: Boolean = false,
    val goalSubjects: List<String> = emptyList(),
    val dailyMinutes: Int = 60,
    val plan: List<PlannerSeedItem> = emptyList(),
    val summary: ProgressSummaryLite? = null,
    val journeyFailed: Boolean = false,
    val nextUp: ProgressEntryLite? = null,
    val dueTotal: Int? = null,
    val dueKnown: Boolean = false,
    val overall: OverallAccuracy? = null,
    val weak: List<AccuracyBucket> = emptyList(),
    val weakFailed: Boolean = false,
    val weakHasAttempts: Boolean = false,
)

@HiltViewModel
class DashboardViewModel @Inject constructor(
    private val repository: ProgressRepository,
    private val session: SessionStore,
    private val goalsStore: GoalsStore,
    private val streakStore: StreakStore,
    private val srsStore: SrsReviewStore,
    @MobileSrsBank private val cardSource: SrsCardSource,
) : ViewModel() {

    internal var scope: CoroutineScope = viewModelScope
    internal var today: LocalDate = LocalDate.now(ZoneOffset.UTC)

    constructor(
        repository: ProgressRepository,
        session: SessionStore,
        goalsStore: GoalsStore,
        streakStore: StreakStore,
        srsStore: SrsReviewStore,
        cardSource: SrsCardSource,
        scope: CoroutineScope,
        today: LocalDate = LocalDate.now(ZoneOffset.UTC),
    ) : this(repository, session, goalsStore, streakStore, srsStore, cardSource) {
        this.scope = scope
        this.today = today
    }

    private val _state = MutableStateFlow(DashboardUiState())
    val state: StateFlow<DashboardUiState> = _state.asStateFlow()

    init {
        _state.value = _state.value.copy(access = studyAccessLevelFor(session.getUser()))
        refresh()
    }

    fun refresh() {
        scope.launch {
            _state.value = _state.value.copy(loading = true)
            val access = studyAccessLevelFor(session.getUser())

            // Streak check-in (website markCheckIn once per session; same-day idempotent).
            val streakRaw = streakStore.readRaw()
            val (streakState, newRaw) = markCheckInRaw(streakRaw, today.toString())
            if (newRaw != streakRaw) streakStore.writeRaw(newRaw)

            // Goals (device-local) + catalogue names for the plan labels.
            val catalogResult = repository.loadCatalog()
            val classes = when (catalogResult) {
                is ProgressRepository.Result.Fresh -> (catalogResult.payload as ProgressRepository.Payload.Catalog).classes
                is ProgressRepository.Result.Cached -> (catalogResult.payload as ProgressRepository.Payload.Catalog).classes
                is ProgressRepository.Result.Unavailable -> null
            }
            val catalog = classes?.flatMap { cls ->
                cls.subjects.map { s ->
                    GoalSubject("${cls.slug}/${s.slug}", cls.slug, cls.name, s.slug, s.name)
                }
            } ?: emptyList()
            val goalsRaw = goalsStore.readRaw()
            val effectiveCatalog = catalog.ifEmpty {
                // Fallback labels when the catalogue is offline (GoalsViewModel
                // pattern): keep the stored subject keys, name them by key.
                val arr = runCatching {
                    kotlinx.serialization.json.Json.parseToJsonElement(goalsRaw ?: "{}")
                        .jsonObject["subjects"] as? kotlinx.serialization.json.JsonArray
                }.getOrNull()
                arr?.mapNotNull { (it as? kotlinx.serialization.json.JsonPrimitive)?.takeIf { p -> p.isString }?.content }
                    ?.map { subject -> GoalSubject(key = subject, classSlug = "", className = "", subjectSlug = "", subjectName = subject) }
                    ?: emptyList()
            }
            val goals = normalizeGoalsJson(goalsRaw, effectiveCatalog)
            val plan = seedDailyPlan(goals, effectiveCatalog)

            // Journey summary + next up.
            var summary: ProgressSummaryLite? = null
            var nextUp: ProgressEntryLite? = null
            var journeyFailed = false
            var fromCache = false
            when (val progress = repository.loadProgress()) {
                is ProgressRepository.Result.Fresh -> {
                    val p = progress.payload as ProgressRepository.Payload.Progress
                    summary = com.ravikisan.platform.compose.data.repository.summarizeProgress(p.entries)
                    nextUp = p.entries.firstOrNull { entryStatus(it) == ProgressStatusLite.IN_PROGRESS }
                }
                is ProgressRepository.Result.Cached -> {
                    fromCache = true
                    val p = progress.payload as ProgressRepository.Payload.Progress
                    summary = com.ravikisan.platform.compose.data.repository.summarizeProgress(p.entries)
                    nextUp = p.entries.firstOrNull { entryStatus(it) == ProgressStatusLite.IN_PROGRESS }
                }
                is ProgressRepository.Result.Unavailable -> journeyFailed = true
            }

            // Practice accuracy + weak topics from the real quiz history.
            val rows = repository.walkQuizRows()
            val lite = rows?.map { it.toQuizRowLite() }
            val overall = lite?.let { overallAccuracy(it) }
            val weak = lite?.let { weakTopics(it).take(5) } ?: emptyList()

            // SRS reviews due across the goal subjects (same readers as /srs).
            val srsRaw = srsStore.readRaw()
            val store = normalizeStore(srsRaw)
            var dueTotal = 0
            for (key in goals.subjects) {
                val bank = runCatching { cardSource.bank(key) }.getOrNull() ?: continue
                val cards = buildCards(key, bank)
                dueTotal += dueQueue(cards, store, isoDay(today)).due.size
            }

            _state.value = DashboardUiState(
                loading = false,
                fromCache = fromCache,
                access = access,
                streak = streakState.count,
                daysToExam = daysUntilExam(goals, today),
                goalsReady = true,
                goalSubjects = goals.subjects,
                dailyMinutes = goals.dailyMinutes,
                plan = plan,
                summary = summary,
                journeyFailed = journeyFailed,
                nextUp = nextUp,
                dueTotal = dueTotal,
                dueKnown = true,
                overall = overall,
                weak = weak,
                weakFailed = rows == null,
                weakHasAttempts = (rows?.size ?: 0) > 0,
            )
        }
    }

    fun examText(): String {
        val days = _state.value.daysToExam ?: return "No exam date yet"
        return when {
            days >= 0 -> "$days day${if (days == 1) "" else "s"} to go"
            else -> "Exam date has passed"
        }
    }

    fun journeyText(): String {
        val s = _state.value.summary
        return when {
            _state.value.loading -> "Loading"
            s != null -> "${s.completed} of ${s.total} topics done"
            else -> "Sign in data unavailable"
        }
    }

    fun dueText(): String {
        val s = _state.value
        return when {
            !s.goalsReady -> "Loading"
            s.goalSubjects.isEmpty() -> "Pick subjects to schedule reviews"
            !s.dueKnown -> "Counting…"
            (s.dueTotal ?: 0) == 0 -> "Nothing due — keep the streak"
            else -> "${s.dueTotal} card${if (s.dueTotal == 1) "" else "s"} due today — review now"
        }
    }

    fun accuracyText(): String {
        val overall = _state.value.overall ?: return "Loading"
        if (overall.answered == 0) return "No practice yet"
        return "${overall.answered} answers across ${overall.quizzes} quizz${if (overall.quizzes == 1) "" else "es"}"
    }
}

@Composable
fun DashboardScreen(
    onNavigate: (String) -> Unit = {},
    onSignIn: () -> Unit = {},
    viewModel: DashboardViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsState()
    val minLevel = StudyAccessLevel.MEMBER

    LazyColumn(
        modifier = Modifier.fillMaxSize().padding(horizontal = 16.dp),
        contentPadding = PaddingValues(vertical = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f)) {
                    ProgressHeader("Dashboard", "Your study day in one place.")
                }
                Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.primaryContainer)) {
                    Text(
                        "${state.access.label} dashboard",
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.Bold,
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                    )
                }
            }
        }
        if (state.fromCache) item { ProgressOfflineBanner() }

        if (!hasStudyLevel(state.access, minLevel)) {
            item {
                if (state.access == StudyAccessLevel.GUEST) {
                    ProgressSignInCard("Sign in to see your dashboard", "Your study day in one place — streak, plan and progress.", onSignIn)
                } else {
                    ProgressLockedCard("Dashboard", minLevel.label, "Your study day in one place.", onGoHome = { onNavigate("/home") })
                }
            }
            return@LazyColumn
        }

        if (state.loading) {
            item { Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) { CircularProgressIndicator() } }
            return@LazyColumn
        }

        // Four stat cards
        item {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    StatCard("Streak", streakLabel(state.streak), Modifier.weight(1f))
                    StatCard("Exam", viewModel.examText(), Modifier.weight(1f))
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    StatCard("Journey", viewModel.journeyText(), Modifier.weight(1f))
                    StatCard("Reviews due", viewModel.dueText(), Modifier.weight(1f)) {
                        when {
                            state.goalSubjects.isEmpty() -> onNavigate("/onboarding")
                            (state.dueTotal ?: 0) > 0 -> onNavigate("/srs")
                        }
                    }
                }
            }
        }

        // Today's plan
        item {
            Card(Modifier.fillMaxWidth()) {
                Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("Today's plan", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold)
                    Text("${state.dailyMinutes} minutes a day, split over your subjects.", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    if (state.plan.isEmpty()) {
                        TextButton(onClick = { onNavigate("/onboarding") }) { Text("No subjects chosen yet. Set your goals") }
                    } else {
                        state.plan.forEach { item ->
                            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                TextButton(onClick = {
                                    val parts = item.subjectKey.split("/")
                                    if (parts.size == 2) onNavigate("/${parts[0]}/${parts[1]}") else onNavigate("/subjects")
                                }) { Text(item.subjectName) }
                                Text("${item.minutes} min", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            }
                        }
                    }
                }
            }
        }

        // Next up + practice accuracy
        item {
            Card(Modifier.fillMaxWidth()) {
                Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text("Next up", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold)
                    val next = state.nextUp
                    if (next != null) {
                        TextButton(onClick = {
                            val c = next.classSlug; val s = next.subjectSlug; val u = next.unitSlug; val t = next.topicSlug
                            if (c != null && s != null && u != null && t != null && (c == "class-11-notes" || c == "class-12-notes")) {
                                onNavigate("/$c/$s/chapters/$u/topics/$t")
                            } else {
                                onNavigate("/progress")
                            }
                        }) { Text("Continue ${next.topic?.title ?: next.topicSlug ?: "your last topic"}") }
                    } else {
                        Text("Open a topic and it will appear here.", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
            }
        }
        item {
            Card(Modifier.fillMaxWidth()) {
                Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text("Practice accuracy", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold)
                    Text(viewModel.accuracyText(), style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    val overall = state.overall
                    if (overall == null || overall.answered == 0) {
                        TextButton(onClick = { onNavigate("/quiz") }) { Text("Start a practice quiz") }
                    } else {
                        Text("${overall.accuracy}%", style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.ExtraBold)
                        TextButton(onClick = { onNavigate("/analytics") }) { Text("correct so far — see the breakdown") }
                    }
                }
            }
        }

        // Weak-topic call-out
        item {
            Card(Modifier.fillMaxWidth(), colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.tertiaryContainer)) {
                Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("Weak-topic call-out", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold)
                    when {
                        state.weakFailed -> Text("Quiz history could not be loaded — the call-out will appear here once it is available.", style = MaterialTheme.typography.bodySmall)
                        state.weak.isNotEmpty() -> {
                            Text("Below $WEAK_ACCURACY_BELOW% accuracy on at least $WEAK_MIN_ANSWERED answered questions. Practise these first:", style = MaterialTheme.typography.labelSmall)
                            state.weak.forEach { topic ->
                                Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                    Column(Modifier.weight(1f)) {
                                        Text(topic.label, style = MaterialTheme.typography.bodySmall, fontWeight = FontWeight.SemiBold, maxLines = 1)
                                        Text("${topic.correct}/${topic.answered} correct · ${topic.quizzes} ${if (topic.quizzes == 1) "set" else "sets"}", style = MaterialTheme.typography.labelSmall)
                                    }
                                    ProgressMiniBar(maxOf(4, topic.accuracy), Modifier.fillMaxWidth(0.25f), color = MaterialTheme.colorScheme.error)
                                    Text("${topic.accuracy}%", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.error)
                                }
                            }
                        }
                        state.weakHasAttempts -> Text("No weak topics right now — every topic you have practised is above $WEAK_ACCURACY_BELOW%. Keep the streak going.", style = MaterialTheme.typography.bodySmall)
                        else -> Text("No quiz attempts yet. Finish a scored practice set and weak topics show up here.", style = MaterialTheme.typography.bodySmall)
                    }
                }
            }
        }

        // Quick start
        item { Text("Quick start", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold) }
        item {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                DASHBOARD_QUICK_LINKS.chunked(4).forEach { row ->
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        row.forEach { link ->
                            val unlocked = hasStudyLevel(state.access, link.minTier)
                            Card(
                                onClick = { if (unlocked) onNavigate(link.href) },
                                modifier = Modifier.weight(1f),
                                colors = CardDefaults.cardColors(
                                    containerColor = if (unlocked) MaterialTheme.colorScheme.surfaceVariant else MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.4f),
                                ),
                            ) {
                                Box(Modifier.fillMaxWidth().padding(12.dp), contentAlignment = Alignment.Center) {
                                    Text(
                                        link.label,
                                        style = MaterialTheme.typography.labelMedium,
                                        color = if (unlocked) MaterialTheme.colorScheme.onSurface else MaterialTheme.colorScheme.onSurface.copy(alpha = 0.4f),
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

@Composable
private fun StatCard(title: String, value: String, modifier: Modifier = Modifier, onClick: (() -> Unit)? = null) {
    val colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant)
    val content: @Composable () -> Unit = {
        Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(title, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold)
            Text(value, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
    }
    if (onClick != null) {
        Card(onClick = onClick, modifier = modifier, colors = colors) { content() }
    } else {
        Card(modifier = modifier, colors = colors) { content() }
    }
}