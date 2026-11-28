package com.ravikisan.platform.compose.ui.screens.aiquiz

import com.ravikisan.platform.compose.core.contract.AiQuizQuestionDto
import com.ravikisan.platform.compose.core.contract.EvaluatedAnswerDto
import com.ravikisan.platform.compose.core.contract.EvaluateAnswersResponseDto
import com.ravikisan.platform.compose.core.contract.GenerateQuestionsResponseDto
import com.ravikisan.platform.compose.core.contract.UserDto
import com.ravikisan.platform.compose.data.FakeSessionStore
import com.ravikisan.platform.compose.ui.screens.ai.local.FakeAiChatRepository
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import com.ravikisan.platform.compose.MainDispatcherRule

class AiQuizViewModelTest {

    @get:org.junit.Rule val mainDispatcherRule = MainDispatcherRule()

    private fun mcq(count: Int = 2) = (0 until count).map { i ->
        AiQuizQuestionDto(
            prompt = "Q$i",
            options = listOf("A", "B", "C", "D"),
            correctIndex = i % 4,
            difficulty = "intermediate",
            subject = "Physics",
            topic = "Kinematics",
            explanation = "Because.",
            format = "mcq",
        )
    }

    private fun vm(
        repo: FakeAiChatRepository = FakeAiChatRepository(),
        session: FakeSessionStore = FakeSessionStore().apply {
            storedToken = "tok"
            storedUser = UserDto(id = "u1", tier = "plus")
        },
    ) = AiQuizViewModel(repo, session, CoroutineScope(Dispatchers.Unconfined))

    @Test
    fun `generate requires a subject first`() {
        val repo = FakeAiChatRepository()
        val quiz = vm(repo)
        quiz.generate()
        assertTrue(repo.generateCalls.isEmpty())
    }

    @Test
    fun `generate sends the full config and enters the quiz phase`() {
        val repo = FakeAiChatRepository().apply {
            generateResult = Result.success(GenerateQuestionsResponseDto(questions = mcq(), attemptId = "attempt-1"))
        }
        val quiz = vm(repo)
        quiz.selectClass("class-12-notes")
        quiz.selectSubject("physics")
        quiz.updateTopic("Newton's second law")
        quiz.selectDifficulty("hard")
        quiz.selectCount(15)
        quiz.selectFormat("true-false")
        quiz.generate()
        val call = repo.generateCalls.single()
        assertEquals("class-12-notes", call.classSlug)
        assertEquals("physics", call.subjectSlug)
        assertEquals("Newton's second law", call.topic)
        assertEquals("hard", call.difficulty)
        assertEquals(15, call.count)
        assertEquals("true-false", call.format)
        assertEquals("quiz", quiz.state.value.phase)
        assertEquals("attempt-1", quiz.state.value.attemptId)
        assertEquals(2, quiz.state.value.questions.size)
    }

    @Test
    fun `choice finish scores locally and persists with the issued attempt`() {
        val repo = FakeAiChatRepository().apply {
            generateResult = Result.success(GenerateQuestionsResponseDto(questions = mcq(), attemptId = "attempt-1"))
        }
        val quiz = vm(repo)
        quiz.selectSubject("physics")
        quiz.generate()
        quiz.selectOption(0, 0) // correct (correctIndex 0)
        quiz.selectOption(1, 3) // wrong (correctIndex 1)
        quiz.finish()
        val state = quiz.state.value
        assertEquals(true, state.showResults)
        assertEquals(2, state.answered)
        assertEquals(1, state.correct)
        assertEquals(50, state.scorePct)
        val saved = repo.savedQuizzes.single()
        assertEquals("attempt-1", saved.attemptId)
        assertEquals(1, saved.correct)
        assertEquals(50, saved.scorePct)
        assertEquals(0, saved.responses?.get(0)?.selectedIndex)
        assertEquals("Physics — 2 questions", saved.title)
    }

    @Test
    fun `writing finish goes through the AI evaluator and saves the report`() {
        val questions = listOf(
            AiQuizQuestionDto(prompt = "Define entropy.", format = "short-answer", modelAnswer = "Disorder measure.", rubric = listOf("state function"), maxScore = 5, topic = "Thermo"),
        )
        val repo = FakeAiChatRepository().apply {
            generateResult = Result.success(GenerateQuestionsResponseDto(questions = questions))
            evaluateResult = Result.success(
                EvaluateAnswersResponseDto(
                    results = listOf(EvaluatedAnswerDto(score = 80, verdict = "correct", feedback = "Good.", modelAnswer = "Disorder measure.", improvements = listOf("Add units"))),
                    summary = "Submission graded.",
                ),
            )
        }
        val quiz = vm(repo)
        quiz.selectSubject("chemistry")
        quiz.selectFormat("short-answer")
        quiz.generate()
        quiz.updateTextAnswer(0, "Entropy measures disorder.")
        quiz.finish()
        val call = repo.evaluateCalls.single()
        assertEquals("short-answer", call.format)
        assertEquals("Entropy measures disorder.", call.items.single().userAnswer)
        assertEquals(listOf("state function"), call.items.single().rubric)
        assertEquals(true, quiz.state.value.showResults)
        assertEquals(80, quiz.state.value.evaluation?.results?.single()?.score)
        val saved = repo.savedQuizzes.single()
        assertEquals(1, saved.correct)
        assertEquals(80, saved.scorePct)
        assertEquals("Entropy measures disorder.", saved.responses?.single()?.answer)
    }

    @Test
    fun `finish is blocked until every item is answered`() {
        val repo = FakeAiChatRepository().apply {
            generateResult = Result.success(GenerateQuestionsResponseDto(questions = mcq()))
        }
        val quiz = vm(repo)
        quiz.selectSubject("physics")
        quiz.generate()
        quiz.selectOption(0, 0)
        quiz.finish()
        assertEquals(false, quiz.state.value.showResults)
        assertTrue(repo.savedQuizzes.isEmpty())
    }

    @Test
    fun `unmigrated storage says the result was shown but not saved`() {
        val repo = FakeAiChatRepository().apply {
            generateResult = Result.success(GenerateQuestionsResponseDto(questions = mcq(1)))
            saveQuizResult = Result.success(com.ravikisan.platform.compose.core.contract.SaveQuizHistoryResponseDto(saved = false, migrated = false))
        }
        val quiz = vm(repo)
        quiz.selectSubject("physics")
        quiz.generate()
        quiz.selectOption(0, 0)
        quiz.finish()
        assertEquals("Your quiz result was shown, but it was not saved to your account.", quiz.state.value.notice)
    }
}