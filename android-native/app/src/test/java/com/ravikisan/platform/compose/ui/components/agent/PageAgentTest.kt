package com.ravikisan.platform.compose.ui.components.agent

import com.ravikisan.platform.compose.core.contract.AiChatHistoryMessageDto
import com.ravikisan.platform.compose.core.contract.AiChatJsonResponseDto
import com.ravikisan.platform.compose.core.contract.AiClusterChatRequestDto
import com.ravikisan.platform.compose.core.contract.AiQuizQuestionDto
import com.ravikisan.platform.compose.core.contract.AiSparkUsageDto
import com.ravikisan.platform.compose.core.contract.AiStatusDto
import com.ravikisan.platform.compose.core.contract.ChatHistoryResponseDto
import com.ravikisan.platform.compose.core.contract.ChatSessionsResponseDto
import com.ravikisan.platform.compose.core.contract.ClearChatHistoryResponseDto
import com.ravikisan.platform.compose.core.contract.DeepDiveRequestDto
import com.ravikisan.platform.compose.core.contract.DeepDiveResponseDto
import com.ravikisan.platform.compose.core.contract.EnhancePromptRequestDto
import com.ravikisan.platform.compose.core.contract.EnhancePromptResponseDto
import com.ravikisan.platform.compose.core.contract.EvaluateAnswersRequestDto
import com.ravikisan.platform.compose.core.contract.EvaluateAnswersResponseDto
import com.ravikisan.platform.compose.core.contract.GenerateQuestionsRequestDto
import com.ravikisan.platform.compose.core.contract.GenerateQuestionsResponseDto
import com.ravikisan.platform.compose.core.contract.HistorySearchRequestDto
import com.ravikisan.platform.compose.core.contract.HistorySearchResponseDto
import com.ravikisan.platform.compose.core.contract.MathSolveRequestDto
import com.ravikisan.platform.compose.core.contract.MathSolveResponseDto
import com.ravikisan.platform.compose.core.contract.PageAgentFactDto
import com.ravikisan.platform.compose.core.contract.PageAgentLaneDto
import com.ravikisan.platform.compose.core.contract.PageAgentModelDto
import com.ravikisan.platform.compose.core.contract.PageAgentQuestionDto
import com.ravikisan.platform.compose.core.contract.PageAgentRequestDto
import com.ravikisan.platform.compose.core.contract.PageAgentResponseDto
import com.ravikisan.platform.compose.core.contract.QuizHistoryDetailDto
import com.ravikisan.platform.compose.core.contract.QuizHistoryListResponseDto
import com.ravikisan.platform.compose.core.contract.SaveChatHistoryRequestDto
import com.ravikisan.platform.compose.core.contract.SaveChatHistoryResponseDto
import com.ravikisan.platform.compose.core.contract.SaveQuizHistoryRequestDto
import com.ravikisan.platform.compose.core.contract.SaveQuizHistoryResponseDto
import com.ravikisan.platform.compose.core.theme.ThemeMode
import com.ravikisan.platform.compose.data.FakeSessionStore
import com.ravikisan.platform.compose.data.api.AiApi
import com.ravikisan.platform.compose.data.repository.NetworkPageAgentRepository
import com.ravikisan.platform.compose.data.repository.PageAgentRepository
import kotlinx.serialization.json.Json
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.ResponseBody.Companion.toResponseBody
import retrofit2.Response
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
class PageAgentTest {

    private class FakePageAgentRepository(
        private val responder: (PageAgentRequestDto) -> Result<PageAgentResponseDto>,
    ) : PageAgentRepository {
        val requests = mutableListOf<PageAgentRequestDto>()

        override suspend fun fetch(request: PageAgentRequestDto): Result<PageAgentResponseDto> {
            requests.add(request)
            return responder(request)
        }
    }

    @Test
    fun `context resolver maps routes to matching templates and subjects`() {
        val mcq = PageAgentContextResolver.resolve("practice")
        assertEquals(PageAgentTemplate.MCQ, mcq.template)

        val cee = PageAgentContextResolver.resolve("exams/cee")
        assertEquals(PageAgentTemplate.MCQ, cee.template)

        val ptable = PageAgentContextResolver.resolve("periodic-table")
        assertEquals(PageAgentTemplate.PERIODIC_TABLE, ptable.template)
        assertEquals("Chemistry", ptable.subject)

        val lab = PageAgentContextResolver.resolve("lab/3d", mapOf("id" to "bio-3d-organelles"))
        assertEquals(PageAgentTemplate.LAB, lab.template)

        val formulas = PageAgentContextResolver.resolve("formulas", mapOf("subject" to "physics"))
        assertEquals(PageAgentTemplate.FORMULAS, formulas.template)
        assertEquals("Physics", formulas.subject)

        val study = PageAgentContextResolver.resolve(
            "study/{unitId}",
            mapOf("unitId" to "class-12-notes:physics:electrostatics"),
        )
        assertEquals(PageAgentTemplate.STUDY_NOTES, study.template)
        assertEquals("Physics", study.subject)
        assertEquals("Electrostatics", study.topic)
    }

    @Test
    fun `does not fetch while closed and triggers fetch immediately upon opening`() = runTest {
        val dispatcher = UnconfinedTestDispatcher(testScheduler)
        val repo = FakePageAgentRepository { req ->
            Result.success(
                PageAgentResponseDto(
                    template = req.template ?: "general",
                    assignedModel = PageAgentModelDto(provider = "nvidia", role = "Deep Concept Agent"),
                    headline = req.pageTitle,
                    summary = "Loaded for ${req.pageTitle}",
                    agents = listOf(
                        PageAgentLaneDto(agentId = "concepts", lensTitle = "Trends"),
                        PageAgentLaneDto(agentId = "mcq_exam", lensTitle = "MCQs"),
                        PageAgentLaneDto(agentId = "applied_data", lensTitle = "Element Data"),
                    ),
                ),
            )
        }
        val vm = PageAgentViewModel(repo, CoroutineScope(SupervisorJob() + dispatcher))

        vm.onContextChanged(PageAgentContextResolver.resolve("periodic-table"))
        assertEquals(0, repo.requests.size)
        assertTrue(vm.state.value.stale)

        vm.open()
        assertEquals(1, repo.requests.size)
        assertEquals("periodic_table", repo.requests.first().template)
        assertFalse(vm.state.value.stale)
        assertEquals("Periodic Table", vm.state.value.headline)
        assertEquals(3, vm.state.value.agents.size)
    }

    @Test
    fun `auto refreshes immediately when page or frame changes while open`() = runTest {
        val dispatcher = UnconfinedTestDispatcher(testScheduler)
        val repo = FakePageAgentRepository { req ->
            Result.success(
                PageAgentResponseDto(
                    template = req.template ?: "general",
                    headline = req.pageTitle,
                    summary = "Summary for ${req.route}",
                ),
            )
        }
        val vm = PageAgentViewModel(repo, CoroutineScope(SupervisorJob() + dispatcher))

        vm.onContextChanged(PageAgentContextResolver.resolve("practice"))
        vm.open()
        assertEquals(1, repo.requests.size)
        assertEquals("mcq", repo.requests[0].template)

        // Navigating to Periodic Table while open triggers fresh fetch and clears selectedAgentId
        vm.selectAgent("mcq_exam")
        vm.onContextChanged(PageAgentContextResolver.resolve("periodic-table"))
        assertEquals(2, repo.requests.size)
        assertEquals("periodic_table", repo.requests[1].template)
        assertEquals("Periodic Table", vm.state.value.headline)
        assertNull(vm.state.value.selectedAgentId)

        // Frame update (element tapped in Periodic Table) triggers live refresh while open
        vm.onContextChanged(
            PageAgentContextResolver.resolve(
                "periodic-table",
                frameOverride = FrameOverride("periodic-table", "Element Oxygen (O, Z=8)", "Oxygen", revision = 1),
            ),
        )
        assertEquals(3, repo.requests.size)
        assertEquals("Oxygen", repo.requests[2].topic)
    }

    @Test
    fun `fetchMore merges unique questions across agents and tracks agent switching`() = runTest {
        val dispatcher = UnconfinedTestDispatcher(testScheduler)
        val repo = FakePageAgentRepository { req ->
            val b = req.batch
            Result.success(
                PageAgentResponseDto(
                    template = "mcq",
                    headline = "Batch $b",
                    summary = "Web grounded batch $b",
                    keyFacts = listOf(PageAgentFactDto("Fact $b", "Detail $b")),
                    questions = listOf(
                        PageAgentQuestionDto(
                            question = "Question from batch $b?",
                            type = "mcq",
                            options = listOf("A", "B", "C", "D"),
                            correctIndex = 1,
                            answer = "B",
                            explanation = "Because B is correct.",
                        ),
                    ),
                    agents = listOf(
                        PageAgentLaneDto(
                            agentId = "concepts",
                            lensTitle = "Core Laws",
                            keyFacts = listOf(PageAgentFactDto("Concept $b", "Law $b")),
                            questions = listOf(
                                PageAgentQuestionDto(question = "Concept Q$b?", answer = "Ans $b"),
                            ),
                        ),
                        PageAgentLaneDto(
                            agentId = "mcq_exam",
                            lensTitle = "Practice MCQs",
                            questions = listOf(
                                PageAgentQuestionDto(question = "Question from batch $b?", answer = "B"),
                            ),
                        ),
                        PageAgentLaneDto(
                            agentId = "applied_data",
                            lensTitle = "Shortcut Facts",
                        ),
                    ),
                    webSearchUsed = true,
                    batch = b,
                ),
            )
        }
        val vm = PageAgentViewModel(repo, CoroutineScope(SupervisorJob() + dispatcher))
        vm.onContextChanged(PageAgentContextResolver.resolve("practice"))
        vm.open()

        assertEquals(1, vm.state.value.batch)
        assertEquals(1, vm.state.value.questions.size)
        assertEquals(3, vm.state.value.agents.size)

        vm.selectMcqOption(0, 2)
        assertEquals(2, vm.state.value.selectedOptions[0])
        assertTrue(0 in vm.state.value.revealedAnswers)

        vm.fetchMore()
        assertEquals(2, repo.requests.size)
        assertEquals(2, repo.requests[1].batch)
        assertEquals(listOf("Question from batch 1?"), repo.requests[1].excludePrompts)
        assertEquals(2, vm.state.value.questions.size)
        assertEquals(2, vm.state.value.facts.size)
        assertEquals(2, vm.state.value.agents[0].questions.size)

        vm.selectAgent("concepts")
        assertEquals("concepts", vm.state.value.selectedAgentId)
        assertTrue(vm.state.value.selectedOptions.isEmpty())
    }

    @Test
    fun `followUp and normal chat append thread without wiping page briefing and forward history`() = runTest {
        val dispatcher = UnconfinedTestDispatcher(testScheduler)
        val repo = FakePageAgentRepository { req ->
            val q = req.userQuery
            Result.success(
                PageAgentResponseDto(
                    template = req.template ?: "periodic_table",
                    headline = q ?: req.pageTitle,
                    summary = if (q != null) "Answer for: $q" else "Initial Periodic Table briefing.",
                    keyFacts = listOf(PageAgentFactDto("Fact", "Detail")),
                    questions = listOf(
                        PageAgentQuestionDto(
                            question = if (q != null) "Related Q on $q" else "Why does atomic radius decrease across a period?",
                            type = "mcq",
                            options = listOf("A", "B", "C", "D"),
                            correctIndex = 0,
                            answer = "Effective nuclear charge increases",
                            explanation = "Electrons enter the same shell while Z increases.",
                        ),
                    ),
                    agents = listOf(
                        PageAgentLaneDto(agentId = "concepts", lensTitle = "Trends"),
                        PageAgentLaneDto(agentId = "mcq_exam", lensTitle = "MCQs"),
                        PageAgentLaneDto(agentId = "applied_data", lensTitle = "Element Data"),
                    ),
                ),
            )
        }
        val vm = PageAgentViewModel(repo, CoroutineScope(SupervisorJob() + dispatcher))
        vm.onContextChanged(PageAgentContextResolver.resolve("periodic-table"))
        vm.open()

        assertEquals("Initial Periodic Table briefing.", vm.state.value.summary)
        assertEquals(0, vm.state.value.followUps.size)

        // Follow up on a generated question
        vm.askFollowUpOnQuestion("Why does atomic radius decrease across a period?")
        assertEquals(2, repo.requests.size)
        assertEquals("Initial Periodic Table briefing.", vm.state.value.summary)
        assertEquals(1, vm.state.value.followUps.size)
        assertFalse(vm.state.value.followUps[0].loading)
        assertTrue(vm.state.value.followUps[0].summary.contains("Answer for:"))
        assertEquals(3, vm.state.value.followUps[0].agents.size)
        assertTrue(repo.requests[1].history.isNotEmpty())

        // Second normal chat turn carries prior conversation history
        vm.askCustom("What about exceptions like Oxygen vs Nitrogen?")
        assertEquals(3, repo.requests.size)
        assertEquals(2, vm.state.value.followUps.size)
        assertTrue(repo.requests[2].history.any { it.role == "user" && it.content.contains("atomic radius") })

        // Changing page clears followUps cleanly for the new context
        vm.onContextChanged(PageAgentContextResolver.resolve("practice"))
        assertEquals(0, vm.state.value.followUps.size)
    }

    @Test
    fun `theory is carried into state and rendered before the classification tree`() = runTest {
        val dispatcher = UnconfinedTestDispatcher(testScheduler)
        val repo = FakePageAgentRepository { req ->
            val q = req.userQuery
            Result.success(
                PageAgentResponseDto(
                    template = req.template ?: "periodic_table",
                    headline = req.pageTitle,
                    theory = if (q != null) "Follow-up theory for: $q" else "Theory: effective nuclear charge rises across a period.",
                    summary = if (q != null) "Answer for: $q" else "Initial Periodic Table briefing.",
                    keyFacts = listOf(PageAgentFactDto("Fact", "Detail")),
                ),
            )
        }
        val vm = PageAgentViewModel(repo, CoroutineScope(SupervisorJob() + dispatcher))
        vm.onContextChanged(PageAgentContextResolver.resolve("periodic-table"))
        vm.open()

        assertEquals(
            "Theory: effective nuclear charge rises across a period.",
            vm.state.value.theory,
        )

        vm.askCustom("Why does radius decrease?")
        assertEquals("Follow-up theory for: Why does radius decrease?", vm.state.value.followUps[0].theory)
        // History forwards the theory-first briefing to the next turn.
        assertTrue(
            repo.requests.last().history.any { it.content.contains("effective nuclear charge") },
        )

        val md = agentTreeMarkdown(
            title = "Periodic Table",
            summary = "Tree summary",
            factsHeading = "Live Knowledge & Key Facts",
            facts = listOf(PageAgentFactDto("Radius", "Decreases across a period")),
            theory = "Theory text first",
        )
        assertTrue(md.indexOf("## Theory") in 0 until md.indexOf("Tree summary"))
        assertTrue(md.indexOf("Theory text first") < md.indexOf("## Live Knowledge & Key Facts"))
    }

    @Test
    fun `unauthenticated user shows login prompt instead of fetching or showing error`() = runTest {
        val dispatcher = UnconfinedTestDispatcher(testScheduler)
        val repo = FakePageAgentRepository { req ->
            Result.success(
                PageAgentResponseDto(
                    template = req.template ?: "general",
                    headline = req.pageTitle,
                    summary = "Loaded after login.",
                ),
            )
        }
        val session = FakeSessionStore().apply { storedToken = null }
        val vm = PageAgentViewModel(repo, session, CoroutineScope(SupervisorJob() + dispatcher))

        vm.onContextChanged(PageAgentContextResolver.resolve("home"))
        vm.open()

        assertEquals(0, repo.requests.size)
        assertTrue(vm.state.value.requiresLogin)
        assertNull(vm.state.value.error)

        session.storedToken = "tok-123"
        vm.onAuthChanged(true)

        assertFalse(vm.state.value.requiresLogin)
        assertEquals(1, repo.requests.size)
        assertEquals("Loaded after login.", vm.state.value.summary)
    }

    @Test
    fun `network repository falls back to parallel live AI routes when page-agent returns 404`() = runTest {
        val fakeApi = object : AiApi {
            override suspend fun chapterPost(scope: String): Response<com.ravikisan.platform.compose.core.contract.ChapterPostResponse> =
                Response.success(com.ravikisan.platform.compose.core.contract.ChapterPostResponse())
            var chatCalls = 0
            override suspend fun quad(
                body: com.ravikisan.platform.compose.core.contract.QuadRequestDto,
                authorization: String?,
            ): Response<com.ravikisan.platform.compose.core.contract.QuadReplyResponseDto> =
                Response.success(com.ravikisan.platform.compose.core.contract.QuadReplyResponseDto())
            override suspend fun sparkUsage(authorization: String?): Response<AiSparkUsageDto> =
                Response.success(AiSparkUsageDto())
            override suspend fun aiStatus(): Response<AiStatusDto> =
                Response.success(AiStatusDto())
            override suspend fun solveMath(body: MathSolveRequestDto, authorization: String?): Response<MathSolveResponseDto> =
                Response.success(MathSolveResponseDto())
            override suspend fun deepDive(body: DeepDiveRequestDto, authorization: String?): Response<DeepDiveResponseDto> =
                Response.success(DeepDiveResponseDto())
            override suspend fun chatCompletion(body: AiClusterChatRequestDto, authorization: String?): Response<AiChatJsonResponseDto> {
                chatCalls++
                val text = if (chatCalls == 1) {
                    """{"headline":"Electrostatics Brief","summary":"Gauss law links flux to enclosed charge.","keyFacts":[{"label":"Flux","detail":"phi = q / e0"}],"questions":[]}""" +
                        "\n---\n[MIT Notes](https://ocw.mit.edu/electrostatics)"
                } else {
                    "- **Trap**: Zero net flux does not guarantee zero electric field.\n- **Unit**: N m^2 / C"
                }
                return Response.success(AiChatJsonResponseDto(response = text))
            }
            override suspend fun pageAgent(body: PageAgentRequestDto, authorization: String?): Response<PageAgentResponseDto> =
                Response.error(404, """{"error":"Not found"}""".toResponseBody("application/json".toMediaType()))
            override suspend fun generateQuestions(body: GenerateQuestionsRequestDto, authorization: String?): Response<GenerateQuestionsResponseDto> =
                Response.success(
                    GenerateQuestionsResponseDto(
                        topic = body.topic,
                        questions = listOf(
                            AiQuizQuestionDto(
                                prompt = "SI unit of electric flux?",
                                options = listOf("N m^2 C^-1", "N C^-1", "V m^-1", "C m"),
                                correctIndex = 0,
                                explanation = "Flux = E * A = (N/C) * m^2.",
                            ),
                        ),
                    ),
                )
            override suspend fun evaluateAnswers(body: EvaluateAnswersRequestDto, authorization: String?): Response<EvaluateAnswersResponseDto> =
                Response.success(EvaluateAnswersResponseDto())
            override suspend fun enhancePrompt(body: EnhancePromptRequestDto, authorization: String?): Response<EnhancePromptResponseDto> =
                Response.success(EnhancePromptResponseDto())
            override suspend fun historySearch(body: HistorySearchRequestDto, authorization: String?): Response<HistorySearchResponseDto> =
                Response.success(HistorySearchResponseDto())
            override suspend fun chatSessions(prefix: String?, authorization: String?): Response<ChatSessionsResponseDto> =
                Response.success(ChatSessionsResponseDto())
            override suspend fun chatHistory(session: String, limit: Int, authorization: String?): Response<ChatHistoryResponseDto> =
                Response.success(ChatHistoryResponseDto())
            override suspend fun saveChatHistory(body: SaveChatHistoryRequestDto, authorization: String?): Response<SaveChatHistoryResponseDto> =
                Response.success(SaveChatHistoryResponseDto())
            override suspend fun clearChatHistory(session: String?, authorization: String?): Response<ClearChatHistoryResponseDto> =
                Response.success(ClearChatHistoryResponseDto())
            override suspend fun quizHistory(limit: Int?, authorization: String?): Response<QuizHistoryListResponseDto> =
                Response.success(QuizHistoryListResponseDto())
            override suspend fun quizHistoryDetail(id: String, authorization: String?): Response<QuizHistoryDetailDto> =
                Response.success(QuizHistoryDetailDto())
            override suspend fun saveQuizHistory(body: SaveQuizHistoryRequestDto, authorization: String?): Response<SaveQuizHistoryResponseDto> =
                Response.success(SaveQuizHistoryResponseDto())
            override suspend fun clearQuizHistory(authorization: String?): Response<ClearChatHistoryResponseDto> =
                Response.success(ClearChatHistoryResponseDto())
        }

        val session = FakeSessionStore().apply { storedToken = "tok-abc" }
        val repo = NetworkPageAgentRepository(fakeApi, session, Json { ignoreUnknownKeys = true })
        val result = repo.fetch(
            PageAgentRequestDto(
                route = "study/electrostatics",
                template = "study_notes",
                pageTitle = "Electrostatics",
                subject = "Physics",
            ),
        )

        assertTrue(result.isSuccess)
        val payload = result.getOrThrow()
        assertEquals("Electrostatics Brief", payload.headline)
        assertTrue(payload.summary.contains("Gauss law"))
        assertTrue(payload.keyFacts.any { it.label == "Flux" })
        assertTrue(payload.keyFacts.any { it.label == "Trap" })
        assertEquals(1, payload.questions.size)
        assertEquals(1, payload.sources.size)
        assertEquals("https://ocw.mit.edu/electrostatics", payload.sources.first().url)
        assertEquals(3, payload.agents.size)
    }

    @Test
    fun `global theme mode exposes all 20 palettes including White, Black and Mixes`() {
        assertEquals(20, ThemeMode.values().size)
        assertEquals(ThemeMode.PURE_WHITE, ThemeMode.from("White"))
        assertEquals(ThemeMode.PURE_BLACK, ThemeMode.from("Black"))
        assertEquals(ThemeMode.AURORA_MIX, ThemeMode.from("Aurora Mix"))
        assertEquals(ThemeMode.OCEAN_SAPPHIRE, ThemeMode.from("Ocean Sapphire"))
        assertEquals(ThemeMode.TEAL_LAGOON, ThemeMode.from("Teal Lagoon"))
        assertEquals(ThemeMode.EMERALD_FOREST, ThemeMode.from("emerald_forest"))
        assertEquals(ThemeMode.ROYAL_INDIGO, ThemeMode.from("Royal Indigo"))
    }

    @Test
    fun `network repository falls back to parallel live AI routes when page-agent returns 500`() = runTest {
        val fakeApi = object : AiApi {
            override suspend fun chapterPost(scope: String): Response<com.ravikisan.platform.compose.core.contract.ChapterPostResponse> =
                Response.success(com.ravikisan.platform.compose.core.contract.ChapterPostResponse())
            override suspend fun quad(
                body: com.ravikisan.platform.compose.core.contract.QuadRequestDto,
                authorization: String?,
            ): Response<com.ravikisan.platform.compose.core.contract.QuadReplyResponseDto> =
                Response.success(com.ravikisan.platform.compose.core.contract.QuadReplyResponseDto())
            override suspend fun sparkUsage(authorization: String?): Response<AiSparkUsageDto> =
                Response.success(AiSparkUsageDto())
            override suspend fun aiStatus(): Response<AiStatusDto> =
                Response.success(AiStatusDto())
            override suspend fun solveMath(body: MathSolveRequestDto, authorization: String?): Response<MathSolveResponseDto> =
                Response.success(MathSolveResponseDto())
            override suspend fun deepDive(body: DeepDiveRequestDto, authorization: String?): Response<DeepDiveResponseDto> =
                Response.success(DeepDiveResponseDto())
            override suspend fun chatCompletion(body: AiClusterChatRequestDto, authorization: String?): Response<AiChatJsonResponseDto> =
                Response.success(
                    AiChatJsonResponseDto(
                        response = """{"headline":"Periodic Table Brief","summary":"Trends vary periodically.","keyFacts":[{"label":"Radius","detail":"Decreases across a period"}],"questions":[]}""",
                    ),
                )
            override suspend fun pageAgent(body: PageAgentRequestDto, authorization: String?): Response<PageAgentResponseDto> =
                Response.error(500, """{"error":"AI Page Agent is temporarily unavailable"}""".toResponseBody("application/json".toMediaType()))
            override suspend fun generateQuestions(body: GenerateQuestionsRequestDto, authorization: String?): Response<GenerateQuestionsResponseDto> =
                Response.success(GenerateQuestionsResponseDto())
            override suspend fun evaluateAnswers(body: EvaluateAnswersRequestDto, authorization: String?): Response<EvaluateAnswersResponseDto> =
                Response.success(EvaluateAnswersResponseDto())
            override suspend fun enhancePrompt(body: EnhancePromptRequestDto, authorization: String?): Response<EnhancePromptResponseDto> =
                Response.success(EnhancePromptResponseDto())
            override suspend fun historySearch(body: HistorySearchRequestDto, authorization: String?): Response<HistorySearchResponseDto> =
                Response.success(HistorySearchResponseDto())
            override suspend fun chatSessions(prefix: String?, authorization: String?): Response<ChatSessionsResponseDto> =
                Response.success(ChatSessionsResponseDto())
            override suspend fun chatHistory(session: String, limit: Int, authorization: String?): Response<ChatHistoryResponseDto> =
                Response.success(ChatHistoryResponseDto())
            override suspend fun saveChatHistory(body: SaveChatHistoryRequestDto, authorization: String?): Response<SaveChatHistoryResponseDto> =
                Response.success(SaveChatHistoryResponseDto())
            override suspend fun clearChatHistory(session: String?, authorization: String?): Response<ClearChatHistoryResponseDto> =
                Response.success(ClearChatHistoryResponseDto())
            override suspend fun quizHistory(limit: Int?, authorization: String?): Response<QuizHistoryListResponseDto> =
                Response.success(QuizHistoryListResponseDto())
            override suspend fun quizHistoryDetail(id: String, authorization: String?): Response<QuizHistoryDetailDto> =
                Response.success(QuizHistoryDetailDto())
            override suspend fun saveQuizHistory(body: SaveQuizHistoryRequestDto, authorization: String?): Response<SaveQuizHistoryResponseDto> =
                Response.success(SaveQuizHistoryResponseDto())
            override suspend fun clearQuizHistory(authorization: String?): Response<ClearChatHistoryResponseDto> =
                Response.success(ClearChatHistoryResponseDto())
        }

        val session = FakeSessionStore().apply { storedToken = "tok-500" }
        val repo = NetworkPageAgentRepository(fakeApi, session, Json { ignoreUnknownKeys = true })
        val result = repo.fetch(
            PageAgentRequestDto(
                route = "periodic-table",
                template = "periodic_table",
                pageTitle = "Periodic Table",
                subject = "Chemistry",
            ),
        )

        assertTrue(result.isSuccess)
        val payload = result.getOrThrow()
        assertEquals("Periodic Table Brief", payload.headline)
        assertTrue(payload.keyFacts.any { it.label == "Radius" })
    }
}
