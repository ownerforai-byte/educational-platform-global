package com.ravikisan.platform.compose.core.network

import okhttp3.Interceptor
import okhttp3.Response
import kotlin.random.Random

/**
 * HTTP retry interceptor with exponential backoff + jitter.
 *
 * Retries transient failures (5xx, timeout, I/O errors) up to [maxRetries] times.
 * Backoff follows: delay_ms = initialDelayMs * (2 ^ attempt) + jitter, capped at maxDelayMs.
 *
 * Example: 3 retries with 1s initial delay
 *  - Attempt 1 fails: wait 1s (± 10%), retry
 *  - Attempt 2 fails: wait 2s (± 10%), retry
 *  - Attempt 3 fails: wait 4s (± 10%), retry
 *  - Attempt 4 fails: give up
 */
class RetryInterceptor(
    private val maxRetries: Int = 3,
    private val initialDelayMs: Long = 1_000,
    private val maxDelayMs: Long = 16_000,
    private val jitterFraction: Double = 0.1, // ± 10% random variance
) : Interceptor {

    override fun intercept(chain: Interceptor.Chain): Response {
        var lastException: Exception? = null
        var lastResponse: Response? = null

        for (attempt in 0..maxRetries) {
            try {
                val response = chain.proceed(chain.request())
                // Success or non-retryable response (4xx, 2xx)
                lastResponse?.close()
                if (response.code < 500) return response
                lastResponse = response
                if (attempt == maxRetries) return response // Last attempt; return the 5xx
            } catch (e: Exception) {
                lastException = e
                if (attempt == maxRetries) throw e // Last attempt; throw the exception
            }

            if (attempt < maxRetries) {
                val delay = calculateBackoffDelayMs(attempt)
                Thread.sleep(delay)
            }
        }

        // Should not reach here, but for type safety
        return lastResponse ?: throw lastException ?: Exception("Retry failed for unknown reason")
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
        // Transient status codes worth retrying
        private val RETRYABLE_STATUS_CODES = setOf(408, 429, 500, 502, 503, 504)

        fun isRetryable(statusCode: Int): Boolean = statusCode in RETRYABLE_STATUS_CODES
    }
}
