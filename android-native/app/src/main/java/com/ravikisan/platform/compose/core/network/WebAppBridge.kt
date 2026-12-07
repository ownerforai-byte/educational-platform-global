package com.ravikisan.platform.compose.core.network

import com.ravikisan.platform.compose.BuildConfig
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import java.util.concurrent.TimeUnit

/**
 * Web → app handoff receiver: the mirror of [AppWebBridgeHandoff].
 *
 * The website mints a short-lived, single-use code and opens
 * `rn://app/open?code=VN1.w2a.<exp>.<nonce>.<mac>` (plus / pro / owner links
 * carry this). The code is self-describing, so identification is instant:
 *
 *   1. [parse] reads the version tag, direction, expiry and MAC from the link
 *      alone — no network, no filesystem, no further restriction checks;
 *   2. [redeem] posts the code at `/api/auth/web-app-bridge-code`, where the
 *      backend verifies the signed MAC against its stored record, burns it,
 *      and answers with the destination path and the account's real tier.
 *
 * A verified code is the authorization for that one navigation, so the app
 * skips its tier gate for the destination it names.
 */
object WebAppBridge {

    private const val PREFIX = "VN1"
    private const val DIRECTION_W2A = "w2a"

    private val json = Json { ignoreUnknownKeys = true }

    private val client: OkHttpClient by lazy {
        OkHttpClient.Builder()
            .connectTimeout(2500, TimeUnit.MILLISECONDS)
            .readTimeout(2500, TimeUnit.MILLISECONDS)
            .writeTimeout(2500, TimeUnit.MILLISECONDS)
            .build()
    }

    /** What the link itself proves, before any network call. */
    data class Parsed(
        val direction: String,
        val expiresAt: Long,
        val nonce: String,
        val mac: String,
    ) {
        val isWebToApp: Boolean get() = direction == DIRECTION_W2A
        fun isExpired(now: Long = System.currentTimeMillis()): Boolean = expiresAt <= now
    }

    @Serializable
    private data class RedeemRequest(val code: String)

    @Serializable
    data class Redeemed(val ok: Boolean, val path: String, val tier: String)

    /** "VN1.w2a.<exp36>.<nonce16hex>.<mac24hex>" → [Parsed], or null. */
    fun parse(raw: String?): Parsed? {
        val trimmed = raw?.trim().orEmpty()
        if (trimmed.isEmpty() || trimmed.length > 160) return null
        val parts = trimmed.split('.')
        if (parts.size != 5 || parts[0] != PREFIX) return null
        val expiresAt = parts[2].toLongOrNull(36) ?: return null
        if (!Regex("^[a-f0-9]{16}$").matches(parts[3])) return null
        if (!Regex("^[a-f0-9]{24}$").matches(parts[4])) return null
        return Parsed(parts[1], expiresAt, parts[3], parts[4])
    }

    /**
     * Burns the code at the backend and returns the destination, or null when
     * the code is unknown/expired/forged or the network fails. Never throws.
     */
    suspend fun redeem(code: String): Redeemed? = withContext(Dispatchers.IO) {
        runCatching {
            val base = BuildConfig.API_BASE.trimEnd('/')
            val payload = json.encodeToString(RedeemRequest.serializer(), RedeemRequest(code.trim()))
            val req = Request.Builder()
                .url("$base/api/auth/web-app-bridge-code")
                .post(payload.toRequestBody("application/json; charset=utf-8".toMediaType()))
                .build()
            client.newCall(req).execute().use { res ->
                if (!res.isSuccessful) return@runCatching null
                val body = res.body?.string().orEmpty()
                val out = json.decodeFromString(Redeemed.serializer(), body)
                if (!out.ok || out.path.isBlank()) null else out
            }
        }.getOrNull()
    }
}
