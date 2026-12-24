package com.ravikisan.platform.compose.ui.screens.credits

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.core.contract.CreditInfoDto
import com.ravikisan.platform.compose.core.contract.CreditTransactionDto
import com.ravikisan.platform.compose.core.contract.UserDto
import com.ravikisan.platform.compose.data.repository.ClusterECreditsRepository
import com.ravikisan.platform.compose.data.session.SessionStore
import com.ravikisan.platform.compose.ui.screens.mynotes.AccessLevel
import com.ravikisan.platform.compose.ui.screens.mynotes.accessLevelFor
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

/**
 * /credits — "My Sparks" (Wave 3 cluster E). Mirrors app/(app)/credits/page.tsx:
 * content-spark balance, spark limit (unlimited for pro/owner), account status
 * (tier label + tagline + Veer allowance) and Spark History. Shares the credits
 * read with /billing through [ClusterECreditsRepository].
 */
data class CreditsUiState(
    val loading: Boolean = true,
    val signedIn: Boolean = false,
    val info: CreditInfoDto? = null,
    val transactions: List<CreditTransactionDto> = emptyList(),
    val tier: AccessLevel = AccessLevel.GUEST,
    val error: String? = null,
)

@HiltViewModel
class CreditsViewModel @Inject constructor(
    private val repository: ClusterECreditsRepository,
    private val session: SessionStore,
) : ViewModel() {

    private val _state = MutableStateFlow(CreditsUiState())
    val state: StateFlow<CreditsUiState> = _state.asStateFlow()

    init {
        refresh()
    }

    fun refresh() {
        val signedIn = session.isSignedIn
        if (!signedIn) {
            _state.value = CreditsUiState(loading = false, signedIn = false, tier = AccessLevel.GUEST)
            return
        }
        _state.value = _state.value.copy(loading = true, signedIn = true, error = null)
        viewModelScope.launch {
            repository.loadCredits().fold(
                onSuccess = { data ->
                    _state.value = CreditsUiState(
                        loading = false,
                        signedIn = true,
                        info = data.info,
                        transactions = data.transactions,
                        tier = tierFor(data.info),
                    )
                },
                onFailure = { e ->
                    _state.value = _state.value.copy(loading = false, error = e.message ?: "Failed to load credits")
                },
            )
        }
    }

    companion object {
        /** frontend/features/ai/ai-spark-tiers.ts AI_SPARK_LIMITS (owner = unlimited). */
        val AI_SPARK_LIMITS: Map<AccessLevel, Int?> = mapOf(
            AccessLevel.GUEST to 0,
            AccessLevel.MEMBER to 0,
            AccessLevel.PLUS to 25,
            AccessLevel.PRO to 50,
            AccessLevel.OWNER to null,
        )

        /** frontend/lib/core/access-level.ts ACCESS_TAGLINES. */
        val ACCESS_TAGLINES: Map<AccessLevel, String> = mapOf(
            AccessLevel.GUEST to "Home chat widget only",
            AccessLevel.MEMBER to "Community, chat, and bot answers (no private Verner)",
            AccessLevel.PLUS to "Search, notes, labs, and Verner studio",
            AccessLevel.PRO to "Every index and the full exam suite",
            AccessLevel.OWNER to "Everything, plus the rails and console",
        )

        fun sparkAllowanceLabel(tier: AccessLevel): String {
            val limit = AI_SPARK_LIMITS[tier]
            return if (limit == null) "Unlimited" else "$limit / day"
        }

        /**
         * Resolve the display tier from the credits info — the website reads
         * `accessLevelFor(sessionUser ?? { email, role, premiumStatus })`. The
         * legacy PRO flag maps to pro; role/plan resolve the rest (owner first).
         */
        fun tierFor(info: CreditInfoDto): AccessLevel =
            accessLevelFor(
                UserDto(
                    email = info.email,
                    role = info.role,
                    tier = if (info.premiumStatus) "pro" else info.plan,
                ),
            )
    }
}