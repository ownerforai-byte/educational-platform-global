package com.ravikisan.platform.compose.ui.screens.ai

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.core.contract.QuadLaneReplyDto
import com.ravikisan.platform.compose.core.contract.QuadMessageDto
import com.ravikisan.platform.compose.core.contract.QuadRequestDto
import com.ravikisan.platform.compose.data.api.AiApi
import com.ravikisan.platform.compose.data.session.SessionStore
import androidx.compose.foundation.background
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.Send
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import dagger.hilt.android.lifecycle.HiltViewModel
import javax.inject.Inject
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

/** The six switchable subjects; each keeps its own private history. */
val QUAD_SUBJECTS = listOf("physics", "chemistry", "biology", "mathematics", "english", "nepali")

data class QuadTurn(val prompt: String, val lanes: List<QuadLaneReplyDto>)

data class QuadState(
    val prompt: String = "",
    val subject: String = "physics",
    val asking: Boolean = false,
    val turns: List<QuadTurn> = emptyList(),
    val error: String? = null,
)

/**
 * Owner's Model Quad: one prompt, four model lanes answering side by side
 * (`POST /api/ai/quad`, owner-gated on the server). History is kept per subject
 * for this screen's lifetime; the lanes stay the same while the subject changes.
 */
@HiltViewModel
class AiQuadViewModel @Inject constructor(
    private val api: AiApi,
    private val sessionStore: SessionStore,
) : ViewModel() {

    private val _state = MutableStateFlow(QuadState())
    val state: StateFlow<QuadState> = _state.asStateFlow()

    /** Per-subject history, so switching the subject switches the conversation. */
    private val historyBySubject = mutableMapOf<String, List<QuadTurn>>()

    fun onPromptChange(value: String) {
        _state.update { it.copy(prompt = value) }
    }

    fun setSubject(subject: String) {
        _state.update { it.copy(subject = subject, turns = historyBySubject[subject].orEmpty(), error = null) }
    }

    fun ask() {
        val current = _state.value
        val prompt = current.prompt.trim()
        if (prompt.isEmpty() || current.asking) return

        val messages = current.turns.flatMap { turn ->
            listOf(QuadMessageDto("user", turn.prompt)) +
                turn.lanes.filter { it.ok && it.answer.isNotBlank() }
                    .map { QuadMessageDto("assistant", it.answer) }
        }
        _state.update { it.copy(asking = true, error = null) }
        viewModelScope.launch {
            val token = sessionStore.getAccessToken()?.takeIf { it.isNotBlank() }?.let { "Bearer $it" }
            val result = runCatching {
                api.quad(
                    QuadRequestDto(prompt = prompt, subject = current.subject, session = "quad-${current.subject}", messages = messages),
                    authorization = token,
                )
            }
            val response = result.getOrNull()
            if (response != null && response.isSuccessful) {
                val lanes = response.body()?.replies.orEmpty()
                _state.update { state ->
                    val turns = (state.turns + QuadTurn(prompt, lanes)).also {
                        historyBySubject[state.subject] = it
                    }
                    state.copy(asking = false, turns = turns, prompt = "")
                }
            } else {
                val message = when {
                    response != null -> "Model Quad answered ${response.code()} (owner access required)."
                    else -> result.exceptionOrNull()?.message ?: "Model Quad failed"
                }
                _state.update { it.copy(asking = false, error = message) }
            }
        }
    }
}

/**
 * Owner's Model Quad screen: subject switcher, prompt bar and, per turn, four
 * square model panels side by side at owner depth.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AiQuadScreen(
    onBack: () -> Unit,
    viewModel: AiQuadViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsStateWithLifecycle()

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("Model Quad") },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back")
                    }
                },
            )
        },
    ) { padding ->
        LazyColumn(
            Modifier
                .fillMaxSize()
                .padding(padding)
                .padding(horizontal = 12.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            item {
                AiToolShellHeader(
                    title = "One prompt, four model panels",
                    description = "Four AI models answer side by side at owner depth, so the right answer is easy to spot. Each subject keeps its own history.",
                )
            }
            item {
                Row(
                    Modifier.horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    QUAD_SUBJECTS.forEach { subject ->
                        FilterChip(
                            selected = state.subject == subject,
                            onClick = { viewModel.setSubject(subject) },
                            label = { Text(subject.replaceFirstChar { it.uppercase() }) },
                        )
                    }
                }
            }
            item {
                Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = state.prompt,
                        onValueChange = viewModel::onPromptChange,
                        modifier = Modifier.weight(1f),
                        placeholder = { Text("Ask once - four models answer") },
                        maxLines = 3,
                        shape = RoundedCornerShape(14.dp),
                    )
                    IconButton(
                        onClick = viewModel::ask,
                        enabled = state.prompt.isNotBlank() && !state.asking,
                        modifier = Modifier
                            .size(48.dp)
                            .clip(RoundedCornerShape(14.dp))
                            .background(MaterialTheme.colorScheme.primary),
                    ) {
                        Icon(Icons.AutoMirrored.Filled.Send, contentDescription = "Ask", tint = MaterialTheme.colorScheme.onPrimary)
                    }
                }
            }
            state.error?.let { item { AiErrorState(it, onRetry = viewModel::ask) } }
            if (state.asking) {
                item {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        CircularProgressIndicator(Modifier.size(18.dp), strokeWidth = 2.dp)
                        Text("Four models are answering…", style = MaterialTheme.typography.bodySmall)
                    }
                }
            }
            if (state.turns.isEmpty() && !state.asking) {
                item {
                    AiEmptyState(
                        title = "No question yet",
                        description = "Type a prompt above; the four lanes answer it together in this subject.",
                    )
                }
            }
            items(state.turns) { turn ->
                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text(turn.prompt, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                    turn.lanes.chunked(2).forEach { pair ->
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            pair.forEach { lane -> QuadLaneCard(lane, Modifier.weight(1f)) }
                            if (pair.size == 1) Box(Modifier.weight(1f)) {}
                        }
                    }
                }
            }
            item { Box(Modifier.height(16.dp)) }
        }
    }
}

/** One square panel: model identity on top, its full answer (or error) below. */
@Composable
private fun QuadLaneCard(lane: QuadLaneReplyDto, modifier: Modifier = Modifier) {
    Column(
        modifier
            .heightIn(min = 160.dp)
            .clip(RoundedCornerShape(14.dp))
            .background(MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.35f))
            .padding(10.dp),
        verticalArrangement = Arrangement.spacedBy(4.dp),
    ) {
        Text(
            lane.label.ifBlank { lane.name.ifBlank { "Model" } },
            style = MaterialTheme.typography.labelLarge,
            fontWeight = FontWeight.Bold,
            color = MaterialTheme.colorScheme.primary,
        )
        Text(
            listOfNotNull(lane.model.ifBlank { null }, "${lane.ms} ms").joinToString(" · "),
            style = MaterialTheme.typography.labelSmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
        Text(
            when {
                !lane.configured -> "Not configured on the server."
                !lane.ok -> lane.error ?: "This lane failed."
                else -> lane.answer
            },
            style = MaterialTheme.typography.bodySmall,
        )
    }
}
