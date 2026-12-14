package com.ravikisan.platform.compose.data.repository

import com.ravikisan.platform.compose.core.network.HttpException
import com.ravikisan.platform.compose.data.api.DiagramAgentsRequest
import com.ravikisan.platform.compose.data.api.DiagramStudioApi
import com.ravikisan.platform.compose.data.api.ImageHistoryItem
import com.ravikisan.platform.compose.data.session.SessionStore
import java.io.IOException
import javax.inject.Inject
import javax.inject.Singleton
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive

/** One event line of `POST /api/ai/figure/agents`. */
sealed interface DiagramStreamEvent {
    data class Diagram(val svg: String, val caption: String, val kind: String?) : DiagramStreamEvent
    data class DiagramFailed(val reason: String) : DiagramStreamEvent
    data class Image(val index: Int, val url: String, val page: String?, val title: String?) : DiagramStreamEvent
    data class Done(val images: Int, val target: Int) : DiagramStreamEvent
    data class Failed(val message: String) : DiagramStreamEvent
}

interface DiagramStudioRepository {
    /** Streams draw + fetch agent events; [onEvent] is called per parsed line. */
    suspend fun drawAgents(prompt: String, count: Int, onEvent: (DiagramStreamEvent) -> Unit): Result<Unit>
    suspend fun history(limit: Int = 60): Result<List<ImageHistoryItem>>
}

@Singleton
class NetworkDiagramStudioRepository @Inject constructor(
    private val api: DiagramStudioApi,
    private val sessionStore: SessionStore,
    private val json: Json,
) : DiagramStudioRepository {

    private fun authHeader(): String? {
        val token = sessionStore.getAccessToken()?.takeIf { it.isNotBlank() } ?: return null
        return "Bearer $token"
    }

    override suspend fun drawAgents(
        prompt: String,
        count: Int,
        onEvent: (DiagramStreamEvent) -> Unit,
    ): Result<Unit> = withContext(Dispatchers.IO) {
        val auth = authHeader() ?: return@withContext Result.failure(HttpException(401, "Please login"))
        try {
            val response = api.figureAgents(DiagramAgentsRequest(prompt = prompt, count = count), authorization = auth)
            if (!response.isSuccessful) {
                return@withContext Result.failure(HttpException(response.code(), response.message()))
            }
            val body = response.body() ?: return@withContext Result.failure(IOException("empty stream"))
            body.use { stream ->
                stream.byteStream().bufferedReader().forEachLine { line ->
                    val event = parseLine(line) ?: return@forEachLine
                    onEvent(event)
                }
            }
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /** One NDJSON line -> event. Unknown or malformed lines are skipped, never fatal. */
    private fun parseLine(line: String): DiagramStreamEvent? {
        val trimmed = line.trim()
        if (trimmed.isEmpty()) return null
        return runCatching {
            val obj = json.parseToJsonElement(trimmed).jsonObject
            fun str(key: String): String? = obj[key]?.jsonPrimitive?.contentOrNullSafe()
            fun int(key: String): Int = obj[key]?.jsonPrimitive?.content?.toIntOrNull() ?: 0
            when (str("type")) {
                "diagram" -> {
                    val svg = str("svg")
                    if (svg != null) DiagramStreamEvent.Diagram(svg, str("caption") ?: "", str("kind"))
                    else DiagramStreamEvent.DiagramFailed(str("reason") ?: "the draw agent returned nothing")
                }
                "image" -> DiagramStreamEvent.Image(int("index"), str("url") ?: return null, str("page"), str("title"))
                "done" -> DiagramStreamEvent.Done(int("images"), int("target"))
                "error" -> DiagramStreamEvent.Failed(str("message") ?: "stream error")
                else -> null
            }
        }.getOrNull()
    }

    override suspend fun history(limit: Int): Result<List<ImageHistoryItem>> = withContext(Dispatchers.IO) {
        val auth = authHeader() ?: return@withContext Result.failure(HttpException(401, "Please login"))
        try {
            val response = api.imageHistory(limit = limit, authorization = auth)
            if (!response.isSuccessful) return@withContext Result.failure(HttpException(response.code(), response.message()))
            Result.success(response.body()?.items ?: emptyList())
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
}

private fun kotlinx.serialization.json.JsonPrimitive.contentOrNullSafe(): String? =
    if (this is kotlinx.serialization.json.JsonNull) null else content
