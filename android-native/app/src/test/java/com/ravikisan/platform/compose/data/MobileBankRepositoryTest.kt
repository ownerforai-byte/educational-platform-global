package com.ravikisan.platform.compose.data

import com.ravikisan.platform.compose.core.contract.MobileFormulaFileDto
import com.ravikisan.platform.compose.core.contract.MobileFormulaFileResponse
import com.ravikisan.platform.compose.core.contract.MobileFormulaItemDto
import com.ravikisan.platform.compose.core.contract.MobileFormulaPageDto
import com.ravikisan.platform.compose.core.contract.MobileFormulasResponse
import com.ravikisan.platform.compose.core.contract.MobileSubjectBankDto
import com.ravikisan.platform.compose.core.contract.MobileSubjectBankDrillDto
import com.ravikisan.platform.compose.core.contract.MobileSubjectBankQuestionDto
import com.ravikisan.platform.compose.core.contract.MobileSubjectBankResponse
import com.ravikisan.platform.compose.core.contract.MobileSubjectBankYearDto
import com.ravikisan.platform.compose.core.contract.MobileTheoryBlockDto
import com.ravikisan.platform.compose.core.contract.UserDto
import com.ravikisan.platform.compose.ui.screens.pyqs.local.MobilePyqBankSource
import kotlinx.coroutines.CancellationException
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.ResponseBody.Companion.toResponseBody
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import retrofit2.Response

class MobileBankRepositoryTest {

    private val bank = MobileSubjectBankDto(
        theory = listOf(
            MobileTheoryBlockDto(
                title = "Motion",
                notes = listOf("Displacement is a vector."),
                detail = "Read the graph carefully.",
            ),
        ),
        pyqs = listOf(
            MobileSubjectBankYearDto(
                year = 2080,
                title = "NEB Class 11 Physics — 2080",
                examSource = "NEB",
                units = listOf("kinematics", "mechanics"),
                questions = listOf(
                    MobileSubjectBankQuestionDto(
                        question = "State Newton's second law.",
                        marks = "2",
                        solution = "F = ma.",
                    ),
                ),
            ),
            MobileSubjectBankYearDto(
                year = 2079,
                title = "NEB 2079",
                units = listOf("optics"),
                questions = listOf(
                    MobileSubjectBankQuestionDto(question = "Define magnification."),
                ),
            ),
        ),
        drills = listOf(
            MobileSubjectBankDrillDto(
                id = "displacement-drill",
                question = "Can displacement be zero?",
                solution = "Yes, for a round trip.",
                concept = "Displacement versus distance",
                unit = "kinematics",
                marks = "1",
                kind = "concept",
            ),
            MobileSubjectBankDrillDto(
                id = "lens-practical",
                question = "Why does a lens magnify?",
                unit = "optics",
                kind = "practical",
            ),
        ),
    )

    private inner class BankApi : FakeRnApi() {
        var lastClass: String? = null
        var lastSubject: String? = null
        var lastAuth: String? = null
        var lastFormulaClass: String? = null
        var lastFormulaSubject: String? = null
        var lastFormulaUnit: String? = null
        var lastFormulaAuth: String? = null
        var bankCalls = 0
        var failCatalog = false
        var cancelBank = false
        var cancelFormula = false
        var responseBank: MobileSubjectBankDto? = bank

        override suspend fun mobileSubjectBank(
            classSlug: String,
            subjectSlug: String,
            authorization: String?,
        ): Response<MobileSubjectBankResponse> {
            bankCalls++
            lastClass = classSlug
            lastSubject = subjectSlug
            lastAuth = authorization
            if (cancelBank) throw CancellationException("cancelled")
            if (failCatalog) {
                return Response.error(500, "{}".toResponseBody("application/json".toMediaType()))
            }
            return Response.success(MobileSubjectBankResponse(ok = true, data = responseBank))
        }

        override suspend fun mobileFormulas(
            classDir: String?,
            subject: String?,
            unit: String?,
            limit: Int?,
            cursor: String?,
            authorization: String?,
        ): Response<MobileFormulasResponse> {
            lastFormulaClass = classDir
            lastFormulaSubject = subject
            lastFormulaUnit = unit
            lastFormulaAuth = authorization
            if (cancelFormula) throw CancellationException("cancelled")
            val items = if (unit == "kinematics") {
                listOf(
                    MobileFormulaItemDto(
                        id = "formulas/class-11/physics/kinematics/01.json",
                        classDir = "class-11",
                        subject = "physics",
                        unit = "kinematics",
                        title = "Kinematics",
                        formulaCount = 2,
                    ),
                )
            } else {
                emptyList()
            }
            return Response.success(MobileFormulasResponse(ok = true, data = MobileFormulaPageDto(items, null)))
        }

        override suspend fun mobileFormulaFile(
            path: String,
            authorization: String?,
        ): Response<MobileFormulaFileResponse> {
            lastFormulaAuth = authorization
            return Response.success(
                MobileFormulaFileResponse(
                    ok = true,
                    data = MobileFormulaFileDto(
                        path = path,
                        title = "Kinematics sheet",
                        formulas = listOf("v = u + at", "s = ut + ½at²"),
                    ),
                ),
            )
        }
    }

    private inner class HubBankApi : FakeRnApi() {
        var responseBank: MobileSubjectBankDto? = bank

        override suspend fun mobileSubjectBank(
            classSlug: String,
            subjectSlug: String,
            authorization: String?,
        ): Response<MobileSubjectBankResponse> = Response.success(
            MobileSubjectBankResponse(ok = true, data = responseBank),
        )
    }

    private fun signedIn(session: FakeSessionStore = FakeSessionStore()): FakeSessionStore = session.apply {
        storedToken = "tok"
        storedUser = UserDto(id = "u-1")
    }

    @Test
    fun `maps the complete website bank with metadata and stable year order`() = kotlinx.coroutines.test.runTest {
        val api = BankApi()
        val repo = com.ravikisan.platform.compose.data.repository.MobileBankRepository(api, signedIn())

        val result = repo.subjectPyqBank("class-11-notes/physics")

        assertEquals("class-11", api.lastClass)
        assertEquals("physics", api.lastSubject)
        assertEquals("Bearer tok", api.lastAuth)
        assertEquals(1, api.bankCalls)
        assertEquals(listOf(2080, 2079), result?.pyqs?.map { it.year })
        assertEquals("Motion", result?.theory?.single()?.title)
        assertEquals("Read the graph carefully.", result?.theory?.single()?.detail)
        assertEquals("NEB", result?.pyqs?.first()?.examSource)
        assertEquals(listOf("kinematics", "mechanics"), result?.pyqs?.first()?.units)
        assertEquals("2", result?.pyqs?.first()?.questions?.single()?.marks)
        assertEquals("F = ma.", result?.pyqs?.first()?.questions?.single()?.solution)
        assertEquals("Displacement versus distance", result?.drills?.first()?.concept)
        assertEquals("1", result?.drills?.first()?.marks)
        assertEquals("practical", result?.drills?.last()?.kind)
    }

    @Test
    fun `hub source returns all six class 11 subjects with website metadata`() = kotlinx.coroutines.test.runTest {
        val source = MobilePyqBankSource(
            com.ravikisan.platform.compose.data.repository.MobileBankRepository(HubBankApi(), signedIn()),
        )

        val rows = source.subjects()

        assertEquals(
            listOf("biology", "chemistry", "english", "mathematics", "nepali", "physics"),
            rows.map { it.subjectSlug },
        )
        assertTrue(rows.all { it.classSlug == "class-11-notes" })
        assertEquals(2, rows.single { it.subjectSlug == "physics" }.questionCount)
        assertEquals(
            listOf(2080 to 1, 2079 to 1),
            rows.single { it.subjectSlug == "physics" }.papers.map { it.year to it.questionCount },
        )
        assertEquals(
            "Official NEB Physics XI (Phy. 101) — Mechanics, Heat, Waves/Optics, Electricity and Modern Physics in curriculum order.",
            rows.single { it.subjectSlug == "physics" }.description,
        )
    }

    @Test
    fun `hub source keeps published empty subjects visible`() = kotlinx.coroutines.test.runTest {
        val source = MobilePyqBankSource(
            com.ravikisan.platform.compose.data.repository.MobileBankRepository(
                HubBankApi().apply { responseBank = MobileSubjectBankDto() },
                signedIn(),
            ),
        )

        val rows = source.subjects()

        assertEquals(6, rows.size)
        assertTrue(rows.all { it.questionCount == 0 && it.yearCount == 0 && it.papers.isEmpty() })
    }

    @Test
    fun `signed out users get no bank or formula sheet`() = kotlinx.coroutines.test.runTest {
        val api = BankApi()
        val repo = com.ravikisan.platform.compose.data.repository.MobileBankRepository(api, FakeSessionStore())

        assertNull(repo.subjectPyqBank("class-11-notes/physics"))
        assertNull(repo.formulaUnit("class-11-notes/physics", "kinematics"))
        assertEquals(0, api.bankCalls)
    }

    @Test
    fun `catalog failure yields no bank while a published empty bank stays empty`() = kotlinx.coroutines.test.runTest {
        val failed = BankApi().apply { failCatalog = true }
        val empty = BankApi().apply { responseBank = MobileSubjectBankDto() }
        val session = signedIn()

        assertNull(com.ravikisan.platform.compose.data.repository.MobileBankRepository(failed, session).subjectPyqBank("class-11-notes/physics"))
        val result = com.ravikisan.platform.compose.data.repository.MobileBankRepository(empty, session)
            .subjectPyqBank("class-11-notes/physics")
        assertTrue(result != null)
        assertTrue(result!!.theory.isEmpty())
        assertTrue(result.pyqs.isEmpty())
        assertTrue(result.drills.isEmpty())
    }

    @Test
    fun `formula unit resolves the unit row and reads its sheet`() = kotlinx.coroutines.test.runTest {
        val api = BankApi()
        val repo = com.ravikisan.platform.compose.data.repository.MobileBankRepository(api, signedIn())

        val unit = repo.formulaUnit("class-11-notes/physics", "kinematics")

        assertEquals("class-11", api.lastFormulaClass)
        assertEquals("physics", api.lastFormulaSubject)
        assertEquals("kinematics", api.lastFormulaUnit)
        assertEquals("Bearer tok", api.lastFormulaAuth)
        assertEquals(listOf("v = u + at", "s = ut + ½at²"), unit?.topics?.single()?.formulas)
        assertEquals("kinematics", unit?.id)
    }

    @Test
    fun `unknown unit yields no formula sheet`() = kotlinx.coroutines.test.runTest {
        val repo = com.ravikisan.platform.compose.data.repository.MobileBankRepository(BankApi(), signedIn())

        assertNull(repo.formulaUnit("class-11-notes/physics", "nonexistent-unit"))
    }

    @Test
    fun `subject bank cancellation propagates`() = kotlinx.coroutines.test.runTest {
        val api = BankApi().apply { cancelBank = true }
        val repo = com.ravikisan.platform.compose.data.repository.MobileBankRepository(api, signedIn())

        val failure = runCatching { repo.subjectPyqBank("class-11-notes/physics") }.exceptionOrNull()

        assertTrue(failure is CancellationException)
    }

    @Test
    fun `formula cancellation propagates`() = kotlinx.coroutines.test.runTest {
        val api = BankApi().apply { cancelFormula = true }
        val repo = com.ravikisan.platform.compose.data.repository.MobileBankRepository(api, signedIn())

        val failure = runCatching { repo.formulaUnit("class-11-notes/physics", "kinematics") }.exceptionOrNull()

        assertTrue(failure is CancellationException)
    }
}
