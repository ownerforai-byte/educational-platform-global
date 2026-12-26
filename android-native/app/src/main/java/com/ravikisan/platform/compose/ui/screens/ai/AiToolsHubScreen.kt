package com.ravikisan.platform.compose.ui.screens.ai

import androidx.compose.foundation.background
import androidx.compose.foundation.border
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
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.GridItemSpan
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.MenuBook
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Biotech
import androidx.compose.material.icons.filled.Bookmark
import androidx.compose.material.icons.filled.Calculate
import androidx.compose.material.icons.filled.Category
import androidx.compose.material.icons.filled.ChevronRight
import androidx.compose.material.icons.filled.GridView
import androidx.compose.material.icons.filled.Groups
import androidx.compose.material.icons.filled.History
import androidx.compose.material.icons.filled.Lightbulb
import androidx.compose.material.icons.filled.Psychology
import androidx.compose.material.icons.filled.QuestionAnswer
import androidx.compose.material.icons.filled.Science
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.TrackChanges
import androidx.compose.material.icons.filled.Translate
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalLifecycleOwner
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.ViewModel
import com.ravikisan.platform.compose.core.contract.UserDto
import com.ravikisan.platform.compose.core.safeCoroutineExceptionHandler
import com.ravikisan.platform.compose.data.repository.AiChatRepository
import com.ravikisan.platform.compose.data.session.SessionStore
import com.ravikisan.platform.compose.navigation.Routes
import com.ravikisan.platform.compose.ui.screens.mynotes.AccessLevel
import com.ravikisan.platform.compose.ui.screens.mynotes.accessLevelFor
import com.ravikisan.platform.compose.ui.screens.mynotes.hasLevel
import com.ravikisan.platform.compose.ui.theme.RnAccent
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.async
import kotlinx.coroutines.Job
import com.ravikisan.platform.compose.ui.components.chat.ChatStudyWidgetStore
import androidx.compose.foundation.layout.heightIn
import javax.inject.Inject

data class AiToolsHubState(
    val user: UserDto? = null,
    val spark: SparkStripState = SparkStripState(),
    val online: Boolean? = null,
)

/** Device-local "Recently used" list for the AI Tools hub (max 2 tools). */
internal object AiToolsRecentStore {
    private const val PREFS = "ai_tools_recent"
    private const val KEY = "hrefs"
    private val defaults = listOf("/ai/math", "/ai/paraphraser")

    fun recent(context: android.content.Context): List<String> {
        val saved = context.getSharedPreferences(PREFS, android.content.Context.MODE_PRIVATE)
            .getString(KEY, null)
            ?.split(",")?.filter { it.isNotBlank() }.orEmpty()
        return (saved + defaults).distinct().take(2)
    }

    fun record(context: android.content.Context, href: String) {
        val updated = (listOf(href) + recent(context)).distinct().take(2)
        context.getSharedPreferences(PREFS, android.content.Context.MODE_PRIVATE)
            .edit().putString(KEY, updated.joinToString(",")).apply()
    }
}

@HiltViewModel
class AiToolsHubViewModel @Inject constructor(
    private val repository: AiChatRepository,
    private val sessionStore: SessionStore,
) : ViewModel() {

    constructor(repository: AiChatRepository, sessionStore: SessionStore, scope: CoroutineScope) : this(repository, sessionStore) {
        this.scope = scope
    }

    internal var scope: CoroutineScope = CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate + safeCoroutineExceptionHandler)

    private val _state = MutableStateFlow(AiToolsHubState())
    val state: StateFlow<AiToolsHubState> = _state.asStateFlow()

    init {
        refresh()
    }

    private var refreshJob: Job? = null

    fun refresh() {
        refreshJob?.cancel()
        val user = sessionStore.getUser()
        ChatStudyWidgetStore.syncForUser(user)
        if (_state.value.user != user) _state.value = AiToolsHubState(user = user)
        refreshJob = scope.launch {
            val status = async { repository.status().online }
            val quota = async { loadSparkStrip(repository, user) }
            _state.value = _state.value.copy(
                online = status.await(),
                spark = quota.await(),
            )
        }
    }
}

private data class ToolVisual(val icon: ImageVector, val tint: Color)

@Composable
private fun visualForTool(tool: AiDirectoryTool): ToolVisual = when {
    tool.href == "/chat" -> ToolVisual(Icons.Filled.QuestionAnswer, RnAccent.violet)
    tool.href == "/ask" -> ToolVisual(Icons.Filled.AutoAwesome, RnAccent.violet)
    tool.href == "/ai/math" -> ToolVisual(Icons.Filled.Calculate, RnAccent.emerald)
    tool.href == "/ai-quiz" -> ToolVisual(Icons.Filled.Psychology, RnAccent.sky)
    tool.href == "/chat/nepali" -> ToolVisual(Icons.Filled.Translate, RnAccent.amber)
    tool.href == "/chat/grammar" -> ToolVisual(Icons.AutoMirrored.Filled.MenuBook, RnAccent.sky)
    tool.href == "/ai/deep-dive" -> ToolVisual(Icons.Filled.Lightbulb, RnAccent.amber)
    tool.href == "/ai/mindmap-generator" -> ToolVisual(Icons.Filled.Category, RnAccent.sky)
    tool.href == "/ai/paraphraser" -> ToolVisual(Icons.Filled.Translate, RnAccent.indigo)
    tool.href == "/ai/writing-coach" -> ToolVisual(Icons.Filled.AutoAwesome, RnAccent.rose)
    tool.href == "/ai/vocabulary-builder" -> ToolVisual(Icons.AutoMirrored.Filled.MenuBook, RnAccent.emerald)
    tool.href == "/ai/language-translation" -> ToolVisual(Icons.Filled.Translate, RnAccent.amber)
    tool.href == "/ai/question-assistant" -> ToolVisual(Icons.Filled.QuestionAnswer, RnAccent.sky)
    tool.href == "/ai/practical-assistant" -> ToolVisual(Icons.Filled.Science, RnAccent.emerald)
    tool.href == "/ai/tutor" -> ToolVisual(Icons.Filled.AutoAwesome, RnAccent.violet)
    tool.href == "/ai/diagrams" -> ToolVisual(Icons.Filled.Category, RnAccent.rose)
    tool.href == "/ai/subjects" -> ToolVisual(Icons.Filled.Groups, RnAccent.amber)
    tool.href == "/search" -> ToolVisual(Icons.Filled.Search, RnAccent.emerald)
    tool.href == "/ai/workspace" || tool.href == "/practice" -> ToolVisual(Icons.Filled.TrackChanges, RnAccent.sky)
    tool.href == "/ai/community" -> ToolVisual(Icons.Filled.Groups, RnAccent.emerald)
    tool.href == "/ai/history" || tool.href == "/ai-quiz/history" -> ToolVisual(Icons.Filled.History, RnAccent.sky)
    tool.href == "/mind-studio" -> ToolVisual(Icons.Filled.Category, RnAccent.rose)
    tool.href == "/ai/quad" -> ToolVisual(Icons.Filled.GridView, RnAccent.amber)
    tool.href.endsWith("/physics") -> ToolVisual(Icons.Filled.Science, RnAccent.sky)
    tool.href.endsWith("/chemistry") -> ToolVisual(Icons.Filled.Science, RnAccent.emerald)
    tool.href.endsWith("/biology") -> ToolVisual(Icons.Filled.Biotech, RnAccent.emeraldDeep)
    tool.href.endsWith("/nepali") || tool.href.endsWith("/english") -> ToolVisual(Icons.Filled.Translate, RnAccent.amber)
    else -> ToolVisual(Icons.Filled.Calculate, MaterialTheme.colorScheme.primary)
}

@Composable
private fun categoryColors(category: String): Pair<Color, Color> = when (category) {
    "Learning" -> RnAccent.sky.copy(alpha = 0.14f) to RnAccent.sky
    "Language" -> RnAccent.amber.copy(alpha = 0.16f) to RnAccent.amber
    "Math & Science" -> RnAccent.emerald.copy(alpha = 0.15f) to RnAccent.emeraldDeep
    "Visual Learning" -> RnAccent.rose.copy(alpha = 0.15f) to RnAccent.rose
    else -> RnAccent.violet.copy(alpha = 0.15f) to RnAccent.violet
}

@Composable
fun AiToolsHubScreen(
    onNavigate: (String) -> Unit,
    viewModel: AiToolsHubViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsState()
    val context = androidx.compose.ui.platform.LocalContext.current
    var searchQuery by rememberSaveable { mutableStateOf("") }
    var showSaved by rememberSaveable { mutableStateOf(false) }
    var recentVersion by remember { mutableIntStateOf(0) }
    val level = accessLevelFor(state.user)

    LaunchedEffect(Unit) {
        com.ravikisan.platform.compose.ui.components.ads.RewardedAdManager.preloadAll(context)
    }

    if (showSaved) {
        SavedAiResponsesScreen(onBack = { showSaved = false })
        return
    }

    LaunchedEffect(Unit) { viewModel.refresh() }
    val lifecycleOwner = LocalLifecycleOwner.current
    var revealReady by remember { mutableStateOf(false) }
    LaunchedEffect(Unit) {
        kotlinx.coroutines.delay(140L)
        revealReady = true
    }
    DisposableEffect(lifecycleOwner) {
        val observer = LifecycleEventObserver { _, event ->
            if (event == Lifecycle.Event.ON_RESUME) {
                viewModel.refresh()
                recentVersion += 1
            }
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        onDispose { lifecycleOwner.lifecycle.removeObserver(observer) }
    }

    val modes by ChatStudyWidgetStore.allowed.collectAsState()
    // Image Hub is a Pro & Owner tool only: Member and Plus never see the card.
    val all = remember(level) {
        AI_DIRECTORY_TOOLS.filterNot { tool ->
            tool.href == "/chat" || (tool.href == "/mind-studio" && !hasLevel(level, AccessLevel.PRO))
        }
    }
    val visible = remember(searchQuery, all) {
        val q = searchQuery.trim().lowercase()
        all.filter { tool ->
            q.isEmpty() || tool.title.lowercase().contains(q) ||
                tool.description.lowercase().contains(q) || tool.category.lowercase().contains(q)
        }
    }
    val recentTools = remember(recentVersion, all) {
        AiToolsRecentStore.recent(context)
            .mapNotNull { href -> all.firstOrNull { it.href == href } }
            .take(2)
    }

    val gridState = androidx.compose.foundation.lazy.grid.rememberLazyGridState()
    com.ravikisan.platform.compose.ui.components.shell.BottomBarScrollSignal.observe(gridState)

    LazyVerticalGrid(
        state = gridState,
        columns = GridCells.Fixed(2),
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 0.dp, bottom = 24.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item(span = { GridItemSpan(maxLineSpan) }) {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Box(
                    Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(bottomStart = 24.dp, bottomEnd = 24.dp))
                        .background(
                            Brush.linearGradient(
                                listOf(Color(0xFF0F766E), Color(0xFF10B981)),
                            ),
                        )
                        .padding(horizontal = 16.dp, vertical = 16.dp),
                ) {
                    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Row(
                            Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(12.dp),
                        ) {
                            Box(
                                Modifier
                                    .size(44.dp)
                                    .clip(RoundedCornerShape(14.dp))
                                    .background(Color.White.copy(alpha = 0.18f)),
                                contentAlignment = Alignment.Center,
                            ) {
                                Icon(
                                    Icons.Filled.AutoAwesome,
                                    contentDescription = null,
                                    tint = Color.White,
                                    modifier = Modifier.size(22.dp),
                                )
                            }
                            Text(
                                "Solve homework, explain concepts & study faster",
                                color = Color.White.copy(alpha = 0.92f),
                                style = MaterialTheme.typography.bodySmall,
                                fontWeight = FontWeight.Medium,
                                modifier = Modifier.weight(1f),
                            )
                            IconButton(onClick = { showSaved = true }) {
                                Icon(
                                    Icons.Filled.Bookmark,
                                    contentDescription = "Saved AI Responses",
                                    tint = Color.White,
                                )
                            }
                        }
                        Box(
                            Modifier
                                .fillMaxWidth()
                                .height(2.dp)
                                .background(Color.White.copy(alpha = 0.9f)),
                        )
                    }
                }
                Card(
                    onClick = { onNavigate(Routes.AI_TUTOR) },
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.primary),
                    shape = RoundedCornerShape(22.dp),
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Icon(Icons.Filled.AutoAwesome, null)
                            Text("Ask Verner", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold,
                                modifier = Modifier.weight(1f))
                            Icon(Icons.Filled.ChevronRight, null)
                        }
                        Text("Choose how you want to learn", style = MaterialTheme.typography.bodyMedium)
                        Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            modes.forEach { mode ->
                                Card(
                                    onClick = {
                                        ChatStudyWidgetStore.select(mode)
                                        onNavigate(Routes.AI_TUTOR)
                                    },
                                    shape = RoundedCornerShape(24.dp),
                                    colors = CardDefaults.cardColors(
                                        containerColor = MaterialTheme.colorScheme.onPrimary,
                                        contentColor = MaterialTheme.colorScheme.primary,
                                    ),
                                ) {
                                    Box(Modifier.heightIn(min = 48.dp).padding(horizontal = 14.dp), contentAlignment = Alignment.Center) {
                                        Text(mode.label, style = MaterialTheme.typography.labelLarge, fontWeight = FontWeight.Bold)
                                    }
                                }
                            }
                        }
                    }
                }
                AiPlanStrip(
                    state = state.spark,
                    onSignIn = { AiClusterNav.routeForWebHref("/login")?.let(onNavigate) },
                )
                OutlinedTextField(
                    value = searchQuery,
                    onValueChange = { searchQuery = it },
                    placeholder = { Text("Search") },
                    leadingIcon = { Icon(Icons.Filled.Search, contentDescription = null) },
                    singleLine = true,
                    shape = RoundedCornerShape(16.dp),
                    modifier = Modifier.fillMaxWidth(),
                )
                Text(
                    "Recently used",
                    style = MaterialTheme.typography.titleSmall,
                    fontWeight = FontWeight.Bold,
                )
                Row(
                    Modifier.horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    recentTools.forEach { recentTool ->
                        val rVisual = visualForTool(recentTool)
                        val rRoute = AiClusterNav.routeForWebHref(recentTool.href) ?: Routes.AI_TOOLS
                        Card(
                            onClick = {
                                AiToolsRecentStore.record(context, recentTool.href)
                                onNavigate(rRoute)
                            },
                            shape = RoundedCornerShape(14.dp),
                            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                            modifier = Modifier.border(
                                1.dp,
                                MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.7f),
                                RoundedCornerShape(14.dp),
                            ),
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 12.dp, vertical = 10.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(8.dp),
                            ) {
                                Icon(rVisual.icon, contentDescription = null, tint = rVisual.tint, modifier = Modifier.size(18.dp))
                                Text(recentTool.title, style = MaterialTheme.typography.bodySmall, fontWeight = FontWeight.SemiBold)
                            }
                        }
                    }
                }
                com.ravikisan.platform.compose.ui.screens.GetSparksBanner(
                    onClick = { onNavigate(Routes.CREDITS) },
                )
            }
        }

        if (!revealReady || state.online == null) {
            item(span = { GridItemSpan(maxLineSpan) }, key = "ai-tools-skeleton") {
                com.ravikisan.platform.compose.ui.components.common.RnSubjectGridSkeleton(cardCount = 4)
            }
        } else {
        items(visible, key = { it.href }) { tool ->
            val available = hasLevel(level, tool.minLevel)
            val route = AiClusterNav.routeForWebHref(tool.href) ?: Routes.webPage(tool.href, tool.title)
            val visual = visualForTool(tool)
            val (chipBg, chipFg) = categoryColors(tool.category)
            Card(
                onClick = {
                    when {
                        available -> {
                            AiToolsRecentStore.record(context, tool.href)
                            onNavigate(route)
                        }
                        state.user == null -> onNavigate(Routes.AUTH_LOGIN)
                        else -> onNavigate(Routes.PLANS)
                    }
                },
                shape = RoundedCornerShape(20.dp),
                colors = CardDefaults.cardColors(
                    containerColor = if (available) MaterialTheme.colorScheme.surface
                    else MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.45f),
                ),
                modifier = Modifier
                    .fillMaxWidth()
                    .border(
                        1.dp,
                        if (available) MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.7f)
                        else MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.35f),
                        RoundedCornerShape(20.dp),
                    )
                    .alpha(if (available) 1f else 0.7f),
            ) {
                Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Box(
                            Modifier
                                .size(42.dp)
                                .clip(RoundedCornerShape(14.dp))
                                .background(visual.tint.copy(alpha = 0.14f)),
                            contentAlignment = Alignment.Center,
                        ) {
                            Icon(
                                visual.icon,
                                contentDescription = null,
                                modifier = Modifier.size(22.dp),
                                tint = visual.tint,
                            )
                        }
                    }
                    Text(
                        tool.title,
                        style = MaterialTheme.typography.bodyMedium,
                        fontWeight = FontWeight.Bold,
                        maxLines = 2,
                        overflow = TextOverflow.Ellipsis,
                    )
                    Box(
                        Modifier
                            .clip(RoundedCornerShape(999.dp))
                            .background(chipBg)
                            .padding(horizontal = 8.dp, vertical = 2.dp),
                    ) {
                        Text(
                            tool.category,
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.SemiBold,
                            color = chipFg,
                        )
                    }
                    Text(
                        tool.description,
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        maxLines = 2,
                        overflow = TextOverflow.Ellipsis,
                    )
                    Spacer(Modifier.weight(1f, fill = false))
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        if (available) {
                            Icon(
                                Icons.Filled.ChevronRight,
                                contentDescription = null,
                                modifier = Modifier.size(16.dp),
                                tint = MaterialTheme.colorScheme.primary,
                            )
                        } else {
                            Text(
                                if (state.user == null) "Please sign in" else "Requires ${tool.minLevel.name.lowercase().replaceFirstChar { it.uppercase() }}",
                                style = MaterialTheme.typography.labelSmall,
                                color = if (state.user == null) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                        }
                    }
                }
            }
        }
        }
    }
}
