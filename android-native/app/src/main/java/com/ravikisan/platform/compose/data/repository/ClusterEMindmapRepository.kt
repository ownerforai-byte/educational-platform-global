package com.ravikisan.platform.compose.data.repository

import com.ravikisan.platform.compose.core.contract.MobileMindmapFileDto
import com.ravikisan.platform.compose.core.contract.MobileMindmapFileResponse
import com.ravikisan.platform.compose.core.contract.MobileMindmapPageDto
import com.ravikisan.platform.compose.core.contract.MobileMindmapsResponse
import com.ravikisan.platform.compose.data.api.ClusterEApi
import com.ravikisan.platform.compose.data.session.SessionStore
import kotlinx.serialization.json.Json
import javax.inject.Inject
import javax.inject.Singleton

/**
 * Mind-map data source for the native /mindmap canvas (Wave 3 cluster E).
 *
 * Loads the thin PRE-BUILT tree catalog (`GET /api/mobile/mindmaps`) and one
 * map's full tree (`GET /api/mobile/mindmaps/file`). The tree is assembled
 * client-side (fold/unfold, pan/zoom) by the screen — NO tree builder here.
 *
 * Plus-gated like the website /mindmap section: a signed-out caller gets a
 * sign-in failure; otherwise the shared offline-tolerance contract applies.
 */
@Singleton
class ClusterEMindmapRepository @Inject constructor(
    private val api: ClusterEApi,
    private val session: SessionStore,
    @AccountScopedCache cache: StudyCache,
    json: Json,
) : ClusterEBaseRepository(cache, json) {

    suspend fun loadCatalog(
        classDir: String? = null,
        subject: String? = null,
        unit: String? = null,
        cursor: String? = null,
    ): Result<MobileMindmapPageDto> {
        val auth = bearer(session.getAccessToken())
            ?: return Result.failure(Exception("Sign in to explore visual mindmaps."))
        val cacheKey = "clusterE:mindmaps:v1:${classDir ?: "all"}:${subject ?: "all"}:${unit ?: "all"}" +
            if (cursor == null) "" else ":cursor:$cursor"
        return fetchCached(
            cacheKey = cacheKey,
            serializer = MobileMindmapPageDto.serializer(),
            call = { api.mobileMindmaps(classDir, subject, unit, limit = 50, cursor = cursor, authorization = auth) },
            extract = { (it as? MobileMindmapsResponse)?.data },
        )
    }

    suspend fun loadMap(path: String): Result<MobileMindmapFileDto> {
        val auth = bearer(session.getAccessToken())
            ?: return Result.failure(Exception("Sign in to explore visual mindmaps."))
        return fetchCached(
            cacheKey = "clusterE:mindmap-file:v1:$path",
            serializer = MobileMindmapFileDto.serializer(),
            call = { api.mobileMindmapFile(path, authorization = auth) },
            extract = { (it as? MobileMindmapFileResponse)?.data },
        )
    }
}