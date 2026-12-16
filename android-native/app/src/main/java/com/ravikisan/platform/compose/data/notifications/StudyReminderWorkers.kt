package com.ravikisan.platform.compose.data.notifications

import android.content.Context
import androidx.work.CoroutineWorker
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.ExistingWorkPolicy
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.Worker
import androidx.work.WorkerParameters
import dagger.hilt.EntryPoint
import dagger.hilt.InstallIn
import dagger.hilt.android.EntryPointAccessors
import dagger.hilt.components.SingletonComponent
import com.ravikisan.platform.compose.RnApp
import com.ravikisan.platform.compose.data.fcm.AppNotificationHelper
import kotlinx.coroutines.flow.filterIsInstance
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.toList
import kotlinx.serialization.json.contentOrNull
import java.util.Calendar
import java.util.concurrent.TimeUnit

/**
 * Device-local notification preferences (the Settings switches), persisted
 * so they survive restarts - the previous switches were rememberSaveable only.
 */
class NotificationPrefs(context: Context) {
    private val prefs = context.applicationContext
        .getSharedPreferences(PREFS, Context.MODE_PRIVATE)

    var dailyReminder: Boolean
        get() = prefs.getBoolean(KEY_DAILY, false)
        set(v) = prefs.edit().putBoolean(KEY_DAILY, v).apply()

    /** Owner direction: study-awareness reminder every 7 minutes while on. */
    var studyAwareness: Boolean
        get() = prefs.getBoolean(KEY_AWARENESS, false)
        set(v) = prefs.edit().putBoolean(KEY_AWARENESS, v).apply()

    var streakAlerts: Boolean
        get() = prefs.getBoolean(KEY_STREAK, false)
        set(v) = prefs.edit().putBoolean(KEY_STREAK, v).apply()

    /** Rotation cursor for the changing awareness copy. */
    var awarenessIndex: Int
        get() = prefs.getInt(KEY_INDEX, 0)
        set(v) = prefs.edit().putInt(KEY_INDEX, v).apply()

    /** Hour of the daily reminder (24 h clock, local time), outside quiet hours. */
    var dailyReminderHour: Int
        get() = effectiveHour(prefs.getInt(KEY_HOUR, DEFAULT_HOUR))
        set(v) = prefs.edit().putInt(KEY_HOUR, effectiveHour(v)).apply()

    companion object {
        private const val PREFS = "rn_notification_prefs"
        private const val KEY_DAILY = "daily_reminder"
        private const val KEY_AWARENESS = "study_awareness"
        private const val KEY_STREAK = "streak_alerts"
        private const val KEY_INDEX = "awareness_index"
        private const val KEY_HOUR = "daily_hour"

        /** Default when the user has not picked a time. */
        const val DEFAULT_HOUR = 9

        /** Owner-set quiet hours: 23:00 – 03:30 Nepal. */
        const val QUIET_START_HOUR = 23
        const val QUIET_END_HOUR = 3
        const val QUIET_END_MINUTE = 30

        /**
         * Clamps an hour inside the quiet window to the first waking hour
         * (03:30): hours 23, 0, 1, 2, 3 map to 3. The reminder is hourly-
         * granular, so the exact 03:30 minute is applied at scheduling.
         */
        fun effectiveHour(hour: Int): Int =
            if (hour >= QUIET_START_HOUR || hour <= QUIET_END_HOUR) 3 else hour
    }
}

/** Daily study reminder (repeats about once a day at the chosen hour). */
class DailyStudyReminderWorker(
    context: Context,
    params: WorkerParameters,
) : Worker(context, params) {
    override fun doWork(): Result {
        if (!NotificationPrefs(applicationContext).dailyReminder) return Result.success()
        AppNotificationHelper.showSequenceNotification(
            context = applicationContext,
            id = 5301,
            kind = "study_reminder",
            title = "Today's study target awaits",
            body = "A short focused session keeps your streak alive. Open your notes or practice a PYQ set now.",
            navigateTo = "/home",
        )
        return Result.success()
    }
}

/**
 * One step of the 7-minute study-awareness chain. It shows the next rotating
 * message, then re-enqueues itself 7 minutes later while the preference stays
 * on - an app-built chain instead of a periodic worker, because the platform
 * minimum for periodic work is 15 minutes.
 *
 * Order (owner request 2026-12-14): steps cycle one subject at a time -
 * biology → physics → chemistry → mathematics → english → nepali - and Veer
 * explains one concept of that subject per message. When Veer is unreachable
 * the static [StudyAwarenessMessages] pool keeps the reminder changing
 * offline. Delivery is local to the signed-in device; the content is the same
 * for every verified tier (Plus, Pro, Owner).
 *
 * Dependencies arrive through [AwarenessEntryPoint] (the ContentSyncWorker
 * pattern) so WorkManager keeps its default initializer.
 */
class StudyAwarenessWorker(
    context: Context,
    params: WorkerParameters,
) : CoroutineWorker(context, params) {

    override suspend fun doWork(): Result {
        val prefs = NotificationPrefs(applicationContext)
        if (!prefs.studyAwareness) return Result.success()
        // Verified tiers only (Plus, Pro, Owner) - owner direction 2026-12-05.
        val user = com.ravikisan.platform.compose.data.session.SessionManager(applicationContext).getUser()
        val tierLabel = tierLabelOf(user?.role, user?.plan, user?.tier)
        if (tierLabel == "Member") return Result.success()
        val index = prefs.awarenessIndex
        val subject = StudyAwarenessMessages.subjectForStep(index)
        val fallback = StudyAwarenessMessages.forIndex(index)
        val ai = EntryPointAccessors
            .fromApplication(applicationContext, AwarenessEntryPoint::class.java)
            .aiChatRepository()
        val message = veerMessage(ai, index, subject) ?: fallback
        AppNotificationHelper.showSequenceNotification(
            context = applicationContext,
            id = 5400 + (index % StudyAwarenessMessages.all.size),
            kind = "study_awareness",
            title = message.title,
            body = message.body,
            navigateTo = message.navigateTo,
        )
        prefs.awarenessIndex = index + 1
        StudyReminderScheduler.scheduleNextAwareness(applicationContext)
        return Result.success()
    }

    /** Ask Veer for the next short reminder; null when it is unreachable. */
    private suspend fun veerMessage(ai: com.ravikisan.platform.compose.data.repository.AiChatRepository, index: Int, subject: String): AwarenessMessage? {
        val prior = (0 until 2).mapNotNull { back ->
            StudyAwarenessMessages.all.getOrNull(((index - 1 - back) % StudyAwarenessMessages.all.size + StudyAwarenessMessages.all.size) % StudyAwarenessMessages.all.size)
        }
        val prompt = buildString {
            append("Write ONE study reminder for an NEB (Nepal) student about the subject: $subject. ")
            append("Pick one exam-relevant concept of $subject, explain it in 1-3 short paragraphs with one example, ")
            append("as strict JSON: {\"title\":\"...\",\"body\":\"...\"}. Use \$...\$ for any formula. ")
            append("Keep the title under 60 characters. Do not repeat these recent reminders: ")
            append(prior.joinToString(" | ") { it.title }.ifBlank { "none" })
            append(". No markdown, no greeting, no code fences.")
        }
        val reply = runCatching {
            ai.streamChat(listOf(com.ravikisan.platform.compose.data.repository.AiChatTurn("user", prompt)), console = "grammar")
                .filterIsInstance<com.ravikisan.platform.compose.data.repository.AiStreamChunk.Content>()
                .map { it.text }
                .toList()
                .joinToString("")
        }.getOrNull()?.takeIf { it.isNotBlank() } ?: return null
        return parseVeerMessage(reply, index)
    }
}

/**
 * Parse Veer's `{"title","body"}` reply (tolerating code fences or prose
 * around it). Null when the shape is unusable so the caller keeps the
 * static pool.
 */
internal fun parseVeerMessage(reply: String, index: Int): AwarenessMessage? {
    val start = reply.indexOf('{')
    val end = reply.lastIndexOf('}')
    if (start < 0 || end <= start) return null
    return runCatching {
        val obj = kotlinx.serialization.json.Json.parseToJsonElement(reply.substring(start, end + 1))
            as kotlinx.serialization.json.JsonObject
        val title = (obj["title"] as? kotlinx.serialization.json.JsonPrimitive)?.content?.trim().orEmpty()
        val body = (obj["body"] as? kotlinx.serialization.json.JsonPrimitive)?.content?.trim().orEmpty()
        if (title.isEmpty() || body.isEmpty()) return@runCatching null
        val route = StudyAwarenessMessages.forIndex(index).navigateTo
        AwarenessMessage(title = title.take(80), body = body, navigateTo = route)
    }.getOrNull()
}

/** Enqueues / cancels the reminder work from the Settings switches. */
object StudyReminderScheduler {
    private const val DAILY_WORK = "daily-study-reminder"
    private const val AWARENESS_CHAIN = "study-awareness-chain"
    private const val AWARENESS_NEXT = "study-awareness-next"
    /** Owner request 2026-12-14: one awareness message every 7 minutes. */
    const val AWARENESS_INTERVAL_MIN = 7L

    fun apply(context: Context) {
        val prefs = NotificationPrefs(context)
        if (prefs.dailyReminder) scheduleDaily(context) else WorkManager.getInstance(context).cancelUniqueWork(DAILY_WORK)
        if (prefs.studyAwareness) scheduleNextAwareness(context) else WorkManager.getInstance(context).cancelUniqueWork(AWARENESS_NEXT)
    }

    private fun scheduleDaily(context: Context) {
        // First run at the next chosen hour (Settings picker), then every 24 h.
        // Quiet hours 23:00–03:30: a chosen hour inside it runs at 03:30 instead.
        val prefs = NotificationPrefs(context)
        val hour = prefs.dailyReminderHour
        val minute =
            if (hour == NotificationPrefs.QUIET_END_HOUR) NotificationPrefs.QUIET_END_MINUTE else 0
        val now = Calendar.getInstance()
        val next = (now.clone() as Calendar).apply {
            set(Calendar.HOUR_OF_DAY, hour)
            set(Calendar.MINUTE, minute)
            set(Calendar.SECOND, 0)
            if (before(now)) add(Calendar.DAY_OF_YEAR, 1)
        }
        val delay = next.timeInMillis - now.timeInMillis
        val request = PeriodicWorkRequestBuilder<DailyStudyReminderWorker>(24, TimeUnit.HOURS)
            .setInitialDelay(delay, TimeUnit.MILLISECONDS)
            .addTag(DAILY_WORK)
            .build()
        WorkManager.getInstance(context).enqueueUniquePeriodicWork(
            DAILY_WORK, ExistingPeriodicWorkPolicy.UPDATE, request,
        )
    }

    fun scheduleNextAwareness(context: Context) {
        val request = OneTimeWorkRequestBuilder<StudyAwarenessWorker>()
            .setInitialDelay(AWARENESS_INTERVAL_MIN, TimeUnit.MINUTES)
            .addTag(AWARENESS_CHAIN)
            .build()
        WorkManager.getInstance(context).enqueueUniqueWork(
            AWARENESS_NEXT, ExistingWorkPolicy.REPLACE, request,
        )
    }
}

/** Hilt entry point for the awareness worker (WorkManager keeps its default init). */
@EntryPoint
@InstallIn(SingletonComponent::class)
interface AwarenessEntryPoint {
    fun aiChatRepository(): com.ravikisan.platform.compose.data.repository.AiChatRepository
}
