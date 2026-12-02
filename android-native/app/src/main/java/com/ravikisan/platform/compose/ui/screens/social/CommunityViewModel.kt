package com.ravikisan.platform.compose.ui.screens.social

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.data.api.RnApi
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

data class CommunityUiState(
    val loading: Boolean = false,
    val error: String? = null,
    val posts: List<Any>? = null,
    val empty: Boolean = false,
)

@HiltViewModel
class CommunityViewModel @Inject constructor(
    private val api: RnApi,
) : ViewModel() {
    private val _state = MutableStateFlow(CommunityUiState())
    val state: StateFlow<CommunityUiState> = _state.asStateFlow()

    fun refresh() {
        _state.value = _state.value.copy(loading = true, error = null)
        viewModelScope.launch {
            runCatching {
                api.notifications()
            }.onSuccess { response ->
                val posts = response.body()?.data?.items
                _state.value = _state.value.copy(
                    loading = false,
                    posts = posts,
                    empty = posts?.isEmpty() ?: true
                )
            }.onFailure { error ->
                _state.value = _state.value.copy(
                    loading = false,
                    error = error.message ?: \"Failed to load community\"
                )
            }
        }
    }
}
