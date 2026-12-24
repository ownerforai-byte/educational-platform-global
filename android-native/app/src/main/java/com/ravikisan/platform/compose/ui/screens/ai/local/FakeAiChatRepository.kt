package com.ravikisan.platform.compose.ui.screens.ai.local

import com.ravikisan.platform.compose.core.contract.AiChatHistoryMessageDto
import com.ravikisan.platform.compose.core.contract.AiSparkUsageDto
import com.ravikisan.platform.compose.core.contract.AiStatusDto
import com.ravikisan.platform.compose.core.contract.ChatHistoryResponseDto
import com.ravikisan.platform.compose.core.contract.ChatSessionsResponseDto
import com.ravikisan.platform.compose.core.contract.ClearChatHistoryResponseDto
import com.ravikisan.platform.compose.core.contract.DeepDiveRequestDto
import com.ravikisan.platform.compose.core.contract.DeepDiveResponseDto
import com.ravikisan.platform.compose.core.contract.EvaluateAnswersRequestDto
import com.ravikisan.platform.compose.core.contract.EvaluateAnswersResponseDto
import com.ravikisan.platform.compose.core.contract.GenerateQuestionsRequestDto
import com.ravikisan.platform.compose.core.contract.GenerateQuestionsResponseDto
import com.ravikisan.platform.compose.core.contract.HistorySearchResponseDto
import com.ravikisan.platform.compose.core.contract.MathSolveRequestDto
import com.ravikisan.platform.compose.core.contract.MathSolveResponseDto
import com.ravikisan.platform.compose.core.contract.QuizHistoryDetailDto
import com.ravikisan.platform.compose.core.contract.QuizHistoryListResponseDto
import com.ravikisan.platform.compose.core.contract.SaveChatHistoryResponseDto
import com.ravikisan.platform.compose.core.contract.SaveQuizHistoryRequestDto
import com.ravikisan.platform.compose.core.contract.SaveQuizHistoryResponseDto
import com.ravikisan.platform.compose.data.repository.AiChatRepository
import com.ravikisan.platform.compose.data.repository.AiChatTurn
import com.ravikisan.platform.compose.data.repository.AiStreamChunk
import com.ravikisan.platform.compose.ui.screens.ai.AiConsolePrefs
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.flow

/**
 * Scriptable fake of the ONE shared Cluster D repository for JVM ViewModel
 * tests — replays queued chunks/results and records every call, never touches
 * the network. Lives in local/ per the parity-plan fake rule.
 */
open class FakeAiChatRepository : AiChatRepository {

    data class StreamCall(
        val turns: List<AiChatTurn>,
        val console: String?,
        val task: String?,
        val subject: String?,
        val session: String?,
    )

    val streamCalls = mutableListOf<StreamCall>()
    var streamChunks: List<AiStreamChunk> = listOf(
        AiStreamChunk.Content("Hello"),
        AiStreamChunk.Content(" from Verner"),
        AiStreamChunk.Done(remaining = null, limit = null, continued = false),
    )
    var streamError: Throwable? = null

    override fun streamChat(
        turns: List<AiChatTurn>,
        console: String?,
        task: String?,
        subject: String?,
        session: String?,
    ): Flow<AiStreamChunk> = flow {
        streamCalls.add(StreamCall(turns, console, task, subject, session))
        streamError?.let { throw it }
        streamChunks.forEach { emit(it) }
    }

    var sparkResult: Result<AiSparkUsageDto> =
        Result.success(AiSparkUsageDto(tier = "plus", limit = 25, used = 1, remaining = 24))
    var sparkCalls = 0

    override suspend fun sparkUsage(): Result<AiSparkUsageDto> {
        sparkCalls++
        return sparkResult
    }

    var statusResult: AiStatusDto = AiStatusDto(configured = true, online = true)
    override suspend fun status(): AiStatusDto = statusResult

    var mathResult: Result<MathSolveResponseDto> =
        Result.success(MathSolveResponseDto(solution = "x = 1", provider = "work-lane", subject = "mathematics", classLevel = "11"))
    val mathCalls = mutableListOf<MathSolveRequestDto>()

    override suspend fun solveMath(request: MathSolveRequestDto): Result<MathSolveResponseDto> {
        mathCalls.add(request)
        return mathResult
    }

    var deepDiveResult: Result<DeepDiveResponseDto> =
        Result.success(DeepDiveResponseDto(explanation = "Entropy grows.", provider = "work-lane", topic = "entropy", depth = "exam-mastery"))
    val deepDiveCalls = mutableListOf<DeepDiveRequestDto>()

    override suspend fun deepDive(request: DeepDiveRequestDto): Result<DeepDiveResponseDto> {
        deepDiveCalls.add(request)
        return deepDiveResult
    }

    var generateResult: Result<GenerateQuestionsResponseDto> =
        Result.success(GenerateQuestionsResponseDto(questions = emptyList()))
    val generateCalls = mutableListOf<GenerateQuestionsRequestDto>()

    override suspend fun generateQuestions(request: GenerateQuestionsRequestDto): Result<GenerateQuestionsResponseDto> {
        generateCalls.add(request)
        return generateResult
    }

    var evaluateResult: Result<EvaluateAnswersResponseDto> =
        Result.success(EvaluateAnswersResponseDto(results = emptyList(), summary = "Submission graded."))
    val evaluateCalls = mutableListOf<EvaluateAnswersRequestDto>()

    override suspend fun evaluateAnswers(request: EvaluateAnswersRequestDto): Result<EvaluateAnswersResponseDto> {
        evaluateCalls.add(request)
        return evaluateResult
    }

    var enhanceResult: Result<String> = Result.success("Enhanced prompt")
    override suspend fun enhancePrompt(prompt: String): Result<String> = enhanceResult

    var historySearchResult: Result<HistorySearchResponseDto> =
        Result.success(HistorySearchResponseDto(response = "You asked about capacitors."))
    val historySearchCalls = mutableListOf<String>()

    override suspend fun historySearch(question: String): Result<HistorySearchResponseDto> {
        historySearchCalls.add(question)
        return historySearchResult
    }

    var sessionsResult: Result<ChatSessionsResponseDto> = Result.success(ChatSessionsResponseDto())
    val sessionPrefixCalls = mutableListOf<String?>()

    override suspend fun chatSessions(prefix: String?): Result<ChatSessionsResponseDto> {
        sessionPrefixCalls.add(prefix)
        return sessionsResult
    }

    var historyResult: Result<ChatHistoryResponseDto> = Result.success(ChatHistoryResponseDto())
    override suspend fun chatHistory(session: String, limit: Int): Result<ChatHistoryResponseDto> = historyResult

    val savedTurns = mutableListOf<Pair<String, List<AiChatHistoryMessageDto>>>()
    var saveResult: Result<SaveChatHistoryResponseDto> = Result.success(SaveChatHistoryResponseDto(saved = 2, migrated = true))

    override suspend fun saveChatTurns(
        session: String,
        messages: List<AiChatHistoryMessageDto>,
    ): Result<SaveChatHistoryResponseDto> {
        savedTurns.add(session to messages)
        return saveResult
    }

    val clearedSessions = mutableListOf<String?>()
    override suspend fun clearChatHistory(session: String?): Result<ClearChatHistoryResponseDto> {
        clearedSessions.add(session)
        return Result.success(ClearChatHistoryResponseDto(cleared = true, migrated = true))
    }

    var quizHistoryResult: Result<QuizHistoryListResponseDto> = Result.success(QuizHistoryListResponseDto())
    override suspend fun quizHistory(limit: Int?): Result<QuizHistoryListResponseDto> = quizHistoryResult

    var quizDetailResult: Result<QuizHistoryDetailDto> = Result.success(QuizHistoryDetailDto())
    override suspend fun quizHistoryDetail(id: String): Result<QuizHistoryDetailDto> = quizDetailResult

    val savedQuizzes = mutableListOf<SaveQuizHistoryRequestDto>()
    var saveQuizResult: Result<SaveQuizHistoryResponseDto> = Result.success(SaveQuizHistoryResponseDto(saved = true, migrated = true))

    override suspend fun saveQuizHistory(request: SaveQuizHistoryRequestDto): Result<SaveQuizHistoryResponseDto> {
        savedQuizzes.add(request)
        return saveQuizResult
    }

    var clearQuizCount: Int = 0
    var clearQuizResult: Result<ClearChatHistoryResponseDto> = Result.success(ClearChatHistoryResponseDto(cleared = true, migrated = true))
    override suspend fun clearQuizHistory(): Result<ClearChatHistoryResponseDto> {
        clearQuizCount++
        return clearQuizResult
    }
}

/** In-memory console prefs fake (mode + guest-count persistence). */
class FakeAiConsolePrefs : AiConsolePrefs {
    val rows = mutableMapOf<String, String>()
    override suspend fun read(key: String): String? = rows[key]
    override suspend fun write(key: String, value: String) {
        rows[key] = value
    }
}