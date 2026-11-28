package com.ravikisan.platform.compose.ui.screens.ai

import com.ravikisan.platform.compose.core.contract.MathSolveResponseDto
import com.ravikisan.platform.compose.core.contract.UserDto
import com.ravikisan.platform.compose.core.network.HttpException
import com.ravikisan.platform.compose.data.FakeSessionStore
import com.ravikisan.platform.compose.ui.screens.ai.local.FakeAiChatRepository
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import com.ravikisan.platform.compose.MainDispatcherRule

class AiMathViewModelTest {

    @get:org.junit.Rule val mainDispatcherRule = MainDispatcherRule()

    private fun vm(
        repo: FakeAiChatRepository = FakeAiChatRepository(),
        session: FakeSessionStore = FakeSessionStore().apply {
            storedToken = "tok"
            storedUser = UserDto(id = "u1", tier = "plus")
        },
    ) = AiMathViewModel(repo, session, CoroutineScope(Dispatchers.Unconfined))

    @Test
    fun `empty problem shows the website validation copy`() {
        val chat = vm()
        chat.solve()
        assertEquals("Please enter a math problem or derivation prompt.", chat.state.value.error)
    }

    @Test
    fun `solve sends the live request and persists the tool math turn`() {
        val repo = FakeAiChatRepository()
        val chat = vm(repo)
        chat.updateProblem("Derive the lens maker formula")
        chat.selectSubject("physics")
        chat.selectClass("12")
        chat.solve()
        val state = chat.state.value
        assertEquals(false, state.loading)
        assertEquals("x = 1", state.response?.solution)
        assertEquals("Solution generated successfully!", state.notice)
        assertEquals("physics", repo.mathCalls.single().subject)
        assertEquals("12", repo.mathCalls.single().classLevel)
        assertEquals(true, repo.mathCalls.single().stepByStep)
        assertEquals("tool:math", repo.savedTurns.single().first)
        assertEquals(2, repo.savedTurns.single().second.size)
    }

    @Test
    fun `server denial surfaces verbatim`() {
        val repo = FakeAiChatRepository().apply {
            mathResult = Result.failure(HttpException(403, "Math, diagrams, deep-dive, and quiz open on the Plus plan."))
        }
        val chat = vm(repo)
        chat.updateProblem("x")
        chat.solve()
        assertEquals("Math, diagrams, deep-dive, and quiz open on the Plus plan.", chat.state.value.error)
        assertNull(chat.state.value.response)
    }

    @Test
    fun `preset fills problem subject and class together`() {
        val chat = vm()
        chat.applyPreset(2)
        assertEquals("mathematics", chat.state.value.subject)
        assertEquals("12", chat.state.value.classLevel)
        assertTrue(chat.state.value.problem.contains("integration by parts"))
    }

    @Test
    fun `symbol helper appends LaTeX to the draft`() {
        val chat = vm()
        chat.updateProblem("f(x) = ")
        chat.insertSymbol("\\sqrt{x}")
        assertEquals("f(x) = \\sqrt{x}", chat.state.value.problem)
    }
}