package com.ravikisan.platform.compose.ui.screens.owner

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.core.contract.FeatureFlagDto
import com.ravikisan.platform.compose.data.repository.AdminRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import javax.inject.Inject
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

data class AdminFlagsState(
    val loading: Boolean = true,
    val flags: List<FeatureFlagDto> = emptyList(),
    val busyId: String? = null,
    val error: String? = null,
    val message: String? = null,
)

/** Feature-flag desk of the Admin Console (`/api/admin/flags`, owner-only). */
@HiltViewModel
class AdminFlagsViewModel @Inject constructor(
    private val repository: AdminRepository,
) : ViewModel() {

    private val _state = MutableStateFlow(AdminFlagsState())
    val state: StateFlow<AdminFlagsState> = _state.asStateFlow()

    init { refresh() }

    fun refresh() {
        _state.update { it.copy(loading = true, error = null) }
        viewModelScope.launch {
            repository.listFlags()
                .onSuccess { flags -> _state.update { it.copy(loading = false, flags = flags) } }
                .onFailure { err -> _state.update { it.copy(loading = false, error = err.message ?: "Failed to load flags") } }
        }
    }

    fun setEnabled(flag: FeatureFlagDto, enabled: Boolean) = mutate(flag, "Flag ${if (enabled) "enabled" else "disabled"}") {
        repository.setEnabled(flag, enabled)
    }

    fun kill(flag: FeatureFlagDto) = mutate(flag, "Kill switch applied to ${flag.name}") {
        repository.killSwitch(flag)
    }

    fun delete(flag: FeatureFlagDto) = mutate(flag, "Deleted ${flag.name}") {
        repository.delete(flag).map { flag.copy(enabled = false) }
    }

    private fun mutate(flag: FeatureFlagDto, done: String, block: suspend () -> Result<FeatureFlagDto>) {
        if (_state.value.busyId != null) return
        _state.update { it.copy(busyId = flag.id, error = null, message = null) }
        viewModelScope.launch {
            block()
                .onSuccess { updated ->
                    _state.update { s ->
                        s.copy(busyId = null, message = done, flags = s.flags.map { if (it.id == updated.id) updated else it })
                    }
                }
                .onFailure { err -> _state.update { it.copy(busyId = null, error = err.message ?: "Action failed") } }
        }
    }
}
