package com.ravikisan.platform.compose.ui.components.shell

import android.content.Intent
import android.net.Uri
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.SystemUpdate
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import com.ravikisan.platform.compose.R
import com.ravikisan.platform.compose.core.update.AndroidVersionInfo
import com.ravikisan.platform.compose.core.update.AppUpdateChecker
import com.ravikisan.platform.compose.core.update.AppUpdateStore
import kotlinx.coroutines.CancellationException

/**
 * App-level "Update available" prompt (no route/tab of its own).
 *
 * Hosted once above the NavHost in `MainActivity` — the single-activity
 * Compose host; `RnApp` is an `Application` and cannot host UI. The check
 * runs once per cold start via [LaunchedEffect] (fire-and-forget, IO,
 * fail-open — see [AppUpdateChecker]) and the dialog only appears when the
 * server reports a newer version that was not dismissed via "Later".
 *
 * Dismissal: "Later" records that versionCode ([AppUpdateStore]) so the same
 * version does not re-nag, but a newer version re-prompts. A forced update
 * (`forceUpdate=true`) overrides any earlier dismissal, hides "Later", and
 * makes the dialog non-dismissible (no back-press / outside tap).
 */
@Composable
fun AppUpdatePrompt(modifier: Modifier = Modifier) {
    val context = LocalContext.current
    val checker = remember { AppUpdateChecker() }
    var updateInfo by remember { mutableStateOf<AndroidVersionInfo?>(null) }
    var dismissedThisSession by remember { mutableStateOf(false) }

    LaunchedEffect(Unit) {
        val info = try {
            checker.checkForUpdate()
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            null
        } ?: return@LaunchedEffect
        val alreadyDismissed = !info.forceUpdate &&
            AppUpdateStore.dismissedVersionCode(context) == info.latestVersionCode
        if (!alreadyDismissed) {
            updateInfo = info
        }
    }

    val info = updateInfo
    if (info != null && !dismissedThisSession) {
        val openDownload = {
            runCatching {
                context.startActivity(
                    Intent(Intent.ACTION_VIEW, Uri.parse(info.downloadUrl.orEmpty())),
                )
            }
            if (!info.forceUpdate) dismissedThisSession = true
        }
        val dismissPrompt = {
            AppUpdateStore.dismiss(context, info.latestVersionCode)
            dismissedThisSession = true
            updateInfo = null
        }

        if (info.forceUpdate) {
            AppUpdateDialog(
                info = info,
                modifier = modifier,
                onUpdate = openDownload,
                onLater = dismissPrompt,
            )
        } else {
            AppUpdateBanner(
                info = info,
                modifier = modifier,
                onUpdate = openDownload,
                onDismiss = dismissPrompt,
            )
        }
    }
}

@Composable
private fun AppUpdateBanner(
    info: AndroidVersionInfo,
    onUpdate: () -> Unit,
    onDismiss: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val bannerBg = androidx.compose.ui.graphics.Color(0xFF0E5B84)
    AnimatedVisibility(
        visible = true,
        enter = fadeIn() + slideInVertically { -it },
        exit = fadeOut() + slideOutVertically { -it },
    ) {
        Row(
            modifier = modifier
                .fillMaxWidth()
                .background(bannerBg)
                .statusBarsPadding()
                .padding(horizontal = 14.dp, vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            Box(
                modifier = Modifier
                    .size(36.dp)
                    .clip(CircleShape)
                    .background(androidx.compose.ui.graphics.Color.White.copy(alpha = 0.16f)),
                contentAlignment = Alignment.Center,
            ) {
                Icon(
                    imageVector = Icons.Filled.SystemUpdate,
                    contentDescription = null,
                    tint = androidx.compose.ui.graphics.Color.White,
                    modifier = Modifier.size(18.dp),
                )
            }
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = "New update available! \uD83D\uDE80",
                    style = MaterialTheme.typography.titleSmall,
                    fontWeight = FontWeight.Bold,
                    color = androidx.compose.ui.graphics.Color.White,
                )
                Text(
                    text = info.message?.takeIf { it.isNotBlank() }
                        ?: "Update now for the latest features & fixes.",
                    style = MaterialTheme.typography.bodySmall,
                    color = androidx.compose.ui.graphics.Color.White.copy(alpha = 0.86f),
                )
            }
            Button(
                onClick = onUpdate,
                shape = CircleShape,
                contentPadding = PaddingValues(horizontal = 16.dp, vertical = 6.dp),
                colors = ButtonDefaults.buttonColors(
                    containerColor = androidx.compose.ui.graphics.Color.White,
                    contentColor = bannerBg,
                ),
            ) {
                Text("Update", fontWeight = FontWeight.Bold)
            }
            IconButton(onClick = onDismiss, modifier = Modifier.size(28.dp)) {
                Icon(
                    imageVector = Icons.Filled.Close,
                    contentDescription = "Dismiss update",
                    tint = androidx.compose.ui.graphics.Color.White.copy(alpha = 0.85f),
                    modifier = Modifier.size(18.dp),
                )
            }
        }
    }
}

@Composable
private fun AppUpdateDialog(
    info: AndroidVersionInfo,
    onUpdate: () -> Unit,
    onLater: () -> Unit,
    modifier: Modifier = Modifier,
) {
    Dialog(
        onDismissRequest = { if (!info.forceUpdate) onLater() },
        properties = DialogProperties(
            dismissOnBackPress = !info.forceUpdate,
            dismissOnClickOutside = !info.forceUpdate,
        ),
    ) {
        Card(
            modifier = modifier.fillMaxWidth(),
            shape = RoundedCornerShape(28.dp),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 24.dp, vertical = 28.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                // App icon / branding area. ic_launcher_foreground is a raster
                // PNG; the adaptive-icon ic_launcher XML cannot be loaded by
                // painterResource on API 26+ (same note as LoginScreen).
                Box(
                    modifier = Modifier
                        .size(80.dp)
                        .clip(CircleShape)
                        .background(MaterialTheme.colorScheme.primaryContainer),
                    contentAlignment = Alignment.Center,
                ) {
                    Image(
                        painter = painterResource(R.mipmap.ic_launcher_foreground),
                        contentDescription = null,
                        modifier = Modifier.size(80.dp),
                    )
                }
                Spacer(Modifier.size(20.dp))
                Text(
                    text = "Update available",
                    style = MaterialTheme.typography.headlineSmall,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.onSurface,
                    textAlign = TextAlign.Center,
                )
                Spacer(Modifier.size(8.dp))
                Text(
                    text = info.message?.takeIf { it.isNotBlank() }
                        ?: "Update to use latest features",
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    textAlign = TextAlign.Center,
                )
                Spacer(Modifier.size(24.dp))
                Button(
                    onClick = onUpdate,
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    Text("Update")
                }
                if (!info.forceUpdate) {
                    Spacer(Modifier.size(4.dp))
                    TextButton(
                        onClick = onLater,
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Text("Later")
                    }
                }
            }
        }
    }
}
