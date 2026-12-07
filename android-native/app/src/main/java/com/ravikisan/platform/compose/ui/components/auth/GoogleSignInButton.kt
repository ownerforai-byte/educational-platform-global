package com.ravikisan.platform.compose.ui.components.auth

import androidx.compose.foundation.border
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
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
import com.ravikisan.platform.compose.ui.components.common.CalmSpinner
import com.ravikisan.platform.compose.ui.theme.RnShapes
import com.ravikisan.platform.compose.ui.theme.RnTheme

/**
 * A Google Sign-In button following Google's brand guidelines.
 *
 * White background with colored Google "G" logo and "Continue with Google" text.
 * Matches the existing auth UI style in the app.
 *
 * @param onClick Callback invoked when the button is clicked
 * @param enabled Whether the button is enabled (defaults to true)
 * @param loading Whether to show a loading indicator instead of the Google logo
 * @param modifier Optional modifier for custom styling
 */
@Composable
fun GoogleSignInButton(
    onClick: () -> Unit,
    enabled: Boolean = true,
    loading: Boolean = false,
    modifier: Modifier = Modifier,
) {
    val isDark = isSystemInDarkTheme()
    
    // Button colors - white in light mode, dark surface in dark mode
    val containerColor = if (isDark) {
        MaterialTheme.colorScheme.surfaceVariant
    } else {
        Color.White
    }
    
    val contentColor = if (isDark) {
        MaterialTheme.colorScheme.onSurface
    } else {
        Color(0xFF1F1F1F) // Google's recommended text color
    }
    
    val borderColor = if (isDark) {
        MaterialTheme.colorScheme.outline
    } else {
        Color(0xFFDADCE0) // Google's recommended border color
    }
    
    Surface(
        onClick = onClick,
        enabled = enabled && !loading,
        shape = RnShapes.lg,
        color = containerColor,
        contentColor = contentColor,
        modifier = modifier
            .clip(RnShapes.lg)
            .border(
                width = 1.dp,
                color = if (enabled) borderColor else borderColor.copy(alpha = 0.5f),
                shape = RnShapes.lg
            )
            .semantics { 
                contentDescription = if (loading) "Signing in with Google" else "Continue with Google"
            }
    ) {
        Row(
            horizontalArrangement = Arrangement.Center,
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier.padding(horizontal = 24.dp, vertical = 12.dp)
        ) {
            // Google "G" logo or loading indicator
            if (loading) {
                CalmSpinner(
                    size = 18.dp,
                    strokeWidth = 2.dp,
                    color = MaterialTheme.colorScheme.primary,
                    contentDescription = "Signing in with Google",
                )
            } else {
                Icon(
                    painter = painterResource(id = R.drawable.ic_google_logo),
                    contentDescription = null,
                    modifier = Modifier.size(18.dp),
                    tint = Color.Unspecified
                )
            }
            
            Spacer(Modifier.width(12.dp))
            
            Text(
                text = if (loading) "Signing in..." else "Continue with Google",
                style = MaterialTheme.typography.bodyLarge,
                fontWeight = FontWeight.Medium,
                color = if (enabled) contentColor else contentColor.copy(alpha = 0.5f)
            )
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
