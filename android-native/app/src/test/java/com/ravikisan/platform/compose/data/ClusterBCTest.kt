package com.ravikisan.platform.compose.data

import com.ravikisan.platform.compose.core.contract.CorpusEnvelope
import com.ravikisan.platform.compose.core.contract.LessonDto
import com.ravikisan.platform.compose.core.contract.LessonListEnvelope
import com.ravikisan.platform.compose.core.contract.MobileFormulaFileDto
import com.ravikisan.platform.compose.core.contract.MobileFormulaFileResponse
import com.ravikisan.platform.compose.core.contract.MobileFormulaItemDto
import com.ravikisan.platform.compose.core.contract.MobileFormulaPageDto
import com.ravikisan.platform.compose.core.contract.MobileFormulasResponse
import com.ravikisan.platform.compose.core.contract.MobilePyqFileResponse
import com.ravikisan.platform.compose.core.contract.MobilePyqItemDto
import com.ravikisan.platform.compose.core.contract.MobilePyqPageDto
import com.ravikisan.platform.compose.core.contract.MobilePyqsResponse
import com.ravikisan.platform.compose.core.contract.UserDto
import com.ravikisan.platform.compose.data.api.CorpusApi
import com.ravikisan.platform.compose.data.repository.CorpusRepository
import com.ravikisan.platform.compose.data.repository.LessonRepository
import com.ravikisan.platform.compose.data.repository.ManifestBankRepository
import com.ravikisan.platform.compose.ui.screens.corpus.CorpusItem
import com.ravikisan.platform.compose.ui.screens.corpus.CorpusLine
import com.ravikisan.platform.compose.ui.screens.corpus.corpusItems
import com.ravikisan.platform.compose.ui.screens.corpus.corpusLines
import java.io.IOException
import kotlinx.coroutines.runBlocking
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.buildJsonArray
import kotlinx.serialization.json.buildJsonObject
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.ResponseBody.Companion.toResponseBody
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import retrofit2.Response

class ClusterBCTest {
    private val json = Json { ignoreUnknownKeys = true; explicitNulls = false }
    private val session = FakeSessionStore().apply {
        storedToken = "token"
        storedUser = UserDto(id = "u1", tier = "pro")
    }

    @Test
    fun `corpus fresh payloads are cached and offline reads preserve age`() = runBlocking {
        val cache = FakeStudyCache()
        var offline = false
        val payload = buildJsonObject { put("title", JsonPrimitive("Mechanics")) }
        var requestAuthorization: String? = null
        val api = object : CorpusApi {
            override suspend fun catalog(catalog: String, authorization: String?): Response<CorpusEnvelope> {
                requestAuthorization = authorization
                if (offline) throw IOException("offline")
                return Response.success(CorpusEnvelope(ok = true, data = payload))
            }
            override suspend fun lessons(authorization: String?): Response<LessonListEnvelope> = error("unused")
            override suspend fun lesson(slug: String, authorization: String?): Response<LessonDto> = error("unused")
        }
        val repository = CorpusRepository(api, cache, session, json)

        val fresh = repository.load("legend-units")
        assertEquals(payload, (fresh as CorpusRepository.Result.Fresh).data)
        assertEquals("Bearer token", requestAuthorization)
        assertTrue(cache.rows.containsKey("mobile-corpus:v1:legend-units"))

        offline = true
        val cached = repository.load("legend-units") as CorpusRepository.Result.Cached
        assertEquals(payload, cached.data)
        assertTrue(cached.ageMs >= 0)
    }

    @Test
    fun `corpus auth and tier failures do not expose a cached private payload`() = runBlocking {
        val cache = FakeStudyCache().apply {
            rows["mobile-corpus:v1:knowledge-bank"] = com.ravikisan.platform.compose.data.db.CacheEntry(
                key = "mobile-corpus:v1:knowledge-bank",
                json = """{"title":"Private"}""",
                updatedAt = 1,
            )
        }
        var code = 401
        val api = object : CorpusApi {
            override suspend fun catalog(catalog: String, authorization: String?): Response<CorpusEnvelope> =
                Response.error(code, "{}".toResponseBody("application/json".toMediaType()))
            override suspend fun lessons(authorization: String?): Response<LessonListEnvelope> = error("unused")
            override suspend fun lesson(slug: String, authorization: String?): Response<LessonDto> = error("unused")
        }
        val repository = CorpusRepository(api, cache, session, json)
        assertEquals("Sign in to open this library", (repository.load("knowledge-bank") as CorpusRepository.Result.Unavailable).message)
        code = 403
        assertEquals("Your plan does not include this library", (repository.load("knowledge-bank") as CorpusRepository.Result.Unavailable).message)
    }

    @Test
    fun `lessons cache list and detail independently`() = runBlocking {
        val cache = FakeStudyCache()
        var offline = false
        val lesson = LessonDto(
            slug = "newton-laws",
            title = "Newton's Laws",
            subject = "physics",
            subjectTitle = "Physics",
            classSlug = "class-11-notes",
            classTitle = "Class 11",
            unitSlug = "dynamics",
            markdown = "# Laws\n\n\$\$F=ma\$\$",
        )
        val api = object : CorpusApi {
            override suspend fun catalog(catalog: String, authorization: String?): Response<CorpusEnvelope> = error("unused")
            override suspend fun lessons(authorization: String?): Response<LessonListEnvelope> {
                if (offline) throw IOException("offline")
                return Response.success(LessonListEnvelope(listOf(lesson)))
            }
            override suspend fun lesson(slug: String, authorization: String?): Response<LessonDto> {
                if (offline) throw IOException("offline")
                return Response.success(lesson)
            }
        }
        val repository = LessonRepository(api, cache, session, json)
        assertEquals(lesson, (repository.list() as LessonRepository.Result.Fresh).value.single())
        assertEquals(lesson, (repository.detail("newton-laws") as LessonRepository.Result.Fresh).value)
        offline = true
        assertEquals(lesson, (repository.list() as LessonRepository.Result.Cached).value.single())
        assertEquals(lesson, (repository.detail("newton-laws") as LessonRepository.Result.Cached).value)
    }

    @Test
    fun `manifest bank keys cache by filters and cursor and honors auth failures`() = runBlocking {
        val cache = FakeStudyCache()
        var cursor: String? = null
        var code: Int? = null
        val pyq = MobilePyqItemDto(
            id = "practice/questions/class-11/physics/dynamics/01.json",
            classDir = "class-11",
            subject = "physics",
            unit = "dynamics",
            title = "Dynamics 2081",
            questionCount = 2,
        )
        val api = object : FakeRnApi() {
            override suspend fun mobilePyqs(
                classDir: String?, subject: String?, limit: Int?, cursorParam: String?, authorization: String?,
            ): Response<MobilePyqsResponse> {
                cursor = cursorParam
                code?.let { return Response.error(it, "{}".toResponseBody("application/json".toMediaType())) }
                return Response.success(MobilePyqsResponse(ok = true, data = MobilePyqPageDto(listOf(pyq), "next")))
            }
            override suspend fun mobilePyqFile(path: String, authorization: String?): Response<MobilePyqFileResponse> =
                Response.success(MobilePyqFileResponse(ok = true, data = com.ravikisan.platform.compose.core.contract.MobilePyqFileDto(path = path, title = "Dynamics", questions = listOf("State F=ma"))))
        }
        val repository = ManifestBankRepository(api, cache, session, json)
        val first = repository.pyqs("class-11", "physics", null) as ManifestBankRepository.Result.Fresh
        assertEquals("next", first.value.nextCursor)
        assertEquals(null, cursor)
        val second = repository.pyqs("class-11", "physics", "next") as ManifestBankRepository.Result.Fresh
        assertEquals("next", cursor)
        assertTrue(cache.rows.containsKey("mobile-pyqs:v2:class-11:physics:first"))
        assertTrue(cache.rows.containsKey("mobile-pyqs:v2:class-11:physics:next"))
        code = 403
        assertEquals("This bank is available to Plus members and above", (repository.pyqs(null, null, null) as ManifestBankRepository.Result.Unavailable).message)
    }

    @Test
    fun `catalog models retain official identifiers and render structured content`() {
        val legend = buildJsonObject {
            put("topics", buildJsonArray {
                add(buildJsonObject {
                    put("topicSlug", JsonPrimitive("velocity"))
                    put("topicTitle", JsonPrimitive("Velocity"))
                    put("preview", JsonPrimitive("Rate of change of displacement"))
                })
            })
        }
        val item = corpusItems("legend-units", legend).single()
        assertEquals("velocity", item.id)
        assertEquals("Velocity", item.title)

        val graphs = buildJsonObject {
            put("graphs", buildJsonArray {
                add(buildJsonObject {
                    put("id", JsonPrimitive("velocity-time"))
                    put("name", JsonPrimitive("Velocity-Time Graph"))
                    put("subject", JsonPrimitive("Physics"))
                })
            })
        }
        assertEquals(CorpusItem(
            id = "velocity-time",
            title = "Velocity-Time Graph",
            subtitle = "",
            section = "Physics",
            payload = (graphs["graphs"] as JsonArray)[0],
        ), corpusItems("graphs", graphs).single())

        val detail = buildJsonObject {
            put("title", JsonPrimitive("Kinematics"))
            put("statement", JsonPrimitive("Motion in one dimension"))
            put("latex", JsonPrimitive("v=u+at"))
            put("url", JsonPrimitive("https://example.org/notes"))
            put("html", JsonPrimitive("<p>Force &amp; motion</p>"))
            put("javascript:alert(1)", JsonPrimitive("unsafe"))
        }
        val lines = corpusLines(detail)
        assertTrue(lines.contains(CorpusLine.Heading("Kinematics")))
        assertTrue(lines.contains(CorpusLine.Math("\$\$v=u+at\$\$")))
        assertTrue(lines.contains(CorpusLine.Link("Url", "https://example.org/notes")))
        assertTrue(lines.contains(CorpusLine.Label("Html", "Force & motion")))
    }
}
