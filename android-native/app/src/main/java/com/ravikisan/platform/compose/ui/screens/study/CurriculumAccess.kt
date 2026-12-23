package com.ravikisan.platform.compose.ui.screens.study

import com.ravikisan.platform.compose.core.contract.UserDto

/**
 * Access-tier gate for the curriculum/class-hub family — the native counterpart
 * of the website's `SparkGate` route mode (`frontend/features/credits/spark-gate.tsx`)
 * over the access ladder (`frontend/lib/core/access-level.ts` →
 * `frontend/features/ai/ai-spark-tiers.ts` `aiSparkTierFor`).
 *
 * Every one of the 28 curriculum routes sits behind `RequireApproval` (a
 * signed-in, approved account); the class-hub/subject/theory rows additionally
 * belong to the `class-11-notes` / `class-12-notes` sections, both `minTier:
 * "plus"` (`frontend/lib/core/sections.ts`). `/syllabus` and `/subjects` have NO
 * owning section in the registry, so `sectionForPath` returns undefined and
 * SparkGate renders them for any signed-in viewer (member and up) — they are
 * NOT plus-gated. This port reproduces exactly that split.
 *
 * Documented deviation (same as the my-notes gate): the web resolver reads
 * `email/role/plan/premiumStatus`; the mobile [UserDto] contract carries
 * `email/role/tier` only, so `tier` is read as the plan equivalent (legacy
 * `plus_20` included). For the rungs these routes gate on (member = any
 * signed-in account, plus = granted plan/role) the result is identical to
 * `aiSparkTierFor`.
 */
enum class StudyAccessLevel(val rank: Int, val label: String) {
    GUEST(0, "Guest"),
    MEMBER(1, "Member"),
    PLUS(2, "Plus"),
    PRO(3, "Pro"),
    OWNER(4, "Owner"),
}

/** `frontend/lib/owner.ts` — the configured operator account (public allowlist). */
private const val OWNER_EMAIL = "ravikisan1814@gmail.com"

/** Minimum wallet sparks required to unlock non-owner tier content & AI tools (above the 4-spark daily starter pool). */
const val SPARK_ACCESS_MIN_BALANCE = 5

fun userSparkBalance(user: UserDto?): Int =
    maxOf(user?.credits ?: 0, user?.sparkBalance ?: 0)

fun hasEarnedSparks(user: UserDto?): Boolean =
    user != null && userSparkBalance(user) >= SPARK_ACCESS_MIN_BALANCE

/**
 * Plan-only access level (ignores earned referral sparks). Used where features
 * stay gated by subscription plan rather than spark balance (e.g. chat study
 * widgets: Understanding & Objective are Plus+, Member sees Subjective only).
 */
fun planAccessLevelFor(user: UserDto?): StudyAccessLevel {
    if (user == null) return StudyAccessLevel.GUEST
    val email = user.email?.trim()?.lowercase()
    if (email == OWNER_EMAIL) return StudyAccessLevel.OWNER
    val role = user.role?.trim()?.lowercase().orEmpty()
    if (role == "owner") return StudyAccessLevel.OWNER
    val plan = (user.plan ?: user.tier)?.trim()?.lowercase().orEmpty()
    val tier = user.tier?.trim()?.lowercase().orEmpty()
    if (role == "pro" || plan == "pro" || tier == "pro" || user.premiumStatus == true) return StudyAccessLevel.PRO
    if (role == "plus" || plan in STUDY_PLUS_ALIASES || tier in STUDY_PLUS_ALIASES) return StudyAccessLevel.PLUS
    return StudyAccessLevel.MEMBER
}

fun hasFullStudyWidgets(user: UserDto?): Boolean =
    planAccessLevelFor(user).rank >= StudyAccessLevel.PLUS.rank

/** Port of `aiSparkTierFor`: owner allowlist/role first, then pro, plus, earned sparks, member. */
fun studyAccessLevelFor(user: UserDto?): StudyAccessLevel {
    val base = planAccessLevelFor(user)
    if (base == StudyAccessLevel.MEMBER && hasEarnedSparks(user)) return StudyAccessLevel.PRO
    return base
}

private val STUDY_PLUS_ALIASES = setOf("plus", "plus_20")

/** Whether [level] reaches at least [min] (guest = 0, owner = 4). */
fun hasStudyLevel(level: StudyAccessLevel, min: StudyAccessLevel): Boolean = level.rank >= min.rank

/**
 * The locked-section card copy for a curriculum surface, mirroring the website
 * section registry (`frontend/lib/core/sections.ts`). Only the two class tracks
 * own a section; `/syllabus` and `/subjects` are ungated above sign-in.
 */
data class CurriculumSection(val title: String, val description: String, val minTier: StudyAccessLevel)

object CurriculumSections {
    val CLASS_11 = CurriculumSection(
        title = "Class 11 Notes",
        description = "Theory notes for all six CDC subjects.",
        minTier = StudyAccessLevel.PLUS,
    )
    val CLASS_12 = CurriculumSection(
        title = "Class 12 Notes",
        description = "Advanced theory notes and board-exam depth.",
        minTier = StudyAccessLevel.PLUS,
    )

    /**
     * The section a curriculum path belongs to (longest href prefix wins, exactly
     * `sectionForPath`). Returns null for `/syllabus` and `/subjects` (no owning
     * section → no SparkGate above the sign-in wall).
     */
    fun forPath(path: String): CurriculumSection? = when {
        path == "/class-11-notes" || path.startsWith("/class-11-notes/") -> CLASS_11
        path == "/class-12-notes" || path.startsWith("/class-12-notes/") -> CLASS_12
        else -> null
    }

    /** The section owning a class track slug (both hubs/subjects/theory rows). */
    fun forTrack(trackSlug: String?): CurriculumSection? = when (trackSlug) {
        "class-11-notes" -> CLASS_11
        "class-12-notes" -> CLASS_12
        else -> null
    }
}

/** Subject Hub tabs with their exact minimum tier requirements. */
enum class SubjectHubTab(val index: Int, val label: String, val minTier: StudyAccessLevel) {
    CHAPTERS(0, "Chapters", StudyAccessLevel.MEMBER),
    SYLLABUS(1, "Syllabus", StudyAccessLevel.PLUS),
    BOOKS(2, "Books", StudyAccessLevel.OWNER),
    MATERIALS(3, "Materials", StudyAccessLevel.PLUS),
    MIND_MAP(4, "Mindmap", StudyAccessLevel.PRO),
    PRACTICALS(5, "Practicals", StudyAccessLevel.PRO),
    FORMULAS(6, "Formulas", StudyAccessLevel.OWNER),
    POSTS(7, "Posts", StudyAccessLevel.MEMBER),
}

/** Whether [access] can open [tab] on the Subject Hub. */
fun isSubjectHubTabAvailable(access: StudyAccessLevel, tab: SubjectHubTab): Boolean =
    hasStudyLevel(access, tab.minTier)

/** Ordered Subject Hub tabs visible/accessible for [access] (GUEST = empty). */
fun availableSubjectHubTabs(access: StudyAccessLevel): List<SubjectHubTab> =
    SubjectHubTab.entries.filter { isSubjectHubTabAvailable(access, it) }

/** Minimum tier required to enter a curriculum surface (Class/Subject hubs allow MEMBER for Chapters; Theory requires PLUS). */
fun minTierForCurriculumSurface(surface: CurriculumSurface, section: CurriculumSection?): StudyAccessLevel? {
    if (section == null) return null
    return when (surface) {
        CurriculumSurface.CLASS_HUB, CurriculumSurface.SUBJECT_HUB -> StudyAccessLevel.MEMBER
        CurriculumSurface.THEORY -> SubjectHubTab.MATERIALS.minTier
        CurriculumSurface.SYLLABUS, CurriculumSurface.SUBJECTS -> null
    }
}