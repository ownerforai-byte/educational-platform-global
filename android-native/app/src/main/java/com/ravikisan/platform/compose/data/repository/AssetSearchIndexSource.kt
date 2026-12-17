package com.ravikisan.platform.compose.data.repository

import android.content.Context
import com.ravikisan.platform.compose.core.logic.ResultKind
import com.ravikisan.platform.compose.core.logic.SearchEntry
import dagger.hilt.android.qualifiers.ApplicationContext
import javax.inject.Inject
import javax.inject.Singleton
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json

@Serializable
private data class IndexEntryJson(
    val kind: String = "TOPIC",
    val unitId: String = "",
    val className: String = "",
    val subjectName: String = "",
    val unitTitle: String = "",
    val matchText: String = "",
    val snippet: String = "",
)

@Serializable
private data class IndexFileJson(val version: Int = 1, val entries: List<IndexEntryJson> = emptyList())

private val indexJson = Json { ignoreUnknownKeys = true }

/**
 * The prebuilt search index: every unit, chapter and note section of the
 * bundled corpus, computed at build time by content-tools/native-search-index.mjs
 * and shipped as one asset. Loading it is a single file read, so search is
 * ready immediately instead of walking the syllabus API note by note.
 */
@Singleton
class AssetSearchIndexSource @Inject constructor(
    @ApplicationContext private val context: Context,
) : SearchIndexSource {

    private var cache: List<SearchEntry>? = null

    override suspend fun index(): List<SearchEntry> {
        cache?.let { return it }
        val entries = try {
            context.assets.open("search/index.json").bufferedReader().use { reader ->
                indexJson.decodeFromString(IndexFileJson.serializer(), reader.readText()).entries.map { entry ->
                    SearchEntry(
                        kind = runCatching { ResultKind.valueOf(entry.kind) }.getOrDefault(ResultKind.TOPIC),
                        unitId = entry.unitId,
                        className = entry.className,
                        subjectName = entry.subjectName,
                        unitTitle = entry.unitTitle,
                        matchText = entry.matchText,
                        snippet = entry.snippet,
                    )
                }
            }
        } catch (_: Exception) {
            emptyList()
        }
        cache = entries
        return entries
    }
}
