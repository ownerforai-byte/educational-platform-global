package com.ravikisan.platform.compose.data.repository

import android.content.Context
import com.ravikisan.platform.compose.data.api.RnApi
import com.ravikisan.platform.compose.data.api.UserStatePutRequest
import com.ravikisan.platform.compose.data.db.FieldCipher
import com.ravikisan.platform.compose.data.session.SessionStore
import kotlinx.coroutines.CancellationException
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonElement

/**
 * Unified offline-first cloud sync client for `/api/user-state/{namespace}`
 * (backed by Cloudflare R2 + Supabase).
 *
 * When a write happens offline or fails transiently, `pushJson(..., context)`
 * persists the latest payload in an account-scoped queue (`rn_user_state_queue`)
 * and flushes pending items automatically via `flushPending(...)`.
 */
object UserStateSyncClient {
    private const val PREFS = "rn_user_state_queue"
    private val json = Json { ignoreUnknownKeys = true }
    private val cipher by lazy { FieldCipher() }

    private suspend fun authHeader(session: SessionStore): String? {
        val token = com.ravikisan.platform.compose.core.network.FreshTokenResolver
            .resolveAsync(session)
            ?.trim()
            ?.takeIf { it.isNotEmpty() }
            ?: return null
        return "Bearer $token"
    }

    private fun queueKey(session: SessionStore, namespace: String): String? {
        val uid = session.getUser()?.id?.trim()?.takeIf { it.isNotEmpty() } ?: return null
        return "u:$uid:$namespace"
    }

    private fun prefs(context: Context) =
        context.applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

    private fun enqueue(context: Context?, session: SessionStore, namespace: String, payload: JsonElement) {
        if (context == null) return
        val key = queueKey(session, namespace) ?: return
        runCatching {
            val sealed = cipher.seal(payload.toString())
            prefs(context).edit().putString(key, sealed).apply()
        }
    }

    private fun dequeue(context: Context?, session: SessionStore, namespace: String) {
        if (context == null) return
        val key = queueKey(session, namespace) ?: return
        runCatching {
            prefs(context).edit().remove(key).apply()
        }
    }

    suspend fun flushPending(
        context: Context?,
        api: RnApi?,
        session: SessionStore,
    ) {
        if (context == null || api == null) return
        val auth = authHeader(session) ?: return
        val uid = session.getUser()?.id?.trim()?.takeIf { it.isNotEmpty() } ?: return
        val prefix = "u:$uid:"
        val pending = runCatching { prefs(context).all }.getOrNull() ?: return
        for ((k, v) in pending) {
            if (!k.startsWith(prefix)) continue
            val raw = v as? String ?: continue
            val plain = if (raw.startsWith("enc:v1:")) {
                runCatching { cipher.open(raw) }.getOrNull() ?: continue
            } else {
                raw
            }
            val ns = k.removePrefix(prefix)
            val element = runCatching { json.parseToJsonElement(plain) }.getOrNull() ?: continue
            val ok = try {
                api.putUserState(
                    namespace = ns,
                    body = UserStatePutRequest(payload = element),
                    authorization = auth,
                ).isSuccessful
            } catch (cancelled: CancellationException) {
                throw cancelled
            } catch (_: Exception) {
                false
            }
            if (ok) {
                runCatching { prefs(context).edit().remove(k).apply() }
            }
        }
    }

    suspend fun pullJsonObject(
        api: RnApi?,
        session: SessionStore,
        namespace: String,
    ): Pair<kotlinx.serialization.json.JsonObject?, Int?> {
        if (api == null) return null to null
        val auth = authHeader(session) ?: return null to null
        return try {
            val res = api.getUserState(namespace = namespace, authorization = auth)
            if (!res.isSuccessful) return null to null
            val body = res.body() ?: return null to null
            val payload = body.data?.payload ?: body.payload
            val version = body.data?.version ?: body.version
            (payload as? kotlinx.serialization.json.JsonObject) to version
        } catch (cancelled: CancellationException) {
            throw cancelled
        } catch (_: Exception) {
            null to null
        }
    }

    suspend fun pullArray(
        api: RnApi?,
        session: SessionStore,
        namespace: String,
    ): Pair<JsonArray?, Int?> {
        if (api == null) return null to null
        val auth = authHeader(session) ?: return null to null
        return try {
            val res = api.getUserState(namespace = namespace, authorization = auth)
            if (!res.isSuccessful) return null to null
            val body = res.body() ?: return null to null
            val payload = body.data?.payload ?: body.payload
            val version = body.data?.version ?: body.version
            (payload as? JsonArray) to version
        } catch (cancelled: CancellationException) {
            throw cancelled
        } catch (_: Exception) {
            null to null
        }
    }

    suspend fun pushJson(
        api: RnApi?,
        session: SessionStore,
        namespace: String,
        payload: JsonElement,
        baseVersion: Int? = null,
        context: Context? = null,
    ): Boolean {
        if (api == null) return false
        val auth = authHeader(session) ?: return false
        val ok = try {
            val res = api.putUserState(
                namespace = namespace,
                body = UserStatePutRequest(payload = payload, baseVersion = baseVersion),
                authorization = auth,
            )
            res.isSuccessful
        } catch (cancelled: CancellationException) {
            throw cancelled
        } catch (_: Exception) {
            false
        }
        if (ok) {
            dequeue(context, session, namespace)
        } else {
            enqueue(context, session, namespace, payload)
        }
        return ok
    }

    fun parseArray(raw: String?): JsonArray? {
        if (raw.isNullOrBlank()) return null
        return try {
            json.parseToJsonElement(raw) as? JsonArray
        } catch (_: Exception) {
            null
        }
    }
}
