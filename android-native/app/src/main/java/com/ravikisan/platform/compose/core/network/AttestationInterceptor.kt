package com.ravikisan.platform.compose.core.network

import android.content.Context
import android.os.Build
import android.provider.Settings
import com.ravikisan.platform.compose.core.SecurityContract
import com.ravikisan.platform.compose.core.SignatureGuard
import okhttp3.Interceptor
import okhttp3.Response
import java.security.MessageDigest
import java.util.UUID

/**
 * Adds the identification + attestation headers on every request:
 * - `User-Agent: RavikisanAndroid/<version> (Android <rel>; <model>)` — always.
 * - `X-Rn-Device-Id: and-<hash>` — stable hashed per-device id for cross-device checks.
 * - `X-Rn-Client: android-native` + `X-Rn-Signing-Cert: <sha256>` — only on official
 *   release builds (debug builds omit attestation so local dev works before Play signing,
 *   mirroring legacy `ApiClient.applyOfficialNativeAttestation`).
 */
class AttestationInterceptor(
    private val appContext: Context,
    private val versionName: String,
) : Interceptor {

    private val deviceId: String by lazy { computeDeviceId(appContext) }

    override fun intercept(chain: Interceptor.Chain): Response {
        val request = chain.request()
        val builder = request.newBuilder()
            .header("User-Agent", userAgent(versionName))
            .header(HEADER_DEVICE_ID, deviceId)
        if (request.header("Accept") == null) {
            builder.header("Accept", "application/json")
        }

        if (!com.ravikisan.platform.compose.BuildConfig.DEBUG) {
            val cert = SignatureGuard.getPrimarySigningCertSha256Hex(appContext)
            if (cert != null && SignatureGuard.isOfficialBuild(appContext)) {
                builder.header("X-Rn-Client", SecurityContract.CLIENT_HEADER)
                builder.header(SecurityContract.HEADER_SIGNING_CERT, cert)
            }
        }
        return chain.proceed(builder.build())
    }

    companion object {
        const val HEADER_DEVICE_ID = "X-Rn-Device-Id"
        private const val DEVICE_PREFS = "rn_device_identity"
        private const val DEVICE_UUID_KEY = "device_uuid"

        fun userAgent(versionName: String): String =
            "RavikisanAndroid/$versionName (Android ${Build.VERSION.RELEASE}; ${Build.MODEL})"

        private fun computeDeviceId(context: Context): String {
            val rawId = runCatching {
                Settings.Secure.getString(context.contentResolver, Settings.Secure.ANDROID_ID)
            }.getOrNull()?.trim()?.takeIf { it.isNotEmpty() } ?: fallbackUuid(context)
            val material = "rn-android:$rawId:${Build.MANUFACTURER}:${Build.MODEL}:${Build.DEVICE}"
            val digest = MessageDigest.getInstance("SHA-256").digest(material.toByteArray(Charsets.UTF_8))
            val hex = buildString(digest.size * 2) {
                for (b in digest) append(String.format("%02x", b))
            }
            return "and-${hex.take(32)}"
        }

        private fun fallbackUuid(context: Context): String {
            val prefs = context.getSharedPreferences(DEVICE_PREFS, Context.MODE_PRIVATE)
            val existing = prefs.getString(DEVICE_UUID_KEY, null)?.trim()
            if (!existing.isNullOrEmpty()) return existing
            val generated = UUID.randomUUID().toString()
            prefs.edit().putString(DEVICE_UUID_KEY, generated).apply()
            return generated
        }
    }
}
