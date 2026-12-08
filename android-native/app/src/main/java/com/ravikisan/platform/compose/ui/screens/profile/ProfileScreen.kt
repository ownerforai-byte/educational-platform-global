package com.ravikisan.platform.compose.ui.screens.profile

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowRight
import androidx.compose.material.icons.automirrored.filled.Logout
import androidx.compose.material.icons.filled.AccountCircle
import androidx.compose.material.icons.filled.Bookmark
import androidx.compose.material.icons.filled.Download
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.Settings
import com.ravikisan.platform.compose.ui.icons.Award
import com.ravikisan.platform.compose.ui.icons.BarChart3
import com.ravikisan.platform.compose.ui.icons.BookOpen
import com.ravikisan.platform.compose.ui.icons.MessagesSquare
import com.ravikisan.platform.compose.ui.icons.PenLine
import com.ravikisan.platform.compose.ui.icons.Users
import androidx.compose.material3.Button
import androidx.compose.material3.Icon
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalLifecycleOwner
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.em
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ravikisan.platform.compose.core.contract.UserDto
import com.ravikisan.platform.compose.ui.screens.mynotes.AccessLevel
import com.ravikisan.platform.compose.ui.screens.mynotes.accessLevelFor
import com.ravikisan.platform.compose.ui.theme.RnAccent

/**
 * /profile in the app's own layout: identity hero (avatar · name · level chip ·
 * XP bar), the Overview / Progress / Saved / More pill tabs, an Overview board
 * (bio · edit · profile fields · stat strip · subject mastery) and a grouped
 * More menu. Sign out exists exactly once, at the bottom of the page.
 */
@Composable
fun ProfileScreen(
    onOpenAuth: () -> Unit = {},
    onSignedOut: () -> Unit = {},
    viewModel: ProfileViewModel = hiltViewModel(),
    onNavigatePath: (String) -> Unit = {},
    onOpenRecord: (() -> Unit)? = null,
) {
    val state by viewModel.state.collectAsStateWithLifecycle()

    // Refresh on entry AND on resume — returning from auth/notifications
    // pops back here without recreating the screen.
    val lifecycleOwner = LocalLifecycleOwner.current
    DisposableEffect(lifecycleOwner) {
        val observer = LifecycleEventObserver { _, event ->
            if (event == Lifecycle.Event.ON_RESUME) viewModel.refresh()
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        onDispose { lifecycleOwner.lifecycle.removeObserver(observer) }
    }
    LaunchedEffect(Unit) { viewModel.refresh() }

    val user = state.user
    val tier = accessLevelFor(user)
    val displayName = user?.fullName
        ?: user?.email?.substringBefore('@')
        ?: "Student"
    val initials = displayName.split(' ')
        .mapNotNull { it.firstOrNull()?.toString() }
        .joinToString("")
        .take(2)
        .uppercase()

    var tab by rememberSaveable { mutableIntStateOf(0) }

    Column(
        Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 12.dp, vertical = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        // ── Identity hero ─────────────────────────────────────────────
        Column(
            Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(16.dp))
                .background(MaterialTheme.colorScheme.primary.copy(alpha = 0.08f))
                .border(1.dp, MaterialTheme.colorScheme.primary.copy(alpha = 0.2f), RoundedCornerShape(16.dp))
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            // Uploaded banner image (owner 2026-12-08: profile photo banner image).
            state.coverUrl?.let { cover ->
                Box(
                    Modifier
                        .fillMaxWidth()
                        .height(96.dp)
                        .clip(RoundedCornerShape(12.dp)),
                ) {
                    coil.compose.AsyncImage(
                        model = cover,
                        contentDescription = "Cover image",
                        modifier = Modifier.fillMaxSize(),
                        contentScale = androidx.compose.ui.layout.ContentScale.Crop,
                    )
                }
            }
            Row(verticalAlignment = Alignment.CenterVertically) {
                Box(contentAlignment = Alignment.BottomEnd) {
                    Box(
                        Modifier
                            .size(64.dp)
                            .clip(CircleShape)
                            .background(MaterialTheme.colorScheme.primary.copy(alpha = 0.2f))
                            .border(2.dp, MaterialTheme.colorScheme.primary.copy(alpha = 0.5f), CircleShape),
                        contentAlignment = Alignment.Center,
                    ) {
                        if (state.avatarUrl != null) {
                            coil.compose.AsyncImage(
                                model = state.avatarUrl,
                                contentDescription = "Profile photo",
                                modifier = Modifier.fillMaxSize().clip(CircleShape),
                                contentScale = androidx.compose.ui.layout.ContentScale.Crop,
                            )
                        } else {
                            Text(
                                initials,
                                style = MaterialTheme.typography.headlineSmall,
                                fontWeight = FontWeight.Bold,
                                color = MaterialTheme.colorScheme.primary,
                            )
                        }
                    }
                    Box(
                        Modifier
                            .size(22.dp)
                            .clip(CircleShape)
                            .background(MaterialTheme.colorScheme.surface)
                            .border(1.dp, MaterialTheme.colorScheme.outlineVariant, CircleShape),
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(
                            Icons.Filled.AccountCircle,
                            contentDescription = "Change photo",
                            modifier = Modifier.size(12.dp),
                            tint = MaterialTheme.colorScheme.primary,
                        )
                    }
                }
                Spacer(Modifier.width(12.dp))
                Column(Modifier.weight(1f)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text(
                            displayName,
                            style = MaterialTheme.typography.headlineSmall,
                            fontWeight = FontWeight.Bold,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                            color = MaterialTheme.colorScheme.onSurface,
                        )
                        TeacherVerifiedTick(
                            assignedBadgeIds = user?.assignedBadgeIds.orEmpty(),
                            isOwner = tier == AccessLevel.OWNER,
                        )
                    }
                    Row(
                        Modifier
                            .padding(top = 4.dp)
                            .clip(CircleShape)
                            .background(MaterialTheme.colorScheme.surface)
                            .border(1.dp, MaterialTheme.colorScheme.outlineVariant, CircleShape)
                            .padding(horizontal = 8.dp, vertical = 2.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Box(Modifier.size(6.dp).clip(CircleShape).background(RnAccent.amber))
                        Spacer(Modifier.width(4.dp))
                        Text(
                            tier.label,
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.Medium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                }
            }
            // XP bar + level line (100 XP per rung, the frozen scholar ladder).
            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                LinearProgressIndicator(
                    progress = { 0.1f },
                    modifier = Modifier.fillMaxWidth().height(6.dp).clip(CircleShape),
                    color = RnAccent.amber,
                    trackColor = MaterialTheme.colorScheme.surfaceVariant,
                )
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text(
                        "Lv 1 · ${state.chapters} chapters",
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                    Text(
                        "Keep studying to level up",
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }
        }

        // ── Pill tabs ─────────────────────────────────────────────────
        Row(
            Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            listOf("Overview", "Progress", "Saved", "More").forEachIndexed { index, name ->
                val active = tab == index
                Box(
                    Modifier
                        .clip(CircleShape)
                        .background(if (active) MaterialTheme.colorScheme.onSurface else Color.Transparent)
                        .clickable { tab = index }
                        .padding(horizontal = 16.dp, vertical = 8.dp),
                ) {
                    Text(
                        name,
                        style = MaterialTheme.typography.bodySmall,
                        fontWeight = if (active) FontWeight.Bold else FontWeight.Medium,
                        color = if (active) MaterialTheme.colorScheme.surface
                        else MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }
        }

        // ── Tab content ───────────────────────────────────────────────
        when (tab) {
            0 -> OverviewTab(user, initials, state, tier, onNavigatePath, onOpenRecord)
            1 -> ProgressTab(state, onNavigatePath)
            2 -> SavedTab(onNavigatePath)
            else -> MoreTab(onNavigatePath)
        }

        // ── Sign out (the only one in the app) ─────────────────────────
        if (user != null) {
            Row(
                Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(12.dp))
                    .border(1.dp, MaterialTheme.colorScheme.error.copy(alpha = 0.3f), RoundedCornerShape(12.dp))
                    .background(MaterialTheme.colorScheme.surface)
                    .clickable(enabled = !state.signingOut, onClick = { viewModel.signOut(onSignedOut) })
                    .padding(12.dp),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Box(
                    Modifier
                        .size(36.dp)
                        .clip(RoundedCornerShape(8.dp))
                        .background(MaterialTheme.colorScheme.error.copy(alpha = 0.1f)),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        Icons.AutoMirrored.Filled.Logout,
                        contentDescription = null,
                        modifier = Modifier.size(18.dp),
                        tint = MaterialTheme.colorScheme.error,
                    )
                }
                Text(
                    if (state.signingOut) "Signing out…" else "Sign Out",
                    style = MaterialTheme.typography.bodyMedium,
                    fontWeight = FontWeight.Medium,
                    color = MaterialTheme.colorScheme.error,
                    modifier = Modifier.weight(1f),
                )
                Icon(
                    Icons.AutoMirrored.Filled.KeyboardArrowRight,
                    contentDescription = null,
                    modifier = Modifier.size(18.dp),
                    tint = MaterialTheme.colorScheme.error,
                )
            }
        } else {
            // Signed out — the web redirects to /login; the app offers the path.
            Row(
                Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(8.dp))
                    .border(1.dp, MaterialTheme.colorScheme.outlineVariant, RoundedCornerShape(8.dp))
                    .background(MaterialTheme.colorScheme.surface)
                    .padding(16.dp),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text(
                        "Account",
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.SemiBold,
                        color = MaterialTheme.colorScheme.onSurface,
                    )
                    Text(
                        "Sign in to sync your progress, join the community and chat with Veer.",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
                Button(onClick = onOpenAuth) { Text("Sign in") }
            }
        }
    }
}

// ── Overview ─────────────────────────────────────────────────────────────

@Composable
private fun OverviewTab(
    user: UserDto?,
    initials: String,
    state: ProfileUiState,
    tier: AccessLevel,
    onNavigatePath: (String) -> Unit,
    onOpenRecord: (() -> Unit)?,
) {
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        // Bio placeholder
        Row(
            Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(12.dp))
                .border(1.dp, MaterialTheme.colorScheme.outlineVariant, RoundedCornerShape(12.dp))
                .padding(16.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Icon(Icons.Filled.PenLine, contentDescription = null, modifier = Modifier.size(16.dp), tint = MaterialTheme.colorScheme.onSurfaceVariant)
            Text(
                "Add a bio",
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }

        Button(
            onClick = { onNavigatePath("/profile/edit") },
            modifier = Modifier.fillMaxWidth().height(48.dp),
        ) {
            Icon(Icons.Filled.PenLine, contentDescription = null, modifier = Modifier.size(16.dp))
            Spacer(Modifier.width(8.dp))
            Text("Edit Profile")
        }

        // Followers · Following · Posts
        Row(
            Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(12.dp))
                .border(1.dp, MaterialTheme.colorScheme.outlineVariant, RoundedCornerShape(12.dp))
                .padding(vertical = 16.dp),
        ) {
            StatCell(state.followers, "Followers", Modifier.weight(1f)) { onNavigatePath("/users") }
            StatDivider()
            StatCell(state.following, "Following", Modifier.weight(1f)) { onNavigatePath("/users") }
            StatDivider()
            StatCell(state.posts, "Posts", Modifier.weight(1f)) { onNavigatePath("/ai/community") }
        }

        // Details · Settings shortcuts (Notifications lives in Community)
        MenuList {
            MenuRow(Icons.Filled.Person, "Profile details", "Name, bio and public fields") { onNavigatePath("/profile/details") }
            MenuRow(Icons.Filled.Settings, "Settings", "Preferences and app options") { onNavigatePath("/settings") }
        }

        // Stat strip: streak · quizzes · chapters · rank
        Row(
            Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(12.dp))
                .border(1.dp, MaterialTheme.colorScheme.outlineVariant, RoundedCornerShape(12.dp))
                .padding(vertical = 12.dp),
        ) {
            MiniStat("${state.streak}", "Streak", Modifier.weight(1f))
            StatDivider()
            MiniStat("${state.quizzes}", "Quizzes", Modifier.weight(1f))
            StatDivider()
            MiniStat("${state.chapters}", "Chapters", Modifier.weight(1f))
            StatDivider()
            MiniStat(state.rank?.let { "#$it" } ?: "—", "Rank", Modifier.weight(1f))
        }

        // Subject mastery
        Column(
            Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(12.dp))
                .border(1.dp, MaterialTheme.colorScheme.outlineVariant, RoundedCornerShape(12.dp))
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                Text("Subject Mastery", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                Text(
                    "${state.chapters} completed",
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                listOf("English", "Physics", "Maths", "Nepali").forEach { subject ->
                    Column(Modifier.weight(1f), horizontalAlignment = Alignment.CenterHorizontally) {
                        Box(
                            Modifier
                                .size(56.dp)
                                .clip(CircleShape)
                                .border(3.dp, MaterialTheme.colorScheme.outlineVariant, CircleShape),
                            contentAlignment = Alignment.Center,
                        ) {
                            Text("0%", style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold)
                        }
                        Spacer(Modifier.height(4.dp))
                        Text(
                            subject,
                            style = MaterialTheme.typography.labelSmall,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                            textAlign = TextAlign.Center,
                        )
                    }
                }
            }
        }
    }
}

// ── Progress / Saved ─────────────────────────────────────────────────────

@Composable
private fun ProgressTab(state: ProfileUiState, onNavigatePath: (String) -> Unit) {
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        BoardHeader("Progress", "Your journey, streaks and the record of finished work.")
        MenuList {
            MenuRow(Icons.Filled.Award, "Learning Progress", "${state.chapters} chapters completed") { onNavigatePath("/progress") }
            MenuRow(Icons.Filled.Award, "Streaks & badges", "What you have already earned") { onNavigatePath("/streaks") }
            MenuRow(Icons.Filled.Award, "Achievements", "Milestones across the platform") { onNavigatePath("/achievements") }
            MenuRow(Icons.Filled.BarChart3, "Analytics", "How you have been studying") { onNavigatePath("/analytics") }
            MenuRow(Icons.Filled.Award, "Report Card", "Your term-level summary") { onNavigatePath("/report-card") }
        }
    }
}

@Composable
private fun SavedTab(onNavigatePath: (String) -> Unit) {
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        BoardHeader("Saved", "Everything you kept for later.")
        MenuList {
            MenuRow(Icons.Filled.Bookmark, "Bookmarks", "Pages and questions you saved") { onNavigatePath("/bookmarks") }
            MenuRow(Icons.Filled.Download, "Offline packs", "Downloads saved on this device") { onNavigatePath("/downloads") }
            MenuRow(Icons.Filled.BookOpen, "My notes", "What you wrote while studying") { onNavigatePath("/my-notes") }
        }
    }
}

// ── More ─────────────────────────────────────────────────────────────────

@Composable
private fun MoreTab(onNavigatePath: (String) -> Unit) {
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        MoreGroup("Learning") {
            MenuRow(Icons.Filled.Download, "Downloads") { onNavigatePath("/downloads") }
            MenuRow(Icons.Filled.Award, "AI Memory") { onNavigatePath("/ai") }
        }
        MoreGroup("Customise") {
            MenuRow(Icons.Filled.Person, "Profile Frame") { onNavigatePath("/profile/details") }
            MenuRow(Icons.Filled.Award, "Achievements") { onNavigatePath("/achievements") }
        }
        MoreGroup("Privacy") {
            MenuRow(Icons.Filled.Settings, "Privacy Policy") { onNavigatePath("/legal/privacy") }
        }
        MoreGroup("Support us") {
            MenuRow(Icons.Filled.MessagesSquare, "Send Feedback") { onNavigatePath("/contact") }
            MenuRow(Icons.Filled.Users, "Support") { onNavigatePath("/help") }
        }
    }
}

// ── Building blocks ──────────────────────────────────────────────────────

/** Bordered single list of rows with 1dp separators. */
@Composable
private fun MenuList(content: @Composable () -> Unit) {
    Column(
        Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(12.dp))
            .border(1.dp, MaterialTheme.colorScheme.outlineVariant, RoundedCornerShape(12.dp)),
    ) {
        content()
    }
}

/** One row: icon · title (· detail) · chevron. */
@Composable
private fun MenuRow(
    icon: ImageVector,
    title: String,
    detail: String? = null,
    onClick: () -> Unit,
) {
    Row(
        Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick)
            .padding(horizontal = 16.dp, vertical = 14.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Icon(icon, contentDescription = null, modifier = Modifier.size(18.dp), tint = MaterialTheme.colorScheme.onSurfaceVariant)
        Column(Modifier.weight(1f)) {
            Text(
                title,
                style = MaterialTheme.typography.bodyMedium,
                fontWeight = FontWeight.Medium,
                color = MaterialTheme.colorScheme.onSurface,
            )
            detail?.let {
                Text(it, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
        }
        Icon(
            Icons.AutoMirrored.Filled.KeyboardArrowRight,
            contentDescription = null,
            modifier = Modifier.size(16.dp),
            tint = MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = 0.7f),
        )
    }
}

/** Uppercase section kicker + its rows (the screenshot's More groups). */
@Composable
private fun MoreGroup(title: String, content: @Composable () -> Unit) {
    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
        Text(
            title.uppercase(),
            style = MaterialTheme.typography.labelSmall,
            fontWeight = FontWeight.Bold,
            letterSpacing = 0.12.em,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            modifier = Modifier.padding(start = 4.dp),
        )
        MenuList(content)
    }
}

@Composable
private fun StatCell(value: Int?, label: String, modifier: Modifier = Modifier, onClick: () -> Unit) {
    Column(
        modifier.clickable(onClick = onClick),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(2.dp),
    ) {
        Text(
            value?.toString() ?: "0",
            style = MaterialTheme.typography.headlineSmall,
            fontWeight = FontWeight.Bold,
            color = MaterialTheme.colorScheme.onSurface,
        )
        Text(label, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
}

@Composable
private fun MiniStat(value: String, label: String, modifier: Modifier = Modifier) {
    Column(modifier, horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(2.dp)) {
        Text(
            value,
            style = MaterialTheme.typography.titleMedium,
            fontWeight = FontWeight.Bold,
            color = MaterialTheme.colorScheme.onSurface,
        )
        Text(label, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
}

@Composable
private fun StatDivider() {
    Box(Modifier.width(1.dp).height(36.dp).background(MaterialTheme.colorScheme.outlineVariant))
}

/** Section header — web `h2 text-lg font-semibold` + muted lede. */
@Composable
private fun BoardHeader(title: String, lede: String) {
    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
        Text(
            title,
            style = MaterialTheme.typography.headlineSmall,
            fontWeight = FontWeight.SemiBold,
            color = MaterialTheme.colorScheme.onSurface,
        )
        Text(
            lede,
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
    }
}

/**
 * Verified tick only for teachers assigned by the owner
 * (a teacher-category badge in profile_extras.assignedBadgeIds) and owners.
 */
@Composable
private fun TeacherVerifiedTick(assignedBadgeIds: List<String>, isOwner: Boolean) {
    val verified = isOwner || assignedBadgeIds.isNotEmpty()
    if (!verified) return
    Icon(
        Icons.Filled.Award,
        contentDescription = "Verified",
        tint = if (isOwner) RnAccent.amber else RnAccent.blue,
        modifier = Modifier.padding(start = 4.dp).size(16.dp),
    )
}
