package com.ravikisan.platform.compose.data.repository

import com.ravikisan.platform.compose.core.contract.MobileCreditsData
import com.ravikisan.platform.compose.core.contract.MobileCreditsResponse
import com.ravikisan.platform.compose.data.api.ClusterEApi
import com.ravikisan.platform.compose.data.session.SessionStore
import kotlinx.serialization.json.Json
import javax.inject.Inject
import javax.inject.Singleton

/**
 * Shared spark read for the native /billing AND /credits screens (Wave 3
 * cluster E). One call to `GET /api/mobile/credits` returns both the balance
 * info and the transaction ledger the website fetches as two calls.
 *
 * Member-gated (any signed-in account); offline-tolerance contract applies.
 */
@Singleton
class ClusterECreditsRepository @Inject constructor(
    private val api: ClusterEApi,
    private val session: SessionStore,
    @AccountScopedCache cache: StudyCache,
    json: Json,
) : ClusterEBaseRepository(cache, json) {

    suspend fun loadCredits(): Result<MobileCreditsData> {
        val auth = bearer(session.getAccessToken())
            ?: return Result.failure(Exception("Sign in to track your sparks."))
        val userKey = session.getUser()?.id ?: "me"
        return fetchCached(
            cacheKey = "clusterE:credits:v1:$userKey",
            serializer = MobileCreditsData.serializer(),
            call = { api.mobileCredits(authorization = auth) },
            extract = { (it as? MobileCreditsResponse)?.data },
        )
    }
}