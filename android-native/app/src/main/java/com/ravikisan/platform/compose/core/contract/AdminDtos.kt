package com.ravikisan.platform.compose.core.contract

import kotlinx.serialization.Serializable
import kotlinx.serialization.json.JsonObject

/** One feature flag (`backend/src/api/admin/flags.controller.ts`). */
@Serializable
data class FeatureFlagDto(
    val id: String = "",
    val name: String = "",
    val enabled: Boolean = false,
    val description: String = "",
    val tierAccess: String = "visitor",
    val version: Int = 1,
    val createdAt: String = "",
    val updatedAt: String = "",
    val createdBy: String? = null,
    val updatedBy: String? = null,
    val metadata: JsonObject? = null,
)

/** `{ ok, data }` envelope for the flags list. */
@Serializable
data class FeatureFlagsListResponseDto(
    val ok: Boolean = false,
    val data: List<FeatureFlagDto> = emptyList(),
)

/** `{ ok, data }` envelope for one flag. */
@Serializable
data class FeatureFlagResponseDto(
    val ok: Boolean = false,
    val data: FeatureFlagDto? = null,
)

/** `GET /api/controller/health` - server liveness. */
@Serializable
data class ControllerHealthDto(
    val status: String = "",
    val timestamp: String = "",
    val uptime: Double = 0.0,
)

/** `GET /api/controller/content-stats` - row counts of the content tables. */
@Serializable
data class ControllerContentStatsDto(
    val levels: Int = 0,
    val classes: Int = 0,
    val subjects: Int = 0,
    val chapters: Int = 0,
    val topics: Int = 0,
    val resources: Int = 0,
    val users: Int = 0,
)

/** `PUT /api/admin/flags/:id` body - only the fields sent are changed. */
@Serializable
data class UpdateFeatureFlagRequestDto(
    val enabled: Boolean? = null,
    val description: String? = null,
    val tierAccess: String? = null,
)
