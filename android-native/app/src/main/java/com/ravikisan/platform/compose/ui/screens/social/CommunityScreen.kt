package com.ravikisan.platform.compose.ui.screens.social

import android.content.Intent
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowRight
import androidx.compose.material.icons.automirrored.filled.Reply
import androidx.compose.material.icons.automirrored.filled.Send
import androidx.compose.material.icons.filled.AlternateEmail
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Bookmark
import androidx.compose.material.icons.filled.BookmarkBorder
import androidx.compose.material.icons.filled.ChatBubbleOutline
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.DeleteOutline
import androidx.compose.material.icons.filled.Description
import androidx.compose.material.icons.filled.Edit
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material.icons.filled.FavoriteBorder
import androidx.compose.material.icons.filled.Functions
import androidx.compose.material.icons.filled.Groups
import androidx.compose.material.icons.filled.Info
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.MenuBook
import androidx.compose.material.icons.filled.Notifications
import androidx.compose.material.icons.filled.PersonAdd
import androidx.compose.material.icons.filled.PictureAsPdf
import androidx.compose.material.icons.filled.Quiz
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.Search
import com.ravikisan.platform.compose.ui.components.common.SwitchableTabItem
import com.ravikisan.platform.compose.ui.components.common.SwitchableTabStyle
import com.ravikisan.platform.compose.ui.components.common.SwitchableTabsContainer
import androidx.compose.material.icons.filled.Science
import androidx.compose.material.icons.filled.School
import androidx.compose.material.icons.filled.Share
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import com.ravikisan.platform.compose.ui.components.common.RnListCardSkeleton
import com.ravikisan.platform.compose.ui.components.common.rememberRnShimmerBrush
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ravikisan.platform.compose.core.contract.CommunityCommentDto
import com.ravikisan.platform.compose.core.contract.CommunityFeedPostDto
import com.ravikisan.platform.compose.ui.components.chat.ChatMarkdown
import com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel
import com.ravikisan.platform.compose.ui.theme.RnAccent

/**
 * Community hub combining:
 *  - **Posts**: fast stale-while-revalidate feed with shimmer skeletons,
 *    sanitized scenic study-pause captions, and SVG/photo markdown rendering.
 *  - **CEE sets**: bundled 200-mark model-question templates.
 *  - **Resources**: in-tab academic Resource Hub available to **Plus, Pro & Owner**.
 */
@Composable
fun CommunityScreen(
    onOpenCeeSet: (CeeSetEntry) -> Unit = {},
    onOpenResources: () -> Unit = {},
    access: StudyAccessLevel = StudyAccessLevel.GUEST,
    onOpenPath: (String) -> Unit = {},
    onOpenPlans: () -> Unit = {},
    onSignIn: () -> Unit = {},
    postsViewModel: CommunityPostsViewModel = hiltViewModel(),
) {
    val context = LocalContext.current
    val ceeSets = remember { loadCeeSets(context) }
    val postsState by postsViewModel.state.collectAsStateWithLifecycle()
    var selectedTab by rememberSaveable { mutableStateOf("Posts") }
    androidx.activity.compose.BackHandler(enabled = selectedTab != "Posts") { selectedTab = "Posts" }

    if (selectedTab == "Search") {
        com.ravikisan.platform.compose.ui.screens.users.UsersScreen(
            onNavigatePath = onOpenPath,
            onOpenAuth = onSignIn,
            onBack = { selectedTab = "Posts" },
        )
        return
    }
    if (selectedTab == "Groups") {
        StudyGroupsView(
            onBack = { selectedTab = "Chats" },
            onOpenLounge = { onOpenPath("/ai/community/chat") },
        )
        return
    }

    Column(Modifier.fillMaxSize()) {
        Row(
            modifier = Modifier.fillMaxWidth().background(MaterialTheme.colorScheme.primary).padding(start = 16.dp, end = 4.dp, top = 12.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Text(if (selectedTab == "Posts") "Community" else selectedTab, Modifier.weight(1f),
                color = MaterialTheme.colorScheme.onPrimary, style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
            if (selectedTab == "Friends" || selectedTab == "Chats") {
                IconButton(onClick = { selectedTab = "Groups" }) {
                    Icon(Icons.Filled.Groups, "Study groups", tint = MaterialTheme.colorScheme.onPrimary)
                }
                IconButton(onClick = { selectedTab = "Search" }) {
                    Icon(Icons.Filled.PersonAdd, "Find students", tint = MaterialTheme.colorScheme.onPrimary)
                }
            } else {
                IconButton(onClick = { selectedTab = "Search" }) {
                    Icon(Icons.Filled.Search, "Find students", tint = MaterialTheme.colorScheme.onPrimary)
                }
            }
            if (selectedTab == "Posts") {
                IconButton(onClick = postsViewModel::refresh) {
                    Icon(
                        Icons.Filled.Refresh,
                        contentDescription = "Refresh feed",
                        tint = MaterialTheme.colorScheme.onPrimary,
                    )
                }
            }
        }
        val topTabs = remember(postsState.isSignedIn) {
            if (postsState.isSignedIn) {
                listOf(
                    SwitchableTabItem(id = "Posts", label = "Community"),
                    SwitchableTabItem(id = "Friends", label = "Friends"),
                    SwitchableTabItem(id = "Chats", label = "Chats"),
                    SwitchableTabItem(id = "CEE sets", label = "CEE Sets"),
                    SwitchableTabItem(id = "Resources", label = "Resources"),
                )
            } else {
                listOf(
                    SwitchableTabItem(id = "Posts", label = "Community"),
                    SwitchableTabItem(id = "CEE sets", label = "CEE Sets"),
                    SwitchableTabItem(id = "Resources", label = "Resources"),
                )
            }
        }
        val selectedTopIndex = topTabs.indexOfFirst { it.id == selectedTab }.let { if (it >= 0) it else 0 }
        SwitchableTabsContainer(
            tabs = topTabs,
            selectedIndex = selectedTopIndex,
            onSelectIndex = { idx -> selectedTab = topTabs[idx].id },
            style = SwitchableTabStyle.PRIMARY_HEADER_SCROLLABLE,
            headerContainerColor = MaterialTheme.colorScheme.primary,
            headerContentColor = MaterialTheme.colorScheme.onPrimary,
            modifier = Modifier.weight(1f).fillMaxWidth(),
        ) { pageIdx ->
            when (topTabs[pageIdx].id) {
                "Friends", "Chats" -> ConnectionsPanel(topTabs[pageIdx].id, onSignIn, onOpenPath, { selectedTab = it })
                "CEE sets" -> {
                    if (access.rank < StudyAccessLevel.PRO.rank) {
                        Column(
                            Modifier.fillMaxSize().padding(20.dp),
                            verticalArrangement = Arrangement.spacedBy(12.dp),
                        ) {
                            Surface(
                                shape = RoundedCornerShape(16.dp),
                                color = MaterialTheme.colorScheme.surface,
                                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.6f)),
                                modifier = Modifier.fillMaxWidth(),
                            ) {
                                Column(
                                    Modifier.padding(20.dp),
                                    verticalArrangement = Arrangement.spacedBy(10.dp),
                                ) {
                                    Text(
                                        "CEE sets are for Pro & Owner",
                                        style = MaterialTheme.typography.titleMedium,
                                        fontWeight = FontWeight.Bold,
                                    )
                                    Text(
                                        "Live CEE sets, practice sets and templates are available on Pro and Owner plans.",
                                        style = MaterialTheme.typography.bodySmall,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                                    )
                                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                        if (access == StudyAccessLevel.GUEST) {
                                            Button(onClick = onSignIn, shape = RoundedCornerShape(10.dp)) { Text("Sign in") }
                                        }
                                        OutlinedButton(onClick = onOpenPlans, shape = RoundedCornerShape(10.dp)) { Text("View plans") }
                                    }
                                }
                            }
                        }
                    } else {
                        var ceeTabIdx by rememberSaveable { mutableIntStateOf(0) }
                        val ceeSubTabs = remember {
                            listOf(
                                SwitchableTabItem(id = "live", label = "Live CEE sets"),
                                SwitchableTabItem(id = "practice", label = "Practice & templates"),
                            )
                        }
                        SwitchableTabsContainer(
                            tabs = ceeSubTabs,
                            selectedIndex = ceeTabIdx,
                            onSelectIndex = { ceeTabIdx = it },
                            style = SwitchableTabStyle.PILL_ROW,
                            tabBarPaddingHorizontal = 16.dp,
                            modifier = Modifier.fillMaxSize(),
                        ) { subIdx ->
                            if (subIdx == 0) {
                                Column(modifier = Modifier.fillMaxSize().verticalScroll(rememberScrollState())) {
                                    LiveModelSetsSection(
                                        kind = "cee",
                                        title = "Live CEE Model Sets",
                                        limit = 100,
                                    )
                                    if (ceeSets.isNotEmpty()) {
                                        CeeSetsSection(sets = ceeSets, onOpen = onOpenCeeSet)
                                    }
                                }
                            } else {
                                com.ravikisan.platform.compose.ui.screens.practice.PracticeHubScreen(
                                    onStartQuiz = { quizId -> onOpenPath("/quiz/$quizId") },
                                )
                            }
                        }
                    }
                }
                "Resources" -> ResourcesTab(
                    access = access,
                    onOpenResources = onOpenResources,
                    onOpenPath = onOpenPath,
                    onOpenPlans = onOpenPlans,
                    onSignIn = onSignIn,
                )
                else -> PostsBoard(
                    state = postsState,
                    access = access,
                    onSelectTab = postsViewModel::select,
                    onProfile = onOpenPath,
                    onSection = { selectedTab = it },
                    onRetry = postsViewModel::refresh,
                    onLoadMore = postsViewModel::loadMore,
                    onLike = postsViewModel::toggleLike,
                    onSave = postsViewModel::toggleSave,
                    onShare = { post ->
                        val webOrigin = com.ravikisan.platform.compose.core.network.WebSessionCookieSync.WEB_ORIGIN
                        val link = "$webOrigin/ai/community/posts/${post.id}"
                        val sendIntent = Intent(Intent.ACTION_SEND).apply {
                            type = "text/plain"
                            putExtra(Intent.EXTRA_SUBJECT, post.title.ifBlank { "Verner Community" })
                            putExtra(Intent.EXTRA_TEXT, "${post.title}\n\n$link")
                        }
                        runCatching {
                            context.startActivity(Intent.createChooser(sendIntent, "Share post"))
                        }
                        postsViewModel.recordShare(post.id)
                    },
                    onOpenComments = postsViewModel::openComments,
                    onCloseComments = postsViewModel::closeComments,
                    onSetReplyTarget = postsViewModel::setReplyTarget,
                    onSubmitComment = postsViewModel::submitComment,
                    onLikeComment = postsViewModel::toggleCommentLike,
                    onCreatePost = postsViewModel::createPost,
                    onDeletePost = postsViewModel::deletePost,
                    onClearMessage = postsViewModel::clearActionMessage,
                    onSignIn = onSignIn,
                )
            }
        }
    }
}

private val POST_CATEGORIES = listOf(
    "general" to "General",
    "physics" to "Physics",
    "chemistry" to "Chemistry",
    "biology" to "Biology",
    "mathematics" to "Math",
    "english" to "English",
    "nepali" to "Nepali",
)

/** The post board: all-tier composer + Feed/My posts/Saved + official Like/Comment/Share/Save + threaded comments. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun PostsBoard(
    state: CommunityPostsState,
    access: StudyAccessLevel,
    onSelectTab: (PostsTab) -> Unit,
    onProfile: (String) -> Unit,
    onSection: (String) -> Unit,
    onRetry: () -> Unit,
    onLoadMore: () -> Unit,
    onLike: (String) -> Unit,
    onSave: (String) -> Unit,
    onShare: (CommunityFeedPostDto) -> Unit,
    onOpenComments: (CommunityFeedPostDto) -> Unit,
    onCloseComments: () -> Unit,
    onSetReplyTarget: (CommunityCommentDto?) -> Unit,
    onSubmitComment: (String, String, () -> Unit) -> Unit,
    onLikeComment: (String) -> Unit,
    onCreatePost: (String, String, String, Boolean, () -> Unit) -> Unit,
    onDeletePost: (String) -> Unit,
    onClearMessage: () -> Unit,
    onSignIn: () -> Unit,
) {
    var showComposer by remember { mutableStateOf(false) }
    var pendingDeletePost by remember { mutableStateOf<CommunityFeedPostDto?>(null) }

    LaunchedEffect(state.isSignedIn) {
        if (!state.isSignedIn && state.tab != PostsTab.NATURE) {
            onSelectTab(PostsTab.NATURE)
        }
    }

    Column(Modifier.fillMaxSize()) {
        Row(
            Modifier
                .fillMaxWidth()
                .horizontalScroll(rememberScrollState())
                .padding(horizontal = 16.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            if (state.isSignedIn) {
                PostsTab.entries.forEach { tab ->
                    FilterChip(shape = CircleShape, colors = androidx.compose.material3.FilterChipDefaults.filterChipColors(
                        selectedContainerColor = MaterialTheme.colorScheme.primary, selectedLabelColor = MaterialTheme.colorScheme.onPrimary,
                    ), selected = state.tab == tab, onClick = { onSelectTab(tab) }, label = { Text(tab.label) })
                }
                listOf("CEE sets", "Resources").forEach { section ->
                    FilterChip(shape = CircleShape, colors = androidx.compose.material3.FilterChipDefaults.filterChipColors(
                        selectedContainerColor = MaterialTheme.colorScheme.primary, selectedLabelColor = MaterialTheme.colorScheme.onPrimary,
                    ), selected = false, onClick = { onSection(section) }, label = { Text(section) })
                }
            } else {
                FilterChip(
                    shape = CircleShape,
                    colors = androidx.compose.material3.FilterChipDefaults.filterChipColors(
                        selectedContainerColor = MaterialTheme.colorScheme.primary,
                        selectedLabelColor = MaterialTheme.colorScheme.onPrimary,
                    ),
                    selected = true,
                    onClick = {},
                    label = { Text("Nature") },
                )
            }
        }
        Spacer(Modifier.height(6.dp))
        if (state.tab == PostsTab.NATURE) {
            Text("Nature with Verner AI · Daily field notes", modifier = Modifier.padding(horizontal = 16.dp, vertical = 8.dp),
                color = MaterialTheme.colorScheme.primary, fontWeight = FontWeight.Bold)
        } else Surface(
            shape = RoundedCornerShape(14.dp),
            color = MaterialTheme.colorScheme.surface,
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.primary.copy(alpha = 0.28f)),
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp)
                .clickable {
                    if (access == StudyAccessLevel.GUEST && !state.isSignedIn) onSignIn()
                    else showComposer = true
                },
        ) {
            Row(
                Modifier.padding(horizontal = 14.dp, vertical = 11.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                Box(
                    Modifier
                        .size(30.dp)
                        .clip(CircleShape)
                        .background(Brush.linearGradient(listOf(RnAccent.teal, RnAccent.blue))),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(Icons.Filled.AutoAwesome, contentDescription = null, tint = Color.White, modifier = Modifier.size(16.dp))
                }
                Text(
                    "Ask a doubt or share your notes…",
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    modifier = Modifier.weight(1f),
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
                Icon(Icons.Filled.Edit, contentDescription = "Create post", tint = MaterialTheme.colorScheme.primary, modifier = Modifier.size(18.dp))
            }
        }
        if (!state.actionMessage.isNullOrBlank()) {
            Spacer(Modifier.height(6.dp))
            Surface(
                shape = RoundedCornerShape(10.dp),
                color = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.85f),
                modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp),
            ) {
                Row(
                    Modifier.padding(horizontal = 12.dp, vertical = 6.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Text(
                        state.actionMessage,
                        style = MaterialTheme.typography.labelMedium,
                        color = MaterialTheme.colorScheme.onPrimaryContainer,
                        modifier = Modifier.weight(1f),
                    )
                    IconButton(onClick = onClearMessage, modifier = Modifier.size(24.dp)) {
                        Icon(Icons.Filled.Close, contentDescription = "Dismiss", modifier = Modifier.size(14.dp))
                    }
                }
            }
        }
        if (state.refreshing) {
            Spacer(Modifier.height(6.dp))
            LinearProgressIndicator(
                modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp).height(2.dp).clip(CircleShape),
                color = MaterialTheme.colorScheme.primary,
                trackColor = MaterialTheme.colorScheme.surfaceVariant,
            )
        }
        Spacer(Modifier.height(8.dp))
        when {
            state.loading && state.posts.isEmpty() -> CommunityPostSkeletonList()
            state.error != null -> Column(
                Modifier.padding(24.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                Text(
                    if (state.error.contains("host", true) || state.error.contains("connect", true))
                        "Community needs an internet connection. Reconnect and try again."
                    else "Posts could not load. Try again in a moment.",
                    style = MaterialTheme.typography.bodyMedium,
                )
                OutlinedButton(onClick = onRetry, shape = RoundedCornerShape(10.dp)) {
                    Text("Retry")
                }
            }
            state.posts.isEmpty() -> Column(Modifier.padding(32.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                if (state.nextCursor != null) TextButton(onClick = onLoadMore) { Text("Load more") }
                Text("Nothing here yet", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
                Text(
                    if (state.tab == PostsTab.NATURE) "Verner AI’s next nature post will appear here." else "Posts from the community board appear here.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
            else -> LazyColumn(
                state = androidx.compose.foundation.lazy.rememberLazyListState().also { listState ->
                    com.ravikisan.platform.compose.ui.components.shell.BottomBarScrollSignal.observe(listState)
                },
                modifier = Modifier.fillMaxSize(),
                contentPadding = PaddingValues(horizontal = 16.dp, vertical = 8.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                items(state.posts, key = { it.id }) { post ->
                    val ctx = androidx.compose.ui.platform.LocalContext.current
                    PostCard(
                        onProfile = onProfile,
                        post = post,
                        canDelete = state.canDelete(post),
                        deleting = post.id in state.deletingPostIds,
                        onDelete = { pendingDeletePost = post },
                        onLike = { onLike(post.id) },
                        onComment = { onOpenComments(post) },
                        onShare = { onShare(post) },
                        onSave = {
                            onSave(post.id)
                            val postTitle = post.title?.takeIf { it.isNotBlank() } ?: post.body.take(80)
                            val authorName = post.author?.fullName?.takeIf { it.isNotBlank() } ?: "Community"
                            com.ravikisan.platform.compose.data.local.BookmarkStore.toggle(
                                context = ctx,
                                id = "post_${post.id}",
                                title = postTitle,
                                subtitle = "$authorName · ${post.category}",
                                href = "/ai/community/posts/${post.id}",
                                kind = "post",
                            )
                        },
                    )
                }
                if (state.nextCursor != null) {
                    item(key = "load-more") {
                        TextButton(onClick = onLoadMore, modifier = Modifier.fillMaxWidth()) {
                            Text(if (state.refreshing) "Loading more…" else "Load more posts")
                        }
                    }
                }
            }
        }
    }

    if (showComposer) {
        NewCommunityPostDialog(
            creating = state.creatingPost,
            onDismiss = { if (!state.creatingPost) showComposer = false },
            onPublish = { title, body, category, askVeer ->
                onCreatePost(title, body, category, askVeer) { showComposer = false }
            },
        )
    }

    pendingDeletePost?.let { target ->
        AlertDialog(
            onDismissRequest = { pendingDeletePost = null },
            title = { Text("Delete post?") },
            text = { Text("This permanently removes this post and its replies.") },
            confirmButton = {
                TextButton(
                    onClick = {
                        onDeletePost(target.id)
                        pendingDeletePost = null
                    },
                ) {
                    Text("Delete", color = MaterialTheme.colorScheme.error, fontWeight = FontWeight.Bold)
                }
            },
            dismissButton = {
                TextButton(onClick = { pendingDeletePost = null }) {
                    Text("Cancel")
                }
            },
        )
    }

    val activePost = state.activePost
    if (activePost != null) {
        CommentsBottomSheet(
            post = activePost,
            state = state,
            onDismiss = onCloseComments,
            onReply = onSetReplyTarget,
            onLikeComment = onLikeComment,
            onSubmit = { text, clear -> onSubmitComment(activePost.id, text, clear) },
        )
    }
}

@Composable
private fun NewCommunityPostDialog(
    creating: Boolean,
    onDismiss: () -> Unit,
    onPublish: (title: String, body: String, category: String, askVeer: Boolean) -> Unit,
) {
    var title by remember { mutableStateOf("") }
    var body by remember { mutableStateOf("") }
    var category by remember { mutableStateOf("general") }
    var askVeer by remember { mutableStateOf(true) }

    Dialog(
        onDismissRequest = onDismiss,
        properties = DialogProperties(usePlatformDefaultWidth = false),
    ) {
        Surface(
            shape = RoundedCornerShape(20.dp),
            color = MaterialTheme.colorScheme.surface,
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp)
                .imePadding(),
        ) {
            Column(
                Modifier
                    .padding(18.dp)
                    .verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                Row(
                    Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween,
                ) {
                    Text("Create Post", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                    IconButton(onClick = onDismiss) {
                        Icon(Icons.Filled.Close, contentDescription = "Close")
                    }
                }
                Text(
                    "Open to everyone. Mention @Verner or keep Ask Verner AI on for a friendly reply highlighting your name.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
                Row(
                    Modifier
                        .fillMaxWidth()
                        .horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    POST_CATEGORIES.forEach { (slug, label) ->
                        FilterChip(
                            selected = category == slug,
                            onClick = { category = slug },
                            label = { Text(label) },
                        )
                    }
                }
                OutlinedTextField(
                    value = title,
                    onValueChange = { if (it.length <= 160) title = it },
                    label = { Text("Title / Question headline") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth(),
                )
                OutlinedTextField(
                    value = body,
                    onValueChange = { if (it.length <= 4000) body = it },
                    label = { Text("Write your question, notes, or mention @Verner…") },
                    minLines = 4,
                    maxLines = 8,
                    modifier = Modifier.fillMaxWidth(),
                )
                Row(
                    Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    FilterChip(
                        selected = askVeer,
                        onClick = { askVeer = !askVeer },
                        leadingIcon = {
                            Icon(Icons.Filled.AutoAwesome, contentDescription = null, modifier = Modifier.size(16.dp))
                        },
                        label = { Text("Ask @Verner AI") },
                    )
                    TextButton(
                        onClick = {
                            if (!body.contains("@verner", ignoreCase = true)) {
                                body = if (body.isBlank()) "@Verner " else "${body.trimEnd()} @Verner "
                            }
                            askVeer = true
                        },
                    ) {
                        Icon(Icons.Filled.AlternateEmail, contentDescription = null, modifier = Modifier.size(15.dp))
                        Spacer(Modifier.width(4.dp))
                        Text("Mention Verner")
                    }
                }
                Button(
                    onClick = { onPublish(title, body, category, askVeer) },
                    enabled = !creating && title.trim().length >= 4 && body.trim().isNotEmpty(),
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(12.dp),
                ) {
                    if (creating) {
                        CircularProgressIndicator(
                            modifier = Modifier.size(18.dp),
                            strokeWidth = 2.dp,
                            color = MaterialTheme.colorScheme.onPrimary,
                        )
                        Spacer(Modifier.width(8.dp))
                        Text("Publishing…")
                    } else {
                        Text(if (askVeer) "Post & Ask @Verner" else "Publish post")
                    }
                }
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun CommentsBottomSheet(
    post: CommunityFeedPostDto,
    state: CommunityPostsState,
    onDismiss: () -> Unit,
    onReply: (CommunityCommentDto?) -> Unit,
    onLikeComment: (String) -> Unit,
    onSubmit: (String, () -> Unit) -> Unit,
) {
    val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
    var draft by remember { mutableStateOf("") }

    LaunchedEffect(state.replyTarget?.id) {
        val target = state.replyTarget ?: return@LaunchedEffect
        val handle = target.author?.username?.takeIf { it.isNotBlank() }
            ?: if (target.author?.id == "rn-study-assistant") "Verner" else null
        if (handle != null && !draft.startsWith("@$handle", ignoreCase = true)) {
            draft = "@$handle ${draft.trimStart()}"
        }
    }

    ModalBottomSheet(
        onDismissRequest = onDismiss,
        sheetState = sheetState,
    ) {
        Column(
            Modifier
                .fillMaxWidth()
                .fillMaxHeight(0.86f)
                .imePadding()
                .padding(horizontal = 16.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            Row(
                Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                Text(
                    "Comments (${maxOf(post.commentCount, state.comments.size)})",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.Bold,
                )
                TextButton(onClick = onDismiss) { Text("Close") }
            }
            if (state.botReplyPending) {
                Surface(
                    shape = RoundedCornerShape(10.dp),
                    color = RnAccent.teal.copy(alpha = 0.12f),
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    Row(
                        Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        CircularProgressIndicator(modifier = Modifier.size(14.dp), strokeWidth = 2.dp, color = RnAccent.teal)
                        Text(
                            "Verner AI is writing a friendly reply…",
                            style = MaterialTheme.typography.labelMedium,
                            color = RnAccent.teal,
                        )
                    }
                }
            }
            if (!state.commentsError.isNullOrBlank()) {
                Text(
                    state.commentsError,
                    style = MaterialTheme.typography.labelMedium,
                    color = MaterialTheme.colorScheme.error,
                )
            }
            if (state.commentsLoading) {
                Box(Modifier.weight(1f).fillMaxWidth()) {
                    RnListCardSkeleton(count = 3, showBottomBar = false)
                }
            } else {
                LazyColumn(
                    Modifier.weight(1f).fillMaxWidth(),
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                    contentPadding = PaddingValues(bottom = 12.dp),
                ) {
                    if (state.comments.isEmpty()) {
                        item {
                            Text(
                                "No comments yet. Be the first to reply or mention @Verner!",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                                modifier = Modifier.padding(vertical = 18.dp),
                            )
                        }
                    } else {
                        items(state.comments, key = { it.id }) { comment ->
                            CommentItemRow(
                                comment = comment,
                                isNested = comment.parentId != null,
                                onLike = { onLikeComment(comment.id) },
                                onReply = { onReply(comment) },
                            )
                        }
                    }
                }
            }
            HorizontalDivider()
            state.replyTarget?.let { target ->
                val targetName = target.author?.fullName?.ifBlank { null }
                    ?: target.author?.username
                    ?: "Student"
                Row(
                    Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween,
                ) {
                    Text(
                        "Replying to $targetName",
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.primary,
                        fontWeight = FontWeight.SemiBold,
                    )
                    TextButton(onClick = { onReply(null) }) { Text("Cancel") }
                }
            }
            Row(
                Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(6.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                FilterChip(
                    selected = draft.contains("@verner", ignoreCase = true),
                    onClick = {
                        if (!draft.contains("@verner", ignoreCase = true)) {
                            draft = if (draft.isBlank()) "@Verner " else "${draft.trimEnd()} @Verner "
                        }
                    },
                    leadingIcon = { Icon(Icons.Filled.AutoAwesome, contentDescription = null, modifier = Modifier.size(14.dp)) },
                    label = { Text("@Verner") },
                )
            }
            Row(
                Modifier.fillMaxWidth().padding(bottom = 14.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                OutlinedTextField(
                    value = draft,
                    onValueChange = { draft = it },
                    placeholder = { Text("Write a comment, reply, or @mention…") },
                    modifier = Modifier.weight(1f),
                    maxLines = 4,
                    shape = RoundedCornerShape(14.dp),
                )
                IconButton(
                    onClick = { onSubmit(draft) { draft = "" } },
                    enabled = !state.submittingComment && draft.trim().isNotEmpty(),
                ) {
                    if (state.submittingComment) {
                        CircularProgressIndicator(modifier = Modifier.size(18.dp), strokeWidth = 2.dp)
                    } else {
                        Icon(
                            Icons.AutoMirrored.Filled.Send,
                            contentDescription = "Send comment",
                            tint = if (draft.trim().isNotEmpty()) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun CommentItemRow(
    comment: CommunityCommentDto,
    isNested: Boolean,
    onLike: () -> Unit,
    onReply: () -> Unit,
) {
    val authorName = comment.author?.fullName?.ifBlank { null } ?: comment.author?.username ?: "Student"
    val isVeerAi = comment.author?.id == "rn-study-assistant"
    Surface(
        shape = RoundedCornerShape(12.dp),
        color = if (isVeerAi) RnAccent.teal.copy(alpha = 0.08f) else MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.45f),
        border = if (isVeerAi) BorderStroke(1.dp, RnAccent.teal.copy(alpha = 0.35f)) else null,
        modifier = Modifier
            .fillMaxWidth()
            .padding(start = if (isNested) 20.dp else 0.dp),
    ) {
        Column(Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(6.dp),
            ) {
                Text(
                    authorName,
                    style = MaterialTheme.typography.labelLarge,
                    fontWeight = FontWeight.Bold,
                    color = if (isVeerAi) RnAccent.teal else MaterialTheme.colorScheme.onSurface,
                )
                if (isVeerAi) {
                    Surface(shape = RoundedCornerShape(999.dp), color = RnAccent.teal.copy(alpha = 0.16f)) {
                        Text(
                            "Verner AI",
                            style = MaterialTheme.typography.labelSmall,
                            color = RnAccent.teal,
                            modifier = Modifier.padding(horizontal = 6.dp, vertical = 1.dp),
                        )
                    }
                } else {
                    comment.author?.username?.takeIf { it.isNotBlank() }?.let { handle ->
                        Text("@$handle", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
            }
            comment.replyTo?.let { ref ->
                val refLabel = ref.fullName.ifBlank { ref.username.orEmpty() }
                if (refLabel.isNotBlank()) {
                    Surface(
                        shape = RoundedCornerShape(999.dp),
                        color = MaterialTheme.colorScheme.primary.copy(alpha = 0.12f),
                    ) {
                        Text(
                            "Replying to $refLabel",
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.SemiBold,
                            color = MaterialTheme.colorScheme.primary,
                            modifier = Modifier.padding(horizontal = 8.dp, vertical = 2.dp),
                        )
                    }
                }
            }
            ChatMarkdown(content = comment.body, modifier = Modifier.fillMaxWidth())
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(16.dp),
            ) {
                Row(
                    modifier = Modifier.clickable(onClick = onLike).padding(vertical = 2.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(4.dp),
                ) {
                    Icon(
                        if (comment.likedByYou) Icons.Filled.Favorite else Icons.Filled.FavoriteBorder,
                        contentDescription = "Like comment",
                        tint = if (comment.likedByYou) RnAccent.rose else MaterialTheme.colorScheme.onSurfaceVariant,
                        modifier = Modifier.size(16.dp),
                    )
                    Text(
                        comment.likeCount.toString(),
                        style = MaterialTheme.typography.labelSmall,
                        color = if (comment.likedByYou) RnAccent.rose else MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
                Row(
                    modifier = Modifier.clickable(onClick = onReply).padding(vertical = 2.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(4.dp),
                ) {
                    Icon(
                        Icons.AutoMirrored.Filled.Reply,
                        contentDescription = "Reply",
                        tint = MaterialTheme.colorScheme.onSurfaceVariant,
                        modifier = Modifier.size(16.dp),
                    )
                    Text("Reply", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
            }
        }
    }
}

private data class ResourceEntry(
    val title: String,
    val subtitle: String,
    val badge: String,
    val icon: ImageVector,
    val accent: Color,
    val onClick: () -> Unit,
)

/** In-tab Resources Hub available to Plus, Pro & Owner tiers. */
@Composable
private fun ResourcesTab(
    access: StudyAccessLevel,
    onOpenResources: () -> Unit,
    onOpenPath: (String) -> Unit,
    onOpenPlans: () -> Unit,
    onSignIn: () -> Unit,
) {
    val context = LocalContext.current
    var adUnlocked by remember { mutableStateOf(isPublicResourcesAdUnlocked(context)) }
    val publicQaItems = remember(context) { loadPublicQaDoc(context) }
    LaunchedEffect(Unit) {
        com.ravikisan.platform.compose.ui.components.ads.RewardedAdManager.preloadAll(context)
    }
    val unlocked = access.rank >= StudyAccessLevel.PLUS.rank || adUnlocked
    if (!unlocked) {
        Column(
            Modifier.fillMaxSize().padding(20.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Surface(
                shape = RoundedCornerShape(16.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.6f)),
                modifier = Modifier.fillMaxWidth(),
            ) {
                Box(
                    Modifier.fillMaxWidth().padding(20.dp),
                    contentAlignment = Alignment.Center,
                ) {
                    Button(
                        onClick = {
                            val rewardEarned = java.util.concurrent.atomic.AtomicBoolean(false)
                            com.ravikisan.platform.compose.ui.components.ads.RewardedAdManager.showRewardedOrInterstitial(
                                context = context,
                                onRewarded = { _, _ ->
                                    rewardEarned.set(true)
                                    markPublicResourcesAdUnlocked(context)
                                    adUnlocked = true
                                    android.widget.Toast.makeText(
                                        context,
                                        "Unlocked for 24 hours — enjoy!",
                                        android.widget.Toast.LENGTH_SHORT,
                                    ).show()
                                },
                                onUnavailable = {
                                    com.ravikisan.platform.compose.ui.components.ads.RewardedAdManager.preloadAll(context)
                                    android.widget.Toast.makeText(
                                        context,
                                        "Ad is still loading — please tap again in a few seconds.",
                                        android.widget.Toast.LENGTH_SHORT,
                                    ).show()
                                },
                                onDismissed = {
                                    if (!rewardEarned.get()) {
                                        android.widget.Toast.makeText(
                                            context,
                                            "Watch the full ad to unlock resources.",
                                            android.widget.Toast.LENGTH_SHORT,
                                        ).show()
                                    }
                                },
                            )
                        },
                        shape = RoundedCornerShape(10.dp),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Text("Watch ads to unlock")
                    }
                }
            }
        }
        return
    }

    val entries = listOf(
        ResourceEntry(
            title = "Resource Vault",
            subtitle = "Class 11 Physics & Mathematics academic collections",
            badge = "Vault",
            icon = Icons.Filled.MenuBook,
            accent = RnAccent.teal,
            onClick = onOpenResources,
        ),
        ResourceEntry(
            title = "Physics XI Academic",
            subtitle = "Solved exercise banks, conceptual sets & workbooks",
            badge = "Physics",
            icon = Icons.Filled.Science,
            accent = RnAccent.blue,
            onClick = { onOpenPath("/resources/physics-xi") },
        ),
        ResourceEntry(
            title = "Mathematics XI Solutions",
            subtitle = "Step-by-step solutions and problem collections",
            badge = "Math",
            icon = Icons.Filled.Functions,
            accent = RnAccent.violet,
            onClick = { onOpenPath("/resources/mathematics-xi") },
        ),
        ResourceEntry(
            title = "Formula Sheets",
            subtitle = "Quick-revision equations across chapters",
            badge = "Formulas",
            icon = Icons.Filled.Description,
            accent = RnAccent.amber,
            onClick = { onOpenPath("/formulas") },
        ),
        ResourceEntry(
            title = "Past Questions (PYQs)",
            subtitle = "Board exam questions and worked answers",
            badge = "PYQs",
            icon = Icons.Filled.Quiz,
            accent = RnAccent.emerald,
            onClick = { onOpenPath("/pyqs") },
        ),
        ResourceEntry(
            title = "Derivations & Theorems",
            subtitle = "Proofs, key laws and board walkthroughs",
            badge = "Proofs",
            icon = Icons.Filled.School,
            accent = RnAccent.sky,
            onClick = { onOpenPath("/derivations") },
        ),
        ResourceEntry(
            title = "PDF Library",
            subtitle = "Curated academic PDFs and reference books",
            badge = "PDF",
            icon = Icons.Filled.PictureAsPdf,
            accent = RnAccent.rose,
            onClick = { onOpenPath("/pdfs") },
        ),
    )

    Column(Modifier.fillMaxSize()) {
        Surface(
            shape = RoundedCornerShape(14.dp),
            color = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.55f),
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.primary.copy(alpha = 0.28f)),
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 8.dp),
        ) {
            Row(
                Modifier.padding(horizontal = 14.dp, vertical = 12.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                Icon(
                    Icons.Filled.AutoAwesome,
                    contentDescription = null,
                    tint = MaterialTheme.colorScheme.primary,
                    modifier = Modifier.size(20.dp),
                )
                Text(
                    "Daily contents will be added here",
                    style = MaterialTheme.typography.titleSmall,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.onPrimaryContainer,
                )
            }
        }
        PublicAdQaSection(
            items = publicQaItems,
            modifier = Modifier.weight(1f).fillMaxWidth(),
            footerContent = if (access.rank >= StudyAccessLevel.PLUS.rank) {
                {
                    item(key = "premium-hub-label") {
                        Text(
                            "Premium Resource Hub",
                            style = MaterialTheme.typography.titleSmall,
                            fontWeight = FontWeight.Bold,
                            modifier = Modifier.padding(top = 6.dp),
                        )
                    }
                    items(entries, key = { it.title }) { item ->
                        Surface(
                            shape = RoundedCornerShape(14.dp),
                            color = MaterialTheme.colorScheme.surface,
                            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.55f)),
                            modifier = Modifier.fillMaxWidth().clickable(onClick = item.onClick),
                        ) {
                            Row(
                                Modifier.padding(14.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(12.dp),
                            ) {
                                Box(
                                    Modifier
                                        .size(40.dp)
                                        .clip(RoundedCornerShape(10.dp))
                                        .background(item.accent.copy(alpha = 0.14f)),
                                    contentAlignment = Alignment.Center,
                                ) {
                                    Icon(item.icon, contentDescription = null, tint = item.accent, modifier = Modifier.size(20.dp))
                                }
                                Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                                    Row(
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                                    ) {
                                        Text(
                                            item.title,
                                            style = MaterialTheme.typography.titleSmall,
                                            fontWeight = FontWeight.SemiBold,
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis,
                                        )
                                        Surface(
                                            shape = RoundedCornerShape(999.dp),
                                            color = item.accent.copy(alpha = 0.12f),
                                        ) {
                                            Text(
                                                item.badge,
                                                style = MaterialTheme.typography.labelSmall,
                                                color = item.accent,
                                                modifier = Modifier.padding(horizontal = 6.dp, vertical = 1.dp),
                                            )
                                        }
                                    }
                                    Text(
                                        item.subtitle,
                                        style = MaterialTheme.typography.bodySmall,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                                        maxLines = 2,
                                        overflow = TextOverflow.Ellipsis,
                                    )
                                }
                                Icon(
                                    Icons.AutoMirrored.Filled.KeyboardArrowRight,
                                    contentDescription = null,
                                    tint = MaterialTheme.colorScheme.onSurfaceVariant,
                                )
                            }
                        }
                    }
                }
            } else {
                null
            },
        )
    }
}

/** Elevated post card with highlighted asker name, real nature photography, and 4-option social bar (Like, Comment, Share, Save). */
@Composable
private fun PostCard(
    onProfile: (String) -> Unit,
    post: CommunityFeedPostDto,
    canDelete: Boolean = false,
    deleting: Boolean = false,
    onDelete: () -> Unit = {},
    onLike: () -> Unit,
    onComment: () -> Unit,
    onShare: () -> Unit,
    onSave: () -> Unit,
) {
    val webOrigin = com.ravikisan.platform.compose.core.network.WebSessionCookieSync.WEB_ORIGIN
    val bodyText = remember(post.body, post.title) { sanitizePostBody(post.body, webOrigin, post.title) }
    val authorName = post.author?.fullName?.ifBlank { null } ?: post.author?.username ?: "Student"
    val isVeerAi = post.author?.id == "rn-study-assistant"
    val initials = remember(authorName) {
        authorName.split(' ').mapNotNull { it.firstOrNull()?.uppercaseChar() }.take(2).joinToString("").ifEmpty { "S" }
    }

    Surface(
        shape = RoundedCornerShape(16.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.55f)),
        shadowElevation = 1.dp,
        modifier = Modifier.fillMaxWidth(),
    ) {
        Column(
            Modifier.padding(14.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            Row(
                Modifier.fillMaxWidth().clickable(enabled = !isVeerAi && post.author != null) {
                    post.author?.let { person ->
                        person.id?.let { onProfile(com.ravikisan.platform.compose.ui.screens.users.UsersViewModel.profilePath(person.username, it)) }
                    }
                },
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                Box(
                    Modifier
                        .size(36.dp)
                        .clip(CircleShape)
                        .background(
                            if (isVeerAi) {
                                Brush.linearGradient(listOf(RnAccent.teal, RnAccent.blue))
                            } else {
                                Brush.linearGradient(listOf(MaterialTheme.colorScheme.primary.copy(alpha = 0.9f), RnAccent.blue))
                            },
                        ),
                    contentAlignment = Alignment.Center,
                ) {
                    if (isVeerAi) {
                        Icon(Icons.Filled.AutoAwesome, contentDescription = null, tint = Color.White, modifier = Modifier.size(18.dp))
                    } else {
                        Text(initials, style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold, color = Color.White)
                    }
                }
                Column(Modifier.weight(1f)) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                    ) {
                        if (isVeerAi) {
                            Text(
                                authorName,
                                style = MaterialTheme.typography.labelLarge,
                                fontWeight = FontWeight.Bold,
                                color = MaterialTheme.colorScheme.onSurface,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                            )
                            Surface(
                                shape = RoundedCornerShape(999.dp),
                                color = RnAccent.teal.copy(alpha = 0.14f),
                            ) {
                                Text(
                                    "AI Companion",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = RnAccent.teal,
                                    fontWeight = FontWeight.SemiBold,
                                    modifier = Modifier.padding(horizontal = 6.dp, vertical = 1.dp),
                                )
                            }
                        } else {
                            // Highlight the asker / author name clearly for every tier.
                            Surface(
                                shape = RoundedCornerShape(8.dp),
                                color = MaterialTheme.colorScheme.primary.copy(alpha = 0.11f),
                            ) {
                                Text(
                                    authorName,
                                    style = MaterialTheme.typography.labelLarge,
                                    fontWeight = FontWeight.Bold,
                                    color = MaterialTheme.colorScheme.primary,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis,
                                    modifier = Modifier.padding(horizontal = 7.dp, vertical = 2.dp),
                                )
                            }
                            post.author?.username?.takeIf { it.isNotBlank() }?.let { handle ->
                                Text(
                                    "@$handle",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis,
                                )
                            }
                        }
                    }
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                    ) {
                        if (post.createdAt.isNotBlank()) {
                            Text(
                                post.createdAt.take(10),
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                        }
                        if (post.category.isNotBlank() && post.category != "general") {
                            Text(
                                "· ${post.category.replaceFirstChar { it.uppercase() }}",
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.SemiBold,
                                color = RnAccent.teal,
                            )
                        }
                    }
                }
                if (canDelete) {
                    IconButton(
                        onClick = onDelete,
                        enabled = !deleting,
                        modifier = Modifier.size(34.dp),
                    ) {
                        Icon(
                            imageVector = Icons.Filled.DeleteOutline,
                            contentDescription = "Delete post",
                            tint = MaterialTheme.colorScheme.error.copy(alpha = 0.85f),
                            modifier = Modifier.size(19.dp),
                        )
                    }
                }
            }
            if (post.title.isNotBlank()) {
                Text(post.title, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
            }
            if (bodyText.isNotBlank()) {
                ChatMarkdown(
                    content = bodyText,
                    modifier = Modifier.fillMaxWidth(),
                )
            }
            HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.45f))
            Row(
                Modifier.fillMaxWidth().padding(top = 2.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                FeedActionPill(
                    icon = if (post.likedByYou) Icons.Filled.Favorite else Icons.Filled.FavoriteBorder,
                    label = post.likeCount.toString(),
                    contentDescription = "Like (${post.likeCount})",
                    tint = if (post.likedByYou) RnAccent.rose else MaterialTheme.colorScheme.onSurfaceVariant,
                    onClick = onLike,
                )
                FeedActionPill(
                    icon = Icons.Filled.ChatBubbleOutline,
                    label = post.commentCount.toString(),
                    contentDescription = "Comments (${post.commentCount})",
                    tint = MaterialTheme.colorScheme.onSurfaceVariant,
                    onClick = onComment,
                )
                FeedActionPill(
                    icon = Icons.Filled.Share,
                    label = post.shareCount.toString(),
                    contentDescription = "Share (${post.shareCount})",
                    tint = MaterialTheme.colorScheme.onSurfaceVariant,
                    onClick = onShare,
                )
                FeedActionPill(
                    icon = if (post.savedByYou) Icons.Filled.Bookmark else Icons.Filled.BookmarkBorder,
                    label = if (post.savedByYou) "Saved" else "Save",
                    contentDescription = if (post.savedByYou) "Remove from saved" else "Save post",
                    tint = if (post.savedByYou) RnAccent.teal else MaterialTheme.colorScheme.onSurfaceVariant,
                    onClick = onSave,
                )
            }
        }
    }
}

@Composable
private fun FeedActionPill(
    icon: ImageVector,
    label: String,
    contentDescription: String,
    tint: Color,
    onClick: () -> Unit,
) {
    Row(
        modifier = Modifier
            .clip(RoundedCornerShape(10.dp))
            .clickable(onClick = onClick)
            .padding(horizontal = 10.dp, vertical = 6.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(5.dp),
    ) {
        Icon(icon, contentDescription = contentDescription, tint = tint, modifier = Modifier.size(18.dp))
        Text(label, style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.SemiBold, color = tint)
    }
}

@Composable
private fun rememberShimmerBrush(): Brush = rememberRnShimmerBrush(label = "community-shimmer")

/** 3-card structural shimmer skeleton displayed immediately while the feed loads. */
@Composable
private fun CommunityPostSkeletonList() {
    val brush = rememberShimmerBrush()
    LazyColumn(
        Modifier.fillMaxSize(),
        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 8.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        items(3) {
            Surface(
                shape = RoundedCornerShape(16.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.45f)),
                modifier = Modifier.fillMaxWidth(),
            ) {
                Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        Box(Modifier.size(34.dp).clip(CircleShape).background(brush))
                        Column(verticalArrangement = Arrangement.spacedBy(5.dp)) {
                            Box(Modifier.width(120.dp).height(12.dp).clip(RoundedCornerShape(6.dp)).background(brush))
                            Box(Modifier.width(72.dp).height(9.dp).clip(RoundedCornerShape(5.dp)).background(brush))
                        }
                    }
                    Box(Modifier.fillMaxWidth(0.68f).height(15.dp).clip(RoundedCornerShape(6.dp)).background(brush))
                    Box(Modifier.fillMaxWidth().height(128.dp).clip(RoundedCornerShape(12.dp)).background(brush))
                    Box(Modifier.fillMaxWidth().height(11.dp).clip(RoundedCornerShape(5.dp)).background(brush))
                    Box(Modifier.fillMaxWidth(0.82f).height(11.dp).clip(RoundedCornerShape(5.dp)).background(brush))
                }
            }
        }
    }
}

private val LEGACY_VIBE_PHOTO_MAP = mapOf(
    "/community/vibes/himalaya.svg" to "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80",
    "/community/vibes/dawn.svg" to "https://images.unsplash.com/photo-1483347756197-71ef80e95f73?auto=format&fit=crop&w=1200&q=80",
    "/community/vibes/wildflower.svg" to "https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=1200&q=80",
    "/community/vibes/monsoon.svg" to "https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=1200&q=80",
    "/community/vibes/terrace.svg" to "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80",
)

/**
 * Rewrite relative markdown image URLs, upgrade legacy cartoon scenic SVGs
 * (`/community/vibes/name.svg`) to real high-res photography, and sanitize any
 * historical dev placeholder caption (`GOOGLE_CSE_API_KEY`).
 */
private fun sanitizePostBody(body: String, webOrigin: String, title: String = ""): String {
    val cleaned = body.replace(
        Regex("""Study pause\s*[—-]\s*local scenic placeholder\s*\(add GOOGLE_CSE_API_KEY[^)]*\)\.?"""),
        "Daily study pause — take a breath, then dive back into your next topic.",
    )
    val upgradedSvgs = Regex("""!\[([^\]]*)\]\((/community/vibes/[a-z0-9_-]+\.svg)(\s+"[^"]*")?\)""", RegexOption.IGNORE_CASE)
        .replace(cleaned) { match ->
            val alt = match.groupValues[1]
            val path = match.groupValues[2].lowercase()
            val quoteTitle = match.groupValues[3]
            val lowerTitle = title.lowercase()
            val realUrl = when {
                lowerTitle.contains("amazon") || lowerTitle.contains("forest") || lowerTitle.contains("bamboo") ->
                    "https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=1200&q=80"
                lowerTitle.contains("waterfall") || lowerTitle.contains("iguazu") || lowerTitle.contains("foss") ->
                    "https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=1200&q=80"
                lowerTitle.contains("antarctica") || lowerTitle.contains("penguin") || lowerTitle.contains("arctic") ->
                    "https://images.unsplash.com/photo-1551986782-d0169b3f8fa7?auto=format&fit=crop&w=1200&q=80"
                lowerTitle.contains("iceland") || lowerTitle.contains("northern lights") || lowerTitle.contains("aurora") ->
                    "https://images.unsplash.com/photo-1504829857797-ddff29c27927?auto=format&fit=crop&w=1200&q=80"
                else -> LEGACY_VIBE_PHOTO_MAP[path]
                    ?: "https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=1200&q=80"
            }
            "![$alt]($realUrl$quoteTitle)"
        }
    if (!upgradedSvgs.contains("](") || upgradedSvgs.contains("](http")) return upgradedSvgs
    return Regex("""!\[([^\]]*)\]\((/(?!/)[^)\s]+)(\s+"[^"]*")?\)""").replace(upgradedSvgs) { match ->
        val alt = match.groupValues[1]
        val path = match.groupValues[2]
        val quoteTitle = match.groupValues[3]
        "![$alt]($webOrigin$path$quoteTitle)"
    }
}

@Composable
private fun StudyGroupsView(
    onBack: () -> Unit,
    onOpenLounge: () -> Unit,
) {
    var mode by rememberSaveable { mutableStateOf("Find groups") }
    var selectedClass by rememberSaveable { mutableStateOf("Class 11") }
    var query by rememberSaveable { mutableStateOf("") }
    val classes = listOf("Class 10", "Class 9", "Class 11", "Class 12", "Class 8", "Class 7", "Class 6")

    Column(
        Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background),
    ) {
        Row(
            Modifier
                .fillMaxWidth()
                .padding(horizontal = 8.dp, vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            IconButton(onClick = onBack) {
                Icon(Icons.AutoMirrored.Filled.KeyboardArrowRight, contentDescription = null, modifier = Modifier.size(0.dp))
                Text("←", fontSize = 20.sp, fontWeight = FontWeight.Bold)
            }
            Text(
                "Groups",
                Modifier.weight(1f),
                style = MaterialTheme.typography.titleLarge,
                fontWeight = FontWeight.Bold,
            )
        }

        // Segmented pill toggle: My Groups | Find groups
        Surface(
            color = MaterialTheme.colorScheme.surfaceVariant,
            shape = RoundedCornerShape(50),
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp),
        ) {
            Row(Modifier.fillMaxWidth().padding(4.dp)) {
                listOf("My Groups", "Find groups").forEach { tab ->
                    val active = mode == tab
                    Surface(
                        color = if (active) MaterialTheme.colorScheme.primary else Color.Transparent,
                        shape = RoundedCornerShape(50),
                        modifier = Modifier
                            .weight(1f)
                            .clip(RoundedCornerShape(50))
                            .clickable { mode = tab },
                    ) {
                        Box(Modifier.padding(vertical = 10.dp), contentAlignment = Alignment.Center) {
                            Text(
                                tab,
                                fontWeight = FontWeight.SemiBold,
                                color = if (active) Color.White else MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                        }
                    }
                }
            }
        }

        Spacer(Modifier.height(12.dp))

        // Search groups input
        OutlinedTextField(
            value = query,
            onValueChange = { query = it },
            placeholder = { Text("Search groups in your class") },
            leadingIcon = { Icon(Icons.Filled.Search, contentDescription = null) },
            singleLine = true,
            shape = RoundedCornerShape(50),
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp),
        )

        // Class filter chips
        Row(
            Modifier
                .fillMaxWidth()
                .horizontalScroll(rememberScrollState())
                .padding(horizontal = 16.dp, vertical = 12.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            classes.forEach { cls ->
                val active = selectedClass == cls
                Surface(
                    color = if (active) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.surface,
                    shape = RoundedCornerShape(50),
                    border = if (active) null else BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                    modifier = Modifier
                        .clip(RoundedCornerShape(50))
                        .clickable { selectedClass = cls },
                ) {
                    Text(
                        cls,
                        modifier = Modifier.padding(horizontal = 14.dp, vertical = 8.dp),
                        fontWeight = FontWeight.SemiBold,
                        color = if (active) Color.White else MaterialTheme.colorScheme.onSurface,
                    )
                }
            }
        }

        val matchingGroups = classes
            .filter { selectedClass == it || query.isNotBlank() && it.contains(query.trim(), ignoreCase = true) }
            .distinct()

        LazyColumn(
            Modifier.fillMaxSize(),
            contentPadding = PaddingValues(horizontal = 16.dp, vertical = 4.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            item {
                Row(
                    Modifier.fillMaxWidth().padding(horizontal = 4.dp),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.Top,
                ) {
                    Icon(
                        Icons.Filled.Info,
                        contentDescription = null,
                        tint = MaterialTheme.colorScheme.primary,
                        modifier = Modifier.size(18.dp),
                    )
                    Text(
                        "Join the official study lounge for $selectedClass to discuss chapters, past papers, and doubts.",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.primary,
                    )
                }
            }
            items(matchingGroups) { cls ->
                Surface(
                    shape = RoundedCornerShape(18.dp),
                    color = MaterialTheme.colorScheme.surface,
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.5f)),
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(12.dp),
                        ) {
                            Box(
                                Modifier
                                    .size(48.dp)
                                    .clip(RoundedCornerShape(14.dp))
                                    .background(Color(0xFFC27803)),
                                contentAlignment = Alignment.Center,
                            ) {
                                Text("CL", color = Color.White, fontWeight = FontWeight.Bold)
                            }
                            Column(Modifier.weight(1f)) {
                                Text(cls, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                                Text(
                                    "$cls · Study Lounge · Auto-join",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                )
                            }
                        }
                        Text(
                            "For $cls students",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.End) {
                            Button(
                                onClick = onOpenLounge,
                                shape = RoundedCornerShape(12.dp),
                            ) {
                                Text("+  Join Lounge")
                            }
                        }
                    }
                }
            }
        }
    }
}
