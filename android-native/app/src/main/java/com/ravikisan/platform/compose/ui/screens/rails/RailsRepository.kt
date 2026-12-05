package com.ravikisan.platform.compose.ui.screens.rails

import com.ravikisan.platform.compose.core.contract.RavikishanContentFile
import com.ravikisan.platform.compose.data.repository.SyllabusRepository
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.coroutineScope
import javax.inject.Inject
import javax.inject.Singleton

/**
 * Loads home-rail cards through the existing content-file seam
 * ([SyllabusRepository.loadContentFile] -> `GET /api/ravikishan-notes?path=`),
 * offline-tolerant (the repository already caches each file and serves the
 * cached copy when the network is down).
 *
 * Bounded concurrency: paths are fetched in chunks of [CONCURRENCY] exactly
 * like the syllabus screen's theory loader, so six rails never flood the API.
 *
 * Rail files arrive through the shared [RavikishanContentFile] contract,
 * which carries the rail block (`schema`, `draft`, `card`, `rows`, …) as
 * optional fields; [toRailFile] re-shapes them into the typed [RailFile].
 * Draft files and TODO-marked cards are skipped by [RailReadiness] exactly
 * like the website.
 */
@Singleton
class RailsRepository @Inject constructor(
    private val content: SyllabusRepository,
) {

    /** Result of loading one subject's rail. */
    data class RailLoad(
        val subjectSlug: String,
        val slides: List<RailSlide>,
        /** True when at least one file came from the offline cache. */
        val fromCache: Boolean,
        /** Files that answered but were skipped (draft / unwritten / not a rail). */
        val skipped: Int,
        /** Files that could not be fetched at all (offline, cold cache). */
        val unavailable: Int,
    )

    /**
     * Load the Home shortlist of one subject ([RailsCatalog.homePathsFor]) and
     * map every ready card to a slide. Never throws.
     */
    suspend fun loadHomeRail(
        subjectSlug: String,
        paths: List<String> = RailsCatalog.homePathsFor(subjectSlug),
    ): RailLoad = loadRail(subjectSlug, paths)

    /** Load every rail card of one subject (the full manifest). */
    suspend fun loadFullRail(subjectSlug: String): RailLoad =
        loadRail(subjectSlug, RailsCatalog.pathsFor(subjectSlug))

    /** Load an explicit path list, keeping manifest order in the result. */
    suspend fun loadRail(subjectSlug: String, paths: List<String>): RailLoad {
        val slides = mutableListOf<RailSlide>()
        var fromCache = false
        var skipped = 0
        var unavailable = 0
        coroutineScope {
            for (chunk in paths.chunked(CONCURRENCY)) {
                val results = chunk.map { path -> async { path to content.loadContentFile(path) } }.awaitAll()
                for ((path, result) in results) {
                    val payload = when (result) {
                        is SyllabusRepository.Result.Fresh ->
                            result.payload as? SyllabusRepository.Payload.ContentFile
                        is SyllabusRepository.Result.Cached -> {
                            fromCache = true
                            result.payload as? SyllabusRepository.Payload.ContentFile
                        }
                        is SyllabusRepository.Result.Unavailable -> null
                    }
                    if (payload == null) {
                        unavailable++
                        continue
                    }
                    val slide = toRailFile(payload.file)?.let { RailReadiness.toSlide(it, path) }
                    if (slide != null) slides += slide else skipped++
                }
            }
        }
        return RailLoad(
            subjectSlug = subjectSlug,
            slides = slides,
            fromCache = fromCache,
            skipped = skipped,
            unavailable = unavailable,
        )
    }

    /**
     * Re-shape the shared content DTO into a rail card. Returns null when the
     * payload carries no rail block at all (e.g. a theory bank served at the
     * same endpoint), so a wrong path can never fabricate an empty card.
     */
    fun toRailFile(file: RavikishanContentFile): RailFile? {
        if (file.schema == null && file.card == null && file.rows.isEmpty()) return null
        return RailFile(
            schema = file.schema,
            draft = file.draft,
            classSlug = file.classSlug,
            subjectSlug = file.subjectSlug,
            unitSlug = file.unitSlug,
            unitTitle = file.unitTitle,
            card = file.card,
            rows = file.rows,
        )
    }

    companion object {
        /** Bounded parallel fetch window (same as SyllabusViewModel.CONCURRENCY). */
        const val CONCURRENCY: Int = 6
    }
}
