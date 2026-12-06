package com.ravikisan.platform.compose.data.fcm

import android.app.PendingIntent
import android.content.Intent
import android.graphics.BitmapFactory
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import com.google.firebase.messaging.FirebaseMessagingService
import com.google.firebase.messaging.RemoteMessage
import com.ravikisan.platform.compose.MainActivity
import com.ravikisan.platform.compose.R
import com.ravikisan.platform.compose.RnApp
import dagger.hilt.android.AndroidEntryPoint
import javax.inject.Inject

/**
 * Native FCM entry point. Handles incoming push notifications from Cloud Functions
 * and shows system-tray notifications with official Verner branding
 * and deep links to relevant screens.
 */
@AndroidEntryPoint
class RnFirebaseMessagingService : FirebaseMessagingService() {

    @Inject
    lateinit var fcmRegistrar: FcmRegistrar

    override fun onNewToken(token: String) {
        super.onNewToken(token)
        if (::fcmRegistrar.isInitialized) {
            fcmRegistrar.onNewDeviceToken(token)
        }
    }

    override fun onMessageReceived(message: RemoteMessage) {
        val data = message.data
        val kind = data["kind"]

        when (kind) {
            "welcome", "account_created" -> showWelcomeNotification(message, data)
            "login_success", "new_device_login" -> showLoginSuccessNotification(message, data)
            "plan_upgrade" -> showFeatureOrPlanNotification(
                message = message,
                data = data,
                kind = "plan_upgrade",
                defaultTitle = "Upgrade your plan",
                defaultBody = "Upgrade your plan and improve your access to notes, labs, and Veer AI.",
                defaultRoute = "/plans",
                priority = NotificationCompat.PRIORITY_HIGH,
            )
            "feature_ai_veer" -> showFeatureOrPlanNotification(
                message = message,
                data = data,
                kind = "feature_ai_veer",
                defaultTitle = "Veer AI is ready",
                defaultBody = "Ask doubts, solve math, and build diagrams with Veer AI.",
                defaultRoute = "/ai",
            )
            "feature_notes_streams" -> showFeatureOrPlanNotification(
                message = message,
                data = data,
                kind = "feature_notes_streams",
                defaultTitle = "All unit notes & PDFs",
                defaultBody = "Open NEB Class 11–12 notes and direct solution streams.",
                defaultRoute = "/resources",
            )
            "feature_practice_exams" -> showFeatureOrPlanNotification(
                message = message,
                data = data,
                kind = "feature_practice_exams",
                defaultTitle = "Practice PYQs & quizzes",
                defaultBody = "Try NEB past papers, CEE sets, and instant mock tests.",
                defaultRoute = "/practice",
            )
            "feature_periodic_labs" -> showFeatureOrPlanNotification(
                message = message,
                data = data,
                kind = "feature_periodic_labs",
                defaultTitle = "Periodic Table & Labs",
                defaultBody = "Explore the interactive periodic table, formulas, and labs.",
                defaultRoute = "/periodic-table",
            )
            "feature_community" -> showFeatureOrPlanNotification(
                message = message,
                data = data,
                kind = "feature_community",
                defaultTitle = "Student community",
                defaultBody = "Discuss doubts and study with NEB peers.",
                defaultRoute = "/ai/community",
            )
            "chat_message" -> showChatNotification(message, data)
            "quiz_result" -> showQuizResultNotification(message, data)
            "new_note" -> showNewNoteNotification(message, data)
            "streak_reminder" -> showStreakReminderNotification(message, data)
            "achievement" -> showAchievementNotification(message, data)
            "social", "community_activity" -> showSocialNotification(message, data)
            "announcement" -> showAnnouncementNotification(message, data)
            // Owner decisions (approve / reject / re-tier / sparks) all land on
            // the account channel; the deep link decides the screen on tap.
            "account_approved", "account_rejected", "account_suspended",
            "tier_changed", "sparks_granted" -> showAccountApprovedNotification(message, data)
            else -> showGenericNotification(message)
        }
    }

    // ── Account welcome & login confirmations ───────────────────────────

    private fun showWelcomeNotification(message: RemoteMessage, data: Map<String, String>) {
        val title = message.notification?.title ?: data["title"] ?: "Welcome to Verner!"
        val body = message.notification?.body ?: data["body"]
            ?: "Your account is ready. Explore NEB notes, PYQs, labs, and Veer AI."
        val intent = Intent(this, MainActivity::class.java).apply {
            addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP)
            putExtra(MainActivity.EXTRA_NAVIGATE_TO, "welcome")
        }
        showNotification(
            id = "welcome".hashCode(),
            title = title,
            body = body,
            channelId = RnApp.CHANNEL_ACCOUNT,
            intent = intent,
            category = NotificationCompat.CATEGORY_STATUS,
            priority = NotificationCompat.PRIORITY_HIGH,
        )
    }

    private fun showLoginSuccessNotification(message: RemoteMessage, data: Map<String, String>) {
        val title = message.notification?.title ?: data["title"] ?: "Welcome to Verner"
        val body = message.notification?.body ?: data["body"]
            ?: "Signed in. Your study space is ready."
        val intent = Intent(this, MainActivity::class.java).apply {
            addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP)
            putExtra(MainActivity.EXTRA_NAVIGATE_TO, "login_success")
        }
        showNotification(
            id = message.messageId?.hashCode() ?: "login_success".hashCode(),
            title = title,
            body = body,
            channelId = RnApp.CHANNEL_ACCOUNT,
            intent = intent,
            category = NotificationCompat.CATEGORY_STATUS,
            priority = NotificationCompat.PRIORITY_HIGH,
        )
    }

    private fun showFeatureOrPlanNotification(
        message: RemoteMessage,
        data: Map<String, String>,
        kind: String,
        defaultTitle: String,
        defaultBody: String,
        defaultRoute: String,
        priority: Int = NotificationCompat.PRIORITY_DEFAULT,
    ) {
        val title = message.notification?.title ?: data["title"] ?: defaultTitle
        val body = message.notification?.body ?: data["body"] ?: data["message"] ?: defaultBody
        val deepLink = data["deepLink"] ?: data["navigateTo"] ?: defaultRoute
        val intent = Intent(this, MainActivity::class.java).apply {
            addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP)
            putExtra(MainActivity.EXTRA_KIND, kind)
            putExtra(MainActivity.EXTRA_NAVIGATE_TO, deepLink)
            putExtra(MainActivity.EXTRA_DEEP_LINK, deepLink)
        }
        showNotification(
            id = kind.hashCode(),
            title = title,
            body = body,
            channelId = RnApp.CHANNEL_FEATURES,
            intent = intent,
            category = NotificationCompat.CATEGORY_RECOMMENDATION,
            priority = priority,
        )
    }

    // ── Chat message notifications ──────────────────────────────────────

    private fun showChatNotification(message: RemoteMessage, data: Map<String, String>) {
        val title = message.notification?.title ?: data["senderName"] ?: "New message"
        val body = message.notification?.body ?: data["text"] ?: "Sent a message"
        val roomId = data["roomId"] ?: ""

        val intent = Intent(this, MainActivity::class.java).apply {
            addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP)
            putExtra("navigateTo", "chat")
            putExtra("roomId", roomId)
        }

        showNotification(
            id = roomId.hashCode(),
            title = title,
            body = body,
            channelId = RnApp.CHANNEL_CHAT,
            intent = intent,
            category = NotificationCompat.CATEGORY_MESSAGE,
            priority = NotificationCompat.PRIORITY_HIGH,
            groupKey = "chat_messages",
        )
    }

    // ── Quiz result notifications ──────────────────────────────────────

    private fun showQuizResultNotification(message: RemoteMessage, data: Map<String, String>) {
        val title = message.notification?.title ?: data["title"] ?: "Quiz Result"
        val body = message.notification?.body ?: data["message"] ?: "Your quiz has been graded!"
        val quizId = data["quizId"]
        val subject = data["subject"]

        val intent = Intent(this, MainActivity::class.java).apply {
            addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP)
            putExtra("navigateTo", "quiz_result")
            putExtra("quizId", quizId)
            putExtra("subject", subject)
        }

        showNotification(
            id = quizId?.hashCode() ?: message.messageId?.hashCode() ?: System.currentTimeMillis().toInt(),
            title = title,
            body = body,
            channelId = RnApp.CHANNEL_GENERAL,
            intent = intent,
            category = NotificationCompat.CATEGORY_STATUS,
        )
    }

    // ── New note notifications ──────────────────────────────────────

    private fun showNewNoteNotification(message: RemoteMessage, data: Map<String, String>) {
        val title = message.notification?.title ?: "New Notes Available"
        val body = message.notification?.body ?: data["message"] ?: "New study material has been added."
        val subject = data["subject"]
        val unit = data["unit"]

        val intent = Intent(this, MainActivity::class.java).apply {
            addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP)
            putExtra("navigateTo", "notes")
            putExtra("subject", subject)
            putExtra("unit", unit)
        }

        showNotification(
            id = "${subject.orEmpty()}:${unit.orEmpty()}:${message.messageId ?: System.currentTimeMillis()}".hashCode(),
            title = title,
            body = body,
            channelId = RnApp.CHANNEL_UPDATES,
            intent = intent,
            category = NotificationCompat.CATEGORY_RECOMMENDATION,
        )
    }

    // ── Streak reminder notifications ──────────────────────────────────────

    private fun showStreakReminderNotification(message: RemoteMessage, data: Map<String, String>) {
        val title = message.notification?.title ?: "Keep Your Streak!"
        val body = message.notification?.body ?: data["message"] ?: "Don't break your learning streak today!"

        val intent = Intent(this, MainActivity::class.java).apply {
            addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP)
            putExtra("navigateTo", "streaks")
        }

        showNotification(
            id = "streak_reminder".hashCode(),
            title = title,
            body = body,
            channelId = RnApp.CHANNEL_GENERAL,
            intent = intent,
            category = NotificationCompat.CATEGORY_REMINDER,
            priority = NotificationCompat.PRIORITY_HIGH,
        )
    }

    // ── Achievement notifications ──────────────────────────────────────

    private fun showAchievementNotification(message: RemoteMessage, data: Map<String, String>) {
        val title = message.notification?.title ?: "Achievement Unlocked!"
        val body = message.notification?.body ?: data["message"] ?: "You've earned a new achievement!"
        val achievementId = data["achievementId"]

        val intent = Intent(this, MainActivity::class.java).apply {
            addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP)
            putExtra("navigateTo", "achievements")
            putExtra("achievementId", achievementId)
        }

        showNotification(
            id = achievementId?.hashCode() ?: message.messageId?.hashCode() ?: System.currentTimeMillis().toInt(),
            title = title,
            body = body,
            channelId = RnApp.CHANNEL_GENERAL,
            intent = intent,
            category = NotificationCompat.CATEGORY_STATUS,
            priority = NotificationCompat.PRIORITY_HIGH,
        )
    }

    // ── Social & Community notifications ────────────────────────────────

    private fun showSocialNotification(message: RemoteMessage, data: Map<String, String>) {
        val title = message.notification?.title ?: data["title"] ?: "Community Update"
        val body = message.notification?.body ?: data["message"] ?: data["body"] ?: "New activity in your community."
        val postId = data["postId"]
        val notificationId = data["notificationId"]

        val intent = Intent(this, MainActivity::class.java).apply {
            addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP)
            putExtra("navigateTo", "community")
            putExtra("postId", postId)
        }

        showNotification(
            id = notificationId?.hashCode() ?: message.messageId?.hashCode() ?: System.currentTimeMillis().toInt(),
            title = title,
            body = body,
            channelId = RnApp.CHANNEL_COMMUNITY,
            intent = intent,
            category = NotificationCompat.CATEGORY_SOCIAL,
            priority = NotificationCompat.PRIORITY_HIGH,
            groupKey = "social",
        )
    }

    // ── Announcement notifications ──────────────────────────────────────

    private fun showAnnouncementNotification(message: RemoteMessage, data: Map<String, String>) {
        val title = message.notification?.title ?: data["title"] ?: "Announcement"
        val body = message.notification?.body ?: data["message"] ?: "New announcement from Verner."
        val announcementId = data["announcementId"]

        val intent = Intent(this, MainActivity::class.java).apply {
            addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP)
            putExtra("navigateTo", "announcement")
            putExtra("announcementId", announcementId)
        }

        showNotification(
            id = announcementId?.hashCode() ?: message.messageId?.hashCode() ?: System.currentTimeMillis().toInt(),
            title = title,
            body = body,
            channelId = RnApp.CHANNEL_UPDATES,
            intent = intent,
            category = NotificationCompat.CATEGORY_EVENT,
        )
    }

    // ── Account approved notifications ──────────────────────────────────

    private fun showAccountApprovedNotification(message: RemoteMessage, data: Map<String, String>) {
        val title = message.notification?.title ?: data["title"] ?: "Your account is active"
        val body = message.notification?.body ?: data["body"] ?: "Sign in to start learning on Verner."
        // The deep link is the destination when present (approval → home,
        // tier → billing, sparks → wallet); the kind is the fallback.
        val target = data["deepLink"]?.takeIf { it.isNotBlank() }
            ?: data["kind"]?.takeIf { it.isNotBlank() }
            ?: "account_approved"

        val intent = Intent(this, MainActivity::class.java).apply {
            addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP)
            putExtra("navigateTo", target)
        }

        showNotification(
            id = target.hashCode(),
            title = title,
            body = body,
            channelId = RnApp.CHANNEL_ACCOUNT,
            intent = intent,
            category = NotificationCompat.CATEGORY_STATUS,
            priority = NotificationCompat.PRIORITY_HIGH,
        )
    }

    // ── Fallback for unknown / generic notifications ────────────────────

    private fun showGenericNotification(message: RemoteMessage) {
        val data = message.data
        val title = message.notification?.title ?: data["title"] ?: return
        val body = message.notification?.body ?: data["body"] ?: data["message"] ?: ""
        val deepLink = data["deepLink"] ?: data["navigateTo"]

        val intent = Intent(this, MainActivity::class.java).apply {
            addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP)
            if (!deepLink.isNullOrBlank()) {
                putExtra("deepLink", deepLink)
                putExtra("navigateTo", deepLink)
            } else {
                putExtra("navigateTo", "notifications")
            }
        }

        showNotification(
            id = message.messageId?.hashCode() ?: System.currentTimeMillis().toInt(),
            title = title,
            body = body,
            channelId = RnApp.CHANNEL_GENERAL,
            intent = intent,
        )
    }

    // ── Helper to show notification ──────────────────────────────────────

    private fun showNotification(
        id: Int,
        title: String,
        body: String,
        channelId: String,
        intent: Intent,
        category: String? = null,
        priority: Int = NotificationCompat.PRIORITY_DEFAULT,
        groupKey: String? = null,
    ) {
        val pendingFlags = PendingIntent.FLAG_UPDATE_CURRENT or
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) PendingIntent.FLAG_IMMUTABLE else 0

        val pendingIntent = PendingIntent.getActivity(this, id, intent, pendingFlags)
        val largeIcon = runCatching {
            BitmapFactory.decodeResource(resources, R.mipmap.ic_launcher)
        }.getOrNull()

        val notification = NotificationCompat.Builder(this, channelId)
            .setSmallIcon(R.drawable.ic_notification)
            .setColor(AppNotificationHelper.BRAND_TEAL)
            .setSubText(AppNotificationHelper.OFFICIAL_NAME)
            .setContentTitle(title)
            .setContentText(body)
            .setStyle(NotificationCompat.BigTextStyle().bigText(body))
            .setAutoCancel(true)
            .setPriority(priority)
            .setContentIntent(pendingIntent)
            .apply {
                if (largeIcon != null) setLargeIcon(largeIcon)
                category?.let { setCategory(it) }
                groupKey?.let { setGroup(it) }
            }
            .build()

        try {
            NotificationManagerCompat.from(this).notify(id, notification)
        } catch (_: SecurityException) {
            // POST_NOTIFICATIONS not granted; silently drop.
        }
    }
}
