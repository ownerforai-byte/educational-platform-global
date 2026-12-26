package com.ravikisan.platform.compose.ui.screens.users

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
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
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.DeleteOutline
import androidx.compose.material.icons.filled.Edit
import androidx.compose.material.icons.filled.Forum
import androidx.compose.material.icons.filled.LocationOn
import androidx.compose.material.icons.filled.PersonAdd
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import coil.compose.AsyncImage
import com.ravikisan.platform.compose.core.contract.ProfileStatsDto
import com.ravikisan.platform.compose.core.contract.PublicProfileDto
import com.ravikisan.platform.compose.core.contract.PublicProfilePostDto

private val ProfileTeal = Color(0xFF0B6B8A)

@Composable
fun PublicProfileScreen(
    handle: String,
    onBack: () -> Unit = {},
    onEditProfile: () -> Unit = {},
    onOpenAuth: () -> Unit = {},
    viewModel: PublicProfileViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    var pendingDeletePost by remember { mutableStateOf<PublicProfilePostDto?>(null) }

    pendingDeletePost?.let { target ->
        AlertDialog(
            onDismissRequest = { pendingDeletePost = null },
            title = { Text("Delete post?") },
            text = { Text("This permanently removes this post and its replies.") },
            confirmButton = {
                TextButton(
                    onClick = {
                        viewModel.deletePost(target.id)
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

    LaunchedEffect(handle) {
        viewModel.load(handle)
    }

    val headerTitle = state.profile?.fullName?.takeIf { it.isNotBlank() }
        ?: handle.removePrefix("@").replaceFirstChar { it.uppercase() }.ifBlank { "Student Profile" }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFF4F7FA)),
    ) {
        // Teal rounded header matching Find Students & Bookmarks
        Surface(
            color = ProfileTeal,
            shape = RoundedCornerShape(bottomStart = 24.dp, bottomEnd = 24.dp),
            modifier = Modifier.fillMaxWidth(),
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .statusBarsPadding()
                    .padding(horizontal = 16.dp, vertical = 14.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Box(
                        modifier = Modifier
                            .size(36.dp)
                            .clip(RoundedCornerShape(10.dp))
                            .background(Color.White.copy(alpha = 0.16f))
                            .clickable(onClick = onBack),
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                            contentDescription = "Back",
                            tint = Color.White,
                            modifier = Modifier.size(18.dp),
                        )
                    }
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = headerTitle,
                            color = Color.White,
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                        val subtitle = state.profile?.username?.takeIf { it.isNotBlank() }?.let { "@$it" }
                            ?: "@${handle.removePrefix("@")}"
                        Text(
                            text = subtitle,
                            color = Color.White.copy(alpha = 0.85f),
                            fontSize = 12.sp,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                    }
                }
            }
        }

        when {
            state.loading -> {
                Box(
                    modifier = Modifier.fillMaxSize(),
                    contentAlignment = Alignment.Center,
                ) {
                    CircularProgressIndicator(color = ProfileTeal)
                }
            }

            state.profile == null -> {
                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(24.dp),
                    contentAlignment = Alignment.Center,
                ) {
                    Surface(
                        shape = RoundedCornerShape(18.dp),
                        color = Color.White,
                        border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Column(
                            modifier = Modifier.padding(24.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(10.dp),
                        ) {
                            Text(
                                text = state.error ?: "Student profile not found.",
                                style = MaterialTheme.typography.titleSmall,
                                fontWeight = FontWeight.Bold,
                                color = Color(0xFF0F172A),
                                textAlign = TextAlign.Center,
                            )
                            Button(
                                onClick = { viewModel.load(handle) },
                                colors = ButtonDefaults.buttonColors(containerColor = ProfileTeal),
                                shape = RoundedCornerShape(12.dp),
                            ) {
                                Icon(
                                    imageVector = Icons.Filled.Refresh,
                                    contentDescription = null,
                                    modifier = Modifier.size(16.dp),
                                )
                                Spacer(Modifier.size(6.dp))
                                Text("Retry")
                            }
                        }
                    }
                }
            }

            else -> {
                val profile = state.profile!!
                val stats = state.stats ?: ProfileStatsDto()
                LazyColumn(
                    modifier = Modifier.fillMaxSize(),
                    contentPadding = PaddingValues(16.dp),
                    verticalArrangement = Arrangement.spacedBy(14.dp),
                ) {
                    item(key = "hero") {
                        ProfileHeroCard(
                            profile = profile,
                            signedIn = state.signedIn,
                            following = state.following,
                            followBusy = state.followBusy,
                            onToggleFollow = { viewModel.toggleFollow(handle) },
                            onEditProfile = onEditProfile,
                            onOpenAuth = onOpenAuth,
                        )
                    }

                    state.error?.let { msg ->
                        item(key = "inline-error") {
                            Surface(
                                shape = RoundedCornerShape(12.dp),
                                color = Color(0xFFFFF7ED),
                                border = BorderStroke(1.dp, Color(0xFFFED7AA)),
                                modifier = Modifier.fillMaxWidth(),
                            ) {
                                Text(
                                    text = msg,
                                    color = Color(0xFF9A3412),
                                    fontSize = 12.5.sp,
                                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp),
                                )
                            }
                        }
                    }

                    item(key = "stats") {
                        ProfileStatsRow(stats = stats)
                    }

                    item(key = "posts-header") {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                        ) {
                            Icon(
                                imageVector = Icons.Filled.Forum,
                                contentDescription = null,
                                tint = ProfileTeal,
                                modifier = Modifier.size(18.dp),
                            )
                            Text(
                                text = "Posts (${state.posts.size})",
                                style = MaterialTheme.typography.titleSmall,
                                fontWeight = FontWeight.Bold,
                                color = Color(0xFF0F172A),
                            )
                        }
                    }

                    if (state.posts.isEmpty()) {
                        item(key = "no-posts") {
                            Surface(
                                shape = RoundedCornerShape(16.dp),
                                color = Color.White,
                                border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                                modifier = Modifier.fillMaxWidth(),
                            ) {
                                Text(
                                    text = "No posts yet.",
                                    color = Color(0xFF64748B),
                                    fontSize = 13.5.sp,
                                    textAlign = TextAlign.Center,
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(vertical = 28.dp, horizontal = 16.dp),
                                )
                            }
                        }
                    } else {
                        val canDeletePosts = profile.isYou == true || state.isOwner
                        items(state.posts, key = { it.id }) { post ->
                            PublicPostCard(
                                post = post,
                                canDelete = canDeletePosts,
                                deleting = post.id in state.deletingPostIds,
                                onDelete = { pendingDeletePost = post },
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun ProfileHeroCard(
    profile: PublicProfileDto,
    signedIn: Boolean,
    following: Boolean,
    followBusy: Boolean,
    onToggleFollow: () -> Unit,
    onEditProfile: () -> Unit,
    onOpenAuth: () -> Unit,
) {
    Surface(
        shape = RoundedCornerShape(18.dp),
        color = Color.White,
        border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
        modifier = Modifier.fillMaxWidth(),
    ) {
        Column(
            modifier = Modifier.padding(18.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(14.dp),
            ) {
                Box(
                    modifier = Modifier
                        .size(64.dp)
                        .clip(CircleShape)
                        .background(Color(0xFFE0F2FE)),
                    contentAlignment = Alignment.Center,
                ) {
                    if (!profile.avatarUrl.isNullOrBlank()) {
                        AsyncImage(
                            model = profile.avatarUrl,
                            contentDescription = profile.fullName,
                            contentScale = ContentScale.Crop,
                            modifier = Modifier.fillMaxSize(),
                        )
                    } else {
                        Text(
                            text = profile.fullName.trim().take(1).uppercase().ifBlank { "S" },
                            fontSize = 24.sp,
                            fontWeight = FontWeight.Bold,
                            color = ProfileTeal,
                        )
                    }
                }

                Column(
                    modifier = Modifier.weight(1f),
                    verticalArrangement = Arrangement.spacedBy(4.dp),
                ) {
                    Text(
                        text = profile.fullName,
                        fontSize = 18.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color(0xFF0F172A),
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                    )
                    profile.username?.takeIf { it.isNotBlank() }?.let { uname ->
                        Text(
                            text = "@$uname",
                            fontSize = 13.sp,
                            fontWeight = FontWeight.Medium,
                            color = ProfileTeal,
                        )
                    }
                    val badgeLabel = (profile.plan ?: profile.role)
                        ?.trim()
                        ?.takeIf { it.isNotBlank() }
                        ?.replaceFirstChar { it.uppercase() }
                    if (badgeLabel != null) {
                        Surface(
                            shape = CircleShape,
                            color = Color(0xFFE7F3F8),
                        ) {
                            Text(
                                text = badgeLabel,
                                fontSize = 11.sp,
                                fontWeight = FontWeight.SemiBold,
                                color = ProfileTeal,
                                modifier = Modifier.padding(horizontal = 9.dp, vertical = 3.dp),
                            )
                        }
                    }
                }
            }

            profile.bio?.takeIf { it.isNotBlank() }?.let { bio ->
                Text(
                    text = bio,
                    fontSize = 13.5.sp,
                    lineHeight = 19.sp,
                    color = Color(0xFF334155),
                )
            }

            profile.location?.takeIf { it.isNotBlank() }?.let { loc ->
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(4.dp),
                ) {
                    Icon(
                        imageVector = Icons.Filled.LocationOn,
                        contentDescription = null,
                        tint = Color(0xFF64748B),
                        modifier = Modifier.size(15.dp),
                    )
                    Text(
                        text = loc,
                        fontSize = 12.5.sp,
                        color = Color(0xFF64748B),
                    )
                }
            }

            when {
                profile.isYou == true -> {
                    OutlinedButton(
                        onClick = onEditProfile,
                        shape = RoundedCornerShape(50),
                        border = BorderStroke(1.dp, ProfileTeal),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Icon(
                            imageVector = Icons.Filled.Edit,
                            contentDescription = null,
                            tint = ProfileTeal,
                            modifier = Modifier.size(16.dp),
                        )
                        Spacer(Modifier.size(6.dp))
                        Text("Edit Profile", color = ProfileTeal, fontWeight = FontWeight.SemiBold)
                    }
                }
                !signedIn -> {
                    Button(
                        onClick = onOpenAuth,
                        shape = RoundedCornerShape(50),
                        colors = ButtonDefaults.buttonColors(containerColor = ProfileTeal),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Text("Sign in to follow", fontWeight = FontWeight.SemiBold)
                    }
                }
                following -> {
                    OutlinedButton(
                        onClick = onToggleFollow,
                        enabled = !followBusy,
                        shape = RoundedCornerShape(50),
                        border = BorderStroke(1.dp, ProfileTeal),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Icon(
                            imageVector = Icons.Filled.CheckCircle,
                            contentDescription = null,
                            tint = ProfileTeal,
                            modifier = Modifier.size(16.dp),
                        )
                        Spacer(Modifier.size(6.dp))
                        Text("Following", color = ProfileTeal, fontWeight = FontWeight.SemiBold)
                    }
                }
                else -> {
                    Button(
                        onClick = onToggleFollow,
                        enabled = !followBusy,
                        shape = RoundedCornerShape(50),
                        colors = ButtonDefaults.buttonColors(containerColor = ProfileTeal),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Icon(
                            imageVector = Icons.Filled.PersonAdd,
                            contentDescription = null,
                            modifier = Modifier.size(16.dp),
                        )
                        Spacer(Modifier.size(6.dp))
                        Text("Follow", fontWeight = FontWeight.SemiBold)
                    }
                }
            }
        }
    }
}

@Composable
private fun ProfileStatsRow(stats: ProfileStatsDto) {
    Surface(
        shape = RoundedCornerShape(16.dp),
        color = Color.White,
        border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
        modifier = Modifier.fillMaxWidth(),
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(vertical = 14.dp, horizontal = 8.dp),
            horizontalArrangement = Arrangement.SpaceEvenly,
        ) {
            StatCell(value = stats.posts, label = "Posts")
            StatCell(value = stats.followers, label = "Followers")
            StatCell(value = stats.following, label = "Following")
            StatCell(value = stats.likesReceived, label = "Likes")
        }
    }
}

@Composable
private fun StatCell(value: Int, label: String) {
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Text(
            text = "$value",
            fontSize = 17.sp,
            fontWeight = FontWeight.Bold,
            color = Color(0xFF0F172A),
        )
        Text(
            text = label,
            fontSize = 11.5.sp,
            color = Color(0xFF64748B),
        )
    }
}

@Composable
private fun PublicPostCard(
    post: PublicProfilePostDto,
    canDelete: Boolean = false,
    deleting: Boolean = false,
    onDelete: () -> Unit = {},
) {
    Surface(
        shape = RoundedCornerShape(16.dp),
        color = Color.White,
        border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
        modifier = Modifier.fillMaxWidth(),
    ) {
        Column(
            modifier = Modifier.padding(14.dp),
            verticalArrangement = Arrangement.spacedBy(6.dp),
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    val category = post.category?.takeIf { it.isNotBlank() }?.replaceFirstChar { it.uppercase() }
                    if (category != null) {
                        Surface(
                            shape = CircleShape,
                            color = Color(0xFFEBF5F8),
                        ) {
                            Text(
                                text = category,
                                fontSize = 10.5.sp,
                                fontWeight = FontWeight.SemiBold,
                                color = ProfileTeal,
                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 2.dp),
                            )
                        }
                    }
                    val dateLabel = post.createdAt?.substringBefore('T')?.takeIf { it.isNotBlank() }
                    if (dateLabel != null) {
                        Text(
                            text = dateLabel,
                            fontSize = 11.sp,
                            color = Color(0xFF94A3B8),
                        )
                    }
                }
                if (canDelete) {
                    IconButton(
                        onClick = onDelete,
                        enabled = !deleting,
                        modifier = Modifier.size(30.dp),
                    ) {
                        Icon(
                            imageVector = Icons.Filled.DeleteOutline,
                            contentDescription = "Delete post",
                            tint = MaterialTheme.colorScheme.error.copy(alpha = 0.85f),
                            modifier = Modifier.size(18.dp),
                        )
                    }
                }
            }
            if (post.title.isNotBlank()) {
                Text(
                    text = post.title,
                    fontSize = 14.5.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFF0F172A),
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis,
                )
            }
            if (post.body.isNotBlank()) {
                Text(
                    text = post.body,
                    fontSize = 13.sp,
                    lineHeight = 18.sp,
                    color = Color(0xFF475569),
                    maxLines = 4,
                    overflow = TextOverflow.Ellipsis,
                )
            }
        }
    }
}
