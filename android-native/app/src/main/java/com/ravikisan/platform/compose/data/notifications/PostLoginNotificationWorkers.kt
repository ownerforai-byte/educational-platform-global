package com.ravikisan.platform.compose.data.notifications

import android.content.Context
import androidx.work.CoroutineWorker
import androidx.work.Data
import androidx.work.ExistingWorkPolicy
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.WorkerParameters
import com.ravikisan.platform.compose.RnApp
import com.ravikisan.platform.compose.data.fcm.AppNotificationHelper
import com.ravikisan.platform.compose.data.repository.RecentUnitsStore
import com.ravikisan.platform.compose.data.session.SessionManager
import java.util.concurrent.TimeUnit

/**
 * One worker per sequence step: it re-reads the session at delivery time (so a
 * signed-out user gets nothing), builds the step's spec from the pure
 * [PostLoginSequence] rules, and posts it through the branded local
 * notification dispatcher.
 */
class PostLoginSequenceWorker(
    context: Context,
    params: WorkerParameters,
) : CoroutineWorker(context, params) {

    override suspend fun doWork(): Result {
        val step = inputData.getInt(KEY_STEP, 0)
        val index = inputData.getInt(KEY_INDEX, 0)
        val user = SessionManager(applicationContext).getUser() ?: return Result.success()

        val tierLabel = tierLabelOf(user.role, user.plan, user.tier)
        val isOwner = tierLabel == "Owner"
        val isProOrAbove = tierLabel == "Pro" || isOwner
        val prefs = applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

        val spec = if (isOwner) {
            ownerRecall(index, RecentUnitsStore(applicationContext).recent().map { it.id to it.title })
        } else {
            val upgradeKey = "upgrade_shown_${user.id.orEmpty()}"
            val upgradeShown = prefs.getBoolean(upgradeKey, false)
            memberSequence(step, user.fullName, tierLabel, isOwner, isProOrAbove)
                ?.takeIf { it.kind != "sequence_upgrade" || !upgradeShown }
                ?.also { if (it.kind == "sequence_upgrade") prefs.edit().putBoolean(upgradeKey, true).apply() }
        }
        if (spec != null) {
            AppNotificationHelper.showSequenceNotification(
                context = applicationContext,
                id = spec.id,
                kind = spec.kind,
                title = spec.title,
                body = spec.body,
                navigateTo = spec.navigateTo,
                highPriority = spec.highPriority,
            )
        }
        return Result.success()
    }

    companion object {
        const val KEY_STEP = "step"
        const val KEY_INDEX = "index"
        private const val PREFS = "rn_sequence_notifs"
        private const val WORK_PREFIX = "post-login-sequence"
    }
}

/** Schedules the whole post-login sequence for the current session user. */
object PostLoginSequenceScheduler {

    /**
     * Cancels any pending sequence and enqueues the fresh one: the 0/5/10
     * minute member track, or six 10-minute owner recalls. WorkManager
     * persists across process death and respects the device's battery rules,
     * so the sequence survives the app being closed.
     */
    fun schedule(context: Context) {
        val user = SessionManager(context.applicationContext).getUser() ?: return
        val wm = WorkManager.getInstance(context.applicationContext)
        wm.cancelAllWorkByTag(TAG)
        val isOwner = tierLabelOf(user.role, user.plan, user.tier) == "Owner"

        if (isOwner) {
            repeat(SequenceTiming.OWNER_RECALL_COUNT) { index ->
                enqueue(wm, delayMin = SequenceTiming.OWNER_RECALL_EVERY_MIN * (index + 1), step = 0, index = index)
            }
        } else {
            enqueue(wm, delayMin = SequenceTiming.WELCOME_AFTER_MIN, step = 0, index = 0)
            enqueue(wm, delayMin = SequenceTiming.POTENTIAL_AFTER_MIN, step = 1, index = 0)
            enqueue(wm, delayMin = SequenceTiming.UPGRADE_AFTER_MIN, step = 2, index = 0)
        }
    }

    fun cancel(context: Context) {
        WorkManager.getInstance(context.applicationContext).cancelAllWorkByTag(TAG)
    }

    private fun enqueue(wm: WorkManager, delayMin: Long, step: Int, index: Int) {
        val data = Data.Builder()
            .putInt(PostLoginSequenceWorker.KEY_STEP, step)
            .putInt(PostLoginSequenceWorker.KEY_INDEX, index)
            .build()
        val request = OneTimeWorkRequestBuilder<PostLoginSequenceWorker>()
            .setInitialDelay(delayMin, TimeUnit.MINUTES)
            .setInputData(data)
            .addTag(TAG)
            .build()
        wm.enqueueUniqueWork(
            "$TAG-$step-$index",
            ExistingWorkPolicy.REPLACE,
            request,
        )
    }

    private const val TAG = "post-login-sequence"
}
