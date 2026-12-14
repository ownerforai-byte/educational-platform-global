package com.ravikisan.platform.compose.data.api

import kotlinx.serialization.Serializable
import okhttp3.ResponseBody
import retrofit2.Response
import retrofit2.http.Body
import retrofit2.http.GET
import retrofit2.http.Header
import retrofit2.http.POST
import retrofit2.http.Query

/**
 * Retrofit surface for the Diagram Hub's two owner-gated endpoints
 * (`backend/src/api/ai/figure.controller.ts`, `image-history.controller.ts`).
 *
 * `figureAgents` answers an NDJSON stream (one JSON object per line), so it
 * returns the raw body; the repository parses the lines.
 */
interface DiagramStudioApi {

    /** `POST /api/ai/figure/agents` { prompt, count } -> NDJSON stream. */
    @POST("api/ai/figure/agents")
    suspend fun figureAgents(
        @Body body: DiagramAgentsRequest,
        @Header("Authorization") authorization: String? = null,
    ): Response<ResponseBody>

    /** `GET /api/ai/image-history?limit=` - the account's saved draws, newest first. */
    @GET("api/ai/image-history")
    suspend fun imageHistory(
        @Query("limit") limit: Int = 60,
        @Header("Authorization") authorization: String? = null,
    ): Response<ImageHistoryResponse>
}

@Serializable
data class DiagramAgentsRequest(
    val prompt: String,
    val count: Int = 7,
)

@Serializable
data class ImageHistoryResponse(
    val items: List<ImageHistoryItem> = emptyList(),
    val migrated: Boolean = false,
)

@Serializable
data class ImageHistoryItem(
    val id: String = "",
    val kind: String = "picture",
    val prompt: String = "",
    val url: String? = null,
    val svg: String? = null,
    val caption: String? = null,
    val archetype: String? = null,
    val engine: String? = null,
    val parts: List<FigurePartDto>? = null,
    val createdAt: String = "",
)

/** One hoverable part of a vector figure: the label and its one-line detail. */
@Serializable
data class FigurePartDto(
    val name: String = "",
    val detail: String = "",
)
