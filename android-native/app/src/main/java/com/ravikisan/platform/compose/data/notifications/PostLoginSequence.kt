package com.ravikisan.platform.compose.data.notifications

/**
 * The timed post-login notification sequence shown to a signed-in member:
 *
 *   0 min   "Welcome to Verner"            (tier-aware)
 *   5 min   "Use the full potential…"    (tier-aware)
 *   10 min  "Upgrade your tier"          (ONLY for non-owner, non-pro, ONCE
 *                                        ever per account)
 *
 * Owners get a different track instead: an awareness/recall notification every
 * 10 minutes that rotates through in-progress units, NEB-important surfaces
 * and conceptual hubs (see [ownerRecall]).
 *
 * Pure data + strings so it is unit-testable; the WorkManager workers in
 * `PostLoginNotificationWorkers.kt` only schedule and deliver these.
 */
data class SequenceNotification(
    val id: Int,
    val kind: String,
    val title: String,
    val body: String,
    val navigateTo: String,
    val highPriority: Boolean = false,
)

/** Delay before each step, in minutes. */
object SequenceTiming {
    const val WELCOME_AFTER_MIN = 0L
    const val POTENTIAL_AFTER_MIN = 5L
    const val UPGRADE_AFTER_MIN = 10L
    const val OWNER_RECALL_EVERY_MIN = 10L

    /** How many owner recall notifications one session schedules. */
    const val OWNER_RECALL_COUNT = 6
}

/** Viewer rung derived from the session user (same aliases as the app's gate). */
fun tierLabelOf(role: String?, plan: String?, tier: String?): String {
    val r = role?.trim()?.lowercase().orEmpty()
    val p = (plan ?: tier)?.trim()?.lowercase().orEmpty()
    val t = tier?.trim()?.lowercase().orEmpty()
    return when {
        r == "owner" -> "Owner"
        r == "pro" || p == "pro" || t == "pro" -> "Pro"
        r == "plus" || p == "plus" || p == "plus_20" || t == "plus" || t == "plus_20" -> "Plus"
        else -> "Member"
    }
}

/**
 * The member track's specs for one step. [upgradeAlreadyShown] makes the
 * upgrade nudge appear at most once per account; owners and Pro never get it.
 */
fun memberSequence(
    step: Int,
    displayName: String?,
    tierLabel: String,
    isOwner: Boolean,
    isProOrAbove: Boolean,
): SequenceNotification? {
    val name = displayName?.trim()?.takeIf { it.isNotEmpty() }
    val hi = name?.let { ", $it" } ?: ""
    return when (step) {
        0 -> SequenceNotification(
            id = 5101,
            kind = "sequence_welcome",
            title = "Welcome to Verner",
            body = "$tierLabel$hi - your study space is ready. NEB notes, PYQs, labs and Veer AI are one tap away.",
            navigateTo = "/home",
        )
        1 -> SequenceNotification(
            id = 5102,
            kind = "sequence_potential",
            title = "Use the full potential of the platform",
            body = when (tierLabel) {
                "Owner" -> "Every surface is open to you: drill down into notes, run mock exams, and audit progress from the owner console."
                "Pro" -> "You are on Pro: 50 Veer sparks a day, every index, and the full exam suite are already unlocked."
                "Plus" -> "You are on Plus: search, notes, labs and the Veer studio are open - try a mock exam next."
                else -> "Start with your class notes, then practice a PYQ set - Veer explains every wrong answer."
            },
            navigateTo = "/subjects",
        )
        2 -> if (isOwner || isProOrAbove) null else SequenceNotification(
            id = 5103,
            kind = "sequence_upgrade",
            title = "Upgrade your tier",
            body = "Go Plus for notes, labs and Veer studio - or Pro for every index and 50 Veer sparks a day.",
            navigateTo = "/plans",
            highPriority = true,
        )
        else -> null
    }
}

/**
 * Owner awareness/recall rotation. [recentUnits] are the last opened units
 * (title, route-id) newest first; [index] rotates so each 10-minute reminder
 * is different: an in-progress unit first, then NEB-important and conceptual
 * surfaces, then back to the units.
 */
fun ownerRecall(
    index: Int,
    recentUnits: List<Pair<String, String>>,
): SequenceNotification {
    val concepts = listOf(
        Triple("NEB board focus", "Your class 11 and 12 theory, PYQs and formulas are live - open a track to review what students see.", "/syllabus"),
        Triple("Conceptual depth", "The knowledge hubs, derivations and theorem proofs are the deepest surfaces - worth a spot check.", "/knowledge"),
        Triple("Mock exams in progress", "Mock exams and entrance banks are ready - review a paper for scoring or content gaps.", "/mock-exams"),
        Triple("Progress snapshot", "Analytics and the report card aggregate live student activity - open one to see what is moving.", "/analytics"),
        Triple("AI surfaces", "Veer chat, math solver and diagram studio share the live prompt chain - try one to sanity-check replies.", "/ai"),
        Triple("Community pulse", "The student feed and study spaces show what learners are asking right now.", "/community"),
    )
    val unitCycle = recentUnits.size + concepts.size
    val slot = if (unitCycle == 0) 0 else ((index % unitCycle) + unitCycle) % unitCycle
    if (slot < recentUnits.size) {
        val (routeId, title) = recentUnits[slot]
        return SequenceNotification(
            id = 5200 + index,
            kind = "owner_recall",
            title = "Still in progress: $title",
            body = "You opened this unit recently - finish it while it is fresh, or jump back from Home.",
            navigateTo = "/study/${java.net.URLEncoder.encode(routeId, "UTF-8")}",
        )
    }
    val (label, body, link) = concepts[slot - recentUnits.size]
    return SequenceNotification(
        id = 5200 + index,
        kind = "owner_recall",
        title = label,
        body = body,
        navigateTo = link,
    )
}
