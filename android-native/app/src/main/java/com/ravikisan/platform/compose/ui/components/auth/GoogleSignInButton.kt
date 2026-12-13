package com.ravikisan.platform.compose.ui.components.auth

import androidx.compose.foundation.border
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import com.ravikisan.platform.compose.R
import com.ravikisan.platform.compose.core.theme.ThemeMode
import com.ravikisan.platform.compose.ui.components.common.CalmSpinner
import com.ravikisan.platform.compose.ui.theme.LocalRnPalette
import com.ravikisan.platform.compose.ui.theme.RnTheme

/**
 * The website's Google button (`social-auth-buttons.tsx`): a full-width,
 * fully-rounded outlined pill, 52dp tall, with the multicolor G and bold
 * "Continue with Google" label. `mode` mirrors the web's login/signup wording.
 */
@Composable
fun GoogleSignInButton(
    onClick: () -> Unit,
    enabled: Boolean = true,
    loading: Boolean = false,
    modifier: Modifier = Modifier,
    mode: String = "login",
) {
    val palette = LocalRnPalette.current
    val scheme = MaterialTheme.colorScheme
    val systemDark = isSystemInDarkTheme()
    val useDarkPill = palette.mode == ThemeMode.OLED ||
        palette.mode == ThemeMode.DARK ||
        palette.mode == ThemeMode.MIDNIGHT_NAVY ||
        (palette.mode == ThemeMode.SYSTEM && systemDark)

    // White elevated Google pill on tonal & light canvases; dark elevated pill on Midnight/Slate/OLED.
    val containerColor = if (useDarkPill) {
        scheme.surfaceVariant
    } else {
        Color.White
    }

    val contentColor = if (useDarkPill) {
        scheme.onSurface
    } else {
        Color(0xFF1F1F1F) // Google's recommended text color
    }

    val borderColor = if (useDarkPill) {
        palette.cardBorder
    } else {
        Color(0xFFDADCE0) // Google's recommended border color
    }

    val actionText = if (mode == "signup") "Sign up" else "Continue"

    Surface(
        onClick = onClick,
        enabled = enabled && !loading,
        shape = CircleShape,
        color = containerColor,
        contentColor = contentColor,
        modifier = modifier
            .fillMaxWidth()
            .height(52.dp)
            .clip(CircleShape)
            .border(
                width = 1.dp,
                color = if (enabled) borderColor else borderColor.copy(alpha = 0.5f),
                shape = CircleShape,
            )
            .semantics {
                contentDescription = if (loading) "Signing in with Google" else "$actionText with Google"
            },
    ) {
        Row(
            horizontalArrangement = Arrangement.Center,
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier.fillMaxSize(),
        ) {
            if (loading) {
                CalmSpinner(
                    size = 20.dp,
                    strokeWidth = 2.dp,
                    color = MaterialTheme.colorScheme.primary,
                    contentDescription = "Signing in with Google",
                )
                Spacer(Modifier.width(10.dp))
                Text(
                    text = "Connecting securely…",
                    style = MaterialTheme.typography.bodyMedium,
                    fontWeight = FontWeight.Bold,
                    color = contentColor.copy(alpha = 0.7f),
                )
            } else {
                Icon(
                    painter = painterResource(id = R.drawable.ic_google_logo),
                    contentDescription = null,
                    modifier = Modifier.size(20.dp),
                    tint = Color.Unspecified,
                )
                Spacer(Modifier.width(10.dp))
                Text(
                    text = "$actionText with Google",
                    style = MaterialTheme.typography.bodyMedium,
                    fontWeight = FontWeight.Bold,
                    color = if (enabled) contentColor else contentColor.copy(alpha = 0.5f),
                )
            }
        }
    }
}

@Preview(name = "Light Mode", showBackground = true)
@Composable
private fun GoogleSignInButtonPreview() {
    RnTheme {
        GoogleSignInButton(
            onClick = {},
            modifier = Modifier.padding(16.dp)
        )
    }
}

@Preview(name = "Dark Mode", showBackground = true)
@Composable
private fun GoogleSignInButtonDarkPreview() {
    RnTheme(darkTheme = true) {
        GoogleSignInButton(
            onClick = {},
            modifier = Modifier.padding(16.dp)
        )
    }
}

@Preview(name = "Loading State", showBackground = true)
@Composable
private fun GoogleSignInButtonLoadingPreview() {
    RnTheme {
        GoogleSignInButton(
            onClick = {},
            loading = true,
            modifier = Modifier.padding(16.dp)
        )
    }
}

@Preview(name = "Disabled State", showBackground = true)
@Composable
private fun GoogleSignInButtonDisabledPreview() {
    RnTheme {
        GoogleSignInButton(
            onClick = {},
            enabled = false,
            modifier = Modifier.padding(16.dp)
        )
    }
}
