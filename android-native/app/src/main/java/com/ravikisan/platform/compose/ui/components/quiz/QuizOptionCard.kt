package com.ravikisan.platform.compose.ui.components.quiz

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.Close
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedCard
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.ravikisan.platform.compose.ui.components.reader.MathText

/** Visual state of one answer option. */
enum class OptionState { NEUTRAL, SELECTED, CORRECT, WRONG }

/**
 * Interactive answer option card — plan Aspect 1/2, component 4 of 7.
 *
 * Four states, each paired with an icon AND a label so colour is never the
 * only signal: neutral, selected (teal), correct (emerald ✓), wrong (coral ✕).
 * LaTeX renders through `MathText` in both the option label and the
 * per-option `optionAnalysis` panel, matching the stem renderer.
 *
 * The "Ask Veer about this question" handoff is exposed as [onAskVeer]; the
 * surface decides whether to open chat or the page agent.
 */
@Composable
fun QuizOptionCard(
    optionLabel: String,
    optionText: String,
    state: OptionState,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    optionAnalysis: String? = null,
    showAnalysis: Boolean = false,
    onAskVeer: (() -> Unit)? = null,
) {
    val (border, surface, icon, iconTint) = when (state) {
        OptionState.NEUTRAL -> Quad(
            MaterialTheme.colorScheme.outlineVariant,
            QuizTokens.neutralSurface,
            null,
            MaterialTheme.colorScheme.onSurfaceVariant,
        )
        OptionState.SELECTED -> Quad(
            QuizTokens.headerTeal,
            QuizTokens.neutralSurfaceAlt,
            null,
            QuizTokens.headerTeal,
        )
        OptionState.CORRECT -> Quad(
            QuizTokens.correct,
            QuizTokens.correctSurface,
            Icons.Filled.Check,
            QuizTokens.correct,
        )
        OptionState.WRONG -> Quad(
            QuizTokens.wrong,
            QuizTokens.wrongSurface,
            Icons.Filled.Close,
            QuizTokens.wrong,
        )
    }

    OutlinedCard(
        onClick = onClick,
        modifier = modifier.fillMaxWidth(),
        shape = RoundedCornerShape(QuizTokens.optionCorner),
        border = BorderStroke(if (state == OptionState.NEUTRAL) 1.dp else 1.5.dp, border),
        colors = androidx.compose.material3.CardDefaults.outlinedCardColors(
            containerColor = surface,
            contentColor = MaterialTheme.colorScheme.onSurface,
        ),
    ) {
        Column(
            modifier = Modifier.padding(horizontal = 16.dp, vertical = 12.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                if (icon != null) {
                    Icon(icon, contentDescription = state.label(), tint = iconTint)
                }
                Text(
                    text = optionLabel,
                    style = MaterialTheme.typography.labelLarge,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
                MathText(
                    text = optionText,
                    style = MaterialTheme.typography.bodyLarge,
                    color = MaterialTheme.colorScheme.onSurface,
                    modifier = Modifier.weight(1f),
                )
            }

            if (showAnalysis && !optionAnalysis.isNullOrBlank()) {
                Surface(
                    shape = RoundedCornerShape(10.dp),
                    color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.5f),
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    MathText(
                        text = optionAnalysis,
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        modifier = Modifier.padding(10.dp),
                    )
                }
            }

            if (onAskVeer != null) {
                TextButton(onClick = onAskVeer, modifier = Modifier.align(Alignment.End)) {
                    Text("Ask Veer about this question", style = MaterialTheme.typography.labelMedium)
                }
            }
        }
    }
}

private data class Quad<A, B, C, D>(val a: A, val b: B, val c: C, val d: D)

private fun OptionState.label(): String = when (this) {
    OptionState.NEUTRAL -> "option"
    OptionState.SELECTED -> "selected option"
    OptionState.CORRECT -> "correct answer"
    OptionState.WRONG -> "your wrong answer"
}