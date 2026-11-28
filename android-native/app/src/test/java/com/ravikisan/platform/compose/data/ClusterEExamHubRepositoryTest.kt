package com.ravikisan.platform.compose.data

import com.ravikisan.platform.compose.core.contract.ExamCountdownData
import com.ravikisan.platform.compose.core.contract.ExamCountdownResponse
import com.ravikisan.platform.compose.core.contract.ExamSubjectCountdown
import com.ravikisan.platform.compose.core.contract.MobilePracticePageDto
import com.ravikisan.platform.compose.core.contract.MobilePracticeResponse
import com.ravikisan.platform.compose.core.contract.MobilePracticeSetDto
import com.ravikisan.platform.compose.core.contract.MobilePyqItemDto
import com.ravikisan.platform.compose.core.contract.MobilePyqPageDto
import com.ravikisan.platform.compose.core.contract.MobilePyqsResponse
import com.ravikisan.platform.compose.data.repository.ClusterEExamHubRepository
import kotlinx.coroutines.runBlocking
import kotlinx.serialization.json.Json
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import retrofit2.Response
import java.io.IOException

/**
 * Exam-hub AGGREGATION test: the overview is assembled by REUSING the existing
 * countdown + practice + pyqs endpoints (never a duplicated calendar/bank), and
 * follows the offline-tolerance contract.
 */
class ClusterEExamHubRepositoryTest {
    private val json = Json { ignoreUnknownKeys = true; explicitNulls = false }

    private class HubApi : FakeRnApi() {
        var failNetwork = false
        override suspend fun mobileExamCountdown(): Response<ExamCountdownResponse> {
            if (failNetwork) throw IOException("offline")
            return Response.success(
                ExamCountdownResponse(true, ExamCountdownData(listOf(ExamSubjectCountdown("physics", "Physics", "2027-05-25", "2084-02-11", 180)))),
            )
        }
        override suspend fun mobilePractice(limit: Int?, cursor: String?): Response<MobilePracticeResponse> {
            if (failNetwork) throw IOException("offline")
            return Response.success(MobilePracticeResponse(true, MobilePracticePageDto(items = listOf(MobilePracticeSetDto(slug = "exam-a", title = "Exam A")))))
        }
        override suspend fun mobilePyqs(
            classDir: String?, subject: String?, limit: Int?, cursor: String?, authorization: String?,
        ): Response<MobilePyqsResponse> {
            if (failNetwork) throw IOException("offline")
            return Response.success(MobilePyqsResponse(true, MobilePyqPageDto(items = listOf(MobilePyqItemDto(id = "p", classDir = "class-11", subject = "physics", title = "PYQ")))))
        }
    }

    @Test
    fun `overview aggregates countdown practice and pyq count from existing endpoints`() = runBlocking {
        val api = HubApi()
        val session = FakeSessionStore().apply { storedToken = "tok" }
        val repo = ClusterEExamHubRepository(api, session, FakeStudyCache(), json)
        val overview = repo.loadOverview().getOrThrow()
        assertEquals(1, overview.countdown.size)
        assertEquals("Physics", overview.countdown.first().name)
        assertEquals(1, overview.practice.size)
        assertEquals(1, overview.pyqCount)
    }

    @Test
    fun `signed out still aggregates public sources with zero pyq count`() = runBlocking {
        val repo = ClusterEExamHubRepository(HubApi(), FakeSessionStore(), FakeStudyCache(), json)
        val overview = repo.loadOverview().getOrThrow()
        assertEquals(1, overview.countdown.size)
        assertEquals(0, overview.pyqCount)
    }

    @Test
    fun `offline serves the cached aggregate`() = runBlocking {
        val cache = FakeStudyCache()
        val api = HubApi()
        val session = FakeSessionStore().apply { storedToken = "tok" }
        val repo = ClusterEExamHubRepository(api, session, cache, json)
        assertTrue(repo.loadOverview().isSuccess)
        api.failNetwork = true
        val cached = repo.loadOverview()
        assertTrue(cached.isSuccess)
        assertEquals(1, cached.getOrThrow().countdown.size)
    }

    @Test
    fun `cold start offline returns failure`() = runBlocking {
        val api = HubApi().apply { failNetwork = true }
        val repo = ClusterEExamHubRepository(api, FakeSessionStore(), FakeStudyCache(), json)
        assertTrue(repo.loadOverview().isFailure)
    }
}