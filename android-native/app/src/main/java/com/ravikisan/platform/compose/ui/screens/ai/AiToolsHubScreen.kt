package com.ravikisan.platform.compose.ui.screens.ai

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import com.ravikisan.platform.compose.core.contract.UserDto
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

/**
 * /ai — the AI Tools hub. Port of `frontend/app/(app)/ai/page.tsx` +
 * `AiToolsDirectory`: the Veer AI Studio header, the four quick actions,
 * the live plan strip, category filter pills and the 2-column tool grid.
 * Unlocked tools navigate; locked tools render greyed with the "{rung}+"
 * label — never a lock icon, never a plans link (website rule).
 */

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

    internal var scope: CoroutineScope = CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate)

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

    // Classroom cards join the directory exactly like buildTools(subjects).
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

    Column(Modifier.fillMaxSize()) {
        Column(
            Modifier
                .fillMaxWidth()
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp),
        ) {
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
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Button(onClick = { AiClusterNav.routeForWebHref("/ai/workspace")?.let(onNavigate) }) {
                    Text("Open the workspace")
                }
                OutlinedButton(onClick = { AiClusterNav.routeForWebHref("/ai/subjects")?.let(onNavigate) }) {
                    Text("Subject classrooms")
                }
            }
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedButton(onClick = { AiClusterNav.routeForWebHref("/practice")?.let(onNavigate) }) { Text("Practice") }
                OutlinedButton(onClick = { AiClusterNav.routeForWebHref("/ai/community")?.let(onNavigate) }) { Text("Community") }
            }
            AiPlanStrip(
                state = state.spark,
                onSignIn = { AiClusterNav.routeForWebHref("/login")?.let(onNavigate) },
                onOpenProfile = { AiClusterNav.routeForWebHref("/profile")?.let(onNavigate) },
            )
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                AI_DIRECTORY_TABS.take(3).forEach { tab ->
                    FilterChip(selected = active == tab, onClick = { active = tab }, label = { Text(tab) })
                }
            }
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                AI_DIRECTORY_TABS.drop(3).forEach { tab ->
                    FilterChip(selected = active == tab, onClick = { active = tab }, label = { Text(tab) })
                }
            }
            Text(
                (if (active == "All") "All Tools" else active) + " (${visible.size})",
                style = MaterialTheme.typography.titleSmall,
                fontWeight = FontWeight.ExtraBold,
            )
        }

        LazyVerticalGrid(
            columns = GridCells.Fixed(2),
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth(),
            contentPadding = androidx.compose.foundation.layout.PaddingValues(horizontal = 16.dp, vertical = 4.dp),
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            items(visible, key = { it.href }) { tool ->
                val available = hasLevel(level, tool.minLevel)
                val route = AiClusterNav.routeForWebHref(tool.href)
                Card(
                    onClick = { if (available && route != null) onNavigate(route) },
                    enabled = available && route != null,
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
                                "${tool.minLevel.label}+",
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                        }
                    }
                }
            }
        }
    }
}