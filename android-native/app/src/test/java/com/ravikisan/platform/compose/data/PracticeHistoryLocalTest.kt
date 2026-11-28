package com.ravikisan.platform.compose.data

import com.ravikisan.platform.compose.core.contract.MobileQuizQuestion
import com.ravikisan.platform.compose.data.repository.DefaultPracticeHistoryRecorder
import com.ravikisan.platform.compose.data.repository.PersonalStoreRepository
import com.ravikisan.platform.compose.data.repository.ProgressRepository
import com.ravikisan.platform.compose.data.session.AccountScope
import com.ravikisan.platform.compose.data.session.scopedNamespace
import com.ravikisan.platform.compose.ui.screens.practicehistory.local.FakePracticeLogStore
import com.ravikisan.platform.compose.ui.screens.practicehistory.local.PracticeAttempt
import com.ravikisan.platform.compose.ui.screens.practicehistory.local.PracticeLogStore
import com.ravikisan.platform.compose.ui.screens.practicehistory.local.PracticeReviewItem
import com.ravikisan.platform.compose.ui.screens.practicehistory.local.PersonalPracticeLogStore
import com.ravikisan.platform.compose.ui.screens.practicehistory.local.findPracticeAttempt
import com.ravikisan.platform.compose.ui.screens.practicehistory.local.parsePracticeLog
import com.ravikisan.platform.compose.ui.screens.practicehistory.local.recordAttemptRaw
import java.io.IOException
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.runBlocking
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class PracticeHistoryLocalTest {
    private fun attempt(id: String, createdAt: String = "2026-11-28T10:00:00Z") = PracticeAttempt(
        id = id,
        createdAt = createdAt,
        subjectLabel = "Physics",
        answered = 2,
        correct = 1,
        scorePct = 50,
        xp = 12,
    )

    @Test
    fun `practice log parsing rejects junk and requires string identity fields`() {
        val raw = """[
            {"id":"one","createdAt":"2026-11-28T10:00:00Z","answered":2},
            {"id":2,"createdAt":"2026-11-28T10:00:00Z"},
            {"id":"two","createdAt":3},
            {"id":"","createdAt":"2026-11-28T10:00:00Z"},
            "junk"
        ]"""

        val rows = parsePracticeLog(raw)
        assertEquals(listOf("one"), rows.map { it.id })
        assertEquals(2, rows.single().answered)
        assertTrue(parsePracticeLog("not-json").isEmpty())
        assertTrue(parsePracticeLog(null).isEmpty())
        assertEquals("one", findPracticeAttempt(raw, "one")?.id)
        assertNull(findPracticeAttempt(raw, "missing"))
    }

    @Test
    fun `recording deduplicates by id keeps newest first and caps at eighty`() {
        var raw = recordAttemptRaw(null, attempt("same", "2026-11-28T09:00:00Z"))
        raw = recordAttemptRaw(raw, attempt("same", "2026-11-28T10:00:00Z"))
        assertEquals(1, parsePracticeLog(raw).size)
        assertEquals("2026-11-28T10:00:00Z", parsePracticeLog(raw).single().createdAt)

        repeat(100) { index -> raw = recordAttemptRaw(raw, attempt("id-$index")) }
        val rows = parsePracticeLog(raw)
        assertEquals(80, rows.size)
        assertEquals("id-99", rows.first().id)
        assertEquals("id-20", rows.last().id)
        assertFalse(rows.any { it.id == "same" })
    }

    @Test
    fun `personal practice log is encrypted and isolated by account`() = runBlocking {
        val dao = FakePersonalStoreDao()
        val personal = PersonalStoreRepository(dao, FakePersonalFieldCipher())
        val scope = FakeAccountScope("u:alice")
        val store: PracticeLogStore = PersonalPracticeLogStore(personal, scope)

        assertTrue(store.writeRaw(recordAttemptRaw(null, attempt("alice-row"))))
        assertTrue(dao.rows.values.all { it.json.startsWith("sealed:") })
        scope.scopeValue = "u:bob"
        assertNull(store.readRaw())
        scope.scopeValue = "u:alice"
        assertEquals("alice-row", parsePracticeLog(store.readRaw()).single().id)
    }

    @Test
    fun `guest completion stays local and signed-in completion mirrors quiz history`() = runBlocking {
        val guest = fixture(signedIn = false)
        guest.recorder.record(attempt("guest-row"), questions())
        assertEquals("guest-row", parsePracticeLog(guest.store.readRaw()).single().id)
        assertTrue(guest.api.saveQuizRequests.isEmpty())

        val member = fixture(signedIn = true)
        member.recorder.record(attempt("member-row"), questions())
        val request = member.api.saveQuizRequests.single()
        assertEquals("Physics practice", request.title)
        assertEquals("mcq", request.format)
        assertEquals(2, request.answered)
        assertEquals(1, request.correct)
        assertEquals(50, request.scorePct)
        assertEquals(1, request.questions.size)
        assertEquals("Bearer token", member.api.lastAuthorization)
        assertEquals("member-row", parsePracticeLog(member.store.readRaw()).single().id)
    }

    @Test
    fun `account mirror failure does not lose the device result`() = runBlocking {
        val fixture = fixture(signedIn = true)
        fixture.api.saveQuizError = IOException("offline")
        fixture.recorder.record(attempt("offline-row"), questions())
        assertEquals("offline-row", parsePracticeLog(fixture.store.readRaw()).single().id)
    }

    @Test
    fun `large unicode practice logs chunk below the personal store limit and round trip`() = runBlocking {
        val dao = FakePersonalStoreDao()
        val personal = PersonalStoreRepository(dao, FakePersonalFieldCipher())
        val store = PersonalPracticeLogStore(personal, FakeAccountScope("u:alice"))
        val large = attempt("large").copy(
            review = listOf(
                PracticeReviewItem(
                    id = "review-1",
                    prompt = "Explain",
                    explanation = "😀".repeat(80_000),
                ),
            ),
        )
        val raw = recordAttemptRaw(null, large)
        assertTrue(raw.toByteArray(Charsets.UTF_8).size > 256 * 1024)

        assertTrue(store.writeRaw(raw))
        assertTrue(dao.rows.size > 1)
        assertTrue(dao.rows.values.all {
            it.json.removePrefix("sealed:").toByteArray(Charsets.UTF_8).size <= 256 * 1024
        })
        assertEquals(raw, store.readRaw())
        assertTrue(store.writeRaw(null))
        assertTrue(dao.rows.isEmpty())
    }

    @Test
    fun `legacy raw practice logs remain readable`() = runBlocking {
        val personal = PersonalStoreRepository(FakePersonalStoreDao(), FakePersonalFieldCipher())
        val scope = FakeAccountScope("u:alice")
        val raw = recordAttemptRaw(null, attempt("legacy"))
        personal.write(scopedNamespace("neb-practice-log-v1", scope.current()), raw)

        assertEquals(raw, PersonalPracticeLogStore(personal, scope).readRaw())
    }

    @Test
    fun `practice log scope cancellation propagates on reads and writes`() = runBlocking {
        val scope = object : AccountScope {
            override suspend fun current(): String = throw CancellationException("scope cancelled")
        }
        val store = PersonalPracticeLogStore(
            PersonalStoreRepository(FakePersonalStoreDao(), FakePersonalFieldCipher()),
            scope,
        )

        assertTrue(runCatching { store.readRaw() }.exceptionOrNull() is CancellationException)
        assertTrue(runCatching { store.writeRaw("[]") }.exceptionOrNull() is CancellationException)
    }

    @Test
    fun `local persistence cancellation propagates and prevents account mirror`() = runBlocking {
        val api = FakeProgressApi()
        val session = FakeSessionStore().apply { storedToken = "token" }
        val store = object : PracticeLogStore {
            override suspend fun readRaw(): String? = null
            override suspend fun writeRaw(raw: String?): Boolean = throw CancellationException("cancelled")
        }
        val progress = ProgressRepository(api, session, FakeStudyCache(), PersonalStoreRepository(FakePersonalStoreDao(), FakePersonalFieldCipher()), FakeAccountScope())
        val recorder = DefaultPracticeHistoryRecorder(store, progress, session)

        val result = runCatching { recorder.record(attempt("cancelled"), questions()) }

        assertTrue(result.exceptionOrNull() is CancellationException)
        assertTrue(api.saveQuizRequests.isEmpty())
    }

    @Test
    fun `account mirror cancellation propagates after local completion is saved`() = runBlocking {
        val fixture = fixture(signedIn = true)
        fixture.api.saveQuizError = CancellationException("cancelled")

        val result = runCatching { fixture.recorder.record(attempt("saved"), questions()) }

        assertTrue(result.exceptionOrNull() is CancellationException)
        assertEquals("saved", parsePracticeLog(fixture.store.readRaw()).single().id)
    }

    private fun questions() = listOf(
        MobileQuizQuestion(prompt = "State F=ma", options = listOf("A", "B"), correctIndex = 0, format = "mcq"),
    )

    private fun fixture(signedIn: Boolean): Fixture {
        val api = FakeProgressApi()
        val session = FakeSessionStore().apply { if (signedIn) storedToken = "token" }
        val scope = FakeAccountScope()
        val personal = PersonalStoreRepository(FakePersonalStoreDao(), FakePersonalFieldCipher())
        val store = FakePracticeLogStore()
        val progress = ProgressRepository(api, session, FakeStudyCache(), personal, scope)
        return Fixture(DefaultPracticeHistoryRecorder(store, progress, session), store, api)
    }

    private data class Fixture(
        val recorder: DefaultPracticeHistoryRecorder,
        val store: FakePracticeLogStore,
        val api: FakeProgressApi,
    )
}
