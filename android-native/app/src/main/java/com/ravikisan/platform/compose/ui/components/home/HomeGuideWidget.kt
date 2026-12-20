package com.ravikisan.platform.compose.ui.components.home

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Send
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.History
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.core.contract.AiChatHistoryMessageDto
import com.ravikisan.platform.compose.core.contract.ChatSessionSummaryDto
import com.ravikisan.platform.compose.data.api.HomeGuideRequest
import com.ravikisan.platform.compose.data.api.HomeGuideTurnDto
import com.ravikisan.platform.compose.data.api.RnApi
import com.ravikisan.platform.compose.data.repository.AiChatRepository
import com.ravikisan.platform.compose.data.session.SessionStore
import com.ravikisan.platform.compose.ui.components.common.RnSkeletonBox
import com.ravikisan.platform.compose.ui.components.common.rememberRnShimmerBrush
import com.ravikisan.platform.compose.ui.screens.ai.AiHistorySessions
import com.ravikisan.platform.compose.ui.theme.RnMotion
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

data class HomeGuideMessage(
    val id: Long,
    val isUser: Boolean,
    val text: String,
)

data class HomeGuideUiState(
    val messages: List<HomeGuideMessage> = emptyList(),
    val loading: Boolean = false,
    val error: String? = null,
    val currentSessionId: String? = null,
    val historyOpen: Boolean = false,
    val historyLoading: Boolean = false,
    val historySessions: List<ChatSessionSummaryDto> = emptyList(),
)

@HiltViewModel
class HomeGuideViewModel @Inject constructor(
    private val api: RnApi,
    private val chatRepository: AiChatRepository,
    private val sessionStore: SessionStore,
) : ViewModel() {
    private val _state = MutableStateFlow(HomeGuideUiState())
    val state: StateFlow<HomeGuideUiState> = _state.asStateFlow()

    private var nextId = 1L

    fun ask(rawQuestion: String, audience: String) {
        val question = rawQuestion.trim()
        if (question.isEmpty() || _state.value.loading) return

        val history = _state.value.messages
            .takeLast(6)
            .map { HomeGuideTurnDto(role = if (it.isUser) "user" else "assistant", content = it.text) }

        val userMsg = HomeGuideMessage(id = nextId++, isUser = true, text = question)
        val activeSessionId = _state.value.currentSessionId
            ?: if (sessionStore.isSignedIn) AiHistorySessions.newThread("${AiHistorySessions.AGENT}:guide") else null
        _state.value = _state.value.copy(
            messages = _state.value.messages + userMsg,
            loading = true,
            error = null,
            currentSessionId = activeSessionId,
            historyOpen = false,
        )

        viewModelScope.launch {
            runCatching {
                api.askHomeGuide(
                    HomeGuideRequest(
                        message = question,
                        audience = audience,
                        history = history,
                    ),
                )
            }.onSuccess { response ->
                val body = response.body()
                val reply = body?.reply?.trim()?.takeIf { it.isNotEmpty() }
                if (response.isSuccessful && reply != null) {
                    val botMsg = HomeGuideMessage(id = nextId++, isUser = false, text = reply)
                    _state.value = _state.value.copy(
                        messages = _state.value.messages + botMsg,
                        loading = false,
                        error = null,
                    )
                    if (sessionStore.isSignedIn && activeSessionId != null) {
                        runCatching {
                            chatRepository.saveChatTurns(
                                session = activeSessionId,
                                messages = listOf(
                                    AiChatHistoryMessageDto(role = "user", content = question),
                                    AiChatHistoryMessageDto(role = "assistant", content = reply),
                                ),
                            )
                        }
                    }
                } else {
                    _state.value = _state.value.copy(
                        loading = false,
                        error = body?.message ?: "Guide is briefly unavailable. Please try again.",
                    )
                }
            }.onFailure {
                _state.value = _state.value.copy(
                    loading = false,
                    error = "Couldn't reach the guide right now. Check your connection and try again.",
                )
            }
        }
    }

    fun toggleHistory() {
        val nextOpen = !_state.value.historyOpen
        _state.value = _state.value.copy(historyOpen = nextOpen)
        if (nextOpen && sessionStore.isSignedIn) {
            _state.value = _state.value.copy(historyLoading = true)
            viewModelScope.launch {
                chatRepository.chatSessions(prefix = "${AiHistorySessions.AGENT}:guide").fold(
                    onSuccess = { res ->
                        _state.value = _state.value.copy(
                            historyLoading = false,
                            historySessions = res.sessions,
                        )
                    },
                    onFailure = {
                        _state.value = _state.value.copy(historyLoading = false)
                    },
                )
            }
        }
    }

    fun openHistorySession(session: String) {
        _state.value = _state.value.copy(
            historyOpen = false,
            loading = true,
            currentSessionId = session,
            error = null,
        )
        viewModelScope.launch {
            chatRepository.chatHistory(session = session, limit = 100).fold(
                onSuccess = { res ->
                    val loaded = res.messages.map {
                        HomeGuideMessage(
                            id = nextId++,
                            isUser = it.role == "user",
                            text = it.content,
                        )
                    }
                    _state.value = _state.value.copy(
                        messages = loaded,
                        loading = false,
                    )
                },
                onFailure = {
                    _state.value = _state.value.copy(
                        loading = false,
                        error = "Could not load saved guide session.",
                    )
                },
            )
        }
    }

    fun clear() {
        _state.value = HomeGuideUiState()
    }
}

private val HOME_GUIDE_CHIPS = listOf(
    "Where are Settings & Themes?",
    "How do I use Formula Sheets?",
    "How do Referrals & Sparks work?",
    "What resources & labs are here?",
    "Where are My Notes & Calendar?",
)

/**
 * Platform Guide assistant widget shown ONLY on Home for Public (GUEST) and
 * Member tiers. Powered by NVIDIA NIM via `POST /api/ai/home-guide` without
 * revealing any backend model or tier-gating details.
 */
@Composable
fun HomeGuideWidget(
    audience: String,
    focusSignal: Int = 0,
    modifier: Modifier = Modifier,
    viewModel: HomeGuideViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    var input by rememberSaveable { mutableStateOf("") }
    val focusRequester = remember { FocusRequester() }
    val tealStart = Color(0xFF0D9488)
    val tealEnd = Color(0xFF0F766E)

    LaunchedEffect(focusSignal) {
        if (focusSignal > 0) {
            runCatching { focusRequester.requestFocus() }
        }
    }

    val sendInput: () -> Unit = {
        val text = input.trim()
        if (text.isNotEmpty() && !state.loading) {
            input = ""
            viewModel.ask(text, audience = audience)
        }
    }

    Surface(
        modifier = modifier.fillMaxWidth(),
        shape = RoundedCornerShape(22.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, tealStart.copy(alpha = 0.28f)),
        shadowElevation = 2.dp,
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            // Header
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                Box(
                    modifier = Modifier
                        .size(38.dp)
                        .clip(CircleShape)
                        .background(Brush.linearGradient(listOf(tealStart, tealEnd))),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        imageVector = Icons.Filled.AutoAwesome,
                        contentDescription = null,
                        tint = Color.White,
                        modifier = Modifier.size(19.dp),
                    )
                }
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = "Platform Guide",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.onSurface,
                    )
                    Text(
                        text = "Helper (not official Veer AI) · Ask anything or find settings",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
                if (audience == "member") {
                    TextButton(onClick = viewModel::toggleHistory) {
                        Icon(
                            imageVector = Icons.Filled.History,
                            contentDescription = "Guide History",
                            modifier = Modifier.size(16.dp),
                        )
                        Spacer(Modifier.width(4.dp))
                        Text("History", style = MaterialTheme.typography.labelMedium)
                    }
                }
                if (state.messages.isNotEmpty()) {
                    TextButton(onClick = viewModel::clear) {
                        Icon(
                            imageVector = Icons.Filled.Refresh,
                            contentDescription = "Clear chat",
                            modifier = Modifier.size(16.dp),
                        )
                        Spacer(Modifier.width(4.dp))
                        Text("Clear", style = MaterialTheme.typography.labelMedium)
                    }
                }
            }

            AnimatedVisibility(visible = state.historyOpen) {
                Column(
                    modifier = Modifier.fillMaxWidth(),
                    verticalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    when {
                        state.historyLoading -> Text(
                            "Loading saved Agent History…",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                        state.historySessions.isEmpty() -> Text(
                            "No saved guide sessions yet.",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                        else -> state.historySessions.forEach { session ->
                            Surface(
                                onClick = { viewModel.openHistorySession(session.session) },
                                shape = RoundedCornerShape(12.dp),
                                color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.45f),
                                modifier = Modifier.fillMaxWidth(),
                            ) {
                                Row(
                                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically,
                                ) {
                                    Text(
                                        text = session.preview.ifBlank { session.session },
                                        style = MaterialTheme.typography.labelMedium,
                                        modifier = Modifier.weight(1f),
                                        maxLines = 1,
                                    )
                                    Text(
                                        text = "${session.messages} msg",
                                        style = MaterialTheme.typography.labelSmall,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                                    )
                                }
                            }
                        }
                    }
                }
            }

            // Quick-ask chips
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                HOME_GUIDE_CHIPS.forEach { chip ->
                    Surface(
                        shape = CircleShape,
                        color = tealStart.copy(alpha = 0.08f),
                        border = BorderStroke(1.dp, tealStart.copy(alpha = 0.25f)),
                        modifier = Modifier.clickable(enabled = !state.loading) {
                            viewModel.ask(chip, audience = audience)
                        },
                    ) {
                        Text(
                            text = chip,
                            style = MaterialTheme.typography.labelMedium,
                            color = tealEnd,
                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 7.dp),
                        )
                    }
                }
            }

            // Conversation turns + shimmer reply loader
            AnimatedVisibility(
                visible = state.messages.isNotEmpty() || state.loading || state.error != null,
                enter = fadeIn(animationSpec = androidx.compose.animation.core.tween(240, easing = RnMotion.EnterEasing)) + expandVertically(),
                exit = fadeOut() + shrinkVertically(),
            ) {
                Column(
                    modifier = Modifier.fillMaxWidth(),
                    verticalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    state.messages.forEach { msg ->
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = if (msg.isUser) Arrangement.End else Arrangement.Start,
                        ) {
                            Surface(
                                shape = RoundedCornerShape(
                                    topStart = 16.dp,
                                    topEnd = 16.dp,
                                    bottomStart = if (msg.isUser) 16.dp else 4.dp,
                                    bottomEnd = if (msg.isUser) 4.dp else 16.dp,
                                ),
                                color = if (msg.isUser) tealStart else MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.65f),
                                modifier = Modifier.fillMaxWidth(if (msg.isUser) 0.84f else 0.94f),
                            ) {
                                Text(
                                    text = msg.text,
                                    style = MaterialTheme.typography.bodyMedium,
                                    color = if (msg.isUser) Color.White else MaterialTheme.colorScheme.onSurface,
                                    modifier = Modifier.padding(horizontal = 13.dp, vertical = 9.dp),
                                )
                            }
                        }
                    }

                    if (state.loading) {
                        val brush = rememberRnShimmerBrush(label = "homeGuideThinking")
                        Surface(
                            shape = RoundedCornerShape(16.dp),
                            color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.45f),
                            modifier = Modifier.fillMaxWidth(0.86f),
                        ) {
                            Column(
                                modifier = Modifier.padding(12.dp),
                                verticalArrangement = Arrangement.spacedBy(7.dp),
                            ) {
                                RnSkeletonBox(
                                    modifier = Modifier.fillMaxWidth(0.92f).height(10.dp),
                                    shape = CircleShape,
                                    brush = brush,
                                )
                                RnSkeletonBox(
                                    modifier = Modifier.fillMaxWidth(0.68f).height(10.dp),
                                    shape = CircleShape,
                                    brush = brush,
                                )
                            }
                        }
                    }

                    state.error?.let { err ->
                        Text(
                            text = err,
                            style = MaterialTheme.typography.labelMedium,
                            color = MaterialTheme.colorScheme.error,
                        )
                    }
                }
            }

            // Input bar
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                OutlinedTextField(
                    value = input,
                    onValueChange = { input = it },
                    placeholder = {
                        Text(
                            "Ask anything or where a setting is…",
                            style = MaterialTheme.typography.bodySmall,
                        )
                    },
                    singleLine = true,
                    shape = RoundedCornerShape(16.dp),
                    keyboardOptions = KeyboardOptions(imeAction = ImeAction.Send),
                    keyboardActions = KeyboardActions(onSend = { sendInput() }),
                    modifier = Modifier
                        .weight(1f)
                        .focusRequester(focusRequester),
                )
                Surface(
                    shape = CircleShape,
                    color = if (input.isNotBlank() && !state.loading) tealStart else MaterialTheme.colorScheme.surfaceVariant,
                    modifier = Modifier.size(46.dp),
                ) {
                    IconButton(
                        onClick = sendInput,
                        enabled = input.isNotBlank() && !state.loading,
                    ) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Filled.Send,
                            contentDescription = "Send question",
                            tint = if (input.isNotBlank() && !state.loading) Color.White else MaterialTheme.colorScheme.onSurfaceVariant,
                            modifier = Modifier.size(20.dp),
                        )
                    }
                }
            }
        }
    }
}
