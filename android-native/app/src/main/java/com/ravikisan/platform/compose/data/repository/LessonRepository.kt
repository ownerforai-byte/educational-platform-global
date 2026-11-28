package com.ravikisan.platform.compose.data.repository

import com.ravikisan.platform.compose.core.contract.LessonDto
import com.ravikisan.platform.compose.data.api.CorpusApi
import com.ravikisan.platform.compose.data.session.SessionStore
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import javax.inject.Inject

class LessonRepository @Inject constructor(
    private val api: CorpusApi,
    private val cache: StudyCache,
    private val session: SessionStore,
    private val json: Json,
) {
    sealed class Result<out T> {
        data class Fresh<T>(val value: T) : Result<T>()
        data class Cached<T>(val value: T, val ageMs: Long) : Result<T>()
        data class Unavailable(val message: String) : Result<Nothing>()
    }

    private fun auth(): String? = session.getAccessToken()?.let { "Bearer $it" }

    suspend fun list(): Result<List<LessonDto>> = fetch(
        key = "mobile-lessons:v1:list",
        request = { api.lessons(auth()) },
        extract = { it.lessons },
    )

    suspend fun detail(slug: String): Result<LessonDto> = fetch(
        key = "mobile-lessons:v1:$slug",
        request = { api.lesson(slug, auth()) },
        extract = { it },
    )

    private suspend inline fun <reified T, reified R> fetch(
        key: String,
        request: suspend () -> retrofit2.Response<T>,
        extract: (T) -> R?,
    ): Result<R> {
        val response = runCatching { request() }.getOrNull()
        if (response?.isSuccessful == true) {
            val body = response.body()
            if (body != null) {
                extract(body)?.let { value ->
                    cache.put(key, json.encodeToString(value), System.currentTimeMillis())
                    return Result.Fresh(value)
                }
            }
        }
        if (response?.code() == 401) return Result.Unavailable("Sign in to open Lessons")
        if (response?.code() == 403) return Result.Unavailable("Your plan does not include Lessons")
        val entry = runCatching { cache.get(key) }.getOrNull()
        val raw = entry?.json?.takeIf { it.isNotBlank() }
        if (raw != null) {
            runCatching { json.decodeFromString<R>(raw) }.getOrNull()?.let { value ->
                return Result.Cached(value, System.currentTimeMillis() - (entry?.updatedAt ?: 0L))
            }
        }
        return Result.Unavailable("Couldn't reach the server and no saved copy is available")
    }
}
