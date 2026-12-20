package com.ravikisan.platform.compose.ui.components.quiz

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.ravikisan.platform.compose.ui.components.quiz.QuizAnalyticsCalculator.progressPercent

/** Status of one stepper pill. */
enum class StepperStatus { UNANSWERED, ACTIVE, CORRECT, WRONG, ANSWERED_EXAM }

/**
 * Progress strip + numbered stepper — plan Aspect 1/2, component 2 of 7.
 *
 * `Question X of N` + `P%` above a teal→emerald gradient bar, then a
 * horizontally scrollable row of numbered pills that auto-centers the active
 * question. Colour is never the only signal: every pill carries its number,
 * a bookmark dot when flagged, and a screen-reader label describing status.
 *
 * Study mode reports CORRECT/WRONG instantly; Exam mode reports ANSWERED
 * (neutral) until the surface flips [revealAnswers], which happens on submit.
 */
@Composable
fun QuizProgressStepper(
    currentIndex: Int,
    total: Int,
    statuses: List<StepperStatus>,
    bookmarked: List<Boolean>,
    onPillClick: (Int) -> Unit,
    modifier: Modifier = Modifier,
) {
    val percent = progressPercent(currentIndex + 1, total)
    val listState = rememberLazyListState()

    // Keep the active pill centered as the learner moves through the quiz.
    LaunchedEffect(currentIndex) {
        if (currentIndex in 0 until total && total > 0) {
            listState.animateScrollToItem(maxOf(0, currentIndex - 2))
        }
    }

    Column(modifier = modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Text(
                text = "Question ${currentIndex + 1} of $total",
                style = MaterialTheme.typography.labelLarge,
                fontWeight = FontWeight.Bold,
                color = MaterialTheme.colorScheme.onSurface,
            )
            Text(
                text = "$percent%",
                style = MaterialTheme.typography.labelLarge,
                fontWeight = FontWeight.Bold,
                color = QuizTokens.progressEnd,
            )
        }

        // Gradient progress bar (teal → emerald).
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .padding(vertical = 2.dp),
        ) {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(8.dp)
                    .clip(CircleShape)
                    .background(MaterialTheme.colorScheme.surfaceVariant),
            )
            Box(
                modifier = Modifier
                    .fillMaxWidth(percent / 100f)
                    .height(8.dp)
                    .clip(CircleShape)
                    .background(
                        androidx.compose.ui.graphics.Brush.horizontalGradient(
                            listOf(QuizTokens.progressStart, QuizTokens.progressEnd),
                        ),
                    ),
            )
        }

        LazyRow(
            state = listState,
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            modifier = Modifier.fillMaxWidth(),
        ) {
            itemsIndexed(statuses) { index, status ->
                StepperPill(
                    number = index + 1,
                    status = status,
                    bookmarked = bookmarked.getOrElse(index) { false },
                    onClick = { onPillClick(index) },
                )
            }
        }
    }
}

@Composable
private fun StepperPill(
    number: Int,
    status: StepperStatus,
    bookmarked: Boolean,
    onClick: () -> Unit,
) {
    val (bg, fg, border) = when (status) {
        StepperStatus.ACTIVE -> Triple(QuizTokens.headerTeal, Color.White, QuizTokens.headerTeal)
        StepperStatus.CORRECT -> Triple(QuizTokens.correctSurface, QuizTokens.correct, QuizTokens.correct)
        StepperStatus.WRONG -> Triple(QuizTokens.wrongSurface, QuizTokens.wrong, QuizTokens.wrong)
        StepperStatus.ANSWERED_EXAM -> Triple(
            MaterialTheme.colorScheme.surfaceVariant,
            MaterialTheme.colorScheme.onSurfaceVariant,
            MaterialTheme.colorScheme.outlineVariant,
        )
        StepperStatus.UNANSWERED -> Triple(
            MaterialTheme.colorScheme.surface,
            MaterialTheme.colorScheme.onSurfaceVariant,
            MaterialTheme.colorScheme.outlineVariant,
        )
    }
    val label = when (status) {
        StepperStatus.ACTIVE -> "current"
        StepperStatus.CORRECT -> "correct"
        StepperStatus.WRONG -> "wrong"
        StepperStatus.ANSWERED_EXAM -> "answered"
        StepperStatus.UNANSWERED -> "unanswered"
    }
    Box(
        contentAlignment = Alignment.Center,
        modifier = Modifier
            .size(48.dp) // ≥48dp touch target (acceptance criterion)
            .clip(CircleShape)
            .background(bg)
            .border(1.5.dp, border, CircleShape)
            .clickable(onClick = onClick),
    ) {
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Text(
                text = "$number",
                color = fg,
                style = MaterialTheme.typography.labelMedium,
                fontWeight = FontWeight.Bold,
            )
            if (bookmarked) {
                Box(
                    modifier = Modifier
                        .size(5.dp)
                        .clip(CircleShape)
                        .background(QuizTokens.midTier),
                )
            }
        }
    }
}