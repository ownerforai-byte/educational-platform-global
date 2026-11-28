package com.ravikisan.platform.compose.ui.screens.practice

import com.ravikisan.platform.compose.core.contract.ExamDto
import com.ravikisan.platform.compose.core.contract.ExamQuestionDto
import com.ravikisan.platform.compose.core.contract.MobileQuizQuestion
import com.ravikisan.platform.compose.data.FakeRnApi
import com.ravikisan.platform.compose.data.FakeStudyCache
import com.ravikisan.platform.compose.data.repository.PracticeHistoryRecorder
import com.ravikisan.platform.compose.data.repository.PracticeRepository
import com.ravikisan.platform.compose.ui.screens.practicehistory.local.PracticeAttempt
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Quiz runner flow tests against the REAL repository chain (fake→real swap,
 * session 3). Dispatchers.Unconfined runs the load eagerly.
 */
class QuizRunnerViewModelTest {

    private class RecordingHistoryRecorder : PracticeHistoryRecorder {
        val attempts = mutableListOf<PracticeAttempt>()
        val questions = mutableListOf<List<MobileQuizQuestion>>()

        override suspend fun record(attempt: PracticeAttempt, questions: List<MobileQuizQuestion>) {
            attempts += attempt
            this.questions += questions
        }
    }

    private fun exam() = ExamDto(
        slug = "exam-01",
        title = "NEB Mock Exam 01",
        durationMin = 60,
        questions = (1..3).map { i ->
            ExamQuestionDto(
                id = "e1-q0$i",
                prompt = "Question $i",
                options = listOf("A", "B", "C", "D"),
                correctIndex = i % 4,
                explanation = "Because $i",
            )
        },
    )

    private fun vm(
        api: FakeRnApi = FakeRnApi().apply {
            practiceExamResponses.addLast(retrofit2.Response.success(exam()))
        },
        recorder: RecordingHistoryRecorder = RecordingHistoryRecorder(),
        now: () -> Long = { 1_700_000_000_000L },
    ): QuizRunnerViewModel =
        QuizRunnerViewModel(
            PracticeRepository(api, FakeStudyCache()),
            recorder,
            setId = "exam-01",
            scope = CoroutineScope(Dispatchers.Unconfined),
            now = now,
        ).apply { load() }

    @Test
    fun `loads questions for the exam in order`() {
        val runner = vm()
        assertEquals(3, runner.questions.value.size)
        assertEquals(0, runner.index.value)
        assertEquals("exam-01", runner.setId)
        assertEquals("NEB Mock Exam 01", runner.examTitle)
        assertFalse(runner.loading.value)
        assertNull(runner.error.value)
    }

    @Test
    fun `correct answer increments score on check`() {
        val runner = vm()
        val answer = runner.current!!.answerIndex
        runner.selectOption(answer)
        runner.check()
        assertTrue(runner.checked.value)
        assertTrue(runner.lastAnswerCorrect)
        assertEquals(1, runner.correctCount.value)
    }

    @Test
    fun `wrong answer does not increment score and shows not-correct`() {
        val runner = vm()
        val wrong = runner.current!!.options.indices.first { it != runner.current!!.answerIndex }
        runner.selectOption(wrong)
        runner.check()
        assertFalse(runner.lastAnswerCorrect)
        assertEquals(0, runner.correctCount.value)
    }

    @Test
    fun `next advances and finishes after the last question`() {
        val runner = vm()
        repeat(3) {
            runner.selectOption(runner.current!!.answerIndex)
            runner.check()
            runner.next()
        }
        assertTrue(runner.finished.value)
    }

    @Test
    fun `finishing records one scored attempt with review answers`() {
        val recorder = RecordingHistoryRecorder()
        var time = 1_700_000_000_000L
        val runner = vm(recorder = recorder, now = { time })
        repeat(2) {
            runner.selectOption(runner.current!!.answerIndex)
            runner.check()
            runner.next()
        }
        time += 65_000L
        runner.selectOption(runner.current!!.answerIndex)
        runner.check()
        runner.next()
        runner.next()

        val attempt = recorder.attempts.single()
        assertEquals("NEB Mock Exam 01", attempt.subjectLabel)
        assertEquals(3, attempt.answered)
        assertEquals(3, attempt.correct)
        assertEquals(100, attempt.scorePct)
        assertEquals(55, attempt.xp)
        assertEquals(65, attempt.seconds)
        assertEquals(3, attempt.review.size)
        assertEquals("B. B", attempt.review.first().chosen)
        assertEquals("D. D", attempt.review.last().answer)
        assertTrue(attempt.review.all { it.correct })
        assertEquals(3, recorder.questions.single().size)
        assertEquals("mcq", recorder.questions.single().first().format)
    }

    @Test
    fun `retry reloads and resets every finished-run state`() {
        val api = FakeRnApi().apply {
            practiceExamResponses.addLast(retrofit2.Response.success(exam()))
            practiceExamResponses.addLast(retrofit2.Response.success(exam()))
        }
        val recorder = RecordingHistoryRecorder()
        val runner = vm(api = api, recorder = recorder)
        repeat(3) {
            runner.selectOption(runner.current!!.answerIndex)
            runner.check()
            runner.next()
        }
        assertTrue(runner.finished.value)

        runner.retry()

        assertFalse(runner.finished.value)
        assertFalse(runner.loading.value)
        assertEquals(0, runner.index.value)
        assertEquals(0, runner.correctCount.value)
        assertNull(runner.selected.value)
        assertFalse(runner.checked.value)
        assertEquals(1, recorder.attempts.size)
    }

    @Test
    fun `missing exam surfaces an error state`() {
        val api = FakeRnApi() // no queued exam → 404
        val runner = QuizRunnerViewModel(
            PracticeRepository(api, FakeStudyCache()),
            RecordingHistoryRecorder(),
            setId = "nope",
            scope = CoroutineScope(Dispatchers.Unconfined),
        ).apply { load() }
        assertTrue(runner.error.value != null)
        assertTrue(runner.questions.value.isEmpty())
    }
}
