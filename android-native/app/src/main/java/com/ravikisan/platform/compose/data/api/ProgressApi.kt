package com.ravikisan.platform.compose.data.api

import com.ravikisan.platform.compose.core.contract.JourneyRowsResponse
import com.ravikisan.platform.compose.core.contract.JourneyTrackRequest
import com.ravikisan.platform.compose.core.contract.JourneyTrackResponse
import com.ravikisan.platform.compose.core.contract.MobileBookmarkSaveRequest
import com.ravikisan.platform.compose.core.contract.MobileBookmarkSaveResponse
import com.ravikisan.platform.compose.core.contract.MobileBookmarksPageResponse
import com.ravikisan.platform.compose.core.contract.MobileLeaderboardResponse
import com.ravikisan.platform.compose.core.contract.MobileOkResponse
import com.ravikisan.platform.compose.core.contract.MobileQuizDeleteResponse
import com.ravikisan.platform.compose.core.contract.MobileQuizDetailResponse
import com.ravikisan.platform.compose.core.contract.MobileQuizHistoryPageResponse
import com.ravikisan.platform.compose.core.contract.MobileQuizSaveRequest
import com.ravikisan.platform.compose.core.contract.MobileQuizSaveResponse
import com.ravikisan.platform.compose.core.contract.MobileXpTrendResponse
import com.ravikisan.platform.compose.core.contract.ProgressCatalogResponse
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import retrofit2.Response
import retrofit2.Retrofit
import retrofit2.http.Body
import retrofit2.http.DELETE
import retrofit2.http.GET
import retrofit2.http.Header
import retrofit2.http.POST
import retrofit2.http.Path
import retrofit2.http.Query
import javax.inject.Singleton

/**
 * Retrofit surface for the Wave 3 Cluster A mobile family
 * `/api/mobile/progress/...` (docs/api/mobile-progress.md) — ONE interface
 * feeding all eleven progress screens through [com.ravikisan.platform.compose.data.repository.ProgressRepository].
 *
 * Every route is auth-gated on the backend (member for journey/catalog/
 * bookmarks, plus for quiz-history/leaderboard — the website section gates).
 * The shared OkHttp stack has NO auth interceptor yet (parent-owned), so each
 * call carries the session Bearer token explicitly via `@Header`, exactly
 * like the landed [RnApi] bank seams.
 *
 * This is a NEW interface (not an [RnApi] edit); the feature-owned Hilt module
 * below creates it from the shared Retrofit instance, so no `di/AppModule.kt`
 * change is required.
 */
interface ProgressApi {

    /** `GET …/journey` — the signed-in student's journey rows (member). */
    @GET("api/mobile/progress/journey")
    suspend fun journey(
        @Header("Authorization") authorization: String? = null,
    ): Response<JourneyRowsResponse>

    /** `POST …/journey` — record a journey event; returns the resulting row. */
    @POST("api/mobile/progress/journey")
    suspend fun trackJourney(
        @Body body: JourneyTrackRequest,
        @Header("Authorization") authorization: String? = null,
    ): Response<JourneyTrackResponse>

    /** `GET …/catalog` — full syllabus catalogue for the progress merge. */
    @GET("api/mobile/progress/catalog")
    suspend fun catalog(
        @Header("Authorization") authorization: String? = null,
    ): Response<ProgressCatalogResponse>

    /** `GET …/quiz-history` — cursor page of the 200-row history window (plus). */
    @GET("api/mobile/progress/quiz-history")
    suspend fun quizHistory(
        @Query("limit") limit: Int? = null,
        @Query("cursor") cursor: String? = null,
        @Header("Authorization") authorization: String? = null,
    ): Response<MobileQuizHistoryPageResponse>

    /** `GET …/quiz-history/{id}` — one saved quiz, full payload. */
    @GET("api/mobile/progress/quiz-history/{id}")
    suspend fun quizDetail(
        @Path("id") id: String,
        @Header("Authorization") authorization: String? = null,
    ): Response<MobileQuizDetailResponse>

    /** `POST …/quiz-history` — save one completed quiz. */
    @POST("api/mobile/progress/quiz-history")
    suspend fun saveQuiz(
        @Body body: MobileQuizSaveRequest,
        @Header("Authorization") authorization: String? = null,
    ): Response<MobileQuizSaveResponse>

    /** `DELETE …/quiz-history/{id}` — delete one saved quiz. */
    @DELETE("api/mobile/progress/quiz-history/{id}")
    suspend fun deleteQuiz(
        @Path("id") id: String,
        @Header("Authorization") authorization: String? = null,
    ): Response<MobileQuizDeleteResponse>

    /** `DELETE …/quiz-history` — clear all saved quizzes. */
    @DELETE("api/mobile/progress/quiz-history")
    suspend fun clearQuiz(
        @Header("Authorization") authorization: String? = null,
    ): Response<MobileQuizDeleteResponse>

    /** `GET …/bookmarks` — cursor page of saved resources (member). */
    @GET("api/mobile/progress/bookmarks")
    suspend fun bookmarks(
        @Query("folder") folder: String? = null,
        @Query("limit") limit: Int? = null,
        @Query("cursor") cursor: String? = null,
        @Header("Authorization") authorization: String? = null,
    ): Response<MobileBookmarksPageResponse>

    /** `POST …/bookmarks` — idempotent save of one resource. */
    @POST("api/mobile/progress/bookmarks")
    suspend fun saveBookmark(
        @Body body: MobileBookmarkSaveRequest,
        @Header("Authorization") authorization: String? = null,
    ): Response<MobileBookmarkSaveResponse>

    /** `DELETE …/bookmarks/{id}` — remove one bookmark. */
    @DELETE("api/mobile/progress/bookmarks/{id}")
    suspend fun deleteBookmark(
        @Path("id") id: String,
        @Header("Authorization") authorization: String? = null,
    ): Response<MobileOkResponse>

    /** `GET …/leaderboard?range=` — server ranking + cohort + XP rule (plus). */
    @GET("api/mobile/progress/leaderboard")
    suspend fun leaderboard(
        @Query("range") range: String? = null,
        @Header("Authorization") authorization: String? = null,
    ): Response<MobileLeaderboardResponse>

    /** `GET …/leaderboard/history` — personal daily XP trend points. */
    @GET("api/mobile/progress/leaderboard/history")
    suspend fun xpTrend(
        @Header("Authorization") authorization: String? = null,
    ): Response<MobileXpTrendResponse>
}

/**
 * Feature-owned Hilt wiring (same pattern as `StudyPlanStoreModule`): creates
 * [ProgressApi] from the parent-provided shared Retrofit instance. No
 * orchestrator-owned `di/AppModule.kt` edit is needed.
 */
@Module
@InstallIn(SingletonComponent::class)
object ProgressApiModule {

    @Provides
    @Singleton
    fun provideProgressApi(retrofit: Retrofit): ProgressApi =
        retrofit.create(ProgressApi::class.java)
}