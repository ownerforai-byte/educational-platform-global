package com.ravikisan.platform.compose.ui.screens.ai

import com.ravikisan.platform.compose.core.contract.UserDto
import com.ravikisan.platform.compose.data.FakeSessionStore
import com.ravikisan.platform.compose.ui.screens.ai.local.FakeAiChatRepository
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import com.ravikisan.platform.compose.MainDispatcherRule

class AiSubjectClassroomViewModelTest {

    @get:org.junit.Rule val mainDispatcherRule = MainDispatcherRule()

    private fun vm(
        slug: String = "physics",
        repo: FakeAiChatRepository = FakeAiChatRepository(),
        session: FakeSessionStore = FakeSessionStore().apply {
            storedToken = "tok"
            storedUser = UserDto(id = "u1", tier = "plus")
        },
    ) = AiSubjectClassroomViewModel(repo, session, slug, CoroutineScope(Dispatchers.Unconfined))

    @Test
    fun `classroom history is namespaced to its own subject`() {
        val repo = FakeAiChatRepository()
        val classroom = vm("physics", repo)
        assertTrue(classroom.state.value.activeSession.startsWith("subj:physics:"))
        assertEquals(listOf<String?>("subj:physics:"), repo.sessionPrefixCalls)
    }

    @Test
    fun `the classroom focus block rides the request`() {
        val repo = FakeAiChatRepository()
        val classroom = vm("chemistry", repo)
        classroom.send("balance KMnO4")
        val first = repo.streamCalls.single().turns.first()
        assertEquals("system", first.role)
        assertTrue(first.content.contains("CLASSROOM (CHEMISTRY)"))
    }

    @Test
    fun `nepali classroom keeps its own slug and starters`() {
        val classroom = vm("nepali")
        assertEquals("नेपाली कक्षा — Nepali Classroom", classroom.classroom?.title)
        assertEquals(4, classroom.classroom?.starters?.size)
        assertTrue(classroom.state.value.activeSession.startsWith("subj:nepali:"))
    }

    @Test
    fun `unknown slug renders the honest empty state`() {
        val classroom = vm("astrology")
        assertEquals(null, classroom.classroom)
    }

    @Test
    fun `new conversation stays inside the subject namespace`() {
        val classroom = vm("mathematics")
        val first = classroom.state.value.activeSession
        classroom.newConversation()
        val second = classroom.state.value.activeSession
        assertTrue(second.startsWith("subj:mathematics:"))
        assertTrue(first != second)
        assertTrue(classroom.messages.value.isEmpty())
    }
}