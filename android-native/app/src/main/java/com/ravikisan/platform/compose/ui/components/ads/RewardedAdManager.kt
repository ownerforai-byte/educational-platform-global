package com.ravikisan.platform.compose.ui.components.ads

import android.app.Activity
import android.content.Context
import android.content.ContextWrapper
import com.google.android.gms.ads.AdError
import com.google.android.gms.ads.AdRequest
import com.google.android.gms.ads.FullScreenContentCallback
import com.google.android.gms.ads.LoadAdError
import com.google.android.gms.ads.MobileAds
import com.google.android.gms.ads.rewarded.RewardedAd
import com.google.android.gms.ads.rewarded.RewardedAdLoadCallback
import com.google.android.gms.ads.rewardedinterstitial.RewardedInterstitialAd
import com.google.android.gms.ads.rewardedinterstitial.RewardedInterstitialAdLoadCallback
import com.ravikisan.platform.compose.BuildConfig
import com.ravikisan.platform.compose.ui.screens.mynotes.AccessLevel
import java.util.concurrent.atomic.AtomicBoolean
import java.util.concurrent.atomic.AtomicInteger
import java.util.concurrent.atomic.AtomicLong

/**
 * Thread-safe, lifecycle-safe AdMob Rewarded + Rewarded Interstitial manager.
 *
 * Uses Google's official test ad unit IDs in debug builds and production IDs in
 * release builds (configured in `android-native/app/build.gradle.kts`).
 *
 * Priority: shows a loaded Rewarded ad first; if not ready, falls back to a
 * loaded Rewarded Interstitial ad. Automatically re-preloads after dismiss or
 * load/show failure.
 */
object RewardedAdManager {
    private val initialized = AtomicBoolean(false)
    private val loadingRewarded = AtomicBoolean(false)
    private val loadingInterstitial = AtomicBoolean(false)

    @Volatile
    private var rewardedAd: RewardedAd? = null

    @Volatile
    private var rewardedInterstitialAd: RewardedInterstitialAd? = null

    private fun ensureInitialized(context: Context) {
        if (initialized.compareAndSet(false, true)) {
            runCatching { MobileAds.initialize(context.applicationContext) {} }
        }
    }

    fun findActivity(context: Context): Activity? {
        var current: Context? = context
        while (current is ContextWrapper) {
            if (current is Activity) return current
            current = current.baseContext
        }
        return null
    }

    fun preloadAll(context: Context) {
        preloadRewarded(context)
        preloadRewardedInterstitial(context)
    }

    fun preloadRewarded(context: Context) {
        val appCtx = context.applicationContext
        ensureInitialized(appCtx)
        if (rewardedAd != null || !loadingRewarded.compareAndSet(false, true)) return
        RewardedAd.load(
            appCtx,
            BuildConfig.REWARDED_AD_UNIT_ID,
            AdRequest.Builder().build(),
            object : RewardedAdLoadCallback() {
                override fun onAdLoaded(ad: RewardedAd) {
                    rewardedAd = ad
                    loadingRewarded.set(false)
                }

                override fun onAdFailedToLoad(error: LoadAdError) {
                    rewardedAd = null
                    loadingRewarded.set(false)
                }
            },
        )
    }

    fun preloadRewardedInterstitial(context: Context) {
        val appCtx = context.applicationContext
        ensureInitialized(appCtx)
        if (rewardedInterstitialAd != null || !loadingInterstitial.compareAndSet(false, true)) return
        RewardedInterstitialAd.load(
            appCtx,
            BuildConfig.REWARDED_INTERSTITIAL_AD_UNIT_ID,
            AdRequest.Builder().build(),
            object : RewardedInterstitialAdLoadCallback() {
                override fun onAdLoaded(ad: RewardedInterstitialAd) {
                    rewardedInterstitialAd = ad
                    loadingInterstitial.set(false)
                }

                override fun onAdFailedToLoad(error: LoadAdError) {
                    rewardedInterstitialAd = null
                    loadingInterstitial.set(false)
                }
            },
        )
    }

    fun showRewardedOrInterstitial(
        context: Context,
        onRewarded: (amount: Int, type: String) -> Unit,
        onUnavailable: () -> Unit,
        onDismissed: () -> Unit = {},
    ) {
        val activity = findActivity(context)
        if (activity == null) {
            preloadAll(context)
            onUnavailable()
            return
        }

        val readyRewarded = rewardedAd
        if (readyRewarded != null) {
            rewardedAd = null
            readyRewarded.fullScreenContentCallback = object : FullScreenContentCallback() {
                override fun onAdDismissedFullScreenContent() {
                    preloadRewarded(activity)
                    onDismissed()
                }

                override fun onAdFailedToShowFullScreenContent(adError: AdError) {
                    preloadRewarded(activity)
                    onUnavailable()
                }
            }
            readyRewarded.show(activity) { rewardItem ->
                onRewarded(rewardItem.amount, rewardItem.type)
            }
            return
        }

        val readyInterstitial = rewardedInterstitialAd
        if (readyInterstitial != null) {
            rewardedInterstitialAd = null
            readyInterstitial.fullScreenContentCallback = object : FullScreenContentCallback() {
                override fun onAdDismissedFullScreenContent() {
                    preloadRewardedInterstitial(activity)
                    onDismissed()
                }

                override fun onAdFailedToShowFullScreenContent(adError: AdError) {
                    preloadRewardedInterstitial(activity)
                    onUnavailable()
                }
            }
            readyInterstitial.show(activity) { rewardItem ->
                onRewarded(rewardItem.amount, rewardItem.type)
            }
            return
        }

        preloadAll(activity)
        onUnavailable()
    }
}

/**
 * Tiered AI-action ad gate:
 * - Member (and Guest): 1 ad on every send/action (cadence = 1)
 * - Plus: 1 ad every 3 sends/actions (cadence = 3)
 * - Pro & Owner: 1 ad every 6 sends/actions (cadence = 6)
 *
 * Uses an [AtomicBoolean] guard so `onProceed` runs exactly once even if both
 * reward and dismiss callbacks fire, and never soft-locks when offline.
 */
object TieredAdGate {
    private val actionCount = AtomicInteger(0)

    @Volatile
    var currentAccess: AccessLevel = AccessLevel.MEMBER
        private set

    fun updateAccess(access: AccessLevel) {
        currentAccess = access
    }

    fun cadenceFor(access: AccessLevel): Int = when (access) {
        AccessLevel.OWNER, AccessLevel.PRO -> 6
        AccessLevel.PLUS -> 3
        AccessLevel.MEMBER, AccessLevel.GUEST -> 1
    }

    fun runWithAdGate(
        context: Context,
        access: AccessLevel = currentAccess,
        onProceed: () -> Unit,
    ) {
        val cadence = cadenceFor(access)
        if (cadence <= 0) {
            onProceed()
            return
        }
        val step = actionCount.incrementAndGet()
        if (step % cadence != 0) {
            RewardedAdManager.preloadAll(context)
            onProceed()
            return
        }
        val proceeded = AtomicBoolean(false)
        val proceedOnce = {
            if (proceeded.compareAndSet(false, true)) {
                onProceed()
            }
        }
        RewardedAdManager.showRewardedOrInterstitial(
            context = context,
            onRewarded = { _, _ -> proceedOnce() },
            onUnavailable = { proceedOnce() },
            onDismissed = { proceedOnce() },
        )
    }
}

/**
 * Deterministic ad scheduler for CEE model sets and exam courses:
 * - Once on opening the set (with a short cooldown to prevent double-firing across chained screens)
 * - During the set course on 1-based questions: 11, 21, 31, 41, 51, 61, 71, 81, 91, and 99
 * - Once at the end (Finish / Complete / Submit)
 *
 * Always invokes `onProceed` exactly once (even offline or when ads fail to load).
 */
object CeeSetAdGate {
    val MILESTONE_QUESTIONS: Set<Int> = setOf(11, 21, 31, 41, 51, 61, 71, 81, 91, 99)
    val EXPLANATION_AD_QUESTIONS: Set<Int> = setOf(16, 25, 33, 44, 57, 62, 75, 82, 87, 95)
    val PRELOAD_BEFORE_QUESTIONS: Set<Int> = setOf(9, 19, 29, 39, 49, 59, 69, 79, 89, 97)
    val PRELOAD_BEFORE_EXPLANATION_QUESTIONS: Set<Int> = setOf(14, 23, 31, 42, 55, 60, 73, 80, 85, 93)
    private const val OPENING_COOLDOWN_MS = 3_000L
    private val lastAdShownAtMs = AtomicLong(0L)

    fun shouldTriggerMilestone(oneBasedQuestion: Int): Boolean =
        oneBasedQuestion in MILESTONE_QUESTIONS

    fun shouldTriggerExplanationAd(oneBasedQuestion: Int): Boolean =
        oneBasedQuestion in EXPLANATION_AD_QUESTIONS

    fun showAdNow(context: Context, onProceed: () -> Unit) {
        val proceeded = AtomicBoolean(false)
        val proceedOnce = {
            if (proceeded.compareAndSet(false, true)) {
                lastAdShownAtMs.set(System.currentTimeMillis())
                onProceed()
            }
        }
        RewardedAdManager.showRewardedOrInterstitial(
            context = context,
            onRewarded = { _, _ -> proceedOnce() },
            onUnavailable = { proceedOnce() },
            onDismissed = { proceedOnce() },
        )
    }

    fun showOpeningAdOnce(context: Context, onProceed: () -> Unit) {
        val now = System.currentTimeMillis()
        if (now - lastAdShownAtMs.get() < OPENING_COOLDOWN_MS) {
            RewardedAdManager.preloadAll(context)
            onProceed()
            return
        }
        showAdNow(context, onProceed)
    }

    class CeeSetAdSession {
        private val shownMilestones = mutableSetOf<Int>()
        private val shownExplanationAds = mutableSetOf<Int>()
        private var openShown = false
        private var finishShown = false

        fun onOpen(context: Context, onProceed: () -> Unit) {
            if (!openShown) {
                openShown = true
                showOpeningAdOnce(context, onProceed)
            } else {
                onProceed()
            }
        }

        fun onQuestionReached(
            context: Context,
            oneBasedQuestion: Int,
            totalQuestions: Int,
            onProceed: () -> Unit,
        ) {
            if (
                oneBasedQuestion in PRELOAD_BEFORE_QUESTIONS ||
                oneBasedQuestion in PRELOAD_BEFORE_EXPLANATION_QUESTIONS ||
                (totalQuestions > 1 && oneBasedQuestion == totalQuestions - 1)
            ) {
                RewardedAdManager.preloadAll(context)
            }
            if (shouldTriggerMilestone(oneBasedQuestion) && shownMilestones.add(oneBasedQuestion)) {
                showAdNow(context, onProceed)
            } else {
                onProceed()
            }
        }

        fun onExplanationClicked(
            context: Context,
            oneBasedQuestion: Int,
            onProceed: () -> Unit,
        ) {
            if (shouldTriggerExplanationAd(oneBasedQuestion) && shownExplanationAds.add(oneBasedQuestion)) {
                showAdNow(context, onProceed)
            } else {
                onProceed()
            }
        }

        fun onComplete(context: Context, onProceed: () -> Unit) {
            if (!finishShown) {
                finishShown = true
                showAdNow(context, onProceed)
            } else {
                onProceed()
            }
        }

        fun consumeMilestoneForTest(oneBasedQuestion: Int): Boolean =
            shouldTriggerMilestone(oneBasedQuestion) && shownMilestones.add(oneBasedQuestion)

        fun consumeExplanationForTest(oneBasedQuestion: Int): Boolean =
            shouldTriggerExplanationAd(oneBasedQuestion) && shownExplanationAds.add(oneBasedQuestion)

        fun reset() {
            shownMilestones.clear()
            shownExplanationAds.clear()
            openShown = false
            finishShown = false
        }
    }
}
