package com.ravikisan.platform.compose.ui.screens.srs

import com.ravikisan.platform.compose.core.contract.MobileClassDto
import com.ravikisan.platform.compose.core.contract.MobileSubjectDto
import com.ravikisan.platform.compose.core.contract.MobileSyllabusData
import com.ravikisan.platform.compose.core.contract.MobileSyllabusResponse
import com.ravikisan.platform.compose.core.logic.BankPyqQuestion
import com.ravikisan.platform.compose.core.logic.BankPyqYear
import com.ravikisan.platform.compose.core.logic.SubjectPyqBank
import com.ravikisan.platform.compose.core.logic.buildCards
import com.ravikisan.platform.compose.MainDispatcherRule
import com.ravikisan.platform.compose.data.FakeRnApi
import com.ravikisan.platform.compose.data.FakeStudyCache
import com.ravikisan.platform.compose.data.repository.SyllabusRepository
import com.ravikisan.platform.compose.ui.screens.srs.local.FailingCardSource
import com.ravikisan.platform.compose.ui.screens.srs.local.FakeCardSource
import com.ravikisan.platform.compose.ui.screens.srs.local.FakeSrsReviewStore
import com.ravikisan.platform.compose.ui.screens.srs.local.SrsCardSource
import com.ravikisan.platform.compose.ui.screens.studyplan.local.FakeGoalsStore
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import java.time.LocalDate

/**
 * SRS ViewModel tests (/srs): the golden-tested `buildCards`/`dueQueue`/`sm2`
 * chain over a fixture pyq-bank, review state persisted device-local in the
 * website's exact `neb-srs:v1` JSON shape.
 */
class SrsViewModelTest {

    @get:Rule val mainDispatcherRule = MainDispatcherRule()

    private val today = LocalDate.of(2026, 3, 10)

    private fun api() = FakeRnApi().apply {
        mobileSyllabusResponse = retrofit2.Response.success(
            MobileSyllabusResponse(
                ok = true,
                data = MobileSyllabusData(
                    listOf(
                        MobileClassDto(
                            id = "c1",
                            slug = "class-11-notes",
                            name = "Class 11 Notes",
                            subjects = listOf(MobileSubjectDto("s1", "physics", "Physics")),
                        ),
                    ),
                ),
            ),
        )
    }

    private fun vm(
        srsStore: FakeSrsReviewStore = FakeSrsReviewStore(),
        goalsStore: FakeGoalsStore = FakeGoalsStore(),
        cardSource: SrsCardSource = FakeCardSource(),
        syllabusApi: FakeRnApi = api(),
    ) = SrsViewModel(
        srsStore,
        goalsStore,
        SyllabusRepository(syllabusApi, FakeStudyCache()),
        cardSource,
        CoroutineScope(Dispatchers.Unconfined),
    )

    @Test
    fun `fixture bank builds a three-card deck with a fresh queue`() {
        val vm = vm()
        val state = vm.state.value
        assertEquals("class-11-notes/physics", state.subjectKey)
        assertEquals(3, state.deckSize)
        assertEquals(0, state.dueCount)
        assertEquals(3, state.freshCount)
        // First fresh card = first theory block (stable builder order).
        assertEquals("concept", state.current?.kind)
        assertEquals("Kinematics essentials", state.current?.front)
        assertFalse(state.revealed)
    }

    @Test
    fun `grading writes the SM-2 state device-local and advances the queue`() {
        val srsStore = FakeSrsReviewStore()
        val vm = vm(srsStore = srsStore)
        vm.reveal()
        assertTrue(vm.state.value.revealed)
        val firstId = vm.state.value.current!!.id

        vm.grade(quality = 4, today = today)
        assertTrue(srsStore.writes > 0)
        val decoded = decodeSrsStore(srsStore.raw)
        assertTrue(decoded.containsKey(firstId))
        assertEquals(1, decoded.getValue(firstId).interval)
        // Grading reveals the next fresh card with the answer hidden again.
        assertTrue(vm.state.value.current!!.id != firstId)
        assertFalse(vm.state.value.revealed)
    }

    @Test
    fun `subject without a bank shows the honest empty state`() {
        val goalsStore = FakeGoalsStore().apply {
            kotlinx.coroutines.runBlocking { writeRaw("""{"subjects":["class-11-notes/physics"],"dailyMinutes":60,"preferences":{}}""") }
        }
        val vm = vm(goalsStore = goalsStore)
        // Pick a subject the fake has no bank for.
        vm.pickSubject("class-11-notes/chemistry", today)
        val state = vm.state.value
        assertTrue(state.bankUnavailable)
        assertEquals(0, state.deckSize)
        assertNull(state.current)
    }

    @Test
    fun `goal subjects limit the picker options`() {
        val goalsStore = FakeGoalsStore().apply {
            kotlinx.coroutines.runBlocking { writeRaw("""{"subjects":["class-11-notes/physics"],"dailyMinutes":60,"preferences":{}}""") }
        }
        val vm = vm(goalsStore = goalsStore)
        assertEquals(listOf("class-11-notes/physics"), vm.state.value.subjects.map { it.key })
    }

    @Test
    fun `lapse grade resets reps and schedules tomorrow`() {
        val srsStore = FakeSrsReviewStore()
        val vm = vm(srsStore = srsStore)
        val firstId = vm.state.value.current!!.id

        vm.grade(quality = 1, today = today)
        val state = decodeSrsStore(srsStore.raw).getValue(firstId)
        assertEquals(0, state.reps)
        assertEquals(1, state.lapses)
        assertEquals(1, state.interval)
        assertEquals("2026-03-11", state.due)
        // SM-2 ease for q=1 from 2.5: 2.5 + (0.1 - 4*(0.08 + 4*0.02)) = 1.96.
        assertEquals(1.96, state.ease, 1e-9)
        assertFalse(vm.state.value.revealed)
    }

    @Test
    fun `due cards come before fresh, oldest first`() {
        val cards = buildCards(
            "class-11-notes/physics",
            FakeCardSource().banks.getValue("class-11-notes/physics"),
        )
        assertEquals(3, cards.size)
        // Two cards due (yesterday and today), one scheduled in the future.
        val seeded = FakeSrsReviewStore(
            """{"${cards[0].id}":{"ease":2.5,"interval":1,"reps":1,"lapses":0,"due":"2026-03-09"},""" +
                """"${cards[1].id}":{"ease":2.5,"interval":1,"reps":1,"lapses":0,"due":"2026-03-10"},""" +
                """"${cards[2].id}":{"ease":2.5,"interval":6,"reps":2,"lapses":0,"due":"2026-03-11"}}""",
        )
        val vm = vm(srsStore = seeded)
        // The VM init refreshes with the device date; drive it with the fixed
        // test clock so the seeded due dates (relative to 2026-03-10) classify.
        vm.refresh(today)
        val state = vm.state.value
        assertEquals(2, state.dueCount)
        assertEquals(0, state.freshCount)
        assertEquals(cards[0].id, state.current?.id)

        // Grading the oldest due card advances to the next due card.
        vm.grade(quality = 4, today = today)
        assertEquals(cards[1].id, vm.state.value.current?.id)
        assertEquals(1, vm.state.value.dueCount)
    }

    @Test
    fun `fresh queue is capped at ten new cards`() {
        val bigBank = SubjectPyqBank(
            pyqs = listOf(
                BankPyqYear(
                    year = 2080,
                    title = "NEB Grade 11 — 2080",
                    units = listOf("kinematics"),
                    questions = (1..12).map { n ->
                        BankPyqQuestion(question = "Question $n?", marks = "2", solution = "Answer $n.")
                    },
                ),
            ),
        )
        val source = FakeCardSource(mapOf("class-11-notes/physics" to bigBank))
        val vm = vm(cardSource = source)
        val state = vm.state.value
        assertEquals(12, state.deckSize)
        assertEquals(10, state.freshCount)
        assertEquals(0, state.dueCount)
    }

    @Test
    fun `storage refusal keeps the session working in memory`() {
        val srsStore = FakeSrsReviewStore().apply { refuseWrites = true }
        val vm = vm(srsStore = srsStore)
        val firstId = vm.state.value.current!!.id

        // Website writeSrsStore swallows storage failures and keeps going.
        vm.grade(quality = 4, today = today)
        assertEquals(0, srsStore.writes)
        assertNull(srsStore.raw)
        assertTrue(vm.state.value.current!!.id != firstId)
        assertEquals(2, vm.state.value.freshCount)
    }

    @Test
    fun `bank failure shows the honest empty state`() {
        val vm = vm(cardSource = FailingCardSource())
        val state = vm.state.value
        assertTrue(state.bankUnavailable)
        assertEquals(0, state.deckSize)
        assertNull(state.current)
        assertFalse(state.loadingCards)
    }

    @Test
    fun `offline cold start keeps goal subjects in the picker`() {
        val goalsStore = FakeGoalsStore().apply {
            kotlinx.coroutines.runBlocking { writeRaw("""{"subjects":["class-11-notes/physics"],"dailyMinutes":60,"preferences":{}}""") }
        }
        val offlineApi = api().apply { mobileSyllabusError = java.io.IOException("airplane mode") }
        val vm = vm(goalsStore = goalsStore, syllabusApi = offlineApi)
        val state = vm.state.value
        // Saved subjects survive the missing catalog; the bank still loads.
        assertEquals(listOf("class-11-notes/physics"), state.subjects.map { it.key })
        assertEquals("class-11-notes/physics", state.subjectKey)
        assertEquals(3, state.deckSize)
        assertFalse(state.bankUnavailable)
    }

    @Test
    fun `picking a subject hides the revealed answer`() {
        val vm = vm()
        vm.reveal()
        assertTrue(vm.state.value.revealed)
        vm.pickSubject("class-11-notes/chemistry", today)
        assertFalse(vm.state.value.revealed)
    }
}
