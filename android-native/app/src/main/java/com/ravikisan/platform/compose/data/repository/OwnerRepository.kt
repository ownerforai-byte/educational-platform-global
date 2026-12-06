package com.ravikisan.platform.compose.data.repository

import com.ravikisan.platform.compose.core.contract.OwnerOverviewResponse
import com.ravikisan.platform.compose.core.contract.OwnerPremiumRequestDto
import com.ravikisan.platform.compose.core.contract.OwnerSettingDto
import com.ravikisan.platform.compose.core.contract.OwnerUserDto
import com.ravikisan.platform.compose.data.api.OwnerApi
import com.ravikisan.platform.compose.data.api.OwnerCreditAdjustBody
import com.ravikisan.platform.compose.data.api.OwnerRoleBody
import com.ravikisan.platform.compose.data.api.OwnerSettingUpdate
import com.ravikisan.platform.compose.data.api.OwnerSettingsBody
import com.ravikisan.platform.compose.data.api.OwnerStatusBody
import com.ravikisan.platform.compose.data.session.SessionStore
import javax.inject.Inject
import javax.inject.Singleton

/**
 * Owner console data access for the native operator surfaces, mirroring
 * `frontend/lib/api/owner.ts` over `/api/owner/…`.
 *
 * The backend gates every call to owner accounts, so no client-side tier
 * check is trusted here: a non-owner simply receives 403 and a displayable
 * failure. No offline cache is kept for console data (it is live operational
 * state, unlike study content).
 */
@Singleton
class OwnerRepository @Inject constructor(
    private val api: OwnerApi,
    private val session: SessionStore,
) {

    private fun auth(): String? = session.getAccessToken()?.let { "Bearer $it" }

    suspend fun overview(): Result<OwnerOverviewResponse> = call {
        api.overview(auth())
    }

    suspend fun users(query: String? = null): Result<List<OwnerUserDto>> = call {
        api.users(query?.trim()?.takeIf { it.isNotEmpty() }, auth())
    }

    suspend fun premiumRequests(): Result<List<OwnerPremiumRequestDto>> = call {
        api.premiumRequests(auth())
    }

    suspend fun settings(): Result<List<OwnerSettingDto>> = call {
        api.settings(auth())
    }.map { it.settings }

    suspend fun updateSetting(key: String, value: kotlinx.serialization.json.JsonElement): Result<Unit> = callUnit {
        api.updateSettings(OwnerSettingsBody(listOf(OwnerSettingUpdate(key, value))), auth())
    }

    suspend fun updateRole(userId: String, role: String): Result<Unit> = callUnit {
        api.updateRole(userId, OwnerRoleBody(role), auth())
    }

    suspend fun updateStatus(userId: String, status: String, role: String? = null): Result<Unit> = callUnit {
        api.updateStatus(userId, OwnerStatusBody(status, role), auth())
    }

    suspend fun adjustCredits(userId: String, amount: Int, reason: String? = null): Result<Unit> = callUnit {
        api.adjustCredits(userId, OwnerCreditAdjustBody(amount, reason), auth())
    }

    suspend fun approvePremium(requestId: String): Result<Unit> = callUnit {
        api.approvePremium(requestId, auth())
    }

    suspend fun rejectPremium(requestId: String): Result<Unit> = callUnit {
        api.rejectPremium(requestId, auth())
    }

    /** Retrofit response → [Result] for payload reads (an empty body is a failure). */
    private suspend fun <T : Any> call(block: suspend () -> retrofit2.Response<T>): Result<T> =
        run(block).mapCatching { it ?: error("Empty response") }

    /** Retrofit response → [Result] for mutations (204/no body still succeeds). */
    private suspend fun callUnit(block: suspend () -> retrofit2.Response<Unit>): Result<Unit> =
        run(block).map { }

    private suspend fun <T> run(block: suspend () -> retrofit2.Response<T>): Result<T?> = try {
        val response = block()
        if (response.isSuccessful) {
            Result.success(response.body())
        } else {
            Result.failure(
                Exception(
                    when (response.code()) {
                        401 -> "Sign in to continue."
                        403 -> "Owner access required."
                        else -> "Request failed (${response.code()})."
                    },
                ),
            )
        }
    } catch (e: kotlinx.coroutines.CancellationException) {
        throw e
    } catch (e: Exception) {
        Result.failure(Exception(e.message ?: "Unavailable"))
    }
}
