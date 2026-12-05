package com.ravikisan.platform.compose.core.network

import com.ravikisan.platform.compose.core.SecurityContract
import com.ravikisan.platform.compose.data.session.SessionStore
import okhttp3.Interceptor
import okhttp3.Response

/**
 * Attaches a fresh `Authorization: Bearer <token>` on same-origin API requests
 * and automatically retries once on HTTP 401 by force-refreshing the Firebase
 * ID token when the 1-hour JWT expired mid-session.
 */
class SessionAuthInterceptor(
    private val sessionStore: SessionStore,
) : Interceptor {

    override fun intercept(chain: Interceptor.Chain): Response {
        val original = chain.request()
        val host = original.url.host
        if (!host.equals(SecurityContract.API_HOST, ignoreCase = true)) {
            return chain.proceed(original)
        }

        val freshToken = FreshTokenResolver.resolveBlockingOffMain(sessionStore, forceRefresh = false)
        val initialRequest = when {
            freshToken != null -> original.newBuilder()
                .header("Authorization", "Bearer $freshToken")
                .build()
            else -> original
        }

        val response = chain.proceed(initialRequest)
        if (response.code != 401 || original.url.encodedPath.startsWith("/api/auth/login")) {
            return response
        }

        val forcedToken = try {
            FreshTokenResolver.resolveBlockingOffMain(sessionStore, forceRefresh = true)
        } catch (t: Throwable) {
            response.close()
            throw t
        }
        if (forcedToken.isNullOrBlank() || forcedToken == freshToken) {
            return response
        }

        response.close()
        val retried = original.newBuilder()
            .header("Authorization", "Bearer $forcedToken")
            .build()
        return chain.proceed(retried)
    }
}
