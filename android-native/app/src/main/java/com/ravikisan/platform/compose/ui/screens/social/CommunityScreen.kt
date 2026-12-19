package com.ravikisan.platform.compose.ui.screens.social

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
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowRight
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Description
import androidx.compose.material.icons.filled.Functions
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.MenuBook
import androidx.compose.material.icons.filled.Notifications
import androidx.compose.material.icons.filled.PictureAsPdf
import androidx.compose.material.icons.filled.Quiz
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.Science
import androidx.compose.material.icons.filled.School
import androidx.compose.material3.Button
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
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
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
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
    unreadCount: Int = 0,
    onOpenNotifications: () -> Unit = {},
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

    Column(Modifier.fillMaxSize()) {
        Row(
            modifier = Modifier.fillMaxWidth().padding(start = 16.dp, end = 4.dp, top = 12.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Column(Modifier.weight(1f)) {
                Text("Community", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                Text(
                    "Study feed, CEE sets & resources",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
            if (selectedTab == "Posts") {
                IconButton(onClick = postsViewModel::refresh) {
                    Icon(
                        Icons.Filled.Refresh,
                        contentDescription = "Refresh feed",
                        tint = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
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
                    onClick = { selectedTab = tab },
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
            "Resources" -> ResourcesTab(
                access = access,
                onOpenResources = onOpenResources,
                onOpenPath = onOpenPath,
                onOpenPlans = onOpenPlans,
                onSignIn = onSignIn,
            )
            else -> PostsBoard(
                state = postsState,
                onSelectTab = postsViewModel::select,
                onRetry = postsViewModel::refresh,
                onLoadMore = postsViewModel::loadMore,
            )
        }
    }
}

/** The post board: Feed / My posts / Saved, with shimmer skeletons and stale-while-revalidate refresh. */
@Composable
private fun PostsBoard(
    state: CommunityPostsState,
    onSelectTab: (PostsTab) -> Unit,
    onRetry: () -> Unit,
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
                Text(state.error, style = MaterialTheme.typography.bodyMedium)
                OutlinedButton(onClick = onRetry, shape = RoundedCornerShape(10.dp)) {
                    Text("Retry")
                }
            }
            state.posts.isEmpty() -> Column(Modifier.padding(32.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text("Nothing here yet", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
                Text(
                    "Posts from the community board appear here.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
            else -> LazyColumn(
                Modifier.fillMaxSize(),
                contentPadding = PaddingValues(horizontal = 16.dp, vertical = 8.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                items(state.posts, key = { it.id }) { post -> PostCard(post) }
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
    val unlocked = access.rank >= StudyAccessLevel.PLUS.rank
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
                Column(
                    Modifier.padding(20.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    Box(
                        Modifier
                            .size(40.dp)
                            .clip(RoundedCornerShape(12.dp))
                            .background(MaterialTheme.colorScheme.primary.copy(alpha = 0.12f)),
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(Icons.Filled.Lock, contentDescription = null, tint = MaterialTheme.colorScheme.primary)
                    }
                    Text("Academic Resources", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                    Text(
                        "Resources are available on Plus, Pro & Owner plans — including the Resource Vault, Physics XI & Math XI workbooks, formula sheets, PYQs, derivations, and PDFs.",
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

    LazyColumn(
        Modifier.fillMaxSize(),
        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 8.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        item(key = "resources-header") {
            Column(Modifier.padding(bottom = 2.dp)) {
                Text(
                    "Study Resource Hub",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.Bold,
                )
                Text(
                    "Unlocked on your ${access.label} plan.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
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
}

/** Elevated post card with avatar, role badge, sanitized scenic caption, and SVG/photo markdown support. */
@Composable
private fun PostCard(post: CommunityFeedPostDto) {
    val webOrigin = com.ravikisan.platform.compose.core.network.WebSessionCookieSync.WEB_ORIGIN
    val bodyText = remember(post.body) { sanitizePostBody(post.body, webOrigin) }
    val authorName = post.author?.fullName?.ifBlank { null } ?: post.author?.username ?: "Student"
    val isVeerAi = authorName.equals("Veer AI", ignoreCase = true)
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
                Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                Box(
                    Modifier
                        .size(34.dp)
                        .clip(CircleShape)
                        .background(
                            if (isVeerAi) {
                                Brush.linearGradient(listOf(RnAccent.teal, RnAccent.blue))
                            } else {
                                Brush.linearGradient(listOf(MaterialTheme.colorScheme.primary.copy(alpha = 0.85f), MaterialTheme.colorScheme.primary))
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
                        Text(
                            authorName,
                            style = MaterialTheme.typography.labelLarge,
                            fontWeight = FontWeight.Bold,
                            color = MaterialTheme.colorScheme.onSurface,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                        if (isVeerAi) {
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
                        }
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
            if (post.title.isNotBlank()) {
                Text(post.title, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
            }
            if (bodyText.isNotBlank()) {
                ChatMarkdown(
                    content = bodyText,
                    modifier = Modifier.fillMaxWidth(),
                )
            }
        }
    }
}

@Composable
private fun rememberShimmerBrush(): Brush {
    val base = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.55f)
    val highlight = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.22f)
    val transition = rememberInfiniteTransition(label = "community-shimmer")
    val shift by transition.animateFloat(
        initialValue = 0f,
        targetValue = 900f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 1100, easing = LinearEasing),
            repeatMode = RepeatMode.Restart,
        ),
        label = "shimmer-offset",
    )
    return Brush.linearGradient(
        colors = listOf(base, highlight, base),
        start = Offset(shift - 300f, 0f),
        end = Offset(shift, 220f),
    )
}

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

/**
 * Rewrite relative markdown image URLs to absolute website URLs and sanitize
 * any historical dev placeholder caption (`GOOGLE_CSE_API_KEY`) stored in older posts.
 */
private fun sanitizePostBody(body: String, webOrigin: String): String {
    val cleaned = body.replace(
        Regex("""Study pause\s*[—-]\s*local scenic placeholder\s*\(add GOOGLE_CSE_API_KEY[^)]*\)\.?"""),
        "Daily study pause — take a breath, then dive back into your next topic.",
    )
    if (!cleaned.contains("](") || cleaned.contains("](http")) return cleaned
    return Regex("""!\[([^\]]*)\]\((/(?!/)[^)\s]+)(\s+"[^"]*")?\)""").replace(cleaned) { match ->
        val alt = match.groupValues[1]
        val path = match.groupValues[2]
        val title = match.groupValues[3]
        "![$alt]($webOrigin$path$title)"
    }
}
