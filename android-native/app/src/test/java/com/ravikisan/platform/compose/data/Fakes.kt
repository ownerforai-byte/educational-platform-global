package com.ravikisan.platform.compose.data

import com.ravikisan.platform.compose.core.contract.ForgotPasswordRequest
import com.ravikisan.platform.compose.core.contract.ForgotPasswordResponse
import com.ravikisan.platform.compose.core.contract.JourneyRowsResponse
import com.ravikisan.platform.compose.core.contract.JourneyTrackRequest
import com.ravikisan.platform.compose.core.contract.JourneyTrackResponse
import com.ravikisan.platform.compose.core.contract.LoginRequest
import com.ravikisan.platform.compose.core.contract.MeResponse
import com.ravikisan.platform.compose.core.contract.MobileBookmarkSaveRequest
import com.ravikisan.platform.compose.core.contract.MobileBookmarkSaveResponse
import com.ravikisan.platform.compose.core.contract.MobileBookmarksPageResponse
import com.ravikisan.platform.compose.core.contract.MobileBookmarksPage
import com.ravikisan.platform.compose.core.contract.MobileLeaderboardResponse
import com.ravikisan.platform.compose.core.contract.MobileOkResponse
import com.ravikisan.platform.compose.core.contract.MobileQuizDeleteResponse
import com.ravikisan.platform.compose.core.contract.MobileQuizDetailResponse
import com.ravikisan.platform.compose.core.contract.MobileQuizHistoryPage
import com.ravikisan.platform.compose.core.contract.MobileQuizHistoryPageResponse
import com.ravikisan.platform.compose.core.contract.MobileQuizSaveRequest
import com.ravikisan.platform.compose.core.contract.MobileQuizSaveResponse
import com.ravikisan.platform.compose.core.contract.MobileQuizSaveResult
import com.ravikisan.platform.compose.core.contract.MobileSyllabusResponse
import com.ravikisan.platform.compose.core.contract.MobileXpTrendResponse
import com.ravikisan.platform.compose.core.contract.ResetPasswordRequest
import com.ravikisan.platform.compose.core.contract.ResetPasswordResponse
import com.ravikisan.platform.compose.core.contract.ProgressCatalogData
import com.ravikisan.platform.compose.core.contract.ProgressCatalogResponse
import com.ravikisan.platform.compose.core.contract.SignupRequest
import com.ravikisan.platform.compose.core.contract.UserDto
import com.ravikisan.platform.compose.data.api.ProgressApi
import com.ravikisan.platform.compose.data.api.RnApi
import com.ravikisan.platform.compose.data.db.PersonalFieldCipher
import com.ravikisan.platform.compose.data.db.PersonalStoreDao
import com.ravikisan.platform.compose.data.db.PersonalStoreEntry
import com.ravikisan.platform.compose.data.session.AccountScope
import com.ravikisan.platform.compose.data.session.SessionStore
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.ResponseBody.Companion.toResponseBody
import retrofit2.Response

/** In-memory [SessionStore] fake recording mutations for assertions. */
class FakeSessionStore : SessionStore {
    var storedToken: String? = null
    var storedUser: UserDto? = null
    var clearedCount = 0
    var setTokenCount = 0

    override fun getAccessToken(): String? = storedToken
    override fun setAccessToken(token: String) {
        this.storedToken = token
        setTokenCount++
    }

    override fun getUser(): UserDto? = storedUser
    override fun setUser(user: UserDto) {
        this.storedUser = user
    }

    override val isSignedIn: Boolean
        get() = storedToken != null

    override fun clear() {
        storedToken = null
        storedUser = null
        clearedCount++
    }
}

/**
 * Scriptable [RnApi] fake — records requests, replays queued [Response]s or throws.
 */
open class FakeRnApi : RnApi {

    val loginBodies = mutableListOf<LoginRequest>()
    val signupBodies = mutableListOf<SignupRequest>()
    var meCalls = 0

    var loginResponse: Response<com.ravikisan.platform.compose.core.contract.AuthResponse>? = null
    var loginError: Throwable? = null
    var signupResponse: Response<com.ravikisan.platform.compose.core.contract.AuthResponse>? = null
    var meResponse: Response<MeResponse>? = null
    var mobileSyllabusResponse: Response<MobileSyllabusResponse>? = null
    var mobileSyllabusError: Throwable? = null
    var mobileUnitsResponse: Response<com.ravikisan.platform.compose.core.contract.MobileUnitsResponse>? = null
    var mobileUnitsError: Throwable? = null
    var mobileNotesResponse: Response<com.ravikisan.platform.compose.core.contract.MobileNotesResponse>? = null
    var mobileNotesError: Throwable? = null
    var rNoteResponse: Response<com.ravikisan.platform.compose.core.contract.RNoteResponse>? = null
    var rNoteError: Throwable? = null
    var lastUnitsSubject: String? = null
    var lastNotesQuery: String? = null
    var fcmResponses = ArrayDeque<Response<Unit>>()

    override suspend fun login(body: LoginRequest): Response<com.ravikisan.platform.compose.core.contract.AuthResponse> {
        loginBodies += body
        loginError?.let { throw it }
        return loginResponse ?: Response.success(
            com.ravikisan.platform.compose.core.contract.AuthResponse(accessToken = "tok"),
        )
    }

    override suspend fun signup(body: SignupRequest): Response<com.ravikisan.platform.compose.core.contract.AuthResponse> {
        signupBodies += body
        return signupResponse ?: Response.success(
            com.ravikisan.platform.compose.core.contract.AuthResponse(accessToken = "tok"),
        )
    }

    var lastMeAuthorization: String? = null

    override suspend fun me(authorization: String?): Response<MeResponse> {
        lastMeAuthorization = authorization
        meCalls++
        return meResponse ?: Response.success(MeResponse())
    }

    val forgotPasswordBodies = mutableListOf<ForgotPasswordRequest>()
    val resetPasswordBodies = mutableListOf<ResetPasswordRequest>()
    var forgotPasswordResponse: Response<ForgotPasswordResponse>? = null
    var resetPasswordResponse: Response<ResetPasswordResponse>? = null

    override suspend fun forgotPassword(body: ForgotPasswordRequest): Response<ForgotPasswordResponse> {
        forgotPasswordBodies += body
        return forgotPasswordResponse ?: Response.success(ForgotPasswordResponse(sent = true))
    }

    override suspend fun resetPassword(body: ResetPasswordRequest): Response<ResetPasswordResponse> {
        resetPasswordBodies += body
        return resetPasswordResponse ?: Response.success(ResetPasswordResponse(success = true))
    }

    override suspend fun mobileSyllabus(): Response<MobileSyllabusResponse> {
        mobileSyllabusError?.let { throw it }
        return mobileSyllabusResponse ?: Response.success(MobileSyllabusResponse())
    }

    override suspend fun mobileUnits(subjectSlug: String): Response<com.ravikisan.platform.compose.core.contract.MobileUnitsResponse> {
        lastUnitsSubject = subjectSlug
        mobileUnitsError?.let { throw it }
        return mobileUnitsResponse ?: Response.success(
            com.ravikisan.platform.compose.core.contract.MobileUnitsResponse(),
        )
    }

    override suspend fun mobileNotes(
        subject: String?,
        chapter: String?,
        limit: Int?,
        cursor: String?,
    ): Response<com.ravikisan.platform.compose.core.contract.MobileNotesResponse> {
        lastNotesQuery = "subject=$subject chapter=$chapter cursor=$cursor"
        mobileNotesError?.let { throw it }
        return mobileNotesResponse ?: Response.success(
            com.ravikisan.platform.compose.core.contract.MobileNotesResponse(),
        )
    }

    override suspend fun rNote(id: String): Response<com.ravikisan.platform.compose.core.contract.RNoteResponse> {
        rNoteError?.let { throw it }
        return rNoteResponse ?: Response.success(
            com.ravikisan.platform.compose.core.contract.RNoteResponse(),
        )
    }

    override suspend fun registerFcmToken(body: com.ravikisan.platform.compose.core.contract.FcmRegistrationRequest, authorization: String): Response<Unit> {
        return fcmResponses.removeFirstOrNull() ?: Response.success(Unit)
    }

    override suspend fun unregisterFcmToken(authorization: String): Response<Unit> = Response.success(Unit)

    // ── Session-3 swap surface (practice + community) ──

    var mobilePracticeResponse: Response<com.ravikisan.platform.compose.core.contract.MobilePracticeResponse>? = null
    var mobilePracticeError: Throwable? = null
    var practiceExamError: Throwable? = null
    var practiceExamResponses = ArrayDeque<Response<com.ravikisan.platform.compose.core.contract.ExamDto>>()
    var mobileCommunityResponse: Response<com.ravikisan.platform.compose.core.contract.MobileCommunityResponse>? = null
    var mobileCommunityError: Throwable? = null
    var lastPracticeCursor: String? = null
    var lastExamSlug: String? = null
    var lastCommunityQuery: String? = null

    override suspend fun mobilePractice(
        limit: Int?,
        cursor: String?,
    ): Response<com.ravikisan.platform.compose.core.contract.MobilePracticeResponse> {
        lastPracticeCursor = cursor
        mobilePracticeError?.let { throw it }
        return mobilePracticeResponse ?: Response.success(
            com.ravikisan.platform.compose.core.contract.MobilePracticeResponse(),
        )
    }

    override suspend fun practiceExam(slug: String): Response<com.ravikisan.platform.compose.core.contract.ExamDto> {
        lastExamSlug = slug
        practiceExamError?.let { throw it }
        return practiceExamResponses.removeFirstOrNull()
            ?: Response.error(404, "{}".toResponseBody("application/json".toMediaType()))
    }

    override suspend fun mobileCommunity(
        category: String?,
        limit: Int?,
        cursor: String?,
    ): Response<com.ravikisan.platform.compose.core.contract.MobileCommunityResponse> {
        lastCommunityQuery = "category=$category cursor=$cursor"
        mobileCommunityError?.let { throw it }
        return mobileCommunityResponse ?: Response.success(
            com.ravikisan.platform.compose.core.contract.MobileCommunityResponse(),
        )
    }

    // ── Home bootstrap + notifications (final wiring) ──

    var mobileHomeResponse: Response<com.ravikisan.platform.compose.core.contract.MobileHomeResponse>? = null
    var notificationsResponse: Response<com.ravikisan.platform.compose.core.contract.SocialNotificationsResponse>? = null
    var markReadRequests = mutableListOf<com.ravikisan.platform.compose.core.contract.MarkNotificationsReadRequest>()

    override suspend fun mobileHome(): Response<com.ravikisan.platform.compose.core.contract.MobileHomeResponse> {
        return mobileHomeResponse ?: Response.success(
            com.ravikisan.platform.compose.core.contract.MobileHomeResponse(),
        )
    }

    override suspend fun notifications(
        cursor: Long?,
        unread: String?,
    ): Response<com.ravikisan.platform.compose.core.contract.SocialNotificationsResponse> {
        return notificationsResponse ?: Response.success(
            com.ravikisan.platform.compose.core.contract.SocialNotificationsResponse(),
        )
    }

    override suspend fun profileMe(): Response<com.ravikisan.platform.compose.core.contract.ProfileHubMeResponse> =
        Response.success(com.ravikisan.platform.compose.core.contract.ProfileHubMeResponse())

    override suspend fun markNotificationsRead(
        body: com.ravikisan.platform.compose.core.contract.MarkNotificationsReadRequest,
    ): Response<Unit> {
        markReadRequests += body
        return Response.success(Unit)
    }

    // ── Wave 2 stubs ──
    override suspend fun mobileAnnouncements() =
        Response.success(com.ravikisan.platform.compose.core.contract.AnnouncementsResponse(true, com.ravikisan.platform.compose.core.contract.AnnouncementsData(emptyList())))

    override suspend fun mobileChangelog() =
        Response.success(com.ravikisan.platform.compose.core.contract.ChangelogResponse(true, com.ravikisan.platform.compose.core.contract.ChangelogData(emptyList())))

    override suspend fun mobileNotice() =
        Response.success(com.ravikisan.platform.compose.core.contract.NoticeResponse(true, com.ravikisan.platform.compose.core.contract.NoticeData(emptyList())))

    override suspend fun mobileExamCountdown() =
        Response.success(com.ravikisan.platform.compose.core.contract.ExamCountdownResponse(true, com.ravikisan.platform.compose.core.contract.ExamCountdownData(emptyList())))

    override suspend fun mobileFeedback() =
        Response.success(com.ravikisan.platform.compose.core.contract.FeedbackResponse(true, com.ravikisan.platform.compose.core.contract.FeedbackData(emptyList(), "https://harindrasah.com.np/contact")))

    override suspend fun mobileStatus() =
        Response.success(com.ravikisan.platform.compose.core.contract.PlatformStatusResponse(true, com.ravikisan.platform.compose.core.contract.PlatformStatusData("ok", "", null, com.ravikisan.platform.compose.core.contract.PlatformStatusService("operational", "operational", "operational"))))

    override suspend fun referralRewards() =
        Response.success(com.ravikisan.platform.compose.core.contract.ReferralRewardsResponse(emptyList()))

    override suspend fun mobileReferrals() =
        Response.success(com.ravikisan.platform.compose.core.contract.ReferralsResponse(true, com.ravikisan.platform.compose.core.contract.ReferralsData("Referrals", "", true, "")))

    override suspend fun mobileSiteIndex() =
        Response.success(com.ravikisan.platform.compose.core.contract.SiteIndexResponse(true, com.ravikisan.platform.compose.core.contract.SiteIndexData(emptyList())))

    override suspend fun mobileLevels() =
        Response.success(com.ravikisan.platform.compose.core.contract.LevelsResponse(true, com.ravikisan.platform.compose.core.contract.LevelsData(emptyList())))

    override suspend fun mobileLoksewa() =
        Response.success(com.ravikisan.platform.compose.core.contract.KnowledgeHubResponse(true, com.ravikisan.platform.compose.core.contract.KnowledgeHubData(emptyList())))

    override suspend fun mobileLoksewaTopic(slug: String) =
        error<com.ravikisan.platform.compose.core.contract.KnowledgeSectionResponse>(404, "{}")

    override suspend fun mobileWorldKnowledge() =
        Response.success(com.ravikisan.platform.compose.core.contract.KnowledgeHubResponse(true, com.ravikisan.platform.compose.core.contract.KnowledgeHubData(emptyList())))

    override suspend fun mobileWorldKnowledgeTopic(slug: String) =
        error<com.ravikisan.platform.compose.core.contract.KnowledgeSectionResponse>(404, "{}")

    companion object {
        @Suppress("UNCHECKED_CAST")
        fun <T> error(code: Int, json: String): Response<T> {
            val body = json.toResponseBody("application/json".toMediaType())
            return Response.error<T>(code, body) as Response<T>
        }
    }
}

open class FakeProgressApi : ProgressApi {
    var journeyResponse: Response<JourneyRowsResponse>? = null
    var journeyError: Throwable? = null
    var catalogResponse: Response<ProgressCatalogResponse>? = null
    var catalogError: Throwable? = null
    var quizHistoryResponse: Response<MobileQuizHistoryPageResponse>? = null
    var quizHistoryError: Throwable? = null
    var lastQuizHistoryQuery: String? = null
    var lastAuthorization: String? = null
    var bookmarksResponse: Response<MobileBookmarksPageResponse>? = null
    var bookmarksError: Throwable? = null
    var saveBookmarkResponse: Response<MobileBookmarkSaveResponse>? = null
    var deleteBookmarkResponse: Response<MobileOkResponse>? = null
    var saveBookmarkError: Throwable? = null
    var deleteBookmarkError: Throwable? = null
    var saveQuizResponse: Response<MobileQuizSaveResponse>? = null
    var saveQuizError: Throwable? = null
    val saveQuizRequests = mutableListOf<MobileQuizSaveRequest>()

    override suspend fun journey(authorization: String?): Response<JourneyRowsResponse> {
        lastAuthorization = authorization
        journeyError?.let { throw it }
        return journeyResponse ?: Response.success(JourneyRowsResponse(ok = true, data = emptyList()))
    }

    override suspend fun catalog(authorization: String?): Response<ProgressCatalogResponse> {
        lastAuthorization = authorization
        catalogError?.let { throw it }
        return catalogResponse ?: Response.success(
            ProgressCatalogResponse(ok = true, data = ProgressCatalogData()),
        )
    }

    override suspend fun quizHistory(
        limit: Int?,
        cursor: String?,
        authorization: String?,
    ): Response<MobileQuizHistoryPageResponse> {
        lastAuthorization = authorization
        lastQuizHistoryQuery = "limit=$limit cursor=$cursor"
        quizHistoryError?.let { throw it }
        return quizHistoryResponse ?: Response.success(
            MobileQuizHistoryPageResponse(ok = true, data = MobileQuizHistoryPage()),
        )
    }

    override suspend fun saveQuiz(
        body: MobileQuizSaveRequest,
        authorization: String?,
    ): Response<MobileQuizSaveResponse> {
        lastAuthorization = authorization
        saveQuizRequests += body
        saveQuizError?.let { throw it }
        return saveQuizResponse ?: Response.success(
            MobileQuizSaveResponse(ok = true, data = MobileQuizSaveResult(saved = true)),
        )
    }

    override suspend fun trackJourney(body: JourneyTrackRequest, authorization: String?): Response<JourneyTrackResponse> =
        error("unused")

    override suspend fun quizDetail(id: String, authorization: String?): Response<MobileQuizDetailResponse> =
        error("unused")

    override suspend fun deleteQuiz(id: String, authorization: String?): Response<MobileQuizDeleteResponse> =
        error("unused")

    override suspend fun clearQuiz(authorization: String?): Response<MobileQuizDeleteResponse> =
        error("unused")

    override suspend fun bookmarks(
        folder: String?,
        limit: Int?,
        cursor: String?,
        authorization: String?,
    ): Response<MobileBookmarksPageResponse> {
        lastAuthorization = authorization
        bookmarksError?.let { throw it }
        return bookmarksResponse ?: Response.success(MobileBookmarksPageResponse(ok = true, data = MobileBookmarksPage()))
    }

    override suspend fun saveBookmark(
        body: MobileBookmarkSaveRequest,
        authorization: String?,
    ): Response<MobileBookmarkSaveResponse> {
        lastAuthorization = authorization
        saveBookmarkError?.let { throw it }
        return saveBookmarkResponse ?: Response.success(MobileBookmarkSaveResponse(ok = true))
    }

    override suspend fun deleteBookmark(id: String, authorization: String?): Response<MobileOkResponse> {
        lastAuthorization = authorization
        deleteBookmarkError?.let { throw it }
        return deleteBookmarkResponse ?: Response.success(MobileOkResponse(ok = true))
    }

    override suspend fun leaderboard(range: String?, authorization: String?): Response<MobileLeaderboardResponse> =
        error("unused")

    override suspend fun xpTrend(authorization: String?): Response<MobileXpTrendResponse> = error("unused")
}

class FakePersonalStoreDao : PersonalStoreDao {
    val rows = mutableMapOf<String, PersonalStoreEntry>()
    private val changes = MutableStateFlow<PersonalStoreEntry?>(null)

    override suspend fun put(entry: PersonalStoreEntry) {
        rows[entry.namespace] = entry
        changes.value = entry
    }

    override suspend fun get(namespace: String): PersonalStoreEntry? = rows[namespace]

    override fun observe(namespace: String): Flow<PersonalStoreEntry?> = changes

    override suspend fun delete(namespace: String) {
        rows.remove(namespace)
        changes.value = null
    }

    override suspend fun deleteByPrefix(prefix: String) {
        rows.keys.removeAll { it.startsWith(prefix) }
        changes.value = null
    }
}

class FakePersonalFieldCipher : PersonalFieldCipher {
    override fun seal(plaintext: String): String = "sealed:$plaintext"
    override fun open(sealed: String): String = sealed.removePrefix("sealed:")
}

class FakeAccountScope(var scopeValue: String = "u:user-1") : AccountScope {
    override suspend fun current(): String = scopeValue
}
