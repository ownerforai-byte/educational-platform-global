package com.ravikisan.platform.compose.ui.components.agent

import com.ravikisan.platform.compose.core.contract.PageAgentFactDto
import com.ravikisan.platform.compose.core.contract.PageAgentLaneDto
import com.ravikisan.platform.compose.core.contract.PageAgentModelDto
import com.ravikisan.platform.compose.core.contract.PageAgentQuestionDto
import com.ravikisan.platform.compose.core.contract.PageAgentRequestDto
import com.ravikisan.platform.compose.core.contract.PageAgentResponseDto
import com.ravikisan.platform.compose.data.repository.PageAgentRepository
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
}
