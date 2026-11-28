package com.ravikisan.platform.compose.data.repository

import com.ravikisan.platform.compose.data.db.CacheDao
import com.ravikisan.platform.compose.data.db.CacheEntry
import com.ravikisan.platform.compose.data.session.AccountScope
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import kotlinx.serialization.json.longOrNull
import kotlinx.serialization.json.put
import javax.inject.Qualifier

/**
 * Offline-cache seam over Room for keyed payload rows in `app_cache`.
 * Production binding is [RoomStudyCache]; tests use in-memory fakes — Room
 * itself needs an Android context and stays off the JVM test path.
 *
 * Keys mirror the backend content-cache keys so a cache row maps 1:1 to the
 * endpoint payload it holds:
 * - `mobile-syllabus:v1`                 → GET /api/mobile/syllabus
 * - `mobile-units:v1:<subjectSlug>`      → GET /api/mobile/units?subject=…
 * - `mobile-notes:v1:<subject|all>`      → GET /api/mobile/notes (first page only)
 * - `r-note:v1:<id>`                     → GET /api/r-notes/:id
 */
interface StudyCache {
    suspend fun get(key: String): CacheEntry?

    suspend fun put(key: String, json: String, updatedAt: Long)

    suspend fun delete(key: String)
}

@Qualifier
@Retention(AnnotationRetention.BINARY)
annotation class AccountScopedCache

/** Room-backed [StudyCache] — one row per payload kind in `app_cache`. */
class RoomStudyCache(
    private val dao: CacheDao,
) : StudyCache {

    override suspend fun get(key: String): CacheEntry? = dao.get(key)

    override suspend fun put(key: String, json: String, updatedAt: Long) {
        dao.put(CacheEntry(key = key, json = json, updatedAt = updatedAt))
    }

    override suspend fun delete(key: String) {
        dao.delete(key)
    }
}

/** Encrypted [StudyCache] for private payloads, isolated by the current account. */
class AccountScopedStudyCache(
    private val personal: PersonalStoreRepository,
    private val scope: AccountScope,
    private val json: Json,
    private val namespacePrefix: String = "mp-",
) : StudyCache {
    private suspend fun namespace(key: String): String {
        val account = scope.current()
        val digest = hash("$account|$key").take(24)
        return "$namespacePrefix${hash(account).take(16)}-${hash(key.take(PREFIX_TAG_CHARS)).take(12)}-$digest"
    }

    suspend fun deletePrefix(keyPrefix: String) {
        val account = scope.current()
        val prefix = "$namespacePrefix${hash(account).take(16)}-${hash(keyPrefix.take(PREFIX_TAG_CHARS)).take(12)}-"
        personal.deleteByPrefix(prefix)
    }

    override suspend fun get(key: String): CacheEntry? {
        val raw = personal.read(namespace(key)) ?: return null
        val obj = runCatching { json.parseToJsonElement(raw).jsonObject }.getOrNull() ?: return null
        val at = obj["at"]?.jsonPrimitive?.longOrNull ?: 0L
        val body = obj["body"]?.toString() ?: return null
        return CacheEntry(key = key, json = body, updatedAt = at)
    }

    override suspend fun put(key: String, json: String, updatedAt: Long) {
        val wrapped = buildJsonObject {
            put("at", updatedAt)
            put("body", this@AccountScopedStudyCache.json.parseToJsonElement(json))
        }
        personal.write(namespace(key), wrapped.toString())
    }

    override suspend fun delete(key: String) {
        personal.delete(namespace(key))
    }

    private companion object {
        const val PREFIX_TAG_CHARS = 24

        fun hash(value: String): String = java.security.MessageDigest.getInstance("SHA-256")
            .digest(value.toByteArray(Charsets.UTF_8))
            .joinToString("") { "%02x".format(it) }
    }
}
