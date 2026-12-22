package com.ravikisan.platform.compose.ui.components.ads

import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.wrapContentHeight
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import com.google.android.gms.ads.AdRequest
import com.google.android.gms.ads.AdSize
import com.google.android.gms.ads.AdView
import com.google.android.gms.ads.MobileAds
import com.ravikisan.platform.compose.BuildConfig

/**
 * Docked AdMob banner, replacing the XML `ad_container` FrameLayout of the
 * classic WebView wrapper: an AdView at the bottom of the shell column, above
 * the Android navigation bar (inset-aware) and never overlapping the content
 * or the bottom tab bar.
 *
 * The ad unit comes from [BuildConfig.BANNER_AD_UNIT_ID]: debug builds use
 * Google's test unit, release builds the production unit (build.gradle.kts).
 *
 * The AdView is created once and remembered, `MobileAds.initialize` runs once
 * per process (it is idempotent), and the lifecycle forwards pause/resume/
 * destroy so the banner never leaks.
 */
@Composable
fun BannerAd(modifier: Modifier = Modifier) {
    val context = LocalContext.current
    val lifecycleOwner = LocalLifecycleOwner.current

    // Process-wide SDK init, once.
    remember { MobileAds.initialize(context) {}; true }

    val adView = remember {
        AdView(context).apply {
            setAdSize(AdSize.BANNER)
            adUnitId = BuildConfig.BANNER_AD_UNIT_ID
            loadAd(AdRequest.Builder().build())
        }
    }

    DisposableEffect(lifecycleOwner, adView) {
        val observer = LifecycleEventObserver { _, event ->
            when (event) {
                Lifecycle.Event.ON_RESUME -> adView.resume()
                Lifecycle.Event.ON_PAUSE -> adView.pause()
                Lifecycle.Event.ON_DESTROY -> adView.destroy()
                else -> Unit
            }
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        onDispose {
            lifecycleOwner.lifecycle.removeObserver(observer)
            adView.destroy()
        }
    }

    AndroidView(
        modifier = modifier
            .fillMaxWidth()
            .wrapContentHeight()
            .navigationBarsPadding(),
        factory = { adView },
    )
}
