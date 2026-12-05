package com.ravikisan.platform.compose.core.contract

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.JsonElement

/**
 * `POST /api/search` (backend/src/api/platform/search.controller.ts) — the
 * website's Veer-backed curriculum search: AI results merged with the DB
 * syllabus rows (classes/subjects/chapters/topics) and resource titles.
 *
 * Kept tolerant: the controller spreads AI-provided fields we do not pin, so
 * unknown keys are ignored and every pinned field carries a default.
 */
@Serializable
data class SearchRequestDto(
    val query: String,
    val provider: String? = null,
)

@Serializable
data class SearchResponseDto(
    val ok: Boolean = true,
    val data: SearchDataDto? = null,
)

@Serializable
data class SearchDataDto(
    val query: String = "",
    val results: List<SearchHitDto> = emptyList(),
    val fallbackMessage: String? = null,
    @SerialName("syllabusHints")
    val syllabusHints: List<SearchSyllabusHintDto> = emptyList(),
    @SerialName("officialLink")
    val officialLink: String? = null,
)

@Serializable
data class SearchHitDto(
    val id: String = "",
    val title: String = "",
    val type: String = "",
    val chapter: String = "",
    val subject: String = "",
    @SerialName("class")
    val className: String = "",
    val url: String = "#",
    /** AI hits may carry extra payload (snippet, score…) we do not pin. */
    val extra: JsonElement? = null,
)

@Serializable
data class SearchSyllabusHintDto(
    val subject: String = "",
    val unit: String = "",
    val topics: List<String> = emptyList(),
)
