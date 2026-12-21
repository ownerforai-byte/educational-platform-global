package com.ravikisan.platform.compose.ui.screens

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.asPaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.CloudOff
import androidx.compose.material.icons.filled.EmojiEvents
import androidx.compose.material.icons.filled.EventAvailable
import androidx.compose.material.icons.filled.LocalFireDepartment
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.PlayCircle
import androidx.compose.material.icons.filled.School
import androidx.compose.material.icons.filled.Help
import androidx.compose.material.icons.filled.NoteAlt
import androidx.compose.material.icons.filled.Groups
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.TrendingUp
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.input.nestedscroll.nestedScroll
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ravikisan.platform.compose.core.contract.MobileClassDto
import com.ravikisan.platform.compose.core.contract.MobileSubjectDto
import com.ravikisan.platform.compose.data.repository.ProgressSummaryLite
import com.ravikisan.platform.compose.ui.components.common.RnLoadingReveal
import com.ravikisan.platform.compose.ui.components.common.RnSubjectGridSkeleton
import com.ravikisan.platform.compose.ui.components.home.AutoHidingMascotFab
import com.ravikisan.platform.compose.ui.components.home.HOME_HERO_EXPANDED_HEIGHT
import com.ravikisan.platform.compose.ui.components.home.HomeCollapsibleHeroHeader
import com.ravikisan.platform.compose.ui.components.home.HomeGuideWidget
import com.ravikisan.platform.compose.ui.components.home.rememberHomeScrollState
import kotlinx.coroutines.launch
import androidx.compose.material3.OutlinedButton
import com.ravikisan.platform.compose.ui.components.shell.homeStudyLinks
import com.ravikisan.platform.compose.ui.components.shell.Spotlight
import com.ravikisan.platform.compose.ui.components.shell.openSectionsFor
import com.ravikisan.platform.compose.ui.components.shell.spotlightsFor
import com.ravikisan.platform.compose.ui.components.shell.tierBlurb
import com.ravikisan.platform.compose.ui.components.shell.tierHeadline
import com.ravikisan.platform.compose.ui.components.shell.tierSparks
import com.ravikisan.platform.compose.ui.screens.study.CurriculumRouteMap
import com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel
import com.ravikisan.platform.compose.ui.theme.LocalRnPalette
import com.ravikisan.platform.compose.ui.theme.RnAccent
import com.ravikisan.platform.compose.ui.theme.RnShapes
import com.ravikisan.platform.compose.ui.theme.tabular
import com.ravikisan.platform.compose.ui.theme.subjectVisual
import com.ravikisan.platform.compose.ui.theme.tierAccent
import java.time.LocalDate
import java.time.LocalTime

/**
 * Home starts with the current study task, then shows progress and discovery.
 * Every colour/size comes from the theme; nothing here hard-codes a hex value.
 */
@Composable
fun HomeScreen(
    onOpenSearch: () -> Unit = {},
    onOpenUnit: (unitId: String) -> Unit = {},
    onOpenLearn: () -> Unit = {},
    onOpenPractice: () -> Unit = {},
    onOpenAiTutor: () -> Unit = {},
    onOpenCommunity: () -> Unit = {},
    onOpenAuth: () -> Unit = {},
    onOpenRoute: (webHref: String) -> Unit = {},
    /** Opens ONE home-rail card in the full native reader, by its corpus path. */
    onOpenRailCard: (corpusPath: String) -> Unit = onOpenRoute,
    unreadCount: Int = 0,
    onOpenNotifications: () -> Unit = {},
    onOpenProfile: () -> Unit = {},
    onChromeVisibilityChanged: (Boolean) -> Unit = {},
    viewModel: HomeViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    val access = state.access
    val homeScrollState = rememberHomeScrollState()
    val listState = rememberLazyListState()
    val coroutineScope = rememberCoroutineScope()
    var guideFocusSignal by remember { mutableIntStateOf(0) }

    LaunchedEffect(homeScrollState.chromeVisible) {
        onChromeVisibilityChanged(homeScrollState.chromeVisible)
    }

    LaunchedEffect(listState.firstVisibleItemIndex, listState.firstVisibleItemScrollOffset) {
        if (listState.firstVisibleItemIndex == 0 && listState.firstVisibleItemScrollOffset == 0) {
            homeScrollState.ensureTopVisible()
        }
    }

    // Dedicated callbacks stay wired for the destinations they own; every other
    // registry href falls through to the shell's href resolver.
    val open: (String) -> Unit = { href ->
        when (href) {
            "/search" -> onOpenSearch()
            "/practice" -> onOpenPractice()
            "/chat", "/ask" -> onOpenAiTutor()
            // The registry's "/" row is the website's guest-home chat widget. In
            // the app this desk IS "/", so the href would silently re-open the
            // screen the reader is already on; the row's own promise ("Chat with
            // AI") is the native chat surface, which gates itself below Plus.
            "/" -> onOpenAiTutor()
            // /subjects is the Learn tab: switch tabs single-top instead of
            // pushing a second copy of the library over the desk.
            "/subjects" -> onOpenLearn()
            "/ai/community", "/community" -> onOpenCommunity()
            else -> onOpenRoute(href)
        }
    }

    val context = androidx.compose.ui.platform.LocalContext.current
    val connectionState by com.ravikisan.platform.compose.core.network.LiveConnectionObserver.state.collectAsStateWithLifecycle()
    var showEnableNotificationsSheet by remember {
        mutableStateOf(
            !com.ravikisan.platform.compose.ui.components.common.areAppNotificationsEnabled(context),
        )
    }

    LaunchedEffect(Unit) { viewModel.refresh() }

    LaunchedEffect(connectionState.reconnectEpoch) {
        if (connectionState.reconnectEpoch > 0) {
            viewModel.refresh()
        }
    }

    val statusBarTop = WindowInsets.statusBars.asPaddingValues().calculateTopPadding()

    Box(
        modifier = Modifier
            .fillMaxSize()
            .nestedScroll(homeScrollState.nestedScrollConnection),
    ) {
        AnimatedContent(
            targetState = access,
            transitionSpec = {
                fadeIn(animationSpec = tween(380)) togetherWith fadeOut(animationSpec = tween(280))
            },
            label = "homeAccessTransition",
        ) { currentAccess ->
            // Continue target: the journey's in-progress topic first (website rule),
            // then the device-local recent for a signed-out viewer.
            val continueUnitId = state.nextUnitId ?: state.recents.firstOrNull()?.id
            val onContinue: () -> Unit = {
                if (continueUnitId != null) onOpenUnit(continueUnitId) else onOpenLearn()
            }

            LazyColumn(
                state = listState,
                modifier = Modifier.fillMaxSize(),
                contentPadding = PaddingValues(
                    start = 16.dp,
                    end = 16.dp,
                    top = HOME_HERO_EXPANDED_HEIGHT + statusBarTop + 14.dp,
                    bottom = 148.dp,
                ),
                verticalArrangement = Arrangement.spacedBy(16.dp),
            ) {
                if (!connectionState.isOnline) {
                    item {
                        androidx.compose.material3.Surface(
                            shape = RoundedCornerShape(12.dp),
                            color = Color(0xFFFEF3C7),
                            border = androidx.compose.foundation.BorderStroke(1.dp, Color(0xFFFCD34D)),
                            modifier = Modifier.fillMaxWidth(),
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(8.dp),
                            ) {
                                Icon(
                                    imageVector = Icons.Filled.CloudOff,
                                    contentDescription = null,
                                    tint = Color(0xFFB45309),
                                    modifier = Modifier.size(16.dp),
                                )
                                Text(
                                    text = "Offline — showing cached copy. Auto-syncs on reconnect.",
                                    style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.SemiBold),
                                    color = Color(0xFF92400E),
                                )
                            }
                        }
                    }
                }
                if (currentAccess == StudyAccessLevel.GUEST) {
                    item {
                        PublicSimpleWelcomeCard(onOpenAuth = onOpenAuth)
                    }
                    // Public & Member ONLY: NVIDIA NIM Platform Guide assistant widget
                    item {
                        HomeGuideWidget(
                            audience = "public",
                            focusSignal = guideFocusSignal,
                        )
                    }
                } else if (currentAccess == StudyAccessLevel.MEMBER) {
                    item {
                        MemberSimpleWelcomeCard(
                            displayName = state.user?.fullName,
                            onGoCommunity = onOpenCommunity,
                        )
                    }
                    item { MemberShortcuts(open) }
                    // Public & Member ONLY: NVIDIA NIM Platform Guide assistant widget
                    item {
                        HomeGuideWidget(
                            audience = "member",
                            focusSignal = guideFocusSignal,
                        )
                    }
                } else {
                    item {
                        DeskPulse(
                            state = state,
                            onContinue = onContinue,
                            onOpenRoute = open,
                        )
                    }

                    state.summary?.let { summary ->
                        item { SyllabusCoverageBar(summary) { open("/progress") } }
                    }

                    item { StudyTools(currentAccess, open) }

                    item { SpotlightRow(spotlights = spotlightsFor(currentAccess), onOpenRoute = open) }

                    item { OpenSectionsRail(access = currentAccess, onOpenRoute = open) }

                    item {
                        SubjectsRail(
                            classes = state.classes,
                            loading = state.loading && state.classes.isEmpty(),
                            error = state.error,
                            fromCache = state.fromCache,
                            onRetry = viewModel::refresh,
                            onOpenLearn = onOpenLearn,
                            onOpenRoute = open,
                        )
                    }

                    // Owner-only continuous subject rails matching `/home/owner`.
                    if (currentAccess == StudyAccessLevel.OWNER) {
                        item {
                            com.ravikisan.platform.compose.ui.screens.rails.SubjectRailsSection(
                                onNavigatePath = open,
                                onOpenCard = onOpenRailCard,
                                modifier = Modifier.padding(top = 4.dp),
                            )
                        }
                    }
                }
            }
        }

        // Scroll-linked collapsible teal hero header pinned to top of Home
        HomeCollapsibleHeroHeader(
            scrollState = homeScrollState,
            fullName = state.user?.fullName,
            email = state.user?.email,
            avatarUrl = state.avatarUrl,
            level = state.level,
            sparks = state.sparks,
            unreadCount = unreadCount,
            isSignedIn = state.user != null,
            onOpenProfile = onOpenProfile,
            onOpenNotifications = {
                if (!com.ravikisan.platform.compose.ui.components.common.areAppNotificationsEnabled(context)) {
                    showEnableNotificationsSheet = true
                } else {
                    onOpenNotifications()
                }
            },
            onOpenAuth = onOpenAuth,
            modifier = Modifier.align(Alignment.TopCenter),
        )

        // Auto-hiding circular mascot FAB synced with bottom nav bar
        AutoHidingMascotFab(
            visible = homeScrollState.fabVisible,
            contentDescription = if (access == StudyAccessLevel.GUEST || access == StudyAccessLevel.MEMBER) {
                "Ask Platform Guide"
            } else {
                "Open Veer AI"
            },
            onClick = {
                if (access == StudyAccessLevel.GUEST || access == StudyAccessLevel.MEMBER) {
                    coroutineScope.launch {
                        listState.animateScrollToItem(1)
                        guideFocusSignal += 1
                    }
                } else {
                    onOpenAiTutor()
                }
            },
            modifier = Modifier
                .align(Alignment.BottomEnd)
                .padding(bottom = 78.dp),
        )
    }

    if (showEnableNotificationsSheet) {
        com.ravikisan.platform.compose.ui.components.common.EnableNotificationsSheet(
            appName = "Verner",
            onDismiss = { showEnableNotificationsSheet = false },
            onEnabled = {
                showEnableNotificationsSheet = false
                onOpenNotifications()
            },
        )
    }
}

@Composable
private fun PublicSimpleWelcomeCard(onOpenAuth: () -> Unit) {
    val palette = LocalRnPalette.current
    val colors = MaterialTheme.colorScheme
    val vibrant = palette.isHeroVibrant
    val shape = RoundedCornerShape(24.dp)
    val fg = if (vibrant) Color.White else colors.onSurface
    val mutedFg = if (vibrant) Color.White.copy(alpha = 0.86f) else colors.onSurfaceVariant
    val border = if (vibrant) Color.White.copy(alpha = 0.28f) else palette.cardBorder

    Box(
        modifier = Modifier
            .fillMaxWidth()
            .clip(shape)
            .background(
                if (vibrant || !palette.themesEnabled) Brush.linearGradient(palette.highlightGradient)
                else Brush.linearGradient(listOf(palette.cardFill, palette.cardFill)),
            )
            .border(1.dp, border, shape)
            .padding(22.dp),
    ) {
        Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Text(
                text = "Welcome",
                style = MaterialTheme.typography.headlineSmall,
                fontWeight = FontWeight.ExtraBold,
                color = fg,
            )
            Text(
                text = "Every great journey begins with a single step. Stay curious and keep growing.",
                style = MaterialTheme.typography.bodyLarge,
                color = mutedFg,
            )
            Spacer(Modifier.height(2.dp))
            Button(
                onClick = onOpenAuth,
                shape = CircleShape,
                colors = ButtonDefaults.buttonColors(
                    containerColor = if (vibrant) Color.White else colors.primary,
                    contentColor = if (vibrant) Color(0xFF0F172A) else colors.onPrimary,
                ),
            ) {
                Text("Sign in", fontWeight = FontWeight.Bold)
            }
        }
    }
}

@Composable
private fun MemberShortcuts(open: (String) -> Unit) {
    val colors = MaterialTheme.colorScheme
    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
        listOf(
            Triple("Learn", "Subjects, practice and revision", Icons.Filled.School) to "/subjects",
            Triple("My Notes", "Keep a personal study notebook", Icons.Filled.NoteAlt) to "/my-notes",
            Triple("Community", "Ask questions, add friends and chat", Icons.Filled.Groups) to "/ai/community",
            Triple("Profile", "Your profile, progress and saved work", Icons.Filled.Person) to "/profile",
            Triple("Help & Support", "Find answers and track tickets", Icons.Filled.Help) to "/help",
        ).forEach { (entry, path) ->
            val (title, subtitle, icon) = entry
            Row(
                Modifier.fillMaxWidth().clip(RoundedCornerShape(18.dp)).background(colors.surface)
                    .border(1.dp, colors.outlineVariant, RoundedCornerShape(18.dp))
                    .clickable { open(path) }.padding(16.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(14.dp),
            ) {
                Icon(icon, null, Modifier.background(colors.primaryContainer, CircleShape).padding(12.dp), tint = colors.onPrimaryContainer)
                Column(Modifier.weight(1f)) {
                    Text(title, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                    Text(subtitle, style = MaterialTheme.typography.bodySmall, color = colors.onSurfaceVariant)
                }
                Text("›", style = MaterialTheme.typography.headlineSmall, color = colors.primary)
            }
        }
    }
}

@Composable
private fun MemberSimpleWelcomeCard(
    displayName: String?,
    onGoCommunity: () -> Unit,
) {
    val palette = LocalRnPalette.current
    val colors = MaterialTheme.colorScheme
    val vibrant = palette.isHeroVibrant
    val shape = RoundedCornerShape(24.dp)
    val fg = if (vibrant) Color.White else colors.onSurface
    val mutedFg = if (vibrant) Color.White.copy(alpha = 0.86f) else colors.onSurfaceVariant
    val border = if (vibrant) Color.White.copy(alpha = 0.28f) else palette.cardBorder
    val greeting = displayName?.trim()?.takeIf { it.isNotEmpty() }?.let { "Welcome, $it" } ?: "Welcome"

    Box(
        modifier = Modifier
            .fillMaxWidth()
            .clip(shape)
            .background(
                if (vibrant || !palette.themesEnabled) Brush.linearGradient(palette.highlightGradient)
                else Brush.linearGradient(listOf(palette.cardFill, palette.cardFill)),
            )
            .border(1.dp, border, shape)
            .padding(22.dp),
    ) {
        Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
            Text(
                text = greeting,
                style = MaterialTheme.typography.headlineSmall,
                fontWeight = FontWeight.ExtraBold,
                color = fg,
            )
            Text(
                text = "Bring a question to the community or challenge a friend to explain today’s lesson.",
                style = MaterialTheme.typography.bodyLarge,
                color = mutedFg,
            )
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                Text(
                    text = "Community",
                    style = MaterialTheme.typography.bodyMedium,
                    color = mutedFg,
                )
                Button(
                    onClick = onGoCommunity,
                    shape = CircleShape,
                    colors = ButtonDefaults.buttonColors(
                        containerColor = if (vibrant) Color.White else colors.primary,
                        contentColor = if (vibrant) Color(0xFF0F172A) else colors.onPrimary,
                    ),
                ) {
                    Text("Join in", fontWeight = FontWeight.Bold)
                }
            }
        }
    }
}

// ── 0. Guest Header ─────────────────────────────────────────────────────────

/**
 * Header for guest users with title on left, search in middle, icons on right.
 * Increased height for better visibility.
 */
@Composable
private fun GuestHeader(
    onOpenSearch: () -> Unit,
    onOpenAuth: () -> Unit,
) {
    val palette = LocalRnPalette.current
    val colors = MaterialTheme.colorScheme
    val vibrant = palette.isHeroVibrant
    val shape = RoundedCornerShape(26.dp)
    val fg = if (vibrant) Color.White else colors.onSurface
    val mutedFg = if (vibrant) Color.White.copy(alpha = 0.84f) else colors.onSurfaceVariant
    val pillFill = if (vibrant) Color.White.copy(alpha = 0.18f) else colors.surfaceVariant.copy(alpha = 0.65f)
    val pillBorder = if (vibrant) Color.White.copy(alpha = 0.30f) else if (!palette.themesEnabled) colors.primary.copy(alpha = 0.20f) else palette.cardBorder

    Box(
        modifier = Modifier
            .fillMaxWidth()
            .clip(shape)
            .background(
                if (vibrant || !palette.themesEnabled) Brush.linearGradient(palette.highlightGradient)
                else Brush.linearGradient(listOf(palette.cardFill, palette.cardFill)),
            )
            .border(1.dp, pillBorder, shape),
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(18.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Box(
                        modifier = Modifier
                            .size(42.dp)
                            .clip(RnShapes.lg)
                            .background(
                                if (vibrant) Brush.linearGradient(listOf(Color.White.copy(alpha = 0.24f), Color.White.copy(alpha = 0.14f)))
                                else Brush.linearGradient(palette.pillGradient),
                            )
                            .border(1.dp, pillBorder, RnShapes.lg),
                        contentAlignment = Alignment.Center,
                    ) {
                        Text(
                            text = "V",
                            style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.ExtraBold),
                            color = Color.White,
                        )
                    }
                    Column {
                        Text(
                            text = "Verner",
                            style = MaterialTheme.typography.titleLarge.copy(
                                fontWeight = FontWeight.ExtraBold,
                                letterSpacing = 0.4.sp,
                            ),
                            color = fg,
                        )
                        Text(
                            text = "NEB notes, past papers & Veer AI",
                            style = MaterialTheme.typography.labelSmall,
                            color = mutedFg,
                        )
                    }
                }

                IconButton(
                    onClick = onOpenAuth,
                    modifier = Modifier
                        .size(44.dp)
                        .clip(CircleShape)
                        .background(if (vibrant) Color.White.copy(alpha = 0.20f) else colors.primaryContainer)
                        .border(1.dp, pillBorder, CircleShape),
                ) {
                    Icon(
                        imageVector = Icons.Filled.Person,
                        contentDescription = "Sign in",
                        tint = if (vibrant) Color.White else colors.onPrimaryContainer,
                        modifier = Modifier.size(22.dp),
                    )
                }
            }

            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(50.dp)
                    .clip(RoundedCornerShape(25.dp))
                    .background(pillFill)
                    .border(1.dp, pillBorder, RoundedCornerShape(25.dp))
                    .clickable { onOpenSearch() }
                    .padding(horizontal = 18.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                Icon(
                    imageVector = Icons.Filled.Search,
                    contentDescription = null,
                    tint = fg,
                    modifier = Modifier.size(20.dp),
                )
                Text(
                    text = "Search notes, topics, PYQs...",
                    style = MaterialTheme.typography.bodyMedium,
                    color = mutedFg,
                )
            }
        }
    }
}

// ── 1. Coverage bar ─────────────────────────────────────────────────────────

@Composable
private fun SyllabusCoverageBar(summary: ProgressSummaryLite, onOpenProgress: () -> Unit) {
    val palette = LocalRnPalette.current
    val colors = MaterialTheme.colorScheme
    androidx.compose.material3.Surface(
        shape = RoundedCornerShape(16.dp),
        color = palette.cardFill,
        shadowElevation = 1.5.dp,
        border = androidx.compose.foundation.BorderStroke(1.dp, palette.cardBorder),
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onOpenProgress),
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(10.dp),
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 14.dp, vertical = 12.dp),
        ) {
            Text(
                text = "Syllabus",
                style = MaterialTheme.typography.bodySmall.copy(fontWeight = FontWeight.Bold),
                color = colors.onSurface,
                maxLines = 1,
                softWrap = false,
            )
            Box(
                modifier = Modifier
                    .weight(1f)
                    .height(7.dp)
                    .clip(CircleShape)
                    .background(colors.surfaceVariant),
            ) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth((summary.percent.coerceIn(0, 100) / 100f).coerceAtLeast(0.02f))
                        .height(7.dp)
                        .clip(CircleShape)
                        .background(colors.primary),
                )
            }
            Text(
                text = "${summary.percent}%",
                style = MaterialTheme.typography.bodySmall.copy(fontWeight = FontWeight.ExtraBold).tabular(),
                color = colors.primary,
                maxLines = 1,
                softWrap = false,
            )
            Text(
                text = "Progress →",
                style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold, letterSpacing = 0.sp),
                color = colors.primary,
                maxLines = 1,
                softWrap = false,
            )
        }
    }
}

// ── 2. Tier hero ────────────────────────────────────────────────────────────

/** Web `greetingFor`: the desk knows what time of day the student sits down. */
private fun greetingFor(hour: Int): String = when {
    hour < 5 -> "Burning the midnight oil"
    hour < 12 -> "Good morning"
    hour < 17 -> "Good afternoon"
    else -> "Good evening"
}

private fun dateLabel(today: LocalDate): String =
    "${today.dayOfWeek.name.lowercase().replaceFirstChar { it.uppercase() }}, " +
        "${today.month.name.lowercase().replaceFirstChar { it.uppercase() }} ${today.dayOfMonth}"

@Composable
private fun TierHero(state: HomeUiState, onOpenAuth: () -> Unit) {
    val palette = LocalRnPalette.current
    val colors = MaterialTheme.colorScheme
    val vibrant = palette.isHeroVibrant
    val heroFg = if (vibrant) Color.White else colors.onSurface
    val heroMuted = if (vibrant) Color.White.copy(alpha = 0.84f) else colors.onSurfaceVariant
    val heroBadgeBg = if (vibrant) Color.White.copy(alpha = 0.18f) else colors.primaryContainer
    val heroBadgeFg = if (vibrant) Color.White else colors.onPrimaryContainer
    val heroBorder = if (vibrant) Color.White.copy(alpha = 0.28f) else if (!palette.themesEnabled) colors.primary.copy(alpha = 0.20f) else palette.cardBorder
    val name = state.user?.fullName?.takeIf { it.isNotBlank() }
        ?: state.user?.email?.substringBefore('@')
        ?: "there"
    val now = if (state.sessionChecked) LocalTime.now() else null

    Box(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RnShapes.xxl)
            .background(
                if (vibrant || !palette.themesEnabled) Brush.linearGradient(palette.highlightGradient)
                else Brush.linearGradient(listOf(palette.cardFill, palette.cardFill)),
            )
            .border(1.dp, heroBorder, RnShapes.xxl),
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(20.dp),
            horizontalArrangement = Arrangement.spacedBy(16.dp),
        ) {
            Column(Modifier.weight(1f)) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    Box(
                        modifier = Modifier
                            .clip(RnShapes.xl)
                            .background(heroBadgeBg)
                            .border(1.dp, heroBorder, RnShapes.xl)
                            .padding(8.dp),
                    ) {
                        Icon(
                            imageVector = tierIcon(state.access),
                            contentDescription = null,
                            tint = heroBadgeFg,
                            modifier = Modifier.size(20.dp),
                        )
                    }
                    if (state.streak > 0) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(4.dp),
                            modifier = Modifier
                                .clip(CircleShape)
                                .background(heroBadgeBg)
                                .border(1.dp, heroBorder, CircleShape)
                                .padding(horizontal = 10.dp, vertical = 4.dp),
                        ) {
                            Icon(
                                imageVector = Icons.Filled.LocalFireDepartment,
                                contentDescription = null,
                                tint = heroBadgeFg,
                                modifier = Modifier.size(12.dp),
                            )
                            Text(
                                text = "${state.streak}-day streak",
                                style = MaterialTheme.typography.labelSmall,
                                color = heroBadgeFg,
                            )
                        }
                    }
                }
                Spacer(Modifier.height(8.dp))
                Text(
                    text = now?.let { dateLabel(LocalDate.now()) }.orEmpty(),
                    style = MaterialTheme.typography.labelSmall.copy(letterSpacing = 0.6.sp),
                    color = heroMuted,
                )
                Spacer(Modifier.height(4.dp))
                Text(
                    text = if (now != null) {
                        "${greetingFor(now.hour)}, $name."
                    } else {
                        tierHeadline(state.access)
                    },
                    style = MaterialTheme.typography.headlineMedium.copy(fontWeight = FontWeight.ExtraBold),
                    color = heroFg,
                )
                Spacer(Modifier.height(6.dp))
                Text(
                    text = tierHeadline(state.access),
                    style = MaterialTheme.typography.bodySmall.copy(fontWeight = FontWeight.SemiBold),
                    color = heroFg,
                )
                Spacer(Modifier.height(4.dp))
                Text(
                    text = tierBlurb(state.access),
                    style = MaterialTheme.typography.bodySmall,
                    color = heroMuted,
                )
            }

            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                modifier = Modifier
                    .clip(RnShapes.xl)
                    .background(if (vibrant) Color.White.copy(alpha = 0.16f) else colors.surfaceVariant.copy(alpha = 0.55f))
                    .border(1.dp, heroBorder, RnShapes.xl)
                    .padding(horizontal = 16.dp, vertical = 12.dp),
            ) {
                if (state.user == null && state.sessionChecked) {
                    Text(
                        text = "Sign in",
                        style = MaterialTheme.typography.labelSmall,
                        color = heroMuted,
                    )
                    Spacer(Modifier.height(6.dp))
                    Button(
                        onClick = onOpenAuth,
                        colors = ButtonDefaults.buttonColors(
                            containerColor = if (vibrant) Color.White else colors.primary,
                            contentColor = if (vibrant) palette.termHighlightFg else colors.onPrimary,
                        ),
                    ) { Text("Sign in", fontWeight = FontWeight.Bold) }
                } else {
                    Text(
                        text = "Veer sparks".uppercase(),
                        style = MaterialTheme.typography.labelSmall,
                        color = heroMuted,
                    )
                    Spacer(Modifier.height(4.dp))
                    Text(
                        text = tierSparks(state.access),
                        style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.ExtraBold).tabular(),
                        color = heroFg,
                    )
                    Spacer(Modifier.height(2.dp))
                    Text(
                        text = "notes 1 spark · labs included",
                        style = MaterialTheme.typography.labelSmall.copy(letterSpacing = 0.sp),
                        color = heroMuted,
                    )
                }
            }
        }
    }
}

private fun tierIcon(level: StudyAccessLevel): ImageVector = when (level) {
    StudyAccessLevel.GUEST -> Icons.Filled.AutoAwesome
    StudyAccessLevel.MEMBER -> Icons.Filled.School
    StudyAccessLevel.PLUS -> Icons.Filled.AutoAwesome
    StudyAccessLevel.PRO -> Icons.Filled.TrendingUp
    StudyAccessLevel.OWNER -> Icons.Filled.EmojiEvents
}

// ── 3. Desk pulse ───────────────────────────────────────────────────────────

private data class PulseTile(
    val icon: ImageVector,
    val label: String,
    val value: String,
    val hint: String,
    val href: String?,
    val accent: Color,
)

@Composable
private fun DeskPulse(
    state: HomeUiState,
    onContinue: () -> Unit,
    onOpenRoute: (String) -> Unit,
) {
    val summary = state.summary
    val days = state.examDays
    val recent = state.recents.firstOrNull()
    val currentUnit = state.nextUnitId ?: recent?.id
    val track = state.goalClass ?: currentUnit?.substringBefore(':')
    val tiles = listOf(
        PulseTile(
            icon = Icons.Filled.PlayCircle,
            label = if (currentUnit != null) "Continue studying" else "Start learning",
            value = if (state.nextUnitId != null) state.nextTopicTitle ?: "Open your unit"
                else recent?.title ?: "Choose a subject",
            hint = if (currentUnit != null) "Return to your last unit" else "Pick a topic to begin",
            href = null,
            accent = RnAccent.sky,
        ),
        PulseTile(
            icon = Icons.Filled.LocalFireDepartment,
            label = "Study streak",
            value = if (state.streak > 0) "${state.streak} day${if (state.streak == 1) "" else "s"}" else "Start today",
            hint = if (state.streak > 0) "keep it alive" else "one topic starts it",
            href = "/streaks",
            accent = RnAccent.orange,
        ),
        PulseTile(
            icon = Icons.Filled.EmojiEvents,
            label = "Topics done",
            value = summary?.let { "${it.completed} / ${it.total}" } ?: "…",
            hint = summary?.let { "${it.percent}% of the syllabus" } ?: "from your journey",
            href = "/progress",
            accent = RnAccent.emerald,
        ),
        PulseTile(
            icon = Icons.Filled.EventAvailable,
            label = if (days != null && days >= 0) "Exam countdown" else "Study target",
            value = if (days != null && days >= 0) "$days days" else "Set a goal",
            hint = if (days != null && days >= 0) "to your exam date" else "plan your weeks",
            href = "/goals",
            accent = RnAccent.violet,
        ),
    )

    val palette = LocalRnPalette.current
    val colors = MaterialTheme.colorScheme
    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
        tiles.forEach { tile ->
            val isContinue = tile.href == null
            androidx.compose.material3.Surface(
                shape = RoundedCornerShape(16.dp),
                color = if (isContinue) colors.primaryContainer else palette.cardFill,
                shadowElevation = if (isContinue) 2.dp else 1.5.dp,
                border = androidx.compose.foundation.BorderStroke(
                    1.dp,
                    if (isContinue) colors.primary.copy(alpha = 0.22f) else palette.cardBorder,
                ),
                modifier = Modifier
                    .fillMaxWidth()
                    .clickable {
                        if (isContinue) onContinue() else onOpenRoute(tile.href!!)
                    },
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 16.dp, vertical = if (isContinue) 15.dp else 13.dp),
                ) {
                    Box(
                        modifier = Modifier
                            .size(if (isContinue) 42.dp else 38.dp)
                            .clip(if (isContinue) RoundedCornerShape(12.dp) else CircleShape)
                            .background(
                                if (isContinue) colors.primary.copy(alpha = 0.14f)
                                else tile.accent.copy(alpha = 0.12f),
                            ),
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(
                            imageVector = tile.icon,
                            contentDescription = null,
                            tint = if (isContinue) colors.primary else tile.accent,
                            modifier = Modifier.size(if (isContinue) 22.dp else 19.dp),
                        )
                    }

                    Column(
                        modifier = Modifier.weight(1f),
                        verticalArrangement = Arrangement.spacedBy(2.dp),
                    ) {
                        Text(
                            text = tile.label.uppercase(),
                            style = MaterialTheme.typography.labelSmall.copy(
                                fontSize = 10.5.sp,
                                fontWeight = FontWeight.SemiBold,
                                letterSpacing = 0.6.sp,
                            ),
                            color = if (isContinue) colors.onPrimaryContainer.copy(alpha = 0.78f) else colors.onSurfaceVariant,
                            maxLines = 1,
                        )
                        Text(
                            text = tile.value,
                            style = MaterialTheme.typography.titleMedium.copy(
                                fontSize = if (isContinue) 17.sp else 16.sp,
                                lineHeight = 20.sp,
                                fontWeight = FontWeight.ExtraBold,
                            ).tabular(),
                            color = if (isContinue) colors.onPrimaryContainer else colors.onSurface,
                            maxLines = 2,
                            overflow = TextOverflow.Ellipsis,
                        )
                        Text(
                            text = tile.hint,
                            style = MaterialTheme.typography.labelSmall.copy(
                                fontSize = 12.sp,
                                letterSpacing = 0.sp,
                            ),
                            color = if (isContinue) colors.onPrimaryContainer.copy(alpha = 0.78f) else colors.onSurfaceVariant,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                    }

                    Text(
                        text = "›",
                        style = MaterialTheme.typography.headlineSmall,
                        color = if (isContinue) colors.primary else colors.onSurfaceVariant.copy(alpha = 0.7f),
                    )
                }
            }
            if (isContinue) QuickLinksRail(state.access, track, onOpenRoute)
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun QuickLinksRail(access: StudyAccessLevel, track: String?, onOpenRoute: (String) -> Unit) {
    val palette = LocalRnPalette.current
    val colors = MaterialTheme.colorScheme
    FlowRow(
        horizontalArrangement = Arrangement.spacedBy(8.dp),
        verticalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        homeStudyLinks(access, track).forEach { link ->
            androidx.compose.material3.Surface(
                shape = RoundedCornerShape(12.dp),
                color = palette.cardFill,
                border = androidx.compose.foundation.BorderStroke(1.dp, palette.cardBorder),
                shadowElevation = 0.5.dp,
                modifier = Modifier
                    .height(38.dp)
                    .clickable { onOpenRoute(link.href) },
            ) {
                Box(
                    contentAlignment = Alignment.Center,
                    modifier = Modifier.padding(horizontal = 14.dp),
                ) {
                    Text(
                        text = link.label,
                        style = MaterialTheme.typography.labelMedium.copy(
                            fontSize = 12.5.sp,
                            fontWeight = FontWeight.SemiBold,
                        ),
                        color = colors.onSurface,
                        maxLines = 1,
                    )
                }
            }
        }
    }
}

// ── 5. Spotlights ───────────────────────────────────────────────────────────

@Composable
private fun SpotlightRow(spotlights: List<Spotlight>, onOpenRoute: (String) -> Unit) {
    val palette = LocalRnPalette.current
    val colors = MaterialTheme.colorScheme
    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
        spotlights.forEach { spotlight ->
            androidx.compose.material3.Surface(
                shape = RoundedCornerShape(16.dp),
                color = palette.cardFill,
                shadowElevation = 1.5.dp,
                border = androidx.compose.foundation.BorderStroke(1.dp, palette.cardBorder),
                modifier = Modifier
                    .fillMaxWidth()
                    .heightIn(min = 84.dp)
                    .clickable { onOpenRoute(spotlight.href) },
            ) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(12.dp),
                    ) {
                        Box(
                            modifier = Modifier
                                .size(38.dp)
                                .clip(RoundedCornerShape(12.dp))
                                .background(colors.primaryContainer),
                            contentAlignment = Alignment.Center,
                        ) {
                            Icon(
                                imageVector = spotlight.icon,
                                contentDescription = null,
                                tint = colors.onPrimaryContainer,
                                modifier = Modifier.size(19.dp),
                            )
                        }
                        Text(
                            text = spotlight.title,
                            style = MaterialTheme.typography.titleSmall.copy(
                                fontSize = 15.sp,
                                fontWeight = FontWeight.Bold,
                            ),
                            color = colors.onSurface,
                        )
                    }
                    Text(
                        text = spotlight.desc,
                        style = MaterialTheme.typography.bodySmall.copy(
                            fontSize = 13.sp,
                            lineHeight = 18.sp,
                        ),
                        color = colors.onSurfaceVariant,
                        maxLines = 2,
                        overflow = TextOverflow.Ellipsis,
                    )
                    Text(
                        text = "Open →",
                        style = MaterialTheme.typography.labelMedium.copy(
                            letterSpacing = 0.sp,
                            fontWeight = FontWeight.Bold,
                        ),
                        color = colors.primary,
                    )
                }
            }
        }
    }
}

// ── 6. Open for you ─────────────────────────────────────────────────────────

@Composable
private fun OpenSectionsRail(access: StudyAccessLevel, onOpenRoute: (String) -> Unit) {
    val palette = LocalRnPalette.current
    val colors = MaterialTheme.colorScheme
    val open = openSectionsFor(access)
    Column {
        RailHeading(
            title = "Open for you",
            subtitle = "Every section in your plan — ${open.size} open.",
        )
        Spacer(Modifier.height(12.dp))
        LazyRow(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            items(open, key = { it.id }) { section ->
                Column(
                    modifier = Modifier
                        .width(190.dp)
                        .clip(RnShapes.xl)
                        .background(palette.cardFill)
                        .border(1.dp, palette.cardBorder, RnShapes.xl)
                        .clickable { onOpenRoute(section.href) }
                        .padding(14.dp),
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Box(
                            modifier = Modifier
                                .clip(RnShapes.lg)
                                .background(colors.primaryContainer)
                                .padding(6.dp),
                        ) {
                            Icon(
                                imageVector = section.icon,
                                contentDescription = null,
                                tint = colors.onPrimaryContainer,
                                modifier = Modifier.size(14.dp),
                            )
                        }
                        Icon(
                            imageVector = Icons.Filled.Check,
                            contentDescription = null,
                            tint = colors.primary,
                            modifier = Modifier.size(12.dp),
                        )
                    }
                    Spacer(Modifier.height(8.dp))
                    Text(
                        text = section.title,
                        style = MaterialTheme.typography.labelMedium.copy(fontWeight = FontWeight.Bold),
                        color = colors.onSurface,
                        maxLines = 2,
                        overflow = TextOverflow.Ellipsis,
                    )
                    Spacer(Modifier.height(4.dp))
                    Text(
                        text = section.description,
                        style = MaterialTheme.typography.labelSmall.copy(letterSpacing = 0.sp),
                        color = colors.onSurfaceVariant,
                        maxLines = 2,
                        overflow = TextOverflow.Ellipsis,
                    )
                    Spacer(Modifier.height(4.dp))
                    Text(
                        text = "Open →",
                        style = MaterialTheme.typography.labelSmall.copy(letterSpacing = 0.sp, fontWeight = FontWeight.SemiBold),
                        color = colors.primary,
                    )
                }
            }
        }
    }
}

// ── 7. Subject rail (home-sections.tsx card design) ─────────────────────────

@Composable
private fun SubjectsRail(
    classes: List<MobileClassDto>,
    loading: Boolean,
    error: String?,
    fromCache: Boolean,
    onRetry: () -> Unit,
    onOpenLearn: () -> Unit,
    onOpenRoute: (String) -> Unit,
) {
    val colors = MaterialTheme.colorScheme
    Column {
        Row(verticalAlignment = Alignment.Bottom) {
            Column(Modifier.weight(1f)) {
                RailHeading(
                    title = "Study sections",
                    subtitle = "Everything the platform holds, in sections — each opens at its own rung.",
                )
            }
            Text(
                text = "Open syllabus",
                style = MaterialTheme.typography.labelMedium.copy(fontWeight = FontWeight.SemiBold),
                color = colors.primary,
                modifier = Modifier
                    .clip(RnShapes.sm)
                    .clickable(onClick = onOpenLearn)
                    .padding(horizontal = 4.dp, vertical = 4.dp),
            )
        }
        Spacer(Modifier.height(12.dp))

        RnLoadingReveal(
            loading = loading,
            skeleton = { RnSubjectGridSkeleton(cardCount = 4) },
        ) {
            if (error != null && classes.isEmpty()) {
                ErrorCard(message = error, onRetry = onRetry)
            } else {
                Column {
                    if (fromCache) {
                        Spacer(Modifier.height(4.dp))
                        OfflineLine()
                        Spacer(Modifier.height(8.dp))
                    }
                    val rows = classes.flatMap { klass ->
                        klass.subjects.map { subject -> klass to subject }
                    }
                    LazyRow(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        items(rows, key = { (klass, subject) -> "${klass.id}-${subject.id}" }) { (klass, subject) ->
                            SubjectCard(
                                klass = klass,
                                subject = subject,
                                onOpenRoute = onOpenRoute,
                            )
                        }
                        if (rows.isEmpty()) {
                            item {
                                Column {
                                    Text(
                                        text = "No subjects are cached yet — sync the syllabus to fill this rail.",
                                        style = MaterialTheme.typography.bodySmall,
                                        color = colors.onSurfaceVariant,
                                    )
                                    Spacer(Modifier.height(6.dp))
                                Text(
                                    text = "Open Learn →",
                                    style = MaterialTheme.typography.labelMedium.copy(fontWeight = FontWeight.Bold),
                                    color = colors.primary,
                                    modifier = Modifier
                                        .clip(RnShapes.sm)
                                        .clickable(onClick = onOpenLearn)
                                        .padding(horizontal = 4.dp, vertical = 4.dp),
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

@Composable
private fun SubjectCard(
    klass: MobileClassDto,
    subject: MobileSubjectDto,
    onOpenRoute: (String) -> Unit,
) {
    val colors = MaterialTheme.colorScheme
    val visual = subjectVisual(subject.slug)
    val classDir = klass.slug.removeSuffix("-notes")
    val classHref = "/$classDir-notes"
    // Open the DEEPEST native surface the curriculum route map actually knows.
    // A syllabus subject outside that map (the API can carry more than the six
    // CDC tracks) has no native hub, and handing its bare href to the shell drops
    // the reader into the generic web view — so fall back to the class hub, and
    // for an unknown class to the Learn tab.
    val subjectHref = "$classHref/${subject.slug}"
    val href = when {
        CurriculumRouteMap.nativeRouteForPath(subjectHref) != null -> subjectHref
        CurriculumRouteMap.nativeRouteForPath(classHref) != null -> classHref
        else -> "/subjects"
    }

    val palette = LocalRnPalette.current
    Column(
        modifier = Modifier
            .width(210.dp)
            .clip(RnShapes.xl)
            .background(palette.cardFill)
            .border(1.dp, palette.cardBorder, RnShapes.xl)
            .clickable { onOpenRoute(href) }
            .padding(16.dp),
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Box(
                modifier = Modifier
                    .clip(RnShapes.lg)
                    .background(colors.primaryContainer)
                    .padding(8.dp),
            ) {
                Text(text = visual.glyph, style = MaterialTheme.typography.bodyMedium)
            }
            Text(
                text = klass.name,
                style = MaterialTheme.typography.labelSmall.copy(letterSpacing = 0.sp),
                color = colors.onPrimaryContainer,
                modifier = Modifier
                    .clip(CircleShape)
                    .background(colors.primaryContainer)
                    .padding(horizontal = 6.dp, vertical = 2.dp),
            )
        }
        Spacer(Modifier.height(8.dp))
        Text(
            text = subject.name,
            style = MaterialTheme.typography.bodySmall.copy(fontWeight = FontWeight.Bold),
            color = colors.onSurface,
            maxLines = 2,
            overflow = TextOverflow.Ellipsis,
        )
        Spacer(Modifier.height(8.dp))
        Text(
            text = "Open →",
            style = MaterialTheme.typography.labelSmall.copy(letterSpacing = 0.sp),
            color = colors.primary,
        )
    }
}

// ── Shared bits ─────────────────────────────────────────────────────────────

@Composable
private fun RailHeading(title: String, subtitle: String) {
    val colors = MaterialTheme.colorScheme
    Column {
        Text(
            text = title,
            style = MaterialTheme.typography.bodySmall.copy(fontWeight = FontWeight.Bold),
            color = colors.onSurface,
        )
        Spacer(Modifier.height(2.dp))
        Text(
            text = subtitle,
            style = MaterialTheme.typography.labelSmall.copy(letterSpacing = 0.sp),
            color = colors.onSurfaceVariant,
        )
    }
}

@Composable
private fun OfflineLine() {
    Row(verticalAlignment = Alignment.CenterVertically) {
        Icon(
            imageVector = Icons.Filled.CloudOff,
            contentDescription = null,
            tint = MaterialTheme.colorScheme.onSurfaceVariant,
            modifier = Modifier.size(14.dp),
        )
        Spacer(Modifier.width(6.dp))
        Text(
            text = "Offline — showing the saved copy",
            style = MaterialTheme.typography.labelSmall.copy(letterSpacing = 0.sp),
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
    }
}

@Composable
private fun ErrorCard(message: String, onRetry: () -> Unit) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RnShapes.xl)
            .background(MaterialTheme.colorScheme.errorContainer)
            .padding(16.dp),
    ) {
        Text(message, color = MaterialTheme.colorScheme.onErrorContainer)
        Spacer(Modifier.height(8.dp))
        Button(onClick = onRetry) { Text("Retry") }
    }
}


@Composable
private fun StudyTools(access: StudyAccessLevel, open: (String) -> Unit) {
    val palette = LocalRnPalette.current
    val colors = MaterialTheme.colorScheme
    val pro = access.rank >= StudyAccessLevel.PRO.rank
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text(
            text = "Study tools",
            style = MaterialTheme.typography.titleMedium.copy(
                fontSize = 18.sp,
                fontWeight = FontWeight.ExtraBold,
            ),
            color = colors.onSurface,
        )
        // Deep-teal "Start a quiz" banner with balanced icon/text alignment
        androidx.compose.material3.Surface(
            onClick = { open("/quiz") },
            shape = RoundedCornerShape(16.dp),
            color = Color.Transparent,
            shadowElevation = 2.dp,
            modifier = Modifier
                .fillMaxWidth()
                .heightIn(min = 76.dp),
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(
                        Brush.horizontalGradient(
                            colors = listOf(Color(0xFF0F766E), Color(0xFF0D9488)),
                        ),
                    )
                    .padding(horizontal = 16.dp, vertical = 14.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(14.dp),
            ) {
                Box(
                    modifier = Modifier
                        .size(44.dp)
                        .clip(CircleShape)
                        .background(Color.White.copy(alpha = 0.20f)),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        imageVector = Icons.Filled.PlayCircle,
                        contentDescription = null,
                        tint = Color.White,
                        modifier = Modifier.size(26.dp),
                    )
                }
                Column(
                    modifier = Modifier.weight(1f),
                    verticalArrangement = Arrangement.spacedBy(2.dp),
                ) {
                    Text(
                        text = "Start a quiz",
                        style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                        color = Color.White,
                    )
                    Text(
                        text = "Practise by subject and chapter",
                        style = MaterialTheme.typography.bodySmall,
                        color = Color.White.copy(alpha = 0.88f),
                    )
                }
                Text(
                    text = "›",
                    style = MaterialTheme.typography.headlineSmall,
                    color = Color.White,
                )
            }
        }
        val tools = listOf(
            Triple("Review with Veer", Icons.Filled.AutoAwesome, "/chat"),
            Triple("Materials", Icons.Filled.School, "/resources"),
            Triple("Flashcards", Icons.Filled.EventAvailable, "/srs"),
            Triple("My Notes", Icons.Filled.NoteAlt, "/my-notes"),
            Triple("Mistake Bank", Icons.Filled.Help, "/practice/mistakes"),
            Triple(if (pro) "Analytics" else "Analytics · Pro", Icons.Filled.TrendingUp, if (pro) "/analytics" else "/plans"),
        )
        androidx.compose.material3.Surface(
            shape = RoundedCornerShape(16.dp),
            color = palette.cardFill,
            shadowElevation = 1.5.dp,
            border = androidx.compose.foundation.BorderStroke(1.dp, palette.cardBorder),
            modifier = Modifier.fillMaxWidth(),
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 8.dp, vertical = 10.dp),
                verticalArrangement = Arrangement.spacedBy(6.dp),
            ) {
                tools.chunked(3).forEach { row ->
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(4.dp),
                    ) {
                        row.forEach { (title, icon, path) ->
                            Column(
                                modifier = Modifier
                                    .weight(1f)
                                    .clip(RoundedCornerShape(12.dp))
                                    .clickable { open(path) }
                                    .padding(horizontal = 4.dp, vertical = 10.dp),
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.spacedBy(7.dp),
                            ) {
                                Box(
                                    modifier = Modifier
                                        .size(46.dp)
                                        .clip(CircleShape)
                                        .background(colors.primary.copy(alpha = 0.11f)),
                                    contentAlignment = Alignment.Center,
                                ) {
                                    Icon(
                                        imageVector = icon,
                                        contentDescription = null,
                                        tint = colors.primary,
                                        modifier = Modifier.size(22.dp),
                                    )
                                }
                                Text(
                                    text = title,
                                    style = MaterialTheme.typography.labelMedium.copy(
                                        fontSize = 12.sp,
                                        lineHeight = 15.sp,
                                        fontWeight = FontWeight.SemiBold,
                                    ),
                                    textAlign = androidx.compose.ui.text.style.TextAlign.Center,
                                    color = colors.onSurface,
                                    maxLines = 2,
                                    overflow = TextOverflow.Ellipsis,
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}
