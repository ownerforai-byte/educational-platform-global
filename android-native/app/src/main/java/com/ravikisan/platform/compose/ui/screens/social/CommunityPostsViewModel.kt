package com.ravikisan.platform.compose.ui.screens.social

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.core.contract.CommunityFeedPostDto
import com.ravikisan.platform.compose.data.api.RnApi
import com.ravikisan.platform.compose.data.session.SessionStore
import dagger.hilt.android.lifecycle.HiltViewModel
import javax.inject.Inject
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

/** The three post views the community board offers. */
enum class PostsTab(val label: String) { FEED("Feed"), MINE("My posts"), SAVED("Saved") }

data class CommunityPostsState(
    val tab: PostsTab = PostsTab.FEED,
    val loading: Boolean = true,
    val posts: List<CommunityFeedPostDto> = emptyList(),
    val nextCursor: Int? = null,
    val error: String? = null,
)

/**
 * The community board's post lists: the public feed (`/api/community/feed`,
 * no auth), my posts and saved posts (auth). One tab is loaded at a time, and
 * switching tabs reloads from the first page.
 */
@HiltViewModel
class CommunityPostsViewModel @Inject constructor(
    private val api: RnApi,
    private val sessionStore: SessionStore,
) : ViewModel() {

    private val _state = MutableStateFlow(CommunityPostsState())
    val state: StateFlow<CommunityPostsState> = _state.asStateFlow()

    init { load(PostsTab.FEED) }

    fun select(tab: PostsTab) {
        if (_state.value.tab != tab) load(tab)
    }

    fun load(tab: PostsTab) {
        _state.update { it.copy(tab = tab, loading = true, error = null, posts = emptyList(), nextCursor = null) }
        viewModelScope.launch {
            val auth = sessionStore.getAccessToken()?.takeIf { it.isNotBlank() }?.let { "Bearer $it" }
            val result = runCatching {
                when (tab) {
                    PostsTab.FEED -> api.communityFeed()
                    PostsTab.MINE -> api.communityFeedMine(authorization = auth)
                    PostsTab.SAVED -> api.communityFeedSaved(authorization = auth)
                }
            }
            val response = result.getOrNull()
            if (response != null && response.isSuccessful) {
                val page = response.body()
                _state.update {
                    it.copy(
                        loading = false,
                        posts = page?.posts.orEmpty(),
                        nextCursor = page?.nextCursor,
                        error = if (tab != PostsTab.FEED && page?.migrated == false) "The community board is not available yet." else null,
                    )
                }
            } else {
                val message = when {
                    auth == null && tab != PostsTab.FEED -> "Sign in to see ${tab.label.lowercase()}."
                    response != null -> "Could not load ${tab.label.lowercase()} (${response.code()})."
                    else -> result.exceptionOrNull()?.message ?: "Network error"
                }
                _state.update { it.copy(loading = false, error = message) }
            }
        }
    }

    fun loadMore() {
        val current = _state.value
        val cursor = current.nextCursor ?: return
        if (current.loading) return
        _state.update { it.copy(loading = true) }
        viewModelScope.launch {
            val auth = sessionStore.getAccessToken()?.takeIf { it.isNotBlank() }?.let { "Bearer $it" }
            val result = runCatching {
                when (current.tab) {
                    PostsTab.FEED -> api.communityFeed(cursor = cursor)
                    PostsTab.MINE -> api.communityFeedMine(authorization = auth, cursor = cursor)
                    PostsTab.SAVED -> api.communityFeedSaved(authorization = auth, cursor = cursor)
                }
            }
            val page = result.getOrNull()?.takeIf { it.isSuccessful }?.body()
            _state.update {
                it.copy(
                    loading = false,
                    posts = it.posts + page?.posts.orEmpty(),
                    nextCursor = page?.nextCursor,
                )
            }
        }
    }
}
