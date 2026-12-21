package com.ravikisan.platform.compose.ui.components.quiz

import com.ravikisan.platform.compose.core.contract.QuizHistoryRowDto
import java.util.Locale
import kotlin.math.roundToInt

enum class QuizScoreTier {
    KEEP_LEARNING,
    GOOD_PROGRESS,
    MASTERED,
}

data class QuizAnalyticsSummary(
    val correct: Int,
    val wrong: Int,
    val total: Int,
    val accuracyPct: Int,
    val tier: QuizScoreTier,
    val headline: String,
    val elapsedSec: Int,
    val avgSecPerQuestion: Double,
    val pointsEarned: Int,
    val maxPoints: Int,
    val difficultyLabel: String,
)

data class QuizHubKpis(
    val completed: Int = 0,
    val avgScorePct: Int = 0,
    val bestSubject: String = "—",
)

fun computeQuizAnalytics(
    correct: Int,
    total: Int,
    elapsedSec: Int,
    difficulty: String,
): QuizAnalyticsSummary {
    val safeTotal = total.coerceAtLeast(0)
    val safeCorrect = correct.coerceIn(0, safeTotal)
    val wrong = (safeTotal - safeCorrect).coerceAtLeast(0)
    val pct = if (safeTotal > 0) ((safeCorrect.toDouble() / safeTotal) * 100.0).roundToInt() else 0
    val tier = when {
        pct >= 80 -> QuizScoreTier.MASTERED
        pct >= 50 -> QuizScoreTier.GOOD_PROGRESS
        else -> QuizScoreTier.KEEP_LEARNING
    }
    val headline = when (tier) {
        QuizScoreTier.KEEP_LEARNING -> "Keep Learning!"
        QuizScoreTier.GOOD_PROGRESS -> "Good Progress!"
        QuizScoreTier.MASTERED -> "Mastered!"
    }
    val safeElapsed = elapsedSec.coerceAtLeast(0)
    val avgSec = if (safeTotal > 0) safeElapsed.toDouble() / safeTotal else 0.0
    val diffNorm = difficulty.trim().lowercase(Locale.US)
    val ptsPerQ = if (diffNorm == "hard") 10 else 5
    val diffLabel = when (diffNorm) {
        "easy" -> "Easy"
        "hard" -> "Hard"
        else -> "Intermediate"
    }
    return QuizAnalyticsSummary(
        correct = safeCorrect,
        wrong = wrong,
        total = safeTotal,
        accuracyPct = pct,
        tier = tier,
        headline = headline,
        elapsedSec = safeElapsed,
        avgSecPerQuestion = avgSec,
        pointsEarned = safeCorrect * ptsPerQ,
        maxPoints = safeTotal * ptsPerQ,
        difficultyLabel = diffLabel,
    )
}

fun formatClock(totalSeconds: Int): String {
    val s = totalSeconds.coerceAtLeast(0)
    val mins = s / 60
    val secs = s % 60
    return String.format(Locale.US, "%02d:%02d", mins, secs)
}

fun formatAvgSeconds(sec: Double): String {
    val safe = if (sec.isNaN() || sec < 0.0) 0.0 else sec
    return String.format(Locale.US, "%.1fs", safe)
}

fun isUrgentTime(remainingSec: Int, totalSec: Int): Boolean {
    if (remainingSec <= 0) return false
    if (remainingSec <= 59) return true
    return totalSec > 0 && (remainingSec.toFloat() / totalSec.toFloat()) < 0.15f
}

fun computeHubKpis(rows: List<QuizHistoryRowDto>): QuizHubKpis {
    if (rows.isEmpty()) return QuizHubKpis()
    val completed = rows.size
    val scores = rows.map { row ->
        row.scorePct ?: if (row.answered > 0) ((row.correct.toDouble() / row.answered) * 100.0).roundToInt() else 0
    }
    val avgScore = scores.average().roundToInt()
    val best = rows
        .groupBy { row ->
            row.subjectSlug?.trim()?.takeIf { it.isNotEmpty() }
                ?: row.title.substringBefore("—").trim().takeIf { it.isNotEmpty() }
                ?: "Quiz"
        }
        .mapValues { (_, group) ->
            group.map { r ->
                r.scorePct ?: if (r.answered > 0) ((r.correct.toDouble() / r.answered) * 100.0).roundToInt() else 0
            }.average()
        }
        .maxByOrNull { it.value }
        ?.key
        ?.replaceFirstChar { if (it.isLowerCase()) it.titlecase(Locale.US) else it.toString() }
        ?: "—"
    return QuizHubKpis(
        completed = completed,
        avgScorePct = avgScore,
        bestSubject = best,
    )
}
