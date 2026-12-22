package com.ravikisan.platform.compose.core.stream

import com.ravikisan.platform.compose.core.network.HttpException
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.channels.ProducerScope
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.channels.trySendBlocking
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.callbackFlow
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.jsonObject
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import okhttp3.Response
import java.io.BufferedReader
import java.io.InputStreamReader

/**
 * Minimal SSE client for the Verner AI chat stream (Agent 6 phase, transport owned here).
 *
 * Implementations must emit [SseParser.Event]s as they arrive and complete the flow
 * when the server closes the stream. Auth errors (401/403) surface as [HttpException].
 */
interface SseClient {
    /** Open a streaming request. [body] is sent as JSON when non-null (POST), else GET. */
    fun stream(url: String, authToken: String?, body: String?): Flow<SseParser.Event>
}

/** OkHttp-backed implementation. Long-lived: connect/read timeouts are relaxed for streams. */
class OkHttpSseClient(
    private val baseHttpClient: OkHttpClient,
    private val baseUrl: String,
) : SseClient {

    override fun stream(url: String, authToken: String?, body: String?): Flow<SseParser.Event> =
        callbackFlow {
            val fullUrl = if (url.startsWith("http")) url else baseUrl.trimEnd('/') + "/" + url.trimStart('/')
            val request = Request.Builder()
                .url(fullUrl)
                .header("Accept", "text/event-stream")
                .header("Cache-Control", "no-cache")
                .header("Accept-Encoding", "identity")
                .apply {
                    if (authToken != null) header("Authorization", "Bearer $authToken")
                    if (body != null) {
                        post(body.toRequestBody("application/json; charset=utf-8".toMediaType()))
                    }
                }
                .build()

            val client = baseHttpClient.newBuilder()
                .readTimeout(0, java.util.concurrent.TimeUnit.MILLISECONDS) // stream stays open
                .apply {
                    interceptors().removeAll { it is com.ravikisan.platform.compose.core.network.RetryInterceptor }
                }
                .build()

            val call = client.newCall(request)
            call.enqueue(object : okhttp3.Callback {
                override fun onFailure(call: okhttp3.Call, e: java.io.IOException) {
                    close(e)
                }

                override fun onResponse(call: okhttp3.Call, response: Response) {
                    try {
                        response.use { resp ->
                            if (!resp.isSuccessful) {
                                val rawBody = runCatching { resp.body?.string() }.getOrNull()
                                val serverMessage = extractErrorMessage(rawBody)
                                emitBlocking(
                                    SseParser.Event(
                                        event = "error",
                                        data = rawBody ?: "HTTP ${resp.code}",
                                    ),
                                )
                                close(HttpException(resp.code, serverMessage ?: "SSE request failed: HTTP ${resp.code}"))
                                return
                            }
                            val contentType = resp.header("Content-Type") ?: resp.body?.contentType()?.toString().orEmpty()
                            if (contentType.contains("application/json", ignoreCase = true)) {
                                val jsonBody = runCatching { resp.body?.string() }.getOrNull()?.trim()
                                if (!jsonBody.isNullOrEmpty()) {
                                    emitBlocking(SseParser.Event(event = "message", data = jsonBody))
                                }
                                close()
                                return
                            }
                            val source = resp.body?.byteStream() ?: run { close(); return }
                            BufferedReader(InputStreamReader(source, Charsets.UTF_8)).useLines { lines ->
                                val state = SseParser.MutableState()
                                for (line in lines) {
                                    SseParser.feed(state, line)?.let { emitBlocking(it) }
                                }
                                SseParser.flush(state)?.let { emitBlocking(it) }
                            }
                            close()
                        }
                    } catch (c: CancellationException) {
                        close(c)
                    } catch (e: java.io.IOException) {
                        close(e)
                    }
                }
            })
            awaitClose { call.cancel() }
        }

    private fun ProducerScope<SseParser.Event>.emitBlocking(event: SseParser.Event) {
        runCatching { trySendBlocking(event) }
    }

    private fun extractErrorMessage(rawBody: String?): String? {
        if (rawBody.isNullOrBlank()) return null
        val obj = runCatching { Json.parseToJsonElement(rawBody).jsonObject }.getOrNull() ?: return null
        val msg = (obj["message"] as? JsonPrimitive)?.takeIf { it.isString }?.content?.takeIf { it.isNotBlank() }
        if (msg != null) return msg
        return (obj["error"] as? JsonPrimitive)?.takeIf { it.isString }?.content?.takeIf { it.isNotBlank() }
    }
}

/**
 * Deterministic fake for tests and Agent 4 UI fakes — replays a scripted list of
 * events (optionally with an error) instead of touching the network.
 */
class FakeSseClient(
    private val scripted: List<SseParser.Event> = emptyList(),
    private val error: String? = null,
) : SseClient {

    val lastUrl: MutableRef<String?> = MutableRef(null)
    val lastAuthToken: MutableRef<String?> = MutableRef(null)
    val lastBody: MutableRef<String?> = MutableRef(null)

    override fun stream(url: String, authToken: String?, body: String?): Flow<SseParser.Event> =
        kotlinx.coroutines.flow.flow {
            lastUrl.value = url
            lastAuthToken.value = authToken
            lastBody.value = body
            scripted.forEach { emit(it) }
            if (error != null) {
                emit(SseParser.Event(event = "error", data = error))
                throw HttpException(500, error)
            }
        }

    class MutableRef<T>(var value: T? = null)
}
