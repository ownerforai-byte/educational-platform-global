package com.ravikisan.platform.compose.ui.components.quiz

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.School
import androidx.compose.material3.Button
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.blur
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.ravikisan.platform.compose.ui.components.quiz.QuizAnalyticsCalculator.Summary
import com.ravikisan.platform.compose.ui.components.quiz.QuizAnalyticsCalculator.formatAvg
import com.ravikisan.platform.compose.ui.components.quiz.QuizAnalyticsCalculator.formatDuration

/**
 * Frosted-glass score & analytics modal — plan Aspect 1/2, component 5 of 7.
 *
 * Translucent overlay floating over the dimmed runner: score-tiered hero
 * header with a graduation-cap ring, animated circular donut gauge, a
 * 3-column summary row (✓ Correct · ✕ Wrong · ⏱ Time), a nested 2×2 Detailed
 * Analytics card with NON-WRAPPING metric labels, and a dynamic primary CTA
 * (`🔧 Fix N mistakes` / `Review All Answers` / `New Quiz`).
 *
 * Blur is RenderEffect-backed on API 31+ and degrades to the tinted scrim
 * below that, so low-end devices stay smooth. All numbers come from
 * [QuizAnalyticsCalculator.Summary] — this composable only presents them.
 */
@Composable
fun QuizResultsModal(
    summary: Summary,
    onFixMistakes: () -> Unit,
    onReviewAnswers: () -> Unit,
    onNewQuiz: () -> Unit,
    onDismiss: () -> Unit,
    modifier: Modifier = Modifier,
    difficultyLabel: String = QuizAnalyticsCalculator.Difficulty.INTERMEDIATE.label,
) {
    val heroColor = when (summary.tier) {
        QuizAnalyticsCalculator.ScoreTier.LOW -> QuizTokens.heroLow
        QuizAnalyticsCalculator.ScoreTier.MID -> QuizTokens.heroMid
        QuizAnalyticsCalculator.ScoreTier.HIGH -> QuizTokens.heroHigh
    }
    // Animated donut sweep (fast-out-slow-in tween per the plan).
    val targetFraction = if (summary.total == 0) 0f else summary.correctCount.toFloat() / summary.total
    val animatedFraction by animateFloatAsState(
        targetValue = targetFraction,
        animationSpec = tween(durationMillis = 900),
        label = "scoreDonut",
    )

    Box(
        modifier = modifier
            .fillMaxSize()
            .background(QuizTokens.modalScrim)
            .blur(14.dp),
        contentAlignment = Alignment.Center,
    ) {
        Surface(
            shape = RoundedCornerShape(QuizTokens.cardCorner),
            color = QuizTokens.neutralSurface,
            modifier = Modifier
                .fillMaxWidth(0.92f)
                .verticalScroll(rememberScrollState()),
        ) {
            Column(
                modifier = Modifier.padding(22.dp),
                verticalArrangement = Arrangement.spacedBy(16.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                // ── Hero header ──
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    Icon(Icons.Filled.School, contentDescription = null, tint = heroColor, modifier = Modifier.size(30.dp))
                    Text(
                        text = summary.tier.headline,
                        style = MaterialTheme.typography.headlineSmall,
                        fontWeight = FontWeight.Bold,
                        color = heroColor,
                    )
                }

                // ── Donut gauge ──
                Box(contentAlignment = Alignment.Center, modifier = Modifier.size(120.dp)) {
                    androidx.compose.foundation.Canvas(modifier = Modifier.size(120.dp)) {
                        drawCircle(
                            color = heroColor.copy(alpha = 0.15f),
                            style = androidx.compose.ui.graphics.drawscope.Stroke(width = 12.dp.value),
                        )
                        drawArc(
                            color = heroColor,
                            startAngle = -90f,
                            sweepAngle = animatedFraction * 360f,
                            useCenter = false,
                            style = androidx.compose.ui.graphics.drawscope.Stroke(width = 12.dp.value, cap = StrokeCap.Round),
                        )
                    }
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Text(
                            text = "${(targetFraction * 100).toInt()}%",
                            style = MaterialTheme.typography.headlineMedium,
                            fontWeight = FontWeight.Bold,
                            color = heroColor,
                        )
                        Text(
                            text = "${summary.correctCount}/${summary.total}",
                            style = MaterialTheme.typography.labelMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                }

                // ── 3-column summary row ──
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceEvenly) {
                    SummaryStat("✓ Correct", summary.correctCount.toString(), QuizTokens.correct)
                    SummaryStat("✕ Wrong", summary.wrongCount.toString(), QuizTokens.wrong)
                    SummaryStat("⏱ Time", formatDuration(summary.totalSeconds), MaterialTheme.colorScheme.onSurface)
                }

                // ── 2×2 Detailed Analytics (labels never wrap) ──
                Surface(
                    shape = RoundedCornerShape(QuizTokens.optionCorner),
                    color = QuizTokens.neutralSurfaceAlt,
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Text(
                            text = "Detailed Analytics",
                            style = MaterialTheme.typography.labelLarge,
                            fontWeight = FontWeight.Bold,
                            color = MaterialTheme.colorScheme.onSurface,
                        )
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                            MetricCell("Time Taken", formatDuration(summary.totalSeconds), Modifier.weight(1f))
                            MetricCell(
                                "Points Earned",
                                "${summary.pointsEarned}/${summary.maxPoints}",
                                Modifier.weight(1f),
                            )
                        }
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                            MetricCell("Difficulty", difficultyLabel, Modifier.weight(1f))
                            MetricCell("Avg. Time/Q", formatAvg(summary.avgSecondsPerQuestion), Modifier.weight(1f))
                        }
                    }
                }

                // ── Dynamic primary CTA ──
                if (summary.mistakeIndices.isNotEmpty()) {
                    Button(onClick = onFixMistakes, modifier = Modifier.fillMaxWidth()) {
                        Text("🔧 Fix ${summary.mistakeIndices.size} mistakes")
                    }
                } else {
                    Button(onClick = onNewQuiz, modifier = Modifier.fillMaxWidth()) {
                        Text("New Quiz")
                    }
                }
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceEvenly) {
                    TextButton(onClick = onReviewAnswers) { Text("Review Answers") }
                    TextButton(onClick = onDismiss) { Text("Done") }
                }
            }
        }
    }
}

@Composable
private fun SummaryStat(label: String, value: String, color: Color) {
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Text(
            text = value,
            style = MaterialTheme.typography.titleLarge,
            fontWeight = FontWeight.Bold,
            color = color,
            maxLines = 1,
        )
        Text(
            text = label,
            style = MaterialTheme.typography.labelSmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            maxLines = 1,
            textAlign = TextAlign.Center,
        )
    }
}

@Composable
private fun MetricCell(label: String, value: String, modifier: Modifier = Modifier) {
    Column(
        modifier = modifier
            .clip(RoundedCornerShape(10.dp))
            .background(QuizTokens.neutralSurface)
            .padding(10.dp),
    ) {
        Text(
            text = label,
            style = MaterialTheme.typography.labelSmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            maxLines = 1,
            softWrap = false,
        )
        Text(
            text = value,
            style = MaterialTheme.typography.bodyMedium,
            fontWeight = FontWeight.Bold,
            color = MaterialTheme.colorScheme.onSurface,
            maxLines = 1,
            softWrap = false,
        )
    }
}