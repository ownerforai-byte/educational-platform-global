package com.ravikisan.platform.compose.core.contract

import kotlinx.serialization.EncodeDefault
import kotlinx.serialization.ExperimentalSerializationApi
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

/**
 * Wave 3 Cluster D — the AI surfaces family DTOs (one shared streaming/chat
 * repository serves /ai, /ai/math, /ai/deep-dive, /ai/diagrams, /ai/tutor,
 * /ai/search, /ai/workspace, /ai/subjects, /ai/history, /ai-quiz, /chat/nepali
 * and /chat/grammar).
 *
 * Every shape mirrors the LIVE website API client (`frontend/lib/api/ai.ts`,
 * `frontend/lib/api/ai-quiz-history.ts`) and the backend controllers under
 * `backend/src/api/ai/...` — adapters only; all prompt/provider logic stays
 * server-side. Field names are the wire names; the shared Json instance sets
 * `ignoreUnknownKeys` + `explicitNulls = false`, so optional fields absent on
 * the wire decode to their defaults and nulls are omitted on encode.
 */

// ── AI spark meter + status probe ───────────────────────────────────────────

/** `GET /api/ai/spark` — `limit: null` means unlimited (owner). */
@Serializable
data class AiSparkUsageDto(
    val tier: String = "guest",
    val limit: Int? = null,
    val used: Int = 0,
    val remaining: Int? = null,
)

/** `GET /api/ai/status` — configuration probe for the Veer status dot (no auth). */
@Serializable
data class AiStatusDto(
    val configured: Boolean = false,
    val online: Boolean = false,
)

// ── Live chat stream (`POST /api/ai {stream:true}`) ─────────────────────────

/** One wire turn; photos ride ONLY on the latest user turn (website rule). */
@Serializable
data class AiClusterMessageDto(
    val role: String,
    val content: String,
    val images: List<String>? = null,
)

/**
 * Cluster chat request — the live body plus the console/task/subject/session
 * markers the website's `streamChat` forwards. `console` = "nepali" | "grammar";
 * `task` = "diagram" (Diagram Hub lane); the server resolves every provider.
 */
@OptIn(ExperimentalSerializationApi::class)
@Serializable
data class AiClusterChatRequestDto(
    val messages: List<AiClusterMessageDto>,
    @EncodeDefault val stream: Boolean = true,
    val provider: String? = null,
    val console: String? = null,
    val task: String? = null,
    val subject: String? = null,
    val session: String? = null,
    val images: List<String>? = null,
)

// ── Math solver (`POST /api/ai/solve-math`) ─────────────────────────────────

@Serializable
data class MathSolveRequestDto(
    val problem: String,
    val subject: String = "mathematics",
    val classLevel: String = "11",
    val stepByStep: Boolean = true,
    val verification: Boolean = true,
    val images: List<String>? = null,
)

@Serializable
data class MathSolveResponseDto(
    val solution: String = "",
    val provider: String = "",
    val subject: String = "",
    val classLevel: String = "",
    val remaining: Int? = null,
    val limit: Int? = null,
)

// ── Deep Concept Studio (`POST /api/ai/deep-dive`) ──────────────────────────

@Serializable
data class DeepDiveRequestDto(
    val topic: String,
    val subject: String = "science",
    val classLevel: String = "11",
    val depth: String = "exam-mastery",
    val images: List<String>? = null,
)

@Serializable
data class DeepDiveResponseDto(
    val explanation: String = "",
    val provider: String = "",
    val topic: String = "",
    val subject: String = "",
    val classLevel: String = "",
    val depth: String = "",
    val remaining: Int? = null,
    val limit: Int? = null,
)

// ── Quiz studio (`POST /api/ai/generate-questions` + `/evaluate-answers`) ───

/** Per-option rationale keyed A..D (same order as `options`). */
@Serializable
data class QuizOptionAnalysisDto(
    val A: String? = null,
    val B: String? = null,
    val C: String? = null,
    val D: String? = null,
)

/** One generated item — all five formats share this shape (writing fields optional). */
@Serializable
data class AiQuizQuestionDto(
    val prompt: String = "",
    val options: List<String> = emptyList(),
    val correctIndex: Int = 0,
    val difficulty: String = "intermediate",
    val subject: String = "",
    val topic: String = "",
    val explanation: String = "",
    val optionAnalysis: QuizOptionAnalysisDto? = null,
    val format: String? = null,
    val acceptedAnswers: List<String>? = null,
    val modelAnswer: String? = null,
    val rubric: List<String>? = null,
    val maxScore: Int? = null,
)

@OptIn(ExperimentalSerializationApi::class)
@Serializable
data class GenerateQuestionsRequestDto(
    val classSlug: String,
    val subjectSlug: String,
    val topic: String? = null,
    val difficulty: String = "intermediate",
    @EncodeDefault val count: Int = 5,
    val format: String = "mcq",
    val purpose: String? = null,
)

@Serializable
data class GenerateQuestionsResponseDto(
    val questions: List<AiQuizQuestionDto> = emptyList(),
    val topic: String? = null,
    val remaining: Int? = null,
    val limit: Int? = null,
    val attemptId: String? = null,
    val expiresAt: String? = null,
)

@Serializable
data class EvaluateItemDto(
    val prompt: String,
    val userAnswer: String,
    val modelAnswer: String? = null,
    val rubric: List<String>? = null,
    val acceptedAnswers: List<String>? = null,
    val maxScore: Int? = null,
)

@Serializable
data class EvaluateAnswersRequestDto(
    val classSlug: String,
    val subjectSlug: String,
    val topic: String? = null,
    val format: String = "short-answer",
    val items: List<EvaluateItemDto>,
)

@Serializable
data class EvaluatedAnswerDto(
    val score: Int = 0,
    val verdict: String = "incorrect",
    val feedback: String = "",
    val modelAnswer: String = "",
    val improvements: List<String> = emptyList(),
)

@Serializable
data class EvaluateAnswersResponseDto(
    val results: List<EvaluatedAnswerDto> = emptyList(),
    val summary: String = "",
)

// ── Prompt enhancer (`POST /api/ai/enhance`, owner-only on the server) ──────

@Serializable
data class EnhancePromptRequestDto(val prompt: String)

@Serializable
data class EnhancePromptResponseDto(val prompt: String = "")

// ── History console (`POST /api/ai/history-search`, owner-only) ─────────────

@Serializable
data class HistorySearchRequestDto(val question: String)

@Serializable
data class HistorySearchSearchedDto(
    val messages: Int = 0,
    val sessions: Int = 0,
    val attached: Int? = null,
    val terms: List<String>? = null,
)

@Serializable
data class HistorySearchSessionDto(
    val session: String = "",
    val messages: Int = 0,
    val matched: Int = 0,
    val lastMessageAt: String = "",
)

@Serializable
data class HistorySearchResponseDto(
    val response: String = "",
    val searched: HistorySearchSearchedDto = HistorySearchSearchedDto(),
    val sessions: List<HistorySearchSessionDto> = emptyList(),
)

// ── Account chat history (`/api/chat-history`, auth) ────────────────────────

@OptIn(ExperimentalSerializationApi::class)
@Serializable
data class AiChatHistoryMessageDto(
    val id: String? = null,
    @EncodeDefault val role: String = "user",
    val content: String = "",
    @SerialName("created_at") val createdAt: String? = null,
)

@Serializable
data class ChatHistoryResponseDto(
    val messages: List<AiChatHistoryMessageDto> = emptyList(),
    val migrated: Boolean = true,
)

@Serializable
data class ChatSessionSummaryDto(
    val session: String = "",
    val messages: Int = 0,
    val lastMessageAt: String = "",
    val preview: String = "",
)

@Serializable
data class ChatSessionsResponseDto(
    val sessions: List<ChatSessionSummaryDto> = emptyList(),
    val migrated: Boolean = true,
)

@Serializable
data class SaveChatHistoryRequestDto(
    val session: String,
    val messages: List<AiChatHistoryMessageDto>,
)

@Serializable
data class SaveChatHistoryResponseDto(
    val saved: Int = 0,
    val migrated: Boolean = true,
)

@Serializable
data class ClearChatHistoryResponseDto(
    val cleared: Boolean = false,
    val migrated: Boolean = true,
)

// ── Quiz history (`/api/ai-quiz-history`, auth) ─────────────────────────────

/** One answered item — choice formats carry selectedIndex, writing formats answer. */
@Serializable
data class QuizItemResponseDto(
    val selectedIndex: Int? = null,
    val answer: String? = null,
)

@Serializable
data class QuizHistoryRowDto(
    val id: String = "",
    val title: String = "",
    val classSlug: String? = null,
    val subjectSlug: String? = null,
    val topic: String? = null,
    val difficulty: String? = null,
    val format: String? = null,
    val answered: Int = 0,
    val correct: Int = 0,
    val scorePct: Int? = null,
    @SerialName("createdat") val createdAt: String? = null,
)

@Serializable
data class QuizHistoryListResponseDto(
    val rows: List<QuizHistoryRowDto> = emptyList(),
    val migrated: Boolean = true,
)

@Serializable
data class QuizHistoryDetailDto(
    val id: String = "",
    val title: String = "",
    val classSlug: String? = null,
    val subjectSlug: String? = null,
    val topic: String? = null,
    val difficulty: String? = null,
    val format: String? = null,
    val questions: List<AiQuizQuestionDto> = emptyList(),
    val answered: Int = 0,
    val correct: Int = 0,
    val scorePct: Int? = null,
    @SerialName("createdat") val createdAt: String? = null,
    val migrated: Boolean = true,
)

@Serializable
data class SaveQuizHistoryRequestDto(
    val title: String,
    val classSlug: String? = null,
    val subjectSlug: String? = null,
    val topic: String? = null,
    val difficulty: String? = null,
    val format: String? = null,
    val questions: List<AiQuizQuestionDto>,
    val answered: Int = 0,
    val correct: Int = 0,
    val scorePct: Int? = null,
    val attemptId: String? = null,
    val responses: List<QuizItemResponseDto>? = null,
)

@Serializable
data class SaveQuizHistoryResponseDto(
    val saved: Boolean = false,
    val migrated: Boolean = true,
    val verified: Boolean? = null,
)

// ── Non-streaming JSON chat response (`POST /api/ai {stream:false}`) ────────

@Serializable
data class AiAnswerCitationDto(
    val kind: String = "note",
    val id: String = "",
    val title: String = "",
    val subject: String = "",
    val unit: String = "",
    val href: String? = null,
)

@Serializable
data class AiChatJsonResponseDto(
    val response: String = "",
    val citations: List<AiAnswerCitationDto> = emptyList(),
)

// ── Shared error envelope ───────────────────────────────────────────────────

/** Non-2xx JSON body across the AI family (`error` + optional human `message`). */
@Serializable
data class AiErrorBodyDto(
    val error: String? = null,
    val message: String? = null,
    val remaining: Int? = null,
    val limit: Int? = null,
    val errorId: String? = null,
)