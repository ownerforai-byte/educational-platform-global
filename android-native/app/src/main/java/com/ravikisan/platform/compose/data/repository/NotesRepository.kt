package com.ravikisan.platform.compose.data.repository

import android.content.Context
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import com.ravikisan.platform.compose.BuildConfig
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withContext
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonElement
import okhttp3.OkHttpClient
import okhttp3.Request
import java.io.File
import java.io.IOException
import java.security.MessageDigest
import java.util.concurrent.TimeUnit
import kotlin.random.Random

/**
 * Persistent SWR + offline repository for Verner study notes delivered from
 * Cloudflare R2 + CDN (`BuildConfig.NOTES_CDN_BASE_URL`).
 *
 * Storage layout under `context.filesDir/notes_cache/`:
 *   - manifest.json / manifest.etag
 *   - chapters/<safe-id>.json
 *   - chapters_meta.json         (chapterId -> { version, byteSize, savedAt })
 *   - media/<safe-hash>.webp
 *   - media_lru.json             (mediaPath -> { fileName, byteSize, lastAccessedAt })
 *
 * Guarantees:
 *   1. All disk writes are atomic (write `.tmp` then rename).
 *   2. A valid cached chapter is NEVER overwritten by a partial, failed, or
 *      schema-invalid response.
 *   3. Manifest revalidates in the background using `If-None-Match` (`ETag`).
 *   4. Chapters matching manifest version or read offline make ZERO network requests.
 *   5. Cached `.webp` media is LRU-evicted past 50 MB default while keeping
 *      opened text chapters cached.
 */

@Serializable
data class NotesTopicRefDto(
    val slug: String = "",
    val topicSlug: String = "",
    val title: String = "",
)

@Serializable
data class ChapterManifestEntryDto(
    val id: String,
    val grade: Int,
    val subject: String,
    val chapterSlug: String,
    val title: String = "",
    val path: String,
    val version: String,
    val byteSize: Long = 0L,
    val topicCount: Int = 0,
    val topics: List<NotesTopicRefDto> = emptyList(),
    val nebPath: String? = null,
    val nebVersion: String? = null,
    val nebByteSize: Long? = null,
)

@Serializable
data class MediaIndexEntryDto(
    val path: String,
    val version: String,
    val byteSize: Long = 0L,
)

@Serializable
data class NebPlanPriorityEntryDto(
    val rank: Int = 0,
    val subject: String = "",
    val unitId: String = "",
    val unitTitle: String = "",
    val topicSlug: String = "",
    val topicTitle: String = "",
    val priorityScore: Int = 0,
    val tier: String = "low",
    val askingPattern: String = "",
    val questionNumbers: String = "",
)

@Serializable
data class NebPlanTierCountsDto(
    val high: Int = 0,
    val medium: Int = 0,
    val low: Int = 0,
)

@Serializable
data class NebSubjectPlanDto(
    val slug: String = "",
    val name: String = "",
    val paperPattern: String = "",
    val cognitiveDistribution: String = "",
    val remarks: String = "",
    val totalUnits: Int = 0,
    val totalTopics: Int = 0,
    val priorityByTier: NebPlanTierCountsDto = NebPlanTierCountsDto(),
    val priorityOrder: List<NebPlanPriorityEntryDto> = emptyList(),
)

@Serializable
data class NotesManifestDto(
    val schemaVersion: Int,
    val generatedAt: String,
    val chapters: List<ChapterManifestEntryDto> = emptyList(),
    val media: Map<String, MediaIndexEntryDto> = emptyMap(),
    val nebClass11Plans: List<NebSubjectPlanDto> = emptyList(),
)

@Serializable
data class ChapterPayloadValidationDto(
    val schemaVersion: Int,
    val id: String,
    val grade: Int,
    val subject: String,
    val chapterSlug: String,
    val title: String = "",
    val topics: List<JsonElement> = emptyList(),
)

@Serializable
data class ChapterCacheMeta(
    val version: String,
    val byteSize: Long,
    val savedAt: Long,
    val fileName: String,
)

@Serializable
data class MediaLruEntry(
    val path: String,
    val fileName: String,
    val contentType: String = "image/webp",
    val byteSize: Long,
    val lastAccessedAt: Long,
)

@Serializable
data class NotesCacheStats(
    val chapterCount: Int = 0,
    val chapterBytes: Long = 0L,
    val mediaCount: Int = 0,
    val mediaBytes: Long = 0L,
    val totalBytes: Long = 0L,
)

sealed interface NotesChapterResult {
    data class Success(
        val chapterId: String,
        val json: String,
        val version: String,
        val fromCache: Boolean,
        val staleFallback: Boolean = false,
    ) : NotesChapterResult

    data class OfflineUncached(
        val chapterId: String,
        val title: String,
    ) : NotesChapterResult

    data class Failure(
        val chapterId: String,
        val message: String,
    ) : NotesChapterResult
}

open class NotesRepository(
    private val cacheRoot: File,
    val cdnBaseUrl: String = BuildConfig.NOTES_CDN_BASE_URL.trimEnd('/'),
    private val mediaCacheCapBytes: Long = DEFAULT_MEDIA_CACHE_CAP_BYTES,
    private val maxRetries: Int = DEFAULT_MAX_RETRIES,
    private val baseBackoffMs: Long = DEFAULT_BASE_BACKOFF_MS,
    private val httpClient: OkHttpClient = defaultHttpClient(),
    private val onlineProvider: () -> Boolean = { true },
) {
    private val manifestFile = File(cacheRoot, "manifest.json")
    private val manifestEtagFile = File(cacheRoot, "manifest.etag")
    private val chaptersDir = File(cacheRoot, "chapters")
    private val chaptersMetaFile = File(cacheRoot, "chapters_meta.json")
    private val mediaDir = File(cacheRoot, "media")
    private val mediaLruFile = File(cacheRoot, "media_lru.json")

    private val diskMutex = Mutex()
    private val json = Json { ignoreUnknownKeys = true; encodeDefaults = true }

    @Volatile
    private var memoryManifest: NotesManifestDto? = null

    @Volatile
    private var memoryEtag: String? = null

    init {
        cacheRoot.mkdirs()
        chaptersDir.mkdirs()
        mediaDir.mkdirs()
    }

    /** Read cached manifest synchronously (safe for instant initial render / search). */
    fun getCachedManifestSync(): NotesManifestDto? {
        memoryManifest?.let { return it }
        if (!manifestFile.exists()) return null
        val parsed = runCatching {
            val raw = manifestFile.readText(Charsets.UTF_8)
            json.decodeFromString(NotesManifestDto.serializer(), raw)
        }.getOrNull() ?: return null
        if (parsed.schemaVersion <= 0) return null
        memoryManifest = parsed
        memoryEtag = if (manifestEtagFile.exists()) {
            runCatching { manifestEtagFile.readText(Charsets.UTF_8).trim().ifBlank { null } }.getOrNull()
        } else null
        return parsed
    }

    fun getCachedManifestJsonSync(): String =
        if (manifestFile.exists()) runCatching { manifestFile.readText(Charsets.UTF_8) }.getOrDefault("") else ""

    fun getCachedManifestEtagSync(): String =
        memoryEtag ?: if (manifestEtagFile.exists()) runCatching { manifestEtagFile.readText(Charsets.UTF_8).trim() }.getOrDefault("") else ""

    fun saveManifestRawSync(rawJson: String, etag: String): Boolean {
        val validated = runCatching {
            val dto = json.decodeFromString(NotesManifestDto.serializer(), rawJson)
            if (dto.schemaVersion <= 0 || dto.generatedAt.isBlank()) null else dto
        }.getOrNull() ?: return false
        writeAtomically(manifestFile, rawJson.toByteArray(Charsets.UTF_8))
        if (etag.isNotBlank()) writeAtomically(manifestEtagFile, etag.toByteArray(Charsets.UTF_8))
        memoryManifest = validated
        memoryEtag = etag.ifBlank { memoryEtag }
        return true
    }

    /**
     * SWR manifest fetch: returns cached manifest immediately if present, then
     * revalidates using `If-None-Match` (`ETag`) when online.
     */
    suspend fun getManifestSwr(
        onUpdated: ((NotesManifestDto) -> Unit)? = null,
    ): NotesManifestDto? = withContext(Dispatchers.IO) {
        val cached = getCachedManifestSync()
        if (cached != null) {
            if (onlineProvider()) {
                val fresh = revalidateManifest()
                if (fresh != null && fresh.generatedAt != cached.generatedAt) {
                    onUpdated?.invoke(fresh)
                }
            }
            return@withContext memoryManifest ?: cached
        }
        if (!onlineProvider()) return@withContext null
        val fetched = revalidateManifest()
        if (fetched != null) onUpdated?.invoke(fetched)
        fetched
    }

    suspend fun revalidateManifest(): NotesManifestDto? = withContext(Dispatchers.IO) {
        if (!onlineProvider()) return@withContext getCachedManifestSync()
        val url = "$cdnBaseUrl/manifest.json"
        val etag = getCachedManifestEtagSync().ifBlank { null }
        val headers = if (etag != null) mapOf("If-None-Match" to etag) else emptyMap()
        val result = runCatching { executeWithRetry(url, headers) }.getOrNull()
            ?: return@withContext getCachedManifestSync()

        if (result.code == 304) {
            return@withContext getCachedManifestSync()
        }
        val body = result.body ?: return@withContext getCachedManifestSync()
        val text = body.toString(Charsets.UTF_8)
        val validated = runCatching {
            val dto = json.decodeFromString(NotesManifestDto.serializer(), text)
            if (dto.schemaVersion <= 0 || dto.generatedAt.isBlank()) null else dto
        }.getOrNull() ?: return@withContext getCachedManifestSync()

        diskMutex.withLock {
            writeAtomically(manifestFile, body)
            val newEtag = result.etag ?: etag
            if (!newEtag.isNullOrBlank()) {
                writeAtomically(manifestEtagFile, newEtag.toByteArray(Charsets.UTF_8))
                memoryEtag = newEtag
            }
            memoryManifest = validated
        }
        validated
    }

    fun resolveChapterEntry(
        manifest: NotesManifestDto?,
        classSlugOrDir: String,
        subjectSlug: String,
        unitSlug: String,
    ): ChapterManifestEntryDto? {
        val list = manifest?.chapters ?: return null
        val cls = classSlugOrDir.removeSuffix("-notes").lowercase()
        val subj = subjectSlug.lowercase()
        val unit = unitSlug.lowercase()
        val exactId = "$cls/$subj/$unit"
        list.firstOrNull { it.id == exactId }?.let { return it }
        val aliased = UNIT_SLUG_ALIASES[unit]
        if (aliased != null) {
            list.firstOrNull { it.id == "$cls/$subj/$aliased" }?.let { return it }
        }
        val unitCompact = unit.replace("-", "")
        return list.firstOrNull { ch ->
            ch.id.startsWith("$cls/$subj/") &&
                (ch.chapterSlug.replace("-", "") == unitCompact ||
                    ch.chapterSlug.startsWith(unit) ||
                    unit.startsWith(ch.chapterSlug))
        }
    }

    fun getCachedChapterJsonSync(cacheKey: String): String {
        val meta = readChaptersMeta()[cacheKey] ?: return ""
        val file = File(chaptersDir, meta.fileName)
        if (!file.exists()) return ""
        return runCatching { file.readText(Charsets.UTF_8) }.getOrDefault("")
    }

    fun getCachedChapterVersionSync(cacheKey: String): String =
        readChaptersMeta()[cacheKey]?.version.orEmpty()

    fun saveChapterRawSync(cacheKey: String, version: String, rawJson: String): Boolean {
        val valid = validateChapterJson(rawJson)
        if (!valid) return false
        val bytes = rawJson.toByteArray(Charsets.UTF_8)
        val fileName = "${sha256Hex(cacheKey).take(24)}.json"
        writeAtomically(File(chaptersDir, fileName), bytes)
        val meta = readChaptersMeta().toMutableMap()
        meta[cacheKey] = ChapterCacheMeta(
            version = version,
            byteSize = bytes.size.toLong(),
            savedAt = System.currentTimeMillis(),
            fileName = fileName,
        )
        writeAtomically(
            chaptersMetaFile,
            json.encodeToString(
                kotlinx.serialization.builtins.MapSerializer(
                    kotlinx.serialization.serializer<String>(),
                    ChapterCacheMeta.serializer(),
                ),
                meta,
            ).toByteArray(Charsets.UTF_8),
        )
        return true
    }

    /**
     * Load a chapter JSON by coordinates (`class-11` / `class-11-notes`, subject, unitId).
     * When [nebSheet] is true, fetches the lazy `.neb.v-{hash}.json` file instead.
     */
    suspend fun getChapter(
        classSlugOrDir: String,
        subjectSlug: String,
        unitSlug: String,
        nebSheet: Boolean = false,
    ): NotesChapterResult = withContext(Dispatchers.IO) {
        val manifest = getManifestSwr()
        val entry = resolveChapterEntry(manifest, classSlugOrDir, subjectSlug, unitSlug)
        val baseId = entry?.id
            ?: "${classSlugOrDir.removeSuffix("-notes").lowercase()}/${subjectSlug.lowercase()}/${unitSlug.lowercase()}"
        val cacheKey = if (nebSheet) "$baseId/neb" else baseId
        val remotePath = if (nebSheet) entry?.nebPath else entry?.path
        val expectedVersion = if (nebSheet) entry?.nebVersion else entry?.version
        val title = entry?.title?.ifBlank { unitSlug } ?: unitSlug

        fetchChapterInternal(cacheKey, title, remotePath, expectedVersion)
    }

    private suspend fun fetchChapterInternal(
        cacheKey: String,
        title: String,
        remotePath: String?,
        expectedVersion: String?,
    ): NotesChapterResult {
        val cachedJson = getCachedChapterJsonSync(cacheKey)
        val cachedVersion = getCachedChapterVersionSync(cacheKey)
        val hasValidCache = cachedJson.isNotBlank() && validateChapterJson(cachedJson)

        // 1. Offline OR local version matches manifest → instant zero-network hit
        if (hasValidCache && (!onlineProvider() || (expectedVersion != null && cachedVersion == expectedVersion))) {
            return NotesChapterResult.Success(
                chapterId = cacheKey,
                json = cachedJson,
                version = cachedVersion,
                fromCache = true,
            )
        }

        // 2. Offline and uncached → clean offline message
        if (!onlineProvider()) {
            return NotesChapterResult.OfflineUncached(chapterId = cacheKey, title = title)
        }

        if (remotePath.isNullOrBlank() || expectedVersion.isNullOrBlank()) {
            return if (hasValidCache) {
                NotesChapterResult.Success(cacheKey, cachedJson, cachedVersion, fromCache = true, staleFallback = true)
            } else {
                NotesChapterResult.Failure(cacheKey, "Chapter is not available in the notes catalog.")
            }
        }

        val url = "$cdnBaseUrl/${remotePath.trimStart('/')}"
        return try {
            val response = executeWithRetry(url, emptyMap())
            val body = response.body ?: throw IOException("Empty response body")
            val text = body.toString(Charsets.UTF_8)
            // Validate schema BEFORE atomic write; never clobber valid cached chapter.
            if (!validateChapterJson(text)) {
                throw IOException("Schema validation failed for $cacheKey")
            }
            diskMutex.withLock {
                saveChapterRawSync(cacheKey, expectedVersion, text)
            }
            NotesChapterResult.Success(
                chapterId = cacheKey,
                json = text,
                version = expectedVersion,
                fromCache = false,
            )
        } catch (e: Exception) {
            if (hasValidCache) {
                NotesChapterResult.Success(cacheKey, cachedJson, cachedVersion, fromCache = true, staleFallback = true)
            } else {
                NotesChapterResult.Failure(cacheKey, e.message ?: "Failed to load chapter")
            }
        }
    }

    /** Retrieve cached WebP media bytes, enforcing the 50 MB LRU cap on writes. */
    fun getCachedMediaBytesSync(mediaPath: String): ByteArray? {
        val lru = readMediaLru()
        val entry = lru[mediaPath] ?: return null
        val file = File(mediaDir, entry.fileName)
        if (!file.exists()) return null
        val updated = lru.toMutableMap()
        updated[mediaPath] = entry.copy(lastAccessedAt = System.currentTimeMillis())
        runCatching { writeMediaLru(updated) }
        return runCatching { file.readBytes() }.getOrNull()
    }

    fun saveMediaBytesSync(mediaPath: String, contentType: String, bytes: ByteArray): Boolean {
        if (bytes.isEmpty()) return false
        val fileName = "${sha256Hex(mediaPath).take(24)}.webp"
        writeAtomically(File(mediaDir, fileName), bytes)
        val lru = readMediaLru().toMutableMap()
        lru[mediaPath] = MediaLruEntry(
            path = mediaPath,
            fileName = fileName,
            contentType = contentType.ifBlank { "image/webp" },
            byteSize = bytes.size.toLong(),
            lastAccessedAt = System.currentTimeMillis(),
        )
        evictMediaOverCap(lru)
        writeMediaLru(lru)
        return true
    }

    fun listMediaMetaJsonSync(): String {
        val arr = readMediaLru().values.map {
            """{"path":${jsonEscape(it.path)},"byteSize":${it.byteSize},"lastAccessedAt":${it.lastAccessedAt}}"""
        }
        return "[${arr.joinToString(",")}]"
    }

    fun deleteMediaSync(mediaPath: String): Boolean {
        val lru = readMediaLru().toMutableMap()
        val removed = lru.remove(mediaPath) ?: return false
        File(mediaDir, removed.fileName).delete()
        writeMediaLru(lru)
        return true
    }

    private fun evictMediaOverCap(lru: MutableMap<String, MediaLruEntry>) {
        if (mediaCacheCapBytes <= 0L) return
        var total = lru.values.sumOf { it.byteSize }
        if (total <= mediaCacheCapBytes) return
        val oldestFirst = lru.values.sortedBy { it.lastAccessedAt }
        for (entry in oldestFirst) {
            if (total <= mediaCacheCapBytes) break
            File(mediaDir, entry.fileName).delete()
            lru.remove(entry.path)
            total -= entry.byteSize
        }
    }

    fun getCacheStats(): NotesCacheStats {
        val chapterMeta = readChaptersMeta()
        val mediaMeta = readMediaLru()
        val chapterBytes = chapterMeta.values.sumOf { it.byteSize }
        val mediaBytes = mediaMeta.values.sumOf { it.byteSize }
        return NotesCacheStats(
            chapterCount = chapterMeta.size,
            chapterBytes = chapterBytes,
            mediaCount = mediaMeta.size,
            mediaBytes = mediaBytes,
            totalBytes = chapterBytes + mediaBytes,
        )
    }

    fun clearCachedNotes() {
        memoryManifest = null
        memoryEtag = null
        runCatching {
            cacheRoot.listFiles()?.forEach { it.deleteRecursively() }
        }
        chaptersDir.mkdirs()
        mediaDir.mkdirs()
    }

    private fun validateChapterJson(rawJson: String): Boolean {
        val trimmed = rawJson.trim()
        if (!trimmed.startsWith("{") || !trimmed.endsWith("}")) return false
        return runCatching {
            val dto = json.decodeFromString(ChapterPayloadValidationDto.serializer(), trimmed)
            dto.schemaVersion > 0 && dto.id.isNotBlank() && dto.grade in 6..12
        }.getOrDefault(false)
    }

    private data class HttpFetchResult(val code: Int, val body: ByteArray?, val etag: String?)

    private suspend fun executeWithRetry(url: String, headers: Map<String, String>): HttpFetchResult {
        var lastError: Throwable? = null
        for (attempt in 0..maxRetries) {
            try {
                val reqBuilder = Request.Builder().url(url).get()
                headers.forEach { (k, v) -> reqBuilder.addHeader(k, v) }
                httpClient.newCall(reqBuilder.build()).execute().use { res ->
                    if (res.code == 304) return HttpFetchResult(304, null, res.header("ETag"))
                    if (res.isSuccessful) {
                        return HttpFetchResult(res.code, res.body?.bytes(), res.header("ETag"))
                    }
                    val retryable = res.code == 408 || res.code == 429 || res.code >= 500
                    if (!retryable || attempt == maxRetries) {
                        throw IOException("HTTP ${res.code} fetching $url")
                    }
                    lastError = IOException("HTTP ${res.code} fetching $url")
                }
            } catch (e: Exception) {
                lastError = e
                if (attempt == maxRetries) throw e
            }
            val jitter = Random.nextLong(10L, (baseBackoffMs / 4L).coerceAtLeast(11L))
            delay(baseBackoffMs * (1L shl attempt) + jitter)
        }
        throw lastError ?: IOException("Failed to fetch $url")
    }

    private fun readChaptersMeta(): Map<String, ChapterCacheMeta> {
        if (!chaptersMetaFile.exists()) return emptyMap()
        return runCatching {
            json.decodeFromString(
                kotlinx.serialization.builtins.MapSerializer(
                    kotlinx.serialization.serializer<String>(),
                    ChapterCacheMeta.serializer(),
                ),
                chaptersMetaFile.readText(Charsets.UTF_8),
            )
        }.getOrDefault(emptyMap())
    }

    private fun readMediaLru(): Map<String, MediaLruEntry> {
        if (!mediaLruFile.exists()) return emptyMap()
        return runCatching {
            json.decodeFromString(
                kotlinx.serialization.builtins.MapSerializer(
                    kotlinx.serialization.serializer<String>(),
                    MediaLruEntry.serializer(),
                ),
                mediaLruFile.readText(Charsets.UTF_8),
            )
        }.getOrDefault(emptyMap())
    }

    private fun writeMediaLru(map: Map<String, MediaLruEntry>) {
        writeAtomically(
            mediaLruFile,
            json.encodeToString(
                kotlinx.serialization.builtins.MapSerializer(
                    kotlinx.serialization.serializer<String>(),
                    MediaLruEntry.serializer(),
                ),
                map,
            ).toByteArray(Charsets.UTF_8),
        )
    }

    private fun writeAtomically(target: File, bytes: ByteArray) {
        target.parentFile?.mkdirs()
        val tmp = File(target.parentFile, "${target.name}.tmp")
        tmp.writeBytes(bytes)
        if (!tmp.renameTo(target)) {
            target.writeBytes(bytes)
            tmp.delete()
        }
    }

    private fun sha256Hex(value: String): String =
        MessageDigest.getInstance("SHA-256")
            .digest(value.toByteArray(Charsets.UTF_8))
            .joinToString("") { "%02x".format(it) }

    private fun jsonEscape(value: String): String =
        json.encodeToString(kotlinx.serialization.serializer<String>(), value)

    companion object {
        const val DEFAULT_MEDIA_CACHE_CAP_BYTES = 50L * 1024L * 1024L // 50 MB
        const val DEFAULT_MAX_RETRIES = 3
        const val DEFAULT_BASE_BACKOFF_MS = 400L

        private val UNIT_SLUG_ALIASES = mapOf(
            "classification-of-elements" to "classification-of-elements-and-periodic-table",
            "chemical-bonding" to "chemical-bonding-and-shapes-of-molecules",
            "oxidation-reduction" to "oxidation-and-reduction",
            "basic-concept-organic" to "basic-concept-of-organic-chemistry",
            "fundamental-principles-organic" to "fundamental-principles-of-organic-chemistry",
            "modern-manufactures" to "modern-chemical-manufactures",
            "work-energy-power" to "work-energy-and-power",
        )

        @Volatile
        private var instance: NotesRepository? = null

        fun getInstance(context: Context): NotesRepository =
            instance ?: synchronized(this) {
                instance ?: NotesRepository(
                    cacheRoot = File(context.applicationContext.filesDir, "notes_cache"),
                    onlineProvider = { isDeviceOnline(context.applicationContext) },
                ).also { instance = it }
            }

        private fun defaultHttpClient(): OkHttpClient =
            OkHttpClient.Builder()
                .connectTimeout(10, TimeUnit.SECONDS)
                .readTimeout(10, TimeUnit.SECONDS)
                .writeTimeout(10, TimeUnit.SECONDS)
                .build()

        private fun isDeviceOnline(context: Context): Boolean = runCatching {
            val cm = context.getSystemService(Context.CONNECTIVITY_SERVICE) as? ConnectivityManager
                ?: return true
            val network = cm.activeNetwork ?: return false
            val caps = cm.getNetworkCapabilities(network) ?: return false
            caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET) &&
                caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED)
        }.getOrDefault(true)
    }
}
