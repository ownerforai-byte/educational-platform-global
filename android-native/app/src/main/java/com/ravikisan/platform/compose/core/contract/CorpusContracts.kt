package com.ravikisan.platform.compose.core.contract

import kotlinx.serialization.Serializable
import kotlinx.serialization.json.JsonElement

@Serializable
data class CorpusEnvelope(
    val ok: Boolean = false,
    val data: JsonElement? = null,
)

@Serializable
data class LessonDto(
    val slug: String,
    val title: String,
    val subject: String,
    val subjectTitle: String,
    val classSlug: String,
    val classTitle: String,
    val unitSlug: String,
    val icon: String = "",
    val description: String = "",
    val wordCount: Int = 0,
    val markdown: String? = null,
)

@Serializable
data class LessonListEnvelope(val lessons: List<LessonDto> = emptyList())
