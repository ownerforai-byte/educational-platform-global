package com.ravikisan.platform.compose.core.contract

import kotlinx.serialization.Serializable

/** One live CEE or NEB model set returned by `GET /api/community/model-sets`. */
@Serializable
data class CommunityModelSetDto(
    val id: String = "",
    val kind: String = "cee",
    val subject: String = "",
    val classLevel: String = "neb-plus2",
    val question: String = "",
    val answer: String = "",
    val explanation: String = "",
    val extraSolution: String = "",
    val provider: String = "",
    val model: String = "",
    val createdAt: String = "",
)

@Serializable
data class CommunityModelSetsResponse(
    val items: List<CommunityModelSetDto> = emptyList(),
    val total: Int = 0,
    val subjects: List<String> = emptyList(),
    val kinds: List<String> = emptyList(),
    val updatedAt: String = "",
)
