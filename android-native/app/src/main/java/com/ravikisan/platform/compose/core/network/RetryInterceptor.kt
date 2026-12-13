package com.ravikisan.platform.compose.core.network

import okhttp3.Interceptor
import okhttp3.Response
import java.io.IOException
import java.io.InterruptedIOException
import kotlin.random.Random

/**
 * HTTP retry interceptor with exponential backoff + jitter.
 *
 * Retries transient failures (408, 5xx, I/O errors) up to [maxRetries] times.
 * Backoff follows: delay_ms = initialDelayMs * (2 ^ attempt) + jitter, capped at maxDelayMs.
 *
 * Always closes any retryable [Response] before sleeping and issuing the next
 * [Interceptor.Chain.proceed] call so OkHttp's RetryAndFollowUpInterceptor never
 * sees an unclosed previous response.
 */
class RetryInterceptor(
    private val maxRetries: Int = 3,
    private val initialDelayMs: Long = 1_000,
    private val maxDelayMs: Long = 16_000,
    private val jitterFraction: Double = 0.1, // ± 10% random variance
    private val sleeper: (Long) -> Unit = { Thread.sleep(it) },
) : Interceptor {

    override fun intercept(chain: Interceptor.Chain): Response {
        val request = chain.request()
        // AI generation POST calls already handle multi-provider failover and
        // streaming fallbacks at the repository/ViewModel layer; retrying 3x on
        // 500/504 would stall the UI for 90-120s instead of failing over cleanly.
        val skipAiPostRetry = request.method.equals("POST", ignoreCase = true) &&
            (request.url.encodedPath.startsWith("/api/ai") || request.header("X-No-Retry") == "1")
        if (skipAiPostRetry) {
            return chain.proceed(request)
        }

        var lastException: IOException? = null

        for (attempt in 0..maxRetries) {
            if (attempt > 0 && chain.call().isCanceled()) {
                throw lastException ?: IOException("Canceled")
            }
            try {
                val response = chain.proceed(request)
                if (!isRetryable(response.code) || attempt == maxRetries) {
                    return response
                }
                // Must close the response before sleeping and starting the next attempt.
                response.close()
            } catch (e: IOException) {
                lastException = e
                if (chain.call().isCanceled() || attempt == maxRetries) {
                    throw e
                }
            }

            if (attempt < maxRetries) {
                val delay = calculateBackoffDelayMs(attempt)
                try {
                    sleeper(delay)
                } catch (ie: InterruptedException) {
                    Thread.currentThread().interrupt()
                    throw InterruptedIOException("Retry interrupted").apply { initCause(ie) }
                }
            }
        }

        throw lastException ?: IOException("Retry failed for unknown reason")
    }

    private fun calculateBackoffDelayMs(attemptIndex: Int): Long {
        // Exponential: 2^attemptIndex
        val exponentialDelayMs = initialDelayMs * (1L shl attemptIndex)
        val cappedDelayMs = exponentialDelayMs.coerceAtMost(maxDelayMs)

        // Add jitter: ±10% random variance
        val jitterRange = (cappedDelayMs * jitterFraction).toLong()
        val jitterMs = Random.nextLong(-jitterRange, jitterRange + 1)

        return (cappedDelayMs + jitterMs).coerceAtLeast(initialDelayMs)
    }

    private companion object {
        // Transient status codes worth retrying (exclude 429 so rate limits fail fast)
        private val RETRYABLE_STATUS_CODES = setOf(408, 500, 502, 503, 504)

        fun isRetryable(statusCode: Int): Boolean = statusCode in RETRYABLE_STATUS_CODES
    }
}
