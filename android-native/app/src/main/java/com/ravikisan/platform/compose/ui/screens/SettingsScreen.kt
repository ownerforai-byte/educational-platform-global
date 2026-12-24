package com.ravikisan.platform.compose.ui.screens

import android.app.Activity
import android.content.Intent
import kotlinx.coroutines.launch
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.ui.layout.boundsInWindow
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.Send
import androidx.compose.material.icons.filled.AlarmOn
import androidx.compose.material.icons.filled.CameraAlt
import androidx.compose.material.icons.filled.Campaign
import androidx.compose.material.icons.filled.Clear
import androidx.compose.material.icons.filled.MusicNote
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.ExpandMore
import androidx.compose.material.icons.filled.Info
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Menu
import androidx.compose.material.icons.filled.Notifications
import androidx.compose.material.icons.filled.Palette
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.Policy
import androidx.compose.material.icons.filled.Public
import androidx.compose.material.icons.filled.QrCode2
import androidx.compose.material.icons.filled.School
import androidx.compose.material.icons.filled.Share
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
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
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
import com.ravikisan.platform.compose.core.theme.ThemeIntensity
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
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun SettingsScreen(
    onOpenAuth: () -> Unit = {},
    onOpenLogin: () -> Unit = {},
    onBack: () -> Unit = {},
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
    var language by rememberSaveable { mutableStateOf("en") }
    // Applied app-wide by MainActivity (see rn_appearance/font_scale).
    var appFontScale by rememberSaveable {
        mutableStateOf(
            context.getSharedPreferences("rn_appearance", android.content.Context.MODE_PRIVATE)
                .getFloat("font_scale", 1f),
        )
    }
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
    val themePreferences = remember(context) { com.ravikisan.platform.compose.core.theme.ThemePreference(context) }
    val reduceMotion by themePreferences.observeReducedMotion().collectAsStateWithLifecycle()
    var qrOpen by rememberSaveable { mutableStateOf(false) }
    var deleteSheetOpen by rememberSaveable { mutableStateOf(false) }
    var deleteConfirmText by rememberSaveable { mutableStateOf("") }
    var searchQuery by rememberSaveable { mutableStateOf("") }
    val back: () -> Unit = { if (searchQuery.isNotEmpty()) searchQuery = "" else onBack() }
    androidx.activity.compose.BackHandler(enabled = searchQuery.isNotEmpty(), onBack = back)
    val shows: (String) -> Boolean = { label -> matchesSettings(searchQuery, label) }
    val sections = settingsSections(searchQuery)

    if (qrOpen) {
        ProfileQrDialog(
            profileUrl = "https://harindrasah.com.np/profile",
            onDismiss = { qrOpen = false },
        )
    }

    if (deleteSheetOpen) {
        val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
        val canDelete = deleteConfirmText.trim() == "DELETE" && !state.deletingAccount
        val errorColor = MaterialTheme.colorScheme.error
        ModalBottomSheet(
            onDismissRequest = {
                if (!state.deletingAccount) deleteSheetOpen = false
            },
            sheetState = sheetState,
            containerColor = MaterialTheme.colorScheme.surface,
            shape = RoundedCornerShape(topStart = 24.dp, topEnd = 24.dp),
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .navigationBarsPadding()
                    .imePadding()
                    .padding(horizontal = 20.dp)
                    .padding(bottom = 24.dp),
                verticalArrangement = Arrangement.spacedBy(14.dp),
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    Icon(
                        imageVector = Icons.Filled.Trash2,
                        contentDescription = null,
                        tint = errorColor,
                        modifier = Modifier.size(22.dp),
                    )
                    Text(
                        text = "Delete Account",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.onSurface,
                    )
                }

                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(12.dp))
                        .background(errorColor.copy(alpha = 0.08f))
                        .border(1.dp, errorColor.copy(alpha = 0.22f), RoundedCornerShape(12.dp))
                        .padding(14.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    Text(
                        text = "This will permanently delete:",
                        style = MaterialTheme.typography.labelLarge,
                        fontWeight = FontWeight.SemiBold,
                        color = MaterialTheme.colorScheme.onSurface,
                    )
                    listOf(
                        "Your profile and account",
                        "All quiz results and study progress",
                        "Verner AI tutor conversations and saved notes",
                        "Bookmarks, flashcards, and uploaded content",
                        "Sparks balance, receipts, and achievements",
                        "Referral history",
                    ).forEach { line ->
                        Text(
                            text = "• $line",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                    Spacer(Modifier.height(2.dp))
                    Text(
                        text = "This action can't be undone — once erased, your progress, sparks, and Verner history are gone for good.",
                        style = MaterialTheme.typography.bodySmall,
                        fontWeight = FontWeight.Bold,
                        color = errorColor,
                    )
                }

                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(
                        text = "Type DELETE to confirm:",
                        style = MaterialTheme.typography.bodyMedium,
                        fontWeight = FontWeight.Medium,
                        color = MaterialTheme.colorScheme.onSurface,
                    )
                    OutlinedTextField(
                        value = deleteConfirmText,
                        onValueChange = { deleteConfirmText = it },
                        label = { Text("DELETE") },
                        singleLine = true,
                        enabled = !state.deletingAccount,
                        shape = RoundedCornerShape(10.dp),
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedBorderColor = errorColor,
                            unfocusedBorderColor = errorColor.copy(alpha = 0.7f),
                            focusedLabelColor = errorColor,
                            cursorColor = errorColor,
                        ),
                        modifier = Modifier.fillMaxWidth(),
                    )
                }

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    OutlinedButton(
                        onClick = { deleteSheetOpen = false },
                        enabled = !state.deletingAccount,
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.weight(1f),
                    ) {
                        Text("Cancel")
                    }
                    Button(
                        onClick = {
                            viewModel.deleteAccount { deleted ->
                                if (deleted) {
                                    deleteSheetOpen = false
                                    deleteConfirmText = ""
                                }
                            }
                        },
                        enabled = canDelete,
                        shape = RoundedCornerShape(12.dp),
                        colors = ButtonDefaults.buttonColors(
                            containerColor = errorColor,
                            contentColor = Color.White,
                        ),
                        modifier = Modifier.weight(1f),
                    ) {
                        Text(if (state.deletingAccount) "Deleting…" else "Delete Forever")
                    }
                }
            }
        }
    }

    // Re-arm scheduled work on entry so a reinstall/restore keeps the reminders.
    LaunchedEffect(Unit) {
        com.ravikisan.platform.compose.data.notifications.StudyReminderScheduler.apply(context)
    }

    val scroll = rememberScrollState()
    val toolsVisit = remember { mutableStateOf(SectionVisit.NEW) }
    val followVisit = remember { mutableStateOf(SectionVisit.NEW) }
    androidx.compose.runtime.LaunchedEffect(searchQuery) { if (searchQuery.isNotEmpty()) scroll.scrollTo(0) }
    Column(Modifier.fillMaxSize().padding(horizontal = 16.dp)) {
        Row(
            modifier = Modifier.fillMaxWidth().padding(vertical = 8.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(4.dp),
        ) {
            IconButton(onClick = back) {
                Icon(
                    Icons.AutoMirrored.Filled.ArrowBack,
                    contentDescription = com.ravikisan.platform.compose.core.i18n.LocalStrings.current.back,
                    tint = MaterialTheme.colorScheme.onSurface,
                )
            }
            Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                Text(
                    "Settings",
                    style = MaterialTheme.typography.headlineSmall,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.onSurface,
                )
                Text(
                    "Saved on this device only.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }

        OutlinedTextField(
            value = searchQuery,
            onValueChange = { searchQuery = it },
            placeholder = { Text("Search settings") },
            leadingIcon = { Icon(Icons.Filled.Search, contentDescription = null) },
            trailingIcon = {
                if (searchQuery.isNotEmpty()) {
                    IconButton(onClick = { searchQuery = "" }) {
                        Icon(Icons.Filled.Clear, contentDescription = "Clear search")
                    }
                }
            },
            singleLine = true,
            shape = RoundedCornerShape(12.dp),
            modifier = Modifier.fillMaxWidth(),
        )

        Column(
            Modifier.weight(1f).verticalScroll(scroll).padding(vertical = 16.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            // ── Appearance ─────────────────────────────────────────────
            if ("Appearance" in sections) GroupCard(Icons.Filled.Palette, RnAccent.violet, "Appearance") {
                SettingsRow(
                    icon = Icons.Filled.Palette,
                    tint = RnAccent.violet,
                    label = "Highlight Theme",
                    subtitle = if (state.themesEnabled) "Active on Welcome & highlighted areas only" else "Disabled — classic web daylight look",
                ) {
                    Switch(
                        checked = state.themesEnabled,
                        onCheckedChange = { viewModel.setThemesEnabled(it) },
                    )
                }
                SettingsRow(
                    icon = Icons.Filled.Sun,
                    tint = RnAccent.teal,
                    label = "Intensity",
                    subtitle = "Light, Mid, or Dark on highlighted areas",
                ) {
                    Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                        ThemeIntensity.values().forEach { level ->
                            val selected = state.themesEnabled && state.themeIntensity == level
                            Box(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(8.dp))
                                    .background(
                                        if (selected) MaterialTheme.colorScheme.primary
                                        else MaterialTheme.colorScheme.surface,
                                    )
                                    .border(
                                        1.dp,
                                        if (selected) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.outlineVariant,
                                        RoundedCornerShape(8.dp),
                                    )
                                    .clickable {
                                        if (!state.themesEnabled) viewModel.setThemesEnabled(true)
                                        viewModel.setThemeIntensity(level)
                                    }
                                    .padding(horizontal = 8.dp, vertical = 5.dp),
                            ) {
                                Text(
                                    text = level.displayLabel,
                                    style = MaterialTheme.typography.labelSmall,
                                    fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium,
                                    color = if (selected) MaterialTheme.colorScheme.onPrimary else MaterialTheme.colorScheme.onSurface,
                                )
                            }
                        }
                    }
                }
                SettingsRow(Icons.Filled.Sun, RnAccent.amber, "Theme Palette") {
                    DropdownValue(
                        label = if (state.themesEnabled) state.themeMode.displayLabel else "Plain (Off)",
                        options = listOf("Plain (Disable Theme)") + ThemeMode.values().map { it.displayLabel },
                    ) { chosen ->
                        if (chosen == "Plain (Disable Theme)") {
                            viewModel.setThemesEnabled(false)
                        } else {
                            if (!state.themesEnabled) viewModel.setThemesEnabled(true)
                            viewModel.setThemeMode(ThemeMode.from(chosen))
                        }
                    }
                }
                SettingsRow(Icons.Filled.Type, RnAccent.blue, "Text Size") {
                    // Owner 2026-12-08: make Text Size actually work — the chosen
                    // scale persists to device prefs and MainActivity applies it
                    // to the whole app via LocalDensity font scale.
                    val currentLabel = when (appFontScale) {
                        1.3f -> "Largest"
                        1.15f -> "Large"
                        else -> "Default"
                    }
                    DropdownValue(
                        label = currentLabel,
                        options = listOf("Default", "Large", "Largest"),
                    ) { chosen ->
                        appFontScale = when (chosen) {
                            "Largest" -> 1.3f
                            "Large" -> 1.15f
                            else -> 1f
                        }
                        context
                            .getSharedPreferences("rn_appearance", android.content.Context.MODE_PRIVATE)
                            .edit()
                            .putFloat("font_scale", appFontScale)
                            .apply()
                    }
                }
                SettingsRow(Icons.Filled.Languages, RnAccent.emerald, "Language", "Language for AI tutor and Ask AI answers") {
                    DropdownValue(
                        label = if (language == "ne") "नेपाली" else "English",
                        options = listOf("English", "नेपाली"),
                    ) { chosen ->
                        language = if (chosen == "नेपाली") "ne" else "en"
                        // Persist app-wide AND publish the change to the UI tree
                        // (RnLocale drives LocalStrings, so every shell string
                        // re-renders immediately — the plain prefs write alone
                        // only applied after a restart).
                        com.ravikisan.platform.compose.core.i18n.RnLocale.set(
                            context,
                            com.ravikisan.platform.compose.core.i18n.RnLanguage.of(language),
                        )
                    }
                }
            }

            // ── Study ──────────────────────────────────────────────────
            if ("Study" in sections) GroupCard(Icons.Filled.Target, RnAccent.emerald, "Study") {
                // Owner 2026-12-08: exam-date improvement — the date persists to
                // the device goals record (and syncs to the account so the
                // reminder cron can send exam-date notifications), instead of
                // being lost on every app restart.
                val goalsViewModel: com.ravikisan.platform.compose.ui.screens.studyplan.GoalsViewModel = hiltViewModel()
                val goalsState by goalsViewModel.state.collectAsState()
                LaunchedEffect(goalsState.goals?.examDate) {
                    if (examDate.isBlank() && !goalsState.goals?.examDate.isNullOrBlank()) {
                        examDate = goalsState.goals?.examDate.orEmpty()
                    }
                }
                SettingsRow(Icons.Filled.Calendar, RnAccent.sky, "Exam date") {
                    OutlinedTextField(
                        value = examDate,
                        onValueChange = { entered ->
                            examDate = entered
                            val iso = entered.trim()
                            val valid = Regex("^\\d{4}-\\d{2}-\\d{2}$").matches(iso)
                            if (valid) {
                                val current = goalsState.goals
                                if (current != null && current.examDate != iso) {
                                    goalsViewModel.updateExamDate(iso)
                                }
                            }
                        },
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
            if ("Account" in sections) GroupCard(Icons.Filled.Person, RnAccent.sky, "Account") {
                SettingsRow(Icons.Filled.Share, RnAccent.sky, "Linked Accounts", "Google") {
                    Icon(
                        Icons.Filled.ChevronRight,
                        contentDescription = null,
                        modifier = Modifier.size(18.dp),
                        tint = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
                SettingsRow(Icons.Filled.QrCode2, RnAccent.sky, "My QR Code", "Share your profile with others") {
                    Text(
                        "Show",
                        style = MaterialTheme.typography.labelMedium,
                        fontWeight = FontWeight.SemiBold,
                        color = MaterialTheme.colorScheme.primary,
                        modifier = Modifier.clickable { qrOpen = true },
                    )
                }
                SettingsLink(Icons.Filled.Lock, RnAccent.amber, "Change password", "Set a new password for this account") {
                    onNavigatePath("/change-password")
                }
                // Sign out lives ONLY in the Profile → More tab (owner direction);
                // Settings just shows who is signed in on this device.
                val user = state.user
                if (user != null) {
                    SettingsRow(
                        Icons.Filled.Person,
                        RnAccent.emerald,
                        user.fullName ?: "Signed in",
                        user.email ?: "Account on this device",
                    ) {
                        Text(
                            "Account",
                            style = MaterialTheme.typography.labelMedium,
                            fontWeight = FontWeight.SemiBold,
                            color = MaterialTheme.colorScheme.primary,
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
            if ("Notifications" in sections) GroupCard(Icons.Filled.Bell, RnAccent.rose, "Notifications") {
                val notificationPrefs = remember { com.ravikisan.platform.compose.data.notifications.NotificationPrefs(context) }
                var reminderHour by rememberSaveable {
                    mutableStateOf(notificationPrefs.dailyReminderHour)
                }
                SettingsRow(Icons.Filled.Bell, RnAccent.amber, "Study Reminders", "Daily reminder if you haven't studied") {
                    Switch(
                        checked = notifyDailyReminder,
                        onCheckedChange = {
                            notifyDailyReminder = it
                            notificationPrefs.dailyReminder = it
                            com.ravikisan.platform.compose.data.notifications.StudyReminderScheduler.apply(context)
                        },
                    )
                }
                SettingsRow(Icons.Filled.AlarmOn, RnAccent.amber, "Daily Reminder", "Remind me at ${formatHour(reminderHour)} if I haven't studied") {
                    DropdownValue(
                        label = formatHour(reminderHour),
                        // Quiet hours 23:00–03:30: no slots inside the window.
                        options = listOf("6:00 AM", "9:00 AM", "12:00 PM", "3:00 PM", "6:00 PM", "9:00 PM"),
                    ) { chosen ->
                        val hour = hourFromLabel(chosen)
                        reminderHour = com.ravikisan.platform.compose.data.notifications.NotificationPrefs.Companion.effectiveHour(hour)
                        notificationPrefs.dailyReminderHour = hour
                        com.ravikisan.platform.compose.data.notifications.StudyReminderScheduler.apply(context)
                    }
                }
                SettingsRow(
                    Icons.Filled.Bell,
                    RnAccent.violet,
                    "Study-awareness reminder",
                    "Every 7 minutes: one subject's concept, with an example",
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
                SettingsRow(Icons.Filled.Award, RnAccent.violet, "Achievement Alerts") {
                    Switch(
                        checked = notifyStreakAlerts,
                        onCheckedChange = {
                            notifyStreakAlerts = it
                            notificationPrefs.streakAlerts = it
                        },
                    )
                }
                // Native-only: push permission (notification feed lives on Home).
                SettingsRow(
                    Icons.Filled.Notifications,
                    RnAccent.amber,
                    "Enable push notifications",
                    "Opens this app's notification settings on your phone",
                ) {
                    Text(
                        "Enable",
                        style = MaterialTheme.typography.labelMedium,
                        fontWeight = FontWeight.SemiBold,
                        color = MaterialTheme.colorScheme.primary,
                        modifier = Modifier.clickable {
                            // First ask in-app while the permission can still be prompted;
                            // once denied/blocked, the system prompt is gone, so the
                            // device's notification settings for this app is the only
                            // place the user can switch notifications back on.
                            (context as? Activity)?.let(viewModel::enableNotifications)
                            openNotificationSettings(context)
                        },
                    )
                }
            }

            // ── Sound & Haptics ────────────────────────────────────────
            if ("Sound & Haptics" in sections) GroupCard(Icons.Filled.MusicNote, RnAccent.violet, "Sound & Haptics") {
                SettingsRow(Icons.Filled.MusicNote, RnAccent.violet, "Sound Effects", "Soft click when you tap the bottom bar") {
                    Switch(
                        checked = state.soundEnabled,
                        onCheckedChange = viewModel::setSoundEnabled,
                    )
                }
                // Sensory feedback — device-local (SensoryPreferences), applied
                // app-wide the moment the switch flips: bar taps tick, bar
                // hide/show animates only while smoothness is on.
                SettingsRow(Icons.Filled.Smartphone, RnAccent.teal, "Haptic Feedback", "Gentle buzz on taps and the bottom bar") {
                    Switch(
                        checked = state.vibrationEnabled,
                        onCheckedChange = viewModel::setVibrationEnabled,
                    )
                }
                SettingsRow(Icons.Filled.Sun, RnAccent.blue, "Reduce motion", "Turn off transitions between screens") {
                    Switch(checked = reduceMotion, onCheckedChange = themePreferences::setReducedMotion)
                }
                SettingsRow(Icons.Filled.Star, RnAccent.blue, "Smooth animations", "Slide and fade for the bottom bar and tabs") {
                    Switch(
                        checked = state.smoothnessEnabled,
                        onCheckedChange = viewModel::setSmoothnessEnabled,
                    )
                }
            }

            // ── Storage & Data ─────────────────────────────────────────
            if ("Storage & Data" in sections) GroupCard(Icons.Filled.Smartphone, RnAccent.emerald, "Storage & Data") {
                SettingsLink(Icons.Filled.Menu, RnAccent.emerald, "Downloads", "Offline chapters saved on device") {
                    onNavigatePath("/downloads")
                }
                var cacheBytes by remember {
                    mutableStateOf(
                        runCatching {
                            context.cacheDir.walkTopDown().filter { it.isFile }.sumOf { it.length() }
                        }.getOrDefault(0L),
                    )
                }
                val cacheLabel = remember(cacheBytes) {
                    when {
                        cacheBytes >= 1024L * 1024L -> String.format(java.util.Locale.US, "%.1f MB cached", cacheBytes / (1024f * 1024f))
                        cacheBytes >= 1024L -> "${cacheBytes / 1024L} KB cached"
                        else -> "0 KB cached"
                    }
                }
                SettingsRow(Icons.Filled.Info, RnAccent.amber, "Image Cache", cacheLabel) {
                    Text(
                        "Clear",
                        style = MaterialTheme.typography.labelMedium,
                        fontWeight = FontWeight.SemiBold,
                        color = RnAccent.rose,
                        modifier = Modifier.clickable {
                            runCatching {
                                context.cacheDir.listFiles()?.forEach { it.deleteRecursively() }
                            }
                            cacheBytes = 0L
                        },
                    )
                }
            }

            // ── For institutions ───────────────────────────────────────
            if ("For institutions" in sections) GroupCard(Icons.Filled.Building2, RnAccent.indigo, "For institutions") {
                SettingsRow(Icons.Filled.School, RnAccent.sky, "For Schools", "Enterprise · Email: ravikisan1814@gmail.com") {
                    ConfidentialBadge()
                }
                SettingsRow(Icons.Filled.Users, RnAccent.emerald, "For Teachers", "Enterprise · Email: ravikisan1814@gmail.com") {
                    ConfidentialBadge()
                }
            }

            // ── Owner & Controller (visible only to ravikisan1814@gmail.com / role:owner) ──
            val isOwner = com.ravikisan.platform.compose.ui.screens.study.studyAccessLevelFor(state.user) ==
                com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel.OWNER
            val showOwner = isOwner && shows("Owner Controller Admin User Flag Approval Premium")
            if (showOwner) {
                GroupCard(Icons.Filled.Lock, RnAccent.violet, "Owner & Controller") {
                    SettingsLink(Icons.Filled.Smartphone, RnAccent.violet, "Controller", "Platform health, content stats and runtime switches") {
                        onNavigatePath("/controller")
                    }
                    SettingsLink(Icons.Filled.Star, RnAccent.amber, "Owner Console", "Command center for owners") {
                        onNavigatePath("/owner")
                    }
                    SettingsLink(Icons.Filled.Users, RnAccent.teal, "User Management", "Roles, plans and approvals") {
                        onNavigatePath("/owner/users")
                    }
                    SettingsLink(Icons.Filled.Award, RnAccent.emerald, "Upgrade Approvals", "Review pending plan requests") {
                        onNavigatePath("/owner/premium")
                    }
                    SettingsLink(Icons.Filled.Campaign, RnAccent.blue, "Admin & Feature Flags", "Operational toggles and moderation") {
                        onNavigatePath("/admin")
                    }
                }
            }

            // ── Navigate (replaces the drawer menu) ─────────────────────
            val studyGroups = listOf(
                "Plan & progress" to listOf(
                    Triple("Study planner", "Plan the week around your goals", "/planner"),
                    Triple("My progress", "Completed topics and study activity", "/progress"),
                    Triple("Certificates", "Your earned certificates", "/certificates"),
                    Triple("Achievements", "Badges, streaks and milestones", "/achievements"),
                ),
                "Learn" to listOf(
                    Triple("Subjects", "Browse Classes 6 to 12", "/subjects"),
                    Triple("Exams", "Board and entrance preparation", "/exams"),
                    Triple("Mock exams", "Timed papers and results", "/mock-exams"),
                    Triple("Labs", "Virtual experiments and 3D models", "/lab"),
                    Triple("Mindmaps", "Explore topic and unit maps", "/mindmap"),
                    Triple("Formula Sheets", "Equations and formulas by subject", "/formulas"),
                    Triple("Legends & Key Facts", "Key facts and symbols by subject", "/legend"),
                    Triple("Knowledge", "Subject guides and worked examples", "/knowledge"),
                    Triple("Study directory", "Browse all study tools by category", "/sitemap-page"),
                ),
                "Practice & review" to listOf(
                    Triple("Practice", "Multiple choice and writing", "/practice"),
                    Triple("Practice history", "Review previous attempts", "/practice/history"),
                    Triple("Mistakes", "Revisit missed questions", "/practice/mistakes"),
                    Triple("Spaced repetition (SRS)", "Review scheduled flashcards", "/srs"),
                    Triple("Quick revision", "Open your revision list", "/revision"),
                ),
                "Personal library" to listOfNotNull(
                    if (isOwner) Triple("Downloads", "Offline packs on this device", "/downloads") else null,
                ),
            )
            val studyResults = studyGroups.map { (heading, links) ->
                val matches = if (shows("Navigate") || shows(heading)) links else {
                    links.filter { (label, detail, _) -> shows("$label $detail") }
                }
                heading to matches
            }
            if (sections.isEmpty() && !showOwner && studyResults.all { it.second.isEmpty() }) {
                Text("No matching settings. Try another search.", color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
            studyResults.forEach { (heading, matches) ->
                if (matches.isNotEmpty()) {
                    GroupCard(Icons.Filled.Menu, RnAccent.teal, heading) {
                        matches.forEach { (title, detail, path) ->
                            SettingsLink(Icons.Filled.School, RnAccent.teal, title, detail) {
                                onNavigatePath(path)
                            }
                        }
                    }
                }
            }

            if ("Tools" in sections) FirstPassSection(toolsVisit, scroll, true) {
                GroupCard(Icons.Filled.Menu, RnAccent.teal, "Tools") {
                    SettingsLink(Icons.Filled.School, RnAccent.sky, "My Notes", "Private notes & ideas") {
                        onNavigatePath("/my-notes")
                    }
                    SettingsLink(Icons.Filled.Star, RnAccent.amber, "Bookmarks", "Revisit saved study material") {
                        onNavigatePath("/bookmarks")
                    }
                    SettingsLink(Icons.Filled.Campaign, RnAccent.sky, "Feedback & Suggestions", "Share thoughts or report an issue") {
                        onNavigatePath("/feedback")
                    }
                    SettingsLink(Icons.Filled.Users, RnAccent.emerald, "Support", "Get help, contact us and track tickets") {
                        onNavigatePath("/help")
                    }
                }
            }

            if ("Tools" in sections) {
                com.ravikisan.platform.compose.ui.screens.GetSparksBanner(onClick = { onNavigatePath("/credits") })
            }

            // ── Find us on (website landing page social links) ────────
            if ("Follow Us" in sections) FirstPassSection(followVisit, scroll, false) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(vertical = 8.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Text(
                        text = "Follow Us",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.onSurface,
                    )
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceEvenly,
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        val socials = listOf(
                            Triple("Facebook", "https://www.facebook.com/Ravikishan.Shah.777", Icons.Filled.Public),
                            Triple("TikTok", "https://www.tiktok.com/@wx___unknown", Icons.Filled.MusicNote),
                        )
                        socials.forEach { (label, url, icon) ->
                            Column(
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.spacedBy(6.dp),
                                modifier = Modifier.clickable { openUrl(context, url) },
                            ) {
                                Box(
                                    modifier = Modifier
                                        .size(48.dp)
                                        .clip(CircleShape)
                                        .background(MaterialTheme.colorScheme.primary.copy(alpha = 0.1f))
                                        .border(1.dp, MaterialTheme.colorScheme.primary.copy(alpha = 0.25f), CircleShape),
                                    contentAlignment = Alignment.Center,
                                ) {
                                    Icon(
                                        imageVector = icon,
                                        contentDescription = label,
                                        tint = MaterialTheme.colorScheme.primary,
                                        modifier = Modifier.size(22.dp),
                                    )
                                }
                                Text(
                                    text = label,
                                    style = MaterialTheme.typography.labelSmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                )
                            }
                        }
                    }
                }
            }

            // ── Legal ──────────────────────────────────────────────────
            if ("Legal" in sections) GroupCard(Icons.Filled.Policy, RnAccent.sky, "Legal") {
                val legalPages = listOf(
                    Triple("Privacy Policy", "How we handle your data", "/legal/privacy"),
                    Triple("Terms of Service", "Rules for using Verner", "/legal/terms"),
                    Triple("Cookies", "Cookie policy", "/legal/cookies"),
                    Triple("Purchases", "Payments and refunds", "/legal/purchases"),
                    Triple("Data safety", "What is stored and why", "/legal/data-safety"),
                    Triple("Content rating", "Age-appropriate content", "/legal/content-rating"),
                    Triple("Attribution", "Curriculum sources credited", "/legal/attribution"),
                    Triple("Takedown", "Report content", "/legal/takedown"),
                )
                legalPages.forEachIndexed { index, (title, detail, path) ->
                    SettingsLink(
                        if (index % 2 == 0) Icons.Filled.Policy else Icons.Filled.Info,
                        if (index % 2 == 0) RnAccent.sky else RnAccent.violet,
                        title,
                        detail,
                    ) {
                        // Native PolicyScreen route: no browser round-trip.
                        onNavigatePath(path)
                    }
                }
                SettingsLink(
                    Icons.Filled.Landmark,
                    RnAccent.rose,
                    "Official sources",
                    "NEB, CDC, MoEST · not affiliated",
                ) {
                    onNavigatePath("/official-sources")
                }
            }

            // ── DANGER ZONE ────────────────────────────────────────────
            if ("DANGER ZONE" in sections) GroupCard(Icons.Filled.Trash2, RnAccent.rose, "DANGER ZONE") {
                SettingsLink(Icons.Filled.Trash2, RnAccent.rose, "Delete Account", "Permanently delete your account and all data") {
                    if (state.user != null) {
                        deleteConfirmText = ""
                        deleteSheetOpen = true
                    } else {
                        // Signed-out fallback: open native legal deletion info screen.
                        onNavigatePath("/legal/delete-account")
                    }
                }
            }

            // ── About ──────────────────────────────────────────────────
            if ("About" in sections) GroupCard(Icons.Filled.Info, RnAccent.violet, "About") {
                SettingsRow(Icons.Filled.Info, RnAccent.sky, "App Version", "Current build") {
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
                SettingsLink(Icons.Filled.Star, RnAccent.amber, "Rate the App", "Love Verner? Leave a review!") {
                    openUrl(context, "https://play.google.com/store/apps/details?id=${context.packageName}")
                }
                SettingsLink(Icons.Filled.Share, RnAccent.emerald, "Share the App", "Invite friends to join Verner") {
                    val shareIntent = Intent(Intent.ACTION_SEND).apply {
                        type = "text/plain"
                        putExtra(
                            Intent.EXTRA_TEXT,
                            "Study smarter with Verner! https://play.google.com/store/apps/details?id=${context.packageName}",
                        )
                    }
                    context.startActivity(Intent.createChooser(shareIntent, "Share Verner"))
                }
                SettingsLink(Icons.Filled.Public, RnAccent.emerald, "Open website", "harindrasah.com.np") {
                    openUrl(context, "https://harindrasah.com.np")
                }
                SettingsLink(Icons.Filled.Campaign, RnAccent.amber, "What's New", "Platform updates for Plus and above") {
                    onNavigatePath("/changelog")
                }
                SettingsLink(Icons.Filled.Info, RnAccent.emerald, "Status", "Live service status") {
                    onNavigatePath("/status")
                }
            }
        }
    }
}

/** Open this app's notification settings on the device (per-app page when possible). */
private fun openNotificationSettings(context: android.content.Context) {
    val perApp = Intent("android.settings.APP_NOTIFICATION_SETTINGS").apply {
        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        putExtra("android.provider.extra.APP_PACKAGE", context.packageName)
    }
    val fallback = Intent(android.provider.Settings.ACTION_APPLICATION_DETAILS_SETTINGS).apply {
        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        data = android.net.Uri.fromParts("package", context.packageName, null)
    }
    runCatching { context.startActivity(perApp) }
        .onFailure { runCatching { context.startActivity(fallback) } }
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
    Row(
        modifier = Modifier.horizontalScroll(rememberScrollState()),
        horizontalArrangement = Arrangement.spacedBy(4.dp),
    ) {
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
                    mode.displayLabel,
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

/** "9:00 AM" for hour 9 (24 h input). */
internal fun formatHour(hour: Int): String {
    val h12 = when {
        hour == 0 -> 12
        hour in 1..12 -> hour
        else -> hour - 12
    }
    return "$h12:00 ${if (hour < 12) "AM" else "PM"}"
}

/** Reverse of [formatHour] for the picker labels (defaults to 9 AM). */
internal fun hourFromLabel(label: String): Int {
    val h = label.substringBefore(':').trim().toIntOrNull() ?: return 9
    val pm = label.contains("PM", ignoreCase = true)
    return when {
        pm && h != 12 -> h + 12
        !pm && h == 12 -> 0
        else -> h
    }
}

/**
 * QR matrix (29x29, version 3, error correction M, no quiet zone) of
 * `https://harindrasah.com.np/profile`, generated once offline. Rendered as a
 * constant so the app needs no QR dependency; regenerate if the URL changes.
 */
private val PROFILE_QR_ROWS = listOf(
    "11111110110010011010001111111",
    "10000010101110001001001000001",
    "10111010110000011000101011101",
    "10111010011000001111101011101",
    "10111010111100111011001011101",
    "10000010000110011000101000001",
    "11111110101010101010101111111",
    "00000000001001011010100000000",
    "10011111110011001101010010111",
    "01101001101111001111000110110",
    "11100110111001011000101010100",
    "10111100010011000111100101001",
    "01000011010001011000101100001",
    "00011100101101111000101111111",
    "11010111110001011011001000101",
    "10101000100010000010101010101",
    "11010011000000100011100001000",
    "11000100010001110011110010110",
    "11101011010110010001011011001",
    "11100000100010100001101011100",
    "11111011010101101101111111110",
    "00000000111000110000100011000",
    "11111110101000110111101011000",
    "10000010101110110111100010000",
    "10111010101101111001111111011",
    "10111010111100011000010000001",
    "10111010000010110111010110111",
    "10000010010101010011001011101",
    "11111110111110000001100100000",
)

/** My QR Code sheet: the profile link as a scannable QR + the URL itself. */
@Composable
private fun ProfileQrDialog(profileUrl: String, onDismiss: () -> Unit) {
    AlertDialog(
        onDismissRequest = onDismiss,
        confirmButton = {
            TextButton(onClick = onDismiss) { Text("Done") }
        },
        title = { Text("My QR Code") },
        text = {
            Column(
                Modifier.fillMaxWidth(),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                Text(
                    "Share your profile with others",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
                androidx.compose.foundation.Canvas(
                    Modifier
                        .size(220.dp)
                        .background(androidx.compose.ui.graphics.Color.White)
                        .padding(12.dp),
                ) {
                    val n = PROFILE_QR_ROWS.size
                    val cell = size.minDimension / n
                    for (y in 0 until n) {
                        val row = PROFILE_QR_ROWS[y]
                        for (x in 0 until n) {
                            if (row[x] == '1') {
                                drawRect(
                                    color = androidx.compose.ui.graphics.Color.Black,
                                    topLeft = androidx.compose.ui.geometry.Offset(x * cell, y * cell),
                                    size = androidx.compose.ui.geometry.Size(cell, cell),
                                )
                            }
                        }
                    }
                }
                Text(
                    profileUrl,
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        },
    )
}

/** Screenshot row value: current label + a small dropdown chevron (Theme / Text Size / Language). */
@Composable
private fun DropdownValue(label: String, options: List<String>, onSelect: (String) -> Unit) {
    var open by remember { mutableStateOf(false) }
    Box {
        Row(
            Modifier
                .clip(RoundedCornerShape(8.dp))
                .clickable { open = true }
                .padding(horizontal = 6.dp, vertical = 4.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(6.dp),
        ) {
            Text(
                label,
                style = MaterialTheme.typography.labelMedium,
                fontWeight = FontWeight.Medium,
                color = MaterialTheme.colorScheme.onSurface,
            )
            Icon(
                Icons.Filled.ExpandMore,
                contentDescription = "Choose $label",
                modifier = Modifier.size(16.dp),
                tint = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
        DropdownMenu(expanded = open, onDismissRequest = { open = false }) {
            options.forEach { option ->
                DropdownMenuItem(
                    text = { Text(option, style = MaterialTheme.typography.labelMedium) },
                    onClick = {
                        open = false
                        onSelect(option)
                    },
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

@Composable
private fun FirstPassSection(
    visit: androidx.compose.runtime.MutableState<SectionVisit>,
    scroll: androidx.compose.foundation.ScrollState,
    card: Boolean,
    content: @Composable () -> Unit,
) {
    if (visit.value == SectionVisit.PASSED) {
        Row(
            Modifier.fillMaxWidth()
                .then(if (card) Modifier.background(MaterialTheme.colorScheme.surface, RoundedCornerShape(18.dp)) else Modifier)
                .padding(vertical = 18.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            val tint = MaterialTheme.colorScheme.onSurfaceVariant
            Icon(Icons.Filled.Info, null, Modifier.size(18.dp), tint = tint)
            Text("Content unavailable", style = MaterialTheme.typography.bodySmall, color = tint)
        }
    } else {
        Box(Modifier.fillMaxWidth().onGloballyPositioned { coordinates ->
            val visible = coordinates.boundsInWindow().height
            visit.value = visit.value.afterLayout(visible, coordinates.size.height, scroll.isScrollInProgress)
        }) { content() }
    }
}
