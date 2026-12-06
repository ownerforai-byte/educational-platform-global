package com.ravikisan.platform.compose.ui.screens.profile

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowRight
import androidx.compose.material.icons.automirrored.filled.Logout
import androidx.compose.material.icons.filled.Bookmark
import androidx.compose.material.icons.filled.Download
import com.ravikisan.platform.compose.ui.icons.Award
import com.ravikisan.platform.compose.ui.icons.BarChart3
import com.ravikisan.platform.compose.ui.icons.BookOpen
import com.ravikisan.platform.compose.ui.icons.Calendar
import com.ravikisan.platform.compose.ui.icons.Gift
import com.ravikisan.platform.compose.ui.icons.MessagesSquare
import com.ravikisan.platform.compose.ui.icons.NotebookPen
import com.ravikisan.platform.compose.ui.icons.PenLine
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.Verified
import com.ravikisan.platform.compose.ui.icons.Users
import androidx.compose.material.icons.filled.Wallet
import androidx.compose.material3.Button
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalLifecycleOwner
import androidx.compose.ui.text.font.FontWeight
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
 * /profile — the Info workspace (`features/profile/info-workspace.tsx` +
 * `info-boards.tsx`): the header card (avatar · INFO kicker · name ·
 * "@user · tier" · My Profile), the five-tab Info nav (Overview · Details ·
 * Study · People · Account) and the board content — the Overview quick-link
 * grid, the Details record grid and the Study/People/Account link grids.
 * Copy is verbatim from the website. The notification bell lives in the app
 * shell header (web parity), so this screen keeps only the page chrome.
 */
@Composable
fun ProfileScreen(
    onOpenNotifications: () -> Unit = {},
    onOpenAuth: () -> Unit = {},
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

    Column(
        Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 12.dp, vertical = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        // ── Header card ──────────────────────────────────────────────
        Row(
            Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(8.dp))
                .border(1.dp, MaterialTheme.colorScheme.outlineVariant, RoundedCornerShape(8.dp))
                .background(MaterialTheme.colorScheme.surface)
                .padding(12.dp),
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            // ProfileAvatar fallback — rounded-md initials tile.
            Box(
                Modifier
                    .size(48.dp)
                    .clip(RoundedCornerShape(8.dp))
                    .background(MaterialTheme.colorScheme.primary.copy(alpha = 0.15f)),
                contentAlignment = Alignment.Center,
            ) {
                Icon(
                    Icons.Filled.Person,
                    contentDescription = null,
                    modifier = Modifier.size(24.dp),
                    tint = MaterialTheme.colorScheme.primary,
                )
            }
            Column(Modifier.weight(1f)) {
                Text(
                    "Info",
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.Medium,
                    letterSpacing = 0.14.em,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(
                        displayName,
                        style = MaterialTheme.typography.headlineSmall,
                        fontWeight = FontWeight.SemiBold,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                        color = MaterialTheme.colorScheme.onSurface,
                    )
                    // Verified tick only for teachers assigned by the owner
                    // (a teacher-category badge in profile_extras.assignedBadgeIds).
                    TeacherVerifiedTick(
                        assignedBadgeIds = user?.assignedBadgeIds.orEmpty(),
                        isOwner = tier == com.ravikisan.platform.compose.ui.screens.mynotes.AccessLevel.OWNER,
                    )
                }
                Text(
                    user?.email ?: "Sign in to continue",
                    style = MaterialTheme.typography.labelSmall,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
            Button(
                onClick = { onOpenRecord?.invoke() },
                contentPadding = PaddingValues(horizontal = 12.dp),
                modifier = Modifier.height(36.dp),
            ) {
                Text("My Profile")
                Icon(
                    Icons.AutoMirrored.Filled.KeyboardArrowRight,
                    contentDescription = null,
                    modifier = Modifier.size(16.dp),
                )
            }
        }

        // ── Info section tabs (Overview · Details · Study · People · Account)
        var tab by remember { mutableStateOf(0) }
        Row(
            Modifier
                .fillMaxWidth()
                .horizontalScroll(rememberScrollState()),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            INFO_TABS.forEachIndexed { index, name ->
                val active = tab == index
                Box(
                    Modifier
                        .clip(RoundedCornerShape(8.dp))
                        .background(
                            if (active) MaterialTheme.colorScheme.onSurface
                            else MaterialTheme.colorScheme.surface,
                        )
                        .border(
                            1.dp,
                            if (active) MaterialTheme.colorScheme.onSurface
                            else MaterialTheme.colorScheme.outlineVariant,
                            RoundedCornerShape(8.dp),
                        )
                        .clickable { tab = index }
                        .padding(horizontal = 12.dp, vertical = 8.dp),
                ) {
                    Text(
                        name,
                        style = MaterialTheme.typography.bodySmall,
                        fontWeight = FontWeight.Medium,
                        color = if (active) MaterialTheme.colorScheme.surface
                        else MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }
        }

        // ── Board content ────────────────────────────────────────────
        Column(
            Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(8.dp))
                .border(1.dp, MaterialTheme.colorScheme.outlineVariant, RoundedCornerShape(8.dp))
                .background(MaterialTheme.colorScheme.surface)
                .padding(12.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            when (tab) {
                0 -> OverviewBoard(onNavigatePath)
                1 -> DetailsBoard(user, onNavigatePath)
                2 -> StudyBoard(onNavigatePath)
                3 -> PeopleBoard(onNavigatePath)
                else -> AccountBoard(onNavigatePath)
            }
        }

        if (user != null) {
            // Sign out footer (screenshot: red-tinted row with icon tile + chevron).
            Row(
                Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(12.dp))
                    .border(1.dp, MaterialTheme.colorScheme.error.copy(alpha = 0.3f), RoundedCornerShape(12.dp))
                    .background(MaterialTheme.colorScheme.surface)
                    .clickable(enabled = !state.signingOut, onClick = viewModel::signOut)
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

private val INFO_TABS = listOf("Overview", "Details", "Study", "People", "Account")

/** One `InfoLinkGrid` row — icon · title · detail · chevron. */
@Composable
private fun InfoLinkRow(icon: ImageVector, title: String, detail: String, onClick: () -> Unit) {
    Row(
        Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick)
            .padding(horizontal = 16.dp, vertical = 14.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Icon(
            icon,
            contentDescription = null,
            modifier = Modifier.size(16.dp),
            tint = MaterialTheme.colorScheme.onSurfaceVariant,
        )
        Column(Modifier.weight(1f)) {
            Text(
                title,
                style = MaterialTheme.typography.labelLarge,
                fontWeight = FontWeight.Medium,
                color = MaterialTheme.colorScheme.onSurface,
            )
            Text(
                detail,
                style = MaterialTheme.typography.labelSmall,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
        Icon(
            Icons.AutoMirrored.Filled.KeyboardArrowRight,
            contentDescription = null,
            modifier = Modifier.size(16.dp),
            tint = MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = 0.7f),
        )
    }
}

/** `InfoLinkGrid` - gap-px bordered grid of link rows. */
/**
 * Verified tick (always blue): the platform owner always has it, plus any
 * TEACHER the owner assigned (a teacher-category badge in
 * profile_extras.assignedBadgeIds). Plain students and paid tiers get none.
 */
@Composable
private fun TeacherVerifiedTick(assignedBadgeIds: List<String>, isOwner: Boolean) {
    val isTeacher = isOwner || assignedBadgeIds.any { it.trim().lowercase() in TEACHER_BADGE_IDS }
    if (!isTeacher) return
    Icon(
        Icons.Filled.Verified,
        contentDescription = "Verified",
        tint = RnAccent.blue,
        modifier = Modifier.padding(start = 4.dp).size(16.dp),
    )
}

/** packages/shared/src/badges/catalog-data.ts - the kind "teacher" badge ids. */
private val TEACHER_BADGE_IDS = setOf(
    "master-educator", "best-teacher", "knowledge-master", "mentor-of-the-year",
    "creative-teacher", "top-educator", "content-creator", "student-supporter",
    "consistent-teacher", "subject-specialist", "discussion-leader",
    "student-growth-maker", "teacher-expert",
)

@Composable
private fun InfoLinkGrid(links: List<InfoLinkItem>, onNavigatePath: (String) -> Unit) {
    Column(
        Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(8.dp))
            .border(1.dp, MaterialTheme.colorScheme.outlineVariant, RoundedCornerShape(8.dp)),
    ) {
        links.forEachIndexed { index, item ->
            if (index > 0) {
                Box(
                    Modifier
                        .fillMaxWidth()
                        .height(1.dp)
                        .background(MaterialTheme.colorScheme.outlineVariant),
                )
            }
            InfoLinkRow(item.icon, item.title, item.detail) { onNavigatePath(item.href) }
        }
    }
}

private data class InfoLinkItem(val href: String, val title: String, val detail: String, val icon: ImageVector)

/** STUDY_LINKS (info-catalog.ts), verbatim. */
private val STUDY_LINKS = listOf(
    InfoLinkItem("/subjects", "Curriculum", "Subjects, notes and the syllabus", Icons.Filled.BookOpen),
    InfoLinkItem("/my-notes", "My notes", "What you wrote while studying", Icons.Filled.NotebookPen),
    InfoLinkItem("/bookmarks", "Bookmarks", "Pages and questions you saved", Icons.Filled.Bookmark),
    InfoLinkItem("/schedule", "Schedule", "The week against unfinished units", Icons.Filled.Calendar),
    InfoLinkItem("/revision", "Revision", "Short recall before the exam", Icons.Filled.BookOpen),
    InfoLinkItem("/downloads", "Offline", "Packs saved on this device", Icons.Filled.Download),
    InfoLinkItem("/streaks", "Streaks and badges", "What you have already earned", Icons.Filled.Award),
)

/** PEOPLE_LINKS (info-catalog.ts), verbatim. */
private val PEOPLE_LINKS = listOf(
    InfoLinkItem("/ai/community", "Community", "Public study posts", Icons.Filled.MessagesSquare),
    InfoLinkItem("/community", "Study spaces", "Subject rooms for longer threads", Icons.Filled.Users),
    InfoLinkItem("/users", "Students", "Find people on the platform", Icons.Filled.Search),
)

/** ACCOUNT_LINKS (info-catalog.ts), verbatim. */
private val ACCOUNT_LINKS = listOf(
    InfoLinkItem("/profile/edit", "Edit profile", "Name, bio, photos and links", Icons.Filled.PenLine),
    InfoLinkItem("/settings", "Settings", "Preferences and app options", Icons.Filled.Settings),
    InfoLinkItem("/credits", "Wallet", "Sparks and credit balance", Icons.Filled.Wallet),
    InfoLinkItem("/analytics", "Analytics", "How you have been studying", Icons.Filled.BarChart3),
    InfoLinkItem("/referrals", "Referrals", "Share the app", Icons.Filled.Gift),
)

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

/** Overview board — heading + Quick links grid (info-boards.tsx). */
@Composable
private fun OverviewBoard(onNavigatePath: (String) -> Unit) {
    Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
        BoardHeader(
            "Overview",
            "Your details, study tools, people and account — each listed once on its own page.",
        )
        BoardHeader("Quick links", "Open the part of Info you need.")
        InfoLinkGrid(
            listOf(
                InfoLinkItem("/profile/details", "Details", "Name, bio and public profile fields", Icons.Filled.PenLine),
            ) + STUDY_LINKS.take(3) + PEOPLE_LINKS.take(2) + ACCOUNT_LINKS.take(2),
            onNavigatePath,
        )
    }
}

/** Details board — the personal-information record grid (InfoDetailsBoard). */
@Composable
private fun DetailsBoard(user: UserDto?, onNavigatePath: (String) -> Unit) {
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Row(
            Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.Bottom,
        ) {
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(
                    "Personal information",
                    style = MaterialTheme.typography.headlineSmall,
                    fontWeight = FontWeight.SemiBold,
                    color = MaterialTheme.colorScheme.onSurface,
                )
                Text(
                    "Shown on your public page when the profile is visible.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
            Text(
                "Edit details",
                style = MaterialTheme.typography.bodySmall,
                fontWeight = FontWeight.Medium,
                color = MaterialTheme.colorScheme.primary,
                modifier = Modifier
                    .clickable { onNavigatePath("/profile/edit") }
                    .padding(4.dp),
            )
        }
        val rows = listOf(
            "Full name" to (user?.fullName ?: "—"),
            "Username" to "—",
            "Email" to (user?.email ?: "—"),
            "Location" to "—",
            "Website" to "—",
            "Bio" to "—",
        )
        Column(
            Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(8.dp))
                .border(1.dp, MaterialTheme.colorScheme.outlineVariant, RoundedCornerShape(8.dp)),
        ) {
            rows.forEachIndexed { index, (label, value) ->
                if (index > 0) {
                    Box(
                        Modifier
                            .fillMaxWidth()
                            .height(1.dp)
                            .background(MaterialTheme.colorScheme.outlineVariant),
                    )
                }
                Column(Modifier.padding(horizontal = 16.dp, vertical = 12.dp)) {
                    Text(
                        label.uppercase(),
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.Medium,
                        letterSpacing = 0.12.em,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                    Text(
                        value,
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurface,
                        modifier = Modifier.padding(top = 4.dp),
                    )
                }
            }
        }
    }
}

@Composable
private fun StudyBoard(onNavigatePath: (String) -> Unit) {
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        BoardHeader("Study", "Curriculum, notes, schedule and the record of what you have finished.")
        InfoLinkGrid(STUDY_LINKS, onNavigatePath)
    }
}

@Composable
private fun PeopleBoard(onNavigatePath: (String) -> Unit) {
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        BoardHeader("People", "Community, study spaces and other students.")
        InfoLinkGrid(PEOPLE_LINKS, onNavigatePath)
    }
}

@Composable
private fun AccountBoard(onNavigatePath: (String) -> Unit) {
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text(
            "Storage quota is not available for this account yet.",
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
        BoardHeader("Account", "Profile, settings, wallet and the tools that belong to this sign-in.")
        InfoLinkGrid(ACCOUNT_LINKS, onNavigatePath)
    }
}
