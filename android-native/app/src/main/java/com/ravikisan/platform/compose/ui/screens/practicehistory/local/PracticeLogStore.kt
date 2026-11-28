package com.ravikisan.platform.compose.ui.screens.practicehistory.local

import com.ravikisan.platform.compose.data.repository.PersonalStoreRepository
import com.ravikisan.platform.compose.data.session.AccountScope
import com.ravikisan.platform.compose.data.session.scopedNamespace
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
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

class PersonalPracticeLogStore @Inject constructor(
    private val personal: PersonalStoreRepository,
    private val scope: AccountScope,
) : PracticeLogStore {
    override suspend fun readRaw(): String? =
        runCatching { personal.read(scopedNamespace(NAMESPACE, scope.current())) }.getOrNull()

    override suspend fun writeRaw(raw: String?): Boolean = try {
        val ns = scopedNamespace(NAMESPACE, scope.current())
        if (raw == null) personal.delete(ns) else personal.write(ns, raw)
        true
    } catch (_: Exception) {
        false
    }

    companion object {
        const val NAMESPACE = "neb-practice-log-v1"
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