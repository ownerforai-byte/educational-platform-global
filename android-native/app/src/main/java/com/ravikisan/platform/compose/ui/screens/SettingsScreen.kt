package com.ravikisan.platform.compose.ui.screens

import android.app.Activity
import android.content.Intent
import kotlinx.coroutines.launch
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Logout
import androidx.compose.material.icons.filled.Campaign
import androidx.compose.material.icons.filled.Info
import androidx.compose.material.icons.filled.Notifications
import androidx.compose.material.icons.filled.Palette
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.Policy
import androidx.compose.material.icons.filled.Public
import androidx.compose.material.icons.filled.School
import androidx.compose.material.icons.filled.Smartphone
import androidx.compose.material.icons.filled.Star
import com.ravikisan.platform.compose.ui.icons.Award
import com.ravikisan.platform.compose.ui.icons.Bell
import com.ravikisan.platform.compose.ui.icons.Building2
import com.ravikisan.platform.compose.ui.icons.Calendar
import com.ravikisan.platform.compose.ui.icons.ChevronRight
import com.ravikisan.platform.compose.ui.icons.Clock
import com.ravikisan.platform.compose.ui.icons.Landmark
import com.ravikisan.platform.compose.ui.icons.Languages
import com.ravikisan.platform.compose.ui.icons.Sun
import com.ravikisan.platform.compose.ui.icons.Target
import com.ravikisan.platform.compose.ui.icons.Trash2
import com.ravikisan.platform.compose.ui.icons.Type
import com.ravikisan.platform.compose.ui.icons.Users
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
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
import androidx.compose.ui.platform.LocalLifecycleOwner
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ravikisan.platform.compose.BuildConfig
import com.ravikisan.platform.compose.core.theme.ThemeMode
import com.ravikisan.platform.compose.ui.theme.RnAccent

/**
 * /settings — the native port of `components/study/settings-view.tsx`:
 * grouped cards with tinted icon-chip headers and icon rows (label + subtitle
 * + control): Appearance, Study goals, Account, Notifications & accessibility,
 * For institutions, Sources & disclaimers and App. Copy verbatim. Theme rows
 * are wired to the real [SettingsViewModel]; the device-only study-preference
 * rows keep session-local state until a preferences store lands (reported).
 */
@Composable
fun SettingsScreen(
    onOpenAuth: () -> Unit = {},
    onOpenLogin: () -> Unit = {},
    onOpenNotifications: () -> Unit = {},
    viewModel: SettingsViewModel = hiltViewModel(),
    onNavigatePath: (String) -> Unit = {},
) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    val context = LocalContext.current

    // Refresh on entry AND on every resume — returning from the auth flow
    // pops back here without recreating the screen.
    val lifecycleOwner = LocalLifecycleOwner.current
    DisposableEffect(lifecycleOwner) {
        val observer = LifecycleEventObserver { _, event ->
            if (event == Lifecycle.Event.ON_RESUME) viewModel.refresh()
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        onDispose { lifecycleOwner.lifecycle.removeObserver(observer) }
    }
    LaunchedEffect(Unit) { viewModel.refresh() }

    // Web study preferences ("Saved on this device only") — session-local
    // until the device preferences store lands (see report).
    var largeText by rememberSaveable { mutableStateOf(false) }
    var language by rememberSaveable { mutableStateOf("en") }
    var examDate by rememberSaveable { mutableStateOf("") }
    var targetPercent by rememberSaveable { mutableStateOf("") }
    var dailyMinutes by rememberSaveable { mutableStateOf("60") }
    // Notification switches are persisted (NotificationPrefs), not session-only.
    val savedNotificationPrefs = remember {
        com.ravikisan.platform.compose.data.notifications.NotificationPrefs(context)
    }
    var notifyDailyReminder by rememberSaveable { mutableStateOf(savedNotificationPrefs.dailyReminder) }
    var notifyStudyAwareness by rememberSaveable { mutableStateOf(savedNotificationPrefs.studyAwareness) }
    var notifyStreakAlerts by rememberSaveable { mutableStateOf(savedNotificationPrefs.streakAlerts) }
    var reduceMotion by rememberSaveable { mutableStateOf(false) }
    var rated by rememberSaveable { mutableStateOf(false) }

    // Re-arm scheduled work on entry so a reinstall/restore keeps the reminders.
    LaunchedEffect(Unit) {
        com.ravikisan.platform.compose.data.notifications.StudyReminderScheduler.apply(context)
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 16.dp, vertical = 24.dp),
        verticalArrangement = Arrangement.spacedBy(24.dp),
    ) {
        Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(
                "Settings",
                style = MaterialTheme.typography.headlineMedium,
                fontWeight = FontWeight.Bold,
                color = MaterialTheme.colorScheme.onSurface,
            )
            Text(
                "Saved on this device only.",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }

        Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
            // ── Appearance ─────────────────────────────────────────────
            GroupCard(Icons.Filled.Palette, RnAccent.violet, "Appearance") {
                SettingsRow(Icons.Filled.Sun, RnAccent.amber, "Theme") {
                    ThemeSegmented(state.themeMode, viewModel::setThemeMode)
                }
                SettingsRow(Icons.Filled.Type, RnAccent.blue, "Text size", "Larger text across the app") {
                    Switch(checked = largeText, onCheckedChange = { largeText = it })
                }
                SettingsRow(Icons.Filled.Languages, RnAccent.emerald, "Language", "UI, tutor and Ask AI answers") {
                    LanguageSegmented(language) { language = it }
                }
            }

            // ── Study goals ────────────────────────────────────────────
            GroupCard(Icons.Filled.Target, RnAccent.emerald, "Study goals") {
                SettingsRow(Icons.Filled.Calendar, RnAccent.sky, "Exam date") {
                    OutlinedTextField(
                        value = examDate,
                        onValueChange = { examDate = it },
                        placeholder = { Text("YYYY-MM-DD") },
                        singleLine = true,
                        textStyle = MaterialTheme.typography.labelMedium,
                        modifier = Modifier.width(140.dp),
                    )
                }
                SettingsRow(Icons.Filled.Target, RnAccent.rose, "Target %") {
                    OutlinedTextField(
                        value = targetPercent,
                        onValueChange = { targetPercent = it.filter(Char::isDigit).take(3) },
                        placeholder = { Text("0–100") },
                        singleLine = true,
                        textStyle = MaterialTheme.typography.labelMedium,
                        modifier = Modifier.width(96.dp),
                    )
                }
                SettingsRow(Icons.Filled.Clock, RnAccent.teal, "Daily study time") {
                    Row(
                        horizontalArrangement = Arrangement.spacedBy(4.dp),
                        modifier = Modifier.horizontalScroll(rememberScrollState()),
                    ) {
                        listOf("30", "60", "90", "120", "180").forEach { m ->
                            val active = dailyMinutes == m
                            Box(
                                Modifier
                                    .clip(RoundedCornerShape(8.dp))
                                    .background(
                                        if (active) MaterialTheme.colorScheme.onSurface
                                        else MaterialTheme.colorScheme.surface,
                                    )
                                    .border(
                                        1.dp,
                                        if (active) MaterialTheme.colorScheme.onSurface
                                        else MaterialTheme.colorScheme.outlineVariant,
                                        RoundedCornerShape(8.dp),
                                    )
                                    .clickable { dailyMinutes = m }
                                    .padding(horizontal = 8.dp, vertical = 6.dp),
                            ) {
                                Text(
                                    "$m min",
                                    style = MaterialTheme.typography.labelSmall,
                                    fontWeight = FontWeight.Medium,
                                    color = if (active) MaterialTheme.colorScheme.surface
                                    else MaterialTheme.colorScheme.onSurfaceVariant,
                                )
                            }
                        }
                    }
                }
            }

            // ── Account ────────────────────────────────────────────────
            GroupCard(Icons.Filled.Person, RnAccent.sky, "Account") {
                SettingsLink(Icons.Filled.Person, RnAccent.violet, "My profile", "Identity, progress and saved work") {
                    onNavigatePath("/profile")
                }
                SettingsLink(Icons.Filled.Trash2, RnAccent.rose, "Request account deletion", "Verified by support before deletion") {
                    openUrl(context, "https://harindrasah.com.np/legal/delete-account")
                }
                // Native-only session rows (the web keeps these in the footer).
                val user = state.user
                if (user != null) {
                    SettingsRow(
                        Icons.AutoMirrored.Filled.Logout,
                        RnAccent.rose,
                        if (state.signingOut) "Signing out…" else "Sign out",
                        state.message ?: user.email ?: "Deregisters notifications on this device",
                    ) {
                        Text(
                            "Sign out",
                            style = MaterialTheme.typography.labelMedium,
                            fontWeight = FontWeight.SemiBold,
                            color = MaterialTheme.colorScheme.primary,
                            modifier = Modifier.clickable(onClick = viewModel::signOut),
                        )
                    }
                } else {
                    SettingsRow(Icons.Filled.Person, RnAccent.violet, "Sign in", "Email/Password, Google or phone") {
                        Text(
                            "Sign in",
                            style = MaterialTheme.typography.labelMedium,
                            fontWeight = FontWeight.SemiBold,
                            color = MaterialTheme.colorScheme.primary,
                            modifier = Modifier.clickable(onClick = onOpenLogin),
                        )
                    }
                }
            }

            // ── Notifications & accessibility ──────────────────────────
            GroupCard(Icons.Filled.Bell, RnAccent.rose, "Notifications & accessibility") {
                val notificationPrefs = remember { com.ravikisan.platform.compose.data.notifications.NotificationPrefs(context) }
                SettingsRow(Icons.Filled.Bell, RnAccent.amber, "Daily study reminder", "One reminder a day at 7 PM") {
                    Switch(
                        checked = notifyDailyReminder,
                        onCheckedChange = {
                            notifyDailyReminder = it
                            notificationPrefs.dailyReminder = it
                            com.ravikisan.platform.compose.data.notifications.StudyReminderScheduler.apply(context)
                        },
                    )
                }
                SettingsRow(
                    Icons.Filled.Bell,
                    RnAccent.violet,
                    "Study-awareness reminder",
                    "Every 5 minutes: grammar & NEB concept tips",
                ) {
                    Switch(
                        checked = notifyStudyAwareness,
                        onCheckedChange = {
                            notifyStudyAwareness = it
                            notificationPrefs.studyAwareness = it
                            com.ravikisan.platform.compose.data.notifications.StudyReminderScheduler.apply(context)
                        },
                    )
                }
                SettingsRow(Icons.Filled.Award, RnAccent.violet, "Streak & achievement alerts") {
                    Switch(
                        checked = notifyStreakAlerts,
                        onCheckedChange = {
                            notifyStreakAlerts = it
                            notificationPrefs.streakAlerts = it
                        },
                    )
                }
                SettingsRow(Icons.Filled.Sun, RnAccent.blue, "Reduce motion", "Calmer transitions and animations") {
                    Switch(checked = reduceMotion, onCheckedChange = { reduceMotion = it })
                }
                // Native-only: push permission + the notification feed.
                SettingsRow(
                    Icons.Filled.Notifications,
                    RnAccent.amber,
                    "Enable push notifications",
                    "Ask permission and register this device",
                ) {
                    Text(
                        "Enable",
                        style = MaterialTheme.typography.labelMedium,
                        fontWeight = FontWeight.SemiBold,
                        color = MaterialTheme.colorScheme.primary,
                        modifier = Modifier.clickable {
                            (context as? Activity)?.let(viewModel::enableNotifications)
                        },
                    )
                }
                SettingsLink(Icons.Filled.Notifications, RnAccent.rose, "Notification feed", "Your likes, replies and mentions") {
                    onOpenNotifications()
                }
            }

            // ── For institutions ───────────────────────────────────────
            GroupCard(Icons.Filled.Building2, RnAccent.indigo, "For institutions") {
                SettingsRow(Icons.Filled.School, RnAccent.sky, "For Schools", "Enterprise · Email: sahrocky81@gmail.com") {
                    ConfidentialBadge()
                }
                SettingsRow(Icons.Filled.Users, RnAccent.emerald, "For Teachers", "Enterprise · Email: sahrocky81@gmail.com") {
                    ConfidentialBadge()
                }
            }

            // ── Sources & disclaimers ──────────────────────────────────
            GroupCard(Icons.Filled.Landmark, RnAccent.amber, "Sources & disclaimers") {
                SettingsLink(
                    Icons.Filled.Landmark,
                    RnAccent.rose,
                    "Official sources",
                    "NEB, CDC, MoEST · not affiliated",
                ) {
                    openUrl(context, "https://harindrasah.com.np/official-sources")
                }
            }

            // ── About & legal (website footer registry) ───────────────
            GroupCard(Icons.Filled.Policy, RnAccent.sky, "About & legal") {
                val webLegal = listOf(
                    Triple("Privacy", "How your data is handled", "/legal/privacy"),
                    Triple("Terms", "Terms of use", "/legal/terms"),
                    Triple("Cookies", "Cookie policy", "/legal/cookies"),
                    Triple("Purchases", "Payments and refunds", "/legal/purchases"),
                    Triple("Data safety", "What is stored and why", "/legal/data-safety"),
                    Triple("Content rating", "Age-appropriate content", "/legal/content-rating"),
                    Triple("Attribution", "Curriculum sources credited", "/legal/attribution"),
                    Triple("Takedown", "Report content", "/legal/takedown"),
                )
                webLegal.forEachIndexed { index, (title, detail, path) ->
                    SettingsLink(
                        if (index % 2 == 0) Icons.Filled.Policy else Icons.Filled.Info,
                        if (index % 2 == 0) RnAccent.sky else RnAccent.violet,
                        title,
                        detail,
                    ) {
                        openUrl(context, "https://harindrasah.com.np$path")
                    }
                }
                SettingsLink(Icons.Filled.Public, RnAccent.emerald, "Open website", "harindrasah.com.np") {
                    openUrl(context, "https://harindrasah.com.np")
                }
                SettingsLink(Icons.Filled.Campaign, RnAccent.amber, "Changelog & status", "What shipped, live service status") {
                    openUrl(context, "https://harindrasah.com.np/changelog")
                }
            }

            // ── App ────────────────────────────────────────────────────
            GroupCard(Icons.Filled.Smartphone, RnAccent.violet, "App") {
                SettingsRow(Icons.Filled.Info, RnAccent.sky, "App version", "Current build") {
                    Box(
                        Modifier
                            .clip(RoundedCornerShape(6.dp))
                            .background(MaterialTheme.colorScheme.surfaceVariant)
                            .padding(horizontal = 6.dp, vertical = 2.dp),
                    ) {
                        Text(
                            "v${BuildConfig.VERSION_NAME}",
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.SemiBold,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                }
                SettingsRow(Icons.Filled.Star, RnAccent.amber, "Rate this app", "Enjoying it? Leave a rating") {
                    Box(
                        Modifier
                            .clip(RoundedCornerShape(6.dp))
                            .background(MaterialTheme.colorScheme.primary)
                            .clickable { rated = true }
                            .padding(horizontal = 10.dp, vertical = 4.dp),
                    ) {
                        Text(
                            "Rate",
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.SemiBold,
                            color = MaterialTheme.colorScheme.onPrimary,
                        )
                    }
                }
                if (rated) {
                    Text(
                        "Thanks for rating Verner!",
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        modifier = Modifier.padding(start = 12.dp, bottom = 4.dp),
                    )
                }
            }
        }
    }
}

private fun openUrl(context: android.content.Context, url: String) {
    val parsed = android.net.Uri.parse(url)
    val host = parsed.host.orEmpty()
    if (host == "harindrasah.com.np" || host == "www.harindrasah.com.np") {
        val path = buildString {
            append(parsed.path.orEmpty().ifBlank { "/home" })
            if (!parsed.encodedQuery.isNullOrBlank()) append("?${parsed.encodedQuery}")
        }
        kotlinx.coroutines.CoroutineScope(kotlinx.coroutines.Dispatchers.Main).launch {
            val bridged = com.ravikisan.platform.compose.core.network.AppWebBridgeHandoff
                .buildAuthenticatedWebUrl(context, path)
            runCatching {
                context.startActivity(Intent(Intent.ACTION_VIEW, android.net.Uri.parse(bridged)))
            }
        }
        return
    }
    runCatching {
        context.startActivity(Intent(Intent.ACTION_VIEW, parsed))
    }
}

/** Group card — rounded-2xl border, tinted 32dp icon-chip header. */
@Composable
private fun GroupCard(
    icon: ImageVector,
    tint: Color,
    label: String,
    content: @Composable () -> Unit,
) {
    Column(
        Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(16.dp))
            .border(
                1.dp,
                MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.6f),
                RoundedCornerShape(16.dp),
            )
            .background(MaterialTheme.colorScheme.surface.copy(alpha = 0.6f)),
    ) {
        Row(
            Modifier
                .fillMaxWidth()
                .padding(horizontal = 10.dp, vertical = 8.dp),
            horizontalArrangement = Arrangement.spacedBy(10.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Box(
                Modifier
                    .size(32.dp)
                    .clip(RoundedCornerShape(8.dp))
                    .background(tint.copy(alpha = 0.1f)),
                contentAlignment = Alignment.Center,
            ) {
                Icon(icon, contentDescription = null, modifier = Modifier.size(16.dp), tint = tint)
            }
            Text(
                label,
                style = MaterialTheme.typography.labelMedium,
                fontWeight = FontWeight.Bold,
                color = MaterialTheme.colorScheme.onSurface,
            )
        }
        Column(Modifier.padding(start = 6.dp, end = 6.dp, bottom = 6.dp), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            content()
        }
    }
}

/** Row — tinted icon chip + label/subtitle + trailing control. */
@Composable
private fun SettingsRow(
    icon: ImageVector,
    tint: Color,
    label: String,
    subtitle: String? = null,
    control: @Composable () -> Unit,
) {
    Row(
        Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(12.dp))
            .padding(horizontal = 8.dp, vertical = 8.dp),
        horizontalArrangement = Arrangement.spacedBy(10.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(
            Modifier
                .size(32.dp)
                .clip(RoundedCornerShape(8.dp))
                .background(tint.copy(alpha = 0.1f)),
            contentAlignment = Alignment.Center,
        ) {
            Icon(icon, contentDescription = null, modifier = Modifier.size(16.dp), tint = tint)
        }
        Column(Modifier.weight(1f)) {
            Text(
                label,
                style = MaterialTheme.typography.labelMedium,
                fontWeight = FontWeight.Medium,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
                color = MaterialTheme.colorScheme.onSurface,
            )
            subtitle?.let {
                Text(
                    it,
                    style = MaterialTheme.typography.labelSmall,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }
        Box(Modifier.widthIn(max = 200.dp)) { control() }
    }
}

/** RowLink — same row with a chevron and a navigation action. */
@Composable
private fun SettingsLink(
    icon: ImageVector,
    tint: Color,
    label: String,
    subtitle: String?,
    onClick: () -> Unit,
) {
    Row(
        Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(12.dp))
            .clickable(onClick = onClick)
            .padding(horizontal = 8.dp, vertical = 8.dp),
        horizontalArrangement = Arrangement.spacedBy(10.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(
            Modifier
                .size(32.dp)
                .clip(RoundedCornerShape(8.dp))
                .background(tint.copy(alpha = 0.1f)),
            contentAlignment = Alignment.Center,
        ) {
            Icon(icon, contentDescription = null, modifier = Modifier.size(16.dp), tint = tint)
        }
        Column(Modifier.weight(1f)) {
            Text(
                label,
                style = MaterialTheme.typography.labelMedium,
                fontWeight = FontWeight.Medium,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
                color = MaterialTheme.colorScheme.onSurface,
            )
            subtitle?.let {
                Text(
                    it,
                    style = MaterialTheme.typography.labelSmall,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }
        Icon(
            Icons.Filled.ChevronRight,
            contentDescription = null,
            modifier = Modifier.size(14.dp),
            tint = MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = 0.5f),
        )
    }
}

/** Web `ThemeToggle variant="inline"` — System / Light / Dark segmented. */
@Composable
private fun ThemeSegmented(current: ThemeMode, onSelect: (ThemeMode) -> Unit) {
    Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
        ThemeMode.values().forEach { mode ->
            val active = current == mode
            Box(
                Modifier
                    .clip(RoundedCornerShape(8.dp))
                    .background(
                        if (active) MaterialTheme.colorScheme.onSurface else MaterialTheme.colorScheme.surface,
                    )
                    .border(
                        1.dp,
                        if (active) MaterialTheme.colorScheme.onSurface
                        else MaterialTheme.colorScheme.outlineVariant,
                        RoundedCornerShape(8.dp),
                    )
                    .clickable { onSelect(mode) }
                    .padding(horizontal = 8.dp, vertical = 6.dp),
            ) {
                Text(
                    mode.name.lowercase().replaceFirstChar { it.uppercase() },
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.Medium,
                    color = if (active) MaterialTheme.colorScheme.surface
                    else MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }
    }
}

/** Web language `<select>` — English / नेपाली. */
@Composable
private fun LanguageSegmented(current: String, onSelect: (String) -> Unit) {
    Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
        listOf("en" to "English", "ne" to "नेपाली").forEach { (value, label) ->
            val active = current == value
            Box(
                Modifier
                    .clip(RoundedCornerShape(8.dp))
                    .background(
                        if (active) MaterialTheme.colorScheme.onSurface else MaterialTheme.colorScheme.surface,
                    )
                    .border(
                        1.dp,
                        if (active) MaterialTheme.colorScheme.onSurface
                        else MaterialTheme.colorScheme.outlineVariant,
                        RoundedCornerShape(8.dp),
                    )
                    .clickable { onSelect(value) }
                    .padding(horizontal = 8.dp, vertical = 6.dp),
            ) {
                Text(
                    label,
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.Medium,
                    color = if (active) MaterialTheme.colorScheme.surface
                    else MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }
    }
}

/** Web "Confidential" badge (For institutions rows). */
@Composable
private fun ConfidentialBadge() {
    Box(
        Modifier
            .clip(RoundedCornerShape(6.dp))
            .background(MaterialTheme.colorScheme.surfaceVariant)
            .padding(horizontal = 6.dp, vertical = 2.dp),
    ) {
        Text(
            "Confidential",
            style = MaterialTheme.typography.labelSmall,
            fontWeight = FontWeight.Bold,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
    }
}
