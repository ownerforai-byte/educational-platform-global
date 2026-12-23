package com.ravikisan.platform.compose.ui.components.common

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.ErrorOutline
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material.icons.rounded.WarningAmber
import androidx.compose.material.icons.rounded.WifiOff
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.window.Popup
import androidx.compose.runtime.*
import kotlinx.coroutines.delay
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ravikisan.platform.compose.core.error.AppErrorBus
import com.ravikisan.platform.compose.core.error.AppErrorKind
import com.ravikisan.platform.compose.core.network.LiveConnectionObserver

private val ErrorBannerRed = Color(0xFFDC2626)
private val ErrorPillFill = Color.White.copy(alpha = 0.22f)
private val ErrorPillBorder = Color.White.copy(alpha = 0.34f)

/**
 * Sticky global red error banner matching the reference screenshots:
 * renders automatically over EVERY screen when the device is offline OR
 * when [AppErrorBus] receives a network / HTTP error.
 */
@Composable
fun GlobalErrorBanner(
    onOpenDownloads: () -> Unit,
    onRetry: () -> Unit,

    modifier: Modifier = Modifier,
) {
    val conn by LiveConnectionObserver.state.collectAsState()
    val errorEvent by AppErrorBus.currentError.collectAsState()
    var epoch by remember { mutableIntStateOf(conn.reconnectEpoch) }
    var recovered by remember { mutableStateOf(false) }
    var retrying by remember { mutableStateOf(false) }
    LaunchedEffect(conn.isOnline, conn.reconnectEpoch) {
        recovered = false
        if (conn.isOnline && epoch != conn.reconnectEpoch) {
            epoch = conn.reconnectEpoch
            retrying = false
            AppErrorBus.clearTransientOnSuccess()
            recovered = true
            onRetry()
            delay(2500)
            recovered = false
        }
    }
    LaunchedEffect(conn.awaitingValidation) {
        if (conn.awaitingValidation) retrying = true
    }
    LaunchedEffect(retrying) {
        if (retrying) {
            LiveConnectionObserver.refresh()
            delay(1400)
            LiveConnectionObserver.refresh()
            retrying = false
        }
    }
    val showOffline = !conn.isOnline
    val rawError = errorEvent
    // Owner request 2026-12-14: "Session expired" no longer uses the sticky
    // red bar with buttons. It is a small toast that disappears after 2 s.
    val sessionExpired = !showOffline && rawError?.kind == AppErrorKind.SESSION_EXPIRED
    LaunchedEffect(rawError) {
        if (sessionExpired) {
            delay(2000)
            if (AppErrorBus.currentError.value?.timestampMs == rawError?.timestampMs) AppErrorBus.clear()
        }
    }
    val activeError = if (sessionExpired) null else rawError
    val checking = retrying && showOffline
    val restored = recovered && activeError == null && !showOffline && !sessionExpired
    val visible = showOffline || activeError != null || checking || restored || sessionExpired
    val title = when {
        sessionExpired -> rawError?.title ?: "Session expired"
        restored -> "Back online"
        checking -> "Reconnecting…"
        showOffline -> "No internet connection"
        else -> activeError?.title.orEmpty()
    }
    val iconTint = when {
        restored -> Color(0xFF4ADE80)
        checking -> Color(0xFF49C4F0)
        else -> Color(0xFFF59E0B)
    }

    if (visible) {
        Popup(
            alignment = Alignment.TopCenter,
            onDismissRequest = { if (!showOffline) AppErrorBus.clear() },
        ) {
            Surface(
                shape = RoundedCornerShape(28.dp),
                color = Color(0xFF14252F),
                contentColor = Color.White,
                shadowElevation = 6.dp,
                modifier = modifier
                    .statusBarsPadding()
                    .padding(horizontal = 14.dp, vertical = 10.dp)
                    .widthIn(max = 520.dp),
                onClick = { if (!showOffline) AppErrorBus.clear() },
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    Box(
                        modifier = Modifier
                            .size(28.dp)
                            .clip(CircleShape)
                            .background(iconTint.copy(alpha = 0.16f)),
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(
                            imageVector = when {
                                restored -> Icons.Rounded.Check
                                checking -> Icons.Rounded.Refresh
                                showOffline -> Icons.Rounded.WifiOff
                                else -> Icons.Rounded.WarningAmber
                            },
                            contentDescription = null,
                            tint = iconTint,
                            modifier = Modifier.size(16.dp),
                        )
                    }
                    Text(
                        text = title,
                        color = Color.White,
                        style = MaterialTheme.typography.bodySmall.copy(
                            fontWeight = FontWeight.SemiBold,
                        ),
                        maxLines = 2,
                        overflow = TextOverflow.Ellipsis,
                    )
                    if (!sessionExpired && !restored && !checking) {
                        TextButton(
                            onClick = {
                                if (showOffline) retrying = true
                                else {
                                    AppErrorBus.triggerRetry()
                                    onRetry()
                                }
                            },
                        ) {
                            Text("Retry", color = Color(0xFF80D9FF), style = MaterialTheme.typography.labelMedium)
                        }
                        if (showOffline) {
                            TextButton(onClick = onOpenDownloads) {
                                Text("Offline", color = Color(0xFF80D9FF), style = MaterialTheme.typography.labelMedium)
                            }
                        }
                    }
                }
            }
        }
    }
}

/**
 * Reusable inline elevated error card styled identically across every screen.
 */
@Composable
fun RnErrorStateCard(
    title: String,
    message: String,
    onRetry: (() -> Unit)? = null,
    onOpenDownloads: (() -> Unit)? = null,
    modifier: Modifier = Modifier,
) {
    Surface(
        modifier = modifier.fillMaxWidth(),
        shape = RoundedCornerShape(16.dp),
        color = Color(0xFFFEF2F2),
        border = BorderStroke(1.dp, Color(0xFFFECACA)),
        shadowElevation = 1.dp,
    ) {
        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                Icon(
                    imageVector = Icons.Rounded.ErrorOutline,
                    contentDescription = null,
                    tint = ErrorBannerRed,
                    modifier = Modifier.size(20.dp),
                )
                Text(
                    text = title,
                    style = MaterialTheme.typography.titleSmall,
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFF991B1B),
                )
            }
            Text(
                text = message,
                style = MaterialTheme.typography.bodySmall,
                color = Color(0xFF7F1D1D),
            )
            if (onRetry != null || onOpenDownloads != null) {
                Spacer(Modifier.height(2.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    if (onRetry != null) {
                        Button(
                            onClick = onRetry,
                            shape = RoundedCornerShape(12.dp),
                            colors = ButtonDefaults.buttonColors(containerColor = ErrorBannerRed),
                        ) {
                            Icon(Icons.Rounded.Refresh, contentDescription = null, modifier = Modifier.size(16.dp))
                            Spacer(Modifier.width(6.dp))
                            Text("Retry", fontWeight = FontWeight.Bold)
                        }
                    }
                    if (onOpenDownloads != null) {
                        OutlinedButton(
                            onClick = onOpenDownloads,
                            shape = RoundedCornerShape(12.dp),
                            border = BorderStroke(1.dp, Color(0xFFF87171)),
                            colors = ButtonDefaults.outlinedButtonColors(contentColor = Color(0xFF991B1B)),
                        ) {
                            Text("Downloads", fontWeight = FontWeight.SemiBold)
                        }
                    }
                }
            }
        }
    }
}
