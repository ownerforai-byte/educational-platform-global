package com.ravikisan.platform.compose.data.api

import com.ravikisan.platform.compose.core.contract.AiChatJsonResponseDto
import com.ravikisan.platform.compose.core.contract.AiClusterChatRequestDto
import com.ravikisan.platform.compose.core.contract.AiSparkUsageDto
import com.ravikisan.platform.compose.core.contract.AiStatusDto
import com.ravikisan.platform.compose.core.contract.ChatHistoryResponseDto
import com.ravikisan.platform.compose.core.contract.ChapterPostResponse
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
import com.ravikisan.platform.compose.core.contract.QuadReplyResponseDto
import com.ravikisan.platform.compose.core.contract.QuadRequestDto
import com.ravikisan.platform.compose.core.contract.QuizHistoryDetailDto
import com.ravikisan.platform.compose.core.contract.QuizHistoryListResponseDto
import com.ravikisan.platform.compose.core.contract.SaveChatHistoryRequestDto
import com.ravikisan.platform.compose.core.contract.SaveChatHistoryResponseDto
import com.ravikisan.platform.compose.core.contract.SaveQuizHistoryRequestDto
import com.ravikisan.platform.compose.core.contract.SaveQuizHistoryResponseDto
import retrofit2.Response
import retrofit2.http.Body
import retrofit2.http.DELETE
import retrofit2.http.GET
import retrofit2.http.Header
import retrofit2.http.POST
import retrofit2.http.Path
import retrofit2.http.Query

/**
 * Wave 3 Cluster D — Retrofit surface over the LIVE `/api/ai` family plus the
 * account chat-history and quiz-history routes the website's AI consoles use.
 *
 * Adapters only: every endpoint already serves the website; no mobile-specific
 * backend route is added. The streaming chat channel (`POST /api/ai
 * {stream:true}`) does NOT live here — it rides the existing OkHttp
 * [com.ravikisan.platform.compose.core.stream.SseClient] inside
 * [com.ravikisan.platform.compose.data.repository.AiChatRepository].
 *
 * The shared OkHttp stack has no auth interceptor (orchestrator-owned), so —
 * exactly like the Wave 1 bank seams in [RnApi] — auth-gated methods take the
 * Bearer header explicitly; the repository reads it from `SessionStore`.
 */
interface AiApi {

    /** `GET /api/ai/spark` — today's AI-spark usage (auth). */
    @GET("api/ai/spark")
    suspend fun sparkUsage(
        @Header("Authorization") authorization: String? = null,
    ): Response<AiSparkUsageDto>

    /** `GET /api/ai/status` — provider-configuration probe (no auth). */
    @GET("api/ai/status")
    suspend fun aiStatus(): Response<AiStatusDto>

    /** `POST /api/ai/solve-math` — Math & Derivation Studio (Plus gate server-side). */
    @POST("api/ai/solve-math")
    suspend fun solveMath(
        @Body body: MathSolveRequestDto,
        @Header("Authorization") authorization: String? = null,
    ): Response<MathSolveResponseDto>

    /** `POST /api/ai/deep-dive` — Deep Concept Studio (Plus gate server-side). */
    @POST("api/ai/deep-dive")
    suspend fun deepDive(
        @Body body: DeepDiveRequestDto,
        @Header("Authorization") authorization: String? = null,
    ): Response<DeepDiveResponseDto>

    /** `POST /api/ai` (`stream = false`) — JSON completion with server web grounding & citations. */
    @POST("api/ai")
    suspend fun chatCompletion(
        @Body body: AiClusterChatRequestDto,
        @Header("Authorization") authorization: String? = null,
    ): Response<AiChatJsonResponseDto>

    /** `POST /api/ai/page-agent` — Context-aware floating Page Agent backed by 3 NIM models + web search. */
    @POST("api/ai/page-agent")
    suspend fun pageAgent(
        @Body body: PageAgentRequestDto,
        @Header("Authorization") authorization: String? = null,
    ): Response<PageAgentResponseDto>

    /** `POST /api/ai/generate-questions` — quiz generation, five formats. */
    @POST("api/ai/generate-questions")
    suspend fun generateQuestions(
        @Body body: GenerateQuestionsRequestDto,
        @Header("Authorization") authorization: String? = null,
    ): Response<GenerateQuestionsResponseDto>

    /** `POST /api/ai/evaluate-answers` — AI grading for writing formats. */
    @POST("api/ai/evaluate-answers")
    suspend fun evaluateAnswers(
        @Body body: EvaluateAnswersRequestDto,
        @Header("Authorization") authorization: String? = null,
    ): Response<EvaluateAnswersResponseDto>

    /** `POST /api/ai/enhance` — prompt enhancer (owner-only on the server). */
    @POST("api/ai/enhance")
    suspend fun enhancePrompt(
        @Body body: EnhancePromptRequestDto,
        @Header("Authorization") authorization: String? = null,
    ): Response<EnhancePromptResponseDto>

    /** `POST /api/ai/quad` — owner's four-model comparison desk (owner-only on the server). */
    @POST("api/ai/quad")
    suspend fun quad(
        @Body body: QuadRequestDto,
        @Header("Authorization") authorization: String? = null,
    ): Response<QuadReplyResponseDto>

    /** `POST /api/ai/history-search` — search my saved conversations (owner-only). */
    @POST("api/ai/history-search")
    suspend fun historySearch(
        @Body body: HistorySearchRequestDto,
        @Header("Authorization") authorization: String? = null,
    ): Response<HistorySearchResponseDto>

    /** `GET /api/chat-history/sessions?prefix=` — conversation list (auth). */
    @GET("api/chat-history/sessions")
    suspend fun chatSessions(
        @Query("prefix") prefix: String? = null,
        @Header("Authorization") authorization: String? = null,
    ): Response<ChatSessionsResponseDto>

    /** `GET /api/chat-history?session=&limit=` — one saved thread, newest-last. */
    @GET("api/chat-history")
    suspend fun chatHistory(
        @Query("session") session: String = "default",
        @Query("limit") limit: Int = 200,
        @Header("Authorization") authorization: String? = null,
    ): Response<ChatHistoryResponseDto>

    /** `POST /api/chat-history` — append a turn batch to a session (auth). */
    @POST("api/chat-history")
    suspend fun saveChatHistory(
        @Body body: SaveChatHistoryRequestDto,
        @Header("Authorization") authorization: String? = null,
    ): Response<SaveChatHistoryResponseDto>

    /** `DELETE /api/chat-history?session=` — clear one session (or all). */
    @DELETE("api/chat-history")
    suspend fun clearChatHistory(
        @Query("session") session: String? = null,
        @Header("Authorization") authorization: String? = null,
    ): Response<ClearChatHistoryResponseDto>

    /** `GET /api/ai-quiz-history?limit=` — completed quizzes, newest first. */
    @GET("api/ai-quiz-history")
    suspend fun quizHistory(
        @Query("limit") limit: Int? = null,
        @Header("Authorization") authorization: String? = null,
    ): Response<QuizHistoryListResponseDto>

    /** `GET /api/ai-quiz-history/:id` — one completed quiz, full payload. */
    @GET("api/ai-quiz-history/{id}")
    suspend fun quizHistoryDetail(
        @Path("id") id: String,
        @Header("Authorization") authorization: String? = null,
    ): Response<QuizHistoryDetailDto>

    /** `POST /api/ai-quiz-history` — save one completed quiz (attempt-verified). */
    @POST("api/ai-quiz-history")
    suspend fun saveQuizHistory(
        @Body body: SaveQuizHistoryRequestDto,
        @Header("Authorization") authorization: String? = null,
    ): Response<SaveQuizHistoryResponseDto>

    /** `DELETE /api/ai-quiz-history` — clear all saved quizzes for the user. */
    @DELETE("api/ai-quiz-history")
    suspend fun clearQuizHistory(
        @Header("Authorization") authorization: String? = null,
    ): Response<ClearChatHistoryResponseDto>

    /**
     * `GET /api/ai/chapter-post?scope=<class>/<subject>/<chapter>` — the saved
     * daily owner-only model paper for one chapter (`{ paper }`, null while
     * queued). Owner-gated server-side; the topic Post tab is its only caller.
     */
    @GET("api/ai/chapter-post")
    suspend fun chapterPost(
        @Query("scope") scope: String,
    ): Response<ChapterPostResponse>
}