package com.ravikisan.platform.compose.ui.screens.social

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.core.contract.CommunityFeedPostDto
import com.ravikisan.platform.compose.core.network.FreshTokenResolver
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

private data class CachedPostsPage(
    val posts: List<CommunityFeedPostDto>,
    val nextCursor: Int?,
    val migrated: Boolean,
)

data class CommunityPostsState(
    val tab: PostsTab = PostsTab.FEED,
    val loading: Boolean = true,
    val refreshing: Boolean = false,
    val posts: List<CommunityFeedPostDto> = emptyList(),
    val nextCursor: Int? = null,
    val error: String? = null,
)

/**
 * Community post lists with stale-while-revalidate per-tab caching:
 * switching back to a visited tab renders cached posts immediately while
 * refreshing quietly in the background, and first loads show shimmer skeletons
 * instead of a bare spinner.
 */
@HiltViewModel
class CommunityPostsViewModel @Inject constructor(
    private val api: RnApi,
    private val sessionStore: SessionStore,
) : ViewModel() {

    private val cache = mutableMapOf<PostsTab, CachedPostsPage>()

    private val _state = MutableStateFlow(CommunityPostsState())
    val state: StateFlow<CommunityPostsState> = _state.asStateFlow()

    init { load(PostsTab.FEED) }

    fun select(tab: PostsTab) {
        if (_state.value.tab != tab) load(tab)
    }

    fun refresh() {
        load(_state.value.tab)
    }

    fun load(tab: PostsTab) {
        val cached = cache[tab]
        if (cached != null) {
            _state.update {
                it.copy(
                    tab = tab,
                    loading = false,
                    refreshing = true,
                    error = null,
                    posts = cached.posts,
                    nextCursor = cached.nextCursor,
                )
            }
        } else {
            _state.update {
                it.copy(
                    tab = tab,
                    loading = true,
                    refreshing = false,
                    error = null,
                    posts = emptyList(),
                    nextCursor = null,
                )
            }
        }
        viewModelScope.launch {
            val token = if (tab == PostsTab.FEED) {
                sessionStore.getAccessToken()
            } else {
                FreshTokenResolver.resolveAsync(sessionStore)
            }
            val auth = token?.trim()?.takeIf { it.isNotEmpty() }?.let { "Bearer $it" }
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
                val posts = page?.posts.orEmpty()
                val nextCursor = page?.nextCursor
                val migrated = page?.migrated != false
                cache[tab] = CachedPostsPage(posts = posts, nextCursor = nextCursor, migrated = migrated)
                if (_state.value.tab == tab) {
                    _state.update {
                        it.copy(
                            loading = false,
                            refreshing = false,
                            posts = posts,
                            nextCursor = nextCursor,
                            error = if (tab != PostsTab.FEED && !migrated) "The community board is not available yet." else null,
                        )
                    }
                }
            } else if (_state.value.tab == tab) {
                val message = when {
                    auth == null && tab != PostsTab.FEED -> "Sign in to see ${tab.label.lowercase()}."
                    response != null -> "Could not load ${tab.label.lowercase()} (${response.code()})."
                    else -> result.exceptionOrNull()?.message ?: "Network error"
                }
                _state.update {
                    it.copy(
                        loading = false,
                        refreshing = false,
                        error = if (it.posts.isNotEmpty()) null else message,
                    )
                }
            }
        }
    }

    fun loadMore() {
        val current = _state.value
        val cursor = current.nextCursor ?: return
        if (current.loading || current.refreshing) return
        _state.update { it.copy(refreshing = true) }
        viewModelScope.launch {
            val token = if (current.tab == PostsTab.FEED) {
                sessionStore.getAccessToken()
            } else {
                FreshTokenResolver.resolveAsync(sessionStore)
            }
            val auth = token?.trim()?.takeIf { it.isNotEmpty() }?.let { "Bearer $it" }
            val result = runCatching {
                when (current.tab) {
                    PostsTab.FEED -> api.communityFeed(cursor = cursor)
                    PostsTab.MINE -> api.communityFeedMine(authorization = auth, cursor = cursor)
                    PostsTab.SAVED -> api.communityFeedSaved(authorization = auth, cursor = cursor)
                }
            }
            val page = result.getOrNull()?.takeIf { it.isSuccessful }?.body()
            val merged = current.posts + page?.posts.orEmpty()
            cache[current.tab] = CachedPostsPage(merged, page?.nextCursor, page?.migrated != false)
            _state.update {
                it.copy(
                    refreshing = false,
                    posts = merged,
                    nextCursor = page?.nextCursor,
                )
            }
        }
    }
}
