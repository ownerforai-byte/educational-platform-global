package com.ravikisan.platform.compose.data.repository

import com.ravikisan.platform.compose.core.contract.CursorPageDto
import com.ravikisan.platform.compose.core.contract.MobileClassDto
import com.ravikisan.platform.compose.core.contract.MobileNoteItemDto
import com.ravikisan.platform.compose.core.contract.MobileNotesResponse
import com.ravikisan.platform.compose.core.contract.MobileSyllabusData
import com.ravikisan.platform.compose.core.contract.MobileSyllabusResponse
import com.ravikisan.platform.compose.core.contract.MobileTopicConceptData
import com.ravikisan.platform.compose.core.contract.MobileTopicConceptResponse
import com.ravikisan.platform.compose.core.contract.MobileTopicResourceDto
import com.ravikisan.platform.compose.core.contract.MobileTopicResourcesData
import com.ravikisan.platform.compose.core.contract.MobileTopicResourcesResponse
import com.ravikisan.platform.compose.core.contract.MobileUnitsData
import com.ravikisan.platform.compose.core.contract.MobileUnitsResponse
import com.ravikisan.platform.compose.core.contract.MobileUnitDto
import com.ravikisan.platform.compose.core.contract.RNoteResponse
import com.ravikisan.platform.compose.core.contract.RavikishanContentFile
import com.ravikisan.platform.compose.data.api.RnApi
import kotlinx.coroutines.launch
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json

/**
 * Study data source (syllabus tree, units, notes) with offline tolerance:
 * - online: live `GET` → return fresh + write the Room cache;
 * - offline / API error: serve the Room cache (stale-but-usable);
 * - cold start with no cache: [Result.Unavailable] with a user-displayable message.
 *
 * Wire DTOs mirror the pinned backend schemas (`mobileSyllabusResponseSchema`,
 * `mobileUnitsResponseSchema`, `mobileNotesResponseSchema`, r-notes manifest item).
 * Agent 4's fakes stay for unit tests only — never for UI.
 */
class SyllabusRepository(
    private val api: RnApi,
    private val cache: StudyCache,
    private val json: Json = Json { ignoreUnknownKeys = true },
) {

    /**
     * Background-revalidation scope. Owned by the repository (a singleton via
     * Hilt) and cancelled never — revalidations are fire-and-forget and every
     * one of them is idempotent, so an app-lifetime scope is the right home.
     */
    private val scope = kotlinx.coroutines.CoroutineScope(
        kotlinx.coroutines.SupervisorJob() + kotlinx.coroutines.Dispatchers.IO,
    )

    private val l1 = RnFastCache.create()

    companion object {
        /** A cached copy younger than this is served instantly + revalidated (30 min session window). */
        const val FRESH_WINDOW_MS: Long = 30 * 60_000L

        const val SYLLABUS_CACHE_KEY: String = "mobile-syllabus:v1"
    }

    sealed class Result {
        /** Live fetch succeeded. */
        data class Fresh(val payload: Payload) : Result()

        /** Network/HTTP failed — served from the offline cache instead. */
        data class Cached(val payload: Payload, val ageMs: Long) : Result()

        /** No network and no cache (cold start in airplane mode), or 404/not found. */
        data class Unavailable(val message: String) : Result()
    }

    /** The one payload kind a call returned. */
    sealed class Payload {
        data class SyllabusTree(val classes: List<MobileClassDto>) : Payload()
        data class Units(
            val subjectSlug: String,
            val units: List<MobileUnitDto>,
            val classSlug: String? = null,
        ) : Payload()
        data class NoteCatalog(
            val items: List<MobileNoteItemDto>,
            val nextCursor: String?,
            val pageKey: String,
        ) : Payload()

        data class NoteContent(val note: com.ravikisan.platform.compose.core.contract.RNoteItemDto) : Payload()

        /**
         * One classified content file (theory block bank or PYQ bank) fetched
         * through the website's own content API `GET /api/ravikishan-notes?path=`.
         * The body is the RAW file (no `{ ok, data }` wrapper); [path] is the
         * content-relative key it was fetched by (the cache key discriminator).
         */
        data class ContentFile(val file: RavikishanContentFile, val path: String) : Payload()

        /**
         * One topic's classified concept (`GET /api/mobile/notes/concept`):
         * the manifest-resolved concept file's companion fields plus the
         * Quick 3 entrance traps. Resolved by embedded `topicSlug` server-
         * side — the client never guesses a filename.
         */
        data class TopicConcept(val concept: MobileTopicConceptData) : Payload()

        /**
         * The documents filed under one chapter (`GET
         * /api/mobile/notes/resources`): platform/WebNotee/NepalEnotes/
         * NoteSwift/Nepalieducate rows classified to the unit server-side.
         */
        data class TopicResources(val items: List<MobileTopicResourceDto>) : Payload()
    }

    // ── Syllabus tree ──────────────────────────────────────────────────────

    suspend fun load(): Result = fetchAndCache(
        cacheKey = SYLLABUS_CACHE_KEY,
        fetch = { api.mobileSyllabus() },
        extract = { it.data?.classes?.let { classes -> Payload.SyllabusTree(classes) } },
        encode = { payload ->
            json.encodeToString(
                MobileSyllabusResponse.serializer(),
                MobileSyllabusResponse(ok = true, data = MobileSyllabusData(payload.classes)),
            )
        },
        decodeCache = { raw ->
            json.decodeFromString<MobileSyllabusResponse>(raw)
                .data?.classes?.let { Payload.SyllabusTree(it) }
        },
    )

    // ── Units (per subject) ────────────────────────────────────────────────

    suspend fun loadUnits(subjectSlug: String, classSlug: String? = null): Result {
        val normalizedClass = classSlug?.trim()?.takeIf { it.isNotEmpty() }
        val cacheKey = normalizedClass?.let { "mobile-units:v1:c:$it:$subjectSlug" }
            ?: "mobile-units:v1:$subjectSlug"
        return fetchAndCache(
            cacheKey = cacheKey,
            fetch = {
                if (normalizedClass == null) api.mobileUnits(subjectSlug)
                else api.mobileUnitsScoped(subjectSlug, normalizedClass)
            },
            extract = { response ->
                val subjectRef = response.data?.subject
                response.data?.units?.takeIf { subjectRef != null }?.let {
                    Payload.Units(subjectRef?.slug.orEmpty(), it, normalizedClass)
                }
            },
            encode = { payload ->
                json.encodeToString(
                    MobileUnitsResponse.serializer(),
                    MobileUnitsResponse(
                        ok = true,
                        data = MobileUnitsData(
                            subject = com.ravikisan.platform.compose.core.contract.MobileSubjectRefDto(
                                id = payload.subjectSlug,
                                slug = payload.subjectSlug,
                                name = payload.subjectSlug,
                            ),
                            units = payload.units,
                        ),
                    ),
                )
            },
            decodeCache = { raw ->
                json.decodeFromString<MobileUnitsResponse>(raw).data?.let {
                    Payload.Units(it.subject?.slug ?: "", it.units, normalizedClass)
                }
            },
            notFoundMessage = if (normalizedClass == null) "Subject not found" else "Class or subject not found",
        )
    }

    // ── Notes catalog (cursor-paginated; first page cached) ───────────────

    suspend fun loadNotes(
        subject: String? = null,
        chapter: String? = null,
        cursor: String? = null,
        limit: Int? = null,
    ): Result {
        val pageKey = "mobile-notes:v1:" + (subject ?: "all") +
            (chapter?.let { ":$it" } ?: "") +
            if (cursor == null) "" else ":p"
        return fetchAndCache(
            cacheKey = pageKey,
            fetch = { api.mobileNotes(subject, chapter, limit, cursor) },
            extract = { response ->
                response.data?.let { page ->
                    Payload.NoteCatalog(page.items, page.nextCursor, pageKey)
                }
            },
            encode = { payload ->
                json.encodeToString(
                    MobileNotesResponse.serializer(),
                    MobileNotesResponse(
                        ok = true,
                        data = CursorPageDto(payload.items, payload.nextCursor),
                    ),
                )
            },
            decodeCache = { raw ->
                json.decodeFromString<MobileNotesResponse>(raw).data?.let {
                    Payload.NoteCatalog(it.items, it.nextCursor, pageKey)
                }
            },
            // Cursor pages are transient — only the first page is worth caching.
            cacheWrite = cursor == null,
        )
    }

    // ── Note content ───────────────────────────────────────────────────────

    suspend fun loadNoteContent(noteId: String): Result = fetchAndCache(
        cacheKey = "r-note:v1:$noteId",
        fetch = { api.rNote(noteId) },
        extract = { response ->
            response.data?.let { Payload.NoteContent(it) }
        },
        encode = { payload ->
            json.encodeToString(RNoteResponse.serializer(), RNoteResponse(ok = true, data = payload.note))
        },
        decodeCache = { raw ->
            json.decodeFromString<RNoteResponse>(raw).data?.let { Payload.NoteContent(it) }
        },
        notFoundMessage = "Note not found",
    )

    // ── Classified content file (theory blocks / PYQ banks with solutions) ───
    //
    // ADDITIVE (Wave 1 curriculum family): the website's Theory & PYQs page reads
    // authored theory banks and solution-bearing PYQ banks from the classified
    // content index. No /api/mobile endpoint serves those payloads whole, but the
    // website's OWN per-file content API `GET /api/ravikishan-notes?path=` does
    // (RnApi.ravikishanContent). This loads one file by its content-relative key
    // with the same offline-tolerance contract as the rest of the repository.

    // ── Topic concept (companion tabs + Quick 3) ───────────────────────────
    //
    // `GET /api/mobile/notes/concept?class=&subject=&unit=&topic=` resolves
    // the classified concept file by the shared manifest's embedded
    // `topicSlug` (the website's `useTopicConcept` mechanism) and attaches
    // the first three fact-bank entrance traps. Coordinates are passed
    // through verbatim (the server normalizes the class track slug and
    // matches case-insensitively); they double as the cache key.

    suspend fun loadTopicConcept(
        classSlug: String,
        subjectSlug: String,
        unitId: String,
        topicSlug: String,
    ): Result {
        val klass = classSlug.trim()
        val subject = subjectSlug.trim()
        val unit = unitId.trim()
        val topic = topicSlug.trim()
        return fetchAndCache(
            cacheKey = "mobile-topic-concept:v1:$klass:$subject:$unit:$topic",
            fetch = { api.mobileTopicConcept(klass, subject, unit, topic) },
            extract = { response ->
                response.data?.let { Payload.TopicConcept(it) }
            },
            encode = { payload ->
                json.encodeToString(
                    MobileTopicConceptResponse.serializer(),
                    MobileTopicConceptResponse(ok = true, data = payload.concept),
                )
            },
            decodeCache = { raw ->
                json.decodeFromString<MobileTopicConceptResponse>(raw)
                    .data?.let { Payload.TopicConcept(it) }
            },
            notFoundMessage = "Topic concept not found",
        )
    }

    // ── Chapter resources (topic Resources tab) ───────────────────────────
    //
    // `GET /api/mobile/notes/resources?class=&subject=&unit=` returns the
    // documents filed under the exact unit (title/url/kind rows). There is
    // no topic parameter: on the website the Resources tab's document
    // shelf is unit-scoped (`DocumentsAndPdfs` reads unitId only).

    suspend fun loadTopicResources(
        classSlug: String,
        subjectSlug: String,
        unitId: String,
    ): Result {
        val klass = classSlug.trim()
        val subject = subjectSlug.trim()
        val unit = unitId.trim()
        return fetchAndCache(
            cacheKey = "mobile-topic-resources:v1:$klass:$subject:$unit",
            fetch = { api.mobileTopicResources(klass, subject, unit) },
            extract = { response ->
                response.data?.items?.let { Payload.TopicResources(it) }
            },
            encode = { payload ->
                json.encodeToString(
                    MobileTopicResourcesResponse.serializer(),
                    MobileTopicResourcesResponse(
                        ok = true,
                        data = MobileTopicResourcesData(
                            classSlug = klass,
                            subjectSlug = subject,
                            unitSlug = unit,
                            items = payload.items,
                        ),
                    ),
                )
            },
            decodeCache = { raw ->
                json.decodeFromString<MobileTopicResourcesResponse>(raw)
                    .data?.items?.let { Payload.TopicResources(it) }
            },
            notFoundMessage = "Chapter resources not found",
        )
    }

    suspend fun loadContentFile(path: String): Result = fetchAndCache(
        cacheKey = "ravikishan-content:v1:$path",
        fetch = { api.ravikishanContent(path) },
        extract = { file -> Payload.ContentFile(file, path) },
        encode = { payload ->
            json.encodeToString(RavikishanContentFile.serializer(), payload.file)
        },
        decodeCache = { raw ->
            Payload.ContentFile(json.decodeFromString<RavikishanContentFile>(raw), path)
        },
        notFoundMessage = "Content not found",
    )

    // ── Generic fetch → cache → fallback engine ───────────────────────────

    /**
     * Cache-first with background revalidation: a copy saved within
     * [FRESH_WINDOW_MS] is served instantly and refreshed in the background
     * (the UI swaps to the fresh payload when it lands); a stale copy is
     * served while the network call runs; nothing cached means a straight
     * network fetch. This is what keeps repeat syllabus/unit visits instant
     * instead of round-tripping the API every time.
     */
    private suspend fun <T, P : Payload> fetchAndCache(
        cacheKey: String,
        fetch: suspend () -> retrofit2.Response<T>,
        extract: (T) -> P?,
        encode: (P) -> String,
        decodeCache: (String) -> P?,
        notFoundMessage: String? = null,
        cacheWrite: Boolean = true,
    ): Result {
        // 0. Check backing Room cache timestamp so deleted/evicted rows never linger in L1.
        val cachedEntry = runCatching { cache.get(cacheKey) }.getOrNull()
        if (cachedEntry == null) {
            l1.remove(cacheKey)
        }
        val cachedAt = cachedEntry?.updatedAt ?: 0L
        if (cachedEntry != null && System.currentTimeMillis() - cachedAt < FRESH_WINDOW_MS) {
            val l1Payload = l1.get<Payload>(cacheKey, FRESH_WINDOW_MS)
            if (l1Payload != null) {
                revalidate(cacheKey, fetch, extract, encode, cacheWrite)
                return Result.Cached(l1Payload, System.currentTimeMillis() - cachedAt)
            }
        }
        // 1. Fresh Room disk cache hit → populate L1, serve now, revalidate in the background.
        val cachedPayload = cachedEntry?.json?.takeIf { it.isNotBlank() }?.let { raw ->
            runCatching { decodeAny(cacheKey, raw) }.getOrNull()
        }
        if (cachedPayload != null && System.currentTimeMillis() - cachedAt < FRESH_WINDOW_MS) {
            l1.put(cacheKey, cachedPayload)
            revalidate(cacheKey, fetch, extract, encode, cacheWrite)
            return Result.Cached(cachedPayload, System.currentTimeMillis() - cachedAt)
        }
        // 2. Stale cache or cold start → network first, cache as fallback.
        val network = runCatching { fetch() }
        val response = network.getOrNull()
        if (response != null) {
            if (response.code() == 404 && notFoundMessage != null) {
                return Result.Unavailable(notFoundMessage)
            }
            if (response.isSuccessful) {
                val payload = response.body()?.let(extract)
                if (payload != null) {
                    if (cacheWrite) {
                        l1.put(cacheKey, payload)
                        // Re-serialize the typed payload — raw bodies are unavailable
                        // on some transports and the typed form is exactly what
                        // decodeCache reads back.
                        cache.put(cacheKey, encode(payload), System.currentTimeMillis())
                    }
                    return Result.Fresh(payload)
                }
            }
        }
        // 3. Network failed → serve whatever copy we have (however stale).
        if (cachedPayload != null) {
            l1.put(cacheKey, cachedPayload)
            return Result.Cached(cachedPayload, System.currentTimeMillis() - cachedAt)
        }
        return Result.Unavailable("Couldn't reach the server")
    }

    /**
     * Background refresh for a fresh-cache hit. Failures are swallowed: the
     * served copy stays valid and the next navigation retries.
     */
    private fun <T, P : Payload> revalidate(
        cacheKey: String,
        fetch: suspend () -> retrofit2.Response<T>,
        extract: (T) -> P?,
        encode: (P) -> String,
        cacheWrite: Boolean,
    ) {
        scope.launch {
            val response = runCatching { fetch() }.getOrNull() ?: return@launch
            if (!response.isSuccessful) return@launch
            val payload = response.body()?.let(extract) ?: return@launch
            if (cacheWrite) {
                l1.put(cacheKey, payload)
                cache.put(cacheKey, encode(payload), System.currentTimeMillis())
            }
        }
    }

    /** Force the cached path (tests + manual refresh fallback). */
    suspend fun loadCached(cacheKey: String, fallbackMessage: String = "Offline and no saved copy yet"): Result {
        val entry = runCatching { cache.get(cacheKey) }.getOrNull()
        val payload = entry?.json?.takeIf { it.isNotBlank() }?.let { raw ->
            runCatching { decodeAny(cacheKey, raw) }.getOrNull()
        }
        return if (payload != null) {
            Result.Cached(payload, ageMs = System.currentTimeMillis() - (entry?.updatedAt ?: 0))
        } else {
            Result.Unavailable(fallbackMessage)
        }
    }

    private fun decodeAny(cacheKey: String, raw: String): Payload? = when {
        cacheKey == SYLLABUS_CACHE_KEY ->
            json.decodeFromString<MobileSyllabusResponse>(raw).data?.classes
                ?.let { Payload.SyllabusTree(it) }
        cacheKey.startsWith("mobile-units:v1:") -> {
            val classSlug = cacheKey
                .removePrefix("mobile-units:v1:c:")
                .takeIf { cacheKey.startsWith("mobile-units:v1:c:") }
                ?.substringBefore(':')
            json.decodeFromString<MobileUnitsResponse>(raw).data
                ?.let { Payload.Units(it.subject?.slug ?: "", it.units, classSlug) }
        }
        cacheKey.startsWith("mobile-notes:v1:") ->
            json.decodeFromString<MobileNotesResponse>(raw).data
                ?.let { Payload.NoteCatalog(it.items, it.nextCursor, cacheKey) }
        cacheKey.startsWith("r-note:v1:") ->
            json.decodeFromString<RNoteResponse>(raw).data?.let { Payload.NoteContent(it) }
        cacheKey.startsWith("mobile-topic-concept:v1:") ->
            json.decodeFromString<MobileTopicConceptResponse>(raw).data
                ?.let { Payload.TopicConcept(it) }
        cacheKey.startsWith("mobile-topic-resources:v1:") ->
            json.decodeFromString<MobileTopicResourcesResponse>(raw).data
                ?.items?.let { Payload.TopicResources(it) }
        cacheKey.startsWith("ravikishan-content:v1:") -> {
            val path = cacheKey.removePrefix("ravikishan-content:v1:")
            Payload.ContentFile(json.decodeFromString<RavikishanContentFile>(raw), path)
        }
        else -> null
    }

    /** Sign-out / corrupt-cache recovery for one payload kind. */
    suspend fun clearCache(cacheKey: String = SYLLABUS_CACHE_KEY) {
        l1.remove(cacheKey)
        cache.delete(cacheKey)
    }
}
