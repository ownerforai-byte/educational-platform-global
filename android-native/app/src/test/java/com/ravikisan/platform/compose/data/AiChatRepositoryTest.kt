package com.ravikisan.platform.compose.data

import com.ravikisan.platform.compose.core.contract.AiChatJsonResponseDto
import com.ravikisan.platform.compose.core.contract.AiClusterChatRequestDto
import com.ravikisan.platform.compose.core.contract.AiSparkUsageDto
import com.ravikisan.platform.compose.core.contract.AiStatusDto
import com.ravikisan.platform.compose.core.contract.ChatHistoryResponseDto
import com.ravikisan.platform.compose.core.contract.ChatSessionsResponseDto
import com.ravikisan.platform.compose.core.contract.ClearChatHistoryResponseDto
import com.ravikisan.platform.compose.core.contract.DeepDiveRequestDto
import com.ravikisan.platform.compose.core.contract.DeepDiveResponseDto
import com.ravikisan.platform.compose.core.contract.EnhancePromptRequestDto
import com.ravikisan.platform.compose.core.contract.EnhancePromptResponseDto
import com.ravikisan.platform.compose.core.contract.EvaluateAnswersRequestDto
import com.ravikisan.platform.compose.core.contract.EvaluateAnswersResponseDto
import com.ravikisan.platform.compose.core.contract.GenerateQuestionsRequestDto
import com.ravikisan.platform.compose.core.contract.GenerateQuestionsResponseDto
import com.ravikisan.platform.compose.core.contract.HistorySearchRequestDto
import com.ravikisan.platform.compose.core.contract.HistorySearchResponseDto
import com.ravikisan.platform.compose.core.contract.MathSolveRequestDto
import com.ravikisan.platform.compose.core.contract.MathSolveResponseDto
import com.ravikisan.platform.compose.core.contract.PageAgentRequestDto
import com.ravikisan.platform.compose.core.contract.PageAgentResponseDto
import com.ravikisan.platform.compose.core.contract.QuizHistoryDetailDto
import com.ravikisan.platform.compose.core.contract.QuizHistoryListResponseDto
import com.ravikisan.platform.compose.core.contract.SaveChatHistoryRequestDto
import com.ravikisan.platform.compose.core.contract.SaveChatHistoryResponseDto
import com.ravikisan.platform.compose.core.contract.SaveQuizHistoryRequestDto
import com.ravikisan.platform.compose.core.contract.SaveQuizHistoryResponseDto
import com.ravikisan.platform.compose.core.network.HttpException
import com.ravikisan.platform.compose.core.stream.FakeSseClient
import com.ravikisan.platform.compose.core.stream.SseClient
import com.ravikisan.platform.compose.core.stream.SseParser
import com.ravikisan.platform.compose.data.api.AiApi
import com.ravikisan.platform.compose.data.repository.AiChatTurn
import com.ravikisan.platform.compose.data.repository.AiStreamChunk
import com.ravikisan.platform.compose.data.repository.SseAiChatRepository
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.flow
import kotlinx.coroutines.flow.toList
import kotlinx.coroutines.runBlocking
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.put
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.ResponseBody.Companion.toResponseBody
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import retrofit2.Response
import java.io.IOException
import com.ravikisan.platform.compose.MainDispatcherRule

/**
 * JVM tests for the ONE shared Cluster D streaming/chat repository: SSE frame
 * parsing (the live /api/ai vocabulary), the spark/auth gate copy, guest
 * honesty, and the offline-tolerance contract on cacheable reads.
 */
class AiChatRepositoryTest {

    @get:org.junit.Rule val mainDispatcherRule = MainDispatcherRule()

    private val json = Json { ignoreUnknownKeys = true; explicitNulls = false }

    /** Minimal AiApi fake — every method defaults to an honest empty success. */
    private open class FakeAiApi : AiApi {
            override suspend fun chapterPost(scope: String): Response<com.ravikisan.platform.compose.core.contract.ChapterPostResponse> =
                Response.success(com.ravikisan.platform.compose.core.contract.ChapterPostResponse())
        override suspend fun sparkUsage(authorization: String?): Response<AiSparkUsageDto> =
            Response.success(AiSparkUsageDto(tier = "plus", limit = 25, used = 1, remaining = 24))
        override suspend fun aiStatus(): Response<AiStatusDto> = Response.success(AiStatusDto(true, true))
        override suspend fun quad(
            body: com.ravikisan.platform.compose.core.contract.QuadRequestDto,
            authorization: String?,
        ): Response<com.ravikisan.platform.compose.core.contract.QuadReplyResponseDto> =
            Response.success(com.ravikisan.platform.compose.core.contract.QuadReplyResponseDto())
        override suspend fun solveMath(body: MathSolveRequestDto, authorization: String?): Response<MathSolveResponseDto> =
            Response.success(MathSolveResponseDto())
        override suspend fun deepDive(body: DeepDiveRequestDto, authorization: String?): Response<DeepDiveResponseDto> =
            Response.success(DeepDiveResponseDto())
        override suspend fun chatCompletion(body: AiClusterChatRequestDto, authorization: String?): Response<AiChatJsonResponseDto> =
            Response.success(AiChatJsonResponseDto())
        override suspend fun pageAgent(body: PageAgentRequestDto, authorization: String?): Response<PageAgentResponseDto> =
            Response.success(PageAgentResponseDto())
        override suspend fun generateQuestions(body: GenerateQuestionsRequestDto, authorization: String?): Response<GenerateQuestionsResponseDto> =
            Response.success(GenerateQuestionsResponseDto())
        override suspend fun evaluateAnswers(body: EvaluateAnswersRequestDto, authorization: String?): Response<EvaluateAnswersResponseDto> =
            Response.success(EvaluateAnswersResponseDto())
        override suspend fun enhancePrompt(body: EnhancePromptRequestDto, authorization: String?): Response<EnhancePromptResponseDto> =
            Response.success(EnhancePromptResponseDto())
        override suspend fun historySearch(body: HistorySearchRequestDto, authorization: String?): Response<HistorySearchResponseDto> =
            Response.success(HistorySearchResponseDto())
        override suspend fun chatSessions(prefix: String?, authorization: String?): Response<ChatSessionsResponseDto> =
            Response.success(ChatSessionsResponseDto())
        override suspend fun chatHistory(session: String, limit: Int, authorization: String?): Response<ChatHistoryResponseDto> =
            Response.success(ChatHistoryResponseDto())
        override suspend fun saveChatHistory(body: SaveChatHistoryRequestDto, authorization: String?): Response<SaveChatHistoryResponseDto> =
            Response.success(SaveChatHistoryResponseDto())
        override suspend fun clearChatHistory(session: String?, authorization: String?): Response<ClearChatHistoryResponseDto> =
            Response.success(ClearChatHistoryResponseDto())
        override suspend fun quizHistory(limit: Int?, authorization: String?): Response<QuizHistoryListResponseDto> =
            Response.success(QuizHistoryListResponseDto())
        override suspend fun quizHistoryDetail(id: String, authorization: String?): Response<QuizHistoryDetailDto> =
            Response.success(QuizHistoryDetailDto())
        override suspend fun saveQuizHistory(body: SaveQuizHistoryRequestDto, authorization: String?): Response<SaveQuizHistoryResponseDto> =
            Response.success(SaveQuizHistoryResponseDto())
        override suspend fun clearQuizHistory(authorization: String?): Response<ClearChatHistoryResponseDto> =
            Response.success(ClearChatHistoryResponseDto(cleared = true))
    }

    private fun repo(
        api: AiApi = FakeAiApi(),
        sse: SseClient = FakeSseClient(),
        session: FakeSessionStore = FakeSessionStore().apply { storedToken = "tok" },
        cache: FakeStudyCache = FakeStudyCache(),
    ) = SseAiChatRepository(api, sse, session, cache, json)

    private fun frame(obj: kotlinx.serialization.json.JsonObject) =
        SseParser.Event(event = null, data = obj.toString())

    @Test
    fun `streams content deltas phase and done from the live SSE vocabulary`() = runBlocking {
        val sse = FakeSseClient(
            scripted = listOf(
                frame(buildJsonObject { put("phase", "searching"); put("label", "Researching the topic…") }),
                frame(buildJsonObject { put("content", "Hel") }),
                frame(buildJsonObject { put("content", "lo") }),
                frame(buildJsonObject { put("done", true); put("remaining", 24); put("limit", 25) }),
            ),
        )
        val repository = repo(sse = sse)
        val chunks = repository.streamChat(listOf(AiChatTurn("user", "hi"))).toList()
        assertEquals(4, chunks.size)
        assertEquals(AiStreamChunk.Phase("Researching the topic…"), chunks[0])
        assertEquals(AiStreamChunk.Content("Hel"), chunks[1])
        assertEquals(AiStreamChunk.Content("lo"), chunks[2])
        assertEquals(AiStreamChunk.Done(24, 25, null), chunks[3])
        assertEquals("api/ai", sse.lastUrl.value)
        assertEquals("tok", sse.lastAuthToken.value)
        assertTrue(sse.lastBody.value!!.contains("\"stream\":true"))
    }

    @Test
    fun `request carries the console task subject session markers`() = runBlocking {
        val sse = FakeSseClient(scripted = listOf(frame(buildJsonObject { put("done", true) })))
        val repository = repo(sse = sse)
        repository.streamChat(
            listOf(AiChatTurn("user", "draw")),
            console = "nepali",
            task = "diagram",
            subject = "Physics",
            session = "diagram:abc",
        ).toList()
        val body = sse.lastBody.value!!
        assertTrue(body.contains("\"console\":\"nepali\""))
        assertTrue(body.contains("\"task\":\"diagram\""))
        assertTrue(body.contains("\"subject\":\"Physics\""))
        assertTrue(body.contains("\"session\":\"diagram:abc\""))
    }

    @Test
    fun `signed-out stream mirrors the closed guest route 403`() = runBlocking {
        val repository = repo(session = FakeSessionStore())
        val error = runCatching { repository.streamChat(listOf(AiChatTurn("user", "hi"))).toList() }.exceptionOrNull()
        assertTrue(error is HttpException)
        assertEquals(403, (error as HttpException).status)
        assertEquals("Veer chat is for members", error.message)
    }

    @Test
    fun `server error frame throws an honest failure`() = runBlocking {
        val sse = FakeSseClient(
            scripted = listOf(frame(buildJsonObject { put("error", "AI request failed"); put("errorId", "e1") })),
        )
        val error = runCatching { repo(sse = sse).streamChat(listOf(AiChatTurn("user", "hi"))).toList() }.exceptionOrNull()
        assertTrue(error is HttpException)
        assertEquals(502, (error as HttpException).status)
        assertEquals("AI request failed", error.message)
    }

    @Test
    fun `402 stream failure reproduces the server spark copy with the real limit`() = runBlocking {
        val sse = object : SseClient {
            override fun stream(url: String, authToken: String?, body: String?): Flow<SseParser.Event> = flow {
                throw HttpException(402, "SSE request failed: HTTP 402")
            }
        }
        val error = runCatching { repo(sse = sse).streamChat(listOf(AiChatTurn("user", "hi"))).toList() }.exceptionOrNull()
        assertTrue(error is HttpException)
        assertEquals(402, (error as HttpException).status)
        assertEquals(
            "You've used all 25 AI sparks for today — they reset at 12:00 AM UTC. Plus gets 25/day and Pro gets 50/day.",
            error.message,
        )
    }

    @Test
    fun `403 stream failure surfaces the exact Plus tier denial`() = runBlocking {
        val sse = object : SseClient {
            override fun stream(url: String, authToken: String?, body: String?): Flow<SseParser.Event> = flow {
                throw HttpException(403, "SSE request failed: HTTP 403")
            }
        }
        val error = runCatching { repo(sse = sse).streamChat(listOf(AiChatTurn("user", "hi"))).toList() }.exceptionOrNull()
        assertEquals(SseAiChatRepository.VEER_CHAT_TIER_DENIED, (error as HttpException).message)
    }

    @Test
    fun `studio 403 body message surfaces verbatim`() = runBlocking {
        val api = object : FakeAiApi() {
            override suspend fun solveMath(body: MathSolveRequestDto, authorization: String?): Response<MathSolveResponseDto> =
                Response.error(
                    403,
                    """{"error":"Veer studio opens at Plus","message":"Math, diagrams, deep-dive, and quiz open on the Plus plan."}"""
                        .toResponseBody("application/json".toMediaType()),
                )
        }
        val result = repo(api = api).solveMath(MathSolveRequestDto(problem = "x"))
        assertTrue(result.isFailure)
        assertEquals("Math, diagrams, deep-dive, and quiz open on the Plus plan.", result.exceptionOrNull()!!.message)
        assertEquals(403, (result.exceptionOrNull() as HttpException).status)
    }

    @Test
    fun `chat history fresh write then offline fallback reads cache`() = runBlocking {
        val cache = FakeStudyCache()
        var offline = false
        val api = object : FakeAiApi() {
            override suspend fun chatHistory(session: String, limit: Int, authorization: String?): Response<ChatHistoryResponseDto> {
                if (offline) throw IOException("offline")
                return Response.success(
                    ChatHistoryResponseDto(
                        messages = listOf(com.ravikisan.platform.compose.core.contract.AiChatHistoryMessageDto(role = "user", content = "capacitors")),
                    ),
                )
            }
        }
        val repository = repo(api = api, cache = cache)
        val fresh = repository.chatHistory("default")
        assertTrue(fresh.isSuccess)
        offline = true
        val cached = repository.chatHistory("default")
        assertTrue(cached.isSuccess)
        assertEquals("capacitors", cached.getOrThrow().messages.first().content)
    }

    @Test
    fun `auth denial is never masked by a cache row`() = runBlocking {
        val cache = FakeStudyCache()
        val api = object : FakeAiApi() {
            override suspend fun chatHistory(session: String, limit: Int, authorization: String?): Response<ChatHistoryResponseDto> =
                Response.error(401, """{"error":"Unauthorized"}""".toResponseBody("application/json".toMediaType()))
        }
        val repository = repo(api = api, cache = cache)
        // Warm the cache with a successful read first.
        val warmApi = object : FakeAiApi() {
            override suspend fun chatHistory(session: String, limit: Int, authorization: String?): Response<ChatHistoryResponseDto> =
                Response.success(ChatHistoryResponseDto())
        }
        assertTrue(repo(api = warmApi, cache = cache).chatHistory("default").isSuccess)
        val denied = repository.chatHistory("default")
        assertTrue(denied.isFailure)
        assertTrue((denied.exceptionOrNull() as HttpException).isAuthError)
    }

    @Test
    fun `spark usage signed out is an honest 401`() = runBlocking {
        val result = repo(session = FakeSessionStore()).sparkUsage()
        assertTrue(result.isFailure)
        assertEquals(401, (result.exceptionOrNull() as HttpException).status)
    }

    @Test
    fun `status probe failure reads offline not error`() = runBlocking {
        val api = object : FakeAiApi() {
            override suspend fun aiStatus(): Response<AiStatusDto> = throw IOException("down")
        }
        val status = repo(api = api).status()
        assertEquals(false, status.configured)
        assertEquals(false, status.online)
    }

    @Test
    fun `image frames surface as typed chunks`() = runBlocking {
        val sse = FakeSseClient(
            scripted = listOf(
                frame(buildJsonObject { put("imageStart", 1); put("prompt", "heart"); put("caption", "Heart") }),
                frame(buildJsonObject { put("imageSuccess", 1); put("svg", "<svg></svg>") }),
                frame(buildJsonObject { put("done", true) }),
            ),
        )
        val chunks = repo(sse = sse).streamChat(listOf(AiChatTurn("user", "draw"))).toList()
        assertEquals(AiStreamChunk.ImageStart(1, "heart", "Heart"), chunks[0])
        assertEquals(AiStreamChunk.ImageSuccess(1, null, "<svg></svg>", null), chunks[1])
    }

    @Test
    fun quizProgressKeepsAnswersUntilTheFinalFrame() = runBlocking {
        val sse = FakeSseClient(scripted = listOf(
            frame(buildJsonObject { put("ready", 1) }),
            SseParser.Event(event = null, data = """{"questions":[{"prompt":"Q","options":["A","B"],"correctIndex":1}],"attemptId":"saved"}"""),
        ))
        val ready = mutableListOf<Int>()
        val result = repo(sse = sse).generateWithProgress(
            GenerateQuestionsRequestDto("class-11-notes", "biology"),
        ) { ready.add(it) }.getOrThrow()
        assertEquals(listOf(1), ready)
        assertEquals("saved", result.attemptId)
        assertEquals(1, result.questions.single().correctIndex)
    }
}
