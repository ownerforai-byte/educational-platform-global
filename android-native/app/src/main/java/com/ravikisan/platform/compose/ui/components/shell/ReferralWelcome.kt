package com.ravikisan.platform.compose.ui.components.shell

import android.content.Context
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.tween
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Group
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.lifecycle.repeatOnLifecycle
import com.ravikisan.platform.compose.core.contract.ReferralReward
import kotlinx.coroutines.CancellationException

@Composable
fun ReferralWelcome(accountId: String, reducedMotion: Boolean, shell: AppShellViewModel) {
    val context = LocalContext.current
    val lifecycle = LocalLifecycleOwner.current.lifecycle
    val prefs = remember(context) { context.getSharedPreferences("referral_welcome", Context.MODE_PRIVATE) }
    var pending by remember(accountId) { mutableStateOf(emptyList<ReferralReward>()) }
    fun seenKey(reward: ReferralReward) = "$accountId:${reward.id}"

    LaunchedEffect(accountId, lifecycle) {
        lifecycle.repeatOnLifecycle(Lifecycle.State.RESUMED) {
            try {
                pending = shell.referralRewards(accountId).filterNot { prefs.contains(seenKey(it)) }
            } catch (cancelled: CancellationException) {
                throw cancelled
            } catch (_: Exception) {
                // A missing confirmation must never block launch. Retry on the next resume.
            }
        }
    }

    val reward = pending.firstOrNull() ?: return
    fun dismiss() {
        prefs.edit().putBoolean(seenKey(reward), true).apply()
        pending = pending.filterNot { it.id == reward.id }
    }
    val progress = remember(accountId, reward.id, reducedMotion) { Animatable(if (reducedMotion) 1f else 0f) }
    LaunchedEffect(progress) { if (!reducedMotion) progress.animateTo(1f, tween(850)) }
    val sender = reward.role == "sender"
    AlertDialog(
        onDismissRequest = ::dismiss,
        icon = { Icon(Icons.Filled.Group, null, Modifier.size(36.dp)) },
        title = { Text(if (sender) "Welcome back!" else "Welcome!", fontWeight = FontWeight.Bold) },
        text = {
            Column(
                Modifier.fillMaxWidth().verticalScroll(rememberScrollState()),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                Text(
                    if (sender) "${reward.receiverEmail} claimed your invite."
                    else "You claimed an invite from ${reward.senderEmail}.",
                    textAlign = TextAlign.Center,
                )
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Filled.AutoAwesome, null, Modifier.size(28.dp), tint = Color(0xFFE7A51C))
                    Spacer(Modifier.width(8.dp))
                    Text("+${reward.reward} Sparks each", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
                }
                LinearProgressIndicator(progress = { progress.value }, modifier = Modifier.fillMaxWidth())
                Text("Referral successful! Both accounts earned Sparks.", textAlign = TextAlign.Center)
                Text(
                    "Your account \u00b7 ${if (sender) reward.senderEmail else reward.receiverEmail}",
                    color = MaterialTheme.colorScheme.primary,
                    style = MaterialTheme.typography.labelLarge,
                    textAlign = TextAlign.Center,
                )
            }
        },
        confirmButton = {
            Button(onClick = ::dismiss, modifier = Modifier.fillMaxWidth()) {
                Text(if (pending.size > 1) "Next reward" else "Continue")
            }
        },
    )
}
