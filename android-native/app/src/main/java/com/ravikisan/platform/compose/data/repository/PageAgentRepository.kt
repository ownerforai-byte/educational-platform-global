package com.ravikisan.platform.compose.data.repository

import com.ravikisan.platform.compose.core.contract.AiErrorBodyDto
import com.ravikisan.platform.compose.core.contract.PageAgentRequestDto
import com.ravikisan.platform.compose.core.contract.PageAgentResponseDto
import com.ravikisan.platform.compose.core.network.FreshTokenResolver
import com.ravikisan.platform.compose.core.network.HttpException
import com.ravikisan.platform.compose.data.api.AiApi
import com.ravikisan.platform.compose.data.session.SessionStore
import kotlinx.coroutines.CancellationException
import kotlinx.serialization.json.Json
import javax.inject.Inject
import javax.inject.Singleton

interface PageAgentRepository {
    suspend fun fetch(request: PageAgentRequestDto): Result<PageAgentResponseDto>
}

@Singleton
class NetworkPageAgentRepository @Inject constructor(
    private val api: AiApi,
    private val sessionStore: SessionStore,
    private val json: Json,
) : PageAgentRepository {

    override suspend fun fetch(request: PageAgentRequestDto): Result<PageAgentResponseDto> {
        return try {
            val token = FreshTokenResolver.resolveAsync(sessionStore)?.takeIf { it.isNotBlank() }
            val authHeader = token?.let { "Bearer $it" }
            val response = api.pageAgent(body = request, authorization = authHeader)
            if (response.isSuccessful) {
                val body = response.body()
                if (body != null) {
                    Result.success(body)
                } else {
                    Result.failure(HttpException(response.code(), "Empty response from AI Page Agent"))
                }
            } else {
                val errorText = response.errorBody()?.string()
                val parsed = errorText?.let {
                    runCatching { json.decodeFromString(AiErrorBodyDto.serializer(), it) }.getOrNull()
                }
                val message = parsed?.message?.takeIf { it.isNotBlank() }
                    ?: parsed?.error?.takeIf { it.isNotBlank() }
                    ?: "AI Page Agent could not load right now (HTTP ${response.code()})."
                Result.failure(HttpException(response.code(), message))
            }
        } catch (cancelled: CancellationException) {
            throw cancelled
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
}
