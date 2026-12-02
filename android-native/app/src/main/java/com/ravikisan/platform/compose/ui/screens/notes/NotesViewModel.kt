package com.ravikisan.platform.compose.ui.screens.notes

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.data.api.RnApi
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

data class NotesUiState(
    val loading: Boolean = false,
    val error: String? = null,
    val notes: List<Any>? = null,
    val empty: Boolean = false,
)

@HiltViewModel
class NotesViewModel @Inject constructor(
    private val api: RnApi,
) : ViewModel() {
    private val _state = MutableStateFlow(NotesUiState())
    val state: StateFlow<NotesUiState> = _state.asStateFlow()

    fun refresh() {
        _state.value = _state.value.copy(loading = true, error = null)
        viewModelScope.launch {
            runCatching {
                api.mobileUnitsScoped(classSlug = \"class-11\")
            }.onSuccess { response ->
                val notes = response.body()?.data
                _state.value = _state.value.copy(
                    loading = false,
                    notes = notes,
                    empty = notes?.isEmpty() ?: true
                )
            }.onFailure { error ->
                _state.value = _state.value.copy(
                    loading = false,
                    error = error.message ?: \"Failed to load notes\"
                )
            }
        }
    }
}
