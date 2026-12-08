package com.ravikisan.platform.compose.data.local

import android.content.Context
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json

/**
 * Device-local study journal (owner 2026-12-08: "add the working journal
 * section — no redirect there").
 *
 * The web journal page is still a placeholder, so the app carries its own
 * private journal: entries live on this device only (SharedPreferences JSON,
 * same pattern as [BookmarkStore]) with full add / edit / delete. No account
 * sync until the website grows a journal data model.
 */
@Serializable
data class LocalJournalEntry(
    val id: String,
    val title: String = "",
    val body: String,
    val createdAt: Long = 0L,
    val updatedAt: Long = 0L,
)

object JournalStore {
    private const val PREFS = "rn_local_journal"
    private const val KEY = "entries"
    private val json = Json { ignoreUnknownKeys = true }

    private fun prefs(context: Context) =
        context.applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

    private fun read(context: Context): MutableList<LocalJournalEntry> = try {
        val raw = prefs(context).getString(KEY, null)
        if (raw.isNullOrBlank()) mutableListOf()
        else json.decodeFromString(
            kotlinx.serialization.builtins.ListSerializer(LocalJournalEntry.serializer()),
            raw,
        ).toMutableList()
    } catch (_: Exception) {
        mutableListOf()
    }

    private fun write(context: Context, items: List<LocalJournalEntry>) {
        prefs(context).edit()
            .putString(
                KEY,
                json.encodeToString(
                    kotlinx.serialization.builtins.ListSerializer(LocalJournalEntry.serializer()),
                    items,
                ),
            )
            .apply()
    }

    /** Newest entry first. */
    fun all(context: Context): List<LocalJournalEntry> =
        read(context).sortedByDescending { it.createdAt }

    fun count(context: Context): Int = read(context).size

    fun add(context: Context, title: String, body: String): LocalJournalEntry {
        val now = System.currentTimeMillis()
        val entry = LocalJournalEntry(
            id = "j-$now-${(0..9999).random()}",
            title = title.trim(),
            body = body.trim(),
            createdAt = now,
            updatedAt = now,
        )
        val items = read(context)
        items.add(entry)
        write(context, items)
        return entry
    }

    fun update(context: Context, id: String, title: String, body: String) {
        val items = read(context)
        val idx = items.indexOfFirst { it.id == id }
        if (idx >= 0) {
            items[idx] = items[idx].copy(title = title.trim(), body = body.trim(), updatedAt = System.currentTimeMillis())
            write(context, items)
        }
    }

    fun delete(context: Context, id: String) {
        val items = read(context)
        write(context, items.filterNot { it.id == id })
    }
}
