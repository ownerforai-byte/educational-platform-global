package com.ravikisan.platform.compose.ui.screens.profile

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.core.contract.UserDto
import com.ravikisan.platform.compose.data.session.SessionStore
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

/**
 * Profile state — REAL session (fake→real swap): the user card mirrors the
 * signed-in session store. Unread count comes from
 * `GET /api/notifications` when signed in. Sign out is the red row at the
 * bottom of the profile (the web keeps it in the record footer).
 */
data class ProfileUiState(
    val user: UserDto? = null,
    val unreadCount: Int? = null,
    val signingOut: Boolean = false,
    /** Social counts from the profile hub (best-effort; null = not loaded). */
    val followers: Int? = null,
    val following: Int? = null,
    val posts: Int? = null,
    /** Study counters from the progress catalog. */
    val streak: Int = 0,
    val quizzes: Int = 0,
    val chapters: Int = 0,
    val rank: Int? = null,
    /** Uploaded identity images (profile hub). Null = not loaded / not set. */
    val avatarUrl: String? = null,
    val coverUrl: String? = null,
)

@HiltViewModel
class ProfileViewModel @Inject constructor(
    private val session: SessionStore,
    private val api: com.ravikisan.platform.compose.data.api.RnApi,
    private val authRepository: com.ravikisan.platform.compose.data.api.AuthRepository,
    private val fcmRegistrar: com.ravikisan.platform.compose.data.fcm.FcmRegistrar,
    private val progressRepository: com.ravikisan.platform.compose.data.repository.ProgressRepository,
    private val profileEditRepository: com.ravikisan.platform.compose.data.repository.ClusterEProfileEditRepository,
) : ViewModel() {

    private val _state = MutableStateFlow(ProfileUiState())
    val state: StateFlow<ProfileUiState> = _state.asStateFlow()

    /** Re-read the session (entry + every resume) and probe the unread badge. */
    fun refresh() {
        val user = if (session.isSignedIn) session.getUser() else null
        _state.value = _state.value.copy(user = user, unreadCount = if (user == null) null else _state.value.unreadCount)
        if (user != null) {
            loadUnreadCount()
            loadStats()
        }
    }

    /** Social + study counters for the screenshot-style header (best-effort). */
    private fun loadStats() {
        viewModelScope.launch {
            val hub = runCatching { api.profileMe() }.getOrNull()
                ?.takeIf { it.isSuccessful }
                ?.body()
            val stats = hub?.stats
            // Owner 2026-12-08: show the real uploaded photo and banner — the
            // avatar/cover live on the profile hub (ClusterE), not the stats hub.
            val identity = runCatching { profileEditRepository.loadProfile() }.getOrNull()
                ?.getOrNull()?.profile
            _state.value = _state.value.copy(
                avatarUrl = identity?.avatarUrl?.takeIf { it.isNotBlank() },
                coverUrl = identity?.coverUrl?.takeIf { it.isNotBlank() },
            )
            val progress = runCatching { progressRepository.loadProgress() }.getOrNull()
            val entries = when (progress) {
                is com.ravikisan.platform.compose.data.repository.ProgressRepository.Result.Fresh ->
                    (progress.payload as? com.ravikisan.platform.compose.data.repository.ProgressRepository.Payload.Progress)?.entries
                is com.ravikisan.platform.compose.data.repository.ProgressRepository.Result.Cached ->
                    (progress.payload as? com.ravikisan.platform.compose.data.repository.ProgressRepository.Payload.Progress)?.entries
                else -> null
            }.orEmpty()
            val summary = com.ravikisan.platform.compose.data.repository.summarizeProgress(entries)
            _state.value = _state.value.copy(
                followers = stats?.followers,
                following = stats?.following,
                posts = stats?.posts,
                chapters = summary.completed,
                quizzes = entries.count { it.completedAt != null },
                streak = 0,
            )
        }
    }

    private fun loadUnreadCount() {
        viewModelScope.launch {
            val result = runCatching { api.notifications() }.getOrNull()
            val body = result?.takeIf { it.isSuccessful }?.body()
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
        _state.value = ProfileUiState(user = null, unreadCount = null)
        onSignedOut()
    }
}
