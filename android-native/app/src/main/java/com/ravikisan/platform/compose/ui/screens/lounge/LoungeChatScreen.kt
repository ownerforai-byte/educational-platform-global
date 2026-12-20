package com.ravikisan.platform.compose.ui.screens.lounge

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.core.contract.LoungeMessageDto
import com.ravikisan.platform.compose.core.contract.LoungeSendRequest
import com.ravikisan.platform.compose.core.network.FreshTokenResolver
import com.ravikisan.platform.compose.data.api.RnApi
import com.ravikisan.platform.compose.data.session.SessionStore
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import javax.inject.Inject

/**
 * Lounge chat with other users — the shared `realtime_chats/lobby` room the
 * web Community Chat uses, through the native REST surface
 * (`/api/mobile/lounge/messages`). Polls while the screen's ViewModel lives;
 * pushes/translation come from the deployed Cloud Functions on the same path.
 */
@HiltViewModel
class LoungeChatViewModel @Inject constructor(
    private val api: RnApi,
    private val sessionStore: SessionStore,
) : ViewModel() {
    data class UiState(
        val loading: Boolean = true,
        val messages: List<LoungeMessageDto> = emptyList(),
        val draft: String = "",
        val sending: Boolean = false,
        val error: String? = null,
        val myId: String = "",
        val signedIn: Boolean = false,
    )

    private val _state = MutableStateFlow(UiState())
    val state: StateFlow<UiState> = _state.asStateFlow()

    init {
        _state.value = _state.value.copy(
            signedIn = sessionStore.isSignedIn,
            myId = sessionStore.getUser()?.id.orEmpty(),
        )
        refresh()
        viewModelScope.launch {
            while (isActive) {
                delay(10_000)
                refresh(silent = true)
            }
        }
    }

    private suspend fun authHeader(): String? {
        val token = FreshTokenResolver.resolveAsync(sessionStore) ?: sessionStore.getAccessToken()
        return token?.trim()?.takeIf { it.isNotEmpty() }?.let { "Bearer $it" }
    }

    fun refresh(silent: Boolean = false) {
        viewModelScope.launch {
            if (!silent) _state.value = _state.value.copy(loading = true, error = null)
            val auth = authHeader()
            if (auth == null) {
                _state.value = _state.value.copy(loading = false, error = "Sign in to chat with other users.", signedIn = false)
                return@launch
            }
            val response = runCatching { api.loungeMessages(authorization = auth) }.getOrNull()
            val messages = response?.takeIf { it.isSuccessful }?.body()?.data?.messages
            _state.value = if (messages != null) {
                _state.value.copy(loading = false, messages = messages, error = null, signedIn = true)
            } else {
                _state.value.copy(loading = false, error = if (silent) _state.value.error else "Could not load the chat.")
            }
        }
    }

    fun updateDraft(text: String) {
        if (text.length <= 2000) _state.value = _state.value.copy(draft = text)
    }

    fun send() {
        val text = _state.value.draft.trim()
        if (text.isEmpty() || _state.value.sending) return
        viewModelScope.launch {
            _state.value = _state.value.copy(sending = true, error = null)
            val auth = authHeader()
            if (auth == null) {
                _state.value = _state.value.copy(sending = false, error = "Sign in to chat with other users.")
                return@launch
            }
            val response = runCatching { api.sendLoungeMessage(authorization = auth, body = LoungeSendRequest(text = text)) }.getOrNull()
            val sent = response?.takeIf { it.isSuccessful }?.body()?.data
            if (sent != null) {
                _state.value = _state.value.copy(
                    sending = false,
                    draft = "",
                    messages = (_state.value.messages.filter { it.id != sent.id } + sent),
                )
            } else {
                _state.value = _state.value.copy(sending = false, error = "Message not sent. Retry.")
            }
        }
    }
}

@Composable
fun LoungeChatScreen(viewModel: LoungeChatViewModel = hiltViewModel()) {
    val state by viewModel.state.collectAsState()
    val listState = rememberLazyListState()
    LaunchedEffect(state.messages.size) {
        if (state.messages.isNotEmpty()) listState.animateScrollToItem(state.messages.lastIndex)
    }
    Column(Modifier.fillMaxSize().imePadding()) {
        Column(Modifier.padding(horizontal = 16.dp, vertical = 8.dp)) {
            Text("Community chat", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
            Text(
                "Talk with other learners. Messages are public to signed-in users; be kind and never share personal details.",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
        LazyColumn(
            modifier = Modifier.weight(1f).padding(horizontal = 16.dp),
            state = listState,
            verticalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            if (state.loading && state.messages.isEmpty()) {
                item { Text("Loading chat…", style = MaterialTheme.typography.bodySmall) }
            }
            items(state.messages, key = { it.id }) { message ->
                val mine = message.senderId == state.myId
                Column(
                    Modifier.fillMaxWidth(),
                    horizontalAlignment = if (mine) Alignment.End else Alignment.Start,
                ) {
                    Text(
                        if (mine) "You" else message.senderName.ifBlank { "Learner" },
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                    Card(
                        colors = CardDefaults.cardColors(
                            containerColor = if (mine) MaterialTheme.colorScheme.primaryContainer else MaterialTheme.colorScheme.surfaceVariant,
                        ),
                    ) {
                        Text(message.text, Modifier.padding(horizontal = 12.dp, vertical = 8.dp), style = MaterialTheme.typography.bodyMedium)
                    }
                }
            }
        }
        state.error?.let {
            Text(
                it,
                Modifier.padding(horizontal = 16.dp, vertical = 4.dp),
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.error,
            )
        }
        Row(
            Modifier.fillMaxWidth().padding(12.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            OutlinedTextField(
                value = state.draft,
                onValueChange = viewModel::updateDraft,
                placeholder = { Text("Message the community…") },
                maxLines = 4,
                modifier = Modifier.weight(1f),
            )
            Button(onClick = viewModel::send, enabled = !state.sending && state.draft.isNotBlank()) {
                Text(if (state.sending) "…" else "Send")
            }
        }
    }
}
