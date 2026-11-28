package com.ravikisan.platform.compose.core.contract

import kotlinx.serialization.Serializable

/**
 * Wire DTOs for the Wave 3 Cluster A mobile family `/api/mobile/progress/...`
 * (docs/api/mobile-progress.md) — ONE contract feeding all eleven progress
 * screens. Every user-data payload is the existing website controller's
 * response wrapped in the shared `{ ok, data }` envelope; list payloads use
 * the shared cursor page `{ items, nextCursor }`.
 *
 * Journey rows reuse [JourneyRowDto] / [JourneyRowsResponse] from
 * MobileProgress.kt (the landed `GET /api/progress` contract) — the mobile
 * journey route passes that envelope through unchanged.
 */

// ── Syllabus catalogue (GET …/catalog) ─────────────────────────────────────

@Serializable
data class ProgressCatalogResponse(
    val ok: Boolean? = null,
    val data: ProgressCatalogData? = null,
)

@Serializable
data class ProgressCatalogData(
    val classes: List<ProgressCatalogClass> = emptyList(),
)

@Serializable
data class ProgressCatalogClass(
    val slug: String,
    val name: String,
    val subjects: List<ProgressCatalogSubject> = emptyList(),
)

@Serializable
data class ProgressCatalogSubject(
    val slug: String,
    val name: String,
    val units: List<ProgressCatalogUnit> = emptyList(),
)

@Serializable
data class ProgressCatalogUnit(
    val slug: String,
    val title: String,
    val topics: List<ProgressCatalogTopic> = emptyList(),
)

@Serializable
data class ProgressCatalogTopic(
    val slug: String,
    val title: String,
)

// ── Journey track (POST …/journey) ─────────────────────────────────────────

@Serializable
data class JourneyTrackRequest(
    val classSlug: String,
    val subjectSlug: String,
    val unitSlug: String,
    val topicSlug: String,
    /** `completed` | `not_completed` (the panel toggle); absent = `started`. */
    val status: String? = null,
)

@Serializable
data class JourneyTrackResponse(
    val ok: Boolean? = null,
    val data: JourneyRowDto? = null,
)

// ── AI quiz history (GET/POST/DELETE …/quiz-history) ───────────────────────

@Serializable
data class MobileQuizHistoryPageResponse(
    val ok: Boolean? = null,
    val data: MobileQuizHistoryPage? = null,
)

@Serializable
data class MobileQuizHistoryPage(
    val items: List<MobileQuizHistoryRow> = emptyList(),
    val nextCursor: String? = null,
    /** false → the quiz_history table is not deployed yet (empty, not error). */
    val migrated: Boolean = true,
)

@Serializable
data class MobileQuizHistoryRow(
    val id: String,
    val title: String = "",
    val classSlug: String? = null,
    val subjectSlug: String? = null,
    val topic: String? = null,
    val difficulty: String? = null,
    val format: String? = null,
    val answered: Int = 0,
    val correct: Int = 0,
    val scorePct: Int? = null,
    /** Server spelling preserved (`createdat`, no underscore). */
    val createdat: String = "",
)

@Serializable
data class MobileQuizDetailResponse(
    val ok: Boolean? = null,
    val data: MobileQuizDetail? = null,
)

@Serializable
data class MobileQuizDetail(
    val id: String,
    val title: String = "",
    val classSlug: String? = null,
    val subjectSlug: String? = null,
    val topic: String? = null,
    val difficulty: String? = null,
    val format: String? = null,
    val questions: List<MobileQuizQuestion> = emptyList(),
    val answered: Int = 0,
    val correct: Int = 0,
    val scorePct: Int? = null,
    val createdat: String = "",
    val migrated: Boolean = true,
)

@Serializable
data class MobileQuizQuestion(
    val prompt: String = "",
    val options: List<String> = emptyList(),
    /** -1 marks free-text items graded by the AI evaluator. */
    val correctIndex: Int = 0,
    val difficulty: String? = null,
    val subject: String? = null,
    val topic: String? = null,
    val explanation: String? = null,
    val optionAnalysis: Map<String, String>? = null,
    val format: String? = null,
    val acceptedAnswers: List<String>? = null,
    val modelAnswer: String? = null,
    val rubric: List<String>? = null,
    val maxScore: Int? = null,
)

@Serializable
data class MobileQuizSaveRequest(
    val title: String,
    val classSlug: String? = null,
    val subjectSlug: String? = null,
    val topic: String? = null,
    val difficulty: String? = null,
    val format: String? = null,
    val questions: List<MobileQuizQuestion>,
    val answered: Int,
    val correct: Int,
    val scorePct: Int? = null,
)

@Serializable
data class MobileQuizSaveResponse(
    val ok: Boolean? = null,
    val data: MobileQuizSaveResult? = null,
)

@Serializable
data class MobileQuizSaveResult(
    val saved: Boolean = false,
    val migrated: Boolean = true,
    val verified: Boolean? = null,
)

@Serializable
data class MobileQuizDeleteResponse(
    val ok: Boolean? = null,
    val data: MobileQuizDeleteResult? = null,
)

@Serializable
data class MobileQuizDeleteResult(
    val deleted: Boolean? = null,
    val cleared: Boolean? = null,
    val migrated: Boolean = true,
)

// ── Bookmarks (GET/POST/DELETE …/bookmarks) ────────────────────────────────

@Serializable
data class MobileBookmarksPageResponse(
    val ok: Boolean? = null,
    val data: MobileBookmarksPage? = null,
)

@Serializable
data class MobileBookmarksPage(
    val items: List<MobileBookmarkDto> = emptyList(),
    val nextCursor: String? = null,
)

@Serializable
data class MobileBookmarkDto(
    val id: String,
    val resource_id: String,
    val folder: String? = null,
    val notes: String? = null,
    val created_at: String = "",
    val resources: MobileBookmarkResource? = null,
)

@Serializable
data class MobileBookmarkResource(
    val title: String = "",
    val type: String = "",
    val topic_id: String? = null,
)

@Serializable
data class MobileBookmarkSaveRequest(
    val resource_id: String,
    val folder: String? = null,
    val notes: String? = null,
)

@Serializable
data class MobileBookmarkSaveResponse(
    val ok: Boolean? = null,
    /** Present on 201 (new row); absent on the duplicate-conflict 200. */
    val data: MobileBookmarkDto? = null,
)

/** Generic `{ ok, data }` acknowledgement (bookmark delete, etc.). */
@Serializable
data class MobileOkResponse(
    val ok: Boolean? = null,
)

// ── Leaderboard + XP trend (GET …/leaderboard[/history]) ───────────────────

@Serializable
data class MobileLeaderboardResponse(
    val ok: Boolean? = null,
    val data: MobileLeaderboardData? = null,
)

@Serializable
data class MobileLeaderboardData(
    val entries: List<MobileLeaderboardEntry> = emptyList(),
    val you: MobileLeaderboardYou? = null,
    val totals: MobileLeaderboardTotals = MobileLeaderboardTotals(),
    val rule: MobileXpRule = MobileXpRule(),
    val mode: String = "",
    val range: String = "all",
    val cohort: MobileCohortSummary = MobileCohortSummary(),
    val migrated: Boolean = true,
    val formatKnown: Boolean = true,
)

@Serializable
data class MobileLeaderboardEntry(
    val rank: Int = 0,
    /** Already masked server-side ("Aarav S.") — never a raw full name. */
    val name: String = "",
    val xp: Int = 0,
    val accuracy: Int = 0,
    val answered: Int = 0,
    val sets: Int = 0,
    val isYou: Boolean = false,
)

@Serializable
data class MobileLeaderboardYou(
    val rank: Int = 0,
    val xp: Int = 0,
    val accuracy: Int = 0,
    val answered: Int = 0,
    val correct: Int = 0,
    val sets: Int = 0,
    val inTopList: Boolean = false,
    val gapToNext: Int = 0,
    val nextName: String? = null,
)

@Serializable
data class MobileLeaderboardTotals(
    val students: Int = 0,
    val sets: Int = 0,
)

@Serializable
data class MobileXpRule(
    val correctChoice: Int = 10,
    val wrongChoice: Int = 2,
    val writingPerQuestion: Int = 40,
    val writingWeakMultiplier: Double = 0.5,
    val writingWeakBelowPct: Int = 50,
    val bonus: MobileXpBonus = MobileXpBonus(),
)

@Serializable
data class MobileXpBonus(
    val at80: Int = 25,
    val at60: Int = 15,
    val at40: Int = 5,
)

@Serializable
data class MobileCohortSummary(
    val students: Int = 0,
    val medianXp: Int = 0,
    val medianAccuracy: Int = 0,
    val yourXpPercentile: Int? = null,
)

@Serializable
data class MobileXpTrendResponse(
    val ok: Boolean? = null,
    val data: MobileXpTrendData? = null,
)

@Serializable
data class MobileXpTrendData(
    val points: List<MobileXpPoint> = emptyList(),
    val migrated: Boolean = true,
)

@Serializable
data class MobileXpPoint(
    val date: String = "",
    val xp: Int = 0,
    val sets: Int = 0,
    val answered: Int = 0,
)