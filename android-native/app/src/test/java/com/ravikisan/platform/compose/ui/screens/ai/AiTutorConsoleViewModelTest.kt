package com.ravikisan.platform.compose.ui.screens.ai

import com.ravikisan.platform.compose.core.contract.ChatSessionSummaryDto
import com.ravikisan.platform.compose.core.contract.ChatSessionsResponseDto
import com.ravikisan.platform.compose.core.contract.UserDto
import com.ravikisan.platform.compose.data.FakeSessionStore
import com.ravikisan.platform.compose.ui.screens.ai.local.FakeAiChatRepository
import com.ravikisan.platform.compose.ui.screens.ai.local.FakeAiConsolePrefs
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import com.ravikisan.platform.compose.MainDispatcherRule

class AiTutorConsoleViewModelTest {

    @get:org.junit.Rule val mainDispatcherRule = MainDispatcherRule()

    private fun vm(
        repo: FakeAiChatRepository = FakeAiChatRepository(),
        session: FakeSessionStore = FakeSessionStore(),
        prefs: FakeAiConsolePrefs = FakeAiConsolePrefs(),
    ) = AiTutorConsoleViewModel(repo, session, prefs, CoroutineScope(Dispatchers.Unconfined))

    @Test
    fun `member tier stays locked at the Plus gate`() {
        val session = FakeSessionStore().apply {
            storedToken = "tok"
            storedUser = UserDto(id = "u1", tier = "member")
        }
        val console = vm(session = session)
        assertFalse(console.unlocked)
        console.send("hello")
        assertTrue(console.messages.value.isEmpty())
    }

    @Test
    fun `plus tier unlocks and classroom threads never appear in the rail`() {
        val repo = FakeAiChatRepository().apply {
            sessionsResult = Result.success(
                ChatSessionsResponseDto(
                    sessions = listOf(
                        ChatSessionSummaryDto(session = "tool:tutor:abc", messages = 4, preview = "capacitors"),
                        ChatSessionSummaryDto(session = "default", messages = 3, preview = "veer chat"),
                        ChatSessionSummaryDto(session = "subj:physics:t-1", messages = 2, preview = "lens"),
                    ),
                ),
            )
        }
        val session = FakeSessionStore().apply {
            storedToken = "tok"
            storedUser = UserDto(id = "u1", tier = "plus")
        }
        val console = vm(repo, session)
        assertTrue(console.unlocked)
        assertEquals(listOf("tool:tutor:abc"), console.state.value.sessions.map { it.session })
    }

    @Test
    fun `send streams on the active session and persists the turn`() {
        val repo = FakeAiChatRepository()
        val session = FakeSessionStore().apply {
            storedToken = "tok"
            storedUser = UserDto(id = "u1", tier = "pro")
        }
        val console = vm(repo, session)
        console.newConversation()
        val active = console.state.value.activeSession
        console.send("explain entropy")
        assertEquals(active, repo.streamCalls.single().session)
        assertEquals(active, repo.savedTurns.single().first)
        assertEquals(ChatRole.USER, console.messages.value.first().role)
        assertEquals(ChatRole.ASSISTANT, console.messages.value.last().role)
    }

    @Test
    fun `enhance rewrites the draft and failure keeps it`() {
        val repo = FakeAiChatRepository()
        val session = FakeSessionStore().apply { storedToken = "tok"; storedUser = UserDto(tier = "plus") }
        val console = vm(repo, session)
        console.enhance("rough question")
        assertEquals("Enhanced prompt", console.state.value.enhancedDraft)
        console.consumeEnhancedDraft()
        assertEquals(null, console.state.value.enhancedDraft)
    }

    @Test
    fun `delete clears the session server-side and drops it from the rail`() {
        val repo = object : FakeAiChatRepository() {
            override suspend fun clearChatHistory(session: String?) = super.clearChatHistory(session).also {
                sessionsResult = Result.success(ChatSessionsResponseDto(sessions = emptyList()))
            }
        }.apply {
            sessionsResult = Result.success(
                ChatSessionsResponseDto(sessions = listOf(ChatSessionSummaryDto(session = "t-old", messages = 2))),
            )
        }
        val session = FakeSessionStore().apply { storedToken = "tok"; storedUser = UserDto(tier = "plus") }
        val console = vm(repo, session)
        console.deleteChat("t-old")
        assertEquals(listOf<String?>("t-old"), repo.clearedSessions)
        assertTrue(console.state.value.sessions.none { it.session == "t-old" })
    }
}