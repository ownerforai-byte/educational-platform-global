package com.ravikisan.platform.compose.ui.screens.achievements.local

/**
 * Scholar rank — Kotlin port of `frontend/features/progress/scholar-level.ts`
 * (the /achievements headline and /profile level card). XP = completed
 * topics × 100 + a credit bonus capped at 100.
 *
 * Documented deviation: the mobile [com.ravikisan.platform.compose.core.contract.UserDto]
 * contract carries no `credits` field, so native passes the website's default
 * `credits = 0` (bonus 0) — the topic-XP path is identical.
 */

data class ScholarLevelInfo(
    val level: Int,
    val title: String,
    val description: String,
    val currentXp: Int,
    val minXp: Int,
    val nextXp: Int,
    val progressPercent: Int,
    val badgeName: String,
    val nextPerk: String,
)

private data class Tier(
    val level: Int,
    val title: String,
    val minXp: Int,
    val nextXp: Int,
    val desc: String,
    val perk: String,
)

private val TIERS = listOf(
    Tier(1, "Novice Scholar", 0, 200, "Embarking on the NEB academic path", "Complete 2 topics to unlock Level 2 Explorer"),
    Tier(2, "Curious Explorer", 200, 500, "Developing solid foundation across science topics", "Complete 5 topics to reach Level 3 Scholar"),
    Tier(3, "Active Scholar", 500, 1000, "Mastering formulas, theorems, and core exam units", "Complete 10 topics to reach Level 4 Achiever"),
    Tier(4, "Academic Achiever", 1000, 2000, "Commanding deep comprehension across curriculum", "Complete 20 topics to reach Level 5 Master"),
    Tier(5, "Master Scholar", 2000, 3500, "Top-tier mastery of Class 11 & 12 curriculum", "Complete 35 topics to reach Grandmaster"),
    Tier(6, "NEB Grandmaster", 3500, 5000, "Elite conceptual & numerical mastery", "Maximum level achieved! Ready for Board Exams"),
)

fun calculateScholarLevel(completedTopics: Int, credits: Int = 0): ScholarLevelInfo {
    val baseTopicXp = completedTopics * 100
    val bonusXp = minOf(100, credits * 5)
    val currentXp = baseTopicXp + bonusXp

    var current = TIERS[0]
    for (i in TIERS.indices.reversed()) {
        if (currentXp >= TIERS[i].minXp) {
            current = TIERS[i]
            break
        }
    }
    val range = current.nextXp - current.minXp
    val inTier = maxOf(0, currentXp - current.minXp)
    val progressPercent = if (current.level == 6) 100 else minOf(100, Math.round((inTier.toDouble() / range) * 100).toInt())
    return ScholarLevelInfo(
        level = current.level,
        title = current.title,
        description = current.desc,
        currentXp = currentXp,
        minXp = current.minXp,
        nextXp = current.nextXp,
        progressPercent = progressPercent,
        badgeName = "Level ${current.level} · ${current.title}",
        nextPerk = current.perk,
    )
}