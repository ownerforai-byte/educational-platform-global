package com.ravikisan.platform.compose.ui.screens.mockexams.local

import com.ravikisan.platform.compose.core.contract.MobilePyqItemDto
import com.ravikisan.platform.compose.core.logic.BankPyqQuestion
import com.ravikisan.platform.compose.core.logic.BankPyqYear
import com.ravikisan.platform.compose.core.logic.EntranceQuestion
import com.ravikisan.platform.compose.core.logic.SubjectPyqBank
import com.ravikisan.platform.compose.data.api.RnApi
import com.ravikisan.platform.compose.data.repository.StudyCache
import com.ravikisan.platform.compose.data.session.SessionStore
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import javax.inject.Inject
import javax.inject.Singleton
import kotlinx.serialization.Serializable
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonPrimitive

/**
 * Paper-source seam for mock exams — the native counterpart of the website's
 * two inputs: the entrance MCQ bank (`frontend/lib/entrance-questions`, keyed
 * by subject+unit) and the subject PYQ bank (`useSubjectBank()` →
 * `GET /api/content/subject-bank`).
 *
 * The written section is REAL: the landed `GET /api/mobile/pyqs` catalog
 * (plus-gated SERVER-SIDE, `docs/api/mobile-pyqs-formulas.md`) supplies the
 * same manifest PYQ rows the website bank reads, and each row's content file
 * is fetched through `GET /api/ravikishan-notes?path=` — the website's own
 * classified-content API — which carries `questions[].marks` (RAW string or
 * number, never pre-parsed here) and `questions[].solution`. The question-line
 * `GET /api/mobile/pyqs/file` endpoint is the fallback when a content file is
 * unreachable. Rows are aggregated BY YEAR exactly like the website's
 * `getSubjectPyqBank` buckets (`frontend/features/pyqs/pyq-bank.ts`) and fed
 * to the golden `assembleMock`.
 *
 * Offline-tolerance contract (parity plan §1): fresh → cache; network failure
 * → cache; else honest [MockBankResult.Unavailable]. A 401/403 (or no session)
 * is the plus paywall state, surfaced honestly as [MockBankResult.Gate] —
 * never served from cache, never disguised as "no questions indexed".
 *
 * Entrance section is REAL too: the website's entrance MCQ bank is
 * hand-authored TypeScript compiled into the web bundle
 * (frontend/lib/entrance-questions files), so its faithful Kotlin port lives
 * in [EntranceBank] — compiled into the app the same way. [entrancePool]
 * resolves `classSlug/subjectSlug` through the web's own key scheme
 * (`mcqPoolFor` in mock-exams-view.tsx): syllabus-ordered units, first-match
 * unit banks with the `"*"` wildcard fallback, deduped by question text. The
 * subject's ComingSoon card appears exactly when the website's would (no
 * entrance MCQs AND no PYQs).
 */
interface MockExamSource {
    /** Entrance MCQs for `classSlug/subjectSlug`, deduped by question text. */
    suspend fun entrancePool(subjectKey: String): List<EntranceQuestion>

    /** PYQ bank for the written section, or null when none is indexed. */
    suspend fun pyqBank(subjectKey: String): SubjectPyqBank?

    /**
     * Rich written-section result — the VM consumes this so the paywall and
     * offline states stay distinguishable from a genuinely empty subject.
     * Simple fakes inherit the wrap of [pyqBank].
     */
    suspend fun bankResult(subjectKey: String): MockBankResult =
        MockBankResult.Ready(pyqBank(subjectKey), fromCache = false)
}

/** Written-section load outcome, mirroring the repository offline contract. */
sealed class MockBankResult {
    /** Live (or cached) bank; null = the subject has no indexed PYQs. */
    data class Ready(val bank: SubjectPyqBank?, val fromCache: Boolean) : MockBankResult()

    /** 401/403 or signed out — the plus gate the server enforces. */
    data object Gate : MockBankResult()

    /** No network and no saved copy — honest error, user-displayable. */
    data class Unavailable(val message: String) : MockBankResult()
}

/**
 * Real written-section source over the landed mobile PYQ endpoints. Catalog
 * rows come from the plus-gated `/api/mobile/pyqs`; per-file marks/solutions
 * come from the website content API (`/api/ravikishan-notes`), with the
 * mobile question-line endpoint as fallback. The aggregated bank is cached
 * in Room ([StudyCache]) for airplane mode.
 */
class MobileMockExamSource @Inject constructor(
    private val api: RnApi,
    private val session: SessionStore,
    private val cache: StudyCache,
    private val json: Json = Json { ignoreUnknownKeys = true },
) : MockExamSource {

    /** The authored entrance bank, keyed and deduped exactly like the web. */
    override suspend fun entrancePool(subjectKey: String): List<EntranceQuestion> =
        entrancePoolFor(subjectKey)

    override suspend fun pyqBank(subjectKey: String): SubjectPyqBank? =
        (bankResult(subjectKey) as? MockBankResult.Ready)?.bank

    override suspend fun bankResult(subjectKey: String): MockBankResult {
        val (classDir, subjectSlug) = splitKey(subjectKey)
        if (classDir.isEmpty() || subjectSlug.isEmpty()) return MockBankResult.Ready(null, fromCache = false)
        // Plus-tier gate: signed out → the server would answer 401; surface it.
        val auth = session.getAccessToken()?.let { "Bearer $it" } ?: return MockBankResult.Gate

        val rows = ArrayList<MobilePyqItemDto>()
        var cursor: String? = null
        for (page in 0 until MAX_PAGES) {
            val response = runCatching {
                api.mobilePyqs(
                    classDir = classDir,
                    subject = subjectSlug,
                    limit = PAGE_LIMIT,
                    cursor = cursor,
                    authorization = auth,
                )
            }.getOrNull() ?: return fallback(subjectKey)
            if (response.code() == 401 || response.code() == 403) return MockBankResult.Gate
            val data = response.body()?.data ?: return fallback(subjectKey)
            rows += data.items
            cursor = data.nextCursor ?: break
        }
        if (rows.isEmpty()) return MockBankResult.Ready(null, fromCache = false)

        val bank = aggregate(rows, auth) ?: return MockBankResult.Ready(null, fromCache = false)
        runCatching {
            cache.put(cacheKey(subjectKey), json.encodeToString(bank.toCacheDto()), System.currentTimeMillis())
        }
        return MockBankResult.Ready(bank, fromCache = false)
    }

    /** Network/HTTP failure → the saved bank, else the honest error. */
    private suspend fun fallback(subjectKey: String): MockBankResult {
        val entry = runCatching { cache.get(cacheKey(subjectKey)) }.getOrNull()
        val bank = entry?.json?.takeIf { it.isNotBlank() }?.let { raw ->
            runCatching { json.decodeFromString<MockExamBankCacheDto>(raw).toBank() }.getOrNull()
        }
        return if (bank != null) {
            MockBankResult.Ready(bank, fromCache = true)
        } else {
            MockBankResult.Unavailable("Couldn't reach the server")
        }
    }

    /**
     * Year buckets across unit files — the website's `YearBucket` rule: one
     * NEB paper draws questions from several unit folders, so questions merge
     * per year, units keep first-seen order, and the card title falls back to
     * the titles' longest shared meaningful prefix plus the year.
     */
    private suspend fun aggregate(rows: List<MobilePyqItemDto>, auth: String): SubjectPyqBank? {
        class YearBucket {
            val questions = ArrayList<BankPyqQuestion>()
            val units = LinkedHashSet<String>()
            val titles = LinkedHashSet<String>()
        }

        val byYear = LinkedHashMap<Int, YearBucket>()
        for (row in rows) {
            val questions = fileQuestions(row, auth)
            if (questions.isEmpty()) continue
            val bucket = byYear.getOrPut(row.year ?: 0) { YearBucket() }
            bucket.questions.addAll(questions)
            row.unit?.let { bucket.units.add(it) }
            row.title.takeIf { it.isNotBlank() }?.let { bucket.titles.add(it) }
        }
        if (byYear.isEmpty()) return null
        val years = byYear.map { (year, bucket) ->
            BankPyqYear(
                year = year,
                title = bucketTitle(year, bucket.titles),
                units = bucket.units.toList(),
                questions = bucket.questions,
            )
        }
        // Website bank contract: pyqs sorted newest first.
        return SubjectPyqBank(pyqs = years.sortedByDescending { it.year })
    }

    /**
     * One catalog row's questions. The website content file carries RAW marks
     * (string OR number — kept verbatim for `parseMarks` inside the golden
     * assembler) and the model solution; the mobile line endpoint is the
     * honest fallback (no marks/solution → assembler defaults).
     */
    private suspend fun fileQuestions(row: MobilePyqItemDto, auth: String): List<BankPyqQuestion> {
        val content = runCatching { api.ravikishanContent(row.id) }.getOrNull()
        val rich = content?.takeIf { it.isSuccessful }?.body()?.questions.orEmpty()
            .filter { it.question.isNotBlank() }
        if (rich.isNotEmpty()) {
            return rich.map {
                BankPyqQuestion(
                    question = it.question,
                    marks = rawMarks(it.marks),
                    solution = it.solution,
                )
            }
        }
        val file = runCatching { api.mobilePyqFile(row.id, auth) }.getOrNull()
        return file?.body()?.data?.questions.orEmpty()
            .filter { it.isNotBlank() }
            .map { BankPyqQuestion(question = it) }
    }

    /** `class-11-notes/physics` → manifest class dir `class-11` + `physics`. */
    private fun splitKey(subjectKey: String): Pair<String, String> {
        val parts = subjectKey.split("/", limit = 2)
        return parts.getOrElse(0) { "" }.removeSuffix("-notes") to parts.getOrElse(1) { "" }
    }

    private fun cacheKey(subjectKey: String) = "mock-exam-bank:v1:$subjectKey"

    private companion object {
        /** `parseCursorPagination` clamps to 50; walk at most a few pages. */
        const val PAGE_LIMIT = 50
        const val MAX_PAGES = 4
    }
}

/** RAW marks passthrough: the authored string/number literal, never parsed. */
internal fun rawMarks(element: kotlinx.serialization.json.JsonElement?): String? =
    if (element == null || element is JsonNull) null else (element as? JsonPrimitive)?.content

/** Website bucket-title rule (port of `pyq-bank.ts`, same as the bank repo). */
internal fun bucketTitle(year: Int, titles: Set<String>): String = when (titles.size) {
    0 -> "NEB $year"
    1 -> titles.first()
    else -> commonPrefix(titles).takeIf { it.isNotEmpty() }?.let { "$it — $year" } ?: "NEB $year"
}

/** Longest shared leading substring, trimmed; "" below 4 meaningful chars. */
internal fun commonPrefix(titles: Set<String>): String {
    if (titles.isEmpty()) return ""
    val list = titles.toList()
    var prefix = list[0]
    for (title in list.drop(1)) {
        var i = 0
        while (i < prefix.length && i < title.length && prefix[i] == title[i]) i++
        prefix = prefix.take(i)
        if (prefix.isEmpty()) return ""
    }
    val trimmed = prefix.trimEnd(' ', '—', '–', '-', ':', '|', '/')
    return if (trimmed.length >= 4) trimmed else ""
}

/** Room-cache wire shape for the aggregated bank (feature-local, additive). */
@Serializable
internal data class MockExamBankCacheDto(
    val pyqs: List<CacheYear> = emptyList(),
) {
    @Serializable
    data class CacheYear(
        val year: Int,
        val title: String,
        val units: List<String> = emptyList(),
        val questions: List<CacheQuestion> = emptyList(),
    )

    @Serializable
    data class CacheQuestion(
        val question: String,
        val marks: String? = null,
        val solution: String? = null,
    )

    fun toBank(): SubjectPyqBank = SubjectPyqBank(
        pyqs = pyqs.map { y ->
            BankPyqYear(
                year = y.year,
                title = y.title,
                units = y.units,
                questions = y.questions.map { BankPyqQuestion(it.question, it.marks, it.solution) },
            )
        },
    )
}

internal fun SubjectPyqBank.toCacheDto(): MockExamBankCacheDto = MockExamBankCacheDto(
    pyqs = pyqs.map { y ->
        MockExamBankCacheDto.CacheYear(
            year = y.year,
            title = y.title,
            units = y.units,
            questions = y.questions.map {
                MockExamBankCacheDto.CacheQuestion(it.question, it.marks, it.solution)
            },
        )
    },
)

/** Honest-empty stand-in (kept for ViewModel tests and parity fixtures). */
class PendingBindingMockExamSource : MockExamSource {
    override suspend fun entrancePool(subjectKey: String): List<EntranceQuestion> = emptyList()

    override suspend fun pyqBank(subjectKey: String): SubjectPyqBank? = null
}

/** Test bank: two MCQ units and one written year for the physics class-11 key. */
class FakeMockExamSource : MockExamSource {

    /** Test knob: force a gate/offline outcome instead of the fixture bank. */
    var bankResultOverride: MockBankResult? = null

    override suspend fun entrancePool(subjectKey: String): List<EntranceQuestion> =
        if (subjectKey !in banks) emptyList() else listOf(
            EntranceQuestion(
                q = "SI unit of acceleration?",
                options = listOf("m/s", "m/s²", "N", "J"),
                answer = 1,
                why = "Acceleration is m/s².",
                exam = "CEE 2024",
            ),
            EntranceQuestion(
                q = "A body at rest stays at rest unless acted on by a force — which law?",
                options = listOf("First", "Second", "Third", "Gravitation"),
                answer = 0,
                why = "Newton's first law.",
                exam = "IOE 2023",
            ),
            EntranceQuestion(
                q = "Resultant of two 3 N forces at 120°?",
                options = listOf("6 N", "3 N", "0 N", "1.5 N"),
                answer = 1,
                why = "2F cos(θ/2) = 2·3·cos60° = 3 N.",
                exam = "CEE 2023",
            ),
        )

    override suspend fun pyqBank(subjectKey: String): SubjectPyqBank? = banks[subjectKey]

    override suspend fun bankResult(subjectKey: String): MockBankResult =
        bankResultOverride ?: MockBankResult.Ready(pyqBank(subjectKey), fromCache = false)

    private val banks = mapOf(
        "class-11-notes/physics" to SubjectPyqBank(
            pyqs = listOf(
                BankPyqYear(
                    year = 2079,
                    title = "NEB Grade 11 — 2079",
                    units = listOf("kinematics"),
                    questions = listOf(
                        BankPyqQuestion(
                            question = "State Newton's second law and derive F = ma.",
                            marks = "4",
                            solution = "F ∝ dp/dt; with constant mass F = ma.",
                        ),
                    ),
                ),
            ),
        ),
    )
}

/** Feature-owned binding (keeps the shared `di/AppModule.kt` untouched). */
@Module
@InstallIn(SingletonComponent::class)
object MockExamSourceModule {

    @Provides
    @Singleton
    fun provideMockExamSource(
        api: RnApi,
        session: SessionStore,
        cache: StudyCache,
        json: Json,
    ): MockExamSource = MobileMockExamSource(api, session, cache, json)
}