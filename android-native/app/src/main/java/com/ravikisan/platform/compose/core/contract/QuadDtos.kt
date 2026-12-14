package com.ravikisan.platform.compose.core.contract

import kotlinx.serialization.Serializable

/** `POST /api/ai/quad` request - owner-only four-model desk. */
@Serializable
data class QuadRequestDto(
    val prompt: String,
    val subject: String? = null,
    val session: String? = null,
    val messages: List<QuadMessageDto>? = null,
)

@Serializable
data class QuadMessageDto(
    val role: String,
    val content: String,
)

/** One model lane: its identity, whether it answered, and how long it took. */
@Serializable
data class QuadLaneReplyDto(
    val name: String = "",
    val label: String = "",
    val model: String = "",
    val configured: Boolean = false,
    val ok: Boolean = false,
    val answer: String = "",
    val error: String? = null,
    val ms: Long = 0,
)

@Serializable
data class QuadReplyResponseDto(
    val prompt: String = "",
    val session: String = "",
    val subject: String = "",
    val replies: List<QuadLaneReplyDto> = emptyList(),
)
