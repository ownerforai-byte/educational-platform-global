package com.ravikisan.platform.compose.ui.screens.practice

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.data.api.RnApi
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

data class PracticeUiState(
    val loading: Boolean = false,
    val error: String? = null,
    val questions: List<Any>? = null,
    val empty: Boolean = false,
)

@HiltViewModel
class PracticeViewModel @Inject constructor(
    private val api: RnApi,
) : ViewModel() {
    private val _state = MutableStateFlow(PracticeUiState())
    val state: StateFlow<PracticeUiState> = _state.asStateFlow()

    fun refresh(subject: String = \"physics\") {
        _state.value = _state.value.copy(loading = true, error = null)
        viewModelScope.launch {
            runCatching {
                api.mobileUnitsScoped(classSlug = \"class-11\")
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
                    error = error.message ?: \"Failed to load practice questions\"
                )
            }
        }
    }
}
