package com.ravikisan.platform.compose.data.repository

import com.ravikisan.platform.compose.core.contract.MobileUsersData
import com.ravikisan.platform.compose.core.contract.MobileUsersResponse
import com.ravikisan.platform.compose.data.api.ClusterEApi
import com.ravikisan.platform.compose.data.session.SessionStore
import kotlinx.serialization.json.Json
import javax.inject.Inject
import javax.inject.Singleton

/**
 * "Find students" social read for the native /users screen (Wave 3 cluster E).
 * `GET /api/mobile/users?q=` wraps the website's /api/users search.
 *
 * Member-gated; the website requires ≥2 characters (the backend enforces it
 * too). Offline-tolerance: a failed search serves the last cached result for
 * the same query, else a displayable failure.
 */
@Singleton
class ClusterEUsersRepository @Inject constructor(
    private val api: ClusterEApi,
    private val session: SessionStore,
    @AccountScopedCache cache: StudyCache,
    json: Json,
) : ClusterEBaseRepository(cache, json) {

    suspend fun search(query: String): Result<MobileUsersData> {
        val q = query.trim()
        if (q.length < 2) return Result.failure(Exception("Enter at least 2 characters to search"))
        val auth = bearer(session.getAccessToken())
            ?: return Result.failure(Exception("Sign in to find students."))
        return fetchCached(
            cacheKey = "clusterE:users:v1:${q.lowercase()}",
            serializer = MobileUsersData.serializer(),
            call = { api.mobileUsers(q, authorization = auth) },
            extract = { (it as? MobileUsersResponse)?.data },
        )
    }
}