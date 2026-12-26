package com.ravikisan.platform.compose.core.contract

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

/**
 * Wave 3 cluster E wire DTOs — account & aggregation + exam hub.
 *
 * Pinned to `backend/src/api/mobile/cluster-e-schemas.ts` (mindmaps, credits,
 * users) and the EXISTING website profile routes (`/api/profile/me`,
 * `/api/profile/username-check`, and the avatar/cover raw-binary routes).
 *
 * Envelopes mirror the shared /api/mobile convention `{ ok, data }`. The exam
 * hub aggregates EXISTING contracts ([ExamSubjectCountdown], [MobilePracticeSetDto],
 * [MobilePyqItemDto]) — it never re-declares their payloads.
 */

// ── GET /api/mobile/mindmaps (pre-built tree catalog, plus tier) ────────────

@Serializable
data class MobileMindmapsResponse(
    val ok: Boolean? = null,
    val data: MobileMindmapPageDto? = null,
)

@Serializable
data class MobileMindmapPageDto(
    val items: List<MobileMindmapItemDto> = emptyList(),
    val nextCursor: String? = null,
)

@Serializable
data class MobileMindmapItemDto(
    val id: String,
    @SerialName("class") val classDir: String,
    val subject: String,
    val unit: String? = null,
    val title: String,
    val topicSlug: String? = null,
    val source: String = "generated",
    val nodeCount: Int = 0,
)

@Serializable
data class MobileMindmapFileResponse(
    val ok: Boolean? = null,
    val data: MobileMindmapFileDto? = null,
)

@Serializable
data class MobileMindmapFileDto(
    val path: String,
    val title: String = "",
    val source: String = "generated",
    val root: MindmapNodeDto,
)

/** Pre-built tree node — mirrors frontend/features/mindmap/types.ts MindmapNode. */
@Serializable
data class MindmapNodeDto(
    val id: String = "",
    val label: String,
    val children: List<MindmapNodeDto>? = null,
)

// ── GET /api/mobile/credits (shared billing + credits read, member) ─────────

@Serializable
data class MobileCreditsResponse(
    val ok: Boolean? = null,
    val data: MobileCreditsData? = null,
)

@Serializable
data class MobileCreditsData(
    val info: CreditInfoDto,
    val transactions: List<CreditTransactionDto> = emptyList(),
)

@Serializable
data class CreditInfoDto(
    val id: String,
    val email: String = "",
    val fullName: String? = null,
    val role: String = "member",
    val plan: String = "member",
    val credits: Int = 0,
    val dailyPool: Int? = null,
    val creditsLimit: Int = 100,
    val premiumStatus: Boolean = false,
    val premiumApprovedAt: String? = null,
    val pendingRequests: List<PremiumRequestDto> = emptyList(),
)

@Serializable
data class PremiumRequestDto(
    val id: String,
    val status: String = "PENDING",
    @SerialName("created_at") val createdAt: String = "",
)

@Serializable
data class CreditTransactionDto(
    val id: String,
    @SerialName("user_id") val userId: String? = null,
    @SerialName("actor_id") val actorId: String? = null,
    val amount: Int = 0,
    val type: String = "",
    val reason: String? = null,
    @SerialName("reference_id") val referenceId: String? = null,
    @SerialName("created_at") val createdAt: String = "",
)

// ── GET /api/mobile/users?q= (Find students social read, member) ────────────

@Serializable
data class MobileUsersResponse(
    val ok: Boolean? = null,
    val data: MobileUsersData? = null,
)

@Serializable
data class MobileUsersData(
    val users: List<UserSearchItemDto> = emptyList(),
)

@Serializable
data class UserSearchItemDto(
    val id: String,
    val fullName: String = "Student",
    val username: String? = null,
    val avatarUrl: String? = null,
    val plan: String? = null,
    val role: String? = null,
)

// ── /api/profile/me + media + username-check (EXISTING website routes) ──────

enum class ProfileImageKind { AVATAR, COVER }

@Serializable
data class ProfileImageChangeResponse(
    val profile: PublicProfileDto? = null,
    val byteSize: Long? = null,
    val storage: StorageInfoDto? = null,
)

@Serializable
data class ProfileMeResponse(
    val profile: PublicProfileDto? = null,
    val stats: ProfileStatsDto? = null,
    val storage: StorageInfoDto? = null,
)

@Serializable
data class PublicProfileDto(
    val id: String,
    val fullName: String = "Student",
    val username: String? = null,
    val bio: String? = null,
    val location: String? = null,
    val website: String? = null,
    val plan: String? = null,
    val role: String? = null,
    val visibility: String = "public",
    val avatarUrl: String? = null,
    val coverUrl: String? = null,
    val extras: ProfileExtrasDto? = null,
    val isYou: Boolean? = null,
)

@Serializable
data class ProfileStatsDto(
    val posts: Int = 0,
    val comments: Int = 0,
    val likesReceived: Int = 0,
    val filesShared: Int = 0,
    val followers: Int = 0,
    val following: Int = 0,
)

@Serializable
data class StorageInfoDto(
    val usedBytes: Long = 0,
    val limitBytes: Long = 0,
    val remainingBytes: Long = 0,
    val unlimited: Boolean = false,
)

/** The website's editable extras (features/profile/profile-edit-form EXTRA_KEYS). */
@Serializable
data class ProfileExtrasDto(
    val occupation: String? = null,
    val education: String? = null,
    val skills: String? = null,
    val interests: String? = null,
    val portfolio: String? = null,
    val intro: String? = null,
    val github: String? = null,
    val twitter: String? = null,
    val linkedin: String? = null,
    val instagram: String? = null,
    val youtube: String? = null,
)

@Serializable
data class ProfileUpdateRequest(
    val fullName: String? = null,
    val username: String? = null,
    val bio: String? = null,
    val location: String? = null,
    val website: String? = null,
    val visibility: String? = null,
    val extras: ProfileExtrasDto? = null,
)

@Serializable
data class ProfileUpdateResponse(
    val profile: PublicProfileDto? = null,
    val error: String? = null,
)

@Serializable
data class UsernameCheckResponse(
    val available: Boolean = false,
    val reason: String? = null,
)

// ── /api/profile/:username (public student profile + posts + follow) ────────

@Serializable
data class PublicProfileResponse(
    val profile: PublicProfileDto? = null,
    val stats: ProfileStatsDto? = null,
    val following: Boolean = false,
    val error: String? = null,
)

@Serializable
data class PublicProfilePostDto(
    val id: String,
    val title: String = "",
    val body: String = "",
    val category: String? = null,
    val createdAt: String? = null,
    val updatedAt: String? = null,
)

@Serializable
data class PublicProfilePostsResponse(
    val posts: List<PublicProfilePostDto> = emptyList(),
)

@Serializable
data class FollowToggleResponse(
    val ok: Boolean = false,
    val following: Boolean = false,
    val error: String? = null,
)

// ── Exam hub aggregation (REUSES existing countdown + practice + pyq DTOs) ──

/**
 * One aggregated overview for the native exam hub, assembled from the EXISTING
 * `/api/mobile/exam-countdown`, `/api/mobile/practice` and `/api/mobile/pyqs`
 * payloads. No countdown calendar, practice catalog or PYQ bank is re-declared.
 */
@Serializable
data class ExamHubOverview(
    val countdown: List<ExamSubjectCountdown> = emptyList(),
    val practice: List<MobilePracticeSetDto> = emptyList(),
    val pyqCount: Int = 0,
)