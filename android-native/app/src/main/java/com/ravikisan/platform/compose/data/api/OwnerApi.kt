package com.ravikisan.platform.compose.data.api

import com.ravikisan.platform.compose.core.contract.OwnerOverviewResponse
import com.ravikisan.platform.compose.core.contract.OwnerPremiumRequestDto
import com.ravikisan.platform.compose.core.contract.OwnerSettingDto
import com.ravikisan.platform.compose.core.contract.OwnerSettingsResponse
import com.ravikisan.platform.compose.core.contract.OwnerUserDto
import retrofit2.Response
import retrofit2.http.Body
import retrofit2.http.GET
import retrofit2.http.Header
import retrofit2.http.PATCH
import retrofit2.http.POST
import retrofit2.http.Path
import retrofit2.http.Query

/**
 * Owner console Retrofit surface — the website's `/api/owner/…` routes
 * (`frontend/lib/api/owner.ts`), reused unchanged. The backend gates every
 * call to owner accounts (`backend/src/api/admin/owner.controller.ts`), so a
 * 403 here simply means "not an owner account".
 *
 * Auth-gated: the session Bearer token is passed explicitly via `@Header`
 * (same convention as [ClusterEApi] / [RnApi.mobilePyqs]).
 */
interface OwnerApi {

    /** `GET /api/owner/overview` — stats + recent transactions + recent users. */
    @GET("api/owner/overview")
    suspend fun overview(
        @Header("Authorization") authorization: String? = null,
    ): Response<OwnerOverviewResponse>

    /** `GET /api/owner/users?q=` — full user directory with rungs and spark limits. */
    @GET("api/owner/users")
    suspend fun users(
        @Query("q") query: String? = null,
        @Header("Authorization") authorization: String? = null,
    ): Response<List<OwnerUserDto>>

    /** `PATCH /api/owner/users/{id}/role` — change a user's role. */
    @PATCH("api/owner/users/{id}/role")
    suspend fun updateRole(
        @Path("id") userId: String,
        @Body body: OwnerRoleBody,
        @Header("Authorization") authorization: String? = null,
    ): Response<Unit>

    /** `PATCH /api/owner/users/{id}/status` — approve / reject / suspend access. */
    @PATCH("api/owner/users/{id}/status")
    suspend fun updateStatus(
        @Path("id") userId: String,
        @Body body: OwnerStatusBody,
        @Header("Authorization") authorization: String? = null,
    ): Response<Unit>

    /** `PATCH /api/owner/users/{id}/credits` — adjust a user's spark balance. */
    @PATCH("api/owner/users/{id}/credits")
    suspend fun adjustCredits(
        @Path("id") userId: String,
        @Body body: OwnerCreditAdjustBody,
        @Header("Authorization") authorization: String? = null,
    ): Response<Unit>

    /** `GET /api/owner/premium-requests` — pending upgrade requests. */
    @GET("api/owner/premium-requests")
    suspend fun premiumRequests(
        @Header("Authorization") authorization: String? = null,
    ): Response<List<OwnerPremiumRequestDto>>

    /** `POST /api/owner/premium-requests/{id}/approve`. */
    @POST("api/owner/premium-requests/{id}/approve")
    suspend fun approvePremium(
        @Path("id") requestId: String,
        @Header("Authorization") authorization: String? = null,
    ): Response<Unit>

    /** `POST /api/owner/premium-requests/{id}/reject`. */
    @POST("api/owner/premium-requests/{id}/reject")
    suspend fun rejectPremium(
        @Path("id") requestId: String,
        @Header("Authorization") authorization: String? = null,
    ): Response<Unit>

    /** `GET /api/owner/settings` — platform toggles stored live (`{ settings: [...] }`). */
    @GET("api/owner/settings")
    suspend fun settings(
        @Header("Authorization") authorization: String? = null,
    ): Response<OwnerSettingsResponse>

    /** `PATCH /api/owner/settings` — update platform toggles. */
    @PATCH("api/owner/settings")
    suspend fun updateSettings(
        @Body body: OwnerSettingsBody,
        @Header("Authorization") authorization: String? = null,
    ): Response<Unit>
}

@kotlinx.serialization.Serializable
data class OwnerRoleBody(val role: String)

/** `PATCH /api/owner/users/{id}/status` body: `{ status, role? }` (accessDecisionPayload). */
@kotlinx.serialization.Serializable
data class OwnerStatusBody(val status: String, val role: String? = null)

@kotlinx.serialization.Serializable
data class OwnerCreditAdjustBody(val amount: Int, val reason: String? = null)

@kotlinx.serialization.Serializable
data class OwnerSettingsBody(val settings: List<OwnerSettingUpdate>)

@kotlinx.serialization.Serializable
data class OwnerSettingUpdate(val key: String, val value: kotlinx.serialization.json.JsonElement)
