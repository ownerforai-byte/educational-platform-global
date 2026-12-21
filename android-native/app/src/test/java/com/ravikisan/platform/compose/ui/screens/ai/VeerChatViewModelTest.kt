package com.ravikisan.platform.compose.ui.screens.ai

import com.ravikisan.platform.compose.core.contract.ChatHistoryResponseDto
import com.ravikisan.platform.compose.core.contract.ChatSessionSummaryDto
import com.ravikisan.platform.compose.core.contract.ChatSessionsResponseDto
import com.ravikisan.platform.compose.core.contract.AiChatHistoryMessageDto
import com.ravikisan.platform.compose.core.contract.UserDto
import com.ravikisan.platform.compose.core.stream.FakeSseClient
import com.ravikisan.platform.compose.core.stream.SseParser
import com.ravikisan.platform.compose.data.FakeSessionStore
import com.ravikisan.platform.compose.ui.screens.ai.local.FakeAiChatRepository
import com.ravikisan.platform.compose.ui.screens.ai.local.FakeAiConsolePrefs
import com.ravikisan.platform.compose.ui.screens.ai.local.FakeChatStream
import com.ravikisan.platform.compose.ui.screens.mynotes.AccessLevel
import com.ravikisan.platform.compose.ui.screens.mynotes.accessLevelFor
import com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel
import com.ravikisan.platform.compose.ui.screens.study.studyAccessLevelFor
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.toList
import kotlinx.coroutines.launch
import kotlinx.coroutines.runBlocking
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Veer chat VM tests with the fake SSE stream (Agent 4 task 6). Uses
 * Dispatchers.Unconfined + a zero-delay stream so the whole flow runs
 * synchronously inside runBlocking — no coroutines-test dependency needed.
 */
class VeerChatViewModelTest {
    @Test
    fun `selected study format reaches the server and question is sent and saved once`() {
        val repo = FakeAiChatRepository()
        val session = FakeSessionStore().apply {
            storedToken = "tok-a"
            storedUser = UserDto(id = "user-a", role = "member", plan = "plus")
        }
        val vm = VeerChatViewModel(
            stream = FakeChatStream(chunkDelayMs = 0),
            repository = repo,
            sessionStore = session,
            prefs = FakeAiConsolePrefs(),
            scope = CoroutineScope(Dispatchers.Unconfined),
        )
        val store = com.ravikisan.platform.compose.ui.components.chat.ChatStudyWidgetStore
        val previous = store.current()
        try {
            store.select(com.ravikisan.platform.compose.ui.components.chat.ChatStudyWidget.OBJECTIVE)
            vm.send("Quiz me on inertia")
            val turns = repo.streamCalls.single().turns
            assertTrue(turns.first().content.contains("STUDY WIDGET MODE: OBJECTIVE"))
            assertEquals(1, turns.count { it.role == "user" && it.content == "Quiz me on inertia" })
            assertEquals(listOf("user", "assistant"), repo.savedTurns.single().second.map { it.role })
        } finally {
            store.select(previous)
        }
    }


    private fun vm() = VeerChatViewModel(
        stream = FakeChatStream(chunkDelayMs = 0),
        scope = CoroutineScope(Dispatchers.Unconfined),
    )

    @Test
    fun `starts with the welcome assistant message`() {
        val chat = vm()
        assertEquals(1, chat.messages.value.size)
        assertEquals(ChatRole.ASSISTANT, chat.messages.value.first().role)
        assertFalse(chat.messages.value.first().isStreaming)
    }

    @Test
    fun `sending appends user message then streams assistant reply to completion`() = runBlocking {
        val chat = vm()
        chat.send("explain projectile motion")
        // Unconfined + zero delay: the stream completes synchronously.
        assertFalse(chat.isStreaming.value)
        val roles = chat.messages.value.map { it.role }
        assertEquals(listOf(ChatRole.ASSISTANT, ChatRole.USER, ChatRole.ASSISTANT), roles)
        val reply = chat.messages.value.last()
        assertFalse(reply.isStreaming)
        assertTrue(reply.text.contains("projectile", ignoreCase = true))
        return@runBlocking
    }

    @Test
    fun `assistant reply is streamed in multiple chunks`() {
        val stream = FakeChatStream(chunkDelayMs = 0)
        val chunks = mutableListOf<String>()
        runBlocking { stream.stream("hello world this is a test").collect { chunks.add(it) } }
        assertTrue("expected chunked stream, got ${chunks.size}", chunks.size > 1)
        assertEquals("hello world this is a test", chunks.joinToString(""))
    }

    @Test
    fun `empty prompt is ignored`() {
        val chat = vm()
        chat.send("   ")
        assertEquals(1, chat.messages.value.size)
        assertFalse(chat.isStreaming.value)
    }

    @Test
    fun `stopStreaming ends the streaming flag even if job cancelled`() {
        val chat = vm()
        chat.send("hello")
        chat.stopStreaming()
        assertFalse(chat.isStreaming.value)
        assertTrue(chat.messages.value.none { it.isStreaming })
    }

    @Test
    fun `reply is curriculum-aware for known keywords`() {
        val stream = FakeChatStream(chunkDelayMs = 0)
        assertTrue(stream.replyFor("what are vectors").contains("parallelogram", ignoreCase = true))
        assertTrue(stream.replyFor("cell structure").contains("mitochondrion", ignoreCase = true))
    }

    @Test
    fun `SseChatStream always serializes stream true on POST api ai`() = runBlocking {
        val sse = FakeSseClient(
            scripted = listOf(SseParser.Event(data = """{"content":"Hi"}""")),
        )
        val session = FakeSessionStore().apply { storedToken = "tok" }
        val chunks = SseChatStream(sse, session).stream(listOf(ChatTurn(ChatRole.USER, "hello"))).toList()
        assertEquals(listOf("Hi"), chunks)
        assertTrue(
            "expected stream:true in body, got ${sse.lastBody.value}",
            sse.lastBody.value?.contains("\"stream\":true") == true,
        )
    }

    @Test
    fun `accessLevelFor and studyAccessLevelFor resolve plan and premiumStatus`() {
        val plusUser = UserDto(id = "u1", role = "member", plan = "plus")
        val proFlagUser = UserDto(id = "u2", role = "member", premiumStatus = true)
        assertEquals(AccessLevel.PLUS, accessLevelFor(plusUser))
        assertEquals(StudyAccessLevel.PLUS, studyAccessLevelFor(plusUser))
        assertEquals(AccessLevel.PRO, accessLevelFor(proFlagUser))
        assertEquals(StudyAccessLevel.PRO, studyAccessLevelFor(proFlagUser))
    }

    @Test
    fun `deleteSession clears history on server and resets active greeting`() {
        val repo = FakeAiChatRepository().apply {
            sessionsResult = Result.success(
                ChatSessionsResponseDto(
                    sessions = listOf(
                        ChatSessionSummaryDto(session = "c-1", messages = 2, preview = "Kinematics"),
                    ),
                ),
            )
            historyResult = Result.success(
                ChatHistoryResponseDto(
                    messages = listOf(
                        AiChatHistoryMessageDto(role = "user", content = "What is velocity?"),
                        AiChatHistoryMessageDto(role = "assistant", content = "Rate of change of displacement."),
                    ),
                ),
            )
        }
        val session = FakeSessionStore().apply {
            storedToken = "tok-a"
            storedUser = UserDto(id = "user-a", role = "member", plan = "plus")
        }
        val vm = VeerChatViewModel(
            stream = FakeChatStream(chunkDelayMs = 0),
            repository = repo,
            sessionStore = session,
            prefs = FakeAiConsolePrefs(),
            scope = CoroutineScope(Dispatchers.Unconfined),
        )
        assertEquals("c-1", vm.activeSession.value)
        assertEquals(2, vm.messages.value.size)

        // Ensure subsequent refresh reflects deletion.
        repo.sessionsResult = Result.success(ChatSessionsResponseDto(sessions = emptyList()))
        vm.deleteSession("c-1")

        assertEquals(listOf("c-1"), repo.clearedSessions)
        assertTrue(vm.sessions.value.isEmpty())
        assertEquals(listOf(VeerChatViewModel.INITIAL_GREETING), vm.messages.value)
    }

    @Test
    fun `switching signed-in user clears previous user's messages and sessions`() {
        val repo = FakeAiChatRepository().apply {
            sessionsResult = Result.success(
                ChatSessionsResponseDto(
                    sessions = listOf(
                        ChatSessionSummaryDto(session = "c-user-a", messages = 2, preview = "User A note"),
                    ),
                ),
            )
            historyResult = Result.success(
                ChatHistoryResponseDto(
                    messages = listOf(
                        AiChatHistoryMessageDto(role = "user", content = "Private A"),
                        AiChatHistoryMessageDto(role = "assistant", content = "Reply A"),
                    ),
                ),
            )
        }
        val session = FakeSessionStore().apply {
            storedToken = "tok-a"
            storedUser = UserDto(id = "user-a", role = "member", plan = "plus")
        }
        val vm = VeerChatViewModel(
            stream = FakeChatStream(chunkDelayMs = 0),
            repository = repo,
            sessionStore = session,
            prefs = FakeAiConsolePrefs(),
            scope = CoroutineScope(Dispatchers.Unconfined),
        )
        assertEquals(2, vm.messages.value.size)

        // Account B signs in on the same device with no chats yet.
        session.storedToken = "tok-b"
        session.storedUser = UserDto(id = "user-b", role = "member", plan = "plus")
        repo.sessionsResult = Result.success(ChatSessionsResponseDto(sessions = emptyList()))
        repo.historyResult = Result.success(ChatHistoryResponseDto(messages = emptyList()))
        vm.refresh()

        assertTrue(vm.sessions.value.isEmpty())
        assertEquals(listOf(VeerChatViewModel.INITIAL_GREETING), vm.messages.value)
    }

    @Test
    fun `AiHistoryViewModel deleteSession and clearAllHistory call repository clearChatHistory`() {
        val repo = FakeAiChatRepository().apply {
            sessionsResult = Result.success(
                ChatSessionsResponseDto(
                    sessions = listOf(
                        ChatSessionSummaryDto(session = "c-1", messages = 2, preview = "One"),
                        ChatSessionSummaryDto(session = "c-2", messages = 4, preview = "Two"),
                    ),
                ),
            )
        }
        val session = FakeSessionStore().apply {
            storedToken = "tok"
            storedUser = UserDto(id = "user-1", role = "member", plan = "plus")
        }
        val historyVm = AiHistoryViewModel(repo, session, CoroutineScope(Dispatchers.Unconfined))
        assertEquals(2, historyVm.state.value.sessions.size)

        repo.sessionsResult = Result.success(
            ChatSessionsResponseDto(
                sessions = listOf(ChatSessionSummaryDto(session = "c-2", messages = 4, preview = "Two")),
            ),
        )
        historyVm.deleteSession("c-1")
        assertEquals(listOf("c-2"), historyVm.state.value.sessions.map { it.session })

        historyVm.clearAllHistory()
        assertTrue(historyVm.state.value.sessions.isEmpty())
        assertEquals(listOf("c-1", null), repo.clearedSessions)
    }
}
