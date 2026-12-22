package com.ravikisan.platform.compose.ui.screens

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.core.contract.MobileClassDto
import com.ravikisan.platform.compose.core.contract.MobileHomeFeatures
import com.ravikisan.platform.compose.core.contract.UserDto
import com.ravikisan.platform.compose.core.logic.daysUntilExam
import com.ravikisan.platform.compose.data.api.AuthRepository
import com.ravikisan.platform.compose.data.api.RnApi
import com.ravikisan.platform.compose.data.fcm.FcmRegistrar
import com.ravikisan.platform.compose.data.repository.ClusterECreditsRepository
import com.ravikisan.platform.compose.data.repository.ClusterEProfileEditRepository
import com.ravikisan.platform.compose.data.repository.ProgressRepository
import com.ravikisan.platform.compose.data.repository.ProgressSummaryLite
import com.ravikisan.platform.compose.data.repository.RecentUnit
import com.ravikisan.platform.compose.data.repository.RecentUnitsStore
import com.ravikisan.platform.compose.data.repository.SyllabusRepository
import com.ravikisan.platform.compose.data.repository.summarizeProgress
import com.ravikisan.platform.compose.ui.screens.achievements.local.ScholarLevelInfo
import com.ravikisan.platform.compose.ui.screens.achievements.local.calculateScholarLevel
import com.ravikisan.platform.compose.ui.screens.streaks.local.StreakStore
import com.ravikisan.platform.compose.ui.screens.streaks.local.streakFromRaw
import com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel
import com.ravikisan.platform.compose.ui.screens.study.studyAccessLevelFor
import com.ravikisan.platform.compose.ui.screens.studyplan.decodeGoalsPreservingSubjectKeys
import com.ravikisan.platform.compose.ui.screens.studyplan.local.GoalsStore
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import java.time.LocalDate
import javax.inject.Inject

/**
 * Home desk state. One cold-start pass:
 * 1. `GET /api/mobile/home` — live feature flags (bootstrap, never blocks UI);
 * 2. `GET /api/mobile/syllabus` through [SyllabusRepository] — the subject
 *    rail, Room-cached for airplane mode;
 * 3. session validation via `GET /api/auth/me` — the hero/greeting reflects the
 *    REAL signed-in state (dead tokens wipe to signed-out);
 * 4. device-local recents — the desk-pulse "Continue" tile;
 * 5. the desk PULSE numbers the website derives from its own stores: syllabus
 *    coverage + completed share (`/api/mobile/progress`), the device-local
 *    streak and the study-goal exam countdown;
 * 6. silent FCM registration for the signed-in user (best-effort, legacy rule).
 */
data class HomeUiState(
    val loading: Boolean = false,
    val fromCache: Boolean = false,
    val error: String? = null,
    val classes: List<MobileClassDto> = emptyList(),
    val recents: List<RecentUnit> = emptyList(),
    val user: UserDto? = null,
    val sessionChecked: Boolean = false,
    val features: MobileHomeFeatures? = null,
    val access: StudyAccessLevel = StudyAccessLevel.GUEST,
    /** Journey summary — the syllabus coverage bar + "Topics done" tile. */
    val summary: ProgressSummaryLite? = null,
    /** Title of the in-progress topic, for the "Continue" tile value. */
    val nextTopicTitle: String? = null,
    /** `study/{unitId}` target of the in-progress topic. */
    val nextUnitId: String? = null,
    val streak: Int = 0,
    /** Days to the goal exam date, null when no goal is set. */
    val examDays: Int? = null,
    val goalClass: String? = null,
    val avatarUrl: String? = null,
    val sparks: Int = 0,
    val level: ScholarLevelInfo = calculateScholarLevel(0),
)

@HiltViewModel
class HomeViewModel @Inject constructor(
    private val syllabusRepository: SyllabusRepository,
    private val api: RnApi,
    private val authRepository: AuthRepository,
    private val recents: RecentUnitsStore,
    private val progressRepository: ProgressRepository,
    private val profileRepository: ClusterEProfileEditRepository,
    private val creditsRepository: ClusterECreditsRepository,
    private val streakStore: StreakStore,
    private val goalsStore: GoalsStore,
    private val fcmRegistrar: FcmRegistrar,
) : ViewModel() {

    private val _state = MutableStateFlow(HomeUiState())
    val state: StateFlow<HomeUiState> = _state.asStateFlow()

    init {
        // Silent best-effort FCM token registration on app open (legacy rule).
        fcmRegistrar.registerForSignedInUser()
        refresh()
    }

    /** Reload everything shown on the desk (retry). */
    fun cachedQuizAccount() = authRepository.currentUser()?.let { it.id ?: it.email }

    suspend fun requestQuiz(body: kotlinx.serialization.json.JsonObject, finish: Boolean): String {
        val response = if (finish) api.finishQuiz(body) else api.generateQuiz(body)
        return response.body()?.toString() ?: throw java.io.IOException("Quiz request failed (${response.code()})")
    }

    fun refresh() {
        // Immediately reflect local session (sign-in / sign-out) in UI state before network validation.
        val cachedUser = authRepository.currentUser()
        _state.value = _state.value.copy(
            user = cachedUser,
            access = studyAccessLevelFor(cachedUser),
        )
        if (_state.value.loading) return
        _state.value = _state.value.copy(loading = true, error = null)
        viewModelScope.launch {
            // Session first — the hero and the gated rails need the rung.
            when (val session = authRepository.refreshMe()) {
                is AuthRepository.Result.Success -> {
                    val user = session.user
                    _state.value = _state.value.copy(
                        user = user,
                        access = studyAccessLevelFor(user),
                        sessionChecked = true,
                    )
                }
                is AuthRepository.Result.Failure -> _state.value = _state.value.copy(
                    user = null,
                    access = StudyAccessLevel.GUEST,
                    sessionChecked = true,
                )
            }

            // Bootstrap flags — cheap, never fatal.
            runCatching { api.mobileHome() }.getOrNull()?.body()?.data?.features?.let { features ->
                _state.value = _state.value.copy(features = features)
            }

            loadPulse()

            // Subject rail (offline-tolerant).
            when (val result = syllabusRepository.load()) {
                is SyllabusRepository.Result.Fresh -> _state.value = _state.value.copy(
                    loading = false,
                    classes = (result.payload as SyllabusRepository.Payload.SyllabusTree).classes,
                    fromCache = false,
                )
                is SyllabusRepository.Result.Cached -> _state.value = _state.value.copy(
                    loading = false,
                    classes = (result.payload as SyllabusRepository.Payload.SyllabusTree).classes,
                    fromCache = true,
                )
                is SyllabusRepository.Result.Unavailable -> _state.value = _state.value.copy(
                    loading = false,
                    error = result.message,
                )
            }

            _state.value = _state.value.copy(recents = recents.recent())
        }
    }

    /**
     * The desk pulse (website `DeskPulse` + `HomeSyllabusProgressBar`): coverage
     * is silent when the journey is unavailable, exactly like the web.
     */
    private suspend fun loadPulse() {
        val streakRaw = streakStore.readRaw()
        val streak = streakFromRaw(streakRaw, LocalDate.now().toString()).count
        val goalsRaw = goalsStore.readRaw()
        val goals = decodeGoalsPreservingSubjectKeys(goalsRaw)
        val examDays = daysUntilExam(goals, LocalDate.now())

        val progress = progressRepository.loadProgress()
        val entries = when (progress) {
            is ProgressRepository.Result.Fresh ->
                (progress.payload as ProgressRepository.Payload.Progress).entries
            is ProgressRepository.Result.Cached ->
                (progress.payload as ProgressRepository.Payload.Progress).entries
            is ProgressRepository.Result.Unavailable -> null
        }

        val next = entries?.firstOrNull { it.status == "in_progress" }
        val nextUnitId = next?.let { entry ->
            val classSlug = entry.classSlug
            val subjectSlug = entry.subjectSlug
            val unitSlug = entry.unitSlug
            if (classSlug != null && subjectSlug != null && unitSlug != null) {
                "$classSlug:$subjectSlug:$unitSlug"
            } else {
                null
            }
        }

        val summary = entries?.let { summarizeProgress(it) }
        val completed = summary?.completed ?: 0
        val currentUser = _state.value.user
        val initialSparks = currentUser?.credits ?: _state.value.sparks
        _state.value = _state.value.copy(
            streak = streak,
            examDays = examDays,
            goalClass = goals.subjects.firstOrNull()?.substringBefore('/'),
            summary = summary,
            nextTopicTitle = next?.topic?.title ?: next?.topicSlug,
            nextUnitId = nextUnitId,
            sparks = initialSparks,
            level = calculateScholarLevel(completed, initialSparks),
        )

        if (currentUser != null) {
            val freshAvatar = runCatching { profileRepository.loadProfile() }.getOrNull()
                ?.getOrNull()?.profile?.avatarUrl?.takeIf { it.isNotBlank() }
            val freshSparks = runCatching { creditsRepository.loadCredits() }.getOrNull()
                ?.getOrNull()?.info?.credits
            val resolvedSparks = freshSparks ?: initialSparks
            _state.value = _state.value.copy(
                avatarUrl = freshAvatar ?: _state.value.avatarUrl,
                sparks = resolvedSparks,
                level = calculateScholarLevel(completed, resolvedSparks),
            )
        } else {
            _state.value = _state.value.copy(
                avatarUrl = null,
                sparks = 0,
                level = calculateScholarLevel(0, 0),
            )
        }
    }

    fun dismissError() {
        _state.value = _state.value.copy(error = null)
    }
}
