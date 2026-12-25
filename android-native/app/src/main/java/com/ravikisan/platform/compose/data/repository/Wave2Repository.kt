package com.ravikisan.platform.compose.data.repository

import com.ravikisan.platform.compose.core.contract.*
import com.ravikisan.platform.compose.core.network.FreshTokenResolver
import com.ravikisan.platform.compose.data.api.RnApi
import com.ravikisan.platform.compose.data.session.SessionStore
import kotlinx.serialization.json.Json
import javax.inject.Inject
import javax.inject.Singleton

/**
 * Repository for Wave 2 thin surfaces + GK banks.
 * Same offline-tolerance contract as SyllabusRepository:
 * fresh → cache write; failure → cache read; else Unavailable.
 */
@Singleton
class Wave2Repository @Inject constructor(
    private val api: RnApi,
    private val cache: StudyCache,
    private val json: Json,
    private val session: SessionStore,
) {
    private val l1 = RnFastCache.create()

    // ── Thin Surfaces (simple, no cache needed — static data) ───────────

    suspend fun loadAnnouncements(): Result<AnnouncementsData> = fetchSimple("wave2:announcements") {
        api.mobileAnnouncements()
    }

    suspend fun loadChangelog(): Result<ChangelogData> = fetchSimple("wave2:changelog") {
        api.mobileChangelog()
    }

    suspend fun loadNotice(): Result<NoticeData> = fetchSimple("wave2:notice") {
        api.mobileNotice()
    }

    suspend fun loadExamCountdown(): Result<ExamCountdownData> = fetchSimple("wave2:exam-countdown") {
        api.mobileExamCountdown()
    }

    suspend fun loadFeedback(): Result<FeedbackData> = fetchSimple("wave2:feedback") {
        api.mobileFeedback()
    }

    suspend fun loadStatus(): Result<PlatformStatusData> = fetchSimple("wave2:status") {
        api.mobileStatus()
    }

    suspend fun loadReferrals(forceRefresh: Boolean = false): Result<ReferralsData> {
        val userId = session.getUser()?.id ?: "anon"
        val cacheKey = "wave2:referrals:$userId"
        if (!forceRefresh) {
            l1.get<Any>(cacheKey, 30 * 60_000L)?.let { cached ->
                @Suppress("UNCHECKED_CAST")
                (cached as? ReferralsData)?.let { return Result.success(it) }
            }
        }
        return try {
            FreshTokenResolver.resolveAsync(session)
            val response = api.mobileReferrals()
            if (response.isSuccessful) {
                val data = response.body()?.data
                if (data != null) {
                    l1.put(cacheKey, data as Any)
                    try {
                        cache.put(cacheKey, json.encodeToString(ReferralsData.serializer(), data), System.currentTimeMillis())
                    } catch (_: Exception) { /* non-fatal */ }
                    Result.success(data)
                } else {
                    readCache(cacheKey)
                }
            } else {
                readCache(cacheKey)
            }
        } catch (_: Exception) {
            readCache(cacheKey)
        }
    }

    suspend fun loadSiteIndex(): Result<SiteIndexData> = fetchSimple("wave2:site-index") {
        api.mobileSiteIndex()
    }

    suspend fun loadLevels(): Result<LevelsData> = fetchSimple("wave2:levels") {
        api.mobileLevels()
    }

    // ── GK Banks ────────────────────────────────────────────────────────

    suspend fun loadLoksewaHub(): Result<KnowledgeHubData> = fetchSimple("wave2:loksewa") {
        api.mobileLoksewa()
    }

    suspend fun loadLoksewaTopic(slug: String): Result<KnowledgeSectionFull> = fetchSimple("wave2:loksewa:$slug") {
        api.mobileLoksewaTopic(slug)
    }

    suspend fun loadWorldKnowledgeHub(): Result<KnowledgeHubData> = fetchSimple("wave2:world-knowledge") {
        api.mobileWorldKnowledge()
    }

    suspend fun loadWorldKnowledgeTopic(slug: String): Result<KnowledgeSectionFull> = fetchSimple("wave2:world-knowledge:$slug") {
        api.mobileWorldKnowledgeTopic(slug)
    }

    // ── Shared fetch helper with Room cache ─────────────────────────────

    private suspend inline fun <reified D> fetchSimple(
        cacheKey: String,
        crossinline apiCall: suspend () -> retrofit2.Response<out Any>,
    ): Result<D> {
        l1.get<Any>(cacheKey, 30 * 60_000L)?.let { cached ->
            @Suppress("UNCHECKED_CAST")
            (cached as? D)?.let { return Result.success(it) }
        }
        return try {
            val response = apiCall()
            if (response.isSuccessful) {
                val body = response.body()
                @Suppress("UNCHECKED_CAST")
                val data = extractData(body) as? D
                if (data != null) {
                    l1.put(cacheKey, data as Any)
                    // Write to cache
                    try {
                        cache.put(cacheKey, json.encodeToString(kotlinx.serialization.serializer<D>(), data), System.currentTimeMillis())
                    } catch (_: Exception) { /* cache write failure is non-fatal */ }
                    Result.success(data)
                } else {
                    readCache(cacheKey)
                }
            } else {
                readCache(cacheKey)
            }
        } catch (_: Exception) {
            readCache(cacheKey)
        }
    }

    private fun extractData(body: Any?): Any? {
        if (body == null) return null
        return when (body) {
            is AnnouncementsResponse -> body.data
            is ChangelogResponse -> body.data
            is NoticeResponse -> body.data
            is ExamCountdownResponse -> body.data
            is FeedbackResponse -> body.data
            is PlatformStatusResponse -> body.data
            is ReferralsResponse -> body.data
            is SiteIndexResponse -> body.data
            is LevelsResponse -> body.data
            is KnowledgeHubResponse -> body.data
            is KnowledgeSectionResponse -> body.data
            else -> null
        }
    }

    private suspend inline fun <reified D> readCache(cacheKey: String): Result<D> {
        return try {
            val cached = cache.get(cacheKey)
            if (cached != null) {
                val data = json.decodeFromString(kotlinx.serialization.serializer<D>(), cached.json)
                Result.success(data)
            } else {
                Result.failure(Exception("Unavailable"))
            }
        } catch (_: Exception) {
            Result.failure(Exception("Unavailable"))
        }
    }
}
