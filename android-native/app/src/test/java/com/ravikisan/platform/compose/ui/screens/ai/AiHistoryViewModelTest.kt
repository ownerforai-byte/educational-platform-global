package com.ravikisan.platform.compose.ui.screens.ai

import com.ravikisan.platform.compose.core.contract.HistorySearchResponseDto
import com.ravikisan.platform.compose.core.contract.HistorySearchSearchedDto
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

class AiHistoryViewModelTest {

    @get:org.junit.Rule val mainDispatcherRule = MainDispatcherRule()

    private fun vm(
        repo: FakeAiChatRepository = FakeAiChatRepository(),
        session: FakeSessionStore = FakeSessionStore(),
    ) = AiHistoryViewModel(repo, session, CoroutineScope(Dispatchers.Unconfined))

    @Test
    fun `guests are blocked from the console`() {
        val console = vm()
        assertNull(console.state.value.user)
    }

    @Test
    fun `questions under two characters never reach the endpoint`() {
        val repo = FakeAiChatRepository()
        val session = FakeSessionStore().apply { storedToken = "tok"; storedUser = UserDto(tier = "owner") }
        val console = vm(repo, session)
        console.ask("x")
        assertTrue(repo.historySearchCalls.isEmpty())
    }

    @Test
    fun `ask presents the server answer with its searched counts`() {
        val repo = FakeAiChatRepository().apply {
            historySearchResult = Result.success(
                HistorySearchResponseDto(
                    response = "You discussed capacitors twice.",
                    searched = HistorySearchSearchedDto(messages = 12, sessions = 3, attached = 4),
                ),
            )
        }
        val session = FakeSessionStore().apply { storedToken = "tok"; storedUser = UserDto(tier = "owner") }
        val console = vm(repo, session)
        console.ask("What did we discuss about capacitors?")
        assertEquals("You discussed capacitors twice.", console.state.value.answer?.response)
        assertEquals(12, console.state.value.answer?.searched?.messages)
        assertEquals(false, console.state.value.asking)
    }

    @Test
    fun `server denial surfaces honestly never a fabricated summary`() {
        val repo = FakeAiChatRepository().apply {
            historySearchResult = Result.failure(HttpException(403, "Owner only"))
        }
        val session = FakeSessionStore().apply { storedToken = "tok"; storedUser = UserDto(tier = "plus") }
        val console = vm(repo, session)
        console.ask("capacitors")
        assertEquals("Owner only", console.state.value.error)
        assertNull(console.state.value.answer)
    }
}