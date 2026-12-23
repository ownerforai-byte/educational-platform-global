package com.ravikisan.platform.compose.ui.screens.profile

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.core.contract.UserDto
import com.ravikisan.platform.compose.core.logic.ProgressEntryLite
import com.ravikisan.platform.compose.data.api.AiApi
import com.ravikisan.platform.compose.data.api.AuthRepository
import com.ravikisan.platform.compose.data.api.RnApi
import com.ravikisan.platform.compose.data.fcm.FcmRegistrar
import com.ravikisan.platform.compose.data.repository.ClusterECreditsRepository
import com.ravikisan.platform.compose.data.repository.ClusterEProfileEditRepository
import com.ravikisan.platform.compose.data.repository.ProgressRepository
import com.ravikisan.platform.compose.data.repository.summarizeProgress
import com.ravikisan.platform.compose.data.session.SessionStore
import com.ravikisan.platform.compose.ui.screens.achievements.local.ScholarLevelInfo
import com.ravikisan.platform.compose.ui.screens.achievements.local.calculateScholarLevel
import com.ravikisan.platform.compose.ui.screens.profile.local.SubjectMastery
import com.ravikisan.platform.compose.ui.screens.profile.local.buildSubjectMastery
import com.ravikisan.platform.compose.ui.screens.streaks.local.StreakStore
import com.ravikisan.platform.compose.ui.screens.streaks.local.streakFromRaw
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import java.time.LocalDate
import java.time.ZoneOffset
import javax.inject.Inject

/**
 * Profile state — REAL session and REAL account record (no placeholder
 * numbers): the identity card mirrors the signed-in session store, the social
 * counters and the public fields come from the profile hub
 * (`GET /api/profile/me`, the same call the website's `getMyProfile()` makes),
 * the study figures come from the progress catalogue, the streak from the same
 * device-local store `/streaks` reads and
 * the spark balance from the credits hub.
 *
 * Every read is best-effort and offline-tolerant (the underlying repositories
 * cache), so a single failing source never blanks the profile — it only leaves
 * its own figure empty and shows the honest error strip.
 */
data class ProfileUiState(
    val user: UserDto? = null,
    val unreadCount: Int? = null,
    val signingOut: Boolean = false,
    /** True while the account record is read for the first time. */
    val loading: Boolean = false,
    /** True while a background refresh runs over an already painted profile. */
    val refreshing: Boolean = false,
    /** Last failed account read; null = the record is fine. */
    val error: String? = null,
    /** Social counts from the profile hub (null = not loaded). */
    val followers: Int? = null,
    val following: Int? = null,
    val posts: Int? = null,
    /** Consecutive check-in days (the device-local study streak). */
    val streak: Int = 0,
    /** Completed topics of the tracked catalogue. */
    val topicsCompleted: Int = 0,
    /** Catalogue size — the denominator for the completion share. */
    val topicsTotal: Int = 0,
    /** Completed AI quizzes on the account (null = not loaded yet). */
    val quizzesTaken: Int? = null,
    /** All-time leaderboard position (null = not ranked / not loaded yet). */
    val rank: Int? = null,
    /** Content-spark balance from the credits hub. */
    val sparks: Int? = null,
    /** Scholar ladder (website `calculateScholarLevel`). */
    val level: ScholarLevelInfo = calculateScholarLevel(0),
    /** Public profile fields (profile hub). */
    val profileName: String? = null,
    val username: String? = null,
    val bio: String? = null,
    val location: String? = null,
    val website: String? = null,
    val avatarUrl: String? = null,
    val coverUrl: String? = null,
    /** Per-subject completion (website `learningProgress().subjects`). */
    val mastery: List<SubjectMastery> = emptyList(),
)

@HiltViewModel
class ProfileViewModel @Inject constructor(
    private val session: SessionStore,
    private val api: RnApi,
    private val aiApi: AiApi,
    private val profileRepository: ClusterEProfileEditRepository,
    private val progressRepository: ProgressRepository,
    private val creditsRepository: ClusterECreditsRepository,
    private val streakStore: StreakStore,
    private val authRepository: AuthRepository,
    private val fcmRegistrar: FcmRegistrar,
) : ViewModel() {

    private val _state = MutableStateFlow(ProfileUiState())
    val state: StateFlow<ProfileUiState> = _state.asStateFlow()

    /** True once a profile record has been painted (later refreshes are quiet). */
    private var recordLoaded = false

    /** Guards the duplicate entry+resume refreshes into one account read. */
    private var accountLoading = false

    /** Re-read the session (entry + every resume) and probe the unread badge. */
    fun refresh() {
        val user = if (session.isSignedIn) session.getUser() else null
        val firstLoad = user != null && !recordLoaded
        _state.value = _state.value.copy(
            user = user,
            unreadCount = if (user == null) null else _state.value.unreadCount,
            loading = firstLoad,
            refreshing = user != null && !firstLoad,
            error = null,
        )
        if (user == null) return
        loadAccount()
        loadUnreadCount()
    }

    /**
     * The account record (public profile + social counts). The profile hub is
     * one call; a failure leaves the shell usable and shows the retry strip.
     */
    private fun loadAccount() {
        if (accountLoading) return
        accountLoading = true
        viewModelScope.launch {
            val me = runCatching { profileRepository.loadProfile() }.getOrNull()?.getOrNull()
            if (me == null) {
                accountLoading = false
                _state.value = _state.value.copy(
                    loading = false,
                    refreshing = false,
                    error = "We could not load your profile just now.",
                )
                return@launch
            }
            val profile = me.profile
            val stats = me.stats
            _state.value = _state.value.copy(
                refreshing = false,
                error = null,
                profileName = profile?.fullName?.takeIf { it.isNotBlank() },
                username = profile?.username?.takeIf { it.isNotBlank() },
                bio = profile?.bio?.takeIf { it.isNotBlank() },
                location = profile?.location?.takeIf { it.isNotBlank() },
                website = profile?.website?.takeIf { it.isNotBlank() },
                avatarUrl = profile?.avatarUrl?.takeIf { it.isNotBlank() },
                coverUrl = profile?.coverUrl?.takeIf { it.isNotBlank() },
                followers = stats?.followers,
                following = stats?.following,
                posts = stats?.posts,
            )
            recordLoaded = true
            accountLoading = false
            loadStudyRecord()
            loadStatExtras()
        }
    }

    /**
     * Stat-strip extras: completed-quiz count (`GET /api/ai-quiz-history`,
     * newest 200 rows) and the all-time leaderboard rank. Both are
     * best-effort — a failure leaves that figure at its honest empty value.
     */
    private fun loadStatExtras() {
        viewModelScope.launch {
            val rows = runCatching { aiApi.quizHistory(limit = 200) }.getOrNull()
                ?.takeIf { it.isSuccessful }?.body()?.rows
            if (rows != null) {
                _state.value = _state.value.copy(quizzesTaken = rows.size)
            }
        }
        viewModelScope.launch {
            val board = runCatching { progressRepository.loadLeaderboard("all") }.getOrNull()
            val payload = (board as? ProgressRepository.Result.Fresh)?.payload
                ?: (board as? ProgressRepository.Result.Cached)?.payload
            val rank = (payload as? ProgressRepository.Payload.Leaderboard)?.data?.you?.rank
                ?.takeIf { it > 0 }
            if (rank != null) {
                _state.value = _state.value.copy(rank = rank)
            }
        }
    }

    /** Study figures: catalogue progress, the completion share and the streak. */
    private fun loadStudyRecord() {
        viewModelScope.launch {
            var entries: List<ProgressEntryLite> = emptyList()
            var names: Map<String, Pair<String, String>> = emptyMap()
            when (val progress = runCatching { progressRepository.loadProgress() }.getOrNull()) {
                is ProgressRepository.Result.Fresh -> {
                    val payload = progress.payload as ProgressRepository.Payload.Progress
                    entries = payload.entries
                    names = payload.names
                }
                is ProgressRepository.Result.Cached -> {
                    val payload = progress.payload as ProgressRepository.Payload.Progress
                    entries = payload.entries
                    names = payload.names
                }
                else -> Unit // Unavailable → the board keeps showing the empty state.
            }
            val summary = summarizeProgress(entries)
            val mastery = buildSubjectMastery(entries, names)

            // The device-local check-in streak — the same store /streaks reads
            // (read only here: opening the profile never marks a check-in).
            val raw = runCatching { streakStore.readRaw() }.getOrNull()
            val streak = streakFromRaw(raw, todayIso()).count

            _state.value = _state.value.copy(
                streak = streak,
                topicsCompleted = summary.completed,
                topicsTotal = summary.total,
                mastery = mastery,
                level = calculateScholarLevel(summary.completed, _state.value.sparks ?: 0),
                loading = false,
                refreshing = false,
            )
        }
        loadSparks()
        loadStatExtras()
    }

    /** Content-spark balance (the wallet figure the website shows). */
    private fun loadSparks() {
        viewModelScope.launch {
            val info = runCatching { creditsRepository.loadCredits() }.getOrNull()?.getOrNull()?.info
            val sparks = info?.credits
            _state.value = _state.value.copy(
                sparks = sparks,
                level = calculateScholarLevel(_state.value.topicsCompleted, sparks ?: 0),
            )
        }
    }

    /** Unread badge — the notifications endpoint needs the bearer token. */
    private fun loadUnreadCount() {
        viewModelScope.launch {
            val body = runCatching { api.notifications() }.getOrNull()
                ?.takeIf { it.isSuccessful }
                ?.body()
            if (body != null) {
                _state.value = _state.value.copy(unreadCount = body.unreadCount)
            }
        }
    }

    /**
     * Sign out from the profile footer. The local session is wiped
     * synchronously (FCM cleanup continues in the background), the profile
     * resets to the guest card at once, and [onSignedOut] lets the shell
     * re-resolve the tier immediately so every screen shows guest instantly.
     */
    fun signOut(onSignedOut: () -> Unit = {}) {
        if (_state.value.signingOut) return
        _state.value = _state.value.copy(signingOut = true)
        fcmRegistrar.unregisterAndSignOut(authRepository)
        recordLoaded = false
        _state.value = ProfileUiState(user = null, unreadCount = null)
        onSignedOut()
    }

    private fun todayIso(): String = LocalDate.now(ZoneOffset.UTC).toString()
}
