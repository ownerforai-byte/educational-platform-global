package com.ravikisan.platform.compose.ui.screens.streaks.local

import com.ravikisan.platform.compose.data.repository.PersonalStoreRepository
import com.ravikisan.platform.compose.data.session.AccountScope
import com.ravikisan.platform.compose.data.session.scopedNamespace
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import java.time.LocalDate
import java.time.temporal.ChronoUnit
import javax.inject.Inject
import javax.inject.Singleton
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import kotlinx.serialization.json.put

/**
 * Study streak — Kotlin port of `frontend/lib/streaks/index.ts` (the website
 * keeps it in account-scoped localStorage; nothing is stored server-side).
 *
 * A streak is the number of consecutive calendar days the student checked in;
 * a missed day resets it to 1 on the next check-in. The native record is ONE
 * account-scoped JSON object `{ lastCheckIn, count }` in the encrypted
 * personal store (the website's two `neb-streak:*` keys folded into one
 * record — same values, same rules).
 *
 * Pure functions take the RAW stored JSON + today's ISO date so JVM tests pin
 * the website's exact semantics (corruption healing, same-day idempotence,
 * consecutive-day increment, broken-streak reset, label boundaries).
 */

data class StreakState(
    val count: Int,
    val lastCheckIn: String?,
    val isStreakActive: Boolean,
)

private val streakJson = Json { ignoreUnknownKeys = true }

/** JS `parseInt(raw, 10)` semantics: leading digits, NaN/negative heal to 0. */
internal fun parseStreakCount(raw: String?): Int {
    if (raw == null) return 0
    val match = Regex("^\\s*[+-]?\\d+").find(raw) ?: return 0
    val parsed = match.value.trim().toIntOrNull() ?: return 0
    return if (parsed < 0) 0 else parsed
}

private fun readRecord(raw: String?): Pair<String?, Int> {
    if (raw.isNullOrBlank()) return null to 0
    val obj = runCatching { streakJson.parseToJsonElement(raw).jsonObject }.getOrNull()
        ?: return null to 0
    val last = (obj["lastCheckIn"] as? JsonPrimitive)?.takeIf { it.isString }?.content
    val countRaw = (obj["count"] as? JsonPrimitive)?.content
    return last to parseStreakCount(countRaw)
}

private fun daysBetween(a: String, b: String): Long? = try {
    kotlin.math.abs(ChronoUnit.DAYS.between(LocalDate.parse(a), LocalDate.parse(b)))
} catch (_: Exception) {
    null // website: NaN → never "consecutive", never "active"
}

/** Website `getStreak()` over the stored record. */
fun streakFromRaw(raw: String?, today: String): StreakState {
    val (last, count) = readRecord(raw)
    val between = last?.let { daysBetween(it, today) }
    return StreakState(
        count = count,
        lastCheckIn = last,
        isStreakActive = between != null && between <= 1,
    )
}

/**
 * Website `markCheckIn()`: same day → unchanged; yesterday → +1; else reset
 * to 1. Returns the new state and the raw JSON to persist.
 */
fun markCheckInRaw(raw: String?, today: String): Pair<StreakState, String> {
    val (prev, prevCount) = readRecord(raw)
    val between = prev?.let { daysBetween(it, today) }
    val newCount = when {
        prev == today -> prevCount
        between == 1L -> prevCount + 1
        else -> 1
    }
    val next = buildJsonObject {
        put("lastCheckIn", today)
        put("count", newCount)
    }.toString()
    return streakFromRaw(next, today) to next
}

/** Website `streakLabel()` — verbatim badge strings. */
fun streakLabel(count: Int): String = when {
    count == 0 -> "Start your streak!"
    count == 1 -> "\uD83D\uDD25 Day 1"
    count < 7 -> "\uD83D\uDD25 $count days"
    count < 30 -> "\uD83D\uDD25 $count days — a whole week!"
    else -> "\uD83D\uDD25 $count days — Amazing!"
}

/**
 * Device-local seam (same pattern as `GoalsStore`): production binds
 * [PersonalStreakStore] over the encrypted personal store, account-scoped
 * like the website's `key()`; tests use [FakeStreakStore].
 */
interface StreakStore {
    suspend fun readRaw(): String?
    suspend fun writeRaw(raw: String?): Boolean
}

class PersonalStreakStore @Inject constructor(
    private val personal: PersonalStoreRepository,
    private val scope: AccountScope,
) : StreakStore {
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
        /** Namespace-safe form of the website's `neb-streak:` prefix. */
        const val NAMESPACE = "neb-streak-v1"
    }
}

/** In-memory store for JVM ViewModel tests. */
class FakeStreakStore(initialRaw: String? = null) : StreakStore {
    var raw: String? = initialRaw
    var writes = 0

    override suspend fun readRaw(): String? = raw

    override suspend fun writeRaw(newRaw: String?): Boolean {
        raw = newRaw
        writes++
        return true
    }
}

/** Feature-owned Hilt wiring — no shared `di/AppModule.kt` edit. */
@Module
@InstallIn(SingletonComponent::class)
object StreakStoreModule {

    @Provides
    @Singleton
    fun provideStreakStore(
        personal: PersonalStoreRepository,
        scope: AccountScope,
    ): StreakStore = PersonalStreakStore(personal, scope)
}