package com.ravikisan.platform.compose

import android.Manifest
import android.content.Intent
import android.os.Build
import android.os.Bundle
import android.view.WindowManager
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.lifecycle.lifecycleScope
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.Density
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.platform.LocalContext
import com.ravikisan.platform.compose.core.i18n.LocalStrings
import com.ravikisan.platform.compose.core.i18n.RnLocale
import com.ravikisan.platform.compose.core.i18n.RnStrings
import com.ravikisan.platform.compose.core.network.WebAppBridge
import com.ravikisan.platform.compose.data.auth.GoogleSignInManager
import com.ravikisan.platform.compose.data.fcm.FcmRegistrar
import com.ravikisan.platform.compose.navigation.PendingRoute
import com.ravikisan.platform.compose.navigation.RnNavHost
import com.ravikisan.platform.compose.navigation.Routes
import com.ravikisan.platform.compose.ui.components.shell.AppUpdatePrompt
import com.ravikisan.platform.compose.ui.screens.auth.LocalGoogleSignInManager
import com.ravikisan.platform.compose.ui.theme.RnTheme
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.launch
import javax.inject.Inject

val LocalFcmRegistrar = compositionLocalOf<FcmRegistrar?> { null }

/**
 * Single-activity Compose host (plan §2.1). Owns the back stack, deep links and
 * configuration changes.
 */
@AndroidEntryPoint
class MainActivity : ComponentActivity() {

    @Inject
    lateinit var googleSignInManager: GoogleSignInManager

    @Inject
    lateinit var fcmRegistrar: FcmRegistrar

    private val notificationPermissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestPermission(),
    ) { granted ->
        if (granted && ::fcmRegistrar.isInitialized) {
            fcmRegistrar.subscribeToDefaultTopics()
            fcmRegistrar.registerForSignedInUser()
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        try {
            if (!ALLOW_SCREEN_CAPTURE) {
                window.setFlags(
                    WindowManager.LayoutParams.FLAG_SECURE,
                    WindowManager.LayoutParams.FLAG_SECURE,
                )
            }
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                setRecentsScreenshotEnabled(ALLOW_SCREEN_CAPTURE)
            }
            enableEdgeToEdge()
            runCatching { initFcmNotifications() }
            if (savedInstanceState == null || intent.data?.path != "/signup") runCatching { handleIntent(intent) }
            setContent {
                val themePref = remember {
                    com.ravikisan.platform.compose.core.theme.ThemePreference(applicationContext)
                }
                val themeMode by themePref.observeThemeMode().collectAsState()
                val themesEnabled by themePref.observeThemesEnabled().collectAsState()
                val themeIntensity by themePref.observeThemeIntensity().collectAsState()
                // Nepali/English: seeded from prefs once, then driven by a flow so
                // the Settings toggle re-renders the whole tree without a restart.
                val stringsContext = LocalContext.current
                LaunchedEffect(Unit) { RnLocale.seed(stringsContext) }
                val language by RnLocale.language.collectAsState()
                val strings = remember(language) { RnStrings(language) }
                CompositionLocalProvider(
                    LocalGoogleSignInManager provides googleSignInManager,
                    LocalFcmRegistrar provides if (::fcmRegistrar.isInitialized) fcmRegistrar else null,
                    LocalStrings provides strings,
                ) {
                    RnTheme(
                        themeMode = themeMode,
                        themesEnabled = themesEnabled,
                        themeIntensity = themeIntensity,
                    ) {
                        // Owner 2026-12-08: the Text Size setting must actually apply
                        // everywhere — scale the font through LocalDensity so every
                        // sp-sized text in the app grows with it.
                        val baseDensity = LocalDensity.current
                        val fontScale = runCatching {
                            getSharedPreferences("rn_appearance", MODE_PRIVATE).getFloat("font_scale", 1f)
                        }.getOrDefault(1f)
                        val scaledDensity = if (fontScale != 1f) {
                            Density(baseDensity.density, baseDensity.fontScale * fontScale)
                        } else {
                            baseDensity
                        }
                        CompositionLocalProvider(LocalDensity provides scaledDensity) {
                            // App-level "Update available" prompt: checked once
                            // per cold start (fail-open), shown above the NavHost
                            // — it is not a NavHost route. MainActivity is the
                            // Compose host here (RnApp is an Application), so
                            // this is where the prompt must be wired.
                            AppUpdatePrompt()
                            RnNavHost()
                            // Branded "Enable Notifications" sheet instead of the
                            // raw system allow/deny dialog. Shown once per install;
                            // "Open Settings" triggers the OS prompt when it can
                            // still be shown, else opens the app's settings page.
                            var showNotificationsSheet by rememberSaveable { mutableStateOf(false) }
                            LaunchedEffect(Unit) {
                                val prefs = getSharedPreferences("rn_notification_prefs", MODE_PRIVATE)
                                if (!prefs.getBoolean("enable_sheet_shown", false) &&
                                    !com.ravikisan.platform.compose.ui.components.common.areAppNotificationsEnabled(applicationContext)
                                ) {
                                    prefs.edit().putBoolean("enable_sheet_shown", true).apply()
                                    showNotificationsSheet = true
                                }
                            }
                            if (showNotificationsSheet) {
                                com.ravikisan.platform.compose.ui.components.common.EnableNotificationsSheet(
                                    appName = "Verner",
                                    onDismiss = { showNotificationsSheet = false },
                                    onEnabled = { showNotificationsSheet = false },
                                )
                            }
                        }
                    }
                }
            }
        } catch (e: Exception) {
            android.util.Log.e("MainActivity", "Failed to initialize app", e)
            finish()
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        handleIntent(intent)
    }

    private fun initFcmNotifications() {
        if (!::fcmRegistrar.isInitialized) return
        fcmRegistrar.subscribeToDefaultTopics()
        fcmRegistrar.registerForSignedInUser()
        // No raw allow/deny dialog at startup: the branded "Enable
        // Notifications" sheet is shown from the composition instead, and its
        // Open Settings button requests the OS permission when possible.
    }

    /**
     * FCM tap-through deep links: handles both foreground notification intents
     * from [com.ravikisan.platform.compose.data.fcm.RnFirebaseMessagingService]
     * (`navigateTo`) and background system-tray FCM payloads (`kind` / `deepLink`).
     *
     * Web → app handoff links (`rn://app/open?code=VN1.…`) are identified here
     * by shape alone and redeemed before navigating: a verified code carries its
     * own authorization, so the destination opens without a tier re-check.
     */
    private fun handleIntent(intent: Intent?) {
        try {
            if (intent == null) return
            val link = intent.data
            if (link?.scheme == "https" && link.host == "harindrasah.com.np" && link.path == "/signup") {
                val code = link.getQueryParameter("ref")?.uppercase().orEmpty()
                if (Regex("RN[A-Z0-9]{16}([A-Z0-9]{8})?").matches(code)) {
                    PendingRoute.post(Routes.AUTH_SIGNUP + "?ref=" + code)
                    return
                }
            }
            val handoffCode = intentHandoffCode(intent)
            if (handoffCode != null) {
                lifecycleScope.launch { redeemHandoffAndNavigate(handoffCode) }
                return
            }
            val navigateTo = intent.getStringExtra(EXTRA_NAVIGATE_TO)
                ?: intent.getStringExtra(EXTRA_DEEP_LINK)
                ?: intent.getStringExtra(EXTRA_KIND)
                ?: return
            val quizId = intent.getStringExtra("quizId")
            val subject = intent.getStringExtra("subject")
            val unit = intent.getStringExtra("unit")

            val target = when (navigateTo) {
                // Direct-message pushes open the AI tutor chat (the native chat
                // surface); the community feed is for community/social kinds.
                "chat", "chat_message" -> Routes.AI_TUTOR
                "community", "social", "community_activity",
                "feature_community", "/ai/community" -> Routes.COMMUNITY
                "plan_upgrade", "plans", "/plans", "billing", "/billing" -> Routes.BILLING
                "feature_ai_veer", "ai", "/ai" -> Routes.AI_TOOLS
                "feature_notes_streams", "resources", "/resources" -> Routes.RESOURCES
                "feature_practice_exams", "practice", "/practice" -> Routes.PRACTICE
                "feature_periodic_labs", "periodic_table", "/periodic-table" -> Routes.PERIODIC_TABLE
                "notifications" -> Routes.NOTIFICATIONS
                "quiz_result" -> if (!quizId.isNullOrBlank()) Routes.quiz(quizId) else Routes.PRACTICE_HISTORY
                "notes", "new_note" -> {
                    if (!subject.isNullOrBlank() && !unit.isNullOrBlank()) {
                        Routes.studyUnit("$subject:$unit")
                    } else {
                        Routes.NOTES_ARCHIVE
                    }
                }
                "streaks", "streak_reminder" -> Routes.STREAKS
                "achievements", "achievement" -> Routes.ACHIEVEMENTS
                "announcement", "announcements" -> Routes.ANNOUNCEMENTS
                "welcome", "account_created", "login_success", "new_device_login",
                "account_approved", "/welcome/approved", "/home" -> Routes.HOME
                "account_rejected", "account_suspended", "/welcome/pending" -> Routes.AUTH_LOGIN
                "tier_changed", "sparks_granted" -> {
                    // Deep link decides (billing vs wallet); fall back by kind.
                    if (navigateTo.startsWith("/")) {
                        Routes.webPage(navigateTo, "Notification")
                    } else if (navigateTo == "sparks_granted") {
                        Routes.CREDITS
                    } else {
                        Routes.BILLING
                    }
                }
                else -> if (
                    Regex("^/[A-Za-z0-9/._?&=%#-]*$").matches(navigateTo) &&
                        !navigateTo.startsWith("//") &&
                        !navigateTo.contains("..")
                ) Routes.webPage(navigateTo, "Notification") else return
            }
            PendingRoute.post(target)
        } catch (e: Exception) {
            android.util.Log.e("MainActivity", "Failed to handle intent", e)
        }
    }

    /** `rn://app/open?code=…` (any entry point) → the raw code, else null. */
    private fun intentHandoffCode(intent: Intent): String? {
        val data = intent.data ?: return null
        val looksLikeHandoff =
            data.scheme == "rn" && (data.path == "/open" || data.host == "open")
        if (!looksLikeHandoff) return null
        val code = data.getQueryParameter("code")
        val parsed = WebAppBridge.parse(code)
        if (parsed == null || !parsed.isWebToApp || parsed.isExpired()) return null
        return code
    }

    /**
     * Redeems a web → app code and opens its destination. The code already
     * proved direction + expiry locally; the backend then verifies the signed
     * MAC against its stored record and burns it, returning the real tier.
     * That verified tier is the authorization, so no tier gate applies here.
     */
    private suspend fun redeemHandoffAndNavigate(code: String) {
        val redeemed = WebAppBridge.redeem(code)
        val path = redeemed?.path?.takeIf { it.startsWith("/") } ?: "/formulas"
        val title = when {
            path.startsWith("/formulas") -> "Formula Sheets"
            else -> path.trim('/').substringAfterLast('/')
                .replace('-', ' ')
                .replaceFirstChar { it.uppercase() }
                .ifBlank { "Study View" }
        }
        PendingRoute.post(Routes.webPage(path, title))
    }

    companion object {
        /**
         * Allow screenshots/recents only in debug builds. Release builds always
         * enforce `FLAG_SECURE` and disable recents previews.
         */
        val ALLOW_SCREEN_CAPTURE: Boolean = BuildConfig.DEBUG

        /** Extra keys written by [RnFirebaseMessagingService] or FCM background data. */
        const val EXTRA_NAVIGATE_TO: String = "navigateTo"
        const val EXTRA_ROOM_ID: String = "roomId"
        const val EXTRA_DEEP_LINK: String = "deepLink"
        const val EXTRA_KIND: String = "kind"
    }
}
