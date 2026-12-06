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
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import com.ravikisan.platform.compose.data.auth.GoogleSignInManager
import com.ravikisan.platform.compose.data.fcm.FcmRegistrar
import com.ravikisan.platform.compose.navigation.PendingRoute
import com.ravikisan.platform.compose.navigation.RnNavHost
import com.ravikisan.platform.compose.navigation.Routes
import com.ravikisan.platform.compose.ui.screens.auth.LocalGoogleSignInManager
import com.ravikisan.platform.compose.ui.theme.RnTheme
import dagger.hilt.android.AndroidEntryPoint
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
                setRecentsScreenshotEnabled(false)
            }
            enableEdgeToEdge()
            runCatching { initFcmNotifications() }
            runCatching { handleIntent(intent) }
            setContent {
                val themePref = remember {
                    com.ravikisan.platform.compose.core.theme.ThemePreference(applicationContext)
                }
                val themeMode by themePref.observeThemeMode().collectAsState()
                CompositionLocalProvider(
                    LocalGoogleSignInManager provides googleSignInManager,
                    LocalFcmRegistrar provides if (::fcmRegistrar.isInitialized) fcmRegistrar else null,
                ) {
                    RnTheme(themeMode = themeMode) {
                        RnNavHost()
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
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
            !fcmRegistrar.areNotificationsPermitted()
        ) {
            runCatching {
                notificationPermissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
            }
        }
    }

    /**
     * FCM tap-through deep links: handles both foreground notification intents
     * from [com.ravikisan.platform.compose.data.fcm.RnFirebaseMessagingService]
     * (`navigateTo`) and background system-tray FCM payloads (`kind` / `deepLink`).
     */
    private fun handleIntent(intent: Intent?) {
        try {
            if (intent == null) return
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
                else -> if (navigateTo.startsWith("/")) Routes.webPage(navigateTo, "Notification") else return
            }
            PendingRoute.post(target)
        } catch (e: Exception) {
            android.util.Log.e("MainActivity", "Failed to handle intent", e)
        }
    }

    companion object {
        /** Owner-controlled kill switch for the screenshot block. */
        const val ALLOW_SCREEN_CAPTURE: Boolean = false

        /** Extra keys written by [RnFirebaseMessagingService] or FCM background data. */
        const val EXTRA_NAVIGATE_TO: String = "navigateTo"
        const val EXTRA_ROOM_ID: String = "roomId"
        const val EXTRA_DEEP_LINK: String = "deepLink"
        const val EXTRA_KIND: String = "kind"
    }
}
