package com.ravikisan.platform.compose.core.update

import android.content.Context
import com.ravikisan.platform.compose.BuildConfig
import com.ravikisan.platform.compose.core.SecurityContract
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.coroutines.withTimeoutOrNull
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json
import okhttp3.OkHttpClient
import okhttp3.Request
import java.util.concurrent.TimeUnit

/**
 * Wire payload of the app-version endpoint.
 *
 * Accepted shapes (both are tolerated; the flat shape is the contract):
 * - flat: `{"latestVersionCode":59,"forceUpdate":false,"downloadUrl":"https://…","message":"…"}`
 * - wrapped mobile convention: `{"ok":true,"data":{ …same fields… }}`
 *   (the `{ ok, data }` envelope every `/api/mobile/<path>` route uses — see
 *   `backend/src/api/mobile/index.ts` and `RnApi`).
 */
@Serializable
data class AndroidVersionInfo(
    val latestVersionCode: Int,
    val forceUpdate: Boolean = false,
    val downloadUrl: String? = null,
    val message: String? = null,
)

/** `{ ok, data }` envelope used by `/api/mobile/<path>` routes. */
@Serializable
data class AndroidVersionEnvelope(
    val ok: Boolean? = null,
    val data: AndroidVersionInfo? = null,
)

/**
 * One-shot, fail-open update check.
 *
 * There is no pre-existing version endpoint in the backend or frontend (no
 * `/api/<version>`, no Firebase Remote Config in this app), so this client
 * targets the next additive member of the existing mobile surface:
 * `GET /api/mobile/android-version` (Retrofit base-url convention:
 * [SecurityContract.API_ORIGIN], same origin the app's Retrofit stack uses).
 * Until the backend serves it, every check 404s and the app proceeds
 * normally — the failure modes below are deliberate, not incidental.
 *
 * FAIL-OPEN contract: any timeout, non-2xx, unparseable body, blank
 * [AndroidVersionInfo.downloadUrl], or `latestVersionCode <= installed`
 * returns `null` (no dialog). Nothing here may crash or block startup; the
 * caller launches it fire-and-forget off the main thread.
 */
class AppUpdateChecker(
    private val installedVersionCode: Int = BuildConfig.VERSION_CODE,
    private val client: OkHttpClient = defaultClient(),
    private val json: Json = Json { ignoreUnknownKeys = true },
) {
    suspend fun checkForUpdate(): AndroidVersionInfo? = withTimeoutOrNull(TIMEOUT_MS) {
        withContext(Dispatchers.IO) {
            runCatching { fetchOnce() }.getOrNull()
        }
    }?.takeIf { info ->
        info.latestVersionCode > installedVersionCode &&
            !info.downloadUrl.isNullOrBlank()
    }

    private fun fetchOnce(): AndroidVersionInfo? {
        val request = Request.Builder()
            .url(VERSION_URL)
            .header("Accept", "application/json")
            .header("User-Agent", "RavikisanAndroid/${BuildConfig.VERSION_NAME}")
            .get()
            .build()
        client.newCall(request).execute().use { response ->
            if (!response.isSuccessful) return null
            val body = response.body ?: return null
            if (body.contentLength() > MAX_BODY_CHARS) return null
            val text = body.string().takeIf { it.isNotBlank() } ?: return null
            if (text.length > MAX_BODY_CHARS) return null
            return parse(text)
        }
    }

    private fun parse(text: String): AndroidVersionInfo? {
        val flat = runCatching { json.decodeFromString<AndroidVersionInfo>(text) }.getOrNull()
        if (flat != null) return flat
        val envelope = runCatching { json.decodeFromString<AndroidVersionEnvelope>(text) }.getOrNull()
        if (envelope?.ok == false) return null
        return envelope?.data
    }

    companion object {
        /**
         * The one obvious place to change the version endpoint. Derived from
         * [SecurityContract.API_ORIGIN] (the Retrofit base origin in
         * `di/AppModule.kt`), following the `/api/mobile/<path>` convention.
         */
        val VERSION_URL: String = "${SecurityContract.API_ORIGIN}/api/mobile/android-version"

        const val TIMEOUT_MS: Long = 5_000L
        private const val MAX_BODY_CHARS: Int = 64_000

        /**
         * Deliberately NOT the shared AppModule OkHttpClient: that stack has
         * 25s/90s timeouts plus a retry interceptor, which would stall a
         * fire-and-forget cold-start check. This endpoint is public (no auth,
         * no attestation needed) and tiny, so it gets short bounds.
         */
        private fun defaultClient(): OkHttpClient = OkHttpClient.Builder()
            .connectTimeout(3, TimeUnit.SECONDS)
            .readTimeout(4, TimeUnit.SECONDS)
            .callTimeout(5, TimeUnit.SECONDS)
            .build()
    }
}

/**
 * Per-version "Later" dismissal, SharedPreferences-backed — the pattern used
 * by `data/local/WelcomeIntroStore` and `ThemePreference` (this app has no
 * DataStore dependency). Only the dismissed versionCode is stored, so a
 * newer `latestVersionCode` re-prompts automatically.
 */
object AppUpdateStore {

    private const val PREFS = "rn_app_update"
    private const val KEY_DISMISSED_VERSION_CODE = "dismissed_version_code"

    private fun prefs(context: Context) =
        context.applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

    /** Version the user tapped "Later" on, or 0 if never dismissed. */
    fun dismissedVersionCode(context: Context): Int =
        runCatching { prefs(context).getInt(KEY_DISMISSED_VERSION_CODE, 0) }.getOrDefault(0)

    /** Remember that [versionCode] was dismissed via "Later". */
    fun dismiss(context: Context, versionCode: Int) {
        runCatching {
            prefs(context).edit().putInt(KEY_DISMISSED_VERSION_CODE, versionCode).apply()
        }
    }
}
