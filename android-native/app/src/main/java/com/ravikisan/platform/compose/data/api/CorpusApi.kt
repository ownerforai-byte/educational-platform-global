package com.ravikisan.platform.compose.data.api

import com.ravikisan.platform.compose.core.contract.CorpusEnvelope
import com.ravikisan.platform.compose.core.contract.LessonDto
import com.ravikisan.platform.compose.core.contract.LessonListEnvelope
import retrofit2.Response
import retrofit2.http.GET
import retrofit2.http.Header
import retrofit2.http.Path

interface CorpusApi {
    @GET("api/mobile/corpus/{catalog}")
    suspend fun catalog(
        @Path("catalog") catalog: String,
        @Header("Authorization") authorization: String? = null,
    ): Response<CorpusEnvelope>

    @GET("api/content/lessons")
    suspend fun lessons(
        @Header("Authorization") authorization: String? = null,
    ): Response<LessonListEnvelope>

    @GET("api/content/lessons/{slug}")
    suspend fun lesson(
        @Path("slug") slug: String,
        @Header("Authorization") authorization: String? = null,
    ): Response<LessonDto>
}
