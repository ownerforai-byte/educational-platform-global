package com.ravikisan.platform.compose.ui.screens.ai

import com.ravikisan.platform.compose.core.contract.UserDto
import com.ravikisan.platform.compose.data.FakeSessionStore
import com.ravikisan.platform.compose.data.repository.AiStreamChunk
import com.ravikisan.platform.compose.ui.screens.ai.local.FakeAiChatRepository
import com.ravikisan.platform.compose.ui.screens.ai.local.FakeAiConsolePrefs
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class AiModeConsoleViewModelTest {

    private fun vm(
        repo: FakeAiChatRepository = FakeAiChatRepository(),
        session: FakeSessionStore = FakeSessionStore(),
        prefs: FakeAiConsolePrefs = FakeAiConsolePrefs(),
    ) = AiModeConsoleViewModel(repo, session, prefs, CoroutineScope(Dispatchers.Unconfined))

    @Test
    fun `nepali deep link preselects and persists the mode`() {
        val prefs = FakeAiConsolePrefs().apply { rows["ai_cluster_console_mode"] = "General" }
        val console = vm(prefs = prefs)
        console.start(initialConsole = "nepali")
        assertEquals("नेपाली", console.mode.value)
        assertEquals("नेपाली", prefs.rows["ai_cluster_console_mode"])
    }

    @Test
    fun `grammar deep link preselects Grammar and sends the server console id`() {
        val repo = FakeAiChatRepository()
        val session = FakeSessionStore().apply {
            storedToken = "tok"
            storedUser = UserDto(id = "u1", tier = "plus")
        }
        val console = vm(repo, session)
        console.start(initialConsole = "grammar")
        console.send("Explain clauses")
        assertEquals("grammar", repo.streamCalls.single().console)
        assertTrue(repo.streamCalls.single().turns.first().content.contains("CONSOLE (GRAMMAR)"))
    }

    @Test
    fun `guest quota exhausted shows the exact sign-in copy and never sends`() {
        val repo = FakeAiChatRepository()
        val prefs = FakeAiConsolePrefs().apply { rows["ai_cluster_guest_count"] = "3" }
        val console = vm(repo, prefs = prefs)
        console.start()
        console.send("one more question")
        assertEquals(
            "You've used all your free chat messages for today. Sign in to keep asking Veer and save your chat history.",
            console.error.value,
        )
        assertTrue(repo.streamCalls.isEmpty())
    }

    @Test
    fun `guest count mirrors the server-attested remainder`() {
        val repo = FakeAiChatRepository().apply {
            streamChunks = listOf(AiStreamChunk.Content("ok"), AiStreamChunk.Done(remaining = 1, limit = 3, continued = false))
        }
        val prefs = FakeAiConsolePrefs()
        val console = vm(repo, prefs = prefs)
        console.start()
        console.send("hello")
        assertEquals(2, console.guestCount.value)
        assertEquals("2", prefs.rows["ai_cluster_guest_count"])
    }

    @Test
    fun `signed-in turns persist to the console session`() {
        val repo = FakeAiChatRepository()
        val session = FakeSessionStore().apply {
            storedToken = "tok"
            storedUser = UserDto(id = "u1", tier = "plus")
        }
        val console = vm(repo, session)
        console.start()
        console.send("derive lens maker")
        val (persistSession, turns) = repo.savedTurns.single()
        assertTrue(persistSession.startsWith("${AiHistorySessions.CONSOLE}:"))
        assertEquals(2, turns.size)
        assertEquals(repo.streamCalls.single().session, persistSession)
    }

    @Test
    fun `subject mode carries the subject focus block`() {
        val repo = FakeAiChatRepository()
        val session = FakeSessionStore().apply { storedToken = "tok"; storedUser = UserDto(tier = "plus") }
        val console = vm(repo, session)
        console.start()
        console.selectMode("Physics")
        console.send("why is the sky blue")
        assertTrue(repo.streamCalls.single().turns.first().content.contains("SUBJECT FOCUS (PHYSICS)"))
        assertEquals(null, repo.streamCalls.single().console)
    }
}