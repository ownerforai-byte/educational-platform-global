package com.ravikisan.platform.compose

import android.app.Application
import android.app.NotificationChannel
import android.app.NotificationManager
import android.os.Build
import dagger.hilt.android.HiltAndroidApp

@HiltAndroidApp
class RnApp : Application() {
    override fun onCreate() {
        super.onCreate()
        runCatching { ru.noties.jlatexmath.JLatexMathAndroid.init(this) }
        createNotificationChannels()
    }

    /**
     * Create all notification channels required by local and FCM push payloads.
     * Channel IDs match the `android.notification.channelId` values sent from backend/FCM.
     */
    private fun createNotificationChannels() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return

        val manager = getSystemService(NotificationManager::class.java) ?: return

        val channels = listOf(
            NotificationChannel(
                CHANNEL_ACCOUNT,
                "Account & Security",
                NotificationManager.IMPORTANCE_HIGH,
            ).apply {
                description = "Sign-in confirmations, welcome messages, and account alerts"
                enableVibration(true)
            },
            NotificationChannel(
                CHANNEL_CHAT,
                "Chat Messages",
                NotificationManager.IMPORTANCE_HIGH,
            ).apply {
                description = "Real-time chat message notifications"
                enableVibration(true)
            },
            NotificationChannel(
                CHANNEL_COMMUNITY,
                "Community Activity",
                NotificationManager.IMPORTANCE_HIGH,
            ).apply {
                description = "Replies, reactions, and community updates"
                enableVibration(true)
            },
            NotificationChannel(
                CHANNEL_GENERAL,
                "General",
                NotificationManager.IMPORTANCE_HIGH,
            ).apply {
                description = "General app notifications"
            },
            NotificationChannel(
                CHANNEL_UPDATES,
                "App Updates",
                NotificationManager.IMPORTANCE_DEFAULT,
            ).apply {
                description = "New content and feature updates"
            },
            NotificationChannel(
                CHANNEL_FEATURES,
                "Features & Plans",
                NotificationManager.IMPORTANCE_DEFAULT,
            ).apply {
                description = "Study tools, plan access updates, and quick shortcuts"
            },
        )

        manager.createNotificationChannels(channels)
    }

    companion object {
        const val CHANNEL_ACCOUNT = "account_alerts"
        /** Must match `channelId: "chat_messages"` in Cloud Function payload. */
        const val CHANNEL_CHAT = "chat_messages"
        const val CHANNEL_COMMUNITY = "community_activity"
        const val CHANNEL_GENERAL = "general"
        const val CHANNEL_UPDATES = "app_updates"
        const val CHANNEL_FEATURES = "feature_access"
    }
}
