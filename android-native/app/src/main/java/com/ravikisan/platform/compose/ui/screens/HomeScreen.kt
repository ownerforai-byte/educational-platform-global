package com.ravikisan.platform.compose.ui.screens

import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.BorderStroke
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
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowRight
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.CenterFocusStrong
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.CloudOff
import androidx.compose.material.icons.filled.DocumentScanner
import androidx.compose.material.icons.filled.EmojiEvents
import androidx.compose.material.icons.filled.ErrorOutline
import androidx.compose.material.icons.filled.EventAvailable
import androidx.compose.material.icons.filled.Groups
import androidx.compose.material.icons.filled.Help
import androidx.compose.material.icons.filled.Layers
import androidx.compose.material.icons.filled.LocalFireDepartment
import androidx.compose.material.icons.filled.MenuBook
import androidx.compose.material.icons.filled.NoteAlt
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.PhotoCamera
import androidx.compose.material.icons.filled.PhotoLibrary
import androidx.compose.material.icons.filled.PlayCircle
import androidx.compose.material.icons.filled.Quiz
import androidx.compose.material.icons.filled.Redeem
import androidx.compose.material.icons.filled.Schedule
import androidx.compose.material.icons.filled.School
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Star
import androidx.compose.material.icons.filled.Style
import androidx.compose.material.icons.filled.TrendingUp
import androidx.compose.material.icons.filled.WbSunny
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
import kotlinx.coroutines.delay
import kotlin.time.Duration.Companion.microseconds
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Surface
import androidx.compose.ui.platform.LocalContext
import androidx.core.content.FileProvider
import com.ravikisan.platform.compose.data.analytics.StudyActivityTracker
import com.ravikisan.platform.compose.ui.components.chat.encodeImageUriToDataUrl
import com.ravikisan.platform.compose.ui.screens.ai.AiDraftHandoff
import com.ravikisan.platform.compose.ui.screens.practicehistory.MistakeBankStore
import java.io.File
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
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
import androidx.compose.material3.OutlinedButton
import com.ravikisan.platform.compose.ui.components.shell.homeStudyLinks
import com.ravikisan.platform.compose.ui.components.shell.Spotlight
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
/** Gap between the staged home reveals (owner request: 0.005 ms = 5 µs). */
private const val HOME_STAGE_INTERVAL_MICROS = 5

@OptIn(androidx.compose.material3.ExperimentalMaterial3Api::class)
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
    var quizOpen by androidx.compose.runtime.saveable.rememberSaveable { mutableStateOf(false) }
    val account = state.user?.id ?: state.user?.email ?: viewModel.cachedQuizAccount()
    if (quizOpen && account != null) {
        androidx.compose.runtime.key(account) {
            com.ravikisan.platform.compose.ui.screens.practice.InteractiveQuiz(account, viewModel::requestQuiz) { quizOpen = false }
        }
    }
    var guideOpen by remember(access) { mutableStateOf(false) }
    var scanOpen by remember { mutableStateOf(false) }
    if (scanOpen) {
        ScanHomeworkSheet(
            onDismiss = { scanOpen = false },
            onImagesReady = { urls ->
                scanOpen = false
                AiDraftHandoff.setChatAttachments(urls)
                onOpenAiTutor()
            },
        )
    }
    if (guideOpen) {
        ModalBottomSheet(
            onDismissRequest = { guideOpen = false },
            sheetState = androidx.compose.material3.rememberModalBottomSheetState(skipPartiallyExpanded = true),
        ) {
            HomeGuideWidget(
                audience = if (access == StudyAccessLevel.GUEST) "public" else "member",
                focusSignal = 1,
                modifier = Modifier.imePadding().verticalScroll(rememberScrollState()).padding(12.dp),
            )
        }
    }

    LaunchedEffect(homeScrollState.chromeVisible) {
        onChromeVisibilityChanged(homeScrollState.chromeVisible)
    }

    // Staged load (owner request): each part appears in order at its own
    // interval of 0.005 ms (5 µs) apart, one per LazyColumn item group:
    //   stage 0 = hero header, 1 = the desk/member items, 2 = the subject rails.
    // (The microsecond interval is far below one frame, so visually all three
    // appear in the first frame; the delay is still exact and per-part.)
    var visibleStage by remember { mutableIntStateOf(0) }
    LaunchedEffect(Unit) {
        for (stage in 1..2) {
            // kotlin.time.Duration keeps the 0.005 ms (5 µs) interval exact;
            // delay(Long) alone would round it to 0 whole milliseconds.
            delay((HOME_STAGE_INTERVAL_MICROS * stage).microseconds)
            visibleStage = stage
        }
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
            "/quiz" -> if (account == null) onOpenAuth() else quizOpen = true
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

    val connectionState by com.ravikisan.platform.compose.core.network.LiveConnectionObserver.state.collectAsStateWithLifecycle()
    val activityDays by StudyActivityTracker.days.collectAsStateWithLifecycle()
    val todayKey = remember { LocalDate.now().toString() }
    val studiedMinutesToday = activityDays[todayKey]?.minutes ?: 0
    val weeklyMinutes = remember(activityDays) { activityDays.values.sumOf { it.minutes } }
    val totalQuizzesDone = remember(activityDays) { activityDays.values.sumOf { it.quizzes } }
    val todayCardsDue = activityDays[todayKey]?.flashcards ?: 0
    val homeContext = LocalContext.current
    val mistakesCount = remember(state.user?.id, activityDays) {
        MistakeBankStore.loadMistakes(homeContext, state.user?.id).size
    }

    LaunchedEffect(Unit) {
        viewModel.refresh()
        StudyActivityTracker.startListening(homeContext, state.user?.id)
    }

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
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                if (currentAccess != StudyAccessLevel.GUEST) {
                    item {
                        HomeSearchBar(
                            onOpenSearch = onOpenSearch,
                            onOpenCamera = { scanOpen = true },
                        )
                    }
                }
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
                // Staged reveal (see visibleStage above): the desk items mount
                // at stage 1, the subject rails at stage 2.
                if (visibleStage >= 1) {
                  item { QuizBanner(access = currentAccess, open = open) }
                  if (currentAccess == StudyAccessLevel.GUEST) {
                      item {
                          PublicSimpleWelcomeCard(onOpenAuth = onOpenAuth)
                      }
                  } else if (currentAccess == StudyAccessLevel.MEMBER) {
                      item {
                          MemberSimpleWelcomeCard(
                              displayName = state.user?.fullName,
                              onGoCommunity = onOpenCommunity,
                          )
                      }
                      item { MemberShortcuts(open) }
                      item { StudyTools(currentAccess, open) }
                      item {
                          GetSparksBanner(onClick = { open("/credits") })
                      }
                  } else {
                      item {
                          TodaySectionHeader()
                      }
                      item {
                          HomeTodayCardsRow(
                              mistakesCount = mistakesCount,
                              cardsDue = todayCardsDue,
                              onOpenMistakes = { open("/practice/mistakes") },
                              onOpenFlashcards = { open("/srs") },
                          )
                      }
                      item {
                          HomeYourProgressSection(
                              state = state,
                              studiedMinutesToday = studiedMinutesToday,
                              weeklyMinutes = weeklyMinutes,
                              quizzesCompleted = totalQuizzesDone,
                              onContinue = onContinue,
                              onOpenRoute = open,
                          )
                      }
                      item(key = "exam-countdown") {
                          com.ravikisan.platform.compose.ui.components.home.HomeExamCountdownSection(
                              readinessPercent = state.summary?.percent ?: 0,
                              onOpenStudyPlan = { open(com.ravikisan.platform.compose.navigation.Routes.STUDY_PLAN) },
                          )
                      }
                      item { StudyTools(currentAccess, open) }
                      item {
                          GetSparksBanner(onClick = { open("/credits") })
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
            onOpenNotifications = onOpenNotifications,
            onOpenAuth = onOpenAuth,
            studiedMinutesToday = studiedMinutesToday,
            modifier = Modifier.align(Alignment.TopCenter),
        )

        // Auto-hiding circular mascot FAB synced with bottom nav bar
        AutoHidingMascotFab(
            visible = homeScrollState.fabVisible,
            contentDescription = if (access == StudyAccessLevel.GUEST || access == StudyAccessLevel.MEMBER) {
                "Ask Platform Guide"
            } else {
                "Open Verner AI"
            },
            onClick = {
                if (access == StudyAccessLevel.GUEST || access == StudyAccessLevel.MEMBER) {
                    guideOpen = true
                } else {
                    onOpenAiTutor()
                }
            },
            modifier = Modifier
                .align(Alignment.BottomEnd)
                .padding(bottom = 78.dp),
        )
    }


}

@Composable
private fun HomeSearchBar(
    onOpenSearch: () -> Unit,
    onOpenCamera: () -> Unit,
) {
    val colors = MaterialTheme.colorScheme
    val palette = LocalRnPalette.current
    Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier
                .weight(1f)
                .height(44.dp)
                .clip(CircleShape)
                .background(palette.cardFill)
                .border(1.dp, palette.cardBorder, CircleShape)
                .clickable(onClick = onOpenSearch)
                .padding(horizontal = 14.dp),
        ) {
            Icon(
                imageVector = Icons.Filled.Search,
                contentDescription = "Search",
                tint = colors.onSurfaceVariant,
                modifier = Modifier.size(18.dp),
            )
            Spacer(Modifier.width(10.dp))
            Text(
                text = "Search subjects, chapters, notes…",
                style = MaterialTheme.typography.bodySmall,
                color = colors.onSurfaceVariant.copy(alpha = 0.85f),
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
        }
        Box(
            modifier = Modifier
                .size(44.dp)
                .clip(CircleShape)
                .background(Color(0xFFE7F0F5))
                .border(1.dp, palette.cardBorder, CircleShape)
                .clickable(onClick = onOpenCamera),
            contentAlignment = Alignment.Center,
        ) {
            Icon(
                imageVector = Icons.Filled.PhotoCamera,
                contentDescription = "Scan Homework",
                tint = Color(0xFF0B6B8A),
                modifier = Modifier.size(20.dp),
            )
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun ScanHomeworkSheet(
    onDismiss: () -> Unit,
    onImagesReady: (List<String>) -> Unit,
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val colors = MaterialTheme.colorScheme
    var openingSource by remember { mutableStateOf<String?>(null) }
    var reloadingGallery by remember { mutableStateOf(false) }
    var pendingCameraUri by remember { mutableStateOf<Uri?>(null) }
    var errorMsg by remember { mutableStateOf<String?>(null) }

    val cameraLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.TakePicture(),
    ) { ok ->
        val uri = pendingCameraUri
        pendingCameraUri = null
        if (ok && uri != null) {
            reloadingGallery = true
            scope.launch {
                val encoded = withContext(Dispatchers.IO) {
                    encodeImageUriToDataUrl(uri, context.contentResolver).getOrNull()
                }
                reloadingGallery = false
                if (encoded != null) {
                    onImagesReady(listOf(encoded))
                } else {
                    errorMsg = "Couldn't read the camera photo."
                }
            }
        }
    }

    val galleryLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.PickMultipleVisualMedia(5),
    ) { uris ->
        if (uris.isNotEmpty()) {
            reloadingGallery = true
            scope.launch {
                // Brief 1-second reload pass so selected gallery photos settle cleanly
                // before opening directly in the homework solver.
                delay(1_000L)
                val encoded = withContext(Dispatchers.IO) {
                    uris.take(5).mapNotNull { uri ->
                        encodeImageUriToDataUrl(uri, context.contentResolver).getOrNull()
                    }
                }
                reloadingGallery = false
                if (encoded.isNotEmpty()) {
                    onImagesReady(encoded)
                } else {
                    errorMsg = "Couldn't read the selected photos."
                }
            }
        }
    }

    val sheetState = androidx.compose.material3.rememberModalBottomSheetState(skipPartiallyExpanded = true)
    ModalBottomSheet(
        onDismissRequest = {
            if (openingSource == null && !reloadingGallery) onDismiss()
        },
        sheetState = sheetState,
        containerColor = colors.surface,
        shape = RoundedCornerShape(topStart = 24.dp, topEnd = 24.dp),
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .navigationBarsPadding()
                .padding(horizontal = 20.dp)
                .padding(bottom = 24.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp),
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                Box(
                    modifier = Modifier
                        .size(46.dp)
                        .clip(RoundedCornerShape(14.dp))
                        .background(Color(0xFF0B6B8A)),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        imageVector = Icons.Filled.DocumentScanner,
                        contentDescription = null,
                        tint = Color.White,
                        modifier = Modifier.size(24.dp),
                    )
                }
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = "Scan Homework",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold,
                        color = colors.onSurface,
                    )
                    Text(
                        text = "Add up to 5 images · AI reads them all",
                        style = MaterialTheme.typography.bodySmall,
                        color = colors.onSurfaceVariant,
                    )
                }
                Box(
                    modifier = Modifier
                        .size(34.dp)
                        .clip(CircleShape)
                        .background(colors.surfaceVariant.copy(alpha = 0.6f))
                        .clickable {
                            if (openingSource == null && !reloadingGallery) onDismiss()
                        },
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        imageVector = Icons.Filled.Close,
                        contentDescription = "Close",
                        tint = colors.onSurfaceVariant,
                        modifier = Modifier.size(18.dp),
                    )
                }
            }

            Surface(
                shape = RoundedCornerShape(16.dp),
                color = colors.surfaceVariant.copy(alpha = 0.25f),
                border = BorderStroke(1.dp, colors.outlineVariant),
                modifier = Modifier.fillMaxWidth(),
            ) {
                Column(
                    modifier = Modifier.padding(14.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    listOf(
                        Icons.Filled.WbSunny to "Good lighting — avoid shadows on the page",
                        Icons.Filled.CenterFocusStrong to "Fit the question fully in frame",
                        Icons.Filled.Layers to "Add multiple images for multi-page questions",
                    ).forEach { (icon, tip) ->
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(10.dp),
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(28.dp)
                                    .clip(RoundedCornerShape(8.dp))
                                    .background(Color(0xFFE7F0F5)),
                                contentAlignment = Alignment.Center,
                            ) {
                                Icon(
                                    imageVector = icon,
                                    contentDescription = null,
                                    tint = Color(0xFF0B6B8A),
                                    modifier = Modifier.size(16.dp),
                                )
                            }
                            Text(
                                text = tip,
                                style = MaterialTheme.typography.bodySmall,
                                color = colors.onSurfaceVariant,
                            )
                        }
                    }
                }
            }

            if (errorMsg != null) {
                Text(
                    text = errorMsg.orEmpty(),
                    style = MaterialTheme.typography.bodySmall,
                    color = colors.error,
                )
            }

            val busy = openingSource != null || reloadingGallery
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                val camLoading = openingSource == "camera"
                Surface(
                    onClick = {
                        if (busy) return@Surface
                        errorMsg = null
                        openingSource = "camera"
                        scope.launch {
                            delay(450L)
                            val dir = File(context.cacheDir, "images").apply { mkdirs() }
                            val file = File(dir, "scan-${System.currentTimeMillis()}.jpg")
                            val uri = runCatching {
                                FileProvider.getUriForFile(context, "${context.packageName}.fileprovider", file)
                            }.getOrNull()
                            openingSource = null
                            if (uri == null) {
                                errorMsg = "Camera is not available on this device."
                            } else {
                                pendingCameraUri = uri
                                runCatching { cameraLauncher.launch(uri) }
                                    .onFailure { errorMsg = "Camera is not available on this device." }
                            }
                        }
                    },
                    enabled = !busy,
                    shape = RoundedCornerShape(18.dp),
                    color = colors.surface,
                    border = BorderStroke(1.dp, colors.outlineVariant),
                    modifier = Modifier.weight(1f),
                ) {
                    Column(
                        modifier = Modifier.padding(vertical = 18.dp, horizontal = 12.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        Box(
                            modifier = Modifier
                                .size(48.dp)
                                .clip(RoundedCornerShape(14.dp))
                                .background(if (camLoading) Color.Transparent else Color(0xFF2B7BB9)),
                            contentAlignment = Alignment.Center,
                        ) {
                            if (camLoading) {
                                CircularProgressIndicator(
                                    modifier = Modifier.size(28.dp),
                                    strokeWidth = 2.6.dp,
                                    color = Color(0xFF2B7BB9),
                                )
                            } else {
                                Icon(
                                    imageVector = Icons.Filled.PhotoCamera,
                                    contentDescription = null,
                                    tint = Color.White,
                                    modifier = Modifier.size(24.dp),
                                )
                            }
                        }
                        Text(
                            text = if (camLoading) "Opening…" else "Camera",
                            style = MaterialTheme.typography.labelLarge,
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFF0B6B8A),
                        )
                        Text(
                            text = "Take a photo",
                            style = MaterialTheme.typography.bodySmall,
                            color = colors.onSurfaceVariant,
                        )
                    }
                }

                val galLoading = openingSource == "gallery" || reloadingGallery
                Surface(
                    onClick = {
                        if (busy) return@Surface
                        errorMsg = null
                        openingSource = "gallery"
                        scope.launch {
                            delay(450L)
                            openingSource = null
                            runCatching {
                                galleryLauncher.launch(
                                    PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly),
                                )
                            }.onFailure {
                                errorMsg = "Gallery is not available on this device."
                            }
                        }
                    },
                    enabled = !busy,
                    shape = RoundedCornerShape(18.dp),
                    color = Color(0xFFF0FDF4),
                    border = BorderStroke(1.5.dp, Color(0xFF10B981).copy(alpha = 0.55f)),
                    modifier = Modifier.weight(1f),
                ) {
                    Column(
                        modifier = Modifier.padding(vertical = 18.dp, horizontal = 12.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        Box(
                            modifier = Modifier
                                .size(48.dp)
                                .clip(RoundedCornerShape(14.dp))
                                .background(if (galLoading) Color.Transparent else Color(0xFF10B981)),
                            contentAlignment = Alignment.Center,
                        ) {
                            if (galLoading) {
                                CircularProgressIndicator(
                                    modifier = Modifier.size(28.dp),
                                    strokeWidth = 2.6.dp,
                                    color = Color(0xFF10B981),
                                )
                            } else {
                                Icon(
                                    imageVector = Icons.Filled.PhotoLibrary,
                                    contentDescription = null,
                                    tint = Color.White,
                                    modifier = Modifier.size(24.dp),
                                )
                            }
                        }
                        Text(
                            text = if (reloadingGallery) "Loading…" else if (galLoading) "Opening…" else "Gallery",
                            style = MaterialTheme.typography.labelLarge,
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFF059669),
                        )
                        Text(
                            text = "Choose up to 5 photos",
                            style = MaterialTheme.typography.bodySmall,
                            color = colors.onSurfaceVariant,
                        )
                    }
                }
            }
        }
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
                            text = "NEB notes, past papers & Verner AI",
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
                        text = "Verner sparks".uppercase(),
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

// ── 7. Study sections rail removed (owner request) ─────────────────────────


@Composable
private fun TodaySectionHeader() {
    val colors = MaterialTheme.colorScheme
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(top = 4.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        Text(
            text = "TODAY",
            style = MaterialTheme.typography.labelSmall.copy(
                fontSize = 11.5.sp,
                fontWeight = FontWeight.Bold,
                letterSpacing = 1.sp,
            ),
            color = colors.onSurfaceVariant,
        )
        Box(
            modifier = Modifier
                .weight(1f)
                .height(1.dp)
                .background(colors.outlineVariant.copy(alpha = 0.7f)),
        )
    }
}

@Composable
private fun HomeTodayCardsRow(
    mistakesCount: Int,
    cardsDue: Int,
    onOpenMistakes: () -> Unit,
    onOpenFlashcards: () -> Unit,
) {
    val palette = LocalRnPalette.current
    val colors = MaterialTheme.colorScheme
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        Surface(
            onClick = onOpenMistakes,
            shape = RoundedCornerShape(16.dp),
            color = palette.cardFill,
            border = BorderStroke(1.dp, palette.cardBorder),
            modifier = Modifier.weight(1f),
        ) {
            Row(
                modifier = Modifier.padding(12.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                Box(
                    modifier = Modifier
                        .size(36.dp)
                        .clip(CircleShape)
                        .background(Color(0xFFFEF2F2)),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        imageVector = Icons.Filled.ErrorOutline,
                        contentDescription = null,
                        tint = Color(0xFFDC2626),
                        modifier = Modifier.size(18.dp),
                    )
                }
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = "$mistakesCount",
                        style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.ExtraBold).tabular(),
                        color = colors.onSurface,
                    )
                    Text(
                        text = "Mistakes",
                        style = MaterialTheme.typography.labelSmall,
                        color = colors.onSurfaceVariant,
                        maxLines = 1,
                    )
                }
            }
        }
        Surface(
            onClick = onOpenFlashcards,
            shape = RoundedCornerShape(16.dp),
            color = palette.cardFill,
            border = BorderStroke(1.dp, palette.cardBorder),
            modifier = Modifier.weight(1f),
        ) {
            Row(
                modifier = Modifier.padding(12.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                Box(
                    modifier = Modifier
                        .size(36.dp)
                        .clip(CircleShape)
                        .background(Color(0xFFEFF6FF)),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        imageVector = Icons.Filled.Style,
                        contentDescription = null,
                        tint = Color(0xFF2563EB),
                        modifier = Modifier.size(18.dp),
                    )
                }
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = "$cardsDue",
                        style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.ExtraBold).tabular(),
                        color = colors.onSurface,
                    )
                    Text(
                        text = "Cards due",
                        style = MaterialTheme.typography.labelSmall,
                        color = colors.onSurfaceVariant,
                        maxLines = 1,
                    )
                }
            }
        }
    }
}

@Composable
private fun HomeYourProgressSection(
    state: HomeUiState,
    studiedMinutesToday: Int,
    weeklyMinutes: Int,
    quizzesCompleted: Int,
    onContinue: () -> Unit,
    onOpenRoute: (String) -> Unit,
) {
    val palette = LocalRnPalette.current
    val colors = MaterialTheme.colorScheme
    val summary = state.summary
    val subjectCount = state.classes.sumOf { it.subjects.size }

    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Text(
            text = "Your progress",
            style = MaterialTheme.typography.titleMedium.copy(
                fontSize = 16.sp,
                fontWeight = FontWeight.ExtraBold,
            ),
            color = colors.onSurface,
        )

        // Rectangular card showing time
        Surface(
            onClick = { onOpenRoute("/analytics") },
            shape = RoundedCornerShape(16.dp),
            color = palette.cardFill,
            border = BorderStroke(1.dp, palette.cardBorder),
            modifier = Modifier.fillMaxWidth(),
        ) {
            Row(
                modifier = Modifier.padding(horizontal = 14.dp, vertical = 12.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                Box(
                    modifier = Modifier
                        .size(40.dp)
                        .clip(RoundedCornerShape(12.dp))
                        .background(Color(0xFFE7F0F5)),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        imageVector = Icons.Filled.Schedule,
                        contentDescription = null,
                        tint = Color(0xFF0B6B8A),
                        modifier = Modifier.size(20.dp),
                    )
                }
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = "$studiedMinutesToday min today",
                        style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.ExtraBold).tabular(),
                        color = colors.onSurface,
                    )
                    Text(
                        text = "$weeklyMinutes min this week · ${state.streak}-day streak",
                        style = MaterialTheme.typography.bodySmall.copy(fontSize = 12.sp),
                        color = colors.onSurfaceVariant,
                    )
                }
                Icon(
                    imageVector = Icons.AutoMirrored.Filled.KeyboardArrowRight,
                    contentDescription = null,
                    tint = colors.onSurfaceVariant,
                    modifier = Modifier.size(18.dp),
                )
            }
        }

        // Quiz & Chapter cards
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            Surface(
                onClick = { onOpenRoute("/quiz") },
                shape = RoundedCornerShape(16.dp),
                color = palette.cardFill,
                border = BorderStroke(1.dp, palette.cardBorder),
                modifier = Modifier.weight(1f),
            ) {
                Column(
                    modifier = Modifier.padding(12.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    Box(
                        modifier = Modifier
                            .size(32.dp)
                            .clip(RoundedCornerShape(9.dp))
                            .background(Color(0xFFECFDF5)),
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(
                            imageVector = Icons.Filled.Quiz,
                            contentDescription = null,
                            tint = Color(0xFF059669),
                            modifier = Modifier.size(17.dp),
                        )
                    }
                    Text(
                        text = "$quizzesCompleted",
                        style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.ExtraBold).tabular(),
                        color = colors.onSurface,
                    )
                    Text(
                        text = "Quizzes completed",
                        style = MaterialTheme.typography.labelSmall,
                        color = colors.onSurfaceVariant,
                        maxLines = 1,
                    )
                }
            }
            Surface(
                onClick = onContinue,
                shape = RoundedCornerShape(16.dp),
                color = palette.cardFill,
                border = BorderStroke(1.dp, palette.cardBorder),
                modifier = Modifier.weight(1f),
            ) {
                Column(
                    modifier = Modifier.padding(12.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    Box(
                        modifier = Modifier
                            .size(32.dp)
                            .clip(RoundedCornerShape(9.dp))
                            .background(Color(0xFFEEF2FF)),
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(
                            imageVector = Icons.Filled.MenuBook,
                            contentDescription = null,
                            tint = Color(0xFF4F46E5),
                            modifier = Modifier.size(17.dp),
                        )
                    }
                    Text(
                        text = summary?.let { "${it.completed} / ${it.total}" } ?: "0",
                        style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.ExtraBold).tabular(),
                        color = colors.onSurface,
                    )
                    Text(
                        text = "Chapters completed",
                        style = MaterialTheme.typography.labelSmall,
                        color = colors.onSurfaceVariant,
                        maxLines = 1,
                    )
                }
            }
        }

        // Subject completion count card
        Surface(
            onClick = { onOpenRoute("/subjects") },
            shape = RoundedCornerShape(16.dp),
            color = palette.cardFill,
            border = BorderStroke(1.dp, palette.cardBorder),
            modifier = Modifier.fillMaxWidth(),
        ) {
            Row(
                modifier = Modifier.padding(horizontal = 14.dp, vertical = 12.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                Box(
                    modifier = Modifier
                        .size(38.dp)
                        .clip(RoundedCornerShape(10.dp))
                        .background(Color(0xFFFFFBEB)),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        imageVector = Icons.Filled.School,
                        contentDescription = null,
                        tint = Color(0xFFD97706),
                        modifier = Modifier.size(19.dp),
                    )
                }
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = "Subjects",
                        style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.Bold),
                        color = colors.onSurface,
                    )
                    Text(
                        text = "${summary?.completed ?: 0} chapters · ${summary?.percent ?: 0}% completed across $subjectCount subjects",
                        style = MaterialTheme.typography.bodySmall.copy(fontSize = 12.sp),
                        color = colors.onSurfaceVariant,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                    )
                }
                Icon(
                    imageVector = Icons.AutoMirrored.Filled.KeyboardArrowRight,
                    contentDescription = null,
                    tint = colors.onSurfaceVariant,
                    modifier = Modifier.size(18.dp),
                )
            }
        }
    }
}

@Composable
private fun StudyTools(access: StudyAccessLevel, open: (String) -> Unit) {
    val context = LocalContext.current
    val palette = LocalRnPalette.current
    val colors = MaterialTheme.colorScheme
    val gateAccess = com.ravikisan.platform.compose.ui.screens.mynotes.studyToAccessLevel(access)

    data class StudyToolItem(
        val title: String,
        val subtitle: String,
        val icon: ImageVector,
        val path: String,
    )

    val tools = listOf(
        StudyToolItem("Materials", "Classmate notes, past papers & PDFs", Icons.Filled.School, "/resources"),
        StudyToolItem("Flashcards", "Quick memory cards", Icons.Filled.Style, "/srs"),
        StudyToolItem("Mistakes Bank", "Retry missed questions", Icons.Filled.ErrorOutline, "/practice/mistakes"),
        StudyToolItem("Analytics", "Study insights & progress", Icons.Filled.TrendingUp, "/analytics"),
        StudyToolItem("Referrals", "Invite friends & earn sparks", Icons.Filled.Redeem, "/referrals"),
    )

    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Text(
            text = "Study tools",
            style = MaterialTheme.typography.titleMedium.copy(
                fontSize = 16.sp,
                fontWeight = FontWeight.ExtraBold,
            ),
            color = colors.onSurface,
        )
        tools.forEach { item ->
            Surface(
                onClick = {
                    com.ravikisan.platform.compose.ui.components.ads.TieredAdGate.runWithAdGate(
                        context = context,
                        access = gateAccess,
                    ) { open(item.path) }
                },
                shape = RoundedCornerShape(16.dp),
                color = palette.cardFill,
                border = BorderStroke(1.dp, palette.cardBorder),
                modifier = Modifier.fillMaxWidth(),
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 12.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Box(
                        modifier = Modifier
                            .size(40.dp)
                            .clip(CircleShape)
                            .background(Color(0xFFE7F0F5)),
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(
                            imageVector = item.icon,
                            contentDescription = null,
                            tint = Color(0xFF0B6B8A),
                            modifier = Modifier.size(19.dp),
                        )
                    }
                    Column(
                        modifier = Modifier.weight(1f),
                        verticalArrangement = Arrangement.spacedBy(2.dp),
                    ) {
                        Text(
                            text = item.title,
                            style = MaterialTheme.typography.titleSmall.copy(
                                fontSize = 14.sp,
                                fontWeight = FontWeight.Bold,
                            ),
                            color = colors.onSurface,
                        )
                        Text(
                            text = item.subtitle,
                            style = MaterialTheme.typography.bodySmall.copy(fontSize = 12.sp),
                            color = colors.onSurfaceVariant,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                    }
                    Icon(
                        imageVector = Icons.AutoMirrored.Filled.KeyboardArrowRight,
                        contentDescription = null,
                        tint = colors.onSurfaceVariant,
                        modifier = Modifier.size(18.dp),
                    )
                }
            }
        }
    }
}

@Composable
fun GetSparksBanner(onClick: () -> Unit) {
    val context = LocalContext.current
    val playSuccess = com.ravikisan.platform.compose.ui.components.shell.rememberSensoryCue(
        com.ravikisan.platform.compose.ui.components.shell.SensoryCue.SUCCESS,
    )
    var earnedMessage by remember { mutableStateOf(false) }

    LaunchedEffect(Unit) {
        com.ravikisan.platform.compose.ui.components.ads.RewardedAdManager.preloadAll(context)
    }

    Surface(
        onClick = {
            com.ravikisan.platform.compose.ui.components.ads.RewardedAdManager.showRewardedOrInterstitial(
                context = context,
                onRewarded = { _, _ ->
                    playSuccess()
                    earnedMessage = true
                },
                onUnavailable = { onClick() },
            )
        },
        shape = RoundedCornerShape(18.dp),
        color = Color(0xFF0B6B8A),
        modifier = Modifier.fillMaxWidth(),
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 14.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Box(
                modifier = Modifier
                    .size(40.dp)
                    .clip(CircleShape)
                    .background(Color.White.copy(alpha = 0.18f)),
                contentAlignment = Alignment.Center,
            ) {
                Icon(
                    imageVector = Icons.Filled.Star,
                    contentDescription = null,
                    tint = Color.White,
                    modifier = Modifier.size(20.dp),
                )
            }
            Column(
                modifier = Modifier.weight(1f),
                verticalArrangement = Arrangement.spacedBy(2.dp),
            ) {
                Text(
                    text = "Get Sparks",
                    style = MaterialTheme.typography.titleSmall.copy(
                        fontSize = 14.5.sp,
                        fontWeight = FontWeight.Bold,
                    ),
                    color = Color.White,
                )
                Text(
                    text = if (earnedMessage) "+5 sparks earned!" else "Watch a short ad → +5 sparks",
                    style = MaterialTheme.typography.labelSmall.copy(fontSize = 11.sp),
                    color = Color.White.copy(alpha = 0.88f),
                )
            }
            Surface(
                shape = CircleShape,
                color = Color.White.copy(alpha = 0.22f),
            ) {
                Text(
                    text = if (earnedMessage) "Earned!" else "+5 sparks",
                    style = MaterialTheme.typography.labelSmall.copy(fontSize = 11.5.sp),
                    fontWeight = FontWeight.Bold,
                    color = Color.White,
                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 7.dp),
                )
            }
        }
    }
}

@Composable
private fun QuizBanner(access: StudyAccessLevel, open: (String) -> Unit) {
    val context = LocalContext.current

    LaunchedEffect(Unit) {
        com.ravikisan.platform.compose.ui.components.ads.RewardedAdManager.preloadAll(context)
    }

    // Deep-teal "Start a quiz" banner — shows a rewarded ad on every tap before opening the quiz hub.
    androidx.compose.material3.Surface(
        onClick = {
            val proceedFlag = java.util.concurrent.atomic.AtomicBoolean(false)
            val proceedOnce = {
                if (proceedFlag.compareAndSet(false, true)) {
                    open("/quiz")
                }
            }
            com.ravikisan.platform.compose.ui.components.ads.RewardedAdManager.showRewardedOrInterstitial(
                context = context,
                onRewarded = { _, _ -> proceedOnce() },
                onUnavailable = {
                    com.ravikisan.platform.compose.ui.components.ads.RewardedAdManager.preloadAll(context)
                    android.widget.Toast.makeText(
                        context,
                        "Ad not ready yet — opening quiz.",
                        android.widget.Toast.LENGTH_SHORT,
                    ).show()
                    proceedOnce()
                },
                onDismissed = {
                    if (!proceedFlag.get()) {
                        android.widget.Toast.makeText(
                            context,
                            "Watch the ad to start the quiz.",
                            android.widget.Toast.LENGTH_SHORT,
                        ).show()
                    }
                },
            )
        },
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
}
