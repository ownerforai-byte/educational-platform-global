package com.ravikisan.platform.compose.data.local

import android.content.Context
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json

/**
 * Device-local bookmarks for study units and chapters.
 *
 * The server bookmark system (`/api/bookmarks`) stores rows that reference the
 * `resources` table (a foreign/missing id is rejected with 404), so curriculum
 * units cannot live there without new resources rows. Owner directive
 * 2026-12-08: "render the bookmark icon in each content and save those clicked
 * under bookmark — wire this system". These local bookmarks fill that gap:
 * every content screen can be saved with one tap, listed in the Bookmarks
 * screen ("Saved on this device"), and removed with a second tap.
 */
@Serializable
data class LocalBookmark(
    val id: String,
    val title: String,
    val subtitle: String? = null,
    val savedAt: Long = 0L,
)

object BookmarkStore {
    private const val PREFS = "rn_local_bookmarks"
    private const val KEY = "bookmarks"
    private val json = Json { ignoreUnknownKeys = true }

    private fun prefs(context: Context) =
        context.applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

    private fun read(context: Context): MutableList<LocalBookmark> = try {
        val raw = prefs(context).getString(KEY, null)
        if (raw.isNullOrBlank()) mutableListOf()
        else json.decodeFromString(kotlinx.serialization.builtins.ListSerializer(LocalBookmark.serializer()), raw).toMutableList()
    } catch (_: Exception) {
        mutableListOf()
    }

    private fun write(context: Context, items: List<LocalBookmark>) {
        prefs(context).edit()
            .putString(KEY, json.encodeToString(kotlinx.serialization.builtins.ListSerializer(LocalBookmark.serializer()), items))
            .apply()
    }

    /** Newest first. */
    fun all(context: Context): List<LocalBookmark> =
        read(context).sortedByDescending { it.savedAt }

    fun isSaved(context: Context, id: String): Boolean =
        read(context).any { it.id == id }

    /** Adds or removes; returns the new saved state. */
    fun toggle(context: Context, id: String, title: String, subtitle: String?): Boolean {
        val items = read(context)
        return if (items.any { it.id == id }) {
            write(context, items.filterNot { it.id == id })
            false
        } else {
            items.add(LocalBookmark(id = id, title = title, subtitle = subtitle, savedAt = System.currentTimeMillis()))
            write(context, items)
            true
        }
    }

    fun remove(context: Context, id: String) {
        val items = read(context)
        write(context, items.filterNot { it.id == id })
    }
}
