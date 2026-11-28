package com.ravikisan.platform.compose.ui.screens.study

import com.ravikisan.platform.compose.core.contract.CursorPageDto
import com.ravikisan.platform.compose.core.contract.MobileNoteItemDto
import com.ravikisan.platform.compose.core.contract.MobileNotesResponse
import com.ravikisan.platform.compose.core.contract.MobileSubjectRefDto
import com.ravikisan.platform.compose.core.contract.MobileUnitDto
import com.ravikisan.platform.compose.core.contract.MobileUnitsData
import com.ravikisan.platform.compose.core.contract.MobileUnitsResponse
import com.ravikisan.platform.compose.core.contract.RNoteItemDto
import com.ravikisan.platform.compose.core.contract.RNoteResponse
import com.ravikisan.platform.compose.core.contract.RavikishanContentFile
import com.ravikisan.platform.compose.core.contract.RavikishanQuestionDto
import com.ravikisan.platform.compose.core.contract.UserDto
import com.ravikisan.platform.compose.data.FakeRnApi
import com.ravikisan.platform.compose.data.FakeSessionStore
import com.ravikisan.platform.compose.data.FakeStudyCache
import com.ravikisan.platform.compose.data.repository.SyllabusRepository
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.serialization.json.JsonPrimitive
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.ResponseBody.Companion.toResponseBody
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import retrofit2.Response

/**
 * ViewModel-level coverage for the completed curriculum family: the class-scoped
 * units drill-down, the Theory & PYQs surface (authored class-11 banks, the
 * class-12 r-export fallback, year aggregation with solutions), and the access
 * rung resolved from the session. Uses a scriptable [CurriculumFakeApi] over the
 * real [SyllabusRepository] (offline-tolerant) — no fixtures rendered in the UI.
 */
class CurriculumTheoryViewModelTest {

    private val scope = CoroutineScope(Dispatchers.Unconfined)

    private fun vm(api: FakeRnApi, session: FakeSessionStore? = null) =
        SyllabusViewModel(SyllabusRepository(api, FakeStudyCache()), scope, session)

    @Test
    fun `class-scoped units drill-down calls the scoped seam with the class track`() {
        val api = CurriculumFakeApi().apply {
            scopedUnitsResponse = Response.success(
                MobileUnitsResponse(
                    ok = true,
                    data = MobileUnitsData(
                        MobileSubjectRefDto("s", "mathematics", "Mathematics"),
                        listOf(
                            MobileUnitDto("u1", "calculus", "Calculus", 1, 4),
                            MobileUnitDto("u2", "vectors", "Vectors", 2, 3),
                        ),
                    ),
                ),
            )
        }
        val viewModel = vm(api)
        viewModel.loadUnits("mathematics", "class-12-notes")
        assertEquals("mathematics", api.lastScopedSubject)
        assertEquals("class-12-notes", api.lastScopedClass)
        assertEquals(listOf("Calculus", "Vectors"), viewModel.state.value.units.map { it.title })
        assertFalse(viewModel.state.value.unitsFromCache)
    }

    @Test
    fun `class-11 theory renders authored blocks and aggregates pyq years with solutions`() {
        val api = CurriculumFakeApi()
        // All five class-11 mathematics authored theory banks.
        for (name in listOf("algebra", "calculus", "geometry-vectors", "sets-and-numbers", "trigonometry")) {
            api.contentByPath["notes/theory/class-11/mathematics/$name.json"] =
                RavikishanContentFile(title = name.replace('-', ' '), notes = listOf("note line"))
        }
        // Two 2024 banks across different units → one aggregated year card.
        api.contentByPath["practice/questions/class-11/mathematics/algebra/01-neb-2024.json"] =
            RavikishanContentFile(
                year = 2024, unitSlug = "algebra", examSource = "NEB",
                title = "NEB Class 11 Mathematics — Algebra — 2024",
                questions = listOf(RavikishanQuestionDto("Q1", JsonPrimitive(4), "Worked solution 1")),
            )
        api.contentByPath["practice/questions/class-11/mathematics/analytic-geometry/01-neb-2024.json"] =
            RavikishanContentFile(
                year = 2024, unitSlug = "analytic-geometry", examSource = "NEB",
                title = "NEB Class 11 Mathematics — Analytic Geometry — 2024",
                questions = listOf(RavikishanQuestionDto("Q2", JsonPrimitive("2"), null)),
            )
        val viewModel = vm(api)
        viewModel.loadTheory("class-11-notes", "mathematics")

        val state = viewModel.state.value
        assertEquals(5, state.theoryBlocks.size)
        assertFalse(state.theoryFromCache)
        assertEquals(1, state.pyqYears.size)
        val year = state.pyqYears.single()
        assertEquals(2024, year.year)
        // Web commonPrefix keeps the shared leading "A" of Algebra/Analytic
        // (MIN_MEANINGFUL tests the whole prefix length), so the year title is:
        assertEquals("NEB Class 11 Mathematics — A — 2024", year.title)
        assertEquals(listOf("algebra", "analytic-geometry"), year.units)
        assertEquals(listOf("Q1", "Q2"), year.questions.map { it.question })
        assertEquals("Worked solution 1", year.questions[0].solution)
        assertEquals("4", year.questions[0].marks)
        assertEquals("2", year.questions[1].marks)
    }

    @Test
    fun `class-12 theory falls back to r-export chapters and aggregates class-12 pyqs`() {
        val api = CurriculumFakeApi().apply {
            mobileNotesResponse = Response.success(
                MobileNotesResponse(
                    ok = true,
                    data = CursorPageDto(
                        items = listOf(
                            MobileNoteItemDto("note-1", "physics", "Current Electricity", "Current Electricity", 2),
                            MobileNoteItemDto("note-2", "physics", "Electrostatics", "Electrostatics", 1),
                        ),
                        nextCursor = null,
                    ),
                ),
            )
            noteContentById["note-1"] = RNoteItemDto("note-1", "physics", "Current Electricity", "Current Electricity", listOf("<p>Ohm's law.</p>"))
            noteContentById["note-2"] = RNoteItemDto("note-2", "physics", "Electrostatics", "Electrostatics", listOf("<p>Coulomb's law.</p>"))
            contentByPath["practice/questions/class-12/physics/current-electricity/01-neb-2024.json"] =
                RavikishanContentFile(
                    year = 2024, unitSlug = "current-electricity", examSource = "NEB",
                    title = "NEB Class 12 Physics — Current Electricity — 2024",
                    questions = listOf(RavikishanQuestionDto("Define drift velocity.", JsonPrimitive(2), "Step-by-step.")),
                )
        }
        val viewModel = vm(api)
        viewModel.loadTheory("class-12-notes", "physics")

        val state = viewModel.state.value
        // No authored class-12 banks → the class-agnostic r-export fallback renders.
        assertEquals(listOf("Current Electricity", "Electrostatics"), state.theoryBlocks.map { it.title })
        assertEquals(listOf("<p>Ohm's law.</p>"), state.theoryBlocks[0].notes)
        // Class-12 PYQ half is real (2024 banks).
        assertEquals(2024, state.pyqYears.single().year)
        assertEquals("Step-by-step.", state.pyqYears.single().questions.single().solution)
    }

    @Test
    fun `class-12 biology theory is honestly empty when no r-export rows exist`() {
        val api = CurriculumFakeApi().apply {
            mobileNotesResponse = Response.success(
                MobileNotesResponse(ok = true, data = CursorPageDto(items = emptyList(), nextCursor = null)),
            )
            contentByPath["practice/questions/class-12/biology/biodiversity-and-conservation/01-neb-2024.json"] =
                RavikishanContentFile(year = 2024, unitSlug = "biodiversity-and-conservation", questions = listOf(RavikishanQuestionDto("Q")))
        }
        val viewModel = vm(api)
        viewModel.loadTheory("class-12-notes", "biology")
        assertTrue(viewModel.state.value.theoryBlocks.isEmpty())
        assertEquals(2024, viewModel.state.value.pyqYears.single().year)
    }

    @Test
    fun `access rung is resolved from the session for the gate`() {
        val plus = FakeSessionStore().apply { storedUser = UserDto(email = "s@t.com", tier = "plus") }
        assertEquals(StudyAccessLevel.PLUS, vm(CurriculumFakeApi(), plus).state.value.access)
        val guest = FakeSessionStore()
        assertEquals(StudyAccessLevel.GUEST, vm(CurriculumFakeApi(), guest).state.value.access)
        // The 2-arg test seam defaults to a guest viewer.
        assertEquals(StudyAccessLevel.GUEST, vm(CurriculumFakeApi()).state.value.access)
    }
}

/** Scriptable fake adding the class-scoped units + content-file + per-id note seams. */
private class CurriculumFakeApi : FakeRnApi() {
    var scopedUnitsResponse: Response<MobileUnitsResponse>? = null
    var lastScopedSubject: String? = null
    var lastScopedClass: String? = null
    val contentByPath = mutableMapOf<String, RavikishanContentFile>()
    val noteContentById = mutableMapOf<String, RNoteItemDto>()

    override suspend fun mobileUnitsScoped(subjectSlug: String, classSlug: String): Response<MobileUnitsResponse> {
        lastScopedSubject = subjectSlug
        lastScopedClass = classSlug
        return scopedUnitsResponse ?: Response.success(MobileUnitsResponse())
    }

    override suspend fun ravikishanContent(path: String): Response<RavikishanContentFile> {
        val file = contentByPath[path]
            ?: return Response.error(404, "{}".toResponseBody("application/json".toMediaType()))
        return Response.success(file)
    }

    override suspend fun rNote(id: String): Response<RNoteResponse> {
        val item = noteContentById[id] ?: return super.rNote(id)
        return Response.success(RNoteResponse(ok = true, data = item))
    }
}