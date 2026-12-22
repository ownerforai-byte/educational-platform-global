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
import com.ravikisan.platform.compose.core.contract.UserDto

internal data class PostLoginNotificationSpec(
    val id: Int,
    val kind: String,
    val title: String,
    val body: String,
    val navigateTo: String,
    val channelId: String,
    val highPriority: Boolean = false,
)

/**
 * Local notification dispatcher using official Verner branding,
 * notification icon (`ic_notification`), and launcher large icon (`ic_launcher`).
 *
 * The app name appears ONCE per notification, in the title. [OFFICIAL_NAME]
 * survives only as the brand constant for [BRAND_TEAL]-style styling and is
 * deliberately NOT set as the notification sub-text (that printed a second
 * "Verner" under the title).
 */
object AppNotificationHelper {

    const val OFFICIAL_NAME = "Verner"
    const val BRAND_TEAL = 0xFF0D9488.toInt()
    private const val DEDUP_WINDOW_MS = 5_000L
    private const val FEATURE_COOLDOWN_MS = 24L * 60L * 60L * 1000L
    private const val PREFS_NAME = "rn_post_login_notifs"
    private const val KEY_FEATURE_CURSOR = "feature_cursor"
    private const val KEY_LAST_FEATURE_AT = "last_feature_at_"
    private const val KEY_LAST_PLAN_AT = "last_plan_at_"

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
            title = "Welcome to Verner",
            body = "Signed in$nameSuffix. Your study space is ready.",
        )
    }

    /**
     * Delivers one timed post-login sequence notification (see
     * `data/notifications/PostLoginSequence.kt`): member welcome / potential /
     * upgrade steps and owner recall reminders.
     */
    fun showSequenceNotification(
        context: Context,
        id: Int,
        kind: String,
        title: String,
        body: String,
        navigateTo: String,
        highPriority: Boolean = false,
    ) {
        showBrandedNotification(
            context = context,
            notificationId = id,
            kind = kind,
            title = title,
            body = body,
            channelId = if (kind == "owner_recall") RnApp.CHANNEL_UPDATES else RnApp.CHANNEL_ACCOUNT,
            navigateTo = navigateTo,
            priority = if (highPriority) NotificationCompat.PRIORITY_HIGH else NotificationCompat.PRIORITY_DEFAULT,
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
            title = "Welcome to Verner!",
            body = "Hi$nameSuffix, your account is ready. Explore NEB notes, PYQs, labs, and Verner AI.",
        )
    }

    /**
     * Dispatches concise post-login feature & plan notifications (max once per 24h
     * per user) so newly logged-in members discover AI, Notes/PDFs, PYQs,
     * Periodic Table, Community, and Plan upgrades in a single tap.
     */
    fun showPostLoginFeatureAndPlanNotifications(context: Context, user: UserDto?) {
        val appContext = context.applicationContext
        val uidKey = user?.id?.takeIf { it.isNotBlank() } ?: "anon"
        val prefs = runCatching {
            appContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        }.getOrNull()
        val nowMs = System.currentTimeMillis()
        val cursor = prefs?.getInt(KEY_FEATURE_CURSOR, 0) ?: 0
        val specs = resolvePostLoginPlanAndFeatureSpecs(user, cursor)
        if (specs.isEmpty()) return

        var shownFeature = false
        for (spec in specs) {
            val cooldownKey = if (spec.kind == "plan_upgrade") {
                "$KEY_LAST_PLAN_AT$uidKey"
            } else {
                "$KEY_LAST_FEATURE_AT$uidKey"
            }
            val lastAt = prefs?.getLong(cooldownKey, 0L) ?: 0L
            if (lastAt > 0L && nowMs - lastAt < FEATURE_COOLDOWN_MS) continue

            showBrandedNotification(
                context = appContext,
                notificationId = spec.id,
                kind = spec.kind,
                title = spec.title,
                body = spec.body,
                channelId = spec.channelId,
                navigateTo = spec.navigateTo,
                priority = if (spec.highPriority) NotificationCompat.PRIORITY_HIGH else NotificationCompat.PRIORITY_DEFAULT,
            )
            prefs?.edit()?.putLong(cooldownKey, nowMs)?.apply()
            if (spec.kind != "plan_upgrade") shownFeature = true
        }
        if (shownFeature) {
            prefs?.edit()?.putInt(KEY_FEATURE_CURSOR, (cursor + 1) % FEATURE_SPOTS.size)?.apply()
        }
    }

    internal fun resolvePostLoginPlanAndFeatureSpecs(
        user: UserDto?,
        featureIndex: Int,
    ): List<PostLoginNotificationSpec> {
        val items = mutableListOf<PostLoginNotificationSpec>()
        val role = user?.role?.trim()?.lowercase().orEmpty()
        val plan = (user?.plan ?: user?.tier)?.trim()?.lowercase().orEmpty()
        if (role != "owner" && plan != "pro") {
            items += PostLoginNotificationSpec(
                id = 4103,
                kind = "plan_upgrade",
                title = "Upgrade your plan",
                body = "Upgrade your plan and improve your access to notes, labs, and Verner AI.",
                navigateTo = "/plans",
                channelId = RnApp.CHANNEL_FEATURES,
                highPriority = true,
            )
        }
        val spot = FEATURE_SPOTS[((featureIndex % FEATURE_SPOTS.size) + FEATURE_SPOTS.size) % FEATURE_SPOTS.size]
        items += spot
        return items
    }

    private fun showAccountNotification(
        context: Context,
        notificationId: Int,
        kind: String,
        title: String,
        body: String,
    ) = showBrandedNotification(
        context = context,
        notificationId = notificationId,
        kind = kind,
        title = title,
        body = body,
        channelId = RnApp.CHANNEL_ACCOUNT,
        navigateTo = kind,
        priority = NotificationCompat.PRIORITY_HIGH,
    )

    private fun showBrandedNotification(
        context: Context,
        notificationId: Int,
        kind: String,
        title: String,
        body: String,
        channelId: String,
        navigateTo: String,
        priority: Int,
    ) {
        val appContext = context.applicationContext
        DeviceInbox.record(appContext, kind, title, body)
        val intent = Intent(appContext, MainActivity::class.java).apply {
            addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP)
            putExtra(MainActivity.EXTRA_KIND, kind)
            putExtra(MainActivity.EXTRA_NAVIGATE_TO, navigateTo)
            putExtra(MainActivity.EXTRA_DEEP_LINK, navigateTo)
        }
        val pendingFlags = PendingIntent.FLAG_UPDATE_CURRENT or
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) PendingIntent.FLAG_IMMUTABLE else 0

        runCatching {
            val pendingIntent = PendingIntent.getActivity(appContext, notificationId, intent, pendingFlags)
            val largeIcon = runCatching {
                BitmapFactory.decodeResource(appContext.resources, R.mipmap.ic_launcher)
            }.getOrNull()

            val builder = NotificationCompat.Builder(appContext, channelId)
                .setSmallIcon(R.drawable.ic_notification)
                .setColor(BRAND_TEAL)
                .setContentTitle(title)
                .setContentText(body)
                .setStyle(NotificationCompat.BigTextStyle().bigText(body))
                .setAutoCancel(true)
                .setCategory(NotificationCompat.CATEGORY_STATUS)
                .setPriority(priority)
                .setContentIntent(pendingIntent)
            if (largeIcon != null) {
                builder.setLargeIcon(largeIcon)
            }

            NotificationManagerCompat.from(appContext).notify(notificationId, builder.build())
        }
    }

    private val FEATURE_SPOTS = listOf(
        PostLoginNotificationSpec(
            id = 4104,
            kind = "feature_ai_veer",
            title = "Verner AI is ready",
            body = "Ask doubts, solve math, and build diagrams with Verner AI.",
            navigateTo = "/ai",
            channelId = RnApp.CHANNEL_FEATURES,
        ),
        PostLoginNotificationSpec(
            id = 4105,
            kind = "feature_notes_streams",
            title = "All unit notes & PDFs",
            body = "Open NEB Class 11–12 notes and direct solution streams.",
            navigateTo = "/resources",
            channelId = RnApp.CHANNEL_FEATURES,
        ),
        PostLoginNotificationSpec(
            id = 4106,
            kind = "feature_practice_exams",
            title = "Practice PYQs & quizzes",
            body = "Try NEB past papers, CEE sets, and instant mock tests.",
            navigateTo = "/practice",
            channelId = RnApp.CHANNEL_FEATURES,
        ),
        PostLoginNotificationSpec(
            id = 4107,
            kind = "feature_periodic_labs",
            title = "Periodic Table & Labs",
            body = "Explore the interactive periodic table, formulas, and labs.",
            navigateTo = "/periodic-table",
            channelId = RnApp.CHANNEL_FEATURES,
        ),
        PostLoginNotificationSpec(
            id = 4108,
            kind = "feature_community",
            title = "Student community",
            body = "Discuss doubts and study with NEB peers.",
            navigateTo = "/ai/community",
            channelId = RnApp.CHANNEL_FEATURES,
        ),
    )
}
