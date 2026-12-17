package com.ravikisan.platform.compose.ui.screens.social

import androidx.compose.foundation.background
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FilterChip
import androidx.compose.material3.TextButton
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.text.style.TextOverflow
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ravikisan.platform.compose.core.contract.CommunityFeedPostDto
import com.ravikisan.platform.compose.ui.components.chat.ChatMarkdown
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Notifications
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp

/**
 * Community — CEE-only (owner directive 2026-12-08): the app community shows
 * ONLY the 200-mark CEE model-question templates from
 * `assets/cee_sets.json`. The general post feed (and its bot nature posts,
 * e.g. the terrace-field images) stays website-only, so the app surface is
 * a focused exam-preparation panel instead of a copy of the web feed.
 *
 * Notifications stay: the header entry opens the in-app notification feed.
 */
@Composable
fun CommunityScreen(
    unreadCount: Int = 0,
    onOpenNotifications: () -> Unit = {},
    onOpenCeeSet: (CeeSetEntry) -> Unit = {},
    onOpenResources: () -> Unit = {},
    postsViewModel: CommunityPostsViewModel = hiltViewModel(),
) {
    // App-unique: 200-mark CEE set templates from bundled assets (data-driven,
    // one card template for every set). Empty assets simply hide the section.
    val context = LocalContext.current
    val ceeSets = remember { loadCeeSets(context) }
    val postsState by postsViewModel.state.collectAsStateWithLifecycle()
    // Tabs: the post board, the CEE sets and the resource vault.
    var selectedTab by rememberSaveable { mutableStateOf("Posts") }

    Column(Modifier.fillMaxSize()) {
        Row(
            modifier = Modifier.fillMaxWidth().padding(start = 16.dp, end = 4.dp, top = 12.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Column(Modifier.weight(1f)) {
                Text("Community", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                Text(
                    "CEE model questions",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
            IconButton(onClick = onOpenNotifications) {
                Box(contentAlignment = Alignment.TopEnd) {
                    Icon(
                        Icons.Filled.Notifications,
                        contentDescription = if (unreadCount > 0) "Notifications, $unreadCount new" else "Notifications",
                        tint = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                    if (unreadCount > 0) {
                        Box(
                            modifier = Modifier
                                .offset(x = 6.dp, y = (-4).dp)
                                .clip(CircleShape)
                                .background(MaterialTheme.colorScheme.primary)
                                .padding(horizontal = 4.dp, vertical = 1.dp),
                            contentAlignment = Alignment.Center,
                        ) {
                            Text(
                                text = if (unreadCount > 99) "99+" else unreadCount.toString(),
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.onPrimary,
                            )
                        }
                    }
                }
            }
        }
        Spacer(Modifier.height(4.dp))
        // Tab row - every destination of this section is reachable from here.
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .horizontalScroll(rememberScrollState())
                .padding(horizontal = 16.dp, vertical = 8.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            listOf("Posts", "CEE sets", "Resources").forEach { tab ->
                FilterChip(
                    selected = selectedTab == tab,
                    onClick = {
                        selectedTab = tab
                        if (tab == "Resources") onOpenResources()
                    },
                    label = { Text(tab) },
                )
            }
        }
        when (selectedTab) {
            "CEE sets" -> {
                if (ceeSets.isNotEmpty()) {
                    CeeSetsSection(sets = ceeSets, onOpen = onOpenCeeSet)
                } else {
                    Column(Modifier.padding(32.dp)) {
                        Text("No CEE sets are bundled yet.", style = MaterialTheme.typography.titleMedium)
                        Text(
                            "Add a set to assets/cee_sets.json to list it here.",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                }
            }
            "Resources" -> {
                // The Resources chip opens the native Resource Vault (CorpusScreen
                // over the bundled catalog); this panel is the return point.
                Column(Modifier.padding(32.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text("Resource Vault", style = MaterialTheme.typography.titleMedium)
                    Text(
                        "Academic PDFs, theory and solved papers are in the vault.",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                    TextButton(onClick = onOpenResources) { Text("Open resources") }
                }
            }
            else -> PostsBoard(
                state = postsState,
                onSelectTab = postsViewModel::select,
                onLoadMore = postsViewModel::loadMore,
            )
        }
    }
}

/** The post board: Feed / My posts / Saved, with its own loading and empty states. */
@Composable
private fun PostsBoard(
    state: CommunityPostsState,
    onSelectTab: (PostsTab) -> Unit,
    onLoadMore: () -> Unit,
) {
    Column(Modifier.fillMaxSize()) {
        Row(
            Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            PostsTab.entries.forEach { tab ->
                FilterChip(selected = state.tab == tab, onClick = { onSelectTab(tab) }, label = { Text(tab.label) })
            }
        }
        Spacer(Modifier.height(8.dp))
        when {
            state.loading && state.posts.isEmpty() -> Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                CircularProgressIndicator()
            }
            state.error != null -> Column(Modifier.padding(24.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(state.error, style = MaterialTheme.typography.bodyMedium)
            }
            state.posts.isEmpty() -> Column(Modifier.padding(32.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text("Nothing here yet", style = MaterialTheme.typography.titleMedium)
                Text(
                    "Posts from the community board appear here.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
            else -> LazyColumn(
                Modifier.fillMaxSize(),
                contentPadding = PaddingValues(horizontal = 16.dp, vertical = 8.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                items(state.posts, key = { it.id }) { post -> PostCard(post) }
                if (state.nextCursor != null) {
                    item {
                        TextButton(onClick = onLoadMore, modifier = Modifier.fillMaxWidth()) {
                            Text(if (state.loading) "Loading…" else "Load more")
                        }
                    }
                }
            }
        }
    }
}

/**
 * One post: author, title and the body as the website renders it. Markdown
 * bodies (e.g. the daily Veer AI nature post's image + caption) render through
 * the shared chat markdown so the photo actually appears in the app, exactly
 * like the website feed. Relative image paths resolve against the website
 * origin.
 */
@Composable
private fun PostCard(post: CommunityFeedPostDto) {
    val webOrigin = com.ravikisan.platform.compose.core.network.WebSessionCookieSync.WEB_ORIGIN
    val bodyText = remember(post.body) { resolveMarkdownImagePaths(post.body, webOrigin) }
    Column(
        Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(14.dp))
            .background(MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.35f))
            .padding(12.dp),
        verticalArrangement = Arrangement.spacedBy(6.dp),
    ) {
        Text(
            post.author?.fullName?.ifBlank { null } ?: post.author?.username ?: "Student",
            style = MaterialTheme.typography.labelLarge,
            fontWeight = FontWeight.Bold,
            color = MaterialTheme.colorScheme.primary,
        )
        if (post.title.isNotBlank()) {
            Text(post.title, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold)
        }
        if (bodyText.isNotBlank()) {
            ChatMarkdown(
                content = bodyText,
                modifier = Modifier.fillMaxWidth(),
            )
        }
        if (post.createdAt.isNotBlank()) {
            Text(
                post.createdAt.take(10),
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
    }
}

/**
 * Rewrite relative markdown image URLs (`![alt](/community/vibes/x.svg)` or
 * `![alt](/x.svg "title")`) to absolute website URLs so Coil can load them;
 * absolute URLs pass through untouched.
 */
private fun resolveMarkdownImagePaths(body: String, webOrigin: String): String {
    if (!body.contains("](") || body.contains("](http")) return body
    return Regex("""!\[([^\]]*)\]\((/(?!/)[^)\s]+)(\s+"[^"]*")?\)""").replace(body) { match ->
        val alt = match.groupValues[1]
        val path = match.groupValues[2]
        val title = match.groupValues[3]
        "![$alt]($webOrigin$path$title)"
    }
}

