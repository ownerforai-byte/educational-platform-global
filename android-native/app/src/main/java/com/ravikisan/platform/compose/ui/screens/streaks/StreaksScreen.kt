package com.ravikisan.platform.compose.ui.screens.streaks

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Card
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material.icons.Icons
import com.ravikisan.platform.compose.ui.icons.Award
import androidx.compose.material.icons.filled.LocalFireDepartment
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.core.logic.Achievement
import com.ravikisan.platform.compose.core.logic.AchievementInput
import com.ravikisan.platform.compose.core.logic.evaluateAchievements
import com.ravikisan.platform.compose.core.logic.nextMilestone
import com.ravikisan.platform.compose.data.repository.ProgressRepository
import com.ravikisan.platform.compose.data.repository.summarizeProgress
import com.ravikisan.platform.compose.data.session.SessionStore
import com.ravikisan.platform.compose.ui.screens.progress.ProgressHeader
import com.ravikisan.platform.compose.ui.screens.progress.ProgressLockedCard
import com.ravikisan.platform.compose.ui.screens.progress.ProgressOfflineBanner
import com.ravikisan.platform.compose.ui.screens.progress.ProgressSignInCard
import com.ravikisan.platform.compose.ui.screens.streaks.local.StreakStore
import com.ravikisan.platform.compose.ui.screens.streaks.local.markCheckInRaw
import com.ravikisan.platform.compose.ui.screens.streaks.local.streakLabel
import com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel
import com.ravikisan.platform.compose.ui.screens.study.hasStudyLevel
import com.ravikisan.platform.compose.ui.screens.study.studyAccessLevelFor
import com.ravikisan.platform.compose.ui.theme.RnAccent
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
 * /streaks — "Streaks and badges", port of
 * `frontend/components/study/streaks-view.tsx`: the device streak plus the
 * nine achievement badges derived from the journey summary (the landed
 * `core/logic/Achievements.kt` port), the next milestone card and the earned
 * count. Nothing is stored or awarded server-side — same as the website.
 */

data class StreaksUiState(
    val loading: Boolean = true,
    val fromCache: Boolean = false,
    val access: StudyAccessLevel = StudyAccessLevel.GUEST,
    val streak: Int = 0,
    val badges: List<Achievement> = emptyList(),
    val next: Achievement? = null,
    val earned: Int = 0,
)

@HiltViewModel
class StreaksViewModel @Inject constructor(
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

    private val _state = MutableStateFlow(StreaksUiState())
    val state: StateFlow<StreaksUiState> = _state.asStateFlow()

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
            var inProgress = 0
            var percent = 0
            var fromCache = false
            when (val result = repository.loadProgress()) {
                is ProgressRepository.Result.Fresh -> {
                    val s = summarizeProgress((result.payload as ProgressRepository.Payload.Progress).entries)
                    completed = s.completed; inProgress = s.inProgress; percent = s.percent
                }
                is ProgressRepository.Result.Cached -> {
                    fromCache = true
                    val s = summarizeProgress((result.payload as ProgressRepository.Payload.Progress).entries)
                    completed = s.completed; inProgress = s.inProgress; percent = s.percent
                }
                is ProgressRepository.Result.Unavailable -> { /* website: summary null → zeros */ }
            }
            val badges = evaluateAchievements(
                AchievementInput(streak = streakState.count, topicsCompleted = completed, topicsInProgress = inProgress, percent = percent),
            )
            _state.value = _state.value.copy(
                loading = false,
                fromCache = fromCache,
                streak = streakState.count,
                badges = badges,
                next = nextMilestone(badges),
                earned = badges.count { it.earned },
            )
        }
    }
}

@Composable
fun StreaksScreen(
    onNavigate: (String) -> Unit = {},
    onSignIn: () -> Unit = {},
    viewModel: StreaksViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsState()
    val minLevel = StudyAccessLevel.MEMBER

    LazyColumn(
        modifier = Modifier.fillMaxSize().padding(horizontal = 16.dp),
        contentPadding = PaddingValues(vertical = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            // Web header: flame icon beside the title.
            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Icon(Icons.Filled.LocalFireDepartment, contentDescription = null, tint = MaterialTheme.colorScheme.primary, modifier = Modifier.size(24.dp))
                    Text("Streaks and badges", style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold)
                }
                Text(
                    "${streakLabel(state.streak)}. ${state.earned} of ${state.badges.size} badges earned." +
                        if (state.loading) " Loading progress…" else "",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }
        if (state.fromCache) item { ProgressOfflineBanner() }

        if (!hasStudyLevel(state.access, minLevel)) {
            item {
                if (state.access == StudyAccessLevel.GUEST) {
                    ProgressSignInCard("Sign in to see your streak", "Your study streak, badges and the next milestone to reach.", onSignIn)
                } else {
                    ProgressLockedCard("Streaks and Badges", minLevel.label, "Your study streak, badges and the next milestone to reach.", onGoHome = { onNavigate("/home") })
                }
            }
            return@LazyColumn
        }

        if (state.loading) {
            item { Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) { CircularProgressIndicator() } }
            return@LazyColumn
        }

        state.next?.let { next ->
            item {
                Card(Modifier.fillMaxWidth()) {
                    Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text("Next milestone: ${next.title}", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
                        Text("${next.description} (${next.progress}% there)", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
            }
        }

        // Badge grid — web `grid sm:grid-cols-2 lg:grid-cols-3`, 2-up on phone.
        val badgeRows = state.badges.chunked(2)
        items(badgeRows.size, key = { badgeRows[it].first().id }) { rowIndex ->
            val row = badgeRows[rowIndex]
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                row.forEach { badge ->
                    Card(
                        Modifier.weight(1f).then(if (badge.earned) Modifier else Modifier.alpha(0.6f)),
                    ) {
                        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                Icon(Icons.Filled.Award, contentDescription = null, modifier = Modifier.size(16.dp))
                                Text(badge.title, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
                            }
                            Text(badge.description, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            Text(
                                if (badge.earned) "Earned" else "${badge.progress}%",
                                style = MaterialTheme.typography.bodySmall,
                            )
                        }
                    }
                }
                if (row.size == 1) Spacer(Modifier.weight(1f))
            }
        }
    }
}