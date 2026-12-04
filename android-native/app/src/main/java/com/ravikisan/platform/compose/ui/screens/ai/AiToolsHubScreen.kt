package com.ravikisan.platform.compose.ui.screens.ai

import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.GridItemSpan
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalLifecycleOwner
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.ViewModel
import com.ravikisan.platform.compose.core.contract.UserDto
import com.ravikisan.platform.compose.core.safeCoroutineExceptionHandler
import com.ravikisan.platform.compose.data.repository.AiChatRepository
import com.ravikisan.platform.compose.data.session.SessionStore
import com.ravikisan.platform.compose.ui.screens.mynotes.accessLevelFor
import com.ravikisan.platform.compose.ui.screens.mynotes.hasLevel
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

data class AiToolsHubState(
    val user: UserDto? = null,
    val spark: SparkStripState = SparkStripState(),
)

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

    fun refresh() {
        val user = sessionStore.getUser()
        _state.value = _state.value.copy(user = user)
        scope.launch {
            _state.value = _state.value.copy(spark = loadSparkStrip(repository, user))
        }
    }
}

@Composable
fun AiToolsHubScreen(
    onNavigate: (String) -> Unit,
    viewModel: AiToolsHubViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsState()
    var active by rememberSaveable { mutableStateOf("All") }
    val level = accessLevelFor(state.user)

    LaunchedEffect(Unit) { viewModel.refresh() }
    val lifecycleOwner = LocalLifecycleOwner.current
    DisposableEffect(lifecycleOwner) {
        val observer = LifecycleEventObserver { _, event ->
            if (event == Lifecycle.Event.ON_RESUME) viewModel.refresh()
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        onDispose { lifecycleOwner.lifecycle.removeObserver(observer) }
    }

    val classroomTools = AI_SUBJECT_CLASSROOMS.map { classroom ->
        val isLang = classroom.slug == "nepali" || classroom.slug == "english"
        AiDirectoryTool(
            href = "/ai/subjects/${classroom.slug}",
            title = classroom.title,
            category = if (isLang) "Language" else "Math & Science",
            description = classroom.tagline,
            minLevel = com.ravikisan.platform.compose.ui.screens.mynotes.AccessLevel.PLUS,
        )
    }
    val all = AI_DIRECTORY_TOOLS + classroomTools
    val visible = if (active == "All") all else all.filter { it.category == active }

    LazyVerticalGrid(
        columns = GridCells.Fixed(2),
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 12.dp, bottom = 24.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item(span = { GridItemSpan(maxLineSpan) }) {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text(
                    "VEER AI STUDIO",
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.primary,
                )
                Text("AI Tools", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Black)
                Text(
                    "Choose an assistant or classroom for the way you want to study.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
                Row(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    modifier = Modifier.horizontalScroll(rememberScrollState()),
                ) {
                    Button(onClick = { AiClusterNav.routeForWebHref("/ai/workspace")?.let(onNavigate) }) {
                        Text("Open workspace")
                    }
                    OutlinedButton(onClick = { AiClusterNav.routeForWebHref("/ai/subjects")?.let(onNavigate) }) {
                        Text("Classrooms")
                    }
                    OutlinedButton(onClick = { AiClusterNav.routeForWebHref("/practice")?.let(onNavigate) }) {
                        Text("Practice")
                    }
                    OutlinedButton(onClick = { AiClusterNav.routeForWebHref("/ai/community")?.let(onNavigate) }) {
                        Text("Community")
                    }
                }
                AiPlanStrip(
                    state = state.spark,
                    onSignIn = { AiClusterNav.routeForWebHref("/login")?.let(onNavigate) },
                    onOpenProfile = { AiClusterNav.routeForWebHref("/profile")?.let(onNavigate) },
                )
                Row(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    modifier = Modifier.horizontalScroll(rememberScrollState()),
                ) {
                    AI_DIRECTORY_TABS.forEach { tab ->
                        FilterChip(selected = active == tab, onClick = { active = tab }, label = { Text(tab) })
                    }
                }
                Text(
                    (if (active == "All") "All Tools" else active) + " (${visible.size})",
                    style = MaterialTheme.typography.titleSmall,
                    fontWeight = FontWeight.ExtraBold,
                )
            }
        }

        items(visible, key = { it.href }) { tool ->
            val available = hasLevel(level, tool.minLevel)
            val route = AiClusterNav.routeForWebHref(tool.href)
                ?: if (tool.href.startsWith("/")) {
                    RoutesRef.webRouteOrNull(tool.href, tool.title)
                } else null
            Card(
                onClick = {
                    if (available && route != null) {
                        onNavigate(route)
                    } else if (!available && state.user == null) {
                        AiClusterNav.routeForWebHref("/login")?.let(onNavigate)
                    }
                },
                enabled = (available && route != null) || state.user == null,
                colors = CardDefaults.cardColors(
                    containerColor = if (available) MaterialTheme.colorScheme.surface
                    else MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.55f),
                ),
            ) {
                Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text(
                            tool.category,
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.primary,
                        )
                        tool.badge?.let {
                            Text(it, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.ExtraBold)
                        }
                    }
                    Text(tool.title, style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.Bold)
                    Text(
                        tool.description,
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        maxLines = 2,
                    )
                    if (!available) {
                        Text(
                            if (state.user == null) "Tap to sign in (${tool.minLevel.label}+)" else "${tool.minLevel.label}+",
                            style = MaterialTheme.typography.labelSmall,
                            color = if (state.user == null) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                }
            }
        }
    }
}

private object RoutesRef {
    fun webRouteOrNull(href: String, title: String): String =
        com.ravikisan.platform.compose.navigation.Routes.webPage(href, title)
}
