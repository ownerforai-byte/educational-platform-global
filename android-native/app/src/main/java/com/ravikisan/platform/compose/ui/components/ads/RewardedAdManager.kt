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
 * - Member (and Guest): 1 ad on every new action (cadence = 1)
 * - Plus: fewer ads than Member (1 ad every 3rd new action)
 * - Pro: fewer ads than Plus (1 ad every 6th new action)
 * - Owner: no ads (cadence = 0)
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
        AccessLevel.OWNER -> 0
        AccessLevel.PRO -> 6
        AccessLevel.PLUS -> 3
        AccessLevel.MEMBER, AccessLevel.GUEST -> 1
    }

    fun runWithAdGate(
        context: Context,
        access: AccessLevel = currentAccess,
        onProceed: () -> Unit,
    ) {
        val cadence = cadenceFor(access)
        if (cadence == 0) {
            onProceed()
            return
        }
        val step = actionCount.incrementAndGet()
        if ((step - 1) % cadence != 0) {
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
