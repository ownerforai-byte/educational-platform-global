package com.ravikisan.platform.compose.ui.components.ads

import android.app.Activity
import android.app.Application
import android.content.Context
import android.os.Bundle
import com.google.android.gms.ads.AdError
import com.google.android.gms.ads.AdRequest
import com.google.android.gms.ads.FullScreenContentCallback
import com.google.android.gms.ads.LoadAdError
import com.google.android.gms.ads.MobileAds
import com.google.android.gms.ads.appopen.AppOpenAd
import com.ravikisan.platform.compose.BuildConfig
import com.ravikisan.platform.compose.MainActivity
import com.ravikisan.platform.compose.data.session.SessionManager
import com.ravikisan.platform.compose.ui.screens.mynotes.AccessLevel
import com.ravikisan.platform.compose.ui.screens.mynotes.studyToAccessLevel
import com.ravikisan.platform.compose.ui.screens.study.studyAccessLevelFor
import java.lang.ref.WeakReference
import java.util.concurrent.atomic.AtomicBoolean

/**
 * Lifecycle-safe AdMob App Open ad manager with zero extra dependencies.
 *
 * - Debug builds use Google's official App Open test unit.
 * - Release builds use `ca-app-pub-7796341640674810/3946725963`.
 * - Respects user tier cooldowns (Owner = never, Guest/Member = 60s, Plus = 5m, Pro = 15m).
 * - Only displays on [MainActivity], never over AdActivity, OAuth flows, or config changes.
 */
object AppOpenAdManager : Application.ActivityLifecycleCallbacks {

    private const val AD_FRESHNESS_MS = 4L * 60L * 60L * 1000L
    private const val COLD_START_WINDOW_MS = 2_500L

    private val installed = AtomicBoolean(false)
    private val loading = AtomicBoolean(false)
    private val isShowingAd = AtomicBoolean(false)
    private val coldStartShown = AtomicBoolean(false)

    @Volatile
    private var appOpenAd: AppOpenAd? = null

    @Volatile
    private var loadTimeMs: Long = 0L

    @Volatile
    private var lastShownMs: Long = 0L

    @Volatile
    private var installTimeMs: Long = 0L

    private var startedCount = 0
    private var pendingShowOnForeground = false
    private var isChangingConfig = false
    private var currentMainActivity: WeakReference<Activity>? = null

    fun install(application: Application) {
        if (!installed.compareAndSet(false, true)) return
        installTimeMs = System.currentTimeMillis()
        application.registerActivityLifecycleCallbacks(this)
        runCatching { MobileAds.initialize(application.applicationContext) {} }
        loadAd(application.applicationContext)
    }

    private fun isAdAvailable(): Boolean {
        return appOpenAd != null && (System.currentTimeMillis() - loadTimeMs) < AD_FRESHNESS_MS
    }

    private fun resolveAccess(context: Context): AccessLevel {
        val fromSession = runCatching {
            studyToAccessLevel(studyAccessLevelFor(SessionManager(context.applicationContext).getUser()))
        }.getOrNull()
        return fromSession ?: TieredAdGate.currentAccess
    }

    private fun cooldownMsFor(access: AccessLevel): Long? = when (access) {
        AccessLevel.OWNER -> null
        AccessLevel.PRO -> 15L * 60L * 1000L
        AccessLevel.PLUS -> 5L * 60L * 1000L
        AccessLevel.MEMBER, AccessLevel.GUEST -> 60L * 1000L
    }

    fun loadAd(context: Context) {
        val appCtx = context.applicationContext
        if (isAdAvailable() || !loading.compareAndSet(false, true)) return
        AppOpenAd.load(
            appCtx,
            BuildConfig.APP_OPEN_AD_UNIT_ID,
            AdRequest.Builder().build(),
            object : AppOpenAd.AppOpenAdLoadCallback() {
                override fun onAdLoaded(ad: AppOpenAd) {
                    appOpenAd = ad
                    loadTimeMs = System.currentTimeMillis()
                    loading.set(false)
                    // Allow a single cold-start display if the ad loaded within 2.5s of launch.
                    val withinColdStart = (System.currentTimeMillis() - installTimeMs) <= COLD_START_WINDOW_MS
                    if (withinColdStart && coldStartShown.compareAndSet(false, true)) {
                        currentMainActivity?.get()?.let { activity ->
                            if (!activity.isFinishing && !activity.isDestroyed) {
                                showAdIfAvailable(activity)
                            }
                        }
                    }
                }

                override fun onAdFailedToLoad(loadAdError: LoadAdError) {
                    appOpenAd = null
                    loading.set(false)
                }
            },
        )
    }

    fun showAdIfAvailable(activity: Activity) {
        if (activity !is MainActivity) return
        if (activity.isFinishing || activity.isDestroyed) return
        if (isShowingAd.get()) return

        val access = resolveAccess(activity)
        val cooldown = cooldownMsFor(access) ?: return
        val now = System.currentTimeMillis()
        if (lastShownMs > 0L && (now - lastShownMs) < cooldown) return

        val ad = appOpenAd
        if (ad == null || !isAdAvailable()) {
            appOpenAd = null
            loadAd(activity)
            return
        }

        ad.fullScreenContentCallback = object : FullScreenContentCallback() {
            override fun onAdShowedFullScreenContent() {
                lastShownMs = System.currentTimeMillis()
                coldStartShown.set(true)
            }

            override fun onAdDismissedFullScreenContent() {
                appOpenAd = null
                isShowingAd.set(false)
                loadAd(activity)
            }

            override fun onAdFailedToShowFullScreenContent(adError: AdError) {
                appOpenAd = null
                isShowingAd.set(false)
                loadAd(activity)
            }
        }
        isShowingAd.set(true)
        ad.show(activity)
    }

    override fun onActivityCreated(activity: Activity, savedInstanceState: Bundle?) = Unit

    override fun onActivityStarted(activity: Activity) {
        if (activity is MainActivity) {
            currentMainActivity = WeakReference(activity)
        }
        if (startedCount == 0 && !isChangingConfig) {
            pendingShowOnForeground = true
        }
        startedCount++
        isChangingConfig = false
    }

    override fun onActivityResumed(activity: Activity) {
        if (activity is MainActivity) {
            currentMainActivity = WeakReference(activity)
            if (pendingShowOnForeground) {
                pendingShowOnForeground = false
                showAdIfAvailable(activity)
            }
        }
    }

    override fun onActivityPaused(activity: Activity) = Unit

    override fun onActivityStopped(activity: Activity) {
        isChangingConfig = activity.isChangingConfigurations
        startedCount = (startedCount - 1).coerceAtLeast(0)
    }

    override fun onActivitySaveInstanceState(activity: Activity, outState: Bundle) = Unit

    override fun onActivityDestroyed(activity: Activity) {
        if (currentMainActivity?.get() === activity) {
            currentMainActivity = null
        }
    }
}
