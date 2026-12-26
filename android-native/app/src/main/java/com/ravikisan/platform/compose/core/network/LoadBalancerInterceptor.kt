package com.ravikisan.platform.compose.core.network

import com.ravikisan.platform.compose.core.SecurityContract
import java.io.IOException
import java.util.concurrent.ConcurrentHashMap
import okhttp3.Interceptor
import okhttp3.Request
import okhttp3.Response

/**
 * Client-side health-aware HTTP load balancer & automatic failover across
 * [SecurityContract.LOAD_BALANCER_HOSTS].
 *
 * - Picks the lowest-latency healthy host (EMA response time).
 * - Trips a short 30-second circuit breaker on 502/503/504 or [IOException].
 * - Retries idempotent/API requests against the next healthy host on failure.
 */
class LoadBalancerInterceptor(
    private val hosts: List<String> = SecurityContract.LOAD_BALANCER_HOSTS,
) : Interceptor {

    private data class HostStats(
        @Volatile var emaLatencyMs: Double = 150.0,
        @Volatile var openUntilMs: Long = 0L,
    )

    private val stats = ConcurrentHashMap<String, HostStats>().apply {
        hosts.forEach { put(it, HostStats()) }
    }

    override fun intercept(chain: Interceptor.Chain): Response {
        val original = chain.request()
        val reqHost = original.url.host
        if (hosts.size < 2 || reqHost !in hosts) {
            return chain.proceed(original)
        }

        val now = System.currentTimeMillis()
        val ordered = hosts.sortedWith(
            compareBy<String>(
                { (stats[it]?.openUntilMs ?: 0L) > now },
                { stats[it]?.emaLatencyMs ?: 150.0 },
            ),
        )

        var lastException: IOException? = null
        for ((idx, host) in ordered.withIndex()) {
            val routed = rewriteHost(original, host)
            val startNs = System.nanoTime()
            try {
                val response = chain.proceed(routed)
                val elapsedMs = (System.nanoTime() - startNs) / 1_000_000.0
                if (response.code in 502..504 && idx < ordered.lastIndex) {
                    tripBreaker(host, now)
                    response.close()
                    continue
                }
                recordLatency(host, elapsedMs)
                return response
            } catch (e: IOException) {
                val isDnsFailure = e is java.net.UnknownHostException ||
                    e.cause is java.net.UnknownHostException
                val isPrimary = host == SecurityContract.API_HOST
                // Keep alternate-host DNS failures benched for 10 min so the
                // primary verified host is always used immediately.
                tripBreaker(host, now, if (isDnsFailure && !isPrimary) 600_000L else 30_000L)
                lastException = e
                if (idx == ordered.lastIndex) throw e
            }
        }
        throw lastException ?: IOException("All load-balanced origins failed")
    }

    private fun rewriteHost(request: Request, targetHost: String): Request {
        if (request.url.host == targetHost) return request
        val newUrl = request.url.newBuilder().host(targetHost).build()
        return request.newBuilder().url(newUrl).build()
    }

    private fun recordLatency(host: String, ms: Double) {
        val s = stats.getOrPut(host) { HostStats() }
        s.emaLatencyMs = s.emaLatencyMs * 0.7 + ms * 0.3
        s.openUntilMs = 0L
    }

    private fun tripBreaker(host: String, now: Long, durationMs: Long = 30_000L) {
        val s = stats.getOrPut(host) { HostStats() }
        s.openUntilMs = now + durationMs
    }
}
