package com.ravikisan.platform.compose.ui.components.quiz

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Pause
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.ravikisan.platform.compose.ui.components.quiz.QuizAnalyticsCalculator.isUrgent
import java.util.Locale
import kotlin.math.max

/**
 * Active runner top bar — plan Aspect 1/2, component 1 of 7.
 *
 * Deep-teal bar: `✕` close (caller supplies the exit-confirmation dialog via
 * [onCloseRequest]), the quiz title, and a `⏸` pause button plus a live
 * countdown pill with an embedded radial progress ring. The pill turns
 * coral-red and pulses-free (motion lives in the overlay) when time is
 * urgent (<60s or <15% of the budget).
 *
 * Shared by Practice runner, Veer AI Quiz Studio and Mock Exams; the surface
 * decides what close/pause DO, this only renders and reports intent.
 */
@Composable
fun QuizHeaderBar(
    title: String,
    remainingMs: Long,
    totalMs: Long,
    onCloseRequest: () -> Unit,
    onPauseRequest: () -> Unit,
    modifier: Modifier = Modifier,
    showTimer: Boolean = true,
    isPaused: Boolean = false,
) {
    val teal = QuizTokens.headerTeal
    val urgent = showTimer && isUrgent(remainingMs, totalMs)
    val pillColor = if (urgent) QuizTokens.wrong else Color.White

    Row(
        modifier = modifier
            .fillMaxWidth()
            .padding(horizontal = 8.dp, vertical = 10.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        IconButton(onClick = onCloseRequest) {
            Icon(
                Icons.Filled.Close,
                contentDescription = "Close quiz",
                tint = Color.White,
            )
        }
        Text(
            text = title,
            color = Color.White,
            style = MaterialTheme.typography.titleMedium,
            fontWeight = FontWeight.Bold,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
            modifier = Modifier.weight(1f),
        )
        if (showTimer) {
            TimerPill(
                remainingMs = remainingMs,
                totalMs = totalMs,
                urgent = urgent,
                pillColor = pillColor,
                isPaused = isPaused,
            )
        }
        IconButton(onClick = onPauseRequest) {
            Icon(
                Icons.Filled.Pause,
                contentDescription = if (isPaused) "Resume quiz" else "Pause quiz",
                tint = Color.White,
            )
        }
    }
}

/**
 * `🕐 MM:SS` pill with a radial ring that shrinks with the remaining
 * fraction. Ring and text turn coral-red together when [urgent].
 */
@Composable
private fun TimerPill(
    remainingMs: Long,
    totalMs: Long,
    urgent: Boolean,
    pillColor: Color,
    isPaused: Boolean,
) {
    val fraction = if (totalMs <= 0) 0f else (max(0L, remainingMs).toFloat() / totalMs).coerceIn(0f, 1f)
    Row(
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(6.dp),
        modifier = Modifier.padding(end = 4.dp),
    ) {
        Box(contentAlignment = Alignment.Center) {
            CircularProgressIndicator(
                progress = { 1f },
                modifier = Modifier.size(34.dp),
                color = pillColor.copy(alpha = 0.18f),
                strokeWidth = 3.dp,
            )
            CircularProgressIndicator(
                progress = { fraction },
                modifier = Modifier.size(34.dp),
                color = pillColor,
                strokeWidth = 3.dp,
            )
        }
        Text(
            text = if (isPaused) "⏸ ${formatClock(remainingMs)}" else formatClock(remainingMs),
            color = pillColor,
            style = MaterialTheme.typography.labelLarge,
            fontWeight = FontWeight.Bold,
            maxLines = 1,
        )
    }
}

/** `MM:SS`, or `H:MM:SS` past an hour. Pure so tests can pin it. */
fun formatClock(remainingMs: Long): String {
    val totalSeconds = max(0L, remainingMs) / 1000
    val hours = totalSeconds / 3600
    val minutes = (totalSeconds % 3600) / 60
    val seconds = totalSeconds % 60
    return if (hours > 0) String.format(Locale.US, "%d:%02d:%02d", hours, minutes, seconds)
    else String.format(Locale.US, "%02d:%02d", minutes, seconds)
}