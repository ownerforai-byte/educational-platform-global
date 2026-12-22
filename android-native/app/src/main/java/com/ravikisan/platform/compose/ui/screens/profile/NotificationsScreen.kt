package com.ravikisan.platform.compose.ui.screens.profile

import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.LifecycleResumeEffect
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ravikisan.platform.compose.core.contract.SocialNotificationDto
import com.ravikisan.platform.compose.data.fcm.DeviceInbox
import com.ravikisan.platform.compose.data.fcm.InboxEntry
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun NotificationsScreen(
    onBack: () -> Unit = {},
    onOpenAuth: () -> Unit = {},
    onUnreadChanged: (Int) -> Unit = {},
    viewModel: NotificationsViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    val context = LocalContext.current
    val owner = viewModel.owner
    val revision by DeviceInbox.revision.collectAsStateWithLifecycle()
    val local = remember(owner, revision) { DeviceInbox.entries(context, owner) }
    val unread = state.unreadCount + local.count { it.unread }
    var filter by rememberSaveable { mutableStateOf("All") }
    var showPermission by rememberSaveable { mutableStateOf(false) }
    var enabled by remember { mutableStateOf(true) }
    LifecycleResumeEffect(Unit) {
        enabled = androidx.core.app.NotificationManagerCompat.from(context).areNotificationsEnabled()
        onPauseOrDispose {}
    }
    LaunchedEffect(state.unreadCount, state.loading, state.error) {
        if (!state.loading && state.error == null) onUnreadChanged(state.unreadCount)
    }
    val alerts = remember(state.items, state.locallyRead, local) {
        (local + state.items.map {
            InboxEntry(it.id, it.title(), it.body(), "Social",
                runCatching { Instant.parse(it.createdAt).toEpochMilli() }.getOrDefault(0L), viewModel.isUnread(it))
        }).distinctBy { it.key }.sortedByDescending { it.time }
    }
    val visible = alerts.filter { filter == "All" || filter == it.group || filter == "Unread" && it.unread }
    val colors = MaterialTheme.colorScheme
    Column(Modifier.fillMaxSize()) {
        Row(Modifier.padding(horizontal = 8.dp), verticalAlignment = Alignment.CenterVertically) {
            IconButton(onClick = onBack) { Icon(Icons.AutoMirrored.Filled.ArrowBack, "Back") }
            Text("Notifications", Modifier.weight(1f), style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
            if (unread > 0) TextButton(onClick = {
                if (owner != null) DeviceInbox.read(context, owner, local.map { it.key }.toSet())
                if (state.unreadCount > 0) viewModel.markAllRead()
            }) { Text("Read all") }
            IconButton(onClick = viewModel::load) { Icon(Icons.Default.Refresh, "Refresh notifications") }
        }
        Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()).padding(horizontal = 16.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            listOf("All", "Unread", "Social", "Awards", "Reminders", "Updates").forEach { name ->
                FilterChip(selected = name == filter, onClick = { filter = name }, shape = CircleShape,
                    colors = FilterChipDefaults.filterChipColors(selectedContainerColor = colors.primary, selectedLabelColor = colors.onPrimary),
                    label = { Text(if (name == "Unread") "Unread  $unread" else name) })
            }
        }
        LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)) {
            if (!enabled) item {
                FilledTonalButton(onClick = { showPermission = true }, modifier = Modifier.fillMaxWidth()) {
                    Text("Enable device notifications")
                }
            }
            if (state.needsAuth) item { Button(onClick = onOpenAuth) { Text("Sign in to see notifications") } }
            if (state.loading) item { LinearProgressIndicator(Modifier.fillMaxWidth()) }
            state.error?.let { message -> item {
                Text(message, color = colors.error)
                TextButton(onClick = viewModel::load) { Text("Retry") }
            } }
            if (visible.isEmpty() && !state.loading && !state.needsAuth && state.error == null) item {
                Text(if (filter == "Unread" && unread == 0) "All caught up" else "No alerts in this view", color = colors.onSurfaceVariant)
            }
            val today = LocalDate.now()
            visible.groupBy { Instant.ofEpochMilli(it.time).atZone(ZoneId.systemDefault()).toLocalDate() }.forEach { (date, rows) ->
                item { Text(when (date) {
                    today -> "Today"
                    today.minusDays(1) -> "Yesterday"
                    else -> date.toString()
                }, style = MaterialTheme.typography.labelLarge, color = colors.onSurfaceVariant) }
                items(rows, key = { it.key }) { alert ->
                    AlertCard(alert) {
                        if (alert.key.startsWith("device-")) {
                            if (owner != null) DeviceInbox.read(context, owner, setOf(alert.key))
                        } else viewModel.markRead(alert.key)
                    }
                }
            }
            if (state.nextCursor != null) item {
                TextButton(onClick = viewModel::loadMore, enabled = !state.loadingMore) { Text("Load older activity") }
            }
        }
    }
    if (showPermission) {
        com.ravikisan.platform.compose.ui.components.common.EnableNotificationsSheet(
            onDismiss = { showPermission = false },
        )
    }
}

@Composable
private fun AlertCard(alert: InboxEntry, onRead: () -> Unit) {
    val colors = MaterialTheme.colorScheme
    Surface(onClick = onRead, enabled = alert.unread, shape = RoundedCornerShape(18.dp),
        border = androidx.compose.foundation.BorderStroke(1.dp, colors.outlineVariant),
        color = if (alert.unread) colors.primaryContainer.copy(alpha = 0.42f) else colors.surface) {
        Row(Modifier.fillMaxWidth().padding(14.dp), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            Surface(shape = CircleShape, color = colors.primary.copy(alpha = 0.1f)) {
                Icon(when (alert.group) {
                    "Social" -> Icons.Default.Groups
                    "Awards" -> Icons.Default.Star
                    "Reminders" -> Icons.Default.Schedule
                    else -> Icons.Default.Notifications
                }, null, Modifier.padding(10.dp).size(20.dp), tint = colors.primary)
            }
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(alert.title, fontWeight = if (alert.unread) FontWeight.Bold else FontWeight.Medium)
                if (alert.body.isNotBlank()) Text(alert.body, style = MaterialTheme.typography.bodyMedium)
                Text(alert.group + " · " + relativeTime(Instant.ofEpochMilli(alert.time).toString()),
                    color = colors.onSurfaceVariant, style = MaterialTheme.typography.labelSmall)
            }
            if (alert.unread) Surface(Modifier.size(9.dp), shape = CircleShape, color = colors.primary) {}
        }
    }
}

private fun SocialNotificationDto.title(): String {
    val who = actor?.fullName ?: actor?.username
    return when (kind) {
        "like" -> "${who ?: "Someone"} liked your post"
        "comment" -> "${who ?: "Someone"} replied to your post"
        "follow" -> "${who ?: "Someone"} started following you"
        else -> who?.let { "$it · ${kind ?: "activity"}" } ?: (kind ?: "Activity")
    }
}

private fun SocialNotificationDto.body(): String = postTitle ?: ""

/** Coarse relative time from the ISO timestamp (no external dependency). */
private fun relativeTime(createdAt: String?): String {
    val parsed = createdAt?.let { iso ->
        runCatching {
            java.time.Instant.parse(iso).toEpochMilli()
        }.getOrNull()
    } ?: return ""
    val deltaMs = System.currentTimeMillis() - parsed
    val minutes = deltaMs / 60_000
    return when {
        minutes < 1 -> "just now"
        minutes < 60 -> "$minutes min ago"
        minutes < 60 * 24 -> "${minutes / 60} h ago"
        minutes < 60 * 24 * 7 -> "${minutes / (60 * 24)} d ago"
        else -> "${minutes / (60 * 24 * 7)} w ago"
    }
}
