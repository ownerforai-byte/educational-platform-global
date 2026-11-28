package com.ravikisan.platform.compose.data

import com.ravikisan.platform.compose.core.contract.JourneyRowDto
import com.ravikisan.platform.compose.core.contract.JourneyRowsResponse
import com.ravikisan.platform.compose.core.contract.MobileQuizHistoryPage
import com.ravikisan.platform.compose.core.contract.MobileQuizHistoryPageResponse
import com.ravikisan.platform.compose.core.contract.MobileQuizHistoryRow
import com.ravikisan.platform.compose.data.repository.PersonalStoreRepository
import com.ravikisan.platform.compose.data.repository.ProgressRepository
import java.io.IOException
import kotlinx.coroutines.runBlocking
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.ResponseBody.Companion.toResponseBody
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import retrofit2.Response

class ProgressRepositoryTest {
    private fun row() = JourneyRowDto(
        id = "row-1",
        classSlug = "class-11",
        subjectSlug = "physics",
        unitSlug = "dynamics",
        topicSlug = "newtons-first-law",
        status = "started",
    )

    private fun fixture(signedIn: Boolean = true): Fixture {
        val api = FakeProgressApi().apply {
            journeyResponse = Response.success(JourneyRowsResponse(ok = true, data = listOf(row())))
        }
        val session = FakeSessionStore().apply { if (signedIn) storedToken = "token" }
        val dao = FakePersonalStoreDao()
        val scope = FakeAccountScope("u:alice")
        val personal = PersonalStoreRepository(dao, FakePersonalFieldCipher())
        val repository = ProgressRepository(api, session, FakeStudyCache(), personal, scope)
        return Fixture(repository, api, session, dao, scope)
    }

    @Test
    fun `signed out progress never reaches the network`() = runBlocking {
        val fixture = fixture(signedIn = false)
        val result = fixture.repository.loadJourney()
        assertTrue(result is ProgressRepository.Result.Unavailable)
        assertNull(fixture.api.lastAuthorization)
    }

    @Test
    fun `fresh journey is encrypted and offline reads preserve cache age`() = runBlocking {
        val fixture = fixture()
        val fresh = fixture.repository.loadJourney() as ProgressRepository.Result.Fresh
        assertEquals("row-1", (fresh.payload as ProgressRepository.Payload.Journey).rows.single().id)
        assertEquals("Bearer token", fixture.api.lastAuthorization)
        assertTrue(fixture.dao.rows.isNotEmpty())
        assertTrue(fixture.dao.rows.values.all { it.json.startsWith("sealed:") })

        fixture.api.journeyError = IOException("offline")
        val cached = fixture.repository.loadJourney() as ProgressRepository.Result.Cached
        assertEquals("row-1", (cached.payload as ProgressRepository.Payload.Journey).rows.single().id)
        assertTrue(cached.ageMs >= 0)
    }

    @Test
    fun `auth and tier failures never expose a private cached journey`() = runBlocking {
        val fixture = fixture()
        fixture.repository.loadJourney()
        for (code in listOf(401, 403)) {
            fixture.api.journeyResponse = error(code)
            val result = fixture.repository.loadJourney()
            assertTrue("HTTP $code", result is ProgressRepository.Result.Unavailable)
        }
    }

    @Test
    fun `personal cache is isolated by account scope`() = runBlocking {
        val fixture = fixture()
        fixture.repository.loadJourney()
        fixture.api.journeyError = IOException("offline")
        fixture.scope.scopeValue = "u:bob"
        assertTrue(fixture.repository.loadJourney() is ProgressRepository.Result.Unavailable)
        fixture.scope.scopeValue = "u:alice"
        assertTrue(fixture.repository.loadJourney() is ProgressRepository.Result.Cached)
    }

    @Test
    fun `quiz history caches only the first page and never substitutes it for a cursor page`() = runBlocking {
        val fixture = fixture()
        fixture.api.quizHistoryResponse = Response.success(
            MobileQuizHistoryPageResponse(
                ok = true,
                data = MobileQuizHistoryPage(items = listOf(MobileQuizHistoryRow(id = "q1")), nextCursor = "next"),
            ),
        )
        val first = fixture.repository.loadQuizHistory() as ProgressRepository.Result.Fresh
        assertEquals("q1", (first.payload as ProgressRepository.Payload.QuizHistoryPage).page.items.single().id)
        assertEquals("limit=null cursor=null", fixture.api.lastQuizHistoryQuery)

        fixture.api.quizHistoryResponse = Response.success(
            MobileQuizHistoryPageResponse(
                ok = true,
                data = MobileQuizHistoryPage(items = listOf(MobileQuizHistoryRow(id = "q2"))),
            ),
        )
        fixture.repository.loadQuizHistory(cursor = "next")
        assertEquals("limit=null cursor=next", fixture.api.lastQuizHistoryQuery)

        fixture.api.quizHistoryError = IOException("offline")
        val cachedFirst = fixture.repository.loadQuizHistory() as ProgressRepository.Result.Cached
        assertEquals("q1", (cachedFirst.payload as ProgressRepository.Payload.QuizHistoryPage).page.items.single().id)
        assertTrue(fixture.repository.loadQuizHistory(cursor = "next") is ProgressRepository.Result.Unavailable)
    }

    @Test
    fun `bookmark mutation invalidates every folder cache without dropping journey`() = runBlocking {
        val fixture = fixture()
        fixture.repository.loadJourney()
        fixture.repository.loadBookmarks()
        fixture.repository.loadBookmarks("physics")

        assertTrue(fixture.repository.addBookmark("resource-1") is ProgressRepository.WriteResult.Done)
        fixture.api.bookmarksError = IOException("offline")

        assertTrue(fixture.repository.loadBookmarks() is ProgressRepository.Result.Unavailable)
        assertTrue(fixture.repository.loadBookmarks("physics") is ProgressRepository.Result.Unavailable)
        assertTrue(fixture.repository.loadJourney() is ProgressRepository.Result.Fresh)
    }

    private fun <T> error(code: Int): Response<T> = Response.error(
        code,
        "{}".toResponseBody("application/json".toMediaType()),
    )

    private data class Fixture(
        val repository: ProgressRepository,
        val api: FakeProgressApi,
        val session: FakeSessionStore,
        val dao: FakePersonalStoreDao,
        val scope: FakeAccountScope,
    )
}
