package com.ravikisan.platform.compose.core.network

import com.ravikisan.platform.compose.core.error.AppErrorBus
import okhttp3.Interceptor
import okhttp3.Response
import java.io.IOException

/**
 * OkHttp interceptor that automatically reports DNS/socket/timeout exceptions
 * and HTTP 401/402/429/5xx responses to [AppErrorBus], and clears transient
 * errors automatically as soon as any HTTP 2xx succeeds.
 */
class GlobalErrorInterceptor : Interceptor {
    override fun intercept(chain: Interceptor.Chain): Response {
        val request = chain.request()
        val response = try {
            chain.proceed(request)
        } catch (io: IOException) {
            AppErrorBus.reportNetworkException(io)
            throw io
        }

        if (response.isSuccessful) {
            AppErrorBus.clearTransientOnSuccess()
        } else {
            val code = response.code
            // A provider/validation error has a feature-specific recovery action.
            // Receiving an HTTP response is not a loss of connectivity.
            val handledHere = request.url.encodedPath in setOf(
                "/api/ai/generate-questions", "/api/ai/evaluate-answers", "/api/chat-history",
            )
            if (code == 401 || code == 402 || code == 429 || (code in 500..599 && !handledHere)) {
                AppErrorBus.reportHttpStatus(code, request.url.encodedPath)
            }
        }
        return response
    }
}
