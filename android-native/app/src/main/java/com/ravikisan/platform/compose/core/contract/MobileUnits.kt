package com.ravikisan.platform.compose.core.contract

import kotlinx.serialization.Serializable

/**
 * Wire DTOs for `GET /api/mobile/units?subject=<slug>` — pinned to
 * `backend/src/api/contracts/public-schemas.ts::mobileUnitsResponseSchema`:
 * `{ ok: true, data: { subject: {id,slug,name}, units: [{id, slug, title, order, topicCount, topics, hours?, introducedIn?}] } }`.
 * Units are the official NEB chapters in curriculum `order` — never reorder.
 * `topics` carries the web-syllabus topic titles with website-valid slugs
 * (backend port of `slugifySyllabusTopic`) in curriculum order — the native
 * chapter screen must drive its topic list from these, never fabricate
 * slugs client-side. All three additive fields default so older cached
 * payloads (topicCount only) still parse.
 */
@Serializable
data class MobileUnitsResponse(
    val ok: Boolean? = null,
    val data: MobileUnitsData? = null,
)

@Serializable
data class MobileUnitsData(
    val subject: MobileSubjectRefDto? = null,
    val units: List<MobileUnitDto> = emptyList(),
)

@Serializable
data class MobileSubjectRefDto(
    val id: String,
    val slug: String,
    val name: String,
)

@Serializable
data class MobileUnitDto(
    val id: String,
    val slug: String,
    val title: String,
    val order: Int,
    val topicCount: Int,
    /** Official topics in curriculum order; empty on pre-fix cached payloads. */
    val topics: List<MobileUnitTopicDto> = emptyList(),
    /** Teaching hours from the web syllabus source; null when absent there. */
    val hours: Int? = null,
    /** BS year the unit first appeared in the official curriculum; null when absent. */
    val introducedIn: Int? = null,
    /**
     * The canonical website syllabus unit id this chapter resolved to, or null
     * when no syllabus unit matched. Embed URLs MUST use this when present:
     * the website resolves chapter/topic routes by exact unit id (or legacy
     * `unit-N`), so a URL built from [slug] 404s whenever the two differ.
     */
    val syllabusId: String? = null,
)

/** One official unit topic: website-valid slug + display title + 1-based curriculum order. */
@Serializable
data class MobileUnitTopicDto(
    val slug: String,
    val title: String,
    val order: Int,
)
