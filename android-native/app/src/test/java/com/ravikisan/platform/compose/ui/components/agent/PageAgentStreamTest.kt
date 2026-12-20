package com.ravikisan.platform.compose.ui.components.agent

import com.ravikisan.platform.compose.core.contract.PageAgentFactDto
import com.ravikisan.platform.compose.core.contract.PageAgentQuestionDto
import com.ravikisan.platform.compose.core.contract.PageAgentRequestDto
import com.ravikisan.platform.compose.core.contract.PageAgentResponseDto
import com.ravikisan.platform.compose.core.contract.PageAgentSourceDto
import com.ravikisan.platform.compose.core.network.HttpException
import com.ravikisan.platform.compose.data.repository.AiStreamChunk
import com.ravikisan.platform.compose.data.repository.PageAgentRepository
import com.ravikisan.platform.compose.ui.screens.ai.local.FakeAiChatRepository
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.test.UnconfinedTestDispatcher
import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

@OptIn(ExperimentalCoroutinesApi::class)
class PageAgentStreamTest {

    private class RecordingRepo(
        private val responseBuilder: (PageAgentRequestDto) -> Result<PageAgentResponseDto> = { req ->
            Result.success(
                PageAgentResponseDto(
                    headline = req.pageTitle,
                    summary = "structured reply",
                    keyFacts = listOf(PageAgentFactDto("Key Trap", "Check SI units")),
                    questions = listOf(
                        PageAgentQuestionDto(
                            question = "SI unit of resistance?",
                            type = "mcq",
                            options = listOf("Ohm", "Volt"),
                            correctIndex = 0,
                            answer = "Ohm",
                        ),
                    ),
                    sources = listOf(PageAgentSourceDto("Ref", "https://example.com", "example.com")),
                    webSearchUsed = true,
                ),
            )
        },
    ) : PageAgentRepository {
        val requests = mutableListOf<PageAgentRequestDto>()
        override suspend fun fetch(request: PageAgentRequestDto): Result<PageAgentResponseDto> {
            requests.add(request)
            return responseBuilder(request)
        }
    }

    @Test
    fun `initial open runs live SSE stream and structured fetch in combination`() = runTest {
        val dispatcher = UnconfinedTestDispatcher(testScheduler)
        val repo = RecordingRepo()
        val chat = FakeAiChatRepository().apply {
            streamChunks = listOf(
                AiStreamChunk.Content("# Electrostatics\n"),
                AiStreamChunk.Content("## 1. Coulomb's Law\n- Force is inverse-square\n"),
                AiStreamChunk.Done(remaining = null, limit = null, continued = false),
            )
        }
        val vm = PageAgentViewModel(repo, chat, CoroutineScope(SupervisorJob() + dispatcher))
        vm.onContextChanged(
            PageAgentContextResolver.resolve(
                "study/{unitId}",
                mapOf("unitId" to "class-12-notes:physics:electrostatics"),
                frameOverride = FrameOverride(
                    routePattern = "study/{unitId}",
                    frameSummary = "Native Study Notes — physics: Electrostatics | Sections: Gauss Law, Flux",
                ),
            ),
        )

        vm.open()

        val state = vm.state.value
        assertEquals("# Electrostatics\n## 1. Coulomb's Law\n- Force is inverse-square\n", state.summary)
        assertEquals(1, state.facts.size)
        assertEquals(1, state.questions.size)
        assertEquals(1, state.sources.size)
        assertTrue(state.webSearchUsed)
        assertFalse(state.loading)
        assertFalse(state.streaming)
        assertFalse(state.structuredPending)
        assertNull(state.error)
        assertEquals(1, repo.requests.size)
        assertEquals(1, chat.streamCalls.size)
        val sentPrompt = chat.streamCalls.single().turns.last().content
        assertTrue(sentPrompt.contains("Gauss Law"))
        assertTrue(sentPrompt.contains("THEORY FIRST"))
        assertTrue(sentPrompt.contains("NEB Class 11/12 and CEE"))
        assertTrue(sentPrompt.contains("classification tree"))
        assertTrue(sentPrompt.indexOf("## Theory") < sentPrompt.indexOf("## 1. <Branch>"))
    }

    @Test
    fun `follow-up streams live chunks with page info and merges structured facts in combination`() = runTest {
        val dispatcher = UnconfinedTestDispatcher(testScheduler)
        val repo = RecordingRepo()
        val chat = FakeAiChatRepository().apply {
            streamChunks = listOf(
                AiStreamChunk.Content("# Ohm's law\n"),
                AiStreamChunk.Content("## 1. Statement\n- V = IR\n"),
                AiStreamChunk.Done(remaining = null, limit = null, continued = false),
            )
        }
        val vm = PageAgentViewModel(repo, chat, CoroutineScope(SupervisorJob() + dispatcher))
        vm.onContextChanged(
            PageAgentContextResolver.resolve(
                "formulas",
                mapOf("subject" to "physics"),
                frameOverride = FrameOverride(
                    routePattern = "formulas",
                    frameSummary = "Formula sheet: V = IR, P = VI",
                ),
            ),
        )

        vm.askCustom("What is Ohm's law?")

        val entry = vm.state.value.followUps.single()
        assertEquals("# Ohm's law\n## 1. Statement\n- V = IR\n", entry.summary)
        assertEquals(1, entry.facts.size)
        assertEquals(1, entry.questions.size)
        assertFalse(entry.streaming)
        assertFalse(entry.loading)
        assertFalse(vm.state.value.askingFollowUp)
        assertEquals(1, repo.requests.size)
        val sent = chat.streamCalls.single().turns.last().content
        assertTrue(sent.contains("What is Ohm's law?"))
        assertTrue(sent.contains("Formula sheet: V = IR"))
        assertTrue(sent.contains("classification tree"))
        assertEquals("Physics", chat.streamCalls.single().subject)
    }

    @Test
    fun `plan-gated stream falls back to structured page agent reply`() = runTest {
        val dispatcher = UnconfinedTestDispatcher(testScheduler)
        val repo = RecordingRepo()
        val chat = FakeAiChatRepository().apply { streamError = HttpException(403, "Plus only") }
        val vm = PageAgentViewModel(repo, chat, CoroutineScope(SupervisorJob() + dispatcher))
        vm.onContextChanged(PageAgentContextResolver.resolve("periodic-table"))

        vm.askCustom("Trend of atomic radius?")

        assertEquals(1, repo.requests.size)
        assertEquals("structured reply", vm.state.value.followUps.single().summary)
    }

    @Test
    fun `initial page fetch succeeds via SSE stream even when structured page-agent fails with 500`() = runTest {
        val dispatcher = UnconfinedTestDispatcher(testScheduler)
        val failingRepo = RecordingRepo {
            Result.failure(HttpException(500, "AI Page Agent could not load right now (HTTP 500)."))
        }
        val chat = FakeAiChatRepository().apply {
            streamChunks = listOf(
                AiStreamChunk.Content("# Periodic Table\n"),
                AiStreamChunk.Content("## Trends\n- **Ionization Energy**: Increases across period\n"),
                AiStreamChunk.Done(remaining = null, limit = null, continued = false),
            )
        }
        val vm = PageAgentViewModel(failingRepo, chat, CoroutineScope(SupervisorJob() + dispatcher))
        vm.onContextChanged(PageAgentContextResolver.resolve("periodic-table"))

        vm.open()

        assertFalse(vm.state.value.loading)
        assertFalse(vm.state.value.streaming)
        assertFalse(vm.state.value.structuredPending)
        assertNull(vm.state.value.error)
        assertTrue(vm.state.value.hasFetchedCurrentContext)
        assertTrue(vm.state.value.summary.contains("Ionization Energy"))
        assertEquals(1, chat.streamCalls.size)
    }

    @Test
    fun `agent briefing and follow-up auto-save into tool-agent history namespace`() = runTest {
        val dispatcher = UnconfinedTestDispatcher(testScheduler)
        val repo = RecordingRepo()
        val chat = FakeAiChatRepository().apply {
            streamChunks = listOf(
                AiStreamChunk.Content("# Electrostatics\n- Charge is quantized"),
                AiStreamChunk.Done(remaining = null, limit = null, continued = false),
            )
        }
        val vm = PageAgentViewModel(repo, chat, CoroutineScope(SupervisorJob() + dispatcher))
        vm.onContextChanged(PageAgentContextResolver.resolve("periodic-table"))

        vm.open()
        val sessionId = vm.state.value.currentSessionId
        assertTrue(sessionId != null && sessionId.startsWith("tool:agent:"))
        assertEquals(1, chat.savedTurns.size)
        assertEquals(sessionId, chat.savedTurns[0].first)
        assertEquals("user", chat.savedTurns[0].second[0].role)
        assertEquals("assistant", chat.savedTurns[0].second[1].role)

        vm.askCustom("Explain shielding effect")
        assertEquals(2, chat.savedTurns.size)
        assertEquals(sessionId, chat.savedTurns[1].first)
        assertEquals("Explain shielding effect", chat.savedTurns[1].second[0].content)
    }

    @Test
    fun `toggleHistory loads saved agent sessions and opens transcript`() = runTest {
        val dispatcher = UnconfinedTestDispatcher(testScheduler)
        val repo = RecordingRepo()
        val chat = FakeAiChatRepository().apply {
            sessionsResult = Result.success(
                com.ravikisan.platform.compose.core.contract.ChatSessionsResponseDto(
                    sessions = listOf(
                        com.ravikisan.platform.compose.core.contract.ChatSessionSummaryDto(
                            session = "tool:agent:abc123",
                            messages = 2,
                            lastMessageAt = "2026-12-20T09:00:00Z",
                            preview = "Periodic Table briefing",
                        ),
                    ),
                ),
            )
            historyResult = Result.success(
                com.ravikisan.platform.compose.core.contract.ChatHistoryResponseDto(
                    messages = listOf(
                        com.ravikisan.platform.compose.core.contract.AiChatHistoryMessageDto("user", "Periodic Table briefing"),
                        com.ravikisan.platform.compose.core.contract.AiChatHistoryMessageDto("assistant", "# Trends\n- Radius decreases"),
                    ),
                ),
            )
        }
        val vm = PageAgentViewModel(repo, chat, CoroutineScope(SupervisorJob() + dispatcher))
        vm.toggleHistory()

        assertTrue(vm.state.value.historyOpen)
        assertEquals(listOf("tool:agent"), chat.sessionPrefixCalls)
        assertEquals(1, vm.state.value.historySessions.size)

        vm.openHistorySession("tool:agent:abc123")
        assertEquals("tool:agent:abc123", vm.state.value.viewingHistorySession)
        assertEquals(2, vm.state.value.viewingHistoryMessages.size)
    }
}
