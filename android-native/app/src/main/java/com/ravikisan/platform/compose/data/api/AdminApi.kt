package com.ravikisan.platform.compose.data.api

import com.ravikisan.platform.compose.core.contract.ControllerContentStatsDto
import com.ravikisan.platform.compose.core.contract.ControllerHealthDto
import com.ravikisan.platform.compose.core.contract.FeatureFlagResponseDto
import com.ravikisan.platform.compose.core.contract.FeatureFlagsListResponseDto
import com.ravikisan.platform.compose.core.contract.UpdateFeatureFlagRequestDto
import retrofit2.Response
import retrofit2.http.Body
import retrofit2.http.DELETE
import retrofit2.http.GET
import retrofit2.http.Header
import retrofit2.http.POST
import retrofit2.http.PUT
import retrofit2.http.Path

/**
 * Retrofit surface for the owner-only admin API
 * (`backend/src/api/admin/flags.controller.ts`). Every route is behind
 * `requireAdmin` on the server, so the Bearer header is always explicit.
 */
interface AdminApi {

    /** `GET /api/admin/flags` - every flag, enabled or not. */
    @GET("api/admin/flags")
    suspend fun listFlags(
        @Header("Authorization") authorization: String? = null,
    ): Response<FeatureFlagsListResponseDto>

    /** `PUT /api/admin/flags/:id` - update a flag; the server bumps its version. */
    @PUT("api/admin/flags/{id}")
    suspend fun updateFlag(
        @Path("id") id: String,
        @Body body: UpdateFeatureFlagRequestDto,
        @Header("Authorization") authorization: String? = null,
    ): Response<FeatureFlagResponseDto>

    /** `POST /api/admin/flags/:id/kill-switch` - emergency disable. */
    @POST("api/admin/flags/{id}/kill-switch")
    suspend fun killSwitch(
        @Path("id") id: String,
        @Header("Authorization") authorization: String? = null,
    ): Response<FeatureFlagResponseDto>

    /** `DELETE /api/admin/flags/:id` - soft delete. */
    @DELETE("api/admin/flags/{id}")
    suspend fun deleteFlag(
        @Path("id") id: String,
        @Header("Authorization") authorization: String? = null,
    ): Response<FeatureFlagResponseDto>

    /** `GET /api/controller/health` - server liveness (admin-gated). */
    @GET("api/controller/health")
    suspend fun controllerHealth(
        @Header("Authorization") authorization: String? = null,
    ): Response<ControllerHealthDto>

    /** `GET /api/controller/content-stats` - content table counts (admin-gated). */
    @GET("api/controller/content-stats")
    suspend fun controllerContentStats(
        @Header("Authorization") authorization: String? = null,
    ): Response<ControllerContentStatsDto>
}
