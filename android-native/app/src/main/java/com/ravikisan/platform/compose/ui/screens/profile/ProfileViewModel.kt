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
import com.ravikisan.platform.compose.data.repository.SharedProfileSnapshot
import com.ravikisan.platform.compose.data.repository.UserProfileStore
import com.ravikisan.platform.compose.data.repository.summarizeProgress
import com.ravikisan.platform.compose.data.session.SessionStore
import com.ravikisan.platform.compose.ui.screens.achievements.local.ScholarLevelInfo
import com.ravikisan.platform.compose.ui.screens.achievements.local.calculateScholarLevel
import com.ravikisan.platform.compose.ui.screens.profile.local.SubjectMastery
import com.ravikisan.platform.compose.ui.screens.profile.local.buildSubjectMastery
import com.ravikisan.platform.compose.ui.screens.streaks.local.StreakStore
import com.ravikisan.platform.compose.ui.screens.streaks.local.streakFromRaw
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.receiveAsFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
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
    private val userProfileStore: UserProfileStore,
) : ViewModel() {

    private val _state = MutableStateFlow(ProfileUiState())
    val state: StateFlow<ProfileUiState> = _state.asStateFlow()

    private val _events = Channel<String>(Channel.BUFFERED)
    val events = _events.receiveAsFlow()

    /** True once a profile record has been painted (later refreshes are quiet). */
    private var recordLoaded = false

    /** Guards the duplicate entry+resume refreshes into one account read. */
    private var accountLoading = false

    init {
        viewModelScope.launch {
            userProfileStore.profile.collect { snap ->
                if (snap == null) return@collect
                _state.update { current ->
                    current.copy(
                        user = current.user?.copy(
                            fullName = snap.fullName.ifBlank { current.user.fullName },
                        ),
                        profileName = snap.fullName.takeIf { it.isNotBlank() } ?: current.profileName,
                        username = snap.username?.takeIf { it.isNotBlank() } ?: current.username,
                        bio = snap.bio?.takeIf { it.isNotBlank() },
                        location = snap.location?.takeIf { it.isNotBlank() },
                        website = snap.website?.takeIf { it.isNotBlank() },
                        avatarUrl = snap.avatarUrl?.takeIf { it.isNotBlank() },
                        coverUrl = snap.coverUrl?.takeIf { it.isNotBlank() },
                        followers = snap.followers ?: current.followers,
                        following = snap.following ?: current.following,
                        posts = snap.posts ?: current.posts,
                    )
                }
            }
        }
    }

    /** Re-read the session (entry + every resume) and probe the unread badge. */
    fun refresh() {
        val user = if (session.isSignedIn) session.getUser() else null
        val firstLoad = user != null && !recordLoaded
        _state.update {
            it.copy(
                user = user,
                unreadCount = if (user == null) null else it.unreadCount,
                loading = firstLoad,
                refreshing = user != null && !firstLoad,
                error = null,
            )
        }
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
            val me = withContext(Dispatchers.IO) {
                runCatching { profileRepository.loadProfile() }.getOrNull()?.getOrNull()
            }
            if (me == null) {
                accountLoading = false
                _state.update {
                    it.copy(
                        loading = false,
                        refreshing = false,
                        error = "We could not load your profile just now.",
                    )
                }
                _events.trySend("We could not load your profile just now.")
                return@launch
            }
            val profile = me.profile
            val stats = me.stats
            if (profile != null) {
                userProfileStore.publish(
                    SharedProfileSnapshot(
                        userId = profile.id.ifBlank { session.getUser()?.id.orEmpty() },
                        fullName = profile.fullName,
                        username = profile.username,
                        bio = profile.bio,
                        location = profile.location,
                        website = profile.website,
                        visibility = profile.visibility.ifBlank { "public" },
                        extras = profile.extras ?: com.ravikisan.platform.compose.core.contract.ProfileExtrasDto(),
                        avatarUrl = profile.avatarUrl,
                        coverUrl = profile.coverUrl,
                        followers = stats?.followers,
                        following = stats?.following,
                        posts = stats?.posts,
                    ),
                )
            }
            _state.update {
                it.copy(
                    refreshing = false,
                    error = null,
                    profileName = profile?.fullName?.takeIf { s -> s.isNotBlank() },
                    username = profile?.username?.takeIf { s -> s.isNotBlank() },
                    bio = profile?.bio?.takeIf { s -> s.isNotBlank() },
                    location = profile?.location?.takeIf { s -> s.isNotBlank() },
                    website = profile?.website?.takeIf { s -> s.isNotBlank() },
                    avatarUrl = profile?.avatarUrl?.takeIf { s -> s.isNotBlank() },
                    coverUrl = profile?.coverUrl?.takeIf { s -> s.isNotBlank() },
                    followers = stats?.followers,
                    following = stats?.following,
                    posts = stats?.posts,
                )
            }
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
            val rows = withContext(Dispatchers.IO) {
                runCatching { aiApi.quizHistory(limit = 200) }.getOrNull()
                    ?.takeIf { it.isSuccessful }?.body()?.rows
            }
            if (rows != null) {
                _state.update { it.copy(quizzesTaken = rows.size) }
            }
        }
        viewModelScope.launch {
            val board = withContext(Dispatchers.IO) {
                runCatching { progressRepository.loadLeaderboard("all") }.getOrNull()
            }
            val payload = (board as? ProgressRepository.Result.Fresh)?.payload
                ?: (board as? ProgressRepository.Result.Cached)?.payload
            val rank = (payload as? ProgressRepository.Payload.Leaderboard)?.data?.you?.rank
                ?.takeIf { it > 0 }
            if (rank != null) {
                _state.update { it.copy(rank = rank) }
            }
        }
    }

    /** Study figures: catalogue progress, the completion share and the streak. */
    private fun loadStudyRecord() {
        viewModelScope.launch {
            var entries: List<ProgressEntryLite> = emptyList()
            var names: Map<String, Pair<String, String>> = emptyMap()
            when (val progress = withContext(Dispatchers.IO) { runCatching { progressRepository.loadProgress() }.getOrNull() }) {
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
            val raw = withContext(Dispatchers.IO) { runCatching { streakStore.readRaw() }.getOrNull() }
            val streak = streakFromRaw(raw, todayIso()).count

            _state.update {
                it.copy(
                    streak = streak,
                    topicsCompleted = summary.completed,
                    topicsTotal = summary.total,
                    mastery = mastery,
                    level = calculateScholarLevel(summary.completed, it.sparks ?: 0),
                    loading = false,
                    refreshing = false,
                )
            }
        }
        loadSparks()
        loadStatExtras()
    }

    /** Content-spark balance (the wallet figure the website shows). */
    private fun loadSparks() {
        viewModelScope.launch {
            val info = withContext(Dispatchers.IO) {
                runCatching { creditsRepository.loadCredits() }.getOrNull()?.getOrNull()?.info
            }
            val sparks = info?.credits
            _state.update {
                it.copy(
                    sparks = sparks,
                    level = calculateScholarLevel(it.topicsCompleted, sparks ?: 0),
                )
            }
        }
    }

    /** Unread badge — the notifications endpoint needs the bearer token. */
    private fun loadUnreadCount() {
        viewModelScope.launch {
            val body = withContext(Dispatchers.IO) {
                runCatching { api.notifications() }.getOrNull()
                    ?.takeIf { it.isSuccessful }
                    ?.body()
            }
            if (body != null) {
                _state.update { it.copy(unreadCount = body.unreadCount) }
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
        _state.update { it.copy(signingOut = true) }
        fcmRegistrar.unregisterAndSignOut(authRepository)
        userProfileStore.clear()
        recordLoaded = false
        _state.value = ProfileUiState(user = null, unreadCount = null)
        onSignedOut()
    }

    private fun todayIso(): String = LocalDate.now(ZoneOffset.UTC).toString()
}
