package com.ravikisan.platform.compose.ui.screens.ai

import com.ravikisan.platform.compose.core.contract.UserDto
import com.ravikisan.platform.compose.data.FakeSessionStore
import com.ravikisan.platform.compose.ui.screens.ai.local.FakeAiChatRepository
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test
import com.ravikisan.platform.compose.MainDispatcherRule

class AiDeepDiveViewModelTest {

    @get:org.junit.Rule val mainDispatcherRule = MainDispatcherRule()

    private fun vm(
        repo: FakeAiChatRepository = FakeAiChatRepository(),
        session: FakeSessionStore = FakeSessionStore().apply {
            storedToken = "tok"
            storedUser = UserDto(id = "u1", tier = "plus")
        },
    ) = AiDeepDiveViewModel(repo, session, CoroutineScope(Dispatchers.Unconfined))

    @Test
    fun `defaults match the website studio`() {
        val studio = vm()
        assertEquals("physics", studio.state.value.subject)
        assertEquals("12", studio.state.value.classLevel)
        assertEquals("exam-mastery", studio.state.value.depth)
    }

    @Test
    fun `empty topic shows the website validation copy`() {
        val studio = vm()
        studio.deepDive()
        assertEquals("Please enter a concept or question to deep-dive into.", studio.state.value.error)
    }

    @Test
    fun `deep dive sends depth and photo and persists the tool deep-dive turn`() {
        val repo = FakeAiChatRepository()
        val studio = vm(repo)
        studio.updateTopic("Lenz's law")
        studio.selectDepth("deep-synthesis")
        studio.attachImage("data:image/png;base64,AAAA", 1024)
        studio.deepDive()
        val call = repo.deepDiveCalls.single()
        assertEquals("deep-synthesis", call.depth)
        assertEquals(listOf("data:image/png;base64,AAAA"), call.images)
        assertEquals("Deep synthesis complete!", studio.state.value.notice)
        assertEquals("tool:deep-dive", repo.savedTurns.single().first)
    }

    @Test
    fun `oversized photo is rejected with the website copy`() {
        val studio = vm()
        studio.attachImage("data:image/png;base64,AAAA", 5L * 1024 * 1024)
        assertEquals("Image size must be under 4MB", studio.state.value.error)
        assertNull(studio.state.value.imagePreview)
    }

    @Test
    fun `preset fills topic subject and class together`() {
        val studio = vm()
        studio.applyPreset(2)
        assertEquals("biology", studio.state.value.subject)
        assertEquals("12", studio.state.value.classLevel)
        assertEquals(true, studio.state.value.topic.contains("DNA replication"))
    }
}