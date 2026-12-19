package com.ravikisan.platform.compose.ui.screens.ai

import com.ravikisan.platform.compose.core.contract.UserDto
import com.ravikisan.platform.compose.data.FakeSessionStore
import com.ravikisan.platform.compose.data.repository.AiStreamChunk
import com.ravikisan.platform.compose.ui.screens.ai.local.FakeAiChatRepository
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.flow
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class AiDiagramsViewModelTest {

    private fun vm(
        repo: FakeAiChatRepository = FakeAiChatRepository(),
        session: FakeSessionStore = FakeSessionStore().apply {
            storedToken = "tok"
            storedUser = UserDto(id = "u1", tier = "plus")
        },
    ) = AiDiagramsViewModel(repo, session, CoroutineScope(Dispatchers.Unconfined))

    @Test
    fun `draw phrases the brief exactly like the website and marks the diagram lane`() {
        val repo = FakeAiChatRepository()
        val hub = vm(repo)
        hub.selectSubject("Chemistry")
        hub.updateTopic("labelled human heart")
        hub.draw()
        val call = repo.streamCalls.single()
        assertEquals("diagram", call.task)
        assertEquals("Chemistry", call.subject)
        assertTrue(call.session!!.startsWith("${AiHistorySessions.DIAGRAMS}:"))
        assertTrue(call.turns.any { it.role == "system" && it.content.isNotBlank() })
        assertEquals(
            "Draw the detailed diagram for this Chemistry topic, in English:\n\nlabelled human heart",
            call.turns.last { it.role == "user" }.content,
        )
        assertEquals("", hub.topic.value)
    }

    @Test
    fun `streamed deltas accumulate into the assistant bubble`() {
        val repo = FakeAiChatRepository().apply {
            streamChunks = listOf(
                AiStreamChunk.Phase("Deriving related concepts, relations & contrasts…"),
                AiStreamChunk.Content("```svg Heart\n<svg></svg>\n```"),
                AiStreamChunk.Done(null, null, null),
            )
        }
        val hub = vm(repo)
        hub.updateTopic("heart")
        hub.draw()
        val last = hub.messages.value.last()
        assertEquals(ChatRole.ASSISTANT, last.role)
        assertTrue(last.text.contains("<svg>"))
        assertEquals(false, last.isStreaming)
        assertEquals(false, hub.isStreaming.value)
        // The turn persists to the diagram history session.
        assertTrue(repo.savedTurns.single().first.startsWith("${AiHistorySessions.DIAGRAMS}:"))
    }

    @Test
    fun `empty stop rolls the turn back and restores the brief`() {
        val repo = object : FakeAiChatRepository() {
            override fun streamChat(
                turns: List<com.ravikisan.platform.compose.data.repository.AiChatTurn>,
                console: String?,
                task: String?,
                subject: String?,
                session: String?,
            ): Flow<AiStreamChunk> = flow { delay(60_000) }
        }
        val hub = vm(repo)
        hub.updateTopic("ray diagram")
        hub.draw()
        assertEquals(true, hub.isStreaming.value)
        hub.stopStreaming()
        assertEquals(false, hub.isStreaming.value)
        assertEquals("ray diagram", hub.topic.value)
        assertTrue(hub.messages.value.isEmpty())
    }

    @Test
    fun `enhance failure keeps the original brief`() {
        val repo = FakeAiChatRepository().apply {
            enhanceResult = Result.failure(RuntimeException("Enhancer unavailable, keeping your original prompt"))
        }
        val hub = vm(repo)
        hub.updateTopic("rough brief")
        hub.enhanceBrief()
        assertEquals("rough brief", hub.topic.value)
        assertEquals(false, hub.enhancing.value)
    }
}
