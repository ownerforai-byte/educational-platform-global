package com.ravikisan.platform.compose.ui.screens.mockexams

import com.ravikisan.platform.compose.core.contract.MobileClassDto
import com.ravikisan.platform.compose.core.contract.MobileSyllabusData
import com.ravikisan.platform.compose.core.contract.MobileSyllabusResponse
import com.ravikisan.platform.compose.core.contract.MobileSubjectDto
import com.ravikisan.platform.compose.core.contract.UserDto
import com.ravikisan.platform.compose.data.FakeRnApi
import com.ravikisan.platform.compose.data.FakeSessionStore
import com.ravikisan.platform.compose.data.FakeStudyCache
import com.ravikisan.platform.compose.data.repository.SyllabusRepository
import com.ravikisan.platform.compose.ui.screens.mockexams.local.FakeMockExamSource
import com.ravikisan.platform.compose.ui.screens.mockexams.local.MockBankResult
import com.ravikisan.platform.compose.ui.screens.mockexams.local.MockExamSource
import com.ravikisan.platform.compose.ui.screens.mockexams.local.PendingBindingMockExamSource
import com.ravikisan.platform.compose.ui.screens.mynotes.AccessLevel
import com.ravikisan.platform.compose.ui.screens.mynotes.hasLevel
import com.ravikisan.platform.compose.ui.screens.studyplan.local.FakeGoalsStore
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import retrofit2.Response

/**
 * `/mock-exams` ViewModel tests — the landed golden `MockExam.kt` algorithm is
 * bound through this VM, so the assertions cover the website's flow: goal-first
 * subject list, seeded paper assembly, OMR answers, auto/self scoring, the
 * answer key, countdown auto-submit and the empty card for an unindexed subject.
 */
class MockExamViewModelTest {

    private val syllabus = MobileSyllabusResponse(
        ok = true,
        data = MobileSyllabusData(
            classes = listOf(
                MobileClassDto(
                    id = "c11",
                    slug = "class-11-notes",
                    name = "Class 11 Notes",
                    subjects = listOf(
                        MobileSubjectDto("s1", "physics", "Physics"),
                        MobileSubjectDto("s2", "chemistry", "Chemistry"),
                    ),
                ),
            ),
        ),
    )

    private fun api() = FakeRnApi().apply { mobileSyllabusResponse = Response.success(syllabus) }

    private fun viewModel(
        goalsRaw: String? = null,
        source: MockExamSource = FakeMockExamSource(),
        api: FakeRnApi = api(),
        session: FakeSessionStore = FakeSessionStore().apply { storedUser = UserDto(id = "u1", tier = "pro") },
    ) = MockExamViewModel(
        FakeGoalsStore(goalsRaw),
        SyllabusRepository(api, FakeStudyCache()),
        source,
        session,
        CoroutineScope(Dispatchers.Unconfined),
    ).apply { init() }

    @Test
    fun `goal subjects come first in the picker`() {
        val vm = viewModel("""{"subjects":["class-11-notes/chemistry"]}""")

        assertEquals(listOf("class-11-notes/chemistry"), vm.state.value.subjects.map { it.key })
        assertEquals("class-11-notes/chemistry", vm.state.value.subjectKey)
    }

    @Test
    fun `all subjects are offered when no goal is set`() {
        val vm = viewModel()

        assertEquals(2, vm.state.value.subjects.size)
        assertEquals("class-11-notes/physics", vm.state.value.subjectKey)
    }

    @Test
    fun `start assembles the paper from both pools`() {
        val vm = viewModel()

        vm.start(seed = 1)

        val paper = vm.state.value.paper
        assertNotNull(paper)
        assertEquals(3, paper!!.objective.size)
        assertEquals(1, paper.written.size)
        // 3 MCQs (1 min each) + 4 written marks × 2 = 11 minutes on the clock.
        assertEquals(11 * 60, vm.state.value.secondsLeft)
        assertEquals(7.0, paper.totalMarks, 0.0)
    }

    @Test
    fun `answering scores correct wrong and blank`() {
        val vm = viewModel()
        vm.start(seed = 1)
        val paper = vm.state.value.paper!!
        val objective = paper.objective

        vm.choose(objective[0].id, objective[0].answer)
        vm.choose(objective[1].id, (objective[1].answer + 1) % objective[1].options.size)
        // objective[2] stays blank
        vm.submit()

        val score = vm.state.value.score!!
        assertEquals(1, score.correct)
        assertEquals(1, score.wrong)
        assertEquals(1, score.blank)
        assertEquals(1, score.objectiveMarks)
    }

    @Test
    fun `written self-marks are clamped to the item maximum`() {
        val vm = viewModel()
        vm.start(seed = 1)
        val written = vm.state.value.paper!!.written.single()

        vm.setMarks(written.id, 9.0)
        vm.submit()
        vm.setMarks(written.id, 9.0)

        assertEquals(4.0, vm.state.value.score!!.writtenMarks, 0.0)
    }

    @Test
    fun `marks are ignored before submitting`() {
        val vm = viewModel()
        vm.start(seed = 1)
        val written = vm.state.value.paper!!.written.single()

        vm.setMarks(written.id, 2.0)

        assertTrue(vm.state.value.marks.isEmpty())
    }

    @Test
    fun `answer key previews every objective item in order`() {
        val vm = viewModel()
        vm.start(seed = 1)
        val paper = vm.state.value.paper!!

        val key = vm.state.value.answerKey

        assertEquals(listOf(1, 2, 3), key.map { it.number })
        key.forEachIndexed { index, row ->
            assertEquals(vm.state.value.paper!!.objective[index].id, row.id)
        }
    }

    @Test
    fun `countdown auto-submits at zero and stops`() {
        val vm = viewModel()
        vm.start(seed = 1)
        val seconds = vm.state.value.secondsLeft

        repeat(seconds) { vm.tick() }
        vm.tick()

        assertTrue(vm.state.value.submitted)
        assertEquals(0, vm.state.value.secondsLeft)
    }

    @Test
    fun `answers are frozen after submitting`() {
        val vm = viewModel()
        vm.start(seed = 1)
        val item = vm.state.value.paper!!.objective[0]
        vm.submit()

        vm.choose(item.id, item.answer)

        assertTrue(vm.state.value.answers.isEmpty())
    }

    @Test
    fun `subject with no pools shows the empty card`() {
        val vm = viewModel(
            source = PendingBindingMockExamSource(),
            api = FakeRnApi().apply { mobileSyllabusResponse = Response.success(syllabus) },
        )

        assertTrue(vm.state.value.empty)
    }

    @Test
    fun `picking another subject clears the paper`() {
        val vm = viewModel()
        vm.start(seed = 1)

        vm.pickSubject("class-11-notes/chemistry")

        assertEquals("class-11-notes/chemistry", vm.state.value.subjectKey)
        assertNull(vm.state.value.paper)
        assertFalse(vm.state.value.submitted)
        assertEquals(0, vm.state.value.secondsLeft)
        // chemistry has no bank in the fake source → website empty card.
        assertTrue(vm.state.value.empty)
    }

    @Test
    fun `plus gate surfaces instead of the empty card and blocks start`() {
        val source = FakeMockExamSource().apply { bankResultOverride = MockBankResult.Gate }
        val vm = viewModel(source = source)

        assertTrue(vm.state.value.bankGate)
        assertFalse(vm.state.value.empty)
        assertNull(vm.state.value.bankError)

        vm.start(seed = 1)
        assertNull(vm.state.value.paper)
    }

    @Test
    fun `offline error surfaces honestly and retry reloads the bank`() {
        val source = FakeMockExamSource().apply {
            bankResultOverride = MockBankResult.Unavailable("Couldn't reach the server")
        }
        val vm = viewModel(source = source)

        assertEquals("Couldn't reach the server", vm.state.value.bankError)
        assertFalse(vm.state.value.empty)
        vm.start(seed = 1)
        assertNull(vm.state.value.paper)

        source.bankResultOverride = null
        vm.retryBank()

        assertNull(vm.state.value.bankError)
        assertFalse(vm.state.value.empty)
        vm.start(seed = 1)
        assertNotNull(vm.state.value.paper)
    }

    @Test
    fun `cached bank flags the offline copy`() {
        val bank = com.ravikisan.platform.compose.core.logic.SubjectPyqBank(
            pyqs = listOf(
                com.ravikisan.platform.compose.core.logic.BankPyqYear(
                    year = 2079,
                    title = "NEB Grade 11 — 2079",
                    units = listOf("kinematics"),
                    questions = listOf(
                        com.ravikisan.platform.compose.core.logic.BankPyqQuestion(
                            question = "State Newton's second law.",
                            marks = "4",
                        ),
                    ),
                ),
            ),
        )
        val source = FakeMockExamSource().apply {
            bankResultOverride = MockBankResult.Ready(bank, fromCache = true)
        }
        val vm = viewModel(source = source)

        assertTrue(vm.state.value.bankFromCache)
        assertFalse(vm.state.value.empty)
        vm.start(seed = 1)
        assertEquals(1, vm.state.value.paper!!.written.size)
    }

    @Test
    fun `switching subject resets the gate and offline flags`() {
        val source = FakeMockExamSource().apply { bankResultOverride = MockBankResult.Gate }
        val vm = viewModel(source = source)
        assertTrue(vm.state.value.bankGate)

        source.bankResultOverride = null
        vm.pickSubject("class-11-notes/chemistry")

        assertFalse(vm.state.value.bankGate)
        assertNull(vm.state.value.bankError)
        assertFalse(vm.state.value.bankFromCache)
    }

    @Test
    fun `pro gate blocks below pro and allows pro and owner`() {
        fun accessFor(session: FakeSessionStore) = viewModel(session = session).state.value.access

        // Signed out → guest; member and plus stay below the pro rung
        // (website sections.ts: /mock-exams minTier "pro").
        assertEquals(AccessLevel.GUEST, accessFor(FakeSessionStore()))
        assertEquals(AccessLevel.MEMBER, accessFor(FakeSessionStore().apply { storedUser = UserDto(id = "m1") }))
        val plus = accessFor(FakeSessionStore().apply { storedUser = UserDto(id = "p1", tier = "plus") })
        assertEquals(AccessLevel.PLUS, plus)
        assertFalse(hasLevel(AccessLevel.GUEST, AccessLevel.PRO))
        assertFalse(hasLevel(AccessLevel.MEMBER, AccessLevel.PRO))
        assertFalse(hasLevel(plus, AccessLevel.PRO))

        // Pro plan opens the section; owner role and the owner allowlist bypass.
        val pro = accessFor(FakeSessionStore().apply { storedUser = UserDto(id = "r1", tier = "pro") })
        assertEquals(AccessLevel.PRO, pro)
        assertTrue(hasLevel(pro, AccessLevel.PRO))
        val ownerRole = accessFor(FakeSessionStore().apply { storedUser = UserDto(id = "o1", role = "owner") })
        assertEquals(AccessLevel.OWNER, ownerRole)
        assertTrue(hasLevel(ownerRole, AccessLevel.PRO))
        val ownerEmail = accessFor(
            FakeSessionStore().apply { storedUser = UserDto(id = "o2", email = "ravikisan1814@gmail.com") },
        )
        assertEquals(AccessLevel.OWNER, ownerEmail)
        assertTrue(hasLevel(ownerEmail, AccessLevel.PRO))
    }

    @Test
    fun `the inner plus bank gate stays separate from the pro route gate`() {
        // A pro viewer still sees the server-side plus gate for the written
        // bank — the route gate (access) does not swallow it.
        val source = FakeMockExamSource().apply { bankResultOverride = MockBankResult.Gate }
        val vm = viewModel(source = source)

        assertTrue(hasLevel(vm.state.value.access, AccessLevel.PRO))
        assertTrue(vm.state.value.bankGate)
    }
}
