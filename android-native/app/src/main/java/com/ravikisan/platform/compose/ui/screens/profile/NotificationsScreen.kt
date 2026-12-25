package com.ravikisan.platform.compose.ui.screens.profile

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.Alarm
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.CalendarToday
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.DoneAll
import androidx.compose.material.icons.filled.Groups
import androidx.compose.material.icons.filled.MoreHoriz
import androidx.compose.material.icons.filled.Notifications
import androidx.compose.material.icons.filled.Quiz
import androidx.compose.material.icons.filled.Schedule
import androidx.compose.material.icons.filled.TrendingUp
import androidx.compose.material.icons.filled.WarningAmber
import androidx.compose.material3.Button
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilledTonalButton
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Surface
import androidx.compose.material3.SwipeToDismissBox
import androidx.compose.material3.SwipeToDismissBoxValue
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.material3.rememberSwipeToDismissBoxState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.LifecycleResumeEffect
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ravikisan.platform.compose.core.contract.SocialNotificationDto
import com.ravikisan.platform.compose.data.fcm.DeviceInbox
import com.ravikisan.platform.compose.data.fcm.InboxEntry
import com.ravikisan.platform.compose.ui.theme.tabular
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId

private data class NotificationFilterStyle(
    val accent: Color,
    val softBg: Color,
)

private fun filterStyle(name: String): NotificationFilterStyle = when (name) {
    "Social" -> NotificationFilterStyle(Color(0xFF0891B2), Color(0xFFECFEFF))
    "Verner AI" -> NotificationFilterStyle(Color(0xFF6D28D9), Color(0xFFF5F3FF))
    "Alerts" -> NotificationFilterStyle(Color(0xFFDC2626), Color(0xFFFEF2F2))
    "Progress" -> NotificationFilterStyle(Color(0xFF2563EB), Color(0xFFEFF6FF))
    "Reminders" -> NotificationFilterStyle(Color(0xFFD97706), Color(0xFFFFFBEB))
    "Updates" -> NotificationFilterStyle(Color(0xFF059669), Color(0xFFECFDF5))
    else -> NotificationFilterStyle(Color(0xFF0B6B8A), Color(0xFFE7F0F5))
}

private fun InboxEntry.resolvedCategory(): String {
    val g = group.trim()
    val combined = "$title $body $g".lowercase()
    return when {
        // Alerts: sign in/out (with date & time), password change, billing, policy notices
        g.equals("Alerts", true) ||
            combined.contains("sign in") || combined.contains("signed in") ||
            combined.contains("sign out") || combined.contains("signed out") ||
            combined.contains("logged in") || combined.contains("logged out") ||
            combined.contains("password") || combined.contains("billing") ||
            combined.contains("payment") || combined.contains("invoice") ||
            combined.contains("subscription") || combined.contains("policy") ||
            combined.contains("privacy") || combined.contains("terms") ||
            combined.contains("security") -> "Alerts"

        // Social: all from community
        g.equals("Social", true) ||
            combined.contains("commented") || combined.contains("liked your") ||
            combined.contains("replied") || combined.contains("mentioned") ||
            combined.contains("followed") || combined.contains("community") ||
            combined.contains("study space") -> "Social"

        // Progress: chapter/unit completion, quiz score, badges, rank, weekly summary
        g.equals("Progress", true) || g.equals("Awards", true) ||
            combined.contains("progress") || combined.contains("report card") ||
            combined.contains("analytics") || combined.contains("quiz score") ||
            combined.contains("score") || combined.contains("badge") ||
            combined.contains("rank") || combined.contains("leaderboard") ||
            combined.contains("weekly summary") || combined.contains("weekly report") ||
            combined.contains("streak") || combined.contains("chapter completed") ||
            combined.contains("unit completed") || combined.contains("mastered") -> "Progress"

        // Reminders: scheduled study sessions, unfinished lessons & tests, revision, exam/assignment countdown
        g.equals("Reminders", true) ||
            combined.contains("scheduled") || combined.contains("study target") ||
            combined.contains("study session") || combined.contains("unfinished") ||
            combined.contains("revision") || combined.contains("exam countdown") ||
            combined.contains("countdown") || combined.contains("assignment") ||
            combined.contains("mock exam") || combined.contains("remind") -> "Reminders"

        // Updates: explicit feature additions / changelog / release announcements only
        g.equals("Updates", true) && (
            combined.contains("feature") || combined.contains("new release") ||
                combined.contains("changelog") || combined.contains("what's new") ||
                combined.contains("app update") || combined.contains("version")
            ) -> "Updates"

        // Verner AI: all study/knowledge notifications (7-min tips, concepts, Verner suggestions)
        g.equals("Verner AI", true) ||
            combined.contains("verner") || combined.contains("veer") ||
            combined.contains("grammar minute") || combined.contains("neb concept") ||
            combined.contains("conceptual depth") || combined.contains("neb board") ||
            combined.contains("study") || combined.contains("knowledge") ||
            combined.contains("derivation") || combined.contains("theorem") ||
            combined.contains("ai surface") -> "Verner AI"

        else -> "Verner AI"
    }
}

@OptIn(ExperimentalMaterial3Api::class, ExperimentalLayoutApi::class)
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
    var filter by rememberSaveable { mutableStateOf("All") }
    var showPermission by rememberSaveable { mutableStateOf(false) }
    var showOverview by rememberSaveable { mutableStateOf(false) }
    var enabled by remember { mutableStateOf(true) }

    val oneYearAgo = remember { System.currentTimeMillis() - 365L * 24 * 60 * 60 * 1000 }
    var deletedKeys by rememberSaveable { mutableStateOf(setOf<String>()) }

    val alerts = remember(state.items, state.locallyRead, state.dismissedIds, local, deletedKeys) {
        (local + state.items.mapNotNull {
            if (it.id in state.dismissedIds) return@mapNotNull null
            val isVerner = (it.actor?.fullName ?: it.actor?.username ?: "").contains("verner", ignoreCase = true) ||
                (it.actor?.fullName ?: it.actor?.username ?: "").contains("verner", ignoreCase = true) ||
                (it.postTitle ?: "").contains("verner", ignoreCase = true)
            val t = runCatching { Instant.parse(it.createdAt).toEpochMilli() }.getOrDefault(0L)
            if (t <= 0L || t < oneYearAgo) return@mapNotNull null
            InboxEntry(
                key = it.id,
                title = it.title(),
                body = it.body(),
                group = if (isVerner) "Verner AI" else "Social",
                time = t,
                unread = viewModel.isUnread(it),
            )
        })
            .filter { it.key !in deletedKeys && it.time > 0L && it.time >= oneYearAgo }
            .distinctBy { it.key }
            .sortedByDescending { it.time }
    }

    val serverExtraUnread = if (state.nextCursor != null) {
        (state.unreadCount - state.items.count { viewModel.isUnread(it) && it.id !in state.dismissedIds }).coerceAtLeast(0)
    } else 0
    val unread = remember(alerts, serverExtraUnread) {
        alerts.count { it.unread } + serverExtraUnread
    }

    LifecycleResumeEffect(Unit) {
        enabled = androidx.core.app.NotificationManagerCompat.from(context).areNotificationsEnabled()
        if (state.error != null) viewModel.load()
        onPauseOrDispose {}
    }
    val liveServerUnread = remember(state.items, state.locallyRead, state.dismissedIds, state.unreadCount, state.nextCursor) {
        val loadedUnread = state.items.count { viewModel.isUnread(it) && it.id !in state.dismissedIds }
        if (state.nextCursor != null) maxOf(loadedUnread, state.unreadCount) else loadedUnread
    }
    LaunchedEffect(liveServerUnread, state.loading, state.error) {
        if (!state.loading && state.error == null) onUnreadChanged(liveServerUnread)
    }

    val visible = remember(alerts, filter) {
        alerts.filter {
            when (filter) {
                "All" -> true
                "Unread" -> it.unread
                else -> it.resolvedCategory() == filter
            }
        }
    }

    val today = remember { LocalDate.now() }
    val weekStart = remember(today) { today.minusDays(6) }
    val todayCount = remember(alerts, today) {
        alerts.count {
            Instant.ofEpochMilli(it.time).atZone(ZoneId.systemDefault()).toLocalDate() == today
        }
    }
    val thisWeekCount = remember(alerts, weekStart) {
        alerts.count {
            !Instant.ofEpochMilli(it.time).atZone(ZoneId.systemDefault()).toLocalDate().isBefore(weekStart)
        }
    }
    val alertsCategoryCount = remember(alerts) { alerts.count { it.resolvedCategory() == "Alerts" } }
    val progressCategoryCount = remember(alerts) { alerts.count { it.resolvedCategory() == "Progress" } }
    val vernerCategoryCount = remember(alerts) { alerts.count { it.resolvedCategory() == "Verner AI" } }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFF4F7FA)),
    ) {
        // Header bar matching reference screenshot
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 8.dp, vertical = 6.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(4.dp),
        ) {
            IconButton(onClick = onBack, modifier = Modifier.size(38.dp)) {
                Icon(
                    imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                    contentDescription = "Back",
                    tint = Color(0xFF0F172A),
                )
            }
            Row(
                modifier = Modifier.weight(1f),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                Text(
                    text = "Notifications",
                    style = MaterialTheme.typography.titleMedium.copy(
                        fontSize = 18.sp,
                        fontWeight = FontWeight.ExtraBold,
                    ),
                    color = Color(0xFF0F172A),
                )
                if (unread > 0) {
                    Surface(
                        shape = CircleShape,
                        color = Color(0xFFE7F0F5),
                    ) {
                        Text(
                            text = "$unread",
                            style = MaterialTheme.typography.labelSmall.copy(fontSize = 11.sp).tabular(),
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFF0B6B8A),
                            modifier = Modifier.padding(horizontal = 8.dp, vertical = 2.dp),
                        )
                    }
                }
            }
            if (unread > 0) {
                Row(
                    modifier = Modifier
                        .clip(CircleShape)
                        .clickable {
                            if (owner != null) DeviceInbox.read(context, owner, local.map { it.key }.toSet())
                            if (state.unreadCount > 0) viewModel.markAllRead()
                        }
                        .padding(horizontal = 8.dp, vertical = 6.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(4.dp),
                ) {
                    Icon(
                        imageVector = Icons.Filled.DoneAll,
                        contentDescription = null,
                        tint = Color(0xFF0B6B8A),
                        modifier = Modifier.size(16.dp),
                    )
                    Text(
                        text = "Read all",
                        style = MaterialTheme.typography.labelMedium.copy(fontSize = 12.sp),
                        fontWeight = FontWeight.SemiBold,
                        color = Color(0xFF0B6B8A),
                    )
                }
            }
            IconButton(
                onClick = { showOverview = true },
                modifier = Modifier.size(38.dp),
            ) {
                Icon(
                    imageVector = Icons.Filled.MoreHoriz,
                    contentDescription = "Notification overview",
                    tint = Color(0xFF334155),
                )
            }
        }

        // Reduced-size colored filter chips
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .horizontalScroll(rememberScrollState())
                .padding(horizontal = 16.dp, vertical = 6.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            listOf("All", "Unread", "Social", "Verner AI", "Alerts", "Progress", "Reminders", "Updates").forEach { name ->
                val selected = name == filter
                val style = filterStyle(name)
                Surface(
                    onClick = { filter = name },
                    shape = CircleShape,
                    color = if (selected) style.accent else MaterialTheme.colorScheme.surface,
                    border = BorderStroke(
                        1.dp,
                        if (selected) style.accent else style.accent.copy(alpha = 0.28f),
                    ),
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 11.dp, vertical = 6.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(5.dp),
                    ) {
                        Text(
                            text = name,
                            style = MaterialTheme.typography.labelSmall.copy(fontSize = 11.5.sp),
                            fontWeight = FontWeight.SemiBold,
                            color = if (selected) Color.White else Color(0xFF1E293B),
                            maxLines = 1,
                        )
                        if (name == "Unread" && unread > 0) {
                            Surface(
                                shape = CircleShape,
                                color = if (selected) Color.White.copy(alpha = 0.22f) else style.softBg,
                            ) {
                                Text(
                                    text = "$unread",
                                    style = MaterialTheme.typography.labelSmall.copy(fontSize = 10.sp).tabular(),
                                    fontWeight = FontWeight.Bold,
                                    color = if (selected) Color.White else style.accent,
                                    modifier = Modifier.padding(horizontal = 6.dp, vertical = 1.dp),
                                )
                            }
                        }
                    }
                }
            }
        }

        val grouped = remember(visible, today) {
            visible.groupBy { entry ->
                val d = Instant.ofEpochMilli(entry.time).atZone(ZoneId.systemDefault()).toLocalDate()
                when {
                    d == today -> "Today"
                    d == today.minusDays(1) -> "Yesterday"
                    !d.isBefore(today.minusDays(6)) -> "This Week"
                    else -> "Earlier"
                }
            }
        }

        LazyColumn(
            modifier = Modifier.fillMaxSize(),
            contentPadding = PaddingValues(horizontal = 16.dp, vertical = 10.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            if (!enabled) item {
                FilledTonalButton(onClick = { showPermission = true }, modifier = Modifier.fillMaxWidth()) {
                    Text("Enable device notifications")
                }
            }
            if (state.needsAuth) item {
                Button(onClick = onOpenAuth) { Text("Sign in to see notifications") }
            }
            if (state.loading) item {
                LinearProgressIndicator(Modifier.fillMaxWidth())
            }
            state.error?.let { message ->
                item {
                    Text(message, color = MaterialTheme.colorScheme.error, style = MaterialTheme.typography.bodySmall)
                    TextButton(onClick = viewModel::load) { Text("Retry") }
                }
            }
            if (visible.isEmpty() && !state.loading && !state.needsAuth && state.error == null) {
                item {
                    Text(
                        text = if (filter == "Unread" && unread == 0) "All caught up" else "No notifications in $filter",
                        style = MaterialTheme.typography.bodySmall,
                        color = Color(0xFF64748B),
                    )
                }
            }

            grouped.forEach { (sectionTitle, rows) ->
                item(key = "sec-$sectionTitle") {
                    Text(
                        text = sectionTitle,
                        style = MaterialTheme.typography.labelMedium.copy(fontSize = 12.sp),
                        fontWeight = FontWeight.Bold,
                        color = Color(0xFF334155),
                        modifier = Modifier.padding(bottom = 4.dp),
                    )
                    Surface(
                        shape = RoundedCornerShape(16.dp),
                        color = MaterialTheme.colorScheme.surface,
                        border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Column(modifier = Modifier.fillMaxWidth()) {
                            rows.forEachIndexed { idx, alert ->
                                androidx.compose.runtime.key(alert.key) {
                                    DismissibleAlertCardRow(
                                        alert = alert,
                                        onRead = {
                                            if (alert.key.startsWith("device-")) {
                                                if (owner != null) DeviceInbox.read(context, owner, setOf(alert.key))
                                            } else viewModel.markRead(alert.key)
                                        },
                                        onDismiss = {
                                            deletedKeys = deletedKeys + alert.key
                                            if (alert.key.startsWith("device-")) {
                                                if (owner != null) DeviceInbox.remove(context, owner, alert.key)
                                            } else {
                                                viewModel.dismissNotification(alert.key)
                                            }
                                        },
                                    )
                                }
                                if (idx < rows.lastIndex) {
                                    HorizontalDivider(
                                        color = Color(0xFFF1F5F9),
                                        modifier = Modifier.padding(start = 60.dp, end = 12.dp),
                                    )
                                }
                            }
                        }
                    }
                }
            }

            if (state.nextCursor != null) item {
                TextButton(onClick = viewModel::loadMore, enabled = !state.loadingMore) {
                    Text("Load older activity")
                }
            }
        }
    }

    if (showOverview) {
        val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
        ModalBottomSheet(
            onDismissRequest = { showOverview = false },
            sheetState = sheetState,
            containerColor = MaterialTheme.colorScheme.surface,
            shape = RoundedCornerShape(topStart = 24.dp, topEnd = 24.dp),
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .navigationBarsPadding()
                    .padding(horizontal = 20.dp)
                    .padding(bottom = 24.dp),
                verticalArrangement = Arrangement.spacedBy(16.dp),
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    Box(
                        modifier = Modifier
                            .size(34.dp)
                            .clip(RoundedCornerShape(10.dp))
                            .background(Color(0xFFE7F0F5)),
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(
                            imageVector = Icons.Filled.AutoAwesome,
                            contentDescription = null,
                            tint = Color(0xFF0B6B8A),
                            modifier = Modifier.size(18.dp),
                        )
                    }
                    Text(
                        text = "Notification Overview",
                        style = MaterialTheme.typography.titleSmall.copy(fontSize = 15.sp),
                        fontWeight = FontWeight.Bold,
                        color = Color(0xFF0F172A),
                        modifier = Modifier.weight(1f),
                    )
                    Surface(
                        shape = CircleShape,
                        color = Color(0xFFDC2626),
                    ) {
                        Text(
                            text = "$unread unread",
                            style = MaterialTheme.typography.labelSmall.copy(fontSize = 11.sp).tabular(),
                            fontWeight = FontWeight.Bold,
                            color = Color.White,
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
                        )
                    }
                }

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    OverviewStatCard(
                        icon = Icons.Filled.Notifications,
                        accent = Color(0xFF0B6B8A),
                        bg = Color(0xFFF4F8FC),
                        border = Color(0xFFD5E4EE),
                        value = "${alerts.size}",
                        label = "Loaded",
                        modifier = Modifier.weight(1f),
                    )
                    OverviewStatCard(
                        icon = Icons.Filled.CalendarToday,
                        accent = Color(0xFFD97706),
                        bg = Color(0xFFFFFBEB),
                        border = Color(0xFFFDE68A),
                        value = "$todayCount",
                        label = "Today",
                        modifier = Modifier.weight(1f),
                    )
                    OverviewStatCard(
                        icon = Icons.Filled.CalendarToday,
                        accent = Color(0xFF059669),
                        bg = Color(0xFFECFDF5),
                        border = Color(0xFFA7F3D0),
                        value = "$thisWeekCount",
                        label = "This Week",
                        modifier = Modifier.weight(1f),
                    )
                }

                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(
                        text = "By category",
                        style = MaterialTheme.typography.labelMedium.copy(fontSize = 12.5.sp),
                        fontWeight = FontWeight.Bold,
                        color = Color(0xFF0F172A),
                    )
                    FlowRow(
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        OverviewCategoryChip(
                            icon = Icons.Filled.WarningAmber,
                            label = "Alerts",
                            count = alertsCategoryCount,
                            accent = Color(0xFFDC2626),
                            bg = Color(0xFFFEF2F2),
                            border = Color(0xFFFECACA),
                            onClick = {
                                filter = "Alerts"
                                showOverview = false
                            },
                        )
                        OverviewCategoryChip(
                            icon = Icons.Filled.TrendingUp,
                            label = "Progress",
                            count = progressCategoryCount,
                            accent = Color(0xFF0B6B8A),
                            bg = Color(0xFFF0F9FF),
                            border = Color(0xFFBAE6FD),
                            onClick = {
                                filter = "Progress"
                                showOverview = false
                            },
                        )
                        OverviewCategoryChip(
                            icon = Icons.Filled.AutoAwesome,
                            label = "Verner AI",
                            count = vernerCategoryCount,
                            accent = Color(0xFF6D28D9),
                            bg = Color(0xFFF5F3FF),
                            border = Color(0xFFDDD6FE),
                            onClick = {
                                filter = "Verner AI"
                                showOverview = false
                            },
                        )
                    }
                }
            }
        }
    }

    if (showPermission) {
        com.ravikisan.platform.compose.ui.components.common.EnableNotificationsSheet(
            onDismiss = { showPermission = false },
        )
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun DismissibleAlertCardRow(
    alert: InboxEntry,
    onRead: () -> Unit,
    onDismiss: () -> Unit,
) {
    val dismissState = rememberSwipeToDismissBoxState(
        confirmValueChange = { value ->
            if (value == SwipeToDismissBoxValue.StartToEnd || value == SwipeToDismissBoxValue.EndToStart) {
                onDismiss()
                true
            } else false
        },
        positionalThreshold = { totalDistance -> totalDistance * 0.45f },
    )

    SwipeToDismissBox(
        state = dismissState,
        backgroundContent = {
            val activeSwipe = dismissState.dismissDirection != SwipeToDismissBoxValue.Settled
            val bgColor = if (activeSwipe) Color(0xFFEF4444) else Color.White
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(bgColor)
                    .padding(horizontal = 20.dp),
                contentAlignment = if (dismissState.dismissDirection == SwipeToDismissBoxValue.StartToEnd) {
                    Alignment.CenterStart
                } else {
                    Alignment.CenterEnd
                },
            ) {
                if (activeSwipe) {
                    Icon(
                        imageVector = Icons.Filled.Delete,
                        contentDescription = "Delete notification",
                        tint = Color.White,
                    )
                }
            }
        },
    ) {
        AlertCardRow(alert = alert, onRead = onRead)
    }
}

@Composable
private fun AlertCardRow(alert: InboxEntry, onRead: () -> Unit) {
    var expanded by rememberSaveable { mutableStateOf(false) }
    val category = remember(alert) { alert.resolvedCategory() }
    val style = filterStyle(category)
    val circleIcon = when (category) {
        "Alerts" -> Icons.Filled.Quiz
        "Progress" -> Icons.Filled.AutoAwesome
        "Verner AI" -> Icons.Filled.AutoAwesome
        "Reminders" -> Icons.Filled.Schedule
        "Social" -> Icons.Filled.Groups
        else -> Icons.Filled.Notifications
    }
    val titleSymbol = when (category) {
        "Alerts" -> Icons.Filled.TrendingUp
        "Progress" -> Icons.Filled.Alarm
        "Verner AI" -> Icons.Filled.AutoAwesome
        else -> Icons.Filled.Notifications
    }

    Row(
        modifier = Modifier
            .fillMaxWidth()
            .background(Color.White)
            .clickable {
                expanded = !expanded
                if (alert.unread) onRead()
            }
            .padding(horizontal = 12.dp, vertical = 12.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        verticalAlignment = Alignment.Top,
    ) {
        Box(
            modifier = Modifier
                .size(38.dp)
                .clip(CircleShape)
                .background(style.softBg),
            contentAlignment = Alignment.Center,
        ) {
            Icon(
                imageVector = circleIcon,
                contentDescription = null,
                tint = style.accent,
                modifier = Modifier.size(18.dp),
            )
        }
        Column(
            modifier = Modifier.weight(1f),
            verticalArrangement = Arrangement.spacedBy(3.dp),
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(6.dp),
            ) {
                Icon(
                    imageVector = titleSymbol,
                    contentDescription = null,
                    tint = style.accent,
                    modifier = Modifier.size(14.dp),
                )
                Text(
                    text = alert.title,
                    style = MaterialTheme.typography.bodyMedium.copy(fontSize = 13.sp),
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFF0F172A),
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                    modifier = Modifier.weight(1f),
                )
                Text(
                    text = relativeTime(Instant.ofEpochMilli(alert.time).toString()),
                    style = MaterialTheme.typography.labelSmall.copy(fontSize = 11.sp),
                    color = Color(0xFF64748B),
                )
                if (alert.unread) {
                    Box(
                        modifier = Modifier
                            .size(7.dp)
                            .clip(CircleShape)
                            .background(Color(0xFF0B6B8A)),
                    )
                }
            }
            if (alert.body.isNotBlank()) {
                Text(
                    text = alert.body,
                    style = MaterialTheme.typography.bodySmall.copy(
                        fontSize = 12.sp,
                        lineHeight = 16.sp,
                    ),
                    color = Color(0xFF475569),
                    maxLines = if (expanded) Int.MAX_VALUE else 2,
                    overflow = TextOverflow.Ellipsis,
                )
            }
        }
    }
}

@Composable
private fun OverviewStatCard(
    icon: ImageVector,
    accent: Color,
    bg: Color,
    border: Color,
    value: String,
    label: String,
    modifier: Modifier = Modifier,
) {
    Surface(
        shape = RoundedCornerShape(14.dp),
        color = bg,
        border = BorderStroke(1.dp, border),
        modifier = modifier,
    ) {
        Column(
            modifier = Modifier.padding(vertical = 12.dp, horizontal = 8.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(4.dp),
        ) {
            Icon(
                imageVector = icon,
                contentDescription = null,
                tint = accent,
                modifier = Modifier.size(18.dp),
            )
            Text(
                text = value,
                style = MaterialTheme.typography.titleMedium.copy(
                    fontSize = 16.sp,
                    fontWeight = FontWeight.ExtraBold,
                ).tabular(),
                color = accent,
            )
            Text(
                text = label,
                style = MaterialTheme.typography.labelSmall.copy(fontSize = 11.sp),
                color = Color(0xFF475569),
            )
        }
    }
}

@Composable
private fun OverviewCategoryChip(
    icon: ImageVector,
    label: String,
    count: Int,
    accent: Color,
    bg: Color,
    border: Color,
    onClick: () -> Unit,
) {
    Surface(
        onClick = onClick,
        shape = CircleShape,
        color = bg,
        border = BorderStroke(1.dp, border),
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(6.dp),
        ) {
            Icon(
                imageVector = icon,
                contentDescription = null,
                tint = accent,
                modifier = Modifier.size(14.dp),
            )
            Text(
                text = label,
                style = MaterialTheme.typography.labelSmall.copy(fontSize = 11.5.sp),
                fontWeight = FontWeight.SemiBold,
                color = accent,
            )
            Surface(
                shape = CircleShape,
                color = accent.copy(alpha = 0.14f),
            ) {
                Text(
                    text = "$count",
                    style = MaterialTheme.typography.labelSmall.copy(fontSize = 10.5.sp).tabular(),
                    fontWeight = FontWeight.Bold,
                    color = accent,
                    modifier = Modifier.padding(horizontal = 6.dp, vertical = 1.dp),
                )
            }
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

private fun relativeTime(createdAt: String?): String {
    val parsed = createdAt?.let { iso ->
        runCatching { Instant.parse(iso).toEpochMilli() }.getOrNull()
    } ?: return ""
    val deltaMs = System.currentTimeMillis() - parsed
    val minutes = deltaMs / 60_000
    return when {
        minutes < 1 -> "now"
        minutes < 60 -> "${minutes}m ago"
        minutes < 60 * 24 -> "${minutes / 60}h ago"
        minutes < 60 * 24 * 7 -> "${minutes / (60 * 24)}d ago"
        else -> "${minutes / (60 * 24 * 7)}w ago"
    }
}
