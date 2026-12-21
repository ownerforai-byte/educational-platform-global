package com.ravikisan.platform.compose.data.repository

import com.ravikisan.platform.compose.core.contract.JourneyRowDto
import com.ravikisan.platform.compose.core.contract.JourneyRowsResponse
import com.ravikisan.platform.compose.core.contract.JourneyTrackRequest
import com.ravikisan.platform.compose.core.contract.MobileBookmarkDto
import com.ravikisan.platform.compose.core.contract.MobileBookmarkSaveRequest
import com.ravikisan.platform.compose.core.contract.MobileBookmarksPage
import com.ravikisan.platform.compose.core.contract.MobileBookmarksPageResponse
import com.ravikisan.platform.compose.core.contract.MobileLeaderboardData
import com.ravikisan.platform.compose.core.contract.MobileLeaderboardResponse
import com.ravikisan.platform.compose.core.contract.MobileQuizDetail
import com.ravikisan.platform.compose.core.contract.MobileQuizDetailResponse
import com.ravikisan.platform.compose.core.contract.MobileQuizHistoryPage
import com.ravikisan.platform.compose.core.contract.MobileQuizHistoryPageResponse
import com.ravikisan.platform.compose.core.contract.MobileQuizHistoryRow
import com.ravikisan.platform.compose.core.contract.MobileQuizSaveRequest
import com.ravikisan.platform.compose.core.contract.MobileXpPoint
import com.ravikisan.platform.compose.core.contract.MobileXpTrendData
import com.ravikisan.platform.compose.core.contract.MobileXpTrendResponse
import com.ravikisan.platform.compose.core.contract.ProgressCatalogClass
import com.ravikisan.platform.compose.core.contract.ProgressCatalogData
import com.ravikisan.platform.compose.core.contract.ProgressCatalogResponse
import com.ravikisan.platform.compose.core.logic.ProgressEntryLite
import com.ravikisan.platform.compose.core.logic.QuizRowLite
import com.ravikisan.platform.compose.data.api.ProgressApi
import com.ravikisan.platform.compose.data.session.AccountScope
import com.ravikisan.platform.compose.data.session.SessionStore
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.async
import kotlinx.coroutines.coroutineScope
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import javax.inject.Inject
import javax.inject.Singleton

/**
 * THE shared data layer for Wave 3 Cluster A — one repository family feeding
 * all eleven progress screens (/dashboard /progress /report-card /streaks
 * /achievements /leaderboard /certificates /analytics /bookmarks
 * /practice/history /ai-quiz/history) over `/api/mobile/progress/...`.
 *
 * Offline-tolerance contract (mirrors [SyllabusRepository]):
 * - online: live fetch → Fresh + write the cache;
 * - network/HTTP failure: serve the cached copy (Cached, with its age);
 * - no cache / signed out / 401 / 403: honest Unavailable message.
 *
 * Storage split (security): the public syllabus catalogue caches in the
 * shared Room [StudyCache]; every USER-SCOPED payload (journey, quiz history,
 * bookmarks, leaderboard, XP trend) caches through the encrypted
 * [PersonalStoreRepository] under an account-scoped namespace, so two
 * accounts on one device never read each other's progress and nothing
 * personal sits in plaintext at rest.
 *
 * Writes (track/save/delete) never cache — they return [WriteResult] and the
 * caller reloads the affected list.
 */
@Singleton
class ProgressRepository @Inject constructor(
    private val api: ProgressApi,
    private val session: SessionStore,
    private val cache: StudyCache,
    private val personal: PersonalStoreRepository,
    private val scope: AccountScope,
) {

    private val json = Json { ignoreUnknownKeys = true; explicitNulls = false }
    private val l1 = RnFastCache.create()

    sealed class Result {
        data class Fresh(val payload: Payload) : Result()
        data class Cached(val payload: Payload, val ageMs: Long) : Result()
        data class Unavailable(val message: String) : Result()
    }

    sealed class Payload {
        data class Journey(val rows: List<JourneyRowDto>) : Payload()
        data class Catalog(val classes: List<ProgressCatalogClass>) : Payload()
        /** Merged catalogue; [catalogComplete] false = rows-only fallback. */
        data class Progress(
            val entries: List<ProgressEntryLite>,
            val catalogComplete: Boolean,
            /** class/subject → (className, subjectName) display labels. */
            val names: Map<String, Pair<String, String>> = emptyMap(),
        ) : Payload()
        data class QuizHistoryPage(val page: MobileQuizHistoryPage) : Payload()
        data class QuizDetail(val quiz: MobileQuizDetail) : Payload()
        data class BookmarksPage(val page: MobileBookmarksPage) : Payload()
        data class Leaderboard(val data: MobileLeaderboardData) : Payload()
        data class XpTrend(val data: MobileXpTrendData) : Payload()
    }

    sealed class WriteResult {
        data class Done(val migrated: Boolean = true) : WriteResult()
        data class Failed(val message: String) : WriteResult()
    }

    private fun bearer(): String? = session.getAccessToken()?.let { "Bearer $it" }

    // ── Journey + catalogue + merged progress ──────────────────────────────

    suspend fun loadJourney(): Result = fetchAndCache(
        store = personalCache,
        cacheKey = KEY_JOURNEY,
        signedOutMessage = SIGN_IN_JOURNEY,
        fetch = { api.journey(bearer()) },
        extract = { it.data?.let { rows -> Payload.Journey(rows) } },
        encode = { json.encodeToString(JourneyRowsResponse.serializer(), JourneyRowsResponse(ok = true, data = it.rows)) },
        decodeCache = { raw -> json.decodeFromString<JourneyRowsResponse>(raw).data?.let { Payload.Journey(it) } },
    )

    suspend fun loadCatalog(): Result = fetchAndCache(
        store = cache, // public curriculum — shared Room cache
        cacheKey = KEY_CATALOG,
        signedOutMessage = SIGN_IN_JOURNEY,
        fetch = { api.catalog(bearer()) },
        extract = { it.data?.let { data -> Payload.Catalog(data.classes) } },
        encode = { json.encodeToString(ProgressCatalogResponse.serializer(), ProgressCatalogResponse(ok = true, data = ProgressCatalogData(it.classes))) },
        decodeCache = { raw -> json.decodeFromString<ProgressCatalogResponse>(raw).data?.let { Payload.Catalog(it.classes) } },
    )

    /**
     * The website `getProgress()` = journey rows merged into the full
     * catalogue. Journey is the auth-gated source of truth: when it is
     * unavailable the whole call is Unavailable (never an invented catalogue).
     * A missing catalogue degrades to rows-only with fallback labels.
     */
    suspend fun loadProgress(): Result = coroutineScope {
        // Fetch journey & catalog in parallel to halve cold-start latency.
        val journeyDeferred = async { loadJourney() }
        val catalogDeferred = async { loadCatalog() }
        val journey = journeyDeferred.await()
        val rows = when (journey) {
            is Result.Unavailable -> return@coroutineScope journey
            is Result.Fresh -> (journey.payload as Payload.Journey).rows
            is Result.Cached -> (journey.payload as Payload.Journey).rows
        }
        val catalog = catalogDeferred.await()
        val classes = when (catalog) {
            is Result.Fresh -> (catalog.payload as Payload.Catalog).classes
            is Result.Cached -> (catalog.payload as Payload.Catalog).classes
            is Result.Unavailable -> null
        }
        val payload = Payload.Progress(
            buildProgressCatalog(rows, classes),
            catalogComplete = classes != null,
            names = classes?.let { catalogNames(it) } ?: emptyMap(),
        )
        when (journey) {
            is Result.Cached -> Result.Cached(payload, journey.ageMs)
            else -> Result.Fresh(payload)
        }
    }

    /** POST a topic toggle (`completed` / `not_completed`), website updateProgress. */
    suspend fun trackTopic(
        classSlug: String,
        subjectSlug: String,
        unitSlug: String,
        topicSlug: String,
        completed: Boolean,
    ): WriteResult {
        val auth = bearer() ?: return WriteResult.Failed(SIGN_IN_JOURNEY)
        val response = callOrNull {
            api.trackJourney(
                JourneyTrackRequest(classSlug, subjectSlug, unitSlug, topicSlug, if (completed) "completed" else "not_completed"),
                auth,
            )
        } ?: return WriteResult.Failed("Failed to update progress")
        if (!response.isSuccessful) return WriteResult.Failed("Failed to update progress")
        invalidatePersonalCache(KEY_JOURNEY, KEY_XP_TREND)
        return WriteResult.Done()
    }

    // ── Quiz history ───────────────────────────────────────────────────────

    suspend fun loadQuizHistory(cursor: String? = null, limit: Int? = null): Result = fetchAndCache(
        store = personalCache,
        cacheKey = if (cursor == null) KEY_QUIZ_PAGE else "$KEY_QUIZ_PAGE:$cursor",
        signedOutMessage = SIGN_IN_QUIZ,
        fetch = { api.quizHistory(limit, cursor, bearer()) },
        extract = { it.data?.let { page -> Payload.QuizHistoryPage(page) } },
        encode = { json.encodeToString(MobileQuizHistoryPageResponse.serializer(), MobileQuizHistoryPageResponse(ok = true, data = it.page)) },
        decodeCache = { raw -> json.decodeFromString<MobileQuizHistoryPageResponse>(raw).data?.let { Payload.QuizHistoryPage(it) } },
        cacheWrite = cursor == null,
    )

    /**
     * Walk the cursor pages of the controller's 200-row window (the website
     * analytics cap) into one list. Null = the first page failed (the caller
     * shows the website's honest "could not be loaded" state).
     */
    suspend fun walkQuizRows(maxPages: Int = MAX_PAGES): List<MobileQuizHistoryRow>? {
        val auth = bearer() ?: return null
        val rows = ArrayList<MobileQuizHistoryRow>()
        var cursor: String? = null
        repeat(maxPages) {
            val response = callOrNull { api.quizHistory(PAGE_LIMIT, cursor, auth) } ?: return null
            if (!response.isSuccessful) return null
            val page = response.body()?.data ?: return null
            rows += page.items
            cursor = page.nextCursor ?: return rows
        }
        return rows
    }

    suspend fun loadQuiz(id: String): Result = fetchAndCache(
        store = personalCache,
        cacheKey = "$KEY_QUIZ:$id",
        signedOutMessage = SIGN_IN_QUIZ,
        fetch = { api.quizDetail(id, bearer()) },
        extract = { it.data?.let { quiz -> Payload.QuizDetail(quiz) } },
        encode = { json.encodeToString(MobileQuizDetailResponse.serializer(), MobileQuizDetailResponse(ok = true, data = it.quiz)) },
        decodeCache = { raw -> json.decodeFromString<MobileQuizDetailResponse>(raw).data?.let { Payload.QuizDetail(it) } },
        notFoundMessage = "Quiz not found",
    )

    suspend fun saveQuiz(request: MobileQuizSaveRequest): WriteResult {
        val auth = bearer() ?: return WriteResult.Failed(SIGN_IN_QUIZ)
        val response = callOrNull { api.saveQuiz(request, auth) }
            ?: return WriteResult.Failed("Could not save the quiz")
        if (!response.isSuccessful) return WriteResult.Failed("Could not save the quiz")
        invalidatePersonalCache(KEY_QUIZ_PAGE, KEY_XP_TREND)
        return WriteResult.Done(migrated = response.body()?.data?.migrated != false)
    }

    suspend fun deleteQuiz(id: String): WriteResult {
        val auth = bearer() ?: return WriteResult.Failed(SIGN_IN_QUIZ)
        val response = callOrNull { api.deleteQuiz(id, auth) }
            ?: return WriteResult.Failed("Could not delete the quiz")
        if (!response.isSuccessful) return WriteResult.Failed("Could not delete the quiz")
        invalidatePersonalCache(KEY_QUIZ_PAGE, "$KEY_QUIZ:$id", KEY_XP_TREND)
        return WriteResult.Done(migrated = response.body()?.data?.migrated != false)
    }

    suspend fun clearQuiz(): WriteResult {
        val auth = bearer() ?: return WriteResult.Failed(SIGN_IN_QUIZ)
        val response = callOrNull { api.clearQuiz(auth) }
            ?: return WriteResult.Failed("Could not clear your quiz history")
        if (!response.isSuccessful) return WriteResult.Failed("Could not clear your quiz history")
        invalidatePersonalCache(KEY_QUIZ_PAGE, KEY_XP_TREND)
        return WriteResult.Done(migrated = response.body()?.data?.migrated != false)
    }

    // ── Bookmarks ──────────────────────────────────────────────────────────

    suspend fun loadBookmarks(folder: String? = null, cursor: String? = null): Result {
        val key = KEY_BOOKMARKS + ":" + (folder ?: "all") + if (cursor == null) "" else ":$cursor"
        return fetchAndCache(
            store = personalCache,
            cacheKey = key,
            signedOutMessage = SIGN_IN_BOOKMARKS,
            fetch = { api.bookmarks(folder, null, cursor, bearer()) },
            extract = { it.data?.let { page -> Payload.BookmarksPage(page) } },
            encode = { json.encodeToString(MobileBookmarksPageResponse.serializer(), MobileBookmarksPageResponse(ok = true, data = it.page)) },
            decodeCache = { raw -> json.decodeFromString<MobileBookmarksPageResponse>(raw).data?.let { Payload.BookmarksPage(it) } },
            cacheWrite = cursor == null,
        )
    }

    suspend fun addBookmark(resourceId: String, folder: String? = null, notes: String? = null): WriteResult {
        val auth = bearer() ?: return WriteResult.Failed(SIGN_IN_BOOKMARKS)
        val response = callOrNull { api.saveBookmark(MobileBookmarkSaveRequest(resourceId, folder, notes), auth) }
            ?: return WriteResult.Failed("Bookmark failed")
        if (!response.isSuccessful) return WriteResult.Failed("Bookmark failed")
        invalidateBookmarkCaches()
        return WriteResult.Done()
    }

    suspend fun deleteBookmark(id: String): WriteResult {
        val auth = bearer() ?: return WriteResult.Failed(SIGN_IN_BOOKMARKS)
        val response = callOrNull { api.deleteBookmark(id, auth) }
            ?: return WriteResult.Failed("Failed to delete bookmark")
        if (!response.isSuccessful) return WriteResult.Failed("Failed to delete bookmark")
        invalidateBookmarkCaches()
        return WriteResult.Done()
    }

    // ── Leaderboard + XP trend ─────────────────────────────────────────────

    suspend fun loadLeaderboard(range: String = "all"): Result = fetchAndCache(
        store = personalCache,
        cacheKey = "$KEY_LEADERBOARD:$range",
        signedOutMessage = SIGN_IN_BOARD,
        fetch = { api.leaderboard(range, bearer()) },
        extract = { it.data?.let { data -> Payload.Leaderboard(data) } },
        encode = { json.encodeToString(MobileLeaderboardResponse.serializer(), MobileLeaderboardResponse(ok = true, data = it.data)) },
        decodeCache = { raw -> json.decodeFromString<MobileLeaderboardResponse>(raw).data?.let { Payload.Leaderboard(it) } },
    )

    suspend fun loadXpTrend(): Result = fetchAndCache(
        store = personalCache,
        cacheKey = KEY_XP_TREND,
        signedOutMessage = SIGN_IN_BOARD,
        fetch = { api.xpTrend(bearer()) },
        extract = { it.data?.let { data -> Payload.XpTrend(data) } },
        encode = { json.encodeToString(MobileXpTrendResponse.serializer(), MobileXpTrendResponse(ok = true, data = it.data)) },
        decodeCache = { raw -> json.decodeFromString<MobileXpTrendResponse>(raw).data?.let { Payload.XpTrend(it) } },
    )

    // ── Generic fetch → cache → fallback engine ────────────────────────────

    private suspend fun <T, P : Payload> fetchAndCache(
        store: StudyCache,
        cacheKey: String,
        signedOutMessage: String,
        fetch: suspend () -> retrofit2.Response<T>,
        extract: (T) -> P?,
        encode: (P) -> String,
        decodeCache: (String) -> P?,
        notFoundMessage: String? = null,
        cacheWrite: Boolean = true,
    ): Result {
        if (bearer() == null) return Result.Unavailable(signedOutMessage)
        val isPublic = cacheKey == KEY_CATALOG
        val scopeKey = scope.current().ifBlank { "anon" }
        val l1Key = if (isPublic) "prog:pub:$cacheKey" else "prog:$scopeKey:$cacheKey"
        // Public catalog can serve instantly from L1; personal endpoints stay network-first
        // so 401/403 revocations take effect immediately and caches remain strictly account-scoped.
        if (isPublic && cacheWrite) {
            l1.get<Payload>(l1Key, 30 * 60_000L)?.let { return Result.Cached(it, 0L) }
        }
        val response = callOrNull { fetch() }
        if (response != null) {
            if (response.code() == 401 || response.code() == 403) {
                if (isPublic) l1.remove(l1Key)
                return Result.Unavailable(signedOutMessage)
            }
            if (response.code() == 404 && notFoundMessage != null) {
                return Result.Unavailable(notFoundMessage)
            }
            if (response.isSuccessful) {
                val payload = response.body()?.let(extract)
                if (payload != null) {
                    if (cacheWrite) {
                        if (isPublic) l1.put(l1Key, payload)
                        callOrNull { store.put(cacheKey, encode(payload), System.currentTimeMillis()) }
                    }
                    return Result.Fresh(payload)
                }
            }
        }
        val entry = callOrNull { store.get(cacheKey) }
        val payload = entry?.json?.takeIf { it.isNotBlank() }?.let { raw ->
            runCatching { decodeCache(raw) }.getOrNull()
        }
        return if (payload != null) {
            if (isPublic && cacheWrite) l1.put(l1Key, payload)
            Result.Cached(payload, ageMs = System.currentTimeMillis() - (entry?.updatedAt ?: 0))
        } else {
            Result.Unavailable("Couldn't reach the server")
        }
    }

    private suspend fun <T> callOrNull(call: suspend () -> T): T? = try {
        call()
    } catch (cancelled: CancellationException) {
        throw cancelled
    } catch (_: Exception) {
        null
    }

    private suspend fun invalidatePersonalCache(vararg keys: String) {
        val uid = session.getUser()?.id?.takeIf { it.isNotBlank() } ?: "anon"
        for (key in keys) {
            RnFastCache.remove("prog:$uid:$key")
            try {
                personalCache.delete(key)
            } catch (cancelled: CancellationException) {
                throw cancelled
            } catch (_: Exception) {
                // A successful server write remains successful if local cleanup fails.
            }
        }
    }

    private suspend fun invalidateBookmarkCaches() {
        RnFastCache.clear()
        try {
            personalCache.deletePrefix("$KEY_BOOKMARKS:")
        } catch (cancelled: CancellationException) {
            throw cancelled
        } catch (_: Exception) {
            // A successful server write remains successful if local cleanup fails.
        }
    }

    private val personalCache = AccountScopedStudyCache(personal, scope, json)

    companion object {
        const val KEY_JOURNEY = "mobile-progress:v1:journey"
        const val KEY_CATALOG = "mobile-progress:v1:catalog"
        const val KEY_QUIZ_PAGE = "mobile-progress:v1:quiz-history"
        const val KEY_QUIZ = "mobile-progress:v1:quiz"
        const val KEY_BOOKMARKS = "mobile-progress:v1:bookmarks"
        const val KEY_LEADERBOARD = "mobile-progress:v1:leaderboard"
        const val KEY_XP_TREND = "mobile-progress:v1:xp-trend"

        const val SIGN_IN_JOURNEY = "Sign in to track your journey"
        const val SIGN_IN_QUIZ = "Sign in to see your saved quizzes"
        const val SIGN_IN_BOOKMARKS = "Sign in to see your bookmarks"
        const val SIGN_IN_BOARD = "Sign in to see the board"

        /** parseCursorPagination clamps to 50; the window is 200 rows. */
        const val PAGE_LIMIT = 50
        const val MAX_PAGES = 4
    }
}

/** Map a history row onto the analytics port's input shape. */
fun MobileQuizHistoryRow.toQuizRowLite(): QuizRowLite = QuizRowLite(
    id = id,
    subjectSlug = subjectSlug,
    topic = topic,
    answered = answered,
    correct = correct,
    createdat = createdat,
)