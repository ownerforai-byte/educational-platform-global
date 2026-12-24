package com.ravikisan.platform.compose.data.local

import android.content.Context
import com.ravikisan.platform.compose.data.db.FieldCipher
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json
import java.time.Instant
import java.util.UUID

/**
 * Study Journal — device cache of the account-backed `journal` store.
 *
 * The durable copy lives in the `user_state` table under the `journal`
 * namespace (migration 013, already deployed), which the website reads and
 * writes through `frontend/lib/journal.ts`. Same arrangement as bookmarks: the
 * device list renders instantly, [JournalSync] pushes and pulls the shared
 * document, and an entry written on the phone shows up on `/journal`.
 *
 * The JSON shape must stay identical to the web `JournalEntry`:
 * `{ id, title, body, topicKey, topicLabel, mood, createdAt, updatedAt }` with
 * ISO-8601 timestamps.
 */
@Serializable
data class JournalEntry(
    val id: String,
    val title: String = "Untitled entry",
    val body: String,
    val topicKey: String? = null,
    val topicLabel: String? = null,
    val mood: String? = null,
    val createdAt: String = "",
    val updatedAt: String = "",
)

object JournalStore {
    private const val PREFS = "rn_journal"
    private const val KEY = "journal"
    private const val MAX_BODY = 40_000
    private const val MAX_ENTRIES = 2000
    private val json = Json { ignoreUnknownKeys = true }
    private val cipher by lazy { FieldCipher() }
    private val serializer = kotlinx.serialization.builtins.ListSerializer(JournalEntry.serializer())

    @Volatile
    private var activeUserId: String? = null

    fun setActiveUser(userId: String?) {
        activeUserId = userId?.trim()?.takeIf { it.isNotEmpty() }
    }

    private fun scopedKey(): String = activeUserId?.let { "$KEY:u:$it" } ?: "$KEY:guest"

    private fun prefs(context: Context) =
        context.applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

    private fun read(context: Context): List<JournalEntry> = try {
        val stored = prefs(context).getString(scopedKey(), null)
        val raw = cipher.openOrLegacyPlaintext(stored)
        if (raw.isNullOrBlank()) emptyList()
        else normalize(json.decodeFromString(serializer, raw))
    } catch (_: Exception) {
        emptyList()
    }

    private fun write(context: Context, items: List<JournalEntry>) {
        val plain = json.encodeToString(serializer, normalize(items))
        runCatching {
            val sealed = cipher.seal(plain)
            prefs(context).edit().putString(scopedKey(), sealed).apply()
        }
    }

    /** Newest updated first, one row per id, bodies bounded. */
    fun normalize(items: List<JournalEntry>): List<JournalEntry> {
        val seen = HashSet<String>()
        val out = ArrayList<JournalEntry>()
        for (item in items) {
            val id = item.id.trim()
            if (id.isEmpty() || !seen.add(id)) continue
            if (item.body.isBlank()) continue
            out.add(item.copy(id = id, body = item.body.take(MAX_BODY)))
        }
        return out.sortedByDescending { it.updatedAt }.take(MAX_ENTRIES)
    }

    fun all(context: Context): List<JournalEntry> = read(context)

    fun forTopic(context: Context, topicKey: String): List<JournalEntry> =
        read(context).filter { it.topicKey == topicKey }

    /** Appends an entry; returns it, or null when the body was blank. */
    fun add(
        context: Context,
        body: String,
        topicKey: String? = null,
        topicLabel: String? = null,
        title: String? = null,
    ): JournalEntry? {
        // NOTE: callers must pass `body` and `title` by name — positional order is
        // body-first, and a positional (context, title, body) call silently swaps them.
        val trimmed = body.trim().take(MAX_BODY)
        if (trimmed.isEmpty()) return null
        val now = Instant.now().toString()
        val entry = JournalEntry(
            id = UUID.randomUUID().toString(),
            title = title?.trim()?.takeIf { it.isNotEmpty() } ?: trimmed.take(60),
            body = trimmed,
            topicKey = topicKey?.trim()?.takeIf { it.isNotEmpty() },
            topicLabel = topicLabel?.trim()?.takeIf { it.isNotEmpty() },
            createdAt = now,
            updatedAt = now,
        )
        write(context, listOf(entry) + read(context))
        return entry
    }

    /**
     * Edits one entry in place. Returns the updated row, or null when the id is
     * gone or the new body is blank (the website's `updateJournalEntry` rule).
     */
    fun update(
        context: Context,
        id: String,
        title: String? = null,
        body: String,
    ): JournalEntry? {
        val trimmed = body.trim().take(MAX_BODY)
        if (trimmed.isEmpty()) return null
        val items = read(context)
        val current = items.firstOrNull { it.id == id } ?: return null
        val newTitle = title?.trim()?.takeIf { it.isNotEmpty() } ?: current.title
        val updated = current.copy(
            title = newTitle,
            body = trimmed,
            updatedAt = Instant.now().toString(),
        )
        write(context, items.map { if (it.id == id) updated else it })
        return updated
    }

    fun delete(context: Context, id: String) {
        write(context, read(context).filterNot { it.id == id })
    }

    fun replaceAll(context: Context, items: List<JournalEntry>) = write(context, items)

    /** Union by id, newest `updatedAt` winning. A deletion is absence. */
    fun merge(local: List<JournalEntry>, remote: List<JournalEntry>): List<JournalEntry> {
        val byId = LinkedHashMap<String, JournalEntry>()
        for (item in remote + local) {
            val existing = byId[item.id]
            if (existing == null || item.updatedAt > existing.updatedAt) byId[item.id] = item
        }
        return normalize(byId.values.toList())
    }
}