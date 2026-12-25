package com.ravikisan.platform.compose.ui.components.shell

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.core.contract.UserDto
import com.ravikisan.platform.compose.data.api.AuthRepository
import com.ravikisan.platform.compose.data.api.RnApi
import com.ravikisan.platform.compose.data.fcm.FcmRegistrar
import com.ravikisan.platform.compose.data.repository.ClusterECreditsRepository
import com.ravikisan.platform.compose.data.repository.UserProfileStore
import com.ravikisan.platform.compose.data.session.SessionStore
import com.ravikisan.platform.compose.ui.components.chat.ChatStudyWidgetStore
import com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel
import com.ravikisan.platform.compose.ui.screens.study.studyAccessLevelFor
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import javax.inject.Inject

/**
 * State for the app-shell chrome (website `header` bar):
 *
 *  • the signed-in user ([UserDto]) for the avatar/initials menu;
 *  • the unread notification count behind the bell (`GET /api/notifications`
 *    → `unreadCount`, the same source the website's `useNotificationState`
 *    derives from — the badge HIDES at zero);
 *  • the spark balance behind the credit badge (`GET /api/mobile/credits`,
 *    hidden for guests and owner accounts exactly like `credit-badge.tsx`).
 *
 * Failures are silent: the web header degrades to "no badge", never an error
 * strip. One instance is shared by the header and the bottom tab bar (both
 * live in the shell, outside the NavHost), so the rung is resolved once.
 */
data class AppShellUiState(
    val user: UserDto? = null,
    val access: StudyAccessLevel = StudyAccessLevel.GUEST,
    val unreadCount: Int = 0,
    val credits: Int? = null,
    val creditsHidden: Boolean = true,
    /** Cold-start identification (/me) in flight — the splash holds until done. */
    val identifying: Boolean = false,
)

@HiltViewModel
class AppShellViewModel @Inject constructor(
    private val api: RnApi,
    private val session: SessionStore,
    private val creditsRepository: ClusterECreditsRepository,
    private val auth: AuthRepository,
    private val fcmRegistrar: FcmRegistrar,
    private val userProfileStore: UserProfileStore,
) : ViewModel() {

    private val _state = MutableStateFlow(initialState())
    val state: StateFlow<AppShellUiState> = _state.asStateFlow()

    @Volatile
    private var lastProfileSyncAtMs: Long = 0L

    suspend fun referralRewards(accountId: String): List<com.ravikisan.platform.compose.core.contract.ReferralReward> {
        if (accountId != session.getUser()?.id) return emptyList()
        val rewards = api.referralRewards().body()?.rewards.orEmpty()
        return if (accountId == session.getUser()?.id) rewards else emptyList()
    }

    init {
        viewModelScope.launch {
            userProfileStore.profile.collect { snap ->
                if (snap == null) return@collect
                _state.update { current ->
                    val u = current.user ?: return@update current
                    if (snap.userId.isNotBlank() && snap.userId != u.id) return@update current
                    current.copy(
                        user = u.copy(
                            fullName = snap.fullName.ifBlank { u.fullName },
                        ),
                    )
                }
            }
        }
        identify()
    }

    /**
     * Identify the account BEFORE the interface settles: on a signed-in cold
     * start the stored session is re-validated against /api/auth/me (which also
     * carries the refreshed tier), so the shell renders for the real gained
     * tier rather than a stale cached one. Bounded by [IDENTIFY_TIMEOUT_MS] so
     * an offline launch still opens with the cached session.
     */
    private fun identify() {
        if (!session.isSignedIn) {
            refresh()
            return
        }
        _state.update { it.copy(identifying = true) }
        viewModelScope.launch {
            val check = kotlinx.coroutines.withTimeoutOrNull(IDENTIFY_TIMEOUT_MS) {
                runCatching { auth.refreshMe() }.getOrNull()
            }
            // Only an auth rejection (401/403) means the session is dead; a
            // network failure or timeout keeps the cached identity and tier
            // instead of flashing "Guest" until the next successful refresh.
            if (check is AuthRepository.Result.Failure && (check.status == 401 || check.status == 403)) {
                ChatStudyWidgetStore.syncForUser(null)
                userProfileStore.clear()
                _state.update { it.copy(user = null, access = StudyAccessLevel.GUEST) }
            }
            lastProfileSyncAtMs = System.currentTimeMillis()
            refresh()
            _state.update { it.copy(identifying = false) }
        }
    }

    /** Re-read session + badges; called on every top-level destination change. */
    fun setUnread(count: Int) {
        _state.update { it.copy(unreadCount = count) }
    }

    fun refresh() {
        val user = session.getUser()
        ChatStudyWidgetStore.syncForUser(user)
        val access = studyAccessLevelFor(user)
        _state.update {
            it.copy(
                user = user,
                access = access,
                creditsHidden = user == null || access == StudyAccessLevel.OWNER,
            )
        }
        if (user == null || !session.isSignedIn) {
            _state.update { it.copy(unreadCount = 0, credits = null) }
            return
        }
        fcmRegistrar.registerForSignedInUser(viewModelScope)
        val now = System.currentTimeMillis()
        if (now - lastProfileSyncAtMs >= PROFILE_SYNC_INTERVAL_MS) {
            lastProfileSyncAtMs = now
            viewModelScope.launch {
                val res = runCatching { auth.refreshMe() }.getOrNull()
                if (res is AuthRepository.Result.Success) {
                    val fresh = res.user ?: session.getUser()
                    ChatStudyWidgetStore.syncForUser(fresh)
                    val freshAccess = studyAccessLevelFor(fresh)
                    _state.update {
                        it.copy(
                            user = fresh,
                            access = freshAccess,
                            creditsHidden = fresh == null || freshAccess == StudyAccessLevel.OWNER,
                            credits = fresh?.credits ?: it.credits,
                        )
                    }
                }
            }
        }
        viewModelScope.launch {
            val unread = runCatching { api.notifications() }.getOrNull()
                ?.takeIf { it.isSuccessful }
                ?.body()
                ?.unreadCount
            if (unread != null) {
                _state.update { it.copy(unreadCount = unread) }
            }
        }
        viewModelScope.launch {
            if (_state.value.creditsHidden) return@launch
            val credits = creditsRepository.loadCredits().getOrNull()?.info?.credits
            if (credits != null) {
                _state.update { it.copy(credits = credits) }
            }
        }
    }

    private fun initialState(): AppShellUiState {
        val user = session.getUser()
        ChatStudyWidgetStore.syncForUser(user)
        val access = studyAccessLevelFor(user)
        return AppShellUiState(
            user = user,
            access = access,
            creditsHidden = user == null || access == StudyAccessLevel.OWNER,
        )
    }

    private companion object {
        const val PROFILE_SYNC_INTERVAL_MS = 60_000L

        /** Cold-start identity check bound; cached session opens past it. */
        const val IDENTIFY_TIMEOUT_MS = 2_000L
    }
}
