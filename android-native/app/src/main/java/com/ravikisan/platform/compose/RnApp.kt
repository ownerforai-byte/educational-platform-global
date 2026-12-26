package com.ravikisan.platform.compose

import android.app.Application
import android.app.NotificationChannel
import android.app.NotificationManager
import android.os.Build
import coil.ImageLoader
import coil.ImageLoaderFactory
import coil.disk.DiskCache
import coil.memory.MemoryCache
import com.ravikisan.platform.compose.core.network.LiveConnectionObserver
import dagger.hilt.android.HiltAndroidApp
import java.io.File

@HiltAndroidApp
class RnApp : Application(), ImageLoaderFactory {
    override fun onCreate() {
        super.onCreate()
        runCatching {
            com.ravikisan.platform.compose.core.security.AppCheckInitializer.install(this)
        }
        com.ravikisan.platform.compose.core.AppServiceCoordinator.registerDefaults(this)
        runCatching { ru.noties.jlatexmath.JLatexMathAndroid.init(this) }
        runCatching { com.ravikisan.platform.compose.ui.components.ads.AppOpenAdManager.install(this) }
        createNotificationChannels()
    }

    /**
     * One-time fast global image cache (25% RAM + 100 MB disk) so avatars,
     * thumbnails, and community/feed photos load once and render instantaneously.
     */
    override fun newImageLoader(): ImageLoader =
        ImageLoader.Builder(this)
            .memoryCache {
                MemoryCache.Builder(this)
                    .maxSizePercent(0.25)
                    .build()
            }
            .diskCache {
                DiskCache.Builder()
                    .directory(File(cacheDir, "rn_image_cache"))
                    .maxSizeBytes(100L * 1024L * 1024L)
                    .build()
            }
            .crossfade(180)
            .respectCacheHeaders(false)
            .build()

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
