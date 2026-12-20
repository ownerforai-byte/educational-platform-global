package com.ravikisan.platform.compose.ui.screens.wave2

import com.ravikisan.platform.compose.ui.components.common.RnListCardSkeleton
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import com.ravikisan.platform.compose.ui.icons.MessagesSquare
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.core.contract.FeedbackCategory
import com.ravikisan.platform.compose.core.contract.SupportRequestDto
import com.ravikisan.platform.compose.core.network.FreshTokenResolver
import com.ravikisan.platform.compose.data.api.RnApi
import com.ravikisan.platform.compose.data.repository.Wave2Repository
import com.ravikisan.platform.compose.data.session.SessionStore
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class FeedbackViewModel @Inject constructor(
    private val repository: Wave2Repository,
    private val api: RnApi,
    private val sessionStore: SessionStore,
) : ViewModel() {
    data class UiState(
        val loading: Boolean = true,
        val categories: List<FeedbackCategory> = emptyList(),
        val contactUrl: String = "https://harindrasah.com.np/contact",
        val error: String? = null,
        val selectedCategory: String = "",
        val message: String = "",
        val rating: Int = 0,
        val submitting: Boolean = false,
        val submitMessage: String? = null,
        val submitError: String? = null,
    )
    private val _state = MutableStateFlow(UiState())
    val state: StateFlow<UiState> = _state
    init { load() }
    fun load() {
        viewModelScope.launch {
            _state.value = UiState(loading = true)
            repository.loadFeedback().fold(
                onSuccess = { _state.value = UiState(loading = false, categories = it.categories, contactUrl = it.contactUrl) },
                onFailure = { _state.value = UiState(loading = false, error = it.message) },
            )
        }
    }

    fun selectCategory(title: String) { _state.value = _state.value.copy(selectedCategory = title) }
    fun updateMessage(text: String) {
        if (text.length <= 4000) _state.value = _state.value.copy(message = text, submitError = null, submitMessage = null)
    }
    fun setRating(value: Int) { _state.value = _state.value.copy(rating = if (_state.value.rating == value) 0 else value) }

    fun submit() {
        val current = _state.value
        val category = current.selectedCategory.ifBlank { current.categories.firstOrNull()?.title.orEmpty() }
        val message = current.message.trim()
        if (message.length < 10) {
            _state.value = current.copy(submitError = "Write at least 10 characters.", submitMessage = null)
            return
        }
        viewModelScope.launch {
            _state.value = _state.value.copy(submitting = true, submitError = null, submitMessage = null)
            val token = FreshTokenResolver.resolveAsync(sessionStore) ?: sessionStore.getAccessToken()
            val auth = token?.trim()?.takeIf { it.isNotEmpty() }?.let { "Bearer $it" }
            if (auth == null) {
                _state.value = _state.value.copy(submitting = false, submitError = "Sign in to send feedback.")
                return@launch
            }
            val response = runCatching {
                api.submitSupportRequest(
                    authorization = auth,
                    body = SupportRequestDto(
                        kind = "feedback",
                        message = message,
                        category = category.ifBlank { null },
                        rating = _state.value.rating.takeIf { it in 1..5 },
                    ),
                )
            }.getOrNull()
            val delivered = response?.takeIf { it.isSuccessful }?.body()?.message
            _state.value = _state.value.copy(
                submitting = false,
                submitMessage = delivered,
                submitError = if (delivered == null) {
                    if (response != null) "Could not send feedback (${response.code()})." else "Network error while sending feedback."
                } else null,
                message = if (delivered != null) "" else _state.value.message,
            )
        }
    }
}

@Composable
fun FeedbackScreen(viewModel: FeedbackViewModel = androidx.hilt.navigation.compose.hiltViewModel()) {
    val state by viewModel.state.collectAsState()
    LazyColumn(
        modifier = Modifier.fillMaxSize().padding(horizontal = 16.dp),
        contentPadding = PaddingValues(vertical = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            Wave2PageHeader(
                Icons.Filled.MessagesSquare,
                "Feedback",
                "Report wrong content, suggest new topics or rate your experience — your feedback shapes the platform.",
            )
            Spacer(Modifier.height(8.dp))
        }
        if (state.loading) {
            item { RnListCardSkeleton(count = 4, showBottomBar = false) }
        }
        state.error?.let { err ->
            item {
                Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.errorContainer)) {
                    Column(Modifier.padding(16.dp)) {
                        Text("Could not load feedback categories", style = MaterialTheme.typography.titleSmall)
                        Text(err, style = MaterialTheme.typography.bodySmall, modifier = Modifier.padding(top = 4.dp))
                        TextButton(onClick = { viewModel.load() }) { Text("Retry") }
                    }
                }
            }
        }
        if (!state.loading && state.error == null) {
            item {
                Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.secondaryContainer)) {
                    Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Text("Send feedback", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
                        Text(
                            "Your message is emailed to the platform owner (ravikisan1814@gmail.com) from your signed-in account.",
                            style = MaterialTheme.typography.bodySmall,
                        )
                        if (state.categories.isNotEmpty()) {
                            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                items(state.categories) { cat ->
                                    val selected = state.selectedCategory == cat.title
                                    FilterChip(
                                        selected = selected,
                                        onClick = { viewModel.selectCategory(cat.title) },
                                        label = { Text(cat.title) },
                                    )
                                }
                            }
                        }
                        OutlinedTextField(
                            value = state.message,
                            onValueChange = viewModel::updateMessage,
                            label = { Text("Your feedback (10–4000 characters)") },
                            minLines = 3,
                            modifier = Modifier.fillMaxWidth(),
                        )
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Text("Rating:", style = MaterialTheme.typography.bodySmall)
                            (1..5).forEach { star ->
                                TextButton(onClick = { viewModel.setRating(star) }) {
                                    Text(
                                        "★",
                                        color = if (star <= state.rating) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.outline,
                                    )
                                }
                            }
                        }
                        Button(
                            onClick = { viewModel.submit() },
                            enabled = !state.submitting,
                            modifier = Modifier.fillMaxWidth(),
                        ) {
                            Text(if (state.submitting) "Sending…" else "Send feedback")
                        }
                        state.submitMessage?.let { Text(it, style = MaterialTheme.typography.bodySmall) }
                        state.submitError?.let { Text(it, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.error) }
                    }
                }
            }
        }
        items(state.categories) { cat ->
            Card(modifier = Modifier.fillMaxWidth(), colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant)) {
                Column(Modifier.padding(16.dp)) {
                    Text("${cat.icon}  ${cat.title}", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
                    Text(cat.description, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.padding(top = 4.dp))
                }
            }
        }
        if (!state.loading && state.error == null) {
            item {
                Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.secondaryContainer)) {
                    Column(Modifier.padding(16.dp)) {
                        Text(
                            "Prefer email? Write to ravikisan1814@gmail.com (contact page: ${state.contactUrl}). Include as much detail as you can.",
                            style = MaterialTheme.typography.bodySmall,
                        )
                    }
                }
            }
        }
    }
}
