package com.ravikisan.platform.compose.data.api

import com.ravikisan.platform.compose.core.contract.AuthResponse
import com.ravikisan.platform.compose.core.contract.ExamDto
import com.ravikisan.platform.compose.core.contract.FcmRegistrationRequest
import com.ravikisan.platform.compose.core.contract.ForgotPasswordRequest
import com.ravikisan.platform.compose.core.contract.ForgotPasswordResponse
import com.ravikisan.platform.compose.core.contract.LoginRequest
import com.ravikisan.platform.compose.core.contract.MeResponse
import com.ravikisan.platform.compose.core.contract.MarkNotificationsReadRequest
import com.ravikisan.platform.compose.core.contract.CommunityCommentLikeResponse
import com.ravikisan.platform.compose.core.contract.CommunityFeedResponse
import com.ravikisan.platform.compose.core.contract.CommunityLikeResponse
import com.ravikisan.platform.compose.core.contract.CommunityPostDetailResponse
import com.ravikisan.platform.compose.core.contract.CommunitySaveResponse
import com.ravikisan.platform.compose.core.contract.CommunityShareResponse
import com.ravikisan.platform.compose.core.contract.CreateCommunityCommentRequest
import com.ravikisan.platform.compose.core.contract.CreateCommunityCommentResponse
import com.ravikisan.platform.compose.core.contract.CreateCommunityPostRequest
import com.ravikisan.platform.compose.core.contract.CreateCommunityPostResponse
import com.ravikisan.platform.compose.core.contract.MobileCommunityResponse
import com.ravikisan.platform.compose.core.contract.MobileHomeResponse
import com.ravikisan.platform.compose.core.contract.MobileNotesResponse
import com.ravikisan.platform.compose.core.contract.SocialNotificationsResponse
import com.ravikisan.platform.compose.core.contract.MobilePracticeResponse
import com.ravikisan.platform.compose.core.contract.MobileSyllabusResponse
import com.ravikisan.platform.compose.core.contract.ProfileHubMeResponse
import com.ravikisan.platform.compose.core.contract.RavikishanContentFile
import com.ravikisan.platform.compose.core.contract.MobileUnitsResponse
import com.ravikisan.platform.compose.core.contract.RNoteResponse
import com.ravikisan.platform.compose.core.contract.ResetPasswordRequest
import com.ravikisan.platform.compose.core.contract.ResetPasswordResponse
import com.ravikisan.platform.compose.core.contract.SignupRequest
import retrofit2.Response
import retrofit2.http.Body
import retrofit2.http.DELETE
import retrofit2.http.GET
import retrofit2.http.Header
import retrofit2.http.POST
import retrofit2.http.PATCH
import retrofit2.http.PUT
import retrofit2.http.Path
import retrofit2.http.Query

/** Retrofit surface over the backend auth + mobile content contracts. */
interface RnApi {
    @POST("api/quiz-path/generate")
    suspend fun generateQuiz(@Body body: kotlinx.serialization.json.JsonObject): Response<kotlinx.serialization.json.JsonObject> =
        error("Quiz API unavailable")

    @POST("api/quiz-path/finish")
    suspend fun finishQuiz(@Body body: kotlinx.serialization.json.JsonObject): Response<kotlinx.serialization.json.JsonObject> =
        error("Quiz API unavailable")

    @GET("api/mobile/connections")
    suspend fun connections(@Header("Authorization") auth: String): Response<ConnectionList> =
        throw UnsupportedOperationException("Fake must override connections")

    @GET("api/mobile/connections/{id}")
    suspend fun conversation(
        @Header("Authorization") auth: String,
        @Path("id") id: String,
        @Query("since") since: Long?,
        @Query("page") page: Int?,
    ): Response<Conversation> = throw UnsupportedOperationException("Fake must override conversation")

    @POST("api/mobile/connections")
    suspend fun changeConnection(
        @Header("Authorization") auth: String,
        @Body body: ConnectionAction,
    ): Response<ConnectionResult> = throw UnsupportedOperationException("Fake must override changeConnection")


    /** `PUT /api/user-state/study-goals` — push device study goals (exam date,
     *  preferences) to the account so the server-side reminder cron can schedule
     *  exam-date notifications. Best-effort; signed in only. */
    @PUT("api/user-state/study-goals")
    suspend fun syncStudyGoals(
        @Body body: StudyGoalsSyncRequest,
        @Header("Authorization") authorization: String?,
    ): Response<StudyGoalsSyncResponse> = throw UnsupportedOperationException(
        "syncStudyGoals is best-effort sync; fakes need not implement it",
    )

    @POST("api/auth/login")
    suspend fun login(@Body body: LoginRequest): Response<AuthResponse>

    @POST("api/auth/signup")
    suspend fun signup(@Body body: SignupRequest): Response<AuthResponse>

    @GET("api/auth/me")
    suspend fun me(@Header("Authorization") authorization: String?): Response<MeResponse>

    /** `GET /api/profile/me` — own hub profile with social stats (auth). */
    @GET("api/profile/me")
    suspend fun profileMe(): Response<ProfileHubMeResponse>

    /** `POST /api/auth/forgot-password` — mails a reset link to an existing account. */
    @POST("api/auth/forgot-password")
    suspend fun forgotPassword(@Body body: ForgotPasswordRequest): Response<ForgotPasswordResponse>

    /** `POST /api/auth/reset-password` — completes a Supabase PKCE recovery code. */
    @POST("api/auth/reset-password")
    suspend fun resetPassword(@Body body: ResetPasswordRequest): Response<ResetPasswordResponse>

    /** `DELETE /api/auth/account` — permanently deletes the authenticated user's account. */
    @DELETE("api/auth/account")
    suspend fun deleteAccount(
        @Header("Authorization") authorization: String?,
    ): Response<ResetPasswordResponse> = throw UnsupportedOperationException(
        "deleteAccount requires real Retrofit API",
    )

    /** `POST /api/ai/home-guide` — NVIDIA NIM public & member home platform guide. */
    @POST("api/ai/home-guide")
    suspend fun askHomeGuide(@Body body: HomeGuideRequest): Response<HomeGuideResponse> {
        throw UnsupportedOperationException("Retrofit proxy must implement askHomeGuide")
    }

    /** `GET /api/mobile/syllabus` — class → subject tree (mobile-v1, CDN-cached). */
    @GET("api/mobile/syllabus")
    suspend fun mobileSyllabus(): Response<MobileSyllabusResponse>

    /** `GET /api/mobile/units?subject=<slug>` — one subject's units in NEB order. */
    @GET("api/mobile/units")
    suspend fun mobileUnits(@Query("subject") subjectSlug: String): Response<MobileUnitsResponse>

    /**
     * `GET /api/mobile/units?subject=<slug>&class=<classSlug>` — class-scoped
     * variant of [mobileUnits] for subject slugs that exist in BOTH class
     * tracks (mathematics, english, nepali). The backend scopes the subject
     * row by class (additive Wave 1 batch B fix, response shape unchanged);
     * it accepts either `class-11` (class dir) or `class-11-notes` (track
     * slug). Default body keeps the shared JVM `Fakes.kt` compiling without
     * an edit; production goes through the Retrofit proxy.
     */
    @GET("api/mobile/units")
    suspend fun mobileUnitsScoped(
        @Query("subject") subjectSlug: String,
        @Query("class") classSlug: String,
    ): Response<MobileUnitsResponse> {
        throw UnsupportedOperationException("Retrofit proxy must implement mobileUnitsScoped")
    }

    /**
     * `GET /api/mobile/notes` — cursor-paginated r-notes catalog, filterable by
     * subject/chapter name. Echo `nextCursor` back verbatim; `null` = end of list.
     */
    @GET("api/mobile/notes")
    suspend fun mobileNotes(
        @Query("subject") subject: String? = null,
        @Query("chapter") chapter: String? = null,
        @Query("limit") limit: Int? = null,
        @Query("cursor") cursor: String? = null,
    ): Response<MobileNotesResponse>

    /**
     * `GET /api/mobile/notes/concept?class=&subject=&unit=&topic=` — one
     * topic's classified concept file (companion-tab fields + Quick 3
     * entrance traps), resolved server-side by the shared content
     * manifest's embedded `topicSlug` (the website's `useTopicConcept`
     * mechanism), never by a client-guessed filename. Default body keeps
     * the shared JVM `Fakes.kt` compiling without an edit; production goes
     * through the Retrofit proxy.
     */
    @GET("api/mobile/notes/concept")
    suspend fun mobileTopicConcept(
        @Query("class") classSlug: String,
        @Query("subject") subjectSlug: String,
        @Query("unit") unitId: String,
        @Query("topic") topicSlug: String,
    ): Response<com.ravikisan.platform.compose.core.contract.MobileTopicConceptResponse> {
        throw UnsupportedOperationException("Fake must override mobileTopicConcept")
    }

    /**
     * `GET /api/mobile/notes/resources?class=&subject=&unit=` — the
     * documents filed under one chapter (unit): platform docs, WebNotee
     * exercises and the chapter-scoped Drive-pack streams, classified
     * server-side exactly like the website's `getChapterDocs`. The
     * topic Resources tab lists these rows; an empty `items` is the
     * honest no-documents state. Same default-body fake pattern as
     * [mobileTopicConcept] so shared JVM fakes keep compiling.
     */
    @GET("api/mobile/notes/resources")
    suspend fun mobileTopicResources(
        @Query("class") classSlug: String,
        @Query("subject") subjectSlug: String,
        @Query("unit") unitId: String,
    ): Response<com.ravikisan.platform.compose.core.contract.MobileTopicResourcesResponse> {
        throw UnsupportedOperationException("Fake must override mobileTopicResources")
    }

    /**
     * `GET /api/mobile/diagram` — real licensed diagram files (Wikimedia
     * Commons) for a note's diagram slot. Resolved at read time, never baked in.
     */
    @GET("api/mobile/diagram")
    suspend fun mobileDiagrams(
        @Query("q") q: String,
        @Query("limit") limit: Int? = null,
    ): Response<com.ravikisan.platform.compose.core.contract.MobileDiagramResponse> =
        throw UnsupportedOperationException("Diagram lookup is optional; fakes need not implement it")

    /** `POST /api/search` — Veer semantic search over the whole curriculum. */
    @POST("api/search")
    suspend fun search(
        @Body body: com.ravikisan.platform.compose.core.contract.SearchRequestDto,
    ): Response<com.ravikisan.platform.compose.core.contract.SearchResponseDto> {
        throw UnsupportedOperationException("Fake must override search")
    }

    /**
     * `GET /api/ravikishan-notes?path=<key>` — the WEBSITE's classified content
     * API (`backend/src/api/content/ravikishan-notes.controller.ts`; the site
     * itself calls it from `frontend/lib/api/content.ts`), reused read-only for
     * the Wave 1 class-12 science theory surface's solution-bearing PYQ banks:
     * `path=practice/questions/class-12/<subject>/<unit>/NN-neb-YYYY.json`
     * returns the full bank with `questions[].solution`, which the mobile
     * `/api/mobile/pyqs/file` endpoint drops. Body is the raw content file
     * (see [RavikishanContentFile]); unknown paths are 404s. Default body keeps
     * the shared JVM `Fakes.kt` compiling without an edit; production goes
     * through the Retrofit proxy.
     */
    @GET("api/ravikishan-notes")
    suspend fun ravikishanContent(
        @Query("path") path: String,
    ): Response<RavikishanContentFile> {
        throw UnsupportedOperationException("Fake must override ravikishanContent")
    }

    /** `GET /api/r-notes/:id` — full note content (HTML blocks, `<h1>` = section). */
    @GET("api/r-notes/{id}")
    suspend fun rNote(@Path("id") id: String): Response<RNoteResponse>

    /** `GET /api/mobile/practice` — exam catalog, cursor-paginated (mobile-v1). */
    @GET("api/mobile/practice")
    suspend fun mobilePractice(
        @Query("limit") limit: Int? = null,
        @Query("cursor") cursor: String? = null,
    ): Response<MobilePracticeResponse>

    /** `GET /api/mobile/practice/exams/:slug` — full exam with questions. */
    @GET("api/mobile/practice/exams/{slug}")
    suspend fun practiceExam(@Path("slug") slug: String): Response<ExamDto>

    /** `GET /api/mobile/community` — public feed, cursor-paginated (mobile-v1, read-only). */
    @GET("api/mobile/community")
    suspend fun mobileCommunity(
        @Query("category") category: String? = null,
        @Query("limit") limit: Int? = null,
        @Query("cursor") cursor: String? = null,
    ): Response<MobileCommunityResponse>

    /** `GET /api/mobile/home` — cold-start bootstrap: live features + backing routes. */
    @GET("api/mobile/home")
    suspend fun mobileHome(): Response<MobileHomeResponse>

    /**
     * `GET /api/community/feed` - public community posts (no auth).
     * Default bodies keep the shared JVM fakes compiling (the repo's
     * [mobileTopicConcept] pattern); real fakes override them.
     */
    @GET("api/community/feed")
    suspend fun communityFeed(
        @Query("channel") channel: String? = null,
        @Header("Authorization") authorization: String? = null,
        @Query("cursor") cursor: Int? = null,
        @Query("limit") limit: Int? = null,
    ): Response<CommunityFeedResponse> = throw UnsupportedOperationException("Fake must override communityFeed")

    /** `POST /api/community/feed` - create a post (all signed-in tiers). */
    @POST("api/community/feed")
    suspend fun createCommunityPost(
        @Header("Authorization") authorization: String? = null,
        @Body body: CreateCommunityPostRequest,
    ): Response<CreateCommunityPostResponse> = throw UnsupportedOperationException("Fake must override createCommunityPost")

    /** `GET /api/community/feed/{postId}` - post detail with comments & replies. */
    @GET("api/community/feed/{postId}")
    suspend fun communityPostDetail(
        @Header("Authorization") authorization: String? = null,
        @Path("postId") postId: String,
    ): Response<CommunityPostDetailResponse> = throw UnsupportedOperationException("Fake must override communityPostDetail")

    /** `DELETE /api/community/feed/{postId}` - delete a post (author or platform owner). */
    @DELETE("api/community/feed/{postId}")
    suspend fun deleteCommunityPost(
        @Header("Authorization") authorization: String,
        @Path("postId") postId: String,
    ): Response<com.ravikisan.platform.compose.core.contract.MobileOkResponse> =
        throw UnsupportedOperationException("Fake must override deleteCommunityPost")

    /** `POST /api/community/feed/{postId}/like` - toggle like on a post. */
    @POST("api/community/feed/{postId}/like")
    suspend fun toggleCommunityPostLike(
        @Header("Authorization") authorization: String? = null,
        @Path("postId") postId: String,
    ): Response<CommunityLikeResponse> = throw UnsupportedOperationException("Fake must override toggleCommunityPostLike")

    /** `POST /api/community/feed/{postId}/save` - toggle save/bookmark on a post. */
    @POST("api/community/feed/{postId}/save")
    suspend fun toggleCommunityPostSave(
        @Header("Authorization") authorization: String? = null,
        @Path("postId") postId: String,
    ): Response<CommunitySaveResponse> = throw UnsupportedOperationException("Fake must override toggleCommunityPostSave")

    /** `POST /api/community/feed/{postId}/share` - increment share counter on a post. */
    @POST("api/community/feed/{postId}/share")
    suspend fun recordCommunityPostShare(
        @Header("Authorization") authorization: String? = null,
        @Path("postId") postId: String,
    ): Response<CommunityShareResponse> = throw UnsupportedOperationException("Fake must override recordCommunityPostShare")

    /** `POST /api/community/feed/{postId}/comments` - add a comment or reply (optional @Veer follow-up). */
    @POST("api/community/feed/{postId}/comments")
    suspend fun createCommunityComment(
        @Header("Authorization") authorization: String? = null,
        @Path("postId") postId: String,
        @Body body: CreateCommunityCommentRequest,
    ): Response<CreateCommunityCommentResponse> = throw UnsupportedOperationException("Fake must override createCommunityComment")

    /** `POST /api/community/feed/comments/{commentId}/like` - toggle like on a comment. */
    @POST("api/community/feed/comments/{commentId}/like")
    suspend fun toggleCommunityCommentLike(
        @Header("Authorization") authorization: String? = null,
        @Path("commentId") commentId: String,
    ): Response<CommunityCommentLikeResponse> = throw UnsupportedOperationException("Fake must override toggleCommunityCommentLike")

    /** `GET /api/community/feed/mine` - my own posts (auth). */
    @GET("api/community/feed/mine")
    suspend fun communityFeedMine(
        @Header("Authorization") authorization: String? = null,
        @Query("cursor") cursor: Int? = null,
    ): Response<CommunityFeedResponse> = throw UnsupportedOperationException("Fake must override communityFeedMine")

    /** `GET /api/community/feed/saved` - posts I saved (auth). */
    @GET("api/community/feed/saved")
    suspend fun communityFeedSaved(
        @Header("Authorization") authorization: String? = null,
        @Query("cursor") cursor: Int? = null,
    ): Response<CommunityFeedResponse> = throw UnsupportedOperationException("Fake must override communityFeedSaved")

    /** `GET /api/community/notifications` — social notification feed (auth required). */
    @GET("api/community/notifications")
    suspend fun notifications(
        @Query("cursor") cursor: Long? = null,
        @Query("unread") unread: String? = null,
    ): Response<SocialNotificationsResponse>

    /** `PATCH /api/community/notifications/read` — mark all (or a list) as read. */
    @PATCH("api/community/notifications/read")
    suspend fun markNotificationsRead(@Body body: MarkNotificationsReadRequest): Response<Unit>

    @POST("api/access-requests/fcm")
    suspend fun registerFcmToken(
        @Body body: FcmRegistrationRequest,
        @Header("Authorization") authorization: String,
    ): Response<Unit>

    @DELETE("api/access-requests/fcm")
    suspend fun unregisterFcmToken(@Header("Authorization") authorization: String): Response<Unit>

    // ── Wave 2: thin surfaces ───────────────────────────────────────────────

    @GET("api/mobile/announcements")
    suspend fun mobileAnnouncements(): Response<com.ravikisan.platform.compose.core.contract.AnnouncementsResponse>

    @GET("api/mobile/changelog")
    suspend fun mobileChangelog(): Response<com.ravikisan.platform.compose.core.contract.ChangelogResponse>

    @GET("api/mobile/notice")
    suspend fun mobileNotice(): Response<com.ravikisan.platform.compose.core.contract.NoticeResponse>

    @GET("api/mobile/exam-countdown")
    suspend fun mobileExamCountdown(): Response<com.ravikisan.platform.compose.core.contract.ExamCountdownResponse>

    @GET("api/mobile/feedback")
    suspend fun mobileFeedback(): Response<com.ravikisan.platform.compose.core.contract.FeedbackResponse>

    /** `GET /api/mobile/lounge/messages` - shared lobby chat history. */
    @GET("api/mobile/lounge/messages")
    suspend fun loungeMessages(
        @Header("Authorization") authorization: String? = null,
    ): Response<com.ravikisan.platform.compose.core.contract.LoungeMessagesResponse> =
        throw UnsupportedOperationException("Fake must override loungeMessages")

    /** `POST /api/mobile/lounge/messages` - send a lounge chat message. */
    @POST("api/mobile/lounge/messages")
    suspend fun sendLoungeMessage(
        @Header("Authorization") authorization: String? = null,
        @Body body: com.ravikisan.platform.compose.core.contract.LoungeSendRequest,
    ): Response<com.ravikisan.platform.compose.core.contract.LoungeSendResponse> =
        throw UnsupportedOperationException("Fake must override sendLoungeMessage")

    /** `POST /api/user/support-requests` - delivers feedback to the owner's inbox. */
    @POST("api/user/support-requests")
    suspend fun submitSupportRequest(
        @Header("Authorization") authorization: String? = null,
        @Body body: com.ravikisan.platform.compose.core.contract.SupportRequestDto,
    ): Response<com.ravikisan.platform.compose.core.contract.SupportRequestResponse> =
        throw UnsupportedOperationException("Fake must override submitSupportRequest")

    @GET("api/mobile/status")
    suspend fun mobileStatus(): Response<com.ravikisan.platform.compose.core.contract.PlatformStatusResponse>

    @GET("api/user/referrals/rewards")
    suspend fun referralRewards(): Response<com.ravikisan.platform.compose.core.contract.ReferralRewardsResponse>

    @GET("api/mobile/referrals")
    suspend fun mobileReferrals(): Response<com.ravikisan.platform.compose.core.contract.ReferralsResponse>

    @GET("api/mobile/site-index")
    suspend fun mobileSiteIndex(): Response<com.ravikisan.platform.compose.core.contract.SiteIndexResponse>

    @GET("api/mobile/levels")
    suspend fun mobileLevels(): Response<com.ravikisan.platform.compose.core.contract.LevelsResponse>

    // ── Wave 2: knowledge / GK banks ────────────────────────────────────────

    @GET("api/mobile/loksewa")
    suspend fun mobileLoksewa(): Response<com.ravikisan.platform.compose.core.contract.KnowledgeHubResponse>

    @GET("api/mobile/loksewa/{slug}")
    suspend fun mobileLoksewaTopic(@Path("slug") slug: String): Response<com.ravikisan.platform.compose.core.contract.KnowledgeSectionResponse>

    @GET("api/mobile/world-knowledge")
    suspend fun mobileWorldKnowledge(): Response<com.ravikisan.platform.compose.core.contract.KnowledgeHubResponse>

    @GET("api/mobile/world-knowledge/{slug}")
    suspend fun mobileWorldKnowledgeTopic(@Path("slug") slug: String): Response<com.ravikisan.platform.compose.core.contract.KnowledgeSectionResponse>

    // ── Wave 1 bank seams (SRS cards, offline packs, mock written section) ──
    //
    // Auth-gated endpoint families (`requireAuth` + `requireTier("plus")` on
    // the backend, mirroring the website's /pyqs and /formulas gates). The
    // shared OkHttp stack has NO auth interceptor yet (owned by the parent),
    // so these methods take the Bearer header explicitly; callers read the
    // session token from `SessionStore`.
    //
    // Default bodies exist only so the shared JVM test `Fakes.kt` (which
    // predates this wave) keeps compiling without an edit; production always
    // goes through the Retrofit proxy, which never sees these bodies.

    /** `GET /api/mobile/pyqs?class=&subject=&limit=&cursor=` — PYQ catalog rows. */
    @GET("api/mobile/pyqs")
    suspend fun mobilePyqs(
        @Query("class") classDir: String? = null,
        @Query("subject") subject: String? = null,
        @Query("limit") limit: Int? = null,
        @Query("cursor") cursor: String? = null,
        @Header("Authorization") authorization: String? = null,
    ): Response<com.ravikisan.platform.compose.core.contract.MobilePyqsResponse> {
        throw UnsupportedOperationException("Fake must override mobilePyqs")
    }

    /** `GET /api/mobile/pyqs/file?path=` — one PYQ file's question lines. */
    @GET("api/mobile/pyqs/file")
    suspend fun mobilePyqFile(
        @Query("path") path: String,
        @Header("Authorization") authorization: String? = null,
    ): Response<com.ravikisan.platform.compose.core.contract.MobilePyqFileResponse> {
        throw UnsupportedOperationException("Fake must override mobilePyqFile")
    }

    /** `GET /api/mobile/formulas?class=&subject=&unit=` — formula-sheet catalog rows. */
    @GET("api/mobile/formulas")
    suspend fun mobileFormulas(
        @Query("class") classDir: String? = null,
        @Query("subject") subject: String? = null,
        @Query("unit") unit: String? = null,
        @Query("limit") limit: Int? = null,
        @Query("cursor") cursor: String? = null,
        @Header("Authorization") authorization: String? = null,
    ): Response<com.ravikisan.platform.compose.core.contract.MobileFormulasResponse> {
        throw UnsupportedOperationException("Fake must override mobileFormulas")
    }

    /** `GET /api/mobile/formulas/file?path=` — one formula sheet's lines. */
    @GET("api/mobile/formulas/file")
    suspend fun mobileFormulaFile(
        @Query("path") path: String,
        @Header("Authorization") authorization: String? = null,
    ): Response<com.ravikisan.platform.compose.core.contract.MobileFormulaFileResponse> {
        throw UnsupportedOperationException("Fake must override mobileFormulaFile")
    }

    /** `GET /api/mobile/subject-bank` — full theory, PYQ and drill bank. */
    @GET("api/mobile/subject-bank")
    suspend fun mobileSubjectBank(
        @Query("classSlug") classSlug: String,
        @Query("subjectSlug") subjectSlug: String,
        @Header("Authorization") authorization: String? = null,
    ): Response<com.ravikisan.platform.compose.core.contract.MobileSubjectBankResponse> {
        throw UnsupportedOperationException("Fake must override mobileSubjectBank")
    }

    /** `GET /api/progress` — the signed-in student's journey rows (auth-gated). */
    @GET("api/progress")
    suspend fun progress(
        @Header("Authorization") authorization: String? = null,
    ): Response<com.ravikisan.platform.compose.core.contract.JourneyRowsResponse> {
        throw UnsupportedOperationException("Fake must override progress")
    }

    /** `POST /api/auth/app-bridge-token` — short-lived single-use handoff code for external website links. */
    @POST("api/auth/app-bridge-token")
    suspend fun createAppBridgeToken(
        @Body body: com.ravikisan.platform.compose.core.contract.AppBridgeTokenRequest,
        @Header("Authorization") authorization: String,
    ): Response<com.ravikisan.platform.compose.core.contract.AppBridgeTokenResponse> {
        throw UnsupportedOperationException("Fake must override createAppBridgeToken")
    }

    /** `GET /api/user-state/{namespace}` — account-scoped personal state (backed by R2 + Supabase). */
    @GET("api/user-state/{namespace}")
    suspend fun getUserState(
        @Path("namespace") namespace: String,
        @Header("Authorization") authorization: String?,
    ): Response<UserStateGetResponse> = throw UnsupportedOperationException(
        "getUserState is best-effort sync; fakes need not implement it",
    )

    /** `GET /api/community/model-sets` — live CEE & NEB model sets from GitHub Actions. */
    @GET("api/community/model-sets")
    suspend fun communityModelSets(
        @Query("kind") kind: String? = null,
        @Query("subject") subject: String? = null,
        @Query("classLevel") classLevel: String? = null,
        @Query("limit") limit: Int? = null,
    ): Response<com.ravikisan.platform.compose.core.contract.CommunityModelSetsResponse> =
        throw UnsupportedOperationException("communityModelSets requires real Retrofit API")

    /** `PUT /api/user-state/{namespace}` — account-scoped personal state (backed by R2 + Supabase). */
    @PUT("api/user-state/{namespace}")
    suspend fun putUserState(
        @Path("namespace") namespace: String,
        @Body body: UserStatePutRequest,
        @Header("Authorization") authorization: String?,
    ): Response<UserStatePutResponse> = throw UnsupportedOperationException(
        "putUserState is best-effort sync; fakes need not implement it",
    )
}

/** Payload for [RnApi.syncStudyGoals] — the device goals record verbatim. */
data class StudyGoalsSyncRequest(val payload: kotlinx.serialization.json.JsonObject)

@kotlinx.serialization.Serializable
data class StudyGoalsSyncResponse(
    val ok: Boolean? = null,
    val namespace: String? = null,
    val version: Int? = null,
)

@kotlinx.serialization.Serializable
data class UserStatePutRequest(
    val payload: kotlinx.serialization.json.JsonElement,
    val baseVersion: Int? = null,
)

@kotlinx.serialization.Serializable
data class UserStateGetResponse(
    val ok: Boolean? = null,
    val data: UserStateRecordDto? = null,
    val namespace: String? = null,
    val payload: kotlinx.serialization.json.JsonElement? = null,
    val version: Int? = null,
    val updatedAt: String? = null,
)

@kotlinx.serialization.Serializable
data class UserStateRecordDto(
    val namespace: String? = null,
    val payload: kotlinx.serialization.json.JsonElement? = null,
    val version: Int? = null,
    val updatedAt: String? = null,
)

@kotlinx.serialization.Serializable
data class HomeGuideTurnDto(
    val role: String,
    val content: String,
)

@kotlinx.serialization.Serializable
data class HomeGuideRequest(
    val message: String,
    val audience: String? = null,
    val history: List<HomeGuideTurnDto> = emptyList(),
)

@kotlinx.serialization.Serializable
data class HomeGuideResponse(
    val reply: String? = null,
    val error: String? = null,
    val message: String? = null,
)

@kotlinx.serialization.Serializable
data class UserStatePutResponse(
    val ok: Boolean? = null,
    val namespace: String? = null,
    val version: Int? = null,
    val updatedAt: String? = null,
)
