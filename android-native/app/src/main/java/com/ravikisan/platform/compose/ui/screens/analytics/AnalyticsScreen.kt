package com.ravikisan.platform.compose.ui.screens.analytics

import android.content.Context
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.rounded.BarChart
import androidx.compose.material.icons.rounded.CalendarToday
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material.icons.rounded.EmojiEvents
import androidx.compose.material.icons.rounded.LocalFireDepartment
import androidx.compose.material.icons.rounded.Quiz
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material.icons.rounded.School
import androidx.compose.material.icons.rounded.Timer
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.VerticalDivider
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ravikisan.platform.compose.core.logic.LearnerIntelligenceEngine
import com.ravikisan.platform.compose.core.logic.ProgressEntryLite
import com.ravikisan.platform.compose.core.logic.QuizRowLite
import com.ravikisan.platform.compose.data.analytics.LiveAnalyticsSnapshot
import com.ravikisan.platform.compose.data.analytics.StudyActivityTracker
import com.ravikisan.platform.compose.data.repository.LearnerIntelligenceRepository
import com.ravikisan.platform.compose.data.repository.ProgressRepository
import com.ravikisan.platform.compose.data.repository.toQuizRowLite
import com.ravikisan.platform.compose.data.session.SessionStore
import com.ravikisan.platform.compose.ui.components.common.RnStatsAndChartSkeleton
import com.ravikisan.platform.compose.ui.screens.progress.ProgressLockedCard
import com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel
import com.ravikisan.platform.compose.ui.screens.study.hasStudyLevel
import com.ravikisan.platform.compose.ui.screens.study.studyAccessLevelFor
import dagger.hilt.android.lifecycle.HiltViewModel
import dagger.hilt.android.qualifiers.ApplicationContext
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.launch
import javax.inject.Inject

private val TealTop = Color(0xFF0E7490)
private val TealDeep = Color(0xFF095873)
private val AmberAccent = Color(0xFFD97706)
private val RedAccent = Color(0xFFE11D48)
private val GreenAccent = Color(0xFF16A34A)
private val CardBorder = Color(0xFFE2E8F0)

data class AnalyticsUiState(
    val access: StudyAccessLevel = StudyAccessLevel.GUEST,
    val loading: Boolean = true,
    val snapshot: LiveAnalyticsSnapshot = LiveAnalyticsSnapshot(),
    val entries: List<ProgressEntryLite> = emptyList(),
    val rows: List<QuizRowLite> = emptyList(),
    val error: String? = null,
)

@HiltViewModel
class AnalyticsViewModel @Inject constructor(
    private val repository: ProgressRepository,
    private val session: SessionStore,
    @ApplicationContext private val appContext: Context,
) : ViewModel() {

    private val _state = MutableStateFlow(AnalyticsUiState())
    val state: StateFlow<AnalyticsUiState> = _state.asStateFlow()

    init {
        val user = session.getUser()
        val access = studyAccessLevelFor(user)
        _state.value = _state.value.copy(access = access)
        StudyActivityTracker.startListening(appContext, user?.id)

        // Live Firebase reactive stream updates all 3 analytics sections immediately.
        viewModelScope.launch {
            combine(StudyActivityTracker.days, StudyActivityTracker.longestSessionMin) { days, longest ->
                days to longest
            }.collect { (days, longest) ->
                val snap = StudyActivityTracker.computeSnapshot(
                    daysMap = days,
                    longestMin = longest,
                    quizRows = _state.value.rows,
                    progressEntries = _state.value.entries,
                )
                _state.value = _state.value.copy(snapshot = snap)
            }
        }

        refresh()
    }

    fun refresh() {
        val user = session.getUser()
        StudyActivityTracker.startListening(appContext, user?.id)
        if (!hasStudyLevel(_state.value.access, StudyAccessLevel.PRO)) {
            _state.value = _state.value.copy(loading = false)
            return
        }
        viewModelScope.launch {
            _state.value = _state.value.copy(loading = true, error = null)
            val entries = when (val res = repository.loadProgress()) {
                is ProgressRepository.Result.Fresh -> (res.payload as ProgressRepository.Payload.Progress).entries
                is ProgressRepository.Result.Cached -> (res.payload as ProgressRepository.Payload.Progress).entries
                is ProgressRepository.Result.Unavailable -> emptyList()
            }
            val rows = (repository.walkQuizRows() ?: emptyList()).map { it.toQuizRowLite() }
            val snap = StudyActivityTracker.computeSnapshot(
                daysMap = StudyActivityTracker.days.value,
                longestMin = StudyActivityTracker.longestSessionMin.value,
                quizRows = rows,
                progressEntries = entries,
            )
            _state.value = _state.value.copy(
                loading = false,
                entries = entries,
                rows = rows,
                snapshot = snap,
            )
        }
    }
}

/**
 * `/analytics` — Shows strictly the 3 requested live Firebase-backed sections:
 * 1. Study Streak
 * 2. Activity Graph (Weekly Study Time)
 * 3. Learning Overview (2×2 pastel summary grid)
 */
@Composable
fun AnalyticsScreen(
    onGoHome: () -> Unit = {},
    onBack: () -> Unit = onGoHome,
    viewModel: AnalyticsViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsState()

    Scaffold(
        containerColor = MaterialTheme.colorScheme.background,
        topBar = {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(Brush.verticalGradient(listOf(TealTop, TealDeep)))
                    .statusBarsPadding()
                    .padding(horizontal = 6.dp, vertical = 10.dp),
            ) {
                IconButton(onClick = onBack, modifier = Modifier.align(Alignment.CenterStart)) {
                    Icon(Icons.AutoMirrored.Rounded.ArrowBack, contentDescription = "Back", tint = Color.White)
                }
                Text(
                    text = "Analytics",
                    color = Color.White,
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.Bold,
                    modifier = Modifier.align(Alignment.Center),
                )
                IconButton(onClick = viewModel::refresh, modifier = Modifier.align(Alignment.CenterEnd)) {
                    Icon(Icons.Rounded.Refresh, contentDescription = "Refresh", tint = Color.White)
                }
            }
        },
    ) { innerPadding ->
        if (!hasStudyLevel(state.access, StudyAccessLevel.MEMBER)) {
            Box(Modifier.fillMaxSize().padding(innerPadding).padding(16.dp)) {
                ProgressLockedCard(
                    title = "Analytics",
                    description = "Study streaks, live activity graph, and your learning overview. Sign in to view.",
                    onGoHome = onGoHome,
                )
            }
            return@Scaffold
        }

        if (state.loading && state.snapshot.totalSessions == 0) {
            Box(Modifier.fillMaxSize().padding(innerPadding).padding(16.dp)) {
                RnStatsAndChartSkeleton()
            }
            return@Scaffold
        }

        val snap = state.snapshot
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp),
        ) {
            // 1. Study Streak
            item {
                StudyStreakCard(snap)
            }
            // 2. Activity Graph (Weekly Study Time)
            item {
                WeeklyActivityGraphCard(snap)
            }
            // 3. Learning Overview
            item {
                LearningOverviewCard(snap)
            }
            // 4. Demonstrated Mastery, Readiness & Error Taxonomy
            item {
                val learnerProfile by LearnerIntelligenceRepository.profile.collectAsStateWithLifecycle()
                val learnerCountdowns by LearnerIntelligenceRepository.countdowns.collectAsStateWithLifecycle()
                val readiness = LearnerIntelligenceEngine.computeExamReadiness(learnerProfile, learnerCountdowns)
                val tax = learnerProfile.errorTaxonomy
                val taxTotal = (tax.conceptual + tax.formula + tax.calculation + tax.time).coerceAtLeast(1)
                Surface(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(20.dp),
                    color = MaterialTheme.colorScheme.surface,
                    border = BorderStroke(1.dp, CardBorder),
                    shadowElevation = 2.dp,
                ) {
                    Column(
                        modifier = Modifier.padding(18.dp),
                        verticalArrangement = Arrangement.spacedBy(12.dp),
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Column(Modifier.weight(1f)) {
                                Text("Demonstrated Mastery", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                                Text("Accuracy, SRS retention & decay (separate from time spent)", fontSize = 11.sp, color = Color(0xFF64748B))
                            }
                            Column(horizontalAlignment = Alignment.End) {
                                Text("${readiness.score}%", fontSize = 20.sp, fontWeight = FontWeight.ExtraBold, color = TealDeep)
                                Text("Readiness", fontSize = 10.sp, color = Color(0xFF64748B))
                            }
                        }
                        if (learnerProfile.weakTopics.isNotEmpty()) {
                            Text(
                                "Weak topics: ${learnerProfile.weakTopics.take(4).joinToString(", ")}",
                                fontSize = 12.sp,
                                color = RedAccent,
                                fontWeight = FontWeight.Medium,
                            )
                        }
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                        ) {
                            listOf(
                                "Concept" to tax.conceptual,
                                "Formula" to tax.formula,
                                "Calc" to tax.calculation,
                                "Time" to tax.time,
                            ).forEach { (label, count) ->
                                Surface(
                                    modifier = Modifier.weight(1f),
                                    shape = RoundedCornerShape(10.dp),
                                    color = Color(0xFFF8FAFC),
                                    border = BorderStroke(1.dp, CardBorder),
                                ) {
                                    Column(
                                        modifier = Modifier.padding(8.dp),
                                        horizontalAlignment = Alignment.CenterHorizontally,
                                    ) {
                                        Text("$count", fontWeight = FontWeight.ExtraBold, color = TealDeep, fontSize = 14.sp)
                                        Text("$label ${(count * 100 / taxTotal)}%", fontSize = 9.5.sp, color = Color(0xFF64748B), maxLines = 1)
                                    }
                                }
                            }
                        }
                    }
                }
            }
            if (state.access != StudyAccessLevel.OWNER) {
                item(key = "analytics-ad") {
                    com.ravikisan.platform.compose.ui.components.ads.BannerAd()
                }
            }
        }
    }
}

@Composable
private fun StudyStreakCard(snap: LiveAnalyticsSnapshot) {
    Surface(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(20.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, CardBorder),
        shadowElevation = 2.dp,
    ) {
        Column(modifier = Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Icon(Icons.Rounded.LocalFireDepartment, contentDescription = null, tint = AmberAccent, modifier = Modifier.size(20.dp))
                Text("Study Streak", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                StreakStatCell(snap.currentStreak.toString(), "Current", AmberAccent, Modifier.weight(1f))
                VerticalDivider(modifier = Modifier.height(34.dp), color = CardBorder)
                StreakStatCell(snap.bestStreak.toString(), "Best", RedAccent, Modifier.weight(1f))
                VerticalDivider(modifier = Modifier.height(34.dp), color = CardBorder)
                StreakStatCell(snap.activeDays.toString(), "Active Days", GreenAccent, Modifier.weight(1f))
                VerticalDivider(modifier = Modifier.height(34.dp), color = CardBorder)
                StreakStatCell("${snap.consistencyPct}%", "Consistency", TealDeep, Modifier.weight(1f))
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                snap.last7DaysActive.forEach { (initial, active) ->
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(6.dp),
                    ) {
                        Box(
                            modifier = Modifier
                                .size(34.dp)
                                .clip(CircleShape)
                                .background(if (active) Color(0xFFCA8A04) else Color(0xFFE5E7EB)),
                            contentAlignment = Alignment.Center,
                        ) {
                            if (active) {
                                Icon(Icons.Rounded.Check, contentDescription = null, tint = Color.White, modifier = Modifier.size(18.dp))
                            }
                        }
                        Text(
                            text = initial,
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = if (active) FontWeight.Bold else FontWeight.Medium,
                            color = if (active) MaterialTheme.colorScheme.onSurface else MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun StreakStatCell(value: String, label: String, accent: Color, modifier: Modifier = Modifier) {
    Column(modifier = modifier, horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(2.dp)) {
        Text(value, style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.ExtraBold, color = accent)
        Text(label, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant, maxLines = 1, overflow = TextOverflow.Ellipsis)
    }
}

@Composable
private fun WeeklyActivityGraphCard(snap: LiveAnalyticsSnapshot) {
    val maxMin = (snap.weeklyBars.maxOfOrNull { it.second } ?: 0).coerceAtLeast(10)
    val chartTopLabel = maxMin + (maxMin * 0.3f).toInt().coerceAtLeast(2)

    Surface(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(20.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, CardBorder),
        shadowElevation = 2.dp,
    ) {
        Column(modifier = Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
            Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Icon(Icons.Rounded.BarChart, contentDescription = null, tint = TealDeep, modifier = Modifier.size(20.dp))
                    Text("Weekly Study Time", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                }
                Text(
                    "${snap.weeklyMinutes}m this week",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }

            // Y-axis + 7-day rounded deep-teal bar chart
            Box(modifier = Modifier.fillMaxWidth().height(170.dp)) {
                Column(modifier = Modifier.fillMaxSize(), verticalArrangement = Arrangement.SpaceBetween) {
                    listOf("${chartTopLabel}m", "${(maxMin)}m", "${(maxMin / 2)}m").forEach { tick ->
                        Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.fillMaxWidth()) {
                            Text(
                                tick,
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                                modifier = Modifier.width(34.dp),
                            )
                            HorizontalDivider(color = CardBorder.copy(alpha = 0.65f), modifier = Modifier.weight(1f))
                        }
                    }
                    Spacer(Modifier.height(18.dp))
                }

                Row(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(start = 38.dp, top = 16.dp),
                    horizontalArrangement = Arrangement.SpaceAround,
                    verticalAlignment = Alignment.Bottom,
                ) {
                    snap.weeklyBars.forEach { (day, mins) ->
                        val ratio = if (mins > 0) (mins.toFloat() / maxMin.toFloat()).coerceIn(0.08f, 1f) else 0f
                        Column(
                            modifier = Modifier.fillMaxHeight(),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.Bottom,
                        ) {
                            Box(
                                modifier = Modifier
                                    .weight(1f)
                                    .width(18.dp),
                                contentAlignment = Alignment.BottomCenter,
                            ) {
                                if (ratio > 0f) {
                                    Box(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .fillMaxHeight(ratio)
                                            .clip(RoundedCornerShape(topStart = 6.dp, topEnd = 6.dp))
                                            .background(TealDeep),
                                    )
                                }
                            }
                            Spacer(Modifier.height(6.dp))
                            Text(
                                text = day,
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = if (mins > 0) FontWeight.Bold else FontWeight.Normal,
                                color = if (mins > 0) TealDeep else MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                        }
                    }
                }
            }

            HorizontalDivider(color = CardBorder.copy(alpha = 0.7f))

            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceEvenly) {
                ActivityFooterStat("${snap.dailyAvgMin}m", "Daily avg", Modifier.weight(1f))
                ActivityFooterStat("${snap.longestSessionMin}m", "Longest session", Modifier.weight(1f))
                ActivityFooterStat("${snap.totalSessions}", "All-time sessions", Modifier.weight(1f))
            }
        }
    }
}

@Composable
private fun ActivityFooterStat(value: String, label: String, modifier: Modifier = Modifier) {
    Column(modifier = modifier, horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(2.dp)) {
        Text(value, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
        Text(label, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant, maxLines = 1, overflow = TextOverflow.Ellipsis)
    }
}

@Composable
private fun LearningOverviewCard(snap: LiveAnalyticsSnapshot) {
    Surface(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(20.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, CardBorder),
        shadowElevation = 2.dp,
    ) {
        Column(modifier = Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
            Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Icon(Icons.Rounded.School, contentDescription = null, tint = TealDeep, modifier = Modifier.size(20.dp))
                    Text("Learning Overview", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                }
                Text(
                    "Session & weekly summary",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }

            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                OverviewPastelTile(
                    icon = Icons.Rounded.CalendarToday,
                    label = "Best Day",
                    value = snap.bestDayLabel,
                    sub = "${snap.bestDayMin}m",
                    bg = Color(0xFFF0F7FC),
                    border = Color(0xFFCDE4F2),
                    accent = TealDeep,
                    modifier = Modifier.weight(1f),
                )
                OverviewPastelTile(
                    icon = Icons.Rounded.Timer,
                    label = "Avg Session",
                    value = "${snap.avgSessionMin}m",
                    sub = "${snap.totalSessions} sessions total",
                    bg = Color(0xFFECFDF5),
                    border = Color(0xFFBBF7D0),
                    accent = GreenAccent,
                    modifier = Modifier.weight(1f),
                )
            }

            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                OverviewPastelTile(
                    icon = Icons.Rounded.Quiz,
                    label = "This Week",
                    value = "${snap.thisWeekQuizzes} ${if (snap.thisWeekQuizzes == 1) "quiz" else "quizzes"}",
                    sub = "${snap.thisWeekAvgAccuracy}% avg",
                    bg = Color(0xFFFFFBEB),
                    border = Color(0xFFFDE68A),
                    accent = AmberAccent,
                    modifier = Modifier.weight(1f),
                )
                OverviewPastelTile(
                    icon = Icons.Rounded.EmojiEvents,
                    label = "Completion",
                    value = "${snap.completionPct}%",
                    sub = "${snap.completedChapters} of ${snap.totalChapters} chapters",
                    bg = Color(0xFFF0F9FF),
                    border = Color(0xFFBAE6FD),
                    accent = Color(0xFF0369A1),
                    modifier = Modifier.weight(1f),
                )
            }
        }
    }
}

@Composable
private fun OverviewPastelTile(
    icon: ImageVector,
    label: String,
    value: String,
    sub: String,
    bg: Color,
    border: Color,
    accent: Color,
    modifier: Modifier = Modifier,
) {
    Surface(
        modifier = modifier,
        shape = RoundedCornerShape(14.dp),
        color = bg,
        border = BorderStroke(1.dp, border),
    ) {
        Row(
            modifier = Modifier.padding(12.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            Icon(icon, contentDescription = null, tint = accent, modifier = Modifier.size(20.dp))
            Column(verticalArrangement = Arrangement.spacedBy(1.dp)) {
                Text(label, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant, maxLines = 1)
                Text(value, fontSize = 15.sp, fontWeight = FontWeight.ExtraBold, color = accent, maxLines = 1, overflow = TextOverflow.Ellipsis)
                Text(sub, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant, maxLines = 1, overflow = TextOverflow.Ellipsis)
            }
        }
    }
}
