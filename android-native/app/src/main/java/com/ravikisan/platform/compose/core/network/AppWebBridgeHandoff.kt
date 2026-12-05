package com.ravikisan.platform.compose.core.network

import android.content.Context
import com.ravikisan.platform.compose.BuildConfig
import com.ravikisan.platform.compose.data.session.SessionManager
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.coroutines.withTimeoutOrNull
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONObject
import java.util.concurrent.TimeUnit

/**
 * Mints a short-lived, single-use authenticated handoff URL when opening a
 * website destination in an external browser / Custom Tab from the native app,
 * so the user arrives logged in with their real plan and zero paywall.
 */
object AppWebBridgeHandoff {

    private val client: OkHttpClient by lazy {
        OkHttpClient.Builder()
            .connectTimeout(2500, TimeUnit.MILLISECONDS)
            .readTimeout(2500, TimeUnit.MILLISECONDS)
            .writeTimeout(2500, TimeUnit.MILLISECONDS)
            .build()
    }

    suspend fun buildAuthenticatedWebUrl(context: Context, path: String): String {
        val base = BuildConfig.API_BASE.trimEnd('/')
        val safePath = sanitizePath(path)
        val directUrl = "$base$safePath"

        val store = SessionManager(context.applicationContext)
        val token = withTimeoutOrNull(2500L) {
            FreshTokenResolver.resolveAsync(store, forceRefresh = false)
        } ?: store.getAccessToken()

        if (token.isNullOrBlank()) return directUrl

        return withContext(Dispatchers.IO) {
            runCatching {
                val payload = JSONObject().put("next", safePath).toString()
                val req = Request.Builder()
                    .url("$base/api/auth/app-bridge-token")
                    .header("Authorization", "Bearer $token")
                    .post(payload.toRequestBody("application/json; charset=utf-8".toMediaType()))
                    .build()
                client.newCall(req).execute().use { res ->
                    if (!res.isSuccessful) return@runCatching directUrl
                    val bodyStr = res.body?.string().orEmpty()
                    val bridgeUrl = JSONObject(bodyStr).optString("bridgeUrl", "")
                    if (bridgeUrl.startsWith("$base/api/auth/app-bridge")) {
                        bridgeUrl
                    } else {
                        directUrl
                    }
                }
            }.getOrDefault(directUrl)
        }
    }

    internal fun sanitizePath(path: String): String {
        val trimmed = path.trim()
        if (trimmed.isBlank()) return "/home"
        val normalized = if (trimmed.startsWith("/")) trimmed else "/$trimmed"
        if (normalized.startsWith("//") || normalized.contains("://") || normalized.contains("\\")) {
            return "/home"
        }
        return normalized
    }
}
