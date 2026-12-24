package com.ravikisan.platform.compose.data.local

import android.content.Context
import com.ravikisan.platform.compose.data.db.FieldCipher
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json

/**
 * Bookmarks — device cache of the account-backed `bookmarks` store.
 *
 * The durable copy lives in the `user_state` table under the `bookmarks`
 * namespace (migration 013, already deployed), which the website reads and
 * writes through `frontend/lib/bookmarks.ts`. This object is the app's local
 * half of that same list: a save is instant and offline, and
 * `BookmarkSync` pushes/pulls the shared document.
 *
 * Why not `/api/bookmarks`: that controller joins a `resources` table no
 * migration ever created, so saves were rejected and lists came back empty.
 *
 * The JSON shape here must stay identical to the web `BookmarkItem`:
 * `{ id, title, subtitle, href, kind, savedAt }` with `savedAt` an ISO string.
 */
@Serializable
data class LocalBookmark(
    val id: String,
    val title: String,
    val subtitle: String? = null,
    val href: String = "",
    val kind: String = "other",
    val savedAt: String = "",
)

object BookmarkStore {
    private const val PREFS = "rn_local_bookmarks"
    private const val KEY = "bookmarks"
    private val json = Json { ignoreUnknownKeys = true }
    private val cipher by lazy { FieldCipher() }

    @Volatile
    private var activeUserId: String? = null

    fun setActiveUser(userId: String?) {
        activeUserId = userId?.trim()?.takeIf { it.isNotEmpty() }
    }

    private fun scopedKey(): String = activeUserId?.let { "$KEY:u:$it" } ?: "$KEY:guest"

    private fun prefs(context: Context) =
        context.applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

    private fun read(context: Context): MutableList<LocalBookmark> = try {
        val stored = prefs(context).getString(scopedKey(), null)
        val raw = cipher.openOrLegacyPlaintext(stored)
        if (raw.isNullOrBlank()) mutableListOf()
        else json.decodeFromString(
            kotlinx.serialization.builtins.ListSerializer(LocalBookmark.serializer()),
            raw,
        ).toMutableList()
    } catch (_: Exception) {
        mutableListOf()
    }

    private fun write(context: Context, items: List<LocalBookmark>) {
        val plain = json.encodeToString(
            kotlinx.serialization.builtins.ListSerializer(LocalBookmark.serializer()),
            items,
        )
        runCatching {
            val sealed = cipher.seal(plain)
            prefs(context).edit().putString(scopedKey(), sealed).apply()
        }
    }

    /** Newest first. */
    fun all(context: Context): List<LocalBookmark> =
        read(context).sortedByDescending { it.savedAt }

    fun isSaved(context: Context, id: String): Boolean =
        read(context).any { it.id == id }

    /** Adds or removes; returns the new saved state. */
    fun toggle(
        context: Context,
        id: String,
        title: String,
        subtitle: String?,
        href: String = "",
        kind: String = "other",
    ): Boolean {
        val items = read(context)
        return if (items.any { it.id == id }) {
            write(context, items.filterNot { it.id == id })
            false
        } else {
            items.add(
                LocalBookmark(
                    id = id,
                    title = title,
                    subtitle = subtitle,
                    href = href,
                    kind = kind,
                    savedAt = nowIso(),
                ),
            )
            write(context, items)
            true
        }
    }

    fun remove(context: Context, id: String) {
        val items = read(context)
        write(context, items.filterNot { it.id == id })
    }

    /** Replace the whole list (used after a merge with the server copy). */
    fun replaceAll(context: Context, items: List<LocalBookmark>) {
        write(context, items)
    }

    /** Raw JSON list for the sync layer. */
    fun toJson(context: Context): String =
        json.encodeToString(
            kotlinx.serialization.builtins.ListSerializer(LocalBookmark.serializer()),
            read(context),
        )

    /**
     * Merge by id, newest `savedAt` winning. A removal is represented by
     * absence, so an item deleted elsewhere is not resurrected by an older copy.
     */
    fun merge(local: List<LocalBookmark>, remote: List<LocalBookmark>): List<LocalBookmark> {
        val byId = LinkedHashMap<String, LocalBookmark>()
        for (item in remote + local) {
            val existing = byId[item.id]
            if (existing == null || item.savedAt > existing.savedAt) byId[item.id] = item
        }
        return byId.values.sortedByDescending { it.savedAt }
    }

    private fun nowIso(): String =
        java.time.Instant.now().toString()
}
