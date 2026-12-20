package com.ravikisan.platform.compose.ui.components.quiz

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Button
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp

/**
 * Sticky bottom navigation bar — plan Aspect 1/2, component 7 of 7.
 *
 * `X / N answered` counter with an outlined `← Back` and a solid teal
 * `→ Next` / `Finish`. The surface decides whether the right button advances
 * or submits; this only renders and reports intent.
 */
@Composable
fun QuizBottomNavBar(
    answeredCount: Int,
    total: Int,
    canGoBack: Boolean,
    isLastQuestion: Boolean,
    onBack: () -> Unit,
    onNext: () -> Unit,
    modifier: Modifier = Modifier,
) {
    Row(
        modifier = modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 12.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Text(
            text = "$answeredCount / $total answered",
            style = MaterialTheme.typography.labelMedium,
            fontWeight = FontWeight.Bold,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            modifier = Modifier.weight(1f),
        )
        OutlinedButton(onClick = onBack, enabled = canGoBack) {
            Text("← Back")
        }
        Button(onClick = onNext) {
            Text(if (isLastQuestion) "Finish" else "→ Next")
        }
    }
}