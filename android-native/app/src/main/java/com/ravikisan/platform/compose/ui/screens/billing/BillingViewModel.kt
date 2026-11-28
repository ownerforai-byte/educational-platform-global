package com.ravikisan.platform.compose.ui.screens.billing

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.core.contract.CreditInfoDto
import com.ravikisan.platform.compose.data.repository.ClusterECreditsRepository
import com.ravikisan.platform.compose.data.session.SessionStore
import com.ravikisan.platform.compose.ui.screens.credits.CreditsViewModel
import com.ravikisan.platform.compose.ui.screens.mynotes.AccessLevel
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

/**
 * /billing — spark balance, plan status and receipt history (Wave 3 cluster E).
 * Mirrors components/study/billing-view.tsx. Shares the credits read with
 * /credits ([ClusterECreditsRepository]); receipts come from the pure
 * [BillingLedger] port of frontend/features/billing/index.ts.
 */
data class BillingUiState(
    val loading: Boolean = true,
    val signedIn: Boolean = false,
    val info: CreditInfoDto? = null,
    val receipts: List<BillingLedger.Receipt> = emptyList(),
    val summary: BillingLedger.LedgerSummary? = null,
    val tier: AccessLevel = AccessLevel.GUEST,
    val error: String? = null,
)

@HiltViewModel
class BillingViewModel @Inject constructor(
    private val repository: ClusterECreditsRepository,
    private val session: SessionStore,
) : ViewModel() {

    private val _state = MutableStateFlow(BillingUiState())
    val state: StateFlow<BillingUiState> = _state.asStateFlow()

    init {
        refresh()
    }

    fun refresh() {
        if (!session.isSignedIn) {
            _state.value = BillingUiState(loading = false, signedIn = false, error = "Sign in to view your billing.")
            return
        }
        _state.value = _state.value.copy(loading = true, signedIn = true, error = null)
        viewModelScope.launch {
            repository.loadCredits().fold(
                onSuccess = { data ->
                    val receipts = BillingLedger.buildReceipts(data.transactions)
                    _state.value = BillingUiState(
                        loading = false,
                        signedIn = true,
                        info = data.info,
                        receipts = receipts,
                        summary = BillingLedger.summarizeLedger(receipts),
                        tier = CreditsViewModel.tierFor(data.info),
                    )
                },
                onFailure = { e ->
                    _state.value = _state.value.copy(loading = false, error = e.message ?: "Failed to load billing")
                },
            )
        }
    }
}