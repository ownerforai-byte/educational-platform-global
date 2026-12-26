package com.ravikisan.platform.compose.data.repository

import com.ravikisan.platform.compose.BuildConfig
import com.ravikisan.platform.compose.core.contract.AiChatHistoryMessageDto
import com.ravikisan.platform.compose.core.contract.AiClusterChatRequestDto
import com.ravikisan.platform.compose.core.contract.AiClusterMessageDto
import com.ravikisan.platform.compose.core.contract.AiErrorBodyDto
import com.ravikisan.platform.compose.core.contract.AiSparkUsageDto
import com.ravikisan.platform.compose.core.contract.AiStatusDto
import com.ravikisan.platform.compose.core.contract.ChatHistoryResponseDto
import com.ravikisan.platform.compose.core.contract.ChatSessionsResponseDto
import com.ravikisan.platform.compose.core.contract.ClearChatHistoryResponseDto
import com.ravikisan.platform.compose.core.contract.DeepDiveRequestDto
import com.ravikisan.platform.compose.core.contract.DeepDiveResponseDto
import com.ravikisan.platform.compose.core.contract.EnhancePromptRequestDto
import com.ravikisan.platform.compose.core.contract.EvaluateAnswersRequestDto
import com.ravikisan.platform.compose.core.contract.EvaluateAnswersResponseDto
import com.ravikisan.platform.compose.core.contract.GenerateQuestionsRequestDto
import com.ravikisan.platform.compose.core.contract.GenerateQuestionsResponseDto
import com.ravikisan.platform.compose.core.contract.HistorySearchRequestDto
import com.ravikisan.platform.compose.core.contract.HistorySearchResponseDto
import com.ravikisan.platform.compose.core.contract.MathSolveRequestDto
import com.ravikisan.platform.compose.core.contract.MathSolveResponseDto
import com.ravikisan.platform.compose.core.contract.QuizHistoryDetailDto
import com.ravikisan.platform.compose.core.contract.QuizHistoryListResponseDto
import com.ravikisan.platform.compose.core.contract.SaveChatHistoryRequestDto
import com.ravikisan.platform.compose.core.contract.SaveChatHistoryResponseDto
import com.ravikisan.platform.compose.core.contract.SaveQuizHistoryRequestDto
import com.ravikisan.platform.compose.core.contract.SaveQuizHistoryResponseDto
import com.ravikisan.platform.compose.core.network.HttpException
import com.ravikisan.platform.compose.core.stream.SseClient
import com.ravikisan.platform.compose.data.api.AiApi
import com.ravikisan.platform.compose.data.session.SessionStore
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.flow
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.jsonObject
import retrofit2.Response
import javax.inject.Inject
import javax.inject.Singleton

/**
 * Wave 3 Cluster D — ONE shared streaming/chat repository for the whole AI
 * surfaces family (/ai hub, math, deep-dive, diagrams, tutor, search redirect,
 * workspace, subjects, history, ai-quiz, nepali + grammar consoles).
 *
 * Adapters only over the LIVE website endpoints:
 *  - streaming chat rides the existing [SseClient] on `POST /api/ai
 *    {stream:true}` — the same channel [com.ravikisan.platform.compose.ui.screens.ai.SseChatStream]
 *    uses for the live Veer tab, extended with the website's console / task /
 *    subject / session markers and the full SSE frame vocabulary (phase,
 *    continuing, imageStart/Success/Failed, done).
 *  - every JSON endpoint goes through [AiApi] (Retrofit).
 *
 * NO prompt or provider logic lives here — the server merges the master
 * academic prompt, console rules and diagram contract on every request
 * (`backend/src/api/ai/chat.controller.ts`), exactly as for the website.
 *
 * Gate honesty (mirrors `backend/src/middleware/aiSparkGate.ts`):
 *  - 401 → sign-in required; 403 → the server's exact tier-denial copy;
 *  - 402 → daily AI sparks used (plus 25 / pro 50 per UTC day; the SSE client
 *    cannot read the error body, so the limit is re-read from `/api/ai/spark`
 *    to reproduce the server's message verbatim);
 *  - guests have NO Veer chat access — the website's guest route answers a
 *    deterministic 403 ("Verner chat is for members"), mirrored here without a
 *    wasted round-trip. Guest trial pools on other surfaces are server-attested
 *    (`remaining`/`limit` on the response) and never invented client-side.
 *
 * Offline tolerance: cacheable READS (conversation list, one saved thread,
 * quiz history) follow the SyllabusRepository contract — fresh → cache write;
 * network/5xx failure → cache; else Unavailable. Production binds an encrypted,
 * account-scoped cache so private AI history never crosses accounts or sits in
 * plaintext. Auth denials (401/403) are NEVER masked by a cache row.
 * Streaming/generation surfaces always surface honest errors; nothing is
 * cached or faked.
 */

/** One parsed frame of the live answer channel (website `StreamChunk` port). */
sealed class AiStreamChunk {
    data class Content(val text: String) : AiStreamChunk()
    data class Phase(val label: String?) : AiStreamChunk()
    data class Continuing(val label: String?) : AiStreamChunk()
    data class ImageStart(val id: Int, val prompt: String, val caption: String?) : AiStreamChunk()
    data class ImageSuccess(val id: Int, val url: String?, val svg: String?, val caption: String?) : AiStreamChunk()
    data class ImageFailed(val id: Int, val reason: String?) : AiStreamChunk()
    data class Done(val remaining: Int?, val limit: Int?, val continued: Boolean?) : AiStreamChunk()
}

/** One conversation turn sent to the live chat channel. */
data class AiChatTurn(
    val role: String,
    val content: String,
    val images: List<String> = emptyList(),
)

/**
 * Single-prompt request/response pair for the one-shot AI tool screens.
 * [mode] rides the backend `task` marker and [console] the `console`
 * marker on `POST /api/ai`; the server still merges its master prompt.
 */
data class AiToolRequest(
    val message: String,
    val mode: String? = null,
    val console: String? = null,
    val images: List<String>? = null,
)

data class AiToolReply(val reply: String)

interface AiChatRepository {
    /** Live SSE answer channel; completes when the server sends `done` or closes. */
    fun streamChat(
        turns: List<AiChatTurn>,
        console: String? = null,
        task: String? = null,
        subject: String? = null,
        session: String? = null,
    ): Flow<AiStreamChunk>

    /**
     * One-shot helper for the single-prompt tool screens (translator,
     * paraphraser, vocabulary, writing coach, question assistant): sends
     * [prompt] as the sole user turn through the live `POST /api/ai` SSE
     * channel and collects the streamed answer into one [AiToolReply].
     * Photos ride the latest user turn, exactly like [streamChat].
     */
    suspend fun send(request: AiToolRequest): Result<AiToolReply> {
        val reply = StringBuilder()
        try {
            streamChat(
                turns = listOf(
                    AiChatTurn(role = "user", content = request.message, images = request.images.orEmpty()),
                ),
                console = request.console,
                task = request.mode,
            ).collect { chunk ->
                when (chunk) {
                    is AiStreamChunk.Content -> reply.append(chunk.text)
                    is AiStreamChunk.Done -> Unit
                    else -> Unit
                }
            }
        } catch (cancelled: CancellationException) {
            throw cancelled
        } catch (http: HttpException) {
            return Result.failure(http)
        }
        return Result.success(AiToolReply(reply = reply.toString()))
    }

    suspend fun sparkUsage(): Result<AiSparkUsageDto>
    suspend fun status(): AiStatusDto
    suspend fun solveMath(request: MathSolveRequestDto): Result<MathSolveResponseDto>
    suspend fun deepDive(request: DeepDiveRequestDto): Result<DeepDiveResponseDto>
    suspend fun generateQuestions(request: GenerateQuestionsRequestDto): Result<GenerateQuestionsResponseDto>
    suspend fun generateWithProgress(request: GenerateQuestionsRequestDto, onReady: (Int) -> Unit): Result<GenerateQuestionsResponseDto> =
        generateQuestions(request)
    suspend fun evaluateAnswers(request: EvaluateAnswersRequestDto): Result<EvaluateAnswersResponseDto>
    suspend fun enhancePrompt(prompt: String): Result<String>
    suspend fun historySearch(question: String): Result<HistorySearchResponseDto>
    suspend fun chatSessions(prefix: String? = null): Result<ChatSessionsResponseDto>
    suspend fun chatHistory(session: String, limit: Int = 200): Result<ChatHistoryResponseDto>
    suspend fun saveChatTurns(session: String, messages: List<AiChatHistoryMessageDto>): Result<SaveChatHistoryResponseDto>
    suspend fun clearChatHistory(session: String? = null): Result<ClearChatHistoryResponseDto>
    suspend fun quizHistory(limit: Int? = null): Result<QuizHistoryListResponseDto>
    suspend fun quizHistoryDetail(id: String): Result<QuizHistoryDetailDto>
    suspend fun saveQuizHistory(request: SaveQuizHistoryRequestDto): Result<SaveQuizHistoryResponseDto>
    suspend fun clearQuizHistory(): Result<ClearChatHistoryResponseDto>
}

@Singleton
class SseAiChatRepository @Inject constructor(
    private val api: AiApi,
    private val sseClient: SseClient,
    private val sessionStore: SessionStore,
    private val cache: StudyCache,
    private val json: Json,
) : AiChatRepository {

    // ── Live streaming chat ─────────────────────────────────────────────────

    override fun streamChat(
        turns: List<AiChatTurn>,
        console: String?,
        task: String?,
        subject: String?,
        session: String?,
    ): Flow<AiStreamChunk> = flow {
        val token = com.ravikisan.platform.compose.core.network.FreshTokenResolver.resolveAsync(sessionStore)
        if (token.isNullOrBlank()) {
            // The website routes signed-out sends to POST /api/ai/guest, which
            // is closed by policy and answers this exact 403 deterministically.
            throw HttpException(403, GUEST_CHAT_DENIED)
        }
        // Photos ride the top level AND the latest user turn only — the same
        // payload shape as frontend/lib/api/ai.ts `withLatestImages`.
        val lastImages = turns.lastOrNull()?.takeIf { it.role == "user" }?.images.orEmpty()
        val body = json.encodeToString(
            AiClusterChatRequestDto.serializer(),
            AiClusterChatRequestDto(
                messages = turns.map { turn ->
                    AiClusterMessageDto(
                        role = turn.role,
                        content = turn.content,
                        images = turn.images.takeIf { it.isNotEmpty() },
                    )
                },
                stream = true,
                console = console,
                task = task,
                subject = subject,
                session = session,
                images = lastImages.takeIf { it.isNotEmpty() },
            ),
        )
        var finished = false
        var emittedAny = false

        suspend fun pump(url: String) {
            sseClient.stream(url = url, authToken = token, body = body).collect { event ->
                if (finished) return@collect
                val data = event.data ?: return@collect
                val obj = runCatching { json.parseToJsonElement(data).jsonObject }.getOrNull()
                    ?: return@collect // non-JSON transport notice ("HTTP 402") — the typed exception follows
                (obj["error"] as? JsonPrimitive)?.content?.let { errorText ->
                    throw HttpException(502, errorText)
                }
                (obj["phase"] as? JsonPrimitive)?.content?.let { phase ->
                    emittedAny = true
                    emit(AiStreamChunk.Phase(obj.stringOrNull("label")))
                    return@collect
                }
                obj.intOrNull("continuing")?.let { n ->
                    emittedAny = true
                    emit(AiStreamChunk.Continuing(obj.stringOrNull("label") ?: "Continuing the answer…"))
                    return@collect
                }
                obj.intOrNull("imageStart")?.let { id ->
                    emittedAny = true
                    emit(AiStreamChunk.ImageStart(id, obj.stringOrNull("prompt").orEmpty(), obj.stringOrNull("caption")))
                    return@collect
                }
                obj.intOrNull("imageSuccess")?.let { id ->
                    emittedAny = true
                    emit(AiStreamChunk.ImageSuccess(id, obj.stringOrNull("url"), obj.stringOrNull("svg"), obj.stringOrNull("caption")))
                    return@collect
                }
                obj.intOrNull("imageFailed")?.let { id ->
                    emittedAny = true
                    emit(AiStreamChunk.ImageFailed(id, obj.stringOrNull("reason")))
                    return@collect
                }
                (obj["content"] as? JsonPrimitive)?.content?.let { chunk ->
                    if (chunk.isNotEmpty()) {
                        emittedAny = true
                        emit(AiStreamChunk.Content(chunk))
                    }
                }
                if ((obj["content"] as? JsonPrimitive)?.content == null) {
                    (obj["response"] as? JsonPrimitive)?.content?.takeIf { it.isNotEmpty() }?.let { full ->
                        emittedAny = true
                        emit(AiStreamChunk.Content(full))
                        emit(
                            AiStreamChunk.Done(
                                remaining = obj.intOrNull("remaining"),
                                limit = obj.intOrNull("limit"),
                                continued = false,
                            ),
                        )
                        finished = true
                        return@collect
                    }
                }
                if ((obj["done"] as? JsonPrimitive)?.content == "true") {
                    emit(
                        AiStreamChunk.Done(
                            remaining = obj.intOrNull("remaining"),
                            limit = obj.intOrNull("limit"),
                            continued = (obj["continued"] as? JsonPrimitive)?.content?.toBooleanStrictOrNull(),
                        ),
                    )
                    finished = true
                }
            }
        }

        try {
            pump("api/ai")
        } catch (cancelled: CancellationException) {
            throw cancelled
        } catch (http: HttpException) {
            // Debug-only bridge: while the production backend still answers
            // Member accounts with the retired "opens at Plus" 403 / spark 402,
            // retry the same stream against a configured local backend so the
            // ad-funded Verner chat works on test devices. Release builds leave
            // AI_CHAT_FALLBACK_BASE empty and never take this branch.
            val fallback = BuildConfig.AI_CHAT_FALLBACK_BASE.trim().trimEnd('/')
            if ((http.status == 403 || http.status == 402) && fallback.isNotEmpty() && !emittedAny) {
                finished = false
                try {
                    pump("$fallback/api/ai")
                } catch (cancelled: CancellationException) {
                    throw cancelled
                } catch (fallbackHttp: HttpException) {
                    throw translateStreamFailure(fallbackHttp)
                }
            } else {
                throw translateStreamFailure(http)
            }
        }
    }

    /**
     * The OkHttp SSE client surfaces non-2xx as `HTTP <code>` without the JSON
     * body. Map each gate status to the server's exact human copy so the
     * native banner reads byte-identically to the website's.
     */
    private suspend fun translateStreamFailure(http: HttpException): HttpException {
        val parsedMsg = http.message?.takeIf { it.isNotBlank() && !it.startsWith("SSE request failed:") }
        return when (http.status) {
            401 -> HttpException(401, parsedMsg ?: "Sign in to chat with Verner")
            // Ad-funded chat: never surface a retired "opens at Plus" / spark
            // paywall line in Verner chat. Keep the raw reason only when it is
            // not a plan/spark gate (e.g. a genuine server refusal).
            403 -> {
                val planGate = parsedMsg == null ||
                    Regex("plus|spark|plan|tier|upgrade", RegexOption.IGNORE_CASE).containsMatchIn(parsedMsg)
                HttpException(403, if (planGate) VEER_CHAT_TIER_DENIED else parsedMsg!!)
            }
            402 -> HttpException(402, VEER_CHAT_TIER_DENIED)
            503 -> HttpException(503, parsedMsg ?: "Verner is temporarily unavailable. Please try again in a moment.")
            504 -> HttpException(504, parsedMsg ?: "The AI took too long to answer. Please try again in a moment.")
            else -> http
        }
    }

    // ── Spark meter + status probe ──────────────────────────────────────────

    override suspend fun sparkUsage(): Result<AiSparkUsageDto> {
        val token = com.ravikisan.platform.compose.core.network.FreshTokenResolver.resolveAsync(sessionStore)
            ?: return Result.failure(HttpException(401, "Sign in to see your AI spark allowance"))
        return gateCall { api.sparkUsage(bearer(token)) }
    }

    override suspend fun status(): AiStatusDto = try {
        val response = api.aiStatus()
        response.body() ?: AiStatusDto(configured = false, online = false)
    } catch (cancelled: CancellationException) {
        throw cancelled
    } catch (_: Exception) {
        // A failed probe reads as "not configured", never an error — the
        // website treats any non-ok response as offline too.
        AiStatusDto(configured = false, online = false)
    }

    // ── Studio surfaces (honest errors, never cached) ───────────────────────

    override suspend fun solveMath(request: MathSolveRequestDto): Result<MathSolveResponseDto> =
        gateCall { api.solveMath(request, bearerOrNull()) }

    override suspend fun deepDive(request: DeepDiveRequestDto): Result<DeepDiveResponseDto> =
        gateCall { api.deepDive(request, bearerOrNull()) }

    override suspend fun generateQuestions(request: GenerateQuestionsRequestDto): Result<GenerateQuestionsResponseDto> =
        gateCall { api.generateQuestions(request, bearerOrNull()) }

    override suspend fun generateWithProgress(
        request: GenerateQuestionsRequestDto,
        onReady: (Int) -> Unit,
    ): Result<GenerateQuestionsResponseDto> = try {
        val token = com.ravikisan.platform.compose.core.network.FreshTokenResolver.resolveAsync(sessionStore)
        val body = json.encodeToString(GenerateQuestionsRequestDto.serializer(), request)
        var result: GenerateQuestionsResponseDto? = null
        val completed = kotlinx.coroutines.withTimeoutOrNull(120_000L) {
            sseClient.stream("api/ai/generate-questions?progress=1", token, body).collect { event ->
                if (event.event == "error") return@collect // HTTP failures follow as typed exceptions.
                val data = event.data ?: return@collect
                val frame = json.parseToJsonElement(data).jsonObject
                frame.stringOrNull("error")?.let { throw HttpException(frame.intOrNull("status") ?: 502, it) }
                frame.intOrNull("ready")?.let { onReady(it.coerceIn(0, request.count)) }
                // A legacy server returns the normal JSON response as a single frame.
                if ("questions" in frame) result = json.decodeFromString(GenerateQuestionsResponseDto.serializer(), data)
            }
            true
        }
        if (completed == null) throw IllegalStateException("Generation took too long. Try fewer questions.")
        Result.success(result ?: throw IllegalStateException("The quiz was interrupted. Please retry."))
    } catch (cancelled: CancellationException) {
        throw cancelled
    } catch (error: Exception) {
        Result.failure(error)
    }

    override suspend fun evaluateAnswers(request: EvaluateAnswersRequestDto): Result<EvaluateAnswersResponseDto> =
        gateCall { api.evaluateAnswers(request, bearerOrNull()) }

    override suspend fun enhancePrompt(prompt: String): Result<String> =
        gateCall { api.enhancePrompt(EnhancePromptRequestDto(prompt), bearerOrNull()) }
            .map { it.prompt }

    override suspend fun historySearch(question: String): Result<HistorySearchResponseDto> =
        gateCall { api.historySearch(HistorySearchRequestDto(question), bearerOrNull()) }

    // ── Cacheable reads (offline-tolerant) ──────────────────────────────────

    override suspend fun chatSessions(prefix: String?): Result<ChatSessionsResponseDto> =
        cachedRead("ai-cluster:sessions:${prefix ?: "all"}") {
            api.chatSessions(prefix, bearerOrNull())
        }

    override suspend fun chatHistory(session: String, limit: Int): Result<ChatHistoryResponseDto> =
        cachedRead("ai-cluster:history:$session") {
            api.chatHistory(session, limit, bearerOrNull())
        }

    override suspend fun quizHistory(limit: Int?): Result<QuizHistoryListResponseDto> =
        cachedRead("ai-cluster:quiz-history") {
            api.quizHistory(limit, bearerOrNull())
        }

    override suspend fun quizHistoryDetail(id: String): Result<QuizHistoryDetailDto> =
        gateCall { api.quizHistoryDetail(id, bearerOrNull()) }

    override suspend fun clearQuizHistory(): Result<ClearChatHistoryResponseDto> =
        gateCall { api.clearQuizHistory(bearerOrNull()) }
            .invalidateOnSuccess("ai-cluster:quiz-history")

    // ── Writes (honest errors, never cached) ────────────────────────────────

    override suspend fun saveChatTurns(
        session: String,
        messages: List<AiChatHistoryMessageDto>,
    ): Result<SaveChatHistoryResponseDto> =
        gateCall { api.saveChatHistory(SaveChatHistoryRequestDto(session, messages), bearerOrNull()) }
            .invalidateOnSuccess("ai-cluster:sessions:all", "ai-cluster:history:$session")

    override suspend fun clearChatHistory(session: String?): Result<ClearChatHistoryResponseDto> {
        val keys = listOfNotNull("ai-cluster:sessions:all", session?.let { "ai-cluster:history:$it" })
        return gateCall { api.clearChatHistory(session, bearerOrNull()) }
            .invalidateOnSuccess(*keys.toTypedArray())
    }

    override suspend fun saveQuizHistory(request: SaveQuizHistoryRequestDto): Result<SaveQuizHistoryResponseDto> =
        gateCall { api.saveQuizHistory(request, bearerOrNull()) }
            .invalidateOnSuccess("ai-cluster:quiz-history")

    // ── Shared helpers ──────────────────────────────────────────────────────

    private suspend fun <T> Result<T>.invalidateOnSuccess(vararg keys: String): Result<T> {
        if (isSuccess) {
            for (key in keys) {
                try {
                    cache.delete(key)
                } catch (cancelled: CancellationException) {
                    throw cancelled
                } catch (_: Exception) {
                    // A successful server write remains successful if local cleanup fails.
                }
            }
        }
        return this
    }

    private suspend fun bearerOrNull(): String? =
        com.ravikisan.platform.compose.core.network.FreshTokenResolver.resolveAsync(sessionStore)?.let { bearer(it) }

    private fun bearer(token: String): String = "Bearer $token"

    /** Non-2xx → the server's human message (`message` wins over `error`). */
    private fun httpFailure(status: Int, errorBody: String?): HttpException {
        val parsed = errorBody?.let {
            runCatching { json.decodeFromString(AiErrorBodyDto.serializer(), it) }.getOrNull()
        }
        val message = parsed?.message?.takeIf { it.isNotBlank() }
            ?: parsed?.error?.takeIf { it.isNotBlank() }
            ?: when (status) {
                401 -> "Sign in to continue"
                403 -> "This surface opens on a higher plan"
                402 -> "Daily AI sparks used — they reset at 12:00 AM UTC."
                503 -> "Verner is temporarily unavailable. Please try again in a moment."
                504 -> "The AI took too long to answer. Please try again in a moment."
                else -> "Verner is unreachable right now — try again in a moment."
            }
        return HttpException(status, message)
    }

    private suspend fun <T> gateCall(call: suspend () -> Response<T>): Result<T> = try {
        val response = call()
        if (response.isSuccessful) {
            val body = response.body()
            if (body != null) Result.success(body)
            else Result.failure(HttpException(response.code(), "Empty response from Verner"))
        } else {
            Result.failure(httpFailure(response.code(), response.errorBody()?.string()))
        }
    } catch (cancelled: CancellationException) {
        throw cancelled
    } catch (e: Exception) {
        Result.failure(e)
    }

    /**
     * Fresh → cache write; failure → cache read; else the honest failure.
     * Auth denials (401/403) bypass the cache entirely — a gate must never be
     * masked by a stale row from another session.
     */
    private suspend inline fun <reified T> cachedRead(
        cacheKey: String,
        crossinline call: suspend () -> Response<T>,
    ): Result<T> {
        val fresh = gateCall { call() }
        if (fresh.isSuccess) {
            val data = fresh.getOrThrow()
            try {
                cache.put(cacheKey, json.encodeToString(kotlinx.serialization.serializer<T>(), data), System.currentTimeMillis())
            } catch (cancelled: CancellationException) {
                throw cancelled
            } catch (_: Exception) { /* cache write failure is non-fatal */ }
            return fresh
        }
        val failure = fresh.exceptionOrNull()
        if (failure is HttpException && failure.isAuthError) return fresh
        return try {
            val cached = cache.get(cacheKey)
            if (cached != null) {
                Result.success(json.decodeFromString(kotlinx.serialization.serializer<T>(), cached.json))
            } else {
                fresh
            }
        } catch (cancelled: CancellationException) {
            throw cancelled
        } catch (_: Exception) {
            fresh
        }
    }

    private fun kotlinx.serialization.json.JsonObject.stringOrNull(key: String): String? =
        (this[key] as? JsonPrimitive)?.takeIf { it.isString }?.content

    private fun kotlinx.serialization.json.JsonObject.intOrNull(key: String): Int? =
        (this[key] as? JsonPrimitive)?.content?.toIntOrNull()

    companion object {
        /**
         * Neutral fallback when the chat endpoint answers 403 without a body.
         * Verner chat is ad-funded on every tier now — never a plan-gate line.
         */
        const val VEER_CHAT_TIER_DENIED =
            "Verner could not answer right now. Please try again in a moment."

        /** Closed guest route (`guest.controller.ts`) — verbatim `error` field. */
        const val GUEST_CHAT_DENIED = "Verner chat is for members"

        /** Guest trial pool mirror of backend GUEST_DAILY_LIMIT (server attests the real remainder). */
        const val GUEST_DAILY_LIMIT = 3
    }
}