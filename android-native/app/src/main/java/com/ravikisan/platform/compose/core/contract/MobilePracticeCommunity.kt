package com.ravikisan.platform.compose.core.contract

import kotlinx.serialization.Serializable

/**
 * Wire DTOs for the mobile practice + community endpoints — pinned to
 * `backend/src/api/contracts/public-schemas.ts` (mobilePracticeResponseSchema,
 * mobileCommunityResponseSchema) and the exam-detail shape served by
 * `GET /api/practice/exams/:slug` (`{ slug, title, durationMin, questions[] }`).
 *
 * Envelopes mirror the shared /api/mobile convention: `{ ok, data: { items, nextCursor } }`.
 * (`CursorPageDto` in MobileNotes.kt is note-typed, so these carry their own
 * item lists instead of forcing a generic retrofit of that type.)
 */

// ── GET /api/mobile/practice (exam catalog, cursor-paginated) ──────────────

@Serializable
data class MobilePracticeResponse(
    val ok: Boolean? = null,
    val data: MobilePracticePageDto? = null,
)

@Serializable
data class MobilePracticePageDto(
    val items: List<MobilePracticeSetDto> = emptyList(),
    val nextCursor: String? = null,
)

@Serializable
data class MobilePracticeSetDto(
    val slug: String,
    val title: String? = null,
    val durationMin: Int = 0,
    val questionCount: Int = 0,
)

// ── GET /api/practice/exams/:slug (full exam with questions) ───────────────

@Serializable
data class ExamDto(
    val slug: String,
    val title: String? = null,
    val durationMin: Int = 0,
    val questions: List<ExamQuestionDto> = emptyList(),
)

@Serializable
data class ExamQuestionDto(
    val id: String,
    val prompt: String? = null,
    val options: List<String> = emptyList(),
    val correctIndex: Int = 0,
    val explanation: String? = null,
)

// ── GET /api/mobile/community (public feed, cursor-paginated) ──────────────

@Serializable
data class MobileCommunityResponse(
    val ok: Boolean? = null,
    val data: MobileCommunityPageDto? = null,
)

@Serializable
data class MobileCommunityPageDto(
    val items: List<MobileCommunityPostDto> = emptyList(),
    val nextCursor: String? = null,
)

@Serializable
data class MobileCommunityPostDto(
    val id: String,
    val authorId: String? = null,
    val title: String? = null,
    val body: String? = null,
    val category: String? = null,
    val kind: String? = null,
    val createdAt: String? = null,
)

// ── GET /api/community/feed[/mine|/saved] (community board) ────────────────

@Serializable
data class CommunityFeedResponse(
    val posts: List<CommunityFeedPostDto> = emptyList(),
    val nextCursor: Int? = null,
    val migrated: Boolean = true,
)

@Serializable
data class CommunityFeedPostDto(
    val id: String = "",
    val title: String = "",
    val body: String = "",
    val category: String = "general",
    val kind: String = "discussion",
    val createdAt: String = "",
    val updatedAt: String = "",
    val author: CommunityAuthorDto? = null,
    val likeCount: Int = 0,
    val likedByYou: Boolean = false,
    val commentCount: Int = 0,
    val shareCount: Int = 0,
    val saveCount: Int = 0,
    val savedByYou: Boolean = false,
)

@Serializable
data class CommunityAuthorDto(
    val id: String = "",
    val fullName: String? = null,
    val username: String? = null,
    val role: String? = null,
    val avatarUrl: String? = null,
)

@OptIn(kotlinx.serialization.ExperimentalSerializationApi::class)
@Serializable
data class CreateCommunityPostRequest(
    val title: String,
    val body: String,
    @kotlinx.serialization.EncodeDefault
    val category: String = "general",
    @kotlinx.serialization.EncodeDefault
    val kind: String = "question",
    @kotlinx.serialization.EncodeDefault
    val askVeer: Boolean = false,
)

@Serializable
data class CreateCommunityPostResponse(
    val post: CommunityFeedPostDto? = null,
)

@Serializable
data class CommunityLikeResponse(
    val likeCount: Int = 0,
    val likedByYou: Boolean = false,
)

@Serializable
data class CommunitySaveResponse(
    val saveCount: Int = 0,
    val savedByYou: Boolean = false,
)

@Serializable
data class CommunityShareResponse(
    val shareCount: Int = 0,
)

@Serializable
data class CommunityReplyToDto(
    val id: String = "",
    val fullName: String = "",
    val username: String? = null,
)

@Serializable
data class CommunityCommentDto(
    val id: String = "",
    val body: String = "",
    val createdAt: String = "",
    val updatedAt: String = "",
    val parentId: String? = null,
    val replyTo: CommunityReplyToDto? = null,
    val likeCount: Int = 0,
    val likedByYou: Boolean = false,
    val author: CommunityAuthorDto? = null,
)

@Serializable
data class CommunityPostDetailDto(
    val id: String = "",
    val title: String = "",
    val body: String = "",
    val category: String = "general",
    val createdAt: String = "",
    val author: CommunityAuthorDto? = null,
    val likeCount: Int = 0,
    val likedByYou: Boolean = false,
    val commentCount: Int = 0,
    val shareCount: Int = 0,
    val saveCount: Int = 0,
    val savedByYou: Boolean = false,
    val comments: List<CommunityCommentDto> = emptyList(),
)

@Serializable
data class CommunityPostDetailResponse(
    val post: CommunityPostDetailDto? = null,
    val migrated: Boolean = true,
)

@Serializable
data class CreateCommunityCommentRequest(
    val body: String,
    val followUpToBot: Boolean = false,
    val replyToCommentId: String? = null,
)

@Serializable
data class CreateCommunityCommentResponse(
    val comment: CommunityCommentDto? = null,
    val botReplyPending: Boolean = false,
)

@Serializable
data class CommunityCommentLikeResponse(
    val likeCount: Int = 0,
    val likedByYou: Boolean = false,
)
