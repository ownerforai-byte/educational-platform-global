package com.ravikisan.platform.compose.ui.screens.leaderboard.local

/**
 * XP levels — Kotlin port of `frontend/lib/practice/xp.ts::xpLevel` (the
 * leaderboard's level titles and progress band). The XP EARNING rule itself
 * stays server-side (`backend/src/utils/xp.ts`); the board prints the rule
 * numbers the API returns, never a client copy.
 */

data class XpLevel(
    val level: Int,
    val title: String,
    val floor: Int,
    /** XP needed for the next level (0 at the top level). */
    val nextAt: Int,
)

private val LEVELS = listOf(
    "Starter" to 0,
    "Learner" to 250,
    "Practiser" to 700,
    "Sharp" to 1500,
    "Scholar" to 3000,
    "Top Scholar" to 6000,
)

fun xpLevel(totalXp: Int): XpLevel {
    val xp = maxOf(0, totalXp)
    var index = 0
    for (i in LEVELS.indices) {
        if (xp >= LEVELS[i].second) index = i
    }
    val current = LEVELS[index]
    val next = LEVELS.getOrNull(index + 1)
    return XpLevel(
        level = index + 1,
        title = current.first,
        floor = current.second,
        nextAt = next?.second ?: 0,
    )
}

/** Website `xpForSet` for the native runner's auto-scored MCQ sets. */
fun mcqSetXp(answered: Int, correct: Int, scorePct: Int? = null): Int {
    val count = maxOf(0, answered)
    if (count == 0) return 0
    val correctCount = correct.coerceIn(0, count)
    val accuracy = scorePct?.coerceIn(0, 100)
        ?: Math.round((correctCount.toDouble() / count) * 100).toInt()
    val bonus = when {
        accuracy >= 80 -> 25
        accuracy >= 60 -> 15
        accuracy >= 40 -> 5
        else -> 0
    }
    return correctCount * 10 + (count - correctCount) * 2 + bonus
}

/** Website `YourPosition` progress-to-next band. */
fun xpProgressToNext(xp: Int): Int {
    val level = xpLevel(xp)
    return if (level.nextAt > 0) {
        minOf(100, maxOf(0, Math.round(((xp - level.floor).toDouble() / (level.nextAt - level.floor)) * 100).toInt()))
    } else {
        100
    }
}