package com.ravikisan.platform.compose.ui.screens.mockexams

import com.ravikisan.platform.compose.core.contract.MobilePyqFileDto
import com.ravikisan.platform.compose.core.contract.MobilePyqFileResponse
import com.ravikisan.platform.compose.core.contract.MobilePyqItemDto
import com.ravikisan.platform.compose.core.contract.MobilePyqPageDto
import com.ravikisan.platform.compose.core.contract.MobilePyqsResponse
import com.ravikisan.platform.compose.core.contract.RavikishanContentFile
import com.ravikisan.platform.compose.core.contract.RavikishanQuestionDto
import com.ravikisan.platform.compose.data.FakeRnApi
import com.ravikisan.platform.compose.data.FakeSessionStore
import com.ravikisan.platform.compose.data.FakeStudyCache
import com.ravikisan.platform.compose.ui.screens.mockexams.local.MobileMockExamSource
import com.ravikisan.platform.compose.ui.screens.mockexams.local.MockBankResult
import kotlinx.coroutines.test.runTest
import kotlinx.serialization.json.JsonPrimitive
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.ResponseBody.Companion.toResponseBody
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import retrofit2.Response
import com.ravikisan.platform.compose.MainDispatcherRule

/**
 * Real written-section source tests — the landed mobile PYQ catalog (plus
 * gate), the website content file (RAW marks + solutions), year aggregation,
 * and the offline-tolerance contract: fresh → cache; failure → cache; else
 * honest Unavailable; 401/403 → Gate (never served from cache).
 */
class MockExamSourceTest {

    @get:org.junit.Rule val mainDispatcherRule = MainDispatcherRule()

    private fun row(
        id: String,
        unit: String?,
        year: Int?,
        title: String,
    ) = MobilePyqItemDto(
        id = id,
        classDir = "class-11",
        subject = "physics",
        unit = unit,
        year = year,
        title = title,
        questionCount = 1,
    )

    private val kinematics = row(
        "practice/questions/class-11/physics/kinematics/02-neb-2079.json",
        "kinematics", 2079, "NEB Class 11 Physics — Kinematics — 2079",
    )
    private val optics = row(
        "practice/questions/class-11/physics/optics/01-neb-2079.json",
        "optics", 2079, "NEB Class 11 Physics — Optics — 2079",
    )
    private val older = row(
        "practice/questions/class-11/physics/kinematics/01-neb-2078.json",
        "kinematics", 2078, "NEB Class 11 Physics — Kinematics — 2078",
    )

    /** Wire fake: catalog pages + content files + line fallback, all keyed. */
    private inner class BankApi : FakeRnApi() {
        var pages: List<Response<MobilePyqsResponse>> = listOf(
            Response.success(MobilePyqsResponse(ok = true, data = MobilePyqPageDto(listOf(kinematics), null))),
        )
        var content: Map<String, Response<RavikishanContentFile>> = mapOf(
            kinematics.id to Response.success(
                RavikishanContentFile(
                    questions = listOf(
                        RavikishanQuestionDto(
                            question = "State Newton's second law.",
                            marks = JsonPrimitive("4"),
                            solution = "F = ma.",
                        ),
                        RavikishanQuestionDto(
                            question = "Derive the equations of motion.",
                            marks = JsonPrimitive(4.5),
                            solution = "v = u + at …",
                        ),
                    ),
                ),
            ),
        )
        var lines: Map<String, Response<MobilePyqFileResponse>> = emptyMap()
        var catalogError: Throwable? = null
        var lastClass: String? = null
        var lastSubject: String? = null
        var lastAuth: String? = null
        var cursors = mutableListOf<String?>()

        override suspend fun mobilePyqs(
            classDir: String?,
            subject: String?,
            limit: Int?,
            cursor: String?,
            authorization: String?,
        ): Response<MobilePyqsResponse> {
            lastClass = classDir
            lastSubject = subject
            lastAuth = authorization
            cursors += cursor
            catalogError?.let { throw it }
            val index = if (cursor == null) 0 else cursor.removePrefix("p").toInt()
            return pages.getOrElse(index) { pages.last() }
        }

        override suspend fun ravikishanContent(path: String): Response<RavikishanContentFile> =
            content[path] ?: Response.error(404, "{}".toResponseBody("application/json".toMediaType()))

        override suspend fun mobilePyqFile(path: String, authorization: String?): Response<MobilePyqFileResponse> =
            lines[path] ?: Response.error(404, "{}".toResponseBody("application/json".toMediaType()))
    }

    private fun source(
        api: BankApi,
        cache: FakeStudyCache = FakeStudyCache(),
        token: String? = "tok",
    ) = MobileMockExamSource(api, FakeSessionStore().apply { storedToken = token }, cache)

    @Test
    fun `fresh bank carries raw marks and solutions and writes the cache`() = runTest {
        val cache = FakeStudyCache()
        val api = BankApi()

        val result = source(api, cache).bankResult("class-11-notes/physics")

        val ready = result as MockBankResult.Ready
        assertEquals(false, ready.fromCache)
        val year = ready.bank!!.pyqs.single()
        assertEquals(2079, year.year)
        assertEquals(listOf("kinematics"), year.units)
        assertEquals("4", year.questions[0].marks)
        assertEquals("F = ma.", year.questions[0].solution)
        // RAW number marks stay the authored literal — never pre-parsed.
        assertEquals("4.5", year.questions[1].marks)
        assertTrue(cache.rows.containsKey("mock-exam-bank:v1:class-11-notes/physics"))
        // Catalog is class-dir scoped and carries the session bearer.
        assertEquals("class-11", api.lastClass)
        assertEquals("physics", api.lastSubject)
        assertEquals("Bearer tok", api.lastAuth)
    }

    @Test
    fun `rows aggregate by year with the website bucket-title rule`() = runTest {
        val api = BankApi().apply {
            pages = listOf(
                Response.success(
                    MobilePyqsResponse(ok = true, data = MobilePyqPageDto(listOf(kinematics, optics, older), null)),
                ),
            )
            content = content + mapOf(
                optics.id to Response.success(
                    RavikishanContentFile(
                        questions = listOf(RavikishanQuestionDto(question = "Lens formula?", marks = JsonPrimitive("2"))),
                    ),
                ),
                older.id to Response.success(
                    RavikishanContentFile(
                        questions = listOf(RavikishanQuestionDto(question = "Define velocity.", marks = JsonPrimitive("1"))),
                    ),
                ),
            )
        }

        val ready = source(api).bankResult("class-11-notes/physics") as MockBankResult.Ready

        val years = ready.bank!!.pyqs
        assertEquals(listOf(2079, 2078), years.map { it.year })
        val newest = years.first()
        assertEquals(3, newest.questions.size)
        assertEquals(listOf("kinematics", "optics"), newest.units)
        // Shared meaningful prefix + year, exactly like getSubjectPyqBank.
        assertEquals("NEB Class 11 Physics — 2079", newest.title)
    }

    @Test
    fun `network failure serves the cached bank`() = runTest {
        val cache = FakeStudyCache()
        source(BankApi(), cache).bankResult("class-11-notes/physics")

        val offline = BankApi().apply { catalogError = java.io.IOException("airplane") }
        val result = source(offline, cache).bankResult("class-11-notes/physics")

        val ready = result as MockBankResult.Ready
        assertTrue(ready.fromCache)
        assertEquals(2079, ready.bank!!.pyqs.single().year)
        assertEquals("4", ready.bank!!.pyqs.single().questions[0].marks)
    }

    @Test
    fun `no network and no cache is the honest error`() = runTest {
        val api = BankApi().apply { catalogError = java.io.IOException("airplane") }

        val result = source(api).bankResult("class-11-notes/physics")

        assertEquals(MockBankResult.Unavailable("Couldn't reach the server"), result)
    }

    @Test
    fun `403 surfaces the plus gate even when a cache exists`() = runTest {
        val cache = FakeStudyCache()
        source(BankApi(), cache).bankResult("class-11-notes/physics")

        val gated = BankApi().apply {
            pages = listOf(Response.error(403, "{}".toResponseBody("application/json".toMediaType())))
        }
        val result = source(gated, cache).bankResult("class-11-notes/physics")

        assertEquals(MockBankResult.Gate, result)
    }

    @Test
    fun `signed out is the gate the server would answer`() = runTest {
        val result = source(BankApi(), token = null).bankResult("class-11-notes/physics")

        assertEquals(MockBankResult.Gate, result)
    }

    @Test
    fun `content-file miss falls back to the mobile question lines`() = runTest {
        val api = BankApi().apply {
            content = emptyMap()
            lines = mapOf(
                kinematics.id to Response.success(
                    MobilePyqFileResponse(
                        ok = true,
                        data = MobilePyqFileDto(path = kinematics.id, title = kinematics.title, questions = listOf("Q1. Define force. [2]")),
                    ),
                ),
            )
        }

        val ready = source(api).bankResult("class-11-notes/physics") as MockBankResult.Ready

        val question = ready.bank!!.pyqs.single().questions.single()
        assertEquals("Q1. Define force. [2]", question.question)
        assertNull(question.marks)
        assertNull(question.solution)
    }

    @Test
    fun `cursor pages are followed to the end`() = runTest {
        val api = BankApi().apply {
            pages = listOf(
                Response.success(
                    MobilePyqsResponse(ok = true, data = MobilePyqPageDto(listOf(kinematics), "p1")),
                ),
                Response.success(
                    MobilePyqsResponse(ok = true, data = MobilePyqPageDto(listOf(older), null)),
                ),
            )
            content = content + mapOf(
                older.id to Response.success(
                    RavikishanContentFile(
                        questions = listOf(RavikishanQuestionDto(question = "Define velocity.", marks = JsonPrimitive("1"))),
                    ),
                ),
            )
        }

        val ready = source(api).bankResult("class-11-notes/physics") as MockBankResult.Ready

        assertEquals(listOf(null, "p1"), api.cursors)
        assertEquals(listOf(2079, 2078), ready.bank!!.pyqs.map { it.year })
    }

    @Test
    fun `empty catalog is a ready-null bank, not an error`() = runTest {
        val api = BankApi().apply {
            pages = listOf(Response.success(MobilePyqsResponse(ok = true, data = MobilePyqPageDto(emptyList(), null))))
        }

        val result = source(api).bankResult("class-11-notes/physics")

        assertEquals(MockBankResult.Ready(null, fromCache = false), result)
    }

    @Test
    fun `entrance pool serves the ported web bank without network or session`() = runTest {
        // The entrance bank is compiled-in authored data (like the web bundle):
        // it resolves even signed out and in airplane mode.
        val api = BankApi().apply { catalogError = java.io.IOException("airplane") }

        val pool = source(api, token = null).entrancePool("class-11-notes/physics")

        assertEquals(65, pool.size)
        assertEquals("The dimensional formula of Planck's constant is the same as that of:", pool.first().q)
        assertEquals(0, pool.first().answer)
        assertEquals("CEE 2080", pool.first().exam)
        // Seam contract: deduped by question text.
        assertEquals(pool.size, pool.map { it.q }.toSet().size)
    }

    @Test
    fun `entrance pool is empty for subjects without an authored bank`() = runTest {
        assertTrue(source(BankApi()).entrancePool("class-11-notes/computer").isEmpty())
        assertTrue(source(BankApi()).entrancePool("").isEmpty())
    }
}