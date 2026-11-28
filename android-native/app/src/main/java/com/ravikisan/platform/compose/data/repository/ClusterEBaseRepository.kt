package com.ravikisan.platform.compose.data.repository

import kotlinx.coroutines.CancellationException
import kotlinx.serialization.KSerializer
import kotlinx.serialization.json.Json
import retrofit2.Response

/**
 * Shared offline-tolerance engine for the Wave 3 cluster E repositories.
 *
 * Contract (identical to SyllabusRepository / Wave2Repository):
 *  - online fresh fetch → return it + write the account-scoped cache;
 *  - network/5xx failure → serve the cache (stale-but-usable);
 *  - 401/403 → never expose a cached private payload;
 *  - cold start with no cache → [Result.failure] with a displayable message.
 *
 * Auth gating is the caller's job (a signed-out caller returns a sign-in
 * failure before reaching here); this engine only does fetch → cache → fallback.
 * Non-reified generics + an explicit [KSerializer] keep it a plain open class
 * (no public-inline/private-member conflict), so each family repo stays small.
 */
abstract class ClusterEBaseRepository(
    protected val cache: StudyCache,
    protected val json: Json,
) {

    protected suspend fun <D> fetchCached(
        cacheKey: String,
        serializer: KSerializer<D>,
        call: suspend () -> Response<out Any>,
        extract: (Any?) -> D?,
    ): Result<D> {
        return try {
            val response = call()
            if (response.isSuccessful) {
                val data = extract(response.body())
                if (data != null) {
                    try {
                        cache.put(cacheKey, json.encodeToString(serializer, data), System.currentTimeMillis())
                    } catch (e: CancellationException) {
                        throw e
                    } catch (_: Exception) {
                        // cache write failure is non-fatal — the fresh payload still returns
                    }
                    Result.success(data)
                } else {
                    readCache(cacheKey, serializer)
                }
            } else if (response.code() == 401 || response.code() == 403) {
                Result.failure(Exception(if (response.code() == 401) "Sign in to continue." else "Access denied."))
            } else {
                readCache(cacheKey, serializer)
            }
        } catch (e: CancellationException) {
            throw e
        } catch (_: Exception) {
            readCache(cacheKey, serializer)
        }
    }

    protected suspend fun <D> readCache(cacheKey: String, serializer: KSerializer<D>): Result<D> {
        return try {
            val cached = cache.get(cacheKey)
            if (cached != null && cached.json.isNotBlank()) {
                Result.success(json.decodeFromString(serializer, cached.json))
            } else {
                Result.failure(Exception("Unavailable"))
            }
        } catch (e: CancellationException) {
            throw e
        } catch (_: Exception) {
            Result.failure(Exception("Unavailable"))
        }
    }

    protected fun bearer(token: String?): String? = token?.let { "Bearer $it" }
}