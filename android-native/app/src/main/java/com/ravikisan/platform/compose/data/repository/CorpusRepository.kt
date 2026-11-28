package com.ravikisan.platform.compose.data.repository

import com.ravikisan.platform.compose.data.api.CorpusApi
import com.ravikisan.platform.compose.data.session.SessionStore
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonElement
import javax.inject.Inject

class CorpusRepository @Inject constructor(
    private val api: CorpusApi,
    private val cache: StudyCache,
    private val session: SessionStore,
    private val json: Json,
) {
    sealed class Result {
        data class Fresh(val data: JsonElement) : Result()
        data class Cached(val data: JsonElement, val ageMs: Long) : Result()
        data class Unavailable(val message: String) : Result()
    }

    suspend fun load(catalog: String): Result {
        val key = "mobile-corpus:v1:$catalog"
        val token = session.getAccessToken()
        val response = runCatching {
            api.catalog(catalog, token?.let { "Bearer $it" })
        }.getOrNull()
        if (response?.isSuccessful == true) {
            val envelope = response.body()
            val data = envelope?.takeIf { it.ok }?.data
            if (data != null) {
                val raw = withContext(Dispatchers.Default) { json.encodeToString(JsonElement.serializer(), data) }
                cache.put(key, raw, System.currentTimeMillis())
                return Result.Fresh(data)
            }
        }
        if (response?.code() == 401) return Result.Unavailable("Sign in to open this library")
        if (response?.code() == 403) return Result.Unavailable("Your plan does not include this library")
        val entry = runCatching { cache.get(key) }.getOrNull()
        val cached = entry?.json?.takeIf { it.isNotBlank() }?.let { raw ->
            runCatching { json.parseToJsonElement(raw) }.getOrNull()
        }
        return if (cached != null) {
            Result.Cached(cached, System.currentTimeMillis() - (entry?.updatedAt ?: 0L))
        } else {
            Result.Unavailable("Couldn't reach the server and no saved copy is available")
        }
    }

    companion object {
        fun envelopeData(value: JsonElement): JsonElement? =
            (value as? kotlinx.serialization.json.JsonObject)?.get("data")
    }
}
