package com.ravikisan.platform.compose.ui.screens.ai

import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ChevronRight
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import com.ravikisan.platform.compose.core.contract.UserDto
import com.ravikisan.platform.compose.data.session.SessionStore
import com.ravikisan.platform.compose.ui.screens.mynotes.AccessLevel
import com.ravikisan.platform.compose.ui.screens.mynotes.accessLevelFor
import com.ravikisan.platform.compose.ui.screens.mynotes.hasLevel
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import javax.inject.Inject

/**
 * /ai/workspace — the Veer Workspace command deck. Port of
 * `AiWorkspaceDeck`: "VERNER WORKSPACE" header, Start here chips, the four
 * intent groups (Study / Solve / Create / Review) with their exact copy, and
 * the study-suggestions rail. Owner-only rows (Model Quad) stay out of every
 * other viewer's deck (AiToolGate rule).
 */

data class AiWorkspaceState(val user: UserDto? = null)

@HiltViewModel
class AiWorkspaceViewModel @Inject constructor(
    private val sessionStore: SessionStore,
) : ViewModel() {

    private val _state = MutableStateFlow(AiWorkspaceState(user = sessionStore.getUser()))
    val state: StateFlow<AiWorkspaceState> = _state.asStateFlow()

    fun refresh() {
        _state.value = AiWorkspaceState(user = sessionStore.getUser())
    }
}

/** `VEER_CHAT_SUGGESTIONS` — frontend/features/ai/lib/veer-home.ts, verbatim. */
val AI_WORKSPACE_SUGGESTIONS = listOf(
    "Today's deep plan" to "Build today's deepest study plan from our chat and the NEB Class 11–12 syllabus: subject order, proofs to attempt, misconceptions to kill, and one exam-grade check per focus.",
    "Deep learning map" to "Map my learning history from this chat subject by subject at full depth: what I understand, what is half-formed, and the exact next concept chain to climb.",
    "Mastery check" to "Audit my progress from chat history like a strict professor: strengths, weak mechanisms, missing derivations, and the next three deep moves with why each matters.",
    "Scholar habits" to "Design elite daily scholar habits (reading, writing, derivation practice, revision) as timed tasks grounded in our chat — concrete, hard enough to grow.",
    "Root weaknesses" to "Dig out my weak points from chat history to their syllabus roots. For each: the misconception, the correct mechanism, and one tough practice that proves the fix.",
)

@Composable
fun AiWorkspaceScreen(
    onNavigate: (String) -> Unit,
    viewModel: AiWorkspaceViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsState()
    androidx.compose.runtime.LaunchedEffect(Unit) { viewModel.refresh() }
    val isOwner = hasLevel(accessLevelFor(state.user), AccessLevel.OWNER)

    Column(
        Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        Text(
            "VERNER WORKSPACE",
            style = MaterialTheme.typography.titleSmall,
            fontWeight = FontWeight.ExtraBold,
        )

        Text("Start here", style = MaterialTheme.typography.labelLarge, fontWeight = FontWeight.Bold)
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.horizontalScroll(rememberScrollState())) {
            AI_WORKSPACE_START_HERE.forEach { (label, href) ->
                OutlinedButton(onClick = { AiClusterNav.routeForWebHref(href)?.let(onNavigate) }) { Text(label) }
            }
        }

        AI_WORKSPACE_GROUPS.forEach { group ->
            val tools = AI_WORKSPACE_TOOLS.filter { it.group == group && (!it.ownerOnly || isOwner) }
            if (tools.isEmpty()) return@forEach
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(
                    "$group · ${AI_WORKSPACE_GROUP_COPY[group]}",
                    style = MaterialTheme.typography.labelLarge,
                    fontWeight = FontWeight.Bold,
                )
                // Owner 2026-12-08: complete app interface — each tool is a
                // full-width card with its description, not a naked button.
                tools.forEach { tool ->
                    val route = AiClusterNav.routeForWebHref(tool.href)
                    if (route != null) {
                        androidx.compose.material3.Card(
                            onClick = { onNavigate(route) },
                            modifier = Modifier.fillMaxWidth(),
                        ) {
                            Row(
                                Modifier.padding(horizontal = 14.dp, vertical = 12.dp).fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(10.dp),
                                verticalAlignment = androidx.compose.ui.Alignment.CenterVertically,
                            ) {
                                Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                                    Text(tool.label, style = MaterialTheme.typography.bodySmall, fontWeight = FontWeight.SemiBold)
                                    Text(
                                        tool.blurb,
                                        style = MaterialTheme.typography.labelSmall,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                                    )
                                }
                                androidx.compose.material3.Icon(
                                    Icons.Filled.ChevronRight,
                                    contentDescription = "Open ${tool.label}",
                                    tint = MaterialTheme.colorScheme.onSurfaceVariant,
                                )
                            }
                        }
                    }
                }
            }
        }

        Text("Study suggestions", style = MaterialTheme.typography.labelLarge, fontWeight = FontWeight.Bold)
        AI_WORKSPACE_SUGGESTIONS.forEach { (label, prompt) ->
            OutlinedButton(
                onClick = {
                    AiDraftHandoff.setChatPrompt(prompt)
                    AiClusterNav.routeForWebHref("/chat")?.let(onNavigate)
                },
                modifier = Modifier.fillMaxWidth(),
            ) {
                Column(Modifier.fillMaxWidth()) {
                    Text(label, fontWeight = FontWeight.SemiBold)
                    Text(
                        prompt,
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        maxLines = 2,
                    )
                }
            }
        }
    }
}