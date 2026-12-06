package com.ravikisan.platform.compose.ui.components.auth

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Check
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.ravikisan.platform.compose.ui.theme.RnAccent

/**
 * Signup password meter, mirroring the web `password-strength.tsx`:
 * three checks (length, mixed case, number & symbol) drive three segment
 * bars and a Weak / Good / Strong label. Hidden until something is typed.
 */
private data class StrengthCheck(val met: Boolean, val label: String)

@Composable
fun PasswordStrength(password: String, modifier: Modifier = Modifier) {
    if (password.isEmpty()) return

    val checks = listOf(
        StrengthCheck(password.length >= 8, "8+ characters"),
        StrengthCheck(password.any { it.isLowerCase() } && password.any { it.isUpperCase() }, "Upper & lowercase"),
        StrengthCheck(password.any { it.isDigit() } && password.any { !it.isLetterOrDigit() }, "Number & symbol"),
    )
    val score = checks.count { it.met }
    val label = when {
        score <= 1 -> "Weak"
        score == 2 -> "Good"
        else -> "Strong"
    }
    val activeColor = when (score) {
        3 -> RnAccent.emerald
        2 -> RnAccent.amber
        else -> MaterialTheme.colorScheme.error
    }

    Column(modifier = modifier.fillMaxWidth()) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Row(
                modifier = Modifier.weight(1f),
                horizontalArrangement = Arrangement.spacedBy(6.dp),
            ) {
                repeat(3) { index ->
                    androidx.compose.foundation.layout.Box(
                        Modifier
                            .weight(1f)
                            .height(4.dp)
                            .background(
                                color = if (index < score) activeColor else MaterialTheme.colorScheme.outlineVariant,
                                shape = RoundedCornerShape(2.dp),
                            ),
                    )
                }
            }
            Text(
                text = label,
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                modifier = Modifier.padding(start = 12.dp),
            )
        }
        Row(
            modifier = Modifier.padding(top = 8.dp),
            horizontalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            checks.forEach { check ->
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(
                        Icons.Filled.Check,
                        contentDescription = if (check.met) "Met: ${check.label}" else "Not met: ${check.label}",
                        modifier = Modifier.size(12.dp),
                        tint = if (check.met) RnAccent.emerald else MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = 0.3f),
                    )
                    Text(
                        text = check.label,
                        style = MaterialTheme.typography.labelSmall,
                        color = if (check.met) RnAccent.emerald else MaterialTheme.colorScheme.onSurfaceVariant,
                        modifier = Modifier.padding(start = 4.dp),
                    )
                }
            }
        }
    }
}
