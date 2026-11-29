package com.ravikisan.platform.compose.core.network

import com.ravikisan.platform.compose.core.SecurityContract
import okhttp3.Interceptor
import okhttp3.Response

/**
 * Route auth endpoints to auth.harindrasah.com.np while keeping other APIs on harindrasah.com.np
 */
class AuthDomainInterceptor : Interceptor {
    override fun intercept(chain: Interceptor.Chain): Response {
        var request = chain.request()
        val url = request.url

        // Route auth endpoints to auth domain
        if (url.pathSegments.getOrNull(1) == "auth") {
            val newUrl = url.newBuilder()
                .host(SecurityContract.AUTH_DOMAIN)
                .build()
            request = request.newBuilder().url(newUrl).build()
        }

        return chain.proceed(request)
    }
}
