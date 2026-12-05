package com.ravikisan.platform.compose.core

import com.ravikisan.platform.compose.core.stream.OkHttpSseClient
import com.ravikisan.platform.compose.core.stream.SseParser
import kotlinx.coroutines.flow.toList
import kotlinx.coroutines.runBlocking
import kotlinx.coroutines.withTimeout
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Protocol
import okhttp3.Response
import okhttp3.ResponseBody.Companion.asResponseBody
import okhttp3.ResponseBody.Companion.toResponseBody
import okio.Buffer
import okio.Source
import okio.Timeout
import okio.buffer
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import java.io.IOException

/**
 * JVM tests for SSE parsing and transport failure handling.
 */
class SseParserTest {

    @Test
    fun `transport failure closes the stream with an error`() = runBlocking {
        val client = OkHttpClient.Builder()
            .addInterceptor { throw IOException("connection lost") }
            .build()
        val failure = runCatching {
            withTimeout(5_000) {
                OkHttpSseClient(client, "https://example.test")
                    .stream("api/ai", null, null).toList()
            }
        }.exceptionOrNull()
        assertTrue(failure is IOException)
        assertEquals("connection lost", failure?.message)
    }

    @Test
    fun `failure while reading a response closes the stream with an error`() = runBlocking {
        val source = object : Source {
            override fun read(sink: Buffer, byteCount: Long): Long = throw IOException("stream interrupted")
            override fun timeout(): Timeout = Timeout.NONE
            override fun close() = Unit
        }
        val client = OkHttpClient.Builder().addInterceptor { chain ->
            Response.Builder()
                .request(chain.request())
                .protocol(Protocol.HTTP_1_1)
                .code(200)
                .message("OK")
                .body(source.buffer().asResponseBody("text/event-stream".toMediaType()))
                .build()
        }.build()
        val failure = runCatching {
            withTimeout(5_000) {
                OkHttpSseClient(client, "https://example.test")
                    .stream("api/ai", null, null).toList()
            }
        }.exceptionOrNull()
        assertTrue(failure is IOException)
        assertEquals("stream interrupted", failure?.message)
    }

    @Test
    fun `single data line becomes one event on blank line`() {
        val events = SseParser.parse("data: hello\n\n")
        assertEquals(1, events.size)
        assertEquals("hello", events[0].data)
        assertNull(events[0].event)
    }

    @Test
    fun `named event carries its name`() {
        val events = SseParser.parse("event: token\ndata: {\"t\":\"Hi\"}\n\n")
        assertEquals(1, events.size)
        assertEquals("token", events[0].event)
        assertEquals("{\"t\":\"Hi\"}", events[0].data)
    }

    @Test
    fun `multiple data lines are joined with newline`() {
        val events = SseParser.parse("data: a\ndata: b\n\n")
        assertEquals(1, events.size)
        assertEquals("a\nb", events[0].data)
    }

    @Test
    fun `comments and keep-alives are ignored`() {
        val events = SseParser.parse(": ping\n\n: keep-alive\n\n")
        assertEquals(0, events.size)
    }

    @Test
    fun `blank line with no data dispatches nothing`() {
        val events = SseParser.parse("event: ping\n\n")
        assertEquals(0, events.size)
    }

    @Test
    fun `crlf line endings are handled`() {
        val events = SseParser.parse("data: x\r\n\r\n")
        assertEquals(1, events.size)
        assertEquals("x", events[0].data)
    }

    @Test
    fun `id and unknown fields are ignored`() {
        val events = SseParser.parse("id: 42\ndata: y\n\n")
        assertEquals(1, events.size)
        assertEquals("y", events[0].data)
    }

    @Test
    fun `data without trailing blank line stays buffered until blank line`() {
        val state = SseParser.MutableState()
        assertNull(SseParser.feed(state, "data: partial")) // still open
        val event = SseParser.feed(state, "") // blank line dispatches
        assertEquals("partial", event?.data)
    }

    @Test
    fun `multiple events in one chunk are all parsed`() {
        val events = SseParser.parse("data: one\n\ndata: two\n\n")
        assertEquals(2, events.size)
        assertEquals("one", events[0].data)
        assertEquals("two", events[1].data)
    }

    @Test
    fun `empty data payload dispatches an event with empty string`() {
        val events = SseParser.parse("data:\n\n")
        assertEquals(1, events.size)
        assertEquals("", events[0].data)
    }

    @Test
    fun `data prefix without space is not trimmed of payload`() {
        val events = SseParser.parse("data:no-space\n\n")
        assertEquals("no-space", events[0].data)
    }

    @Test
    fun `event field without value is tolerated`() {
        val events = SseParser.parse("event:\ndata: x\n\n")
        assertEquals(1, events.size)
        assertEquals("", events[0].event)
        assertEquals("x", events[0].data)
    }

    @Test
    fun `stream of tokens parses incrementally through feed`() {
        val state = SseParser.MutableState()
        assertNull(SseParser.feed(state, "event: token"))
        assertNull(SseParser.feed(state, "data: {\"t\":\"Hi\"}"))
        val event = SseParser.feed(state, "")
        assertEquals("token", event?.event)
        assertEquals("{\"t\":\"Hi\"}", event?.data)
    }

    @Test
    fun `flush emits trailing buffered event at eof`() {
        val state = SseParser.MutableState()
        assertNull(SseParser.feed(state, "data: {\"done\":true}"))
        val flushed = SseParser.flush(state)
        assertEquals("{\"done\":true}", flushed?.data)
        assertNull(SseParser.flush(state))
    }

    @Test
    fun `http error response extracts human json message`() = runBlocking {
        val client = OkHttpClient.Builder().addInterceptor { chain ->
            Response.Builder()
                .request(chain.request())
                .protocol(Protocol.HTTP_1_1)
                .code(403)
                .message("Forbidden")
                .body(
                    """{"error":"Veer chat opens at Plus","message":"Members can use Community and bot answers on posts."}"""
                        .toResponseBody("application/json".toMediaType()),
                )
                .build()
        }.build()
        val failure = runCatching {
            withTimeout(5_000) {
                OkHttpSseClient(client, "https://example.test")
                    .stream("api/ai", "tok", "{}").toList()
            }
        }.exceptionOrNull() as? com.ravikisan.platform.compose.core.network.HttpException
        assertEquals(403, failure?.status)
        assertEquals("Members can use Community and bot answers on posts.", failure?.message)
    }

    @Test
    fun `json 200 fallback emits single event`() = runBlocking {
        val client = OkHttpClient.Builder().addInterceptor { chain ->
            Response.Builder()
                .request(chain.request())
                .protocol(Protocol.HTTP_1_1)
                .code(200)
                .message("OK")
                .body("""{"response":"Quick fallback"}""".toResponseBody("application/json".toMediaType()))
                .build()
        }.build()
        val events = withTimeout(5_000) {
            OkHttpSseClient(client, "https://example.test")
                .stream("api/ai", "tok", "{}").toList()
        }
        assertEquals(1, events.size)
        assertEquals("{\"response\":\"Quick fallback\"}", events[0].data)
    }
}
