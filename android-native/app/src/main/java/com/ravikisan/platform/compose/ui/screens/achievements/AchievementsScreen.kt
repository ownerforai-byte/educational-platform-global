package com.ravikisan.platform.compose.ui.screens.achievements

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material.icons.Icons
import com.ravikisan.platform.compose.ui.icons.Award
import androidx.compose.material.icons.filled.LocalFireDepartment
import androidx.compose.material.icons.filled.School
import androidx.compose.material.icons.filled.TrackChanges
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
import com.ravikisan.platform.compose.data.repository.ProgressRepository
import com.ravikisan.platform.compose.data.repository.summarizeProgress
import com.ravikisan.platform.compose.data.session.SessionStore
import com.ravikisan.platform.compose.ui.screens.achievements.local.ScholarLevelInfo
import com.ravikisan.platform.compose.ui.screens.achievements.local.calculateScholarLevel
import com.ravikisan.platform.compose.ui.screens.certificates.local.certificateCounts
import com.ravikisan.platform.compose.ui.screens.progress.ProgressHeader
import com.ravikisan.platform.compose.ui.screens.progress.ProgressLockedCard
import com.ravikisan.platform.compose.ui.screens.progress.ProgressMiniBar
import com.ravikisan.platform.compose.ui.screens.progress.ProgressOfflineBanner
import com.ravikisan.platform.compose.ui.screens.progress.ProgressSignInCard
import com.ravikisan.platform.compose.ui.screens.streaks.local.StreakStore
import com.ravikisan.platform.compose.ui.screens.streaks.local.markCheckInRaw
import com.ravikisan.platform.compose.ui.screens.streaks.local.streakLabel
import com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel
import com.ravikisan.platform.compose.ui.screens.study.hasStudyLevel
import com.ravikisan.platform.compose.ui.screens.study.studyAccessLevelFor
import com.ravikisan.platform.compose.ui.theme.RnAccent
import com.ravikisan.platform.compose.ui.theme.RnShapes
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import java.time.LocalDate
import java.time.ZoneOffset
import javax.inject.Inject

/**
 * /achievements — the recognition hub, port of
 * `frontend/app/(app)/achievements/page.tsx`: scholar rank (XP), streak,
 * certificate counts, leaderboard rank and the eight milestones — each tile
 * derived from the same stores the dedicated pages use, each linking to its
 * full page.
 *
 * Documented adaptations (mobile contract): the scholar-level credit bonus
 * reads 0 (UserDto carries no credits); the study-badges card shows the
 * website's copy + honest empty state because the platform-badges API belongs
 * to the profile cluster, not this family (MERIT_XP_BAND = 1000 printed).
 */

data class Milestone(val label: String, val achieved: Boolean, val href: String)

data class AchievementsUiState(
    val loading: Boolean = true,
    val fromCache: Boolean = false,
    val access: StudyAccessLevel = StudyAccessLevel.GUEST,
    val streak: Int = 0,
    val completed: Int = 0,
    val level: ScholarLevelInfo = calculateScholarLevel(0),
    val unitCerts: Int = 0,
    val subjectCerts: Int = 0,
    val rank: Int? = null,
    val students: Int = 0,
    val milestones: List<Milestone> = emptyList(),
)

/** Website milestone list, in order. */
internal fun buildMilestones(completed: Int, level: Int, streak: Int, units: Int, subjects: Int, ranked: Boolean): List<Milestone> = listOf(
    Milestone("First topic completed", completed >= 1, "/progress"),
    Milestone("5 topics mastered", completed >= 5, "/progress"),
    Milestone("Level 2 — Curious Explorer", level >= 2, "/profile"),
    Milestone("3-day study streak", streak >= 3, "/streaks"),
    Milestone("First unit certificate", units >= 1, "/certificates"),
    Milestone("Ranked on the leaderboard", ranked, "/leaderboard"),
    Milestone("20 topics mastered", completed >= 20, "/progress"),
    Milestone("Subject certificate", subjects >= 1, "/certificates"),
)

@HiltViewModel
class AchievementsViewModel @Inject constructor(
    private val repository: ProgressRepository,
    private val session: SessionStore,
    private val streakStore: StreakStore,
) : ViewModel() {

    internal var scope: CoroutineScope = viewModelScope
    internal var today: LocalDate = LocalDate.now(ZoneOffset.UTC)

    constructor(
        repository: ProgressRepository,
        session: SessionStore,
        streakStore: StreakStore,
        scope: CoroutineScope,
        today: LocalDate = LocalDate.now(ZoneOffset.UTC),
    ) : this(repository, session, streakStore) {
        this.scope = scope
        this.today = today
    }

    private val _state = MutableStateFlow(AchievementsUiState())
    val state: StateFlow<AchievementsUiState> = _state.asStateFlow()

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

            var completed = 0
            var units = 0
            var subjects = 0
            var fromCache = false
            when (val result = repository.loadProgress()) {
                is ProgressRepository.Result.Fresh -> {
                    val entries = (result.payload as ProgressRepository.Payload.Progress).entries
                    completed = summarizeProgress(entries).completed
                    val counts = certificateCounts(entries)
                    units = counts.first; subjects = counts.second
                }
                is ProgressRepository.Result.Cached -> {
                    fromCache = true
                    val entries = (result.payload as ProgressRepository.Payload.Progress).entries
                    completed = summarizeProgress(entries).completed
                    val counts = certificateCounts(entries)
                    units = counts.first; subjects = counts.second
                }
                is ProgressRepository.Result.Unavailable -> { /* website catch → entries [] */ }
            }

            // Leaderboard rank is optional on this page (website catch → null).
            var rank: Int? = null
            var students = 0
            when (val board = repository.loadLeaderboard("all")) {
                is ProgressRepository.Result.Fresh -> {
                    val data = (board.payload as ProgressRepository.Payload.Leaderboard).data
                    rank = data.you?.rank
                    students = data.cohort.students
                }
                is ProgressRepository.Result.Cached -> {
                    val data = (board.payload as ProgressRepository.Payload.Leaderboard).data
                    rank = data.you?.rank
                    students = data.cohort.students
                }
                is ProgressRepository.Result.Unavailable -> {}
            }

            val level = calculateScholarLevel(completed)
            _state.value = AchievementsUiState(
                loading = false,
                fromCache = fromCache,
                access = studyAccessLevelFor(session.getUser()),
                streak = streakState.count,
                completed = completed,
                level = level,
                unitCerts = units,
                subjectCerts = subjects,
                rank = rank,
                students = students,
                milestones = buildMilestones(completed, level.level, streakState.count, units, subjects, rank != null),
            )
        }
    }
}

@Composable
fun AchievementsScreen(
    onNavigate: (String) -> Unit = {},
    onSignIn: () -> Unit = {},
    viewModel: AchievementsViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsState()
    val minLevel = StudyAccessLevel.MEMBER

    LazyColumn(
        modifier = Modifier.fillMaxSize().padding(horizontal = 16.dp),
        contentPadding = PaddingValues(vertical = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            ProgressHeader("Achievements", "Every award the platform tracks, in one place — earned from real study, not clicks.")
        }
        if (state.fromCache) item { ProgressOfflineBanner() }

        if (!hasStudyLevel(state.access, minLevel)) {
            item {
                if (state.access == StudyAccessLevel.GUEST) {
                    ProgressSignInCard("Sign in to see your achievements", "Every award the platform tracks, in one place.", onSignIn)
                } else {
                    ProgressLockedCard("Achievements", minLevel.label, "Every award the platform tracks, in one place.", onGoHome = { onNavigate("/home") })
                }
            }
            return@LazyColumn
        }

        if (state.loading) {
            item { Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) { CircularProgressIndicator() } }
            return@LazyColumn
        }

        // Scholar rank + streak headline (web: gradient card, icon tile, flame streak)
        item {
            Card(
                Modifier.fillMaxWidth(),
                shape = RnShapes.xl,
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.primary.copy(alpha = 0.2f)),
            ) {
                Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Row(horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically) {
                            Box(
                                Modifier
                                    .size(48.dp)
                                    .clip(RnShapes.lg)
                                    .background(MaterialTheme.colorScheme.primary.copy(alpha = 0.15f))
                                    .border(1.dp, MaterialTheme.colorScheme.primary.copy(alpha = 0.3f), RnShapes.lg),
                                contentAlignment = Alignment.Center,
                            ) {
                                Icon(Icons.Filled.School, contentDescription = null, tint = MaterialTheme.colorScheme.primary, modifier = Modifier.size(24.dp))
                            }
                            Column {
                                Text("SCHOLAR RANK", style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                Text("Level ${state.level.level} · ${state.level.title}", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                            }
                        }
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                            Icon(Icons.Filled.LocalFireDepartment, contentDescription = null, tint = RnAccent.orange, modifier = Modifier.size(20.dp))
                            Text(streakLabel(state.streak), style = MaterialTheme.typography.bodySmall, fontWeight = FontWeight.SemiBold, color = RnAccent.orange)
                        }
                    }
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text("${state.level.currentXp} XP · ${state.level.nextPerk}", style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Medium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        Text("${state.level.progressPercent}%", style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Medium)
                    }
                    ProgressMiniBar(state.level.progressPercent, Modifier.fillMaxWidth(), height = 8.dp)
                }
            }
        }

        // Study badges (profile-cluster API not in this family — honest empty state)
        item {
            Card(
                Modifier.fillMaxWidth(),
                shape = RnShapes.xl,
                colors = CardDefaults.cardColors(containerColor = RnAccent.sky.copy(alpha = 0.06f)),
                border = BorderStroke(1.dp, RnAccent.sky.copy(alpha = 0.25f)),
            ) {
                Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text("Study badges", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold)
                    Text(
                        "Student badges unlock from quiz accuracy (0–100%) and XP every 1,000 points. Teacher, expert mentor, and special badges are assigned by the owner. Rarity: common → legendary (each has its own gradient flash).",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                    Text(
                        "Score practice sets to earn your first badge — aim for steady accuracy and 1,000+ XP per flash tier.",
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }
        }

        // Award tiles (web: amber certificates tile + plain rank tile)
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Card(
                    Modifier.weight(1f),
                    colors = CardDefaults.cardColors(containerColor = RnAccent.amber.copy(alpha = 0.06f)),
                    border = BorderStroke(1.dp, RnAccent.amber.copy(alpha = 0.3f)),
                ) {
                    Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text("Certificates", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold)
                        Text("${state.unitCerts + state.subjectCerts}", style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Black)
                        Text("${state.unitCerts} unit · ${state.subjectCerts} subject certificates earned", style = MaterialTheme.typography.labelSmall)
                        TextButton(onClick = { onNavigate("/certificates") }) { Text("Open the award shelf →") }
                    }
                }
                Card(Modifier.weight(1f)) {
                    Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text("Leaderboard rank", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold)
                        if (state.rank != null) {
                            Text("#${state.rank}", style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Black)
                            Text("of ${state.students} · Ranked by XP earned from scored practice sets.", style = MaterialTheme.typography.labelSmall)
                        } else {
                            Text("Not ranked yet — finish one scored practice set and your rank appears.", style = MaterialTheme.typography.labelSmall)
                        }
                        TextButton(onClick = { onNavigate("/leaderboard") }) { Text("See the board →") }
                    }
                }
            }
        }

        // Milestones — one card of bordered rows (web rounded-xl border list)
        item {
            Card(Modifier.fillMaxWidth()) {
                Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        Icon(Icons.Filled.TrackChanges, contentDescription = null, tint = RnAccent.emerald, modifier = Modifier.size(16.dp))
                        Text("Milestones", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
                    }
                    Text(
                        "${state.milestones.count { it.achieved }} of ${state.milestones.size} unlocked.",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        state.milestones.forEach { milestone ->
                            val shape = RnShapes.lg
                            val rowColors = if (milestone.achieved) {
                                BorderStroke(1.dp, RnAccent.emerald.copy(alpha = 0.4f))
                            } else {
                                BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant)
                            }
                            Row(
                                Modifier
                                    .fillMaxWidth()
                                    .clip(shape)
                                    .clickable { onNavigate(milestone.href) }
                                    .background(if (milestone.achieved) RnAccent.emerald.copy(alpha = 0.06f) else MaterialTheme.colorScheme.surface)
                                    .border(rowColors, shape)
                                    .padding(horizontal = 12.dp, vertical = 8.dp),
                                horizontalArrangement = Arrangement.spacedBy(8.dp),
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                Icon(
                                    imageVector = Icons.Filled.Award,
                                    contentDescription = null,
                                    tint = if (milestone.achieved) RnAccent.amber else MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = 0.4f),
                                    modifier = Modifier.size(14.dp),
                                )
                                Text(
                                    milestone.label,
                                    style = MaterialTheme.typography.labelMedium,
                                    fontWeight = if (milestone.achieved) FontWeight.SemiBold else FontWeight.Normal,
                                    color = if (milestone.achieved) MaterialTheme.colorScheme.onSurface else MaterialTheme.colorScheme.onSurfaceVariant,
                                    modifier = Modifier.weight(1f),
                                )
                                Text(
                                    if (milestone.achieved) "UNLOCKED" else "LOCKED",
                                    style = MaterialTheme.typography.labelSmall,
                                    fontWeight = FontWeight.Bold,
                                    color = if (milestone.achieved) RnAccent.emerald else MaterialTheme.colorScheme.onSurfaceVariant,
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}