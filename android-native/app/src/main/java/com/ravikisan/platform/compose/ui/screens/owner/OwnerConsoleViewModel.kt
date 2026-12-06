package com.ravikisan.platform.compose.ui.screens.owner

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.core.contract.OwnerOverviewResponse
import com.ravikisan.platform.compose.core.contract.OwnerPremiumRequestDto
import com.ravikisan.platform.compose.core.contract.OwnerUserDto
import com.ravikisan.platform.compose.data.repository.OwnerRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

/**
 * Owner console state shared by the native owner screens (/owner home,
 * /owner/users, /owner/premium). Mirrors `frontend/app/owner/page.tsx`:
 * overview stats + the user directory folded into pending/active counts.
 *
 * Owner-gated on the server; a non-owner gets the "Owner access required."
 * failure and the screens show the gate card instead.
 */
data class OwnerConsoleUiState(
    val loading: Boolean = true,
    val overview: OwnerOverviewResponse? = null,
    val users: List<OwnerUserDto> = emptyList(),
    val premiumRequests: List<OwnerPremiumRequestDto> = emptyList(),
    val query: String = "",
    val error: String? = null,
    val actionMessage: String? = null,
    val busy: Boolean = false,
) {
    /** Accounts awaiting a decision (access_status PENDING). */
    val pendingCount: Int get() = users.count { it.accessStatus.equals("PENDING", ignoreCase = true) }

    /** Accounts with live access. */
    val activeCount: Int get() = users.count { it.accessStatus.equals("ACTIVE", ignoreCase = true) }
}

@HiltViewModel
class OwnerConsoleViewModel @Inject constructor(
    private val repository: OwnerRepository,
) : ViewModel() {

    private val _state = MutableStateFlow(OwnerConsoleUiState())
    val state: StateFlow<OwnerConsoleUiState> = _state.asStateFlow()

    init {
        refresh()
    }

    fun refresh() {
        _state.value = _state.value.copy(loading = true, error = null)
        viewModelScope.launch {
            val overview = repository.overview()
            val users = repository.users(_state.value.query.takeIf { it.isNotBlank() })
            val premium = repository.premiumRequests()
            val error = overview.exceptionOrNull()?.message
                ?: users.exceptionOrNull()?.message
            _state.value = _state.value.copy(
                loading = false,
                overview = overview.getOrNull() ?: _state.value.overview,
                users = users.getOrNull() ?: _state.value.users,
                premiumRequests = premium.getOrNull() ?: _state.value.premiumRequests,
                error = error,
            )
        }
    }

    fun onQueryChange(value: String) {
        _state.value = _state.value.copy(query = value)
    }

    fun search() = refresh()

    /** Grant a tier (role IS the rung: the backend writes role+plan+premium). */
    fun grantTier(user: OwnerUserDto, role: String) = mutate("Tier set to $role.") {
        repository.updateRole(user.id, role)
    }

    /** Approve (ACTIVE + tier) or deny (REJECTED) an account in one write. */
    fun setAccess(user: OwnerUserDto, status: String, role: String? = null) =
        mutate("Access ${status.lowercase()}.") {
            repository.updateStatus(user.id, status, role)
        }

    fun adjustCredits(user: OwnerUserDto, amount: Int) = mutate("Sparks adjusted by $amount.") {
        repository.adjustCredits(user.id, amount, "Owner adjustment from the native console")
    }

    fun approvePremium(request: OwnerPremiumRequestDto) = mutate("Upgrade approved.") {
        repository.approvePremium(request.id)
    }

    fun rejectPremium(request: OwnerPremiumRequestDto) = mutate("Upgrade rejected.") {
        repository.rejectPremium(request.id)
    }

    private fun mutate(successMessage: String, block: suspend () -> Result<Unit>) {
        if (_state.value.busy) return
        _state.value = _state.value.copy(busy = true, actionMessage = null)
        viewModelScope.launch {
            val result = block()
            _state.value = _state.value.copy(
                busy = false,
                actionMessage = result.fold({ successMessage }, { it.message ?: "Action failed." }),
            )
            if (result.isSuccess) refresh()
        }
    }
}
