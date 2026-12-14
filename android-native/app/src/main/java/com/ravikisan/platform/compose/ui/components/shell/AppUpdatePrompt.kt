package com.ravikisan.platform.compose.ui.components.shell

import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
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
        AppUpdateDialog(
            info = info,
            modifier = modifier,
            onUpdate = {
                runCatching {
                    context.startActivity(
                        Intent(Intent.ACTION_VIEW, Uri.parse(info.downloadUrl.orEmpty())),
                    )
                }
                // Optional update: leaving for the download counts as handled
                // for this cold start (re-prompt next launch if still outdated).
                // Forced update: keep the prompt up when the user returns —
                // they still have to update to use the app.
                if (!info.forceUpdate) dismissedThisSession = true
            },
            onLater = {
                AppUpdateStore.dismiss(context, info.latestVersionCode)
                dismissedThisSession = true
                updateInfo = null
            },
        )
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
