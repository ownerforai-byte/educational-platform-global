package com.ravikisan.platform.compose.ui.components.shell

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Info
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
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.ravikisan.platform.compose.ui.theme.RnShapes
import kotlinx.coroutines.delay

/**
 * Floating revision notice: study material is for REVISION and a teacher
 * should be consulted first. Auto-appears a moment after launch over the
 * content, can be dismissed, and offers the full disclaimer page.
 *
 * Shown ONCE per account: acknowledging it records [accountKey] in the
 * device-local prefs, so the same account never sees it again (a different
 * account on this device still gets its own first-time notice).
 */
@Composable
fun RevisionNoticePopup(
    accountKey: String?,
    onOpenDisclaimer: () -> Unit = {},
    modifier: Modifier = Modifier,
    autoShowAfterMs: Long = 900L,
) {
    val context = androidx.compose.ui.platform.LocalContext.current
    val prefs = remember(context) {
        context.applicationContext.getSharedPreferences("rn_revision_notice", android.content.Context.MODE_PRIVATE)
    }
    val seenKey = "seen:${accountKey.orEmpty()}"
    var visible by remember { mutableStateOf(false) }
    var dismissed by remember { mutableStateOf(prefs.getBoolean(seenKey, false)) }

    fun acknowledge() {
        dismissed = true
        prefs.edit().putBoolean(seenKey, true).apply()
    }

    LaunchedEffect(Unit) {
        delay(autoShowAfterMs)
        if (!dismissed) visible = true
    }

    Box(modifier = modifier.fillMaxSize()) {
        AnimatedVisibility(
            visible = visible && !dismissed,
            enter = fadeIn() + slideInVertically(initialOffsetY = { it }),
            exit = fadeOut() + slideOutVertically(targetOffsetY = { it }),
            modifier = Modifier.align(Alignment.BottomCenter),
        ) {
            Column(
                Modifier
                    .padding(horizontal = 16.dp)
                    .padding(bottom = 88.dp)
                    .fillMaxWidth()
                    .background(MaterialTheme.colorScheme.surface, RnShapes.xl)
                    .border(1.dp, MaterialTheme.colorScheme.primary.copy(alpha = 0.35f), RnShapes.xl)
                    .padding(start = 14.dp, end = 4.dp, top = 12.dp, bottom = 8.dp),
            ) {
                Row(verticalAlignment = Alignment.Top) {
                    Icon(
                        Icons.Filled.Info,
                        contentDescription = null,
                        tint = MaterialTheme.colorScheme.primary,
                        modifier = Modifier.size(18.dp).padding(top = 2.dp),
                    )
                    Spacer(Modifier.width(10.dp))
                    Column(Modifier.weight(1f)) {
                        Text(
                            "A note before you study",
                            style = MaterialTheme.typography.titleSmall,
                            fontWeight = FontWeight.Bold,
                            color = MaterialTheme.colorScheme.onSurface,
                        )
                        Spacer(Modifier.size(2.dp))
                        Text(
                            "This is for revision \u2014 consult your teacher first.",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                    IconButton(onClick = { acknowledge() }, modifier = Modifier.size(32.dp)) {
                        Icon(
                            Icons.Filled.Close,
                            contentDescription = "Dismiss",
                            tint = MaterialTheme.colorScheme.onSurfaceVariant,
                            modifier = Modifier.size(16.dp),
                        )
                    }
                }
                Row(
                    Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.End,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    TextButton(onClick = { acknowledge() }) { Text("Got it") }
                    TextButton(onClick = { acknowledge(); onOpenDisclaimer() }) { Text("Full disclaimer") }
                }
            }
        }
    }
}
