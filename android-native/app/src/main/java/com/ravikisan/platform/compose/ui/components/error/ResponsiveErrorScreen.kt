package com.ravikisan.platform.compose.ui.components.error

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CloudOff
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.ErrorOutline
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.Info
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.WifiOff
import androidx.compose.material.icons.outlined.ArrowBack
import androidx.compose.material3.Button
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp

/**
 * Error types with contextual messages and icons.
 */
enum class ErrorType {
    NETWORK,      // No internet connection
    AUTH,         // Session expired / unauthorized
    NOT_FOUND,    // Content not found
    SERVER,       // Server error (5xx)
    GENERIC;      // Something went wrong

    val icon: ImageVector
        get() = when (this) {
            NETWORK -> Icons.Default.WifiOff
            AUTH -> Icons.Default.Lock
            NOT_FOUND -> Icons.Default.Search
            SERVER -> Icons.Default.CloudOff
            GENERIC -> Icons.Default.ErrorOutline
        }

    val title: String
        get() = when (this) {
            NETWORK -> "No Internet Connection"
            AUTH -> "Session Expired"
            NOT_FOUND -> "Not Found"
            SERVER -> "Server Error"
            GENERIC -> "Something Went Wrong"
        }

    val description: String
        get() = when (this) {
            NETWORK -> "Please check your internet connection and try again."
            AUTH -> "Your session has expired. Please sign in again to continue."
            NOT_FOUND -> "The content you're looking for doesn't exist or has been removed."
            SERVER -> "We're having trouble connecting to our servers. Please try again later."
            GENERIC -> "An unexpected error occurred. Please try again."
        }
}

/**
 * Responsive error screen with contextual actions.
 */
@Composable
fun ResponsiveErrorScreen(
    errorType: ErrorType,
    onRetry: (() -> Unit)? = null,
    onGoBack: (() -> Unit)? = null,
    onGoHome: (() -> Unit)? = null,
    onRefresh: (() -> Unit)? = null,
    customMessage: String? = null,
    modifier: Modifier = Modifier,
) {
    Column(
        modifier = modifier
            .fillMaxSize()
            .padding(24.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center,
    ) {
        Icon(
            imageVector = errorType.icon,
            contentDescription = null,
            modifier = Modifier.size(64.dp),
            tint = MaterialTheme.colorScheme.error.copy(alpha = 0.7f),
        )

        Spacer(Modifier.height(16.dp))

        Text(
            text = errorType.title,
            style = MaterialTheme.typography.titleLarge,
            color = MaterialTheme.colorScheme.onSurface,
            textAlign = TextAlign.Center,
        )

        Spacer(Modifier.height(8.dp))

        Text(
            text = customMessage ?: errorType.description,
            style = MaterialTheme.typography.bodyMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            textAlign = TextAlign.Center,
        )

        Spacer(Modifier.height(24.dp))

        if (onRetry != null) {
            Button(onClick = onRetry) {
                Icon(Icons.Default.Refresh, contentDescription = null, modifier = Modifier.size(18.dp))
                Spacer(Modifier.size(8.dp))
                Text("Retry")
            }
        } else if (onRefresh != null) {
            Button(onClick = onRefresh) {
                Icon(Icons.Default.Refresh, contentDescription = null, modifier = Modifier.size(18.dp))
                Spacer(Modifier.size(8.dp))
                Text("Refresh")
            }
        }

        Spacer(Modifier.height(12.dp))

        Row(
            horizontalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            if (onGoBack != null) {
                OutlinedButton(onClick = onGoBack) {
                    Icon(Icons.Outlined.ArrowBack, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(Modifier.size(8.dp))
                    Text("Go Back")
                }
            }

            if (onGoHome != null) {
                OutlinedButton(onClick = onGoHome) {
                    Icon(Icons.Default.Home, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(Modifier.size(8.dp))
                    Text("Go Home")
                }
            }
        }

        if (errorType == ErrorType.AUTH) {
            Spacer(Modifier.height(16.dp))
            Text(
                text = "You'll need to sign in again to continue.",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
    }
}

/**
 * Compact error banner for inline errors.
 */
@Composable
fun ErrorBanner(
    message: String,
    onRetry: (() -> Unit)? = null,
    onDismiss: (() -> Unit)? = null,
    modifier: Modifier = Modifier,
) {
    androidx.compose.material3.Surface(
        modifier = modifier,
        color = MaterialTheme.colorScheme.errorContainer,
        shape = MaterialTheme.shapes.small,
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 16.dp, vertical = 12.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Icon(
                Icons.Default.Info,
                contentDescription = null,
                tint = MaterialTheme.colorScheme.onErrorContainer,
            )
            Spacer(Modifier.size(12.dp))
            Text(
                text = message,
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onErrorContainer,
                modifier = Modifier.weight(1f),
            )
            if (onRetry != null) {
                TextButton(onClick = onRetry) {
                    Text("Retry", color = MaterialTheme.colorScheme.onErrorContainer)
                }
            }
            if (onDismiss != null) {
                IconButton(onClick = onDismiss) {
                    Icon(
                        Icons.Default.Close,
                        contentDescription = "Dismiss",
                        tint = MaterialTheme.colorScheme.onErrorContainer,
                    )
                }
            }
        }
    }
}
