package com.ravikisan.platform.compose.data.local

import android.content.Context
import com.ravikisan.platform.compose.data.api.RnApi
import com.ravikisan.platform.compose.data.api.UserStatePutRequest
import com.ravikisan.platform.compose.data.session.SessionStore
import kotlinx.coroutines.CancellationException
import kotlinx.serialization.builtins.ListSerializer
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonNull
import javax.inject.Inject
import javax.inject.Singleton

/**
 * Pushes and pulls the shared `journal` document.
 *
 * The website reads and writes the SAME `user_state` row
 * (`frontend/lib/journal.ts` → namespace `journal`), so an entry written in the
 * app appears on `/journal` and the other way round.
 *
 * Best-effort like every other sync in the app: a network problem leaves the
 * device entries untouched and usable.
 */
@Singleton
class JournalSync @Inject constructor(
    private val api: RnApi,
    private val session: SessionStore,
    private val json: Json = Json { ignoreUnknownKeys = true },
) {
    private val serializer = ListSerializer(JournalEntry.serializer())

    private fun bearer(): String? = session.getAccessToken()?.let { "Bearer $it" }

    /** Pull, merge, persist, and push back when the merge added anything. */
    suspend fun sync(context: Context): List<JournalEntry> {
        val local = JournalStore.all(context)
        val token = bearer() ?: return local

        val remote = try {
            val response = api.getUserState(NAMESPACE, token)
            if (!response.isSuccessful) return local
            val body = response.body()
            val payload = body?.data?.payload ?: body?.payload
            if (payload == null || payload is JsonNull) emptyList()
            else json.decodeFromJsonElement(serializer, payload)
        } catch (e: CancellationException) {
            throw e
        } catch (_: Exception) {
            return local
        }

        val merged = JournalStore.merge(local, remote)
        JournalStore.replaceAll(context, merged)
        if (merged.size != remote.size) push(context, merged, token)
        return merged
    }

    /** Best-effort push after a local write. Never throws. */
    suspend fun push(context: Context, items: List<JournalEntry> = JournalStore.all(context)) {
        val token = bearer() ?: return
        push(context, items, token)
    }

    private suspend fun push(context: Context, items: List<JournalEntry>, token: String) {
        try {
            api.putUserState(
                NAMESPACE,
                UserStatePutRequest(
                    payload = json.encodeToJsonElement(serializer, items) as JsonArray,
                    baseVersion = null,
                ),
                token,
            )
        } catch (e: CancellationException) {
            throw e
        } catch (_: Exception) {
            // Offline: the device entry is already saved and pushes next sync.
        }
    }

    companion object {
        /** Must match `JOURNAL_NAMESPACE` in frontend/lib/journal.ts. */
        const val NAMESPACE = "journal"
    }
}