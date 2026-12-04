package com.ravikisan.platform.compose.data.fcm

import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.graphics.BitmapFactory
import android.os.Build
import android.os.SystemClock
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import com.ravikisan.platform.compose.MainActivity
import com.ravikisan.platform.compose.R
import com.ravikisan.platform.compose.RnApp

/**
 * Local notification dispatcher using official Ravikisan's Platform branding,
 * notification icon (`ic_notification`), and launcher large icon (`ic_launcher`).
 */
object AppNotificationHelper {

    const val OFFICIAL_NAME = "Ravikisan's Platform"
    const val BRAND_TEAL = 0xFF0D9488.toInt()
    private const val DEDUP_WINDOW_MS = 5_000L

    private val lock = Any()
    @Volatile
    private var lastLoginShownAtMs = 0L
    @Volatile
    private var lastWelcomeShownAtMs = 0L

    fun showLoginSuccessNotification(context: Context, displayName: String?) {
        val now = runCatching { SystemClock.elapsedRealtime() }.getOrDefault(0L)
        synchronized(lock) {
            if (now > 0L && now - lastLoginShownAtMs < DEDUP_WINDOW_MS) return
            lastLoginShownAtMs = now
        }
        val cleanName = displayName?.trim()?.takeIf { it.isNotEmpty() }
        val nameSuffix = cleanName?.let { ", $it" } ?: ""
        showAccountNotification(
            context = context,
            notificationId = 4101,
            kind = "login_success",
            title = "Successfully logged in",
            body = "Welcome back$nameSuffix to Ravikisan's Platform. Your study space is ready.",
        )
    }

    fun showWelcomeNotification(context: Context, displayName: String?) {
        val now = runCatching { SystemClock.elapsedRealtime() }.getOrDefault(0L)
        synchronized(lock) {
            if (now > 0L && now - lastWelcomeShownAtMs < DEDUP_WINDOW_MS) return
            lastWelcomeShownAtMs = now
        }
        val cleanName = displayName?.trim()?.takeIf { it.isNotEmpty() }
        val nameSuffix = cleanName?.let { ", $it" } ?: ""
        showAccountNotification(
            context = context,
            notificationId = 4102,
            kind = "welcome",
            title = "Welcome to Ravikisan's Platform!",
            body = "Hi$nameSuffix, your account is ready. Explore NEB notes, PYQs, labs, and Veer AI.",
        )
    }

    private fun showAccountNotification(
        context: Context,
        notificationId: Int,
        kind: String,
        title: String,
        body: String,
    ) {
        val appContext = context.applicationContext
        val intent = Intent(appContext, MainActivity::class.java).apply {
            addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP)
            putExtra(MainActivity.EXTRA_NAVIGATE_TO, kind)
        }
        val pendingFlags = PendingIntent.FLAG_UPDATE_CURRENT or
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) PendingIntent.FLAG_IMMUTABLE else 0

        runCatching {
            val pendingIntent = PendingIntent.getActivity(appContext, notificationId, intent, pendingFlags)
            val largeIcon = runCatching {
                BitmapFactory.decodeResource(appContext.resources, R.mipmap.ic_launcher)
            }.getOrNull()

            val builder = NotificationCompat.Builder(appContext, RnApp.CHANNEL_ACCOUNT)
                .setSmallIcon(R.drawable.ic_notification)
                .setColor(BRAND_TEAL)
                .setSubText(OFFICIAL_NAME)
                .setContentTitle(title)
                .setContentText(body)
                .setStyle(NotificationCompat.BigTextStyle().bigText(body))
                .setAutoCancel(true)
                .setCategory(NotificationCompat.CATEGORY_STATUS)
                .setPriority(NotificationCompat.PRIORITY_HIGH)
                .setContentIntent(pendingIntent)
            if (largeIcon != null) {
                builder.setLargeIcon(largeIcon)
            }

            NotificationManagerCompat.from(appContext).notify(notificationId, builder.build())
        }
    }
}
