package com.ravikisan.platform.compose.data.fcm

import android.app.PendingIntent
import android.content.Intent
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
 * and shows system-tray notifications with deep links to relevant screens.
 *
 * Supported notification kinds:
 * - chat_message: Opens specific chat room
 * - quiz_result: Opens quiz results
 * - new_note: Opens subject notes
 * - streak_reminder: Opens home/streak section
 * - achievement: Opens achievements screen
 * - social: Opens community/social
 * - announcement: General announcements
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
            "chat_message" -> showChatNotification(message, data)
            "quiz_result" -> showQuizResultNotification(message, data)
            "new_note" -> showNewNoteNotification(message, data)
            "streak_reminder" -> showStreakReminderNotification(message, data)
            "achievement" -> showAchievementNotification(message, data)
            "social" -> showSocialNotification(message, data)
            "announcement" -> showAnnouncementNotification(message, data)
            "account_approved" -> showAccountApprovedNotification(message, data)
            else -> showGenericNotification(message)
        }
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
            id = quizId?.hashCode() ?: message.messageId.hashCode(),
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
            id = "_".hashCode(),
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
            id = achievementId?.hashCode() ?: message.messageId.hashCode(),
            title = title,
            body = body,
            channelId = RnApp.CHANNEL_GENERAL,
            intent = intent,
            category = NotificationCompat.CATEGORY_STATUS,
            priority = NotificationCompat.PRIORITY_HIGH,
        )
    }

    // ── Social notifications ──────────────────────────────────────

    private fun showSocialNotification(message: RemoteMessage, data: Map<String, String>) {
        val title = message.notification?.title ?: data["title"] ?: "Community Update"
        val body = message.notification?.body ?: data["message"] ?: "New activity in your community."
        val postId = data["postId"]
        val notificationId = data["notificationId"]

        val intent = Intent(this, MainActivity::class.java).apply {
            addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP)
            putExtra("navigateTo", "community")
            putExtra("postId", postId)
        }

        showNotification(
            id = notificationId?.hashCode() ?: message.messageId.hashCode(),
            title = title,
            body = body,
            channelId = RnApp.CHANNEL_CHAT,
            intent = intent,
            category = NotificationCompat.CATEGORY_SOCIAL,
            groupKey = "social",
        )
    }

    // ── Announcement notifications ──────────────────────────────────────

    private fun showAnnouncementNotification(message: RemoteMessage, data: Map<String, String>) {
        val title = message.notification?.title ?: data["title"] ?: "Announcement"
        val body = message.notification?.body ?: data["message"] ?: "New announcement from Ravikisan."
        val announcementId = data["announcementId"]

        val intent = Intent(this, MainActivity::class.java).apply {
            addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP)
            putExtra("navigateTo", "announcement")
            putExtra("announcementId", announcementId)
        }

        showNotification(
            id = announcementId?.hashCode() ?: message.messageId.hashCode(),
            title = title,
            body = body,
            channelId = RnApp.CHANNEL_UPDATES,
            intent = intent,
            category = NotificationCompat.CATEGORY_EVENT,
        )
    }

    // ── Account approved notifications ──────────────────────────────────

    private fun showAccountApprovedNotification(message: RemoteMessage, data: Map<String, String>) {
        val title = message.notification?.title ?: data["title"] ?: "Your account is approved"
        val body = message.notification?.body ?: data["body"] ?: "Sign in to start learning."
        val deepLink = data["deepLink"]

        val intent = Intent(this, MainActivity::class.java).apply {
            addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP)
            putExtra("navigateTo", "account_approved")
            if (!deepLink.isNullOrBlank()) putExtra("deepLink", deepLink)
        }

        showNotification(
            id = "account_approved".hashCode(),
            title = title,
            body = body,
            channelId = RnApp.CHANNEL_GENERAL,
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

        val notification = NotificationCompat.Builder(this, channelId)
            .setSmallIcon(R.drawable.ic_notification)
            .setContentTitle(title)
            .setContentText(body)
            .setStyle(NotificationCompat.BigTextStyle().bigText(body))
            .setAutoCancel(true)
            .setPriority(priority)
            .setContentIntent(pendingIntent)
            .apply {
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
