package com.ravikisan.platform.compose.core.network

import com.ravikisan.platform.compose.core.SecurityContract
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Assert.fail
import org.junit.Test
import java.io.BufferedInputStream
import java.io.IOException
import java.net.InetAddress
import java.net.ServerSocket
import java.util.concurrent.ConcurrentLinkedQueue
import java.util.concurrent.Executors
import java.util.concurrent.atomic.AtomicInteger

/**
 * JVM tests exercising REAL [OkHttpClient] (including OkHttp's internal
 * `RetryAndFollowUpInterceptor`, which asserts the previous response is closed
 * before any retry) against a lightweight loopback HTTP server.
 */
class OkHttpInterceptorsTest {

    private data class MockReply(
        val code: Int,
        val reason: String = "OK",
        val headers: Map<String, String> = emptyMap(),
        val body: ByteArray = ByteArray(0),
        val includeContentLength: Boolean = true,
    )

    private inline fun withLoopbackServer(
        crossinline handler: (attemptIndex: Int) -> MockReply,
        block: (baseUrl: String, hits: AtomicInteger) -> Unit,
    ) {
        val hits = AtomicInteger(0)
        val server = ServerSocket(0, 50, InetAddress.getLoopbackAddress())
        val executor = Executors.newCachedThreadPool()
        val acceptThread = Thread {
            while (!server.isClosed) {
                val socket = try {
                    server.accept()
                } catch (_: IOException) {
                    break
                }
                executor.execute {
                    socket.use { s ->
                        val input = BufferedInputStream(s.getInputStream())
                        // Drain HTTP request header bytes until CRLFCRLF
                        val buf = StringBuilder()
                        while (true) {
                            val b = input.read()
                            if (b == -1) break
                            buf.append(b.toChar())
                            if (buf.endsWith("\r\n\r\n")) break
                        }
                        val idx = hits.getAndIncrement()
                        val reply = handler(idx)
                        val out = s.getOutputStream()
                        val head = buildString {
                            append("HTTP/1.1 ${reply.code} ${reply.reason}\r\n")
                            append("Connection: close\r\n")
                            if (reply.includeContentLength) {
                                append("Content-Length: ${reply.body.size}\r\n")
                            }
                            reply.headers.forEach { (k, v) -> append("$k: $v\r\n") }
                            append("\r\n")
                        }
                        out.write(head.toByteArray(Charsets.US_ASCII))
                        if (reply.body.isNotEmpty()) {
                            out.write(reply.body)
                        }
                        out.flush()
                    }
                }
            }
        }.apply {
            isDaemon = true
            start()
        }
        try {
            block("http://127.0.0.1:${server.localPort}", hits)
        } finally {
            runCatching { server.close() }
            acceptThread.join(1_000)
            executor.shutdownNow()
        }
    }

    @Test
    fun `retry interceptor closes 503 responses before retrying and succeeds on 200`() {
        val replies = ConcurrentLinkedQueue(
            listOf(
                MockReply(503, "Service Unavailable", body = "busy-1".toByteArray()),
                MockReply(503, "Service Unavailable", body = "busy-2".toByteArray()),
                MockReply(200, "OK", body = """{"ok":true}""".toByteArray()),
            ),
        )
        withLoopbackServer({ replies.poll() ?: MockReply(200) }) { baseUrl, hits ->
            val client = OkHttpClient.Builder()
                .addInterceptor(RetryInterceptor(maxRetries = 3, initialDelayMs = 1, maxDelayMs = 5, sleeper = {}))
                .build()
            val req = Request.Builder().url("$baseUrl/api/test").build()
            client.newCall(req).execute().use { res ->
                assertEquals(200, res.code)
                assertEquals("""{"ok":true}""", res.body?.string())
            }
            assertEquals(3, hits.get())
        }
    }

    @Test
    fun `retry interceptor exhausts retries on 500 and returns final open 500 response`() {
        withLoopbackServer({ attempt ->
            MockReply(500, "Internal Server Error", body = "err-$attempt".toByteArray())
        }) { baseUrl, hits ->
            val client = OkHttpClient.Builder()
                .addInterceptor(RetryInterceptor(maxRetries = 2, initialDelayMs = 1, maxDelayMs = 5, sleeper = {}))
                .build()
            val req = Request.Builder().url("$baseUrl/api/fail").build()
            client.newCall(req).execute().use { res ->
                assertEquals(500, res.code)
                assertEquals("err-2", res.body?.string())
            }
            assertEquals(3, hits.get())
        }
    }

    @Test
    fun `retry interceptor does not retry 404 or 429`() {
        for (status in listOf(404, 429)) {
            withLoopbackServer({ MockReply(status, "Client Error", body = "nope".toByteArray()) }) { baseUrl, hits ->
                val client = OkHttpClient.Builder()
                    .addInterceptor(RetryInterceptor(maxRetries = 3, initialDelayMs = 1, maxDelayMs = 5, sleeper = {}))
                    .build()
                val req = Request.Builder().url("$baseUrl/api/nonretry").build()
                client.newCall(req).execute().use { res ->
                    assertEquals(status, res.code)
                    assertEquals("nope", res.body?.string())
                }
                assertEquals("Status $status should not retry", 1, hits.get())
            }
        }
    }

    @Test
    fun `retry interceptor retries 408 timeout and recovers on 200`() {
        val replies = ConcurrentLinkedQueue(
            listOf(
                MockReply(408, "Request Timeout", body = "timeout".toByteArray()),
                MockReply(200, "OK", body = "recovered".toByteArray()),
            ),
        )
        withLoopbackServer({ replies.poll() ?: MockReply(200) }) { baseUrl, hits ->
            val client = OkHttpClient.Builder()
                .addInterceptor(RetryInterceptor(maxRetries = 2, initialDelayMs = 1, maxDelayMs = 5, sleeper = {}))
                .build()
            val req = Request.Builder().url("$baseUrl/api/timeout").build()
            client.newCall(req).execute().use { res ->
                assertEquals(200, res.code)
                assertEquals("recovered", res.body?.string())
            }
            assertEquals(2, hits.get())
        }
    }

    @Test
    fun `response cap interceptor allows normal bodies and rejects oversized Content-Length`() {
        withLoopbackServer({ attempt ->
            if (attempt == 0) {
                MockReply(200, body = "small".toByteArray())
            } else {
                MockReply(
                    200,
                    headers = mapOf("Content-Length" to (SecurityContract.MAX_RESPONSE_BYTES + 1).toString()),
                    body = ByteArray(0),
                    includeContentLength = false,
                )
            }
        }) { baseUrl, _ ->
            val client = OkHttpClient.Builder()
                .addInterceptor(ResponseCapInterceptor())
                .build()

            client.newCall(Request.Builder().url("$baseUrl/small").build()).execute().use { res ->
                assertEquals(200, res.code)
                assertEquals("small", res.body?.string())
            }

            try {
                client.newCall(Request.Builder().url("$baseUrl/huge-header").build()).execute().use { }
                fail("Expected IOException for oversized Content-Length")
            } catch (e: IOException) {
                assertTrue(e.message.orEmpty().contains("too large"))
            }
        }
    }

    @Test
    fun `response cap interceptor rejects oversized unknown-length streamed bodies`() {
        val oversized = ByteArray(SecurityContract.MAX_RESPONSE_BYTES + 1024) { 'a'.code.toByte() }
        withLoopbackServer({
            MockReply(200, body = oversized, includeContentLength = false)
        }) { baseUrl, _ ->
            val client = OkHttpClient.Builder()
                .addInterceptor(ResponseCapInterceptor())
                .build()

            client.newCall(Request.Builder().url("$baseUrl/huge-stream").build()).execute().use { res ->
                try {
                    res.body?.string()
                    fail("Expected IOException while streaming oversized body")
                } catch (e: IOException) {
                    assertTrue(e.message.orEmpty().contains("too large"))
                }
            }
        }
    }

    @Test
    fun `redirect guard interceptor closes 302 and throws HttpException for untrusted origin`() {
        withLoopbackServer({
            MockReply(
                302,
                "Found",
                headers = mapOf("Location" to "https://evil.example.com/phish"),
                body = "redirect".toByteArray(),
            )
        }) { baseUrl, _ ->
            val client = OkHttpClient.Builder()
                .followRedirects(false)
                .followSslRedirects(false)
                .addInterceptor(RedirectGuardInterceptor())
                .build()

            try {
                client.newCall(Request.Builder().url("$baseUrl/redir").build()).execute().use { }
                fail("Expected HttpException for untrusted redirect")
            } catch (e: HttpException) {
                assertEquals(302, e.status)
                assertTrue(e.message.orEmpty().contains("Untrusted redirect"))
            }
        }
    }

    @Test
    fun `retry interceptor skips retries on AI POST 500 responses`() {
        withLoopbackServer({
            MockReply(500, "Internal Server Error", body = """{"error":"boom"}""".toByteArray())
        }) { baseUrl, hits ->
            val client = OkHttpClient.Builder()
                .addInterceptor(RetryInterceptor(maxRetries = 3, initialDelayMs = 1, maxDelayMs = 5, sleeper = {}))
                .build()
            val req = Request.Builder()
                .url("$baseUrl/api/ai/page-agent")
                .post("{}".toRequestBody("application/json".toMediaType()))
                .build()
            client.newCall(req).execute().use { res ->
                assertEquals(500, res.code)
            }
            assertEquals(1, hits.get())
        }
    }
}
