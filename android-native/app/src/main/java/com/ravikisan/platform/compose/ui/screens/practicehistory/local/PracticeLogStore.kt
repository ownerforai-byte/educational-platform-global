package com.ravikisan.platform.compose.ui.screens.practicehistory.local

import com.ravikisan.platform.compose.data.repository.PersonalStoreRepository
import com.ravikisan.platform.compose.data.session.AccountScope
import com.ravikisan.platform.compose.data.session.scopedNamespace
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import kotlinx.coroutines.CancellationException
import javax.inject.Inject
import javax.inject.Singleton
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.jsonPrimitive

/**
 * Device practice log — Kotlin port of `frontend/features/practice/history.ts`
 * (`neb-practice-log:v1`). The website's /practice/history page reads THIS
 * device log (not /api/practice-history, which logs textbook-solution
 * attempts — a different surface); completed sets mirror to quiz history via
 * `POST /api/mobile/progress/quiz-history` exactly like `finishPracticeSet`.
 *
 * Rules ported verbatim: newest first, dedupe by id, 80-attempt cap,
 * junk-tolerant parse (only rows with string `id` + `createdAt` survive).
 * The record is account-scoped in the encrypted personal store.
 */

@Serializable
data class PracticeReviewItem(
    val id: String,
    val prompt: String = "",
    val topic: String = "",
    val chosen: String = "",
    val answer: String = "",
    val correct: Boolean = false,
    val explanation: String = "",
)

@Serializable
data class PracticeAttempt(
    val id: String,
    val createdAt: String,
    /** `mcq` | `writing`. */
    val mode: String = "mcq",
    val subjectSlug: String = "",
    val subjectLabel: String = "",
    val classSlug: String? = null,
    val topic: String? = null,
    val difficulty: String? = null,
    val timed: Boolean = false,
    val seconds: Int = 0,
    val answered: Int = 0,
    val correct: Int = 0,
    val scorePct: Int = 0,
    val xp: Int = 0,
    val review: List<PracticeReviewItem> = emptyList(),
)

const val MAX_PRACTICE_ATTEMPTS = 80

private val logJson = Json { ignoreUnknownKeys = true; explicitNulls = false }

/** Website `listPracticeAttempts()` — junk-tolerant, never throws. */
fun parsePracticeLog(raw: String?): List<PracticeAttempt> {
    if (raw.isNullOrBlank()) return emptyList()
    val array = runCatching { logJson.parseToJsonElement(raw) }.getOrNull() as? JsonArray
        ?: return emptyList()
    return array.mapNotNull { element ->
        val obj = element as? kotlinx.serialization.json.JsonObject ?: return@mapNotNull null
        val id = obj["id"]?.jsonPrimitive?.takeIf { it.isString }?.content ?: return@mapNotNull null
        val createdAt = obj["createdAt"]?.jsonPrimitive?.takeIf { it.isString }?.content ?: return@mapNotNull null
        if (id.isEmpty() || createdAt.isEmpty()) return@mapNotNull null
        runCatching { logJson.decodeFromString(PracticeAttempt.serializer(), obj.toString()) }.getOrNull()
    }
}

/** Website `recordPracticeAttempt()` — dedupe by id, newest first, cap 80. */
fun recordAttemptRaw(raw: String?, attempt: PracticeAttempt): String {
    val next = (listOf(attempt) + parsePracticeLog(raw).filter { it.id != attempt.id })
        .take(MAX_PRACTICE_ATTEMPTS)
    return logJson.encodeToString(
        kotlinx.serialization.builtins.ListSerializer(PracticeAttempt.serializer()),
        next,
    )
}

/** Website `getPracticeAttempt(id)`. */
fun findPracticeAttempt(raw: String?, id: String): PracticeAttempt? =
    parsePracticeLog(raw).firstOrNull { it.id == id }

/** Device-local seam (GoalsStore pattern); tests use [FakePracticeLogStore]. */
interface PracticeLogStore {
    suspend fun readRaw(): String?
    suspend fun writeRaw(raw: String?): Boolean
}

@Serializable
private data class PracticeLogManifest(
    val version: Int,
    val digest: String,
    val bytes: Long,
    val chunks: Int,
)

class PersonalPracticeLogStore @Inject constructor(
    private val personal: PersonalStoreRepository,
    private val scope: AccountScope,
) : PracticeLogStore {
    override suspend fun readRaw(): String? {
        return try {
            val namespace = scopedNamespace(NAMESPACE, scope.current())
            val stored = personal.read(namespace) ?: return null
            if (stored.trimStart().startsWith("[")) return stored
            val manifest = runCatching {
                logJson.decodeFromString(PracticeLogManifest.serializer(), stored)
            }.getOrNull() ?: return null
            if (manifest.version != VERSION || manifest.chunks < 1) return null
            val joined = StringBuilder()
            repeat(manifest.chunks) { index ->
                val chunk = personal.read(chunkNamespace(namespace, manifest.digest, index)) ?: return null
                joined.append(chunk)
            }
            val raw = joined.toString()
            val bytes = raw.toByteArray(Charsets.UTF_8)
            if (bytes.size.toLong() != manifest.bytes || sha256(bytes) != manifest.digest) return null
            raw
        } catch (cancelled: CancellationException) {
            throw cancelled
        } catch (_: Exception) {
            null
        }
    }

    override suspend fun writeRaw(raw: String?): Boolean {
        return try {
            val namespace = scopedNamespace(NAMESPACE, scope.current())
            val previous = readManifest(personal.read(namespace))
            if (raw == null) {
                personal.delete(namespace)
                previous?.let { deleteGenerationBestEffort(namespace, it.digest) }
                return true
            }
            val bytes = raw.toByteArray(Charsets.UTF_8)
            val digest = sha256(bytes)
            val chunks = splitUtf8(bytes)
            chunks.forEachIndexed { index, chunk ->
                personal.write(chunkNamespace(namespace, digest, index), chunk)
            }
            personal.write(
                namespace,
                logJson.encodeToString(
                    PracticeLogManifest.serializer(),
                    PracticeLogManifest(VERSION, digest, bytes.size.toLong(), chunks.size),
                ),
            )
            if (previous != null && previous.digest != digest) {
                deleteGenerationBestEffort(namespace, previous.digest)
            }
            true
        } catch (cancelled: CancellationException) {
            throw cancelled
        } catch (_: Exception) {
            false
        }
    }

    private fun readManifest(stored: String?): PracticeLogManifest? {
        if (stored.isNullOrBlank() || stored.trimStart().startsWith("[")) return null
        return runCatching { logJson.decodeFromString(PracticeLogManifest.serializer(), stored) }.getOrNull()
    }

    private suspend fun deleteGenerationBestEffort(namespace: String, digest: String) {
        try {
            personal.deleteByPrefix(chunkPrefix(namespace, digest))
        } catch (cancelled: CancellationException) {
            throw cancelled
        } catch (_: Exception) {
            // Orphaned chunks are unreachable after the new manifest commits.
        }
    }

    private fun splitUtf8(bytes: ByteArray): List<String> {
        if (bytes.isEmpty()) return listOf("")
        val chunks = ArrayList<String>()
        var start = 0
        while (start < bytes.size) {
            var end = minOf(start + CHUNK_BYTES, bytes.size)
            if (end < bytes.size) {
                while (end > start && (bytes[end].toInt() and 0xC0) == 0x80) end--
            }
            chunks += String(bytes, start, end - start, Charsets.UTF_8)
            start = end
        }
        return chunks
    }

    private fun chunkPrefix(namespace: String, digest: String): String =
        "$CHUNK_NAMESPACE-${sha256(namespace.toByteArray(Charsets.UTF_8)).take(20)}-${digest.take(12)}-"

    private fun chunkNamespace(namespace: String, digest: String, index: Int): String =
        chunkPrefix(namespace, digest) + index

    private fun sha256(bytes: ByteArray): String = java.security.MessageDigest.getInstance("SHA-256")
        .digest(bytes)
        .joinToString("") { "%02x".format(it) }

    private companion object {
        const val NAMESPACE = "neb-practice-log-v1"
        const val VERSION = 2
        const val CHUNK_BYTES = 240 * 1024
        const val CHUNK_NAMESPACE = "neb-practice-log-v1-c2"
    }
}

class FakePracticeLogStore(initialRaw: String? = null) : PracticeLogStore {
    var raw: String? = initialRaw
    var writes = 0

    override suspend fun readRaw(): String? = raw

    override suspend fun writeRaw(newRaw: String?): Boolean {
        raw = newRaw
        writes++
        return true
    }
}

/**
 * Feature-owned Hilt wiring. The scored practice runner records finished sets
 * through [PracticeLogStore] and mirrors them through `ProgressRepository`.
 */
@Module
@InstallIn(SingletonComponent::class)
object PracticeLogStoreModule {

    @Provides
    @Singleton
    fun providePracticeLogStore(
        personal: PersonalStoreRepository,
        scope: AccountScope,
    ): PracticeLogStore = PersonalPracticeLogStore(personal, scope)
}