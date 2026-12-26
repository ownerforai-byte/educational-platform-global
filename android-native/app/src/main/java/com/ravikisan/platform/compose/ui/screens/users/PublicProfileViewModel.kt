package com.ravikisan.platform.compose.ui.screens.users

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.core.contract.ProfileStatsDto
import com.ravikisan.platform.compose.core.contract.PublicProfileDto
import com.ravikisan.platform.compose.core.contract.PublicProfilePostDto
import com.ravikisan.platform.compose.data.api.ClusterEApi
import com.ravikisan.platform.compose.data.api.RnApi
import com.ravikisan.platform.compose.data.session.SessionStore
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.async
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import javax.inject.Inject

data class PublicProfileUiState(
    val loading: Boolean = true,
    val profile: PublicProfileDto? = null,
    val stats: ProfileStatsDto? = null,
    val following: Boolean = false,
    val followBusy: Boolean = false,
    val posts: List<PublicProfilePostDto> = emptyList(),
    val error: String? = null,
    val signedIn: Boolean = false,
    val isOwner: Boolean = false,
    val deletingPostIds: Set<String> = emptySet(),
)

@HiltViewModel
class PublicProfileViewModel @Inject constructor(
    private val api: ClusterEApi,
    private val rnApi: RnApi,
    private val session: SessionStore,
) : ViewModel() {

    private fun isOwnerAccount(): Boolean {
        val user = session.getUser()
        return user?.role?.equals("owner", ignoreCase = true) == true ||
            user?.plan?.equals("owner", ignoreCase = true) == true
    }

    private val _state = MutableStateFlow(
        PublicProfileUiState(signedIn = session.isSignedIn, isOwner = isOwnerAccount()),
    )
    val state: StateFlow<PublicProfileUiState> = _state.asStateFlow()

    private fun authHeader(): String? =
        session.getAccessToken()?.takeIf { it.isNotBlank() }?.let { "Bearer $it" }

    fun load(rawHandle: String) {
        val handle = rawHandle.trim().removePrefix("@").trim()
        if (handle.isBlank()) {
            _state.update {
                it.copy(
                    loading = false,
                    error = "Student profile not found.",
                    signedIn = session.isSignedIn,
                )
            }
            return
        }
        val auth = authHeader()
        _state.update {
            it.copy(
                loading = true,
                error = null,
                signedIn = session.isSignedIn,
            )
        }
        viewModelScope.launch {
            try {
                coroutineScope {
                    val profileDeferred = async { api.publicProfile(handle, auth) }
                    val postsDeferred = async { runCatching { api.publicProfilePosts(handle, auth) }.getOrNull() }

                    val profileResp = profileDeferred.await()
                    if (!profileResp.isSuccessful) {
                        val message = when (profileResp.code()) {
                            403 -> "This profile is private."
                            404 -> "Student profile not found."
                            else -> "Could not load this profile right now."
                        }
                        _state.update { it.copy(loading = false, error = message) }
                        return@coroutineScope
                    }

                    val body = profileResp.body()
                    val profile = body?.profile
                    if (profile == null) {
                        _state.update { it.copy(loading = false, error = "Student profile not found.") }
                        return@coroutineScope
                    }

                    val postsResp = postsDeferred.await()
                    val posts = if (postsResp?.isSuccessful == true) {
                        postsResp.body()?.posts.orEmpty()
                    } else {
                        emptyList()
                    }

                    _state.update {
                        it.copy(
                            loading = false,
                            profile = profile,
                            stats = body.stats ?: ProfileStatsDto(),
                            following = body.following,
                            posts = posts,
                            error = null,
                            signedIn = session.isSignedIn,
                            isOwner = isOwnerAccount(),
                        )
                    }
                }
            } catch (_: Exception) {
                _state.update {
                    it.copy(
                        loading = false,
                        error = "Could not load profile. Check your connection and try again.",
                    )
                }
            }
        }
    }

    fun toggleFollow(rawHandle: String) {
        val current = _state.value
        val handle = current.profile?.username?.takeIf { it.isNotBlank() }
            ?: current.profile?.id?.takeIf { it.isNotBlank() }
            ?: rawHandle.trim().removePrefix("@")
        if (current.followBusy || !session.isSignedIn || current.profile?.isYou == true || handle.isBlank()) {
            return
        }
        val auth = authHeader() ?: return
        val wasFollowing = current.following
        val previousStats = current.stats ?: ProfileStatsDto()
        val optimisticFollowers = (previousStats.followers + if (wasFollowing) -1 else 1).coerceAtLeast(0)

        _state.update {
            it.copy(
                following = !wasFollowing,
                followBusy = true,
                stats = previousStats.copy(followers = optimisticFollowers),
                error = null,
            )
        }

        viewModelScope.launch {
            val result = runCatching {
                if (wasFollowing) api.unfollowUser(handle, auth) else api.followUser(handle, auth)
            }
            val resp = result.getOrNull()
            if (resp != null && resp.isSuccessful) {
                val serverFollowing = resp.body()?.following ?: !wasFollowing
                _state.update {
                    it.copy(
                        following = serverFollowing,
                        followBusy = false,
                    )
                }
            } else {
                _state.update {
                    it.copy(
                        following = wasFollowing,
                        followBusy = false,
                        stats = previousStats,
                        error = "Could not update follow status. Please try again.",
                    )
                }
            }
        }
    }

    fun deletePost(postId: String) {
        val current = _state.value
        if (postId in current.deletingPostIds || !session.isSignedIn) return
        val auth = authHeader() ?: return
        val previousPosts = current.posts
        val previousStats = current.stats

        _state.update {
            it.copy(
                deletingPostIds = it.deletingPostIds + postId,
                posts = it.posts.filterNot { p -> p.id == postId },
                stats = it.stats?.copy(posts = (it.stats.posts - 1).coerceAtLeast(0)),
                error = null,
            )
        }

        viewModelScope.launch {
            val resp = runCatching { rnApi.deleteCommunityPost(auth, postId) }.getOrNull()
            if (resp != null && resp.isSuccessful) {
                _state.update { it.copy(deletingPostIds = it.deletingPostIds - postId) }
            } else {
                val msg = when (resp?.code()) {
                    403 -> "You can only delete your own posts."
                    else -> "Could not delete post right now."
                }
                _state.update {
                    it.copy(
                        deletingPostIds = it.deletingPostIds - postId,
                        posts = previousPosts,
                        stats = previousStats,
                        error = msg,
                    )
                }
            }
        }
    }
}
