package com.ravikisan.platform.compose.data.local

import android.content.Context
import com.ravikisan.platform.compose.data.api.RnApi
import com.ravikisan.platform.compose.data.api.UserStatePutRequest
import com.ravikisan.platform.compose.data.session.SessionStore
import kotlinx.coroutines.CancellationException
import kotlinx.serialization.builtins.ListSerializer
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import javax.inject.Inject
import javax.inject.Singleton

/**
 * Pushes and pulls the shared `bookmarks` document.
 *
 * The website reads and writes the SAME `user_state` row
 * (`frontend/lib/bookmarks.ts` → namespace `bookmarks`), so a note saved on the
 * web shows up in the app and the other way round. The JSON shape is the web
 * `BookmarkItem` list, which is exactly what [LocalBookmark] serializes to.
 *
 * Failure policy mirrors the rest of the app's best-effort sync: a network
 * problem leaves the device list untouched and usable; it is never an error
 * the student has to see.
 */
@Singleton
class BookmarkSync @Inject constructor(
    private val api: RnApi,
    private val session: SessionStore,
    private val json: Json = Json { ignoreUnknownKeys = true },
) {
    private val serializer = ListSerializer(LocalBookmark.serializer())

    private fun bearer(): String? = session.getAccessToken()?.let { "Bearer $it" }

    /**
     * Pull the account copy, merge it with this device's list, persist the
     * merged result, and push it back when it differs from the server.
     *
     * Returns the merged list so a screen can render it directly. Returns the
     * device list unchanged when signed out or offline.
     */
    suspend fun sync(context: Context): List<LocalBookmark> {
        val local = BookmarkStore.all(context)
        val token = bearer() ?: return local

        val remote = try {
            val response = api.getUserState(NAMESPACE, token)
            if (!response.isSuccessful) return local
            val body = response.body()
            val payload = body?.data?.payload ?: body?.payload
            if (payload == null || payload is kotlinx.serialization.json.JsonNull) {
                emptyList()
            } else {
                json.decodeFromJsonElement(serializer, payload)
            }
        } catch (e: CancellationException) {
            throw e
        } catch (_: Exception) {
            return local
        }

        val merged = BookmarkStore.merge(local, remote)
        BookmarkStore.replaceAll(context, merged)

        // Push only when the merge actually added something the server lacks.
        if (merged.size != remote.size) {
            push(context, merged, token)
        }
        return merged
    }

    /** Best-effort push after a local save/remove. Never throws. */
    suspend fun push(context: Context, items: List<LocalBookmark> = BookmarkStore.all(context)) {
        val token = bearer() ?: return
        push(context, items, token)
    }

    private suspend fun push(context: Context, items: List<LocalBookmark>, token: String) {
        try {
            api.putUserState(
                NAMESPACE,
                UserStatePutRequest(
                    payload = json.encodeToJsonElement(serializer, items) as JsonArray,
                    // The endpoint treats a stale baseVersion as 409; sending
                    // null means "last writer wins", which is what a bookmark
                    // toggle wants (the merge already resolved by savedAt).
                    baseVersion = null,
                ),
                token,
            )
        } catch (e: CancellationException) {
            throw e
        } catch (_: Exception) {
            // Offline: the device list is already saved and will push next sync.
        }
    }

    companion object {
        /** Must match `BOOKMARKS_NAMESPACE` in frontend/lib/bookmarks.ts. */
        const val NAMESPACE = "bookmarks"
    }
}
