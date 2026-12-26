package com.ravikisan.platform.compose.ui.screens.social

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.core.contract.CommunityCommentDto
import com.ravikisan.platform.compose.core.contract.CommunityFeedPostDto
import com.ravikisan.platform.compose.core.contract.CreateCommunityCommentRequest
import com.ravikisan.platform.compose.core.contract.CreateCommunityPostRequest
import com.ravikisan.platform.compose.core.network.FreshTokenResolver
import com.ravikisan.platform.compose.data.api.RnApi
import com.ravikisan.platform.compose.data.session.SessionStore
import dagger.hilt.android.lifecycle.HiltViewModel
import javax.inject.Inject
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

/** The three post views the community board offers. */
enum class PostsTab(val label: String, val channel: String? = null) {
    FEED("Doubt", "doubt"), NATURE("Nature", "nature"), MINE("My posts"), SAVED("Saved");

    fun visible(posts: List<CommunityFeedPostDto>) = when (this) {
        FEED -> posts.filterNot { it.author?.id == "rn-study-assistant" }
        NATURE -> posts.filter { it.author?.id == "rn-study-assistant" }
        else -> posts
    }
}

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
    val isSignedIn: Boolean = false,
    val creatingPost: Boolean = false,
    val actionMessage: String? = null,
    val activePost: CommunityFeedPostDto? = null,
    val commentsLoading: Boolean = false,
    val comments: List<CommunityCommentDto> = emptyList(),
    val commentsError: String? = null,
    val submittingComment: Boolean = false,
    val botReplyPending: Boolean = false,
    val replyTarget: CommunityCommentDto? = null,
    val currentUserId: String? = null,
    val isOwner: Boolean = false,
    val deletingPostIds: Set<String> = emptySet(),
) {
    fun canDelete(post: CommunityFeedPostDto): Boolean =
        isOwner || (!currentUserId.isNullOrBlank() && post.author?.id == currentUserId)
}

private const val COMMUNITY_BOT_ID = "rn-study-assistant"
private val VEER_MENTION_REGEX = Regex("""(?:^|[^\w@])@(?:community-bot|verner(?:[-_]?ai)?)\b""", RegexOption.IGNORE_CASE)

/**
 * Community post lists with stale-while-revalidate per-tab caching, full
 * Like / Comment / Share / Save interactions, threaded replies, @mentions,
 * all-tier posting, and automatic polling for @Verner AI's friendly reply.
 */
@HiltViewModel
class CommunityPostsViewModel @Inject constructor(
    private val api: RnApi,
    private val sessionStore: SessionStore,
) : ViewModel() {

    private val cache = mutableMapOf<PostsTab, CachedPostsPage>()

    private fun viewerIdentity(): Pair<String?, Boolean> {
        val user = sessionStore.getUser()
        val uid = user?.id?.trim()?.takeIf { it.isNotEmpty() }
        val owner = user?.role?.equals("owner", ignoreCase = true) == true ||
            user?.plan?.equals("owner", ignoreCase = true) == true
        return uid to owner
    }

    private val _state = MutableStateFlow(
        viewerIdentity().let { (uid, owner) ->
            CommunityPostsState(
                isSignedIn = sessionStore.isSignedIn,
                currentUserId = uid,
                isOwner = owner,
            )
        },
    )
    val state: StateFlow<CommunityPostsState> = _state.asStateFlow()

    init { load(PostsTab.FEED) }

    private suspend fun resolveAuthHeader(required: Boolean = false): String? {
        val token = if (required || sessionStore.isSignedIn) {
            FreshTokenResolver.resolveAsync(sessionStore) ?: sessionStore.getAccessToken()
        } else {
            sessionStore.getAccessToken()
        }
        return token?.trim()?.takeIf { it.isNotEmpty() }?.let { "Bearer $it" }
    }

    private fun updatePostEverywhere(postId: String, transform: (CommunityFeedPostDto) -> CommunityFeedPostDto) {
        cache.keys.toList().forEach { tab ->
            val page = cache[tab] ?: return@forEach
            val updated = page.posts.map { if (it.id == postId) transform(it) else it }
            cache[tab] = page.copy(posts = updated)
        }
        _state.update { s ->
            s.copy(
                posts = s.posts.map { if (it.id == postId) transform(it) else it },
                activePost = s.activePost?.let { if (it.id == postId) transform(it) else it },
            )
        }
    }

    fun clearActionMessage() {
        _state.update { it.copy(actionMessage = null) }
    }

    fun select(tab: PostsTab) {
        if (_state.value.tab != tab) load(tab)
    }

    fun refresh() {
        load(_state.value.tab)
    }

    fun load(tab: PostsTab) {
        val cached = cache[tab]
        val (uid, owner) = viewerIdentity()
        _state.update {
            it.copy(
                tab = tab,
                isSignedIn = sessionStore.isSignedIn,
                currentUserId = uid,
                isOwner = owner,
                loading = cached == null,
                refreshing = cached != null,
                error = null,
                posts = cached?.posts ?: emptyList(),
                nextCursor = cached?.nextCursor,
            )
        }
        viewModelScope.launch {
            val auth = resolveAuthHeader(required = tab.channel == null)
            val result = runCatching {
                when (tab) {
                    PostsTab.FEED, PostsTab.NATURE -> api.communityFeed(channel = tab.channel, authorization = auth)
                    PostsTab.MINE -> api.communityFeedMine(authorization = auth)
                    PostsTab.SAVED -> api.communityFeedSaved(authorization = auth)
                }
            }
            val response = result.getOrNull()
            if (response != null && response.isSuccessful) {
                val page = response.body()
                val posts = tab.visible(page?.posts.orEmpty())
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
            val auth = resolveAuthHeader(required = current.tab.channel == null)
            val result = runCatching {
                when (current.tab) {
                    PostsTab.FEED, PostsTab.NATURE -> api.communityFeed(channel = current.tab.channel, authorization = auth, cursor = cursor)
                    PostsTab.MINE -> api.communityFeedMine(authorization = auth, cursor = cursor)
                    PostsTab.SAVED -> api.communityFeedSaved(authorization = auth, cursor = cursor)
                }
            }
            val page = result.getOrNull()?.takeIf { it.isSuccessful }?.body()
            if (_state.value.tab != current.tab) return@launch
            if (page == null) {
                _state.update { it.copy(refreshing = false, actionMessage = "Could not load more posts. Try again.") }
                return@launch
            }
            val merged = (_state.value.posts + current.tab.visible(page.posts.orEmpty())).distinctBy { it.id }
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

    fun toggleLike(postId: String) {
        viewModelScope.launch {
            val auth = resolveAuthHeader(required = true)
            if (auth == null) {
                _state.update { it.copy(actionMessage = "Sign in to like posts.") }
                return@launch
            }
            val before = _state.value.posts.find { it.id == postId }
                ?: _state.value.activePost?.takeIf { it.id == postId }
                ?: return@launch
            val nextLiked = !before.likedByYou
            val nextCount = (before.likeCount + if (nextLiked) 1 else -1).coerceAtLeast(0)
            updatePostEverywhere(postId) { it.copy(likedByYou = nextLiked, likeCount = nextCount) }

            val response = runCatching { api.toggleCommunityPostLike(auth, postId) }.getOrNull()
            if (response != null && response.isSuccessful) {
                val body = response.body()
                if (body != null) {
                    updatePostEverywhere(postId) { it.copy(likedByYou = body.likedByYou, likeCount = body.likeCount) }
                }
            } else {
                updatePostEverywhere(postId) { it.copy(likedByYou = before.likedByYou, likeCount = before.likeCount) }
                _state.update { it.copy(actionMessage = "Could not update like right now.") }
            }
        }
    }

    fun toggleSave(postId: String) {
        viewModelScope.launch {
            val auth = resolveAuthHeader(required = true)
            if (auth == null) {
                _state.update { it.copy(actionMessage = "Sign in to save posts.") }
                return@launch
            }
            val before = _state.value.posts.find { it.id == postId }
                ?: _state.value.activePost?.takeIf { it.id == postId }
                ?: return@launch
            val nextSaved = !before.savedByYou
            val nextCount = (before.saveCount + if (nextSaved) 1 else -1).coerceAtLeast(0)
            updatePostEverywhere(postId) { it.copy(savedByYou = nextSaved, saveCount = nextCount) }

            val response = runCatching { api.toggleCommunityPostSave(auth, postId) }.getOrNull()
            if (response != null && response.isSuccessful) {
                val body = response.body()
                if (body != null) {
                    updatePostEverywhere(postId) { it.copy(savedByYou = body.savedByYou, saveCount = body.saveCount) }
                }
                cache.remove(PostsTab.SAVED)
                _state.update { it.copy(actionMessage = if (body?.savedByYou ?: nextSaved) "Saved to your bookmarks" else "Removed from Saved") }
            } else {
                updatePostEverywhere(postId) { it.copy(savedByYou = before.savedByYou, saveCount = before.saveCount) }
                _state.update { it.copy(actionMessage = "Could not save post right now.") }
            }
        }
    }

    fun recordShare(postId: String) {
        viewModelScope.launch {
            val auth = resolveAuthHeader(required = false) ?: return@launch
            val response = runCatching { api.recordCommunityPostShare(auth, postId) }.getOrNull()
            val body = response?.takeIf { it.isSuccessful }?.body() ?: return@launch
            updatePostEverywhere(postId) { it.copy(shareCount = body.shareCount) }
        }
    }

    fun deletePost(postId: String) {
        if (postId in _state.value.deletingPostIds) return
        viewModelScope.launch {
            val auth = resolveAuthHeader(required = true)
            if (auth == null) {
                _state.update { it.copy(actionMessage = "Sign in to delete posts.") }
                return@launch
            }
            val cacheSnapshot = cache.toMap()
            val postsSnapshot = _state.value.posts
            val activeSnapshot = _state.value.activePost

            cache.keys.toList().forEach { tab ->
                val page = cache[tab] ?: return@forEach
                cache[tab] = page.copy(posts = page.posts.filterNot { it.id == postId })
            }
            _state.update { s ->
                s.copy(
                    deletingPostIds = s.deletingPostIds + postId,
                    posts = s.posts.filterNot { it.id == postId },
                    activePost = s.activePost?.takeUnless { it.id == postId },
                    actionMessage = null,
                )
            }

            val response = runCatching { api.deleteCommunityPost(auth, postId) }.getOrNull()
            if (response != null && response.isSuccessful) {
                _state.update { s ->
                    s.copy(
                        deletingPostIds = s.deletingPostIds - postId,
                        actionMessage = "Post deleted",
                    )
                }
            } else {
                cache.clear()
                cache.putAll(cacheSnapshot)
                val msg = when (response?.code()) {
                    401 -> "Sign in to delete posts."
                    403 -> "You can only delete your own posts."
                    else -> "Could not delete post right now."
                }
                _state.update { s ->
                    s.copy(
                        deletingPostIds = s.deletingPostIds - postId,
                        posts = postsSnapshot,
                        activePost = activeSnapshot,
                        actionMessage = msg,
                    )
                }
            }
        }
    }

    fun createPost(
        title: String,
        body: String,
        category: String,
        askVeer: Boolean,
        onSuccess: () -> Unit,
    ) {
        val cleanTitle = title.trim()
        val cleanBody = body.trim()
        if (cleanTitle.length < 4) {
            _state.update { it.copy(actionMessage = "Title must be at least 4 characters.") }
            return
        }
        if (cleanBody.isEmpty()) {
            _state.update { it.copy(actionMessage = "Write your question or post first.") }
            return
        }
        viewModelScope.launch {
            val auth = resolveAuthHeader(required = true)
            if (auth == null) {
                _state.update { it.copy(actionMessage = "Sign in to post in Community.") }
                return@launch
            }
            val mentionsVeer = VEER_MENTION_REGEX.containsMatchIn("$cleanTitle\n$cleanBody")
            val finalBody = if (askVeer && !mentionsVeer) "$cleanBody\n\n@Verner" else cleanBody
            val expectVeerReply = askVeer || mentionsVeer
            _state.update { it.copy(creatingPost = true, actionMessage = null) }

            val allowedCategories = setOf("general", "physics", "chemistry", "biology", "mathematics", "english", "nepali")
            val normalizedCategory = category.trim().lowercase().let { if (it in allowedCategories) it else "general" }
            val response = runCatching {
                api.createCommunityPost(
                    authorization = auth,
                    body = CreateCommunityPostRequest(
                        title = cleanTitle,
                        body = finalBody,
                        category = normalizedCategory,
                        kind = if (expectVeerReply) "question" else "discussion",
                        askVeer = expectVeerReply,
                    ),
                )
            }.getOrNull()

            val created = response?.takeIf { it.isSuccessful }?.body()?.post
            if (created == null) {
                val serverDetail = runCatching {
                    val rawErr = response?.errorBody()?.string().orEmpty()
                    if (rawErr.isNotBlank()) {
                        org.json.JSONObject(rawErr).optString("error").takeIf { it.isNotBlank() }
                    } else null
                }.getOrNull()
                _state.update {
                    it.copy(
                        creatingPost = false,
                        actionMessage = when {
                            serverDetail != null -> serverDetail
                            response != null -> "Could not publish post (${response.code()})."
                            else -> "Network error while posting."
                        },
                    )
                }
                return@launch
            }

            listOf(PostsTab.FEED, PostsTab.MINE).forEach { t ->
                val existing = cache[t]?.posts.orEmpty()
                cache[t] = CachedPostsPage(
                    posts = listOf(created) + existing.filterNot { it.id == created.id },
                    nextCursor = cache[t]?.nextCursor,
                    migrated = true,
                )
            }
            _state.update { s ->
                s.copy(
                    creatingPost = false,
                    posts = if (s.tab == PostsTab.SAVED || s.tab == PostsTab.NATURE) s.posts else listOf(created) + s.posts.filterNot { it.id == created.id },
                    actionMessage = if (expectVeerReply) "Posted! Verner AI is replying shortly…" else "Post published!",
                )
            }
            onSuccess()

            if (expectVeerReply) {
                pollForPostReply(created.id)
            }
        }
    }

    private fun pollForPostReply(postId: String) {
        viewModelScope.launch {
            val auth = resolveAuthHeader(required = false)
            for (waitMs in listOf(4_500L, 8_000L)) {
                delay(waitMs)
                val detail = runCatching { api.communityPostDetail(auth, postId) }
                    .getOrNull()?.takeIf { it.isSuccessful }?.body()?.post ?: continue
                updatePostEverywhere(postId) {
                    it.copy(
                        commentCount = detail.commentCount,
                        likeCount = detail.likeCount,
                        shareCount = detail.shareCount,
                        saveCount = detail.saveCount,
                    )
                }
                if (_state.value.activePost?.id == postId) {
                    _state.update {
                        it.copy(
                            comments = detail.comments,
                            botReplyPending = detail.comments.none { c -> c.author?.id == COMMUNITY_BOT_ID },
                        )
                    }
                }
                if (detail.comments.any { c -> c.author?.id == COMMUNITY_BOT_ID }) break
            }
        }
    }

    fun openComments(post: CommunityFeedPostDto) {
        _state.update {
            it.copy(
                activePost = post,
                commentsLoading = true,
                commentsError = null,
                comments = emptyList(),
                replyTarget = null,
                botReplyPending = false,
            )
        }
        viewModelScope.launch {
            val auth = resolveAuthHeader(required = false)
            val response = runCatching { api.communityPostDetail(auth, post.id) }.getOrNull()
            val detail = response?.takeIf { it.isSuccessful }?.body()?.post
            if (detail != null) {
                updatePostEverywhere(post.id) {
                    it.copy(
                        commentCount = detail.commentCount,
                        likeCount = detail.likeCount,
                        likedByYou = detail.likedByYou,
                        shareCount = detail.shareCount,
                        saveCount = detail.saveCount,
                        savedByYou = detail.savedByYou,
                    )
                }
                _state.update {
                    it.copy(
                        commentsLoading = false,
                        comments = detail.comments,
                        commentsError = null,
                    )
                }
            } else {
                _state.update {
                    it.copy(
                        commentsLoading = false,
                        commentsError = if (response != null) "Could not load comments (${response.code()})." else "Network error loading comments.",
                    )
                }
            }
        }
    }

    fun closeComments() {
        _state.update {
            it.copy(
                activePost = null,
                comments = emptyList(),
                commentsError = null,
                replyTarget = null,
                botReplyPending = false,
            )
        }
    }

    fun setReplyTarget(comment: CommunityCommentDto?) {
        _state.update { it.copy(replyTarget = comment) }
    }

    fun submitComment(postId: String, text: String, onCleared: () -> Unit) {
        val clean = text.trim()
        if (clean.isEmpty()) return
        viewModelScope.launch {
            val auth = resolveAuthHeader(required = true)
            if (auth == null) {
                _state.update { it.copy(commentsError = "Sign in to comment or reply.") }
                return@launch
            }
            val target = _state.value.replyTarget
            val wantsBot = target?.author?.id == COMMUNITY_BOT_ID || VEER_MENTION_REGEX.containsMatchIn(clean)
            _state.update { it.copy(submittingComment = true, commentsError = null) }

            val response = runCatching {
                api.createCommunityComment(
                    authorization = auth,
                    postId = postId,
                    body = CreateCommunityCommentRequest(
                        body = clean,
                        followUpToBot = wantsBot,
                        replyToCommentId = target?.id,
                    ),
                )
            }.getOrNull()

            val body = response?.takeIf { it.isSuccessful }?.body()
            val added = body?.comment
            if (added == null) {
                _state.update {
                    it.copy(
                        submittingComment = false,
                        commentsError = if (response != null) "Could not post comment (${response.code()})." else "Network error posting comment.",
                    )
                }
                return@launch
            }

            val botPending = body.botReplyPending
            val newCount = (_state.value.comments.size + 1)
            updatePostEverywhere(postId) { it.copy(commentCount = maxOf(it.commentCount + 1, newCount)) }
            _state.update {
                it.copy(
                    submittingComment = false,
                    comments = it.comments + added,
                    replyTarget = null,
                    botReplyPending = botPending,
                )
            }
            onCleared()

            if (botPending) {
                val expectedBotCount = _state.value.comments.count { c -> c.author?.id == COMMUNITY_BOT_ID } + 1
                for (waitMs in listOf(4_000L, 7_500L)) {
                    delay(waitMs)
                    val refreshed = runCatching { api.communityPostDetail(auth, postId) }
                        .getOrNull()?.takeIf { it.isSuccessful }?.body()?.post ?: continue
                    updatePostEverywhere(postId) { it.copy(commentCount = refreshed.commentCount) }
                    val botNow = refreshed.comments.count { c -> c.author?.id == COMMUNITY_BOT_ID }
                    if (_state.value.activePost?.id == postId) {
                        _state.update {
                            it.copy(
                                comments = refreshed.comments,
                                botReplyPending = botNow < expectedBotCount && waitMs == 4_000L,
                            )
                        }
                    }
                    if (botNow >= expectedBotCount) break
                }
            }
        }
    }

    fun toggleCommentLike(commentId: String) {
        viewModelScope.launch {
            val auth = resolveAuthHeader(required = true)
            if (auth == null) {
                _state.update { it.copy(commentsError = "Sign in to like comments.") }
                return@launch
            }
            val before = _state.value.comments.find { it.id == commentId } ?: return@launch
            val nextLiked = !before.likedByYou
            val nextCount = (before.likeCount + if (nextLiked) 1 else -1).coerceAtLeast(0)
            _state.update { s ->
                s.copy(
                    comments = s.comments.map {
                        if (it.id == commentId) it.copy(likedByYou = nextLiked, likeCount = nextCount) else it
                    },
                )
            }
            val response = runCatching { api.toggleCommunityCommentLike(auth, commentId) }.getOrNull()
            val body = response?.takeIf { it.isSuccessful }?.body()
            if (body != null) {
                _state.update { s ->
                    s.copy(
                        comments = s.comments.map {
                            if (it.id == commentId) it.copy(likedByYou = body.likedByYou, likeCount = body.likeCount) else it
                        },
                    )
                }
            } else {
                _state.update { s ->
                    s.copy(
                        comments = s.comments.map {
                            if (it.id == commentId) it.copy(likedByYou = before.likedByYou, likeCount = before.likeCount) else it
                        },
                    )
                }
            }
        }
    }
}
