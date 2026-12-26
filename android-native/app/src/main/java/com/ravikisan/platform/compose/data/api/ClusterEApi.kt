package com.ravikisan.platform.compose.data.api

import com.ravikisan.platform.compose.core.contract.FollowToggleResponse
import com.ravikisan.platform.compose.core.contract.MobileCreditsResponse
import com.ravikisan.platform.compose.core.contract.MobileMindmapFileResponse
import com.ravikisan.platform.compose.core.contract.MobileMindmapsResponse
import com.ravikisan.platform.compose.core.contract.MobileUsersResponse
import com.ravikisan.platform.compose.core.contract.ProfileImageChangeResponse
import com.ravikisan.platform.compose.core.contract.ProfileMeResponse
import com.ravikisan.platform.compose.core.contract.ProfileUpdateRequest
import com.ravikisan.platform.compose.core.contract.ProfileUpdateResponse
import com.ravikisan.platform.compose.core.contract.PublicProfilePostsResponse
import com.ravikisan.platform.compose.core.contract.PublicProfileResponse
import com.ravikisan.platform.compose.core.contract.UsernameCheckResponse
import retrofit2.Response
import okhttp3.RequestBody
import retrofit2.http.Body
import retrofit2.http.DELETE
import retrofit2.http.GET
import retrofit2.http.Header
import retrofit2.http.PATCH
import retrofit2.http.POST
import retrofit2.http.Path
import retrofit2.http.Query

/**
 * Wave 3 cluster E Retrofit surface — NEW additive endpoints only.
 *
 * Kept separate from the orchestrator-owned [RnApi] so this cluster is
 * self-contained (no edit to the shared interface). The orchestrator provides
 * it from the SAME Retrofit instance:
 * `@Provides fun provideClusterEApi(retrofit: Retrofit): ClusterEApi = retrofit.create(ClusterEApi::class.java)`.
 *
 * Auth-gated families (mindmaps/credits/users/profile) carry the session Bearer
 * token explicitly via `@Header` — the shared OkHttp stack has no auth
 * interceptor yet (same convention as [RnApi.mobilePyqs]). The exam hub reuses
 * the EXISTING [RnApi] countdown/practice/pyqs methods (no duplication here).
 */
interface ClusterEApi {

    /** `GET /api/mobile/mindmaps?class=&subject=&unit=` — pre-built tree catalog (plus). */
    @GET("api/mobile/mindmaps")
    suspend fun mobileMindmaps(
        @Query("class") classDir: String? = null,
        @Query("subject") subject: String? = null,
        @Query("unit") unit: String? = null,
        @Query("limit") limit: Int? = null,
        @Query("cursor") cursor: String? = null,
        @Header("Authorization") authorization: String? = null,
    ): Response<MobileMindmapsResponse>

    /** `GET /api/mobile/mindmaps/file?path=` — one map's full pre-built tree (plus). */
    @GET("api/mobile/mindmaps/file")
    suspend fun mobileMindmapFile(
        @Query("path") path: String,
        @Header("Authorization") authorization: String? = null,
    ): Response<MobileMindmapFileResponse>

    /** `GET /api/mobile/credits` — shared billing + credits spark read (member). */
    @GET("api/mobile/credits")
    suspend fun mobileCredits(
        @Header("Authorization") authorization: String? = null,
    ): Response<MobileCreditsResponse>

    /** `GET /api/mobile/users?q=` — Find students social read (member). */
    @GET("api/mobile/users")
    suspend fun mobileUsers(
        @Query("q") query: String,
        @Header("Authorization") authorization: String? = null,
    ): Response<MobileUsersResponse>

    /** `GET /api/profile/me` — EXISTING website route, reused for /profile/edit. */
    @GET("api/profile/me")
    suspend fun profileMe(
        @Header("Authorization") authorization: String? = null,
    ): Response<ProfileMeResponse>

    /** `PATCH /api/profile/me` — EXISTING website route, reused for /profile/edit. */
    @PATCH("api/profile/me")
    suspend fun updateProfileMe(
        @Body body: ProfileUpdateRequest,
        @Header("Authorization") authorization: String? = null,
    ): Response<ProfileUpdateResponse>

    /** `POST /api/profile/me/avatar` — raw image bytes, never JSON/base64. */
    @POST("api/profile/me/avatar")
    suspend fun uploadAvatar(
        @Body body: RequestBody,
        @Header("Authorization") authorization: String? = null,
    ): Response<ProfileImageChangeResponse>

    /** `POST /api/profile/me/cover` — raw image bytes, never JSON/base64. */
    @POST("api/profile/me/cover")
    suspend fun uploadCover(
        @Body body: RequestBody,
        @Header("Authorization") authorization: String? = null,
    ): Response<ProfileImageChangeResponse>

    /** `DELETE /api/profile/me/avatar` — removes only the profile picture. */
    @DELETE("api/profile/me/avatar")
    suspend fun removeAvatar(
        @Header("Authorization") authorization: String? = null,
    ): Response<ProfileImageChangeResponse>

    /** `DELETE /api/profile/me/cover` — removes only the cover image. */
    @DELETE("api/profile/me/cover")
    suspend fun removeCover(
        @Header("Authorization") authorization: String? = null,
    ): Response<ProfileImageChangeResponse>

    /** `GET /api/profile/username-check?username=` — EXISTING route, reused. */
    @GET("api/profile/username-check")
    suspend fun usernameCheck(
        @Query("username") username: String,
        @Header("Authorization") authorization: String? = null,
    ): Response<UsernameCheckResponse>

    /** `GET /api/profile/{username}` — public student profile view. */
    @GET("api/profile/{username}")
    suspend fun publicProfile(
        @Path("username") username: String,
        @Header("Authorization") authorization: String? = null,
    ): Response<PublicProfileResponse>

    /** `GET /api/profile/{username}/posts` — public student community posts. */
    @GET("api/profile/{username}/posts")
    suspend fun publicProfilePosts(
        @Path("username") username: String,
        @Header("Authorization") authorization: String? = null,
    ): Response<PublicProfilePostsResponse>

    /** `POST /api/profile/{username}/follow` — follow student. */
    @POST("api/profile/{username}/follow")
    suspend fun followUser(
        @Path("username") username: String,
        @Header("Authorization") authorization: String? = null,
    ): Response<FollowToggleResponse>

    /** `DELETE /api/profile/{username}/follow` — unfollow student. */
    @DELETE("api/profile/{username}/follow")
    suspend fun unfollowUser(
        @Path("username") username: String,
        @Header("Authorization") authorization: String? = null,
    ): Response<FollowToggleResponse>
}