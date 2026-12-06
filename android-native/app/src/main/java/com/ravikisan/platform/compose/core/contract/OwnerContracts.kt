package com.ravikisan.platform.compose.core.contract

import kotlinx.serialization.Serializable

/**
 * Owner console wire DTOs — pinned to `frontend/lib/api/owner.ts` and the
 * payloads returned by `backend/src/api/admin/owner.controller.ts`.
 *
 * These endpoints do NOT use the `{ ok, data }` mobile envelope: they return
 * the payload directly (the console is a website surface reused unchanged).
 * Nullable + defaulted fields keep the client tolerant of columns the
 * profiles table may or may not expose.
 */

// ── GET /api/owner/overview ─────────────────────────────────────────────────

@Serializable
data class OwnerOverviewResponse(
    val stats: OwnerStats = OwnerStats(),
    val recentTransactions: List<OwnerTransactionDto> = emptyList(),
    val recentUsers: List<OwnerUserDto> = emptyList(),
)

@Serializable
data class OwnerStats(
    val totalUsers: Int = 0,
    val premiumUsers: Int = 0,
    val pendingPremiumRequests: Int = 0,
    val totalCreditsGranted: Int = 0,
    val totalCreditsSpent: Int = 0,
    val content: OwnerContentStats = OwnerContentStats(),
)

@Serializable
data class OwnerContentStats(
    val levels: Int = 0,
    val classes: Int = 0,
    val subjects: Int = 0,
    val chapters: Int = 0,
    val topics: Int = 0,
    val resources: Int = 0,
)

// ── GET /api/owner/users (bare JSON array) ─────────────────────────────────

@Serializable
data class OwnerUserDto(
    val id: String,
    val fullName: String? = null,
    val email: String = "",
    val role: String? = null,
    val plan: String? = null,
    val effectiveTier: String? = null,
    val sparkLimit: Int? = null,
    val credits: Int = 0,
    val creditsLimit: Int? = null,
    val premiumStatus: Boolean = false,
    val premiumApprovedAt: String? = null,
    val accessStatus: String? = null,
    val createdAt: String? = null,
)

@Serializable
data class OwnerTransactionDto(
    val id: String,
    val userId: String? = null,
    val actorId: String? = null,
    val amount: Int = 0,
    val type: String = "",
    val reason: String? = null,
    val referenceId: String? = null,
    val createdAt: String? = null,
    val userEmail: String? = null,
    val actorEmail: String? = null,
)

// ── GET /api/owner/premium-requests (bare JSON array) ─────────────────────

@Serializable
data class OwnerPremiumRequestDto(
    val id: String,
    val userId: String? = null,
    val status: String = "PENDING",
    val message: String? = null,
    val reviewedBy: String? = null,
    val reviewedAt: String? = null,
    val createdAt: String? = null,
    val profiles: OwnerPremiumRequestProfile? = null,
)

@Serializable
data class OwnerPremiumRequestProfile(
    val id: String = "",
    val fullName: String? = null,
    val email: String = "",
    val role: String = "member",
    val credits: Int = 0,
)

// ── GET /api/owner/settings (`{ settings: [...] }`) ────────────────────────

@Serializable
data class OwnerSettingsResponse(
    val settings: List<OwnerSettingDto> = emptyList(),
)

@Serializable
data class OwnerSettingDto(
    val key: String,
    val value: kotlinx.serialization.json.JsonElement? = null,
    val description: String? = null,
    val updatedBy: String? = null,
)
