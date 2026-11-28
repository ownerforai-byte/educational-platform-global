package com.ravikisan.platform.compose.data.repository

import com.ravikisan.platform.compose.core.contract.ExamHubOverview
import com.ravikisan.platform.compose.data.api.RnApi
import com.ravikisan.platform.compose.data.session.SessionStore
import kotlinx.coroutines.CancellationException
import kotlinx.serialization.json.Json
import javax.inject.Inject
import javax.inject.Singleton

/**
 * Exam-hub AGGREGATION seam (Wave 3 cluster E). The website's exam hub
 * (/exams, /exams/neb|cee|ioe) is a static preparation-map that links to the
 * existing study surfaces; /quiz forwards to /practice. This repository brings
 * together the LIVE data of those linked surfaces by REUSING the existing
 * endpoints — it never re-implements them:
 *
 *  - countdown  → `GET /api/mobile/exam-countdown` (thin-surfaces.ts calendar)
 *  - practice   → `GET /api/mobile/practice`       (exam catalog)
 *  - PYQs       → `GET /api/mobile/pyqs`           (plus-gated paper bank)
 *
 * The static track/hub copy itself lives in `ui/screens/exams/ExamHubContent.kt`
 * (mirrored field-for-field from the website pages, exactly as the website keeps
 * it client-side). Offline-tolerance: a failed aggregate serves the cached
 * overview, else a displayable failure.
 */
@Singleton
class ClusterEExamHubRepository @Inject constructor(
    private val api: RnApi,
    private val session: SessionStore,
    @AccountScopedCache cache: StudyCache,
    json: Json,
) : ClusterEBaseRepository(cache, json) {

    suspend fun loadOverview(): Result<ExamHubOverview> {
        val auth = bearer(session.getAccessToken())
        return try {
            val countdownResp = api.mobileExamCountdown()
            val practiceResp = api.mobilePractice(limit = 20)
            val countdown = if (countdownResp.isSuccessful) countdownResp.body()?.data?.subjects ?: emptyList() else emptyList()
            val practice = if (practiceResp.isSuccessful) practiceResp.body()?.data?.items ?: emptyList() else emptyList()
            val pyqCount = if (auth != null) {
                val r = callOrNull { api.mobilePyqs(limit = 50, authorization = auth) }
                if (r != null && r.isSuccessful) r.body()?.data?.items?.size ?: 0 else 0
            } else {
                0
            }
            // Both public sources down → offline fallback; otherwise cache the aggregate.
            if (!countdownResp.isSuccessful && !practiceResp.isSuccessful) {
                return readCache(CACHE_KEY, ExamHubOverview.serializer())
            }
            val overview = ExamHubOverview(countdown = countdown, practice = practice, pyqCount = pyqCount)
            try {
                cache.put(CACHE_KEY, json.encodeToString(ExamHubOverview.serializer(), overview), System.currentTimeMillis())
            } catch (cancelled: CancellationException) {
                throw cancelled
            } catch (_: Exception) {
                // non-fatal
            }
            Result.success(overview)
        } catch (cancelled: CancellationException) {
            throw cancelled
        } catch (_: Exception) {
            readCache(CACHE_KEY, ExamHubOverview.serializer())
        }
    }

    private suspend fun <T> callOrNull(call: suspend () -> T): T? = try {
        call()
    } catch (cancelled: CancellationException) {
        throw cancelled
    } catch (_: Exception) {
        null
    }

    companion object {
        const val CACHE_KEY = "clusterE:exam-hub:v1"
    }
}