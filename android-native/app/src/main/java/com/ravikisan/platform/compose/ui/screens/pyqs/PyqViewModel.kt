package com.ravikisan.platform.compose.ui.screens.pyqs

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.data.api.RnApi
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

data class PyqUiState(
    val loading: Boolean = false,
    val error: String? = null,
    val questions: List<Any>? = null,
    val empty: Boolean = false,
)

@HiltViewModel
class PyqViewModel @Inject constructor(
    private val api: RnApi,
) : ViewModel() {
    private val _state = MutableStateFlow(PyqUiState())
    val state: StateFlow<PyqUiState> = _state.asStateFlow()

    fun refresh(classSlug: String = \"class-11\", subject: String = \"physics\") {
        _state.value = _state.value.copy(loading = true, error = null)
        viewModelScope.launch {
            runCatching {
                api.mobileUnitsScoped(classSlug = classSlug)
            }.onSuccess { response ->
                val questions = response.body()?.data
                _state.value = _state.value.copy(
                    loading = false,
                    questions = questions,
                    empty = questions?.isEmpty() ?: true
                )
            }.onFailure { error ->
                _state.value = _state.value.copy(
                    loading = false,
                    error = error.message ?: \"Failed to load questions\"
                )
            }
        }
    }
}
