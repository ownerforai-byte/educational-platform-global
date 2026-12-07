package com.ravikisan.platform.compose.ui.screens.social

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Notifications
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.snapshotFlow
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ravikisan.platform.compose.core.contract.MobileCommunityPostDto

/**
 * Community feed — REAL data (fake→real swap, session 3): the public feed
 * streams from `GET /api/mobile/community` (read-only, cursor-paginated)
 * through [CommunityViewModel], with the Room cache serving airplane mode.
 * Likes/replies counters arrive with the write-path contract; posting stays
 * on the website for now.
 *
 * Notifications belong to Community (owner directive): the header entry opens
 * the in-app notification feed, the same screen the web's community
 * "Notifications" subnav destination renders.
 *
 * App-unique CEE section: bundled 200-mark set templates (`assets/cee_sets.json`)
 * render above the feed via one data-driven card template; a tap opens the
 * questions-with-solutions destination natively or in the Study View.
 */
@Composable
fun CommunityScreen(
    unreadCount: Int = 0,
    onOpenNotifications: () -> Unit = {},
    onOpenCeeSet: (CeeSetEntry) -> Unit = {},
    viewModel: CommunityViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    // App-unique: 200-mark CEE set templates from bundled assets (data-driven,
    // one card template for every set). Empty assets simply hide the section.
    val context = androidx.compose.ui.platform.LocalContext.current
    val ceeSets = androidx.compose.runtime.remember { loadCeeSets(context) }

    Column(Modifier.fillMaxSize()) {
        Row(
            modifier = Modifier.fillMaxWidth().padding(start = 16.dp, end = 4.dp, top = 12.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Column(Modifier.weight(1f)) {
                Text("Community", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                Text(
                    when {
                        state.loading -> "Loading feed…"
                        state.fromCache -> "Offline — showing saved posts"
                        else -> "Study feed"
                    },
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
        if (ceeSets.isNotEmpty()) {
            CeeSetsSection(sets = ceeSets, onOpen = onOpenCeeSet)
        }
        when {
            state.error != null -> Column(Modifier.padding(32.dp)) {
                Text(state.error.orEmpty(), style = MaterialTheme.typography.titleMedium)
            }
            state.posts.isEmpty() && !state.loading -> Column(Modifier.padding(32.dp)) {
                Text("No posts yet", style = MaterialTheme.typography.titleMedium)
            }
            else -> {
                // Page in the next cursor window a few rows before the end so
                // the feed never stalls on page 1.
                val listState = androidx.compose.foundation.lazy.rememberLazyListState()
                androidx.compose.runtime.LaunchedEffect(listState, state.posts.size, state.endReached) {
                    androidx.compose.runtime.snapshotFlow {
                        val info = listState.layoutInfo
                        val lastVisible = info.visibleItemsInfo.lastOrNull()?.index ?: 0
                        lastVisible >= info.totalItemsCount - 3
                    }.collect { nearEnd ->
                        if (nearEnd && !state.endReached && !state.loadingMore) viewModel.loadMore()
                    }
                }
                LazyColumn(
                    state = listState,
                    modifier = Modifier.fillMaxSize(),
                    contentPadding = PaddingValues(horizontal = 16.dp, vertical = 8.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    items(state.posts, key = { it.id }) { post ->
                        PostCard(post = post)
                    }
                    if (state.loadingMore) {
                        item {
                            Row(
                                modifier = Modifier.fillMaxWidth().padding(12.dp),
                                horizontalArrangement = Arrangement.Center,
                            ) { CircularProgressIndicator(Modifier.size(20.dp)) }
                        }
                    } else if (!state.endReached) {
                        item {
                            Text(
                                "Scroll for more posts",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun PostCard(post: MobileCommunityPostDto) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp),
    ) {
        Column(Modifier.padding(16.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(
                    post.authorId?.let { "Student ·${it.takeLast(4)}" } ?: "Student",
                    style = MaterialTheme.typography.labelMedium,
                    fontWeight = FontWeight.Medium,
                )
                Spacer(Modifier.padding(horizontal = 6.dp))
                // Web feed-post-row: tiny bordered uppercase category chip.
                Box(
                    Modifier
                        .clip(RoundedCornerShape(4.dp))
                        .border(1.dp, MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.7f), RoundedCornerShape(4.dp))
                        .background(MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.5f))
                        .padding(horizontal = 6.dp, vertical = 1.dp),
                ) {
                    Text(
                        (post.category ?: "general").uppercase(),
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.SemiBold,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
                Spacer(Modifier.weight(1f))
                Text(
                    post.createdAt?.take(10) ?: "",
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
            Spacer(Modifier.height(8.dp))
            if (!post.title.isNullOrBlank()) {
                Text(
                    post.title,
                    style = MaterialTheme.typography.bodySmall,
                    fontWeight = FontWeight.SemiBold,
                    color = MaterialTheme.colorScheme.onSurface,
                )
                Spacer(Modifier.height(4.dp))
            }
            Text(post.body ?: "", style = MaterialTheme.typography.bodySmall)
        }
    }
}
