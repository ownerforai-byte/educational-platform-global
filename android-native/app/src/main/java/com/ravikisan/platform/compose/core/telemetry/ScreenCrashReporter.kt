package com.ravikisan.platform.compose.core.telemetry

import com.google.firebase.crashlytics.FirebaseCrashlytics

/**
 * Thin Crashlytics screen tracker so real-device crashes report the exact
 * active Compose route and last navigation breadcrumb. Strictly fail-open:
 * never crashes in unit tests or when Firebase is uninitialized.
 */
object ScreenCrashReporter {
    private const val KEY_SCREEN = "active_screen"

    fun recordScreen(route: String?) {
        val clean = route?.trim()?.take(100)?.takeIf { it.isNotEmpty() } ?: return
        runCatching {
            val crashlytics = FirebaseCrashlytics.getInstance()
            crashlytics.setCustomKey(KEY_SCREEN, clean)
            crashlytics.log("screen:$clean")
        }
    }
}
