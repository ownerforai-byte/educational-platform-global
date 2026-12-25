package com.ravikisan.platform.compose.ui.screens.profile

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.runtime.rememberCoroutineScope
import kotlinx.coroutines.launch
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
import androidx.compose.material.icons.automirrored.filled.Send
import androidx.compose.material.icons.filled.AccountCircle
import androidx.compose.material.icons.filled.Assessment
import androidx.compose.material.icons.filled.Badge
import androidx.compose.material.icons.filled.Bookmark
import androidx.compose.material.icons.filled.CameraAlt
import androidx.compose.material.icons.filled.Download
import androidx.compose.material.icons.filled.Help
import androidx.compose.material.icons.filled.History
import androidx.compose.material.icons.filled.HistoryEdu
import androidx.compose.material.icons.filled.Link
import androidx.compose.material.icons.filled.LocalFireDepartment
import androidx.compose.material.icons.filled.Payments
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.Lightbulb
import androidx.compose.material.icons.filled.Quiz
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.SpaceDashboard
import androidx.compose.material.icons.filled.Star
import androidx.compose.material.icons.filled.TrendingUp
import androidx.compose.material3.Surface
import androidx.compose.ui.unit.sp
import com.ravikisan.platform.compose.ui.icons.Award
import com.ravikisan.platform.compose.ui.icons.BarChart3
import com.ravikisan.platform.compose.ui.icons.Bell
import com.ravikisan.platform.compose.ui.icons.Coins
import com.ravikisan.platform.compose.ui.icons.Gift
import com.ravikisan.platform.compose.ui.icons.MessagesSquare
import com.ravikisan.platform.compose.ui.icons.NotebookPen
import com.ravikisan.platform.compose.ui.icons.PenLine
import com.ravikisan.platform.compose.ui.icons.ShieldCheck
import com.ravikisan.platform.compose.ui.icons.Target
import com.ravikisan.platform.compose.ui.icons.Users
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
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
import androidx.compose.ui.graphics.Color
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
import com.ravikisan.platform.compose.ui.screens.mynotes.AccessLevel
import com.ravikisan.platform.compose.ui.screens.mynotes.accessLevelFor
import com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel
import com.ravikisan.platform.compose.ui.screens.study.studyAccessLevelFor
import com.ravikisan.platform.compose.ui.components.common.RnHeroAndCardsSkeleton
import com.ravikisan.platform.compose.ui.screens.profile.local.SubjectMastery
import com.ravikisan.platform.compose.ui.theme.RnAccent

/**
 * /profile in the app's own layout: identity hero (avatar · name · level chip ·
 * scholar XP bar), the Overview / Progress / Saved / More pill tabs, an
 * Overview board (details · social counts · stat strip · subject mastery) and
 * grouped menus. Every row opens a NATIVE screen — the web fallback is never
 * the answer when the app already has the surface. Sign out exists exactly
 * once, at the bottom of the page.
 */
@OptIn(androidx.compose.foundation.ExperimentalFoundationApi::class)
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


    val user = state.user
    val tier = accessLevelFor(user)
    val displayName = state.profileName
        ?: user?.fullName
        ?: user?.email?.substringBefore('@')
        ?: "Student"
    val initials = displayName.split(' ')
        .mapNotNull { it.firstOrNull()?.toString() }
        .joinToString("")
        .take(2)
        .uppercase()

    // The profile record editor is native (/profile/edit). The shell passes the
    // destination it already knows; the path is the fallback.
    val openEditor: () -> Unit = { onOpenRecord?.invoke() ?: onNavigatePath("/profile/edit") }

    var tab by rememberSaveable { mutableIntStateOf(0) }
    var showShareSheet by rememberSaveable { mutableStateOf(false) }
    val listState = rememberLazyListState()
    val scope = rememberCoroutineScope()
    fun selectPage(index: Int) {
        tab = index.coerceIn(0, 3)
        if (listState.firstVisibleItemIndex > 0) scope.launch { listState.scrollToItem(1) }
    }
    androidx.activity.compose.BackHandler(enabled = tab != 0) { selectPage(0) }

    if (state.loading && state.profileName == null && state.avatarUrl == null) {
        RnHeroAndCardsSkeleton(
            cardCount = 3,
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 12.dp, vertical = 16.dp),
        )
        return
    }

    com.ravikisan.platform.compose.ui.components.shell.BottomBarScrollSignal.observe(listState)

    if (showShareSheet) {
        ShareProfileSheet(
            displayName = displayName,
            initials = initials,
            username = state.username,
            userId = user?.id,
            avatarUrl = state.avatarUrl,
            levelNumber = state.level.level,
            levelTitle = state.level.title,
            sparks = state.sparks ?: 0,
            onDismiss = { showShareSheet = false },
        )
    }

    LazyColumn(
        state = listState,
        modifier = Modifier.fillMaxSize(),
        contentPadding = androidx.compose.foundation.layout.PaddingValues(bottom = 100.dp),
    ) {
        item("identity") {
            Column(
                Modifier
                    .fillMaxWidth()
                    .background(Color(0xFF0B6986))
                    .padding(start = 14.dp, end = 14.dp, top = 8.dp, bottom = 10.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                // Top bar: My Profile + compact Share & Settings icons
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Spacer(Modifier.width(64.dp))
                    Text(
                        "My Profile",
                        modifier = Modifier.weight(1f),
                        textAlign = androidx.compose.ui.text.style.TextAlign.Center,
                        fontSize = 16.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color.White,
                    )
                    Box(
                        modifier = Modifier
                            .size(32.dp)
                            .clip(CircleShape)
                            .background(Color.White.copy(alpha = 0.16f))
                            .clickable { showShareSheet = true },
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(
                            Icons.AutoMirrored.Filled.Send,
                            contentDescription = "Share profile",
                            tint = Color.White,
                            modifier = Modifier.size(15.dp),
                        )
                    }
                    Spacer(Modifier.width(8.dp))
                    Box(
                        modifier = Modifier
                            .size(32.dp)
                            .clip(CircleShape)
                            .background(Color.White.copy(alpha = 0.16f))
                            .clickable { onNavigatePath("/settings") },
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(
                            Icons.Filled.Settings,
                            contentDescription = "Settings",
                            tint = Color.White,
                            modifier = Modifier.size(16.dp),
                        )
                    }
                }

                // Glass Identity Banner Card (moved upward, compact, all profile info in small text)
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(16.dp))
                        .background(Color.White.copy(alpha = 0.10f))
                        .border(1.dp, Color.White.copy(alpha = 0.22f), RoundedCornerShape(16.dp))
                        .padding(12.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Box(contentAlignment = Alignment.BottomCenter) {
                            Box(
                                Modifier
                                    .size(58.dp)
                                    .clip(CircleShape)
                                    .background(Color.White.copy(alpha = 0.18f))
                                    .border(2.dp, Color.White.copy(alpha = 0.65f), CircleShape),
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
                                        fontSize = 18.sp,
                                        fontWeight = FontWeight.Bold,
                                        color = Color.White,
                                    )
                                }
                            }
                            // Camera badge (opens Edit Profile)
                            Box(
                                Modifier
                                    .align(Alignment.TopEnd)
                                    .size(20.dp)
                                    .clip(CircleShape)
                                    .background(Color.White)
                                    .clickable(onClick = openEditor),
                                contentAlignment = Alignment.Center,
                            ) {
                                Icon(
                                    Icons.Filled.CameraAlt,
                                    contentDescription = "Change photo",
                                    modifier = Modifier.size(11.dp),
                                    tint = Color(0xFF0B6986),
                                )
                            }
                            // Level gold pill on avatar bottom
                            Box(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(999.dp))
                                    .background(RnAccent.amber)
                                    .padding(horizontal = 7.dp, vertical = 1.dp),
                            ) {
                                Text(
                                    "Lv ${state.level.level}",
                                    fontSize = 9.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = Color(0xFF1F2937),
                                )
                            }
                        }

                        Spacer(Modifier.width(12.dp))

                        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Text(
                                    displayName,
                                    fontSize = 15.sp,
                                    fontWeight = FontWeight.Bold,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis,
                                    color = Color.White,
                                )
                                TeacherVerifiedTick(
                                    assignedBadgeIds = user?.assignedBadgeIds.orEmpty(),
                                    isOwner = tier == AccessLevel.OWNER,
                                )
                            }
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(6.dp),
                            ) {
                                Box(
                                    modifier = Modifier
                                        .clip(RoundedCornerShape(999.dp))
                                        .background(Color.White.copy(alpha = 0.16f))
                                        .border(1.dp, Color.White.copy(alpha = 0.28f), RoundedCornerShape(999.dp))
                                        .padding(horizontal = 8.dp, vertical = 2.dp),
                                ) {
                                    Text(
                                        state.level.title,
                                        fontSize = 10.sp,
                                        fontWeight = FontWeight.SemiBold,
                                        color = Color.White,
                                    )
                                }
                                state.username?.takeIf { it.isNotBlank() }?.let { uname ->
                                    Text(
                                        "@$uname",
                                        fontSize = 10.sp,
                                        color = Color.White.copy(alpha = 0.85f),
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis,
                                    )
                                }
                            }
                        }
                    }

                    // All profile details shown in small text inside banner
                    val bannerMeta = buildList {
                        state.bio?.takeIf { it.isNotBlank() }?.let { add(it) }
                        state.location?.takeIf { it.isNotBlank() }?.let { add(it) }
                        user?.email?.takeIf { it.isNotBlank() }?.let { add(it) }
                        state.website?.takeIf { it.isNotBlank() }?.let { add(it) }
                    }.joinToString(" · ")
                    if (bannerMeta.isNotBlank()) {
                        Text(
                            bannerMeta,
                            fontSize = 10.sp,
                            lineHeight = 14.sp,
                            color = Color.White.copy(alpha = 0.85f),
                            maxLines = 2,
                            overflow = TextOverflow.Ellipsis,
                        )
                    }
                }
            }
        }
        stickyHeader {
            Box(
                Modifier
                    .fillMaxWidth()
                    .background(Color(0xFF0B6986))
                    .padding(horizontal = 12.dp, vertical = 8.dp),
            ) {
                Row(
                    Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(16.dp))
                        .background(Color(0xFF084C64))
                        .padding(4.dp),
                ) {
                    val tabItems = listOf(
                        "Overview" to Icons.Filled.Person,
                        "Progress" to Icons.Filled.TrendingUp,
                        "Saved" to Icons.Filled.Bookmark,
                        "More" to Icons.Filled.SpaceDashboard,
                    )
                    tabItems.forEachIndexed { index, (name, icon) ->
                        val active = tab == index
                        val fg = if (active) Color(0xFF0B6986) else Color.White
                        Box(
                            Modifier.weight(1f).clip(RoundedCornerShape(12.dp))
                                .background(if (active) Color.White else Color.Transparent)
                                .clickable { selectPage(index) }.padding(vertical = 9.dp, horizontal = 4.dp),
                            contentAlignment = Alignment.Center,
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(3.dp),
                            ) {
                                Icon(
                                    imageVector = icon,
                                    contentDescription = null,
                                    tint = fg,
                                    modifier = Modifier.size(13.dp),
                                )
                                Text(
                                    name,
                                    fontSize = 11.5.sp,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis,
                                    fontWeight = if (active) FontWeight.Bold else FontWeight.Medium,
                                    color = fg,
                                )
                            }
                        }
                    }
                }
            }
        }
        item("profile-panel") {
            Column(
                Modifier.fillMaxWidth().padding(horizontal = 12.dp, vertical = 10.dp).pointerInput(tab) {
                    var distance = 0f
                    detectHorizontalDragGestures(
                        onDragStart = { distance = 0f },
                        onHorizontalDrag = { _, delta -> distance += delta },
                        onDragEnd = {
                            if (kotlin.math.abs(distance) > 60.dp.toPx()) {
                                selectPage(tab + if (distance < 0) 1 else -1)
                            }
                        },
                    )
                },
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                // A quiet refresh indicator — the record is already on screen.
                if (state.refreshing) {
                    LinearProgressIndicator(
                        modifier = Modifier.fillMaxWidth().height(2.dp).clip(CircleShape),
                        color = MaterialTheme.colorScheme.primary,
                        trackColor = MaterialTheme.colorScheme.surfaceVariant,
                    )
                }

                // ── Tab content ───────────────────────────────────────────────
                when (tab) {
                    0 -> OverviewTab(state, user?.email, onNavigatePath, openEditor, viewModel::refresh)
                    1 -> {
                        ProgressTab(state, onNavigatePath)
                        WeekTab(state, onNavigatePath)
                        BsCalendarTab()
                    }
                    2 -> SavedTab(onNavigatePath)
                    else -> MoreTab(
                        isOwner = studyAccessLevelFor(user) == StudyAccessLevel.OWNER,
                        onNavigatePath = onNavigatePath,
                        openEditor = openEditor,
                        canSignOut = user != null,
                        signingOut = state.signingOut,
                        onSignOut = { viewModel.signOut(onSignedOut) },
                        onGoToProfile = { selectPage(0) },
                    )
                }

                if (user == null) {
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
                                "Sign in to sync your progress, join the community and chat with Verner.",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                        }
                        Button(onClick = onOpenAuth) { Text("Sign in") }
                    }
                }
            }
        }
    }
}

// ── Overview ─────────────────────────────────────────────────────────────

@Composable
private fun OverviewTab(
    state: ProfileUiState,
    email: String?,
    onNavigatePath: (String) -> Unit,
    openEditor: () -> Unit,
    onRetry: () -> Unit,
) {
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        // Load failure — honest strip with a retry, never a blank page.
        state.error?.let { err ->
            Row(
                Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(12.dp))
                    .border(1.dp, MaterialTheme.colorScheme.error.copy(alpha = 0.4f), RoundedCornerShape(12.dp))
                    .background(MaterialTheme.colorScheme.error.copy(alpha = 0.06f))
                    .padding(12.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text(
                    err,
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.error,
                    modifier = Modifier.weight(1f),
                )
                TextButton(onClick = onRetry) { Text("Try again") }
            }
        }

        // Add a bio card (tapping opens Edit Profile)
        Surface(
            onClick = openEditor,
            shape = RoundedCornerShape(14.dp),
            color = MaterialTheme.colorScheme.surface,
            border = androidx.compose.foundation.BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.6f)),
            modifier = Modifier.fillMaxWidth(),
        ) {
            Row(
                modifier = Modifier.padding(horizontal = 14.dp, vertical = 14.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                Icon(
                    Icons.Filled.PenLine,
                    contentDescription = null,
                    modifier = Modifier.size(16.dp),
                    tint = MaterialTheme.colorScheme.onSurfaceVariant,
                )
                Text(
                    state.bio?.takeIf { it.isNotBlank() } ?: "Add a bio",
                    fontSize = 13.sp,
                    color = if (state.bio.isNullOrBlank()) MaterialTheme.colorScheme.onSurfaceVariant else MaterialTheme.colorScheme.onSurface,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis,
                )
            }
        }

        // Edit Profile pill button (also opens Edit Profile)
        Surface(
            onClick = openEditor,
            shape = RoundedCornerShape(14.dp),
            color = Color(0xFFE6F3F8),
            modifier = Modifier.fillMaxWidth(),
        ) {
            Row(
                modifier = Modifier.padding(vertical = 13.dp),
                horizontalArrangement = Arrangement.Center,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Icon(Icons.Filled.PenLine, contentDescription = null, modifier = Modifier.size(15.dp), tint = Color(0xFF1F2937))
                Spacer(Modifier.width(8.dp))
                Text("Edit Profile", fontSize = 13.sp, fontWeight = FontWeight.Bold, color = Color(0xFF1F2937))
            }
        }

        // Followers · Following · Posts
        Surface(
            shape = RoundedCornerShape(16.dp),
            color = MaterialTheme.colorScheme.surface,
            border = androidx.compose.foundation.BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.6f)),
            modifier = Modifier.fillMaxWidth(),
        ) {
            Row(Modifier.padding(vertical = 14.dp)) {
                StatCell(state.followers, "Followers ›", Modifier.weight(1f)) { onNavigatePath("/users") }
                StatDivider()
                StatCell(state.following, "Following ›", Modifier.weight(1f)) { onNavigatePath("/users") }
                StatDivider()
                StatCell(state.posts, "Posts ›", Modifier.weight(1f)) { onNavigatePath("/ai/community") }
            }
        }

        // Add social media links card (opens Edit Profile)
        Surface(
            onClick = openEditor,
            shape = RoundedCornerShape(14.dp),
            color = MaterialTheme.colorScheme.surface,
            border = androidx.compose.foundation.BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.6f)),
            modifier = Modifier.fillMaxWidth(),
        ) {
            Row(
                modifier = Modifier.padding(vertical = 13.dp),
                horizontalArrangement = Arrangement.Center,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Icon(Icons.Filled.Link, contentDescription = null, modifier = Modifier.size(16.dp), tint = Color(0xFF0B6986))
                Spacer(Modifier.width(8.dp))
                Text("Add social media links", fontSize = 13.sp, fontWeight = FontWeight.SemiBold, color = Color(0xFF0B6986))
            }
        }

        // Stat strip: Sparks · Streak · Quizzes · Chapters · Rank
        Surface(
            shape = RoundedCornerShape(16.dp),
            color = MaterialTheme.colorScheme.surface,
            border = androidx.compose.foundation.BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.6f)),
            modifier = Modifier.fillMaxWidth(),
        ) {
            Row(
                Modifier.fillMaxWidth().padding(horizontal = 8.dp, vertical = 12.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                MiniStat("${state.sparks ?: 0}", "Sparks", Modifier.weight(1f))
                MiniStat("${state.streak}", "Streak", Modifier.weight(1f))
                MiniStat("${state.quizzesTaken ?: 0}", "Quizzes", Modifier.weight(1f))
                MiniStat("${state.topicsCompleted}", "Chapters", Modifier.weight(1f))
                MiniStat(state.rank?.let { "#$it" } ?: "\u2014", "Rank", Modifier.weight(1f))
            }
        }

        // Subject mastery — real completion per subject.
        SubjectMasteryBoard(
            mastery = state.mastery,
            loading = state.loading,
            completed = state.topicsCompleted,
            total = state.topicsTotal,
            onOpenProgress = { onNavigatePath("/progress") },
            onOpenSubjects = { onNavigatePath("/subjects") },
        )
        val inspiration by androidx.compose.runtime.produceState(dailyEncouragement(System.currentTimeMillis())) {
            while (true) {
                val now = System.currentTimeMillis()
                value = dailyEncouragement(now)
                kotlinx.coroutines.delay(minOf(60000L, 86400000L - now.mod(86400000L)))
            }
        }
        MenuList {
            MenuRow(Icons.Filled.Lightbulb, "Keep going!", inspiration, tint = RnAccent.amber) {
                onNavigatePath("/progress")
            }
        }
        MenuList {
            MenuRow(Icons.Filled.BarChart3, "Analytics", "Scores and study trends") { onNavigatePath("/analytics") }
            MenuRow(Icons.Filled.Gift, "Refer and Earn", "Invite a friend and earn sparks") { onNavigatePath("/referrals") }
        }
    }
}

/** Per-subject completion rings in one horizontal scrollable row + honest empty state. */
@Composable
private fun SubjectMasteryBoard(
    mastery: List<SubjectMastery>,
    loading: Boolean,
    completed: Int,
    total: Int,
    onOpenProgress: () -> Unit,
    onOpenSubjects: () -> Unit,
) {
    val masteredCount = remember(mastery) { mastery.count { it.percent >= 100 } }
    Surface(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(18.dp),
        color = Color.White,
        border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
    ) {
        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            Row(
                Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(7.dp),
                ) {
                    Icon(
                        imageVector = Icons.Filled.Award,
                        contentDescription = null,
                        tint = Color(0xFF0B6B8A),
                        modifier = Modifier.size(18.dp),
                    )
                    Text(
                        "Subject Mastery",
                        fontSize = 15.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color(0xFF0F172A),
                    )
                }
                Text(
                    if (mastery.isNotEmpty()) "$masteredCount/${mastery.size} Mastered"
                    else if (total > 0) "$completed/$total topics" else "0/0 Mastered",
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Medium,
                    color = Color(0xFF64748B),
                )
            }
            when {
                loading -> Text(
                    "Reading your record…",
                    style = MaterialTheme.typography.bodySmall,
                    color = Color(0xFF64748B),
                )
                mastery.isEmpty() -> Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(
                        "No topics tracked yet. Open a chapter and every subject you touch appears here with its completion share.",
                        style = MaterialTheme.typography.bodySmall,
                        color = Color(0xFF64748B),
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        TextButton(onClick = onOpenSubjects) { Text("Open subjects") }
                        TextButton(onClick = onOpenProgress) { Text("Learning progress") }
                    }
                }
                else -> Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(14.dp),
                ) {
                    mastery.forEach { row ->
                        val ringColor = if (row.percent <= 0) Color(0xFFDC2626) else Color(0xFF0B6B8A)
                        val sweep = (row.percent / 100f).coerceIn(0f, 1f) * 360f
                        Column(
                            modifier = Modifier
                                .width(72.dp)
                                .clip(RoundedCornerShape(12.dp))
                                .clickable(onClick = onOpenSubjects)
                                .padding(vertical = 4.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(7.dp),
                        ) {
                            Box(
                                modifier = Modifier.size(56.dp),
                                contentAlignment = Alignment.Center,
                            ) {
                                Canvas(modifier = Modifier.size(56.dp)) {
                                    drawArc(
                                        color = Color(0xFFF1F5F9),
                                        startAngle = -90f,
                                        sweepAngle = 360f,
                                        useCenter = false,
                                        style = Stroke(width = 5.dp.toPx(), cap = StrokeCap.Round),
                                    )
                                    if (sweep > 0f) {
                                        drawArc(
                                            color = ringColor,
                                            startAngle = -90f,
                                            sweepAngle = sweep,
                                            useCenter = false,
                                            style = Stroke(width = 5.dp.toPx(), cap = StrokeCap.Round),
                                        )
                                    }
                                }
                                Text(
                                    "${row.percent}%",
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = ringColor,
                                )
                            }
                            Text(
                                row.subjectName,
                                fontSize = 11.5.sp,
                                fontWeight = FontWeight.SemiBold,
                                color = Color(0xFF0F172A),
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                            )
                        }
                    }
                }
            }
        }
    }
}

// ── Progress / Saved ─────────────────────────────────────────────────────

@Composable
private fun ProgressTab(state: ProfileUiState, onNavigatePath: (String) -> Unit) {
    val badges = remember(state.quizzesTaken, state.streak, state.topicsCompleted) {
        buildList {
            if ((state.quizzesTaken ?: 0) > 0) add("🎯 Quiz Starter")
            if (state.streak >= 3) add("🔥 ${state.streak}-Day Streak")
            if (state.topicsCompleted >= 5) add("📚 Active Learner")
        }
    }
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        MenuList {
            MenuRow(Icons.Filled.BarChart3, "Study Analytics", "Scores, trends & weak areas") { onNavigatePath("/analytics") }
            MenuRow(Icons.Filled.Assessment, "Weekly Report Card", "Study minutes & next-week plan") { onNavigatePath("/progress") }
            MenuRow(Icons.Filled.History, "Quiz History", "Review past scores & mistakes") { onNavigatePath("/ai-quiz/history") }
            MenuRow(Icons.Filled.Award, "Achievements", "Milestones across the platform") { onNavigatePath("/achievements") }
            MenuRow(Icons.Filled.Badge, "Certificates", "Course certificates you earned") { onNavigatePath("/certificates") }
        }

        // Achievements pill strip card
        Surface(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(18.dp),
            color = Color.White,
            border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
        ) {
            Column(
                modifier = Modifier.padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                Row(
                    Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(7.dp)) {
                        Icon(Icons.Filled.Award, contentDescription = null, tint = Color(0xFFD97706), modifier = Modifier.size(18.dp))
                        Text("Achievements", fontSize = 15.sp, fontWeight = FontWeight.Bold, color = Color(0xFF0F172A))
                    }
                    Text("${badges.size} earned", fontSize = 12.sp, color = Color(0xFF64748B))
                }
                if (badges.isEmpty()) {
                    Text(
                        "Complete a quiz or build a streak to unlock badges.",
                        fontSize = 12.5.sp,
                        color = Color(0xFF64748B),
                    )
                } else {
                    Row(
                        modifier = Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()),
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        badges.forEach { badge ->
                            Surface(
                                shape = CircleShape,
                                color = Color(0xFFF1F5F9),
                                border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                            ) {
                                Text(
                                    badge,
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.SemiBold,
                                    color = Color(0xFF0F172A),
                                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp),
                                )
                            }
                        }
                    }
                }
            }
        }

        // Subject Mastery progress-bar card
        if (state.mastery.isNotEmpty()) {
            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(18.dp),
                color = Color.White,
                border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
            ) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Row(
                        Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(7.dp)) {
                            Icon(Icons.Filled.Star, contentDescription = null, tint = Color(0xFFEAB308), modifier = Modifier.size(18.dp))
                            Text("Subject Mastery", fontSize = 15.sp, fontWeight = FontWeight.Bold, color = Color(0xFF0F172A))
                        }
                        Surface(shape = CircleShape, color = Color(0xFFFEF9C3)) {
                            Text(
                                "${state.mastery.size} subject${if (state.mastery.size == 1) "" else "s"}",
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color(0xFF854D0E),
                                modifier = Modifier.padding(horizontal = 9.dp, vertical = 3.dp),
                            )
                        }
                    }
                    state.mastery.forEach { row ->
                        val xp = row.completed * 40
                        Column(verticalArrangement = Arrangement.spacedBy(5.dp)) {
                            Row(
                                Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                    Surface(shape = RoundedCornerShape(6.dp), color = Color(0xFFF1F5F9)) {
                                        Text(
                                            when {
                                                row.percent >= 80 -> "Master"
                                                row.percent >= 40 -> "Bronze"
                                                else -> "Novice"
                                            },
                                            fontSize = 10.5.sp,
                                            fontWeight = FontWeight.Bold,
                                            color = Color(0xFF334155),
                                            modifier = Modifier.padding(horizontal = 7.dp, vertical = 2.dp),
                                        )
                                    }
                                    Text(row.subjectName, fontSize = 13.5.sp, fontWeight = FontWeight.SemiBold, color = Color(0xFF0F172A))
                                }
                                Text("$xp SP", fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = Color(0xFF64748B))
                            }
                            LinearProgressIndicator(
                                progress = { (row.percent / 100f).coerceIn(0.05f, 1f) },
                                modifier = Modifier.fillMaxWidth().height(6.dp).clip(CircleShape),
                                color = Color(0xFF0B6B8A),
                                trackColor = Color(0xFFF1F5F9),
                            )
                        }
                    }
                }
            }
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
        }
    }
}

// ── Week / BS Calendar ───────────────────────────────────────────────────

@Composable
private fun WeekTab(state: ProfileUiState, onNavigatePath: (String) -> Unit) {
    val todayIdx = remember { java.time.LocalDate.now().dayOfWeek.value - 1 } // 0 = Mon .. 6 = Sun
    val dayLetters = listOf("M", "T", "W", "T", "F", "S", "S")
    val streak = state.streak

    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        BoardHeader("Week", "Your 7-day study rhythm.")
        MenuList {
            Column(
                modifier = Modifier.fillMaxWidth().padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(14.dp),
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                    ) {
                        Box(
                            modifier = Modifier
                                .size(38.dp)
                                .clip(CircleShape)
                                .background(MaterialTheme.colorScheme.surfaceVariant),
                            contentAlignment = Alignment.Center,
                        ) {
                            Icon(
                                Icons.Filled.LocalFireDepartment,
                                contentDescription = null,
                                tint = MaterialTheme.colorScheme.primary,
                                modifier = Modifier.size(20.dp),
                            )
                        }
                        Column {
                            Text(
                                "$streak ${if (streak == 1) "day" else "days"}",
                                style = MaterialTheme.typography.titleMedium,
                                fontWeight = FontWeight.Bold,
                            )
                            Text(
                                "This week",
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                        }
                    }
                    Box(
                        modifier = Modifier
                            .clip(CircleShape)
                            .border(1.dp, MaterialTheme.colorScheme.outlineVariant, CircleShape)
                            .clickable { onNavigatePath("/learn") }
                            .padding(horizontal = 12.dp, vertical = 6.dp),
                    ) {
                        Text(
                            "Study today",
                            style = MaterialTheme.typography.labelMedium,
                            fontWeight = FontWeight.SemiBold,
                        )
                    }
                }
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                ) {
                    dayLetters.forEachIndexed { idx, letter ->
                        val isToday = idx == todayIdx
                        val isDone = streak > 0 && idx <= todayIdx && (todayIdx - idx) < streak
                        Column(
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(6.dp),
                        ) {
                            Text(
                                letter,
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = if (isToday) FontWeight.Bold else FontWeight.Medium,
                                color = if (isToday) MaterialTheme.colorScheme.onSurface else MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                            Box(
                                modifier = Modifier
                                    .size(32.dp)
                                    .clip(CircleShape)
                                    .background(
                                        when {
                                            isDone -> MaterialTheme.colorScheme.primary
                                            else -> Color.Transparent
                                        },
                                    )
                                    .border(
                                        width = if (isToday) 2.dp else 1.dp,
                                        color = if (isToday || isDone) MaterialTheme.colorScheme.primary
                                        else MaterialTheme.colorScheme.outlineVariant,
                                        shape = CircleShape,
                                    ),
                            )
                        }
                    }
                }
            }
            MenuRow(Icons.Filled.LocalFireDepartment, "Streaks & badges", "Open full streak calendar") {
                onNavigatePath("/streaks")
            }
            MenuRow(Icons.Filled.Target, "Study goals", "Daily target & exam countdown") {
                onNavigatePath("/goals")
            }
        }
    }
}

@Composable
private fun BsCalendarTab() {
    val todayAd = remember { java.time.LocalDate.now() }
    val todayBs = remember(todayAd) { adToBs(todayAd) }
    var monthOffset by remember { mutableStateOf(0) }
    val shownBs = remember(todayBs, monthOffset) { shiftBsMonth(todayBs.year, todayBs.month, monthOffset) }
    val monthDays = bsMonthDays(shownBs.first, shownBs.second)
    val firstWeekday = bsFirstDayOfWeek(shownBs.first, shownBs.second) // 0=Sun..6=Sat

    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        BoardHeader(
            "BS Calendar",
            "Today: ${todayBs.day} ${BS_MONTHS[todayBs.month - 1]} ${todayBs.year} BS",
        )
        MenuList {
            Column(
                modifier = Modifier.fillMaxWidth().padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Text(
                        "${BS_MONTHS[shownBs.second - 1]} ${shownBs.first} BS",
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.Bold,
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(6.dp))
                                .border(1.dp, MaterialTheme.colorScheme.outlineVariant, RoundedCornerShape(6.dp))
                                .clickable { monthOffset -= 1 }
                                .padding(horizontal = 10.dp, vertical = 4.dp),
                        ) { Text("Prev", style = MaterialTheme.typography.labelSmall) }
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(6.dp))
                                .border(1.dp, MaterialTheme.colorScheme.outlineVariant, RoundedCornerShape(6.dp))
                                .clickable { monthOffset += 1 }
                                .padding(horizontal = 10.dp, vertical = 4.dp),
                        ) { Text("Next", style = MaterialTheme.typography.labelSmall) }
                    }
                }
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                ) {
                    listOf("S", "M", "T", "W", "T", "F", "S").forEach { d ->
                        Box(Modifier.weight(1f), contentAlignment = Alignment.Center) {
                            Text(
                                d,
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.Bold,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                        }
                    }
                }
                val totalCells = firstWeekday + monthDays
                val rows = (totalCells + 6) / 7
                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    for (r in 0 until rows) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                        ) {
                            for (c in 0 until 7) {
                                val cellIdx = r * 7 + c
                                val day = cellIdx - firstWeekday + 1
                                val valid = day in 1..monthDays
                                val isToday = valid &&
                                    shownBs.first == todayBs.year &&
                                    shownBs.second == todayBs.month &&
                                    day == todayBs.day
                                Box(
                                    modifier = Modifier
                                        .weight(1f)
                                        .height(32.dp),
                                    contentAlignment = Alignment.Center,
                                ) {
                                    if (valid) {
                                        Box(
                                            modifier = Modifier
                                                .size(28.dp)
                                                .clip(CircleShape)
                                                .background(
                                                    if (isToday) MaterialTheme.colorScheme.primary
                                                    else Color.Transparent,
                                                ),
                                            contentAlignment = Alignment.Center,
                                        ) {
                                            Text(
                                                day.toString(),
                                                style = MaterialTheme.typography.labelSmall,
                                                fontWeight = if (isToday) FontWeight.Bold else FontWeight.Normal,
                                                color = if (isToday) MaterialTheme.colorScheme.onPrimary
                                                else MaterialTheme.colorScheme.onSurface,
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

private data class BsDate(val year: Int, val month: Int, val day: Int)

private val BS_MONTHS = listOf(
    "Baisakh", "Jestha", "Ashadh", "Shrawan", "Bhadra", "Ashwin",
    "Kartik", "Mangsir", "Poush", "Magh", "Falgun", "Chaitra",
)

// Month lengths for 2080..2086 BS (anchored to 2080-01-01 BS == 2023-04-14 AD).
private val BS_MONTH_TABLE: Map<Int, IntArray> = mapOf(
    2080 to intArrayOf(31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30),
    2081 to intArrayOf(31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31),
    2082 to intArrayOf(31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30),
    2083 to intArrayOf(31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30),
    2084 to intArrayOf(31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30),
    2085 to intArrayOf(31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31),
    2086 to intArrayOf(31, 31, 32, 31, 31, 30, 30, 30, 29, 30, 30, 30),
)

private fun bsMonthDays(year: Int, month: Int): Int =
    BS_MONTH_TABLE[year]?.getOrElse(month - 1) { 30 } ?: 30

private fun adToBs(ad: java.time.LocalDate): BsDate {
    val anchorAd = java.time.LocalDate.of(2023, 4, 14) // 2080-01-01 BS
    var remaining = java.time.temporal.ChronoUnit.DAYS.between(anchorAd, ad).toInt()
    if (remaining < 0) return BsDate(2080, 1, 1)
    var y = 2080
    var m = 1
    while (remaining >= bsMonthDays(y, m)) {
        remaining -= bsMonthDays(y, m)
        m += 1
        if (m > 12) {
            m = 1
            y += 1
        }
    }
    return BsDate(y, m, remaining + 1)
}

private fun shiftBsMonth(year: Int, month: Int, delta: Int): Pair<Int, Int> {
    var total = (year * 12 + (month - 1)) + delta
    if (total < 2080 * 12) total = 2080 * 12
    if (total > 2086 * 12 + 11) total = 2086 * 12 + 11
    return (total / 12) to (total % 12 + 1)
}

private fun bsFirstDayOfWeek(year: Int, month: Int): Int {
    val anchorAd = java.time.LocalDate.of(2023, 4, 14) // Friday (5)
    var days = 0
    for (y in 2080 until year) {
        for (m in 1..12) days += bsMonthDays(y, m)
    }
    for (m in 1 until month) days += bsMonthDays(year, m)
    val ad = anchorAd.plusDays(days.toLong())
    return ad.dayOfWeek.value % 7 // 0 = Sun .. 6 = Sat
}

// ── More ─────────────────────────────────────────────────────────────────

@Composable
private fun MoreTab(
    isOwner: Boolean = false,
    onNavigatePath: (String) -> Unit,
    openEditor: () -> Unit,
    canSignOut: Boolean,
    signingOut: Boolean,
    onSignOut: () -> Unit,
    onGoToProfile: () -> Unit,
) {
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        MoreGroup("Learning") {
            MenuRow(Icons.Filled.Download, "Downloads", null) { onNavigatePath("/downloads") }
            MenuRow(Icons.Filled.HistoryEdu, "Verner History", null) { onNavigatePath("/ai/history") }
        }
        MoreGroup("Customise") {
            MenuRow(Icons.Filled.Person, "Profile details", "Name, bio, photo and links", onClick = openEditor)
            MenuRow(Icons.Filled.Coins, "Sparks wallet", "Your balance and spark history", tint = Color(0xFFD97706)) { onNavigatePath("/credits") }
        }
        MoreGroup("Privacy") {
            MenuRow(Icons.Filled.Payments, "Plan & receipts", "Your plan, billing and receipts") { onNavigatePath("/billing") }
            MenuRow(Icons.Filled.ShieldCheck, "Privacy Policy", null) { onNavigatePath("/legal/privacy") }
        }
        MoreGroup("Support us") {
            MenuRow(Icons.Filled.MessagesSquare, "Send Feedback", null) { onNavigatePath("/feedback") }
            MenuRow(Icons.Filled.Users, "Support", null, tint = Color(0xFF059669)) { onNavigatePath("/contact") }
        }
        if (canSignOut) {
            Surface(
                onClick = onSignOut,
                enabled = !signingOut,
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(16.dp),
                color = Color.White,
                border = BorderStroke(1.dp, Color(0xFFFECACA)),
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 16.dp, vertical = 14.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Box(
                        modifier = Modifier
                            .size(38.dp)
                            .clip(RoundedCornerShape(10.dp))
                            .background(Color(0xFFFEF2F2)),
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Filled.Logout,
                            contentDescription = null,
                            tint = Color(0xFFDC2626),
                            modifier = Modifier.size(20.dp),
                        )
                    }
                    Text(
                        text = if (signingOut) "Signing out…" else "Sign Out",
                        fontSize = 15.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = Color(0xFFDC2626),
                        modifier = Modifier.weight(1f),
                    )
                    Icon(
                        imageVector = Icons.AutoMirrored.Filled.KeyboardArrowRight,
                        contentDescription = null,
                        tint = Color(0xFFDC2626),
                        modifier = Modifier.size(20.dp),
                    )
                }
            }
        } else {
            Text(
                "You are signed out. Open the Profile tab to sign in.",
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                modifier = Modifier
                    .padding(horizontal = 4.dp)
                    .clickable(onClick = onGoToProfile),
            )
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
            .clip(RoundedCornerShape(18.dp))
            .background(MaterialTheme.colorScheme.surfaceContainerLowest)
            .border(1.dp, MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.55f), RoundedCornerShape(18.dp)),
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
    enabled: Boolean = true,
    tint: Color = MaterialTheme.colorScheme.primary,
    onClick: () -> Unit,
) {
    Row(
        Modifier
            .fillMaxWidth()
            .clickable(enabled = enabled, onClick = onClick)
            .padding(horizontal = 16.dp, vertical = 14.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Icon(icon, contentDescription = null, modifier = Modifier.background(tint.copy(alpha = 0.10f), RoundedCornerShape(12.dp)).padding(9.dp).size(20.dp), tint = tint)
        Column(Modifier.weight(1f)) {
            Text(
                title,
                style = MaterialTheme.typography.bodyMedium,
                fontWeight = FontWeight.Medium,
                color = if (enabled) MaterialTheme.colorScheme.onSurface else MaterialTheme.colorScheme.onSurfaceVariant,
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

/** One labelled field of the details board. */
@Composable
private fun DetailRow(label: String, value: String?) {
    Row(
        Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Text(
            label,
            style = MaterialTheme.typography.labelSmall,
            fontWeight = FontWeight.Bold,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            modifier = Modifier.width(96.dp),
        )
        Text(
            value?.takeIf { it.isNotBlank() } ?: "—",
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurface,
            modifier = Modifier.weight(1f),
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
