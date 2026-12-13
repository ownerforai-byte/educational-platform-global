package com.ravikisan.platform.compose.ui.components.auth

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Info
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.unit.dp

/**
 * Styled form feedback, mirroring the web `auth-feedback.tsx`: an animated
 * rounded alert box with an icon and a tone (error / success / info) instead
 * of a bare colored line of text.
 */
enum class AuthFeedbackTone { ERROR, SUCCESS, INFO }

@Composable
fun AuthFeedback(
    message: String?,
    modifier: Modifier = Modifier,
    tone: AuthFeedbackTone = AuthFeedbackTone.ERROR,
    details: String? = null,
) {
    AnimatedVisibility(
        visible = !message.isNullOrBlank(),
        enter = fadeIn() + expandVertically(),
        exit = fadeOut() + shrinkVertically(),
        modifier = modifier,
    ) {
        val palette = com.ravikisan.platform.compose.ui.theme.LocalRnPalette.current
        val accent = when (tone) {
            AuthFeedbackTone.ERROR -> MaterialTheme.colorScheme.error
            AuthFeedbackTone.SUCCESS -> MaterialTheme.colorScheme.primary
            AuthFeedbackTone.INFO -> MaterialTheme.colorScheme.primary
        }
        val icon = when (tone) {
            AuthFeedbackTone.ERROR -> Icons.Filled.Warning
            AuthFeedbackTone.SUCCESS -> Icons.Filled.CheckCircle
            AuthFeedbackTone.INFO -> Icons.Filled.Info
        }
        Row(
            Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(16.dp))
                .background(
                    if (tone == AuthFeedbackTone.ERROR) accent.copy(alpha = 0.14f)
                    else palette.cardFill,
                )
                .border(1.dp, accent.copy(alpha = 0.45f), RoundedCornerShape(16.dp))
                .padding(horizontal = 16.dp, vertical = 12.dp),
            horizontalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Icon(icon, contentDescription = null, tint = accent, modifier = Modifier.size(18.dp))
            Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                Text(
                    message.orEmpty(),
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurface,
                )
                details?.takeIf { it.isNotBlank() }?.let {
                    Text(
                        it,
                        style = MaterialTheme.typography.labelSmall.copy(fontFamily = FontFamily.Monospace),
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }
        }
    }
}
