package com.ravikisan.platform.compose.ui.screens.ai

import com.ravikisan.platform.compose.core.network.HttpException
import com.ravikisan.platform.compose.data.repository.SseAiChatRepository
import com.ravikisan.platform.compose.data.session.SessionStore
import kotlinx.coroutines.CancellationException
import kotlinx.serialization.EncodeDefault
import kotlinx.serialization.ExperimentalSerializationApi
import kotlinx.serialization.Serializable
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.jsonObject
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.flow

/** One conversation turn exchanged with the Veer backend. */
data class ChatTurn(val role: ChatRole, val text: String)

/**
 * Source of the assistant's streaming reply. Production binding is
 * [SseChatStream] (real `POST /api/ai` SSE channel); tests bind
 * [com.ravikisan.platform.compose.ui.screens.ai.local.FakeChatStream].
 */
interface ChatEventStream {
    /** Streams the assistant's reply as token chunks; completes when done. */
    fun stream(history: List<ChatTurn>): Flow<String>
}

@Serializable
data class AiChatMessageDto(val role: String, val content: String)

/** `POST /api/ai` body — `stream: true` MUST be serialized (`@EncodeDefault`). */
@OptIn(ExperimentalSerializationApi::class)
@Serializable
data class AiChatRequestDto(
    val messages: List<AiChatMessageDto> = emptyList(),
    @EncodeDefault val stream: Boolean = true,
)

/**
 * Real Veer chat transport: `POST /api/ai {messages, stream:true}` over
 * [SseClient]. The backend writes JSON frames on `data:` lines —
 * `{content}` token deltas, `{phase, label}` status, `{imageStart, …}`,
 * `{done: true, …}` and `{error, errorId}` on failure.
 */
class SseChatStream(
    private val sseClient: com.ravikisan.platform.compose.core.stream.SseClient,
    private val session: SessionStore,
    private val json: Json = Json { ignoreUnknownKeys = true; explicitNulls = false },
) : ChatEventStream {

    override fun stream(history: List<ChatTurn>): Flow<String> = flow {
        val token = com.ravikisan.platform.compose.core.network.FreshTokenResolver.resolveAsync(session)
        if (token.isNullOrBlank()) {
            throw HttpException(401, "Sign in to chat with Verner")
        }
        val body = json.encodeToString(
            AiChatRequestDto(
                messages = history.map { turn ->
                    AiChatMessageDto(
                        role = if (turn.role == ChatRole.USER) "user" else "assistant",
                        content = turn.text,
                    )
                },
            ),
        )
        try {
            sseClient.stream(url = "api/ai", authToken = token, body = body).collect { event ->
                val data = event.data ?: return@collect
                contentOrThrow(data)?.let { chunk -> if (chunk.isNotEmpty()) emit(chunk) }
            }
        } catch (cancelled: CancellationException) {
            throw cancelled
        } catch (http: HttpException) {
            throw translateFailure(http)
        }
    }

    private fun translateFailure(http: HttpException): HttpException {
        val raw = http.message?.takeIf { it.isNotBlank() && !it.startsWith("SSE request failed:") }
        return when (http.status) {
            401 -> HttpException(401, raw ?: "Sign in to chat with Verner")
            403 -> HttpException(403, raw ?: SseAiChatRepository.VEER_CHAT_TIER_DENIED)
            402 -> HttpException(402, raw ?: "Daily AI sparks used — they reset at 12:00 AM UTC.")
            503 -> HttpException(503, raw ?: "Verner is temporarily unavailable. Please try again in a moment.")
            504 -> HttpException(504, raw ?: "The AI took too long to answer. Please try again in a moment.")
            else -> http
        }
    }

    /**
     * Extract the `{content}` delta (or non-stream `{response}` fallback) from one frame.
     */
    private fun contentOrThrow(data: String): String? {
        val obj = runCatching { json.parseToJsonElement(data).jsonObject }.getOrNull() ?: return null
        (obj["error"] as? JsonPrimitive)?.content?.let { errorText ->
            throw HttpException(502, errorText)
        }
        return (obj["content"] as? JsonPrimitive)?.content
            ?: (obj["response"] as? JsonPrimitive)?.content
    }
}
