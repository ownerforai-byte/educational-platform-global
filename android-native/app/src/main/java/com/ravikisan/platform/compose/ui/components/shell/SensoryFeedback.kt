package com.ravikisan.platform.compose.ui.components.shell

import android.content.Context
import android.media.AudioManager
import android.media.ToneGenerator
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.hapticfeedback.HapticFeedback
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalHapticFeedback
import kotlinx.coroutines.flow.StateFlow

/**
 * Tiny sensory-feedback engine for shell interactions (bottom-bar taps,
 * hide/show). Everything is gated by [SensoryPreferences] so the Settings
 * switches take effect immediately, app-wide:
 *
 *  - Vibration → Compose [LocalHapticFeedback] (no VIBRATE permission
 *    needed; the system decides the strength). When OFF, calls are no-ops.
 *  - Sound → a soft [ToneGenerator] click (TONE_PROP_BEEP, short, low
 *    volume) on the system stream — no audio assets to ship or license.
 *    When OFF (or the device refuses the tone), calls are silent no-ops.
 *  - Smoothness → not played here; consumers read
 *    [SensoryPreferences.observeSmoothness] and collapse their animation
 *    duration to 0ms when OFF (see AppBottomBar).
 *
 * Deliberately NOT a global click listener: only intentional shell moments
 * (tab taps, bar hide/show flips) call this, so sounds stay rare and calm.
 */
object SensoryFeedback {

    /** Short, quiet system click. Volume is relative (0–100). */
    private const val CLICK_VOLUME = 18
    private const val CLICK_DURATION_MS = 70

    @Volatile
    private var toneGenerator: ToneGenerator? = null

    private fun tone(context: Context): ToneGenerator? {
        toneGenerator?.let { return it }
        return runCatching {
            ToneGenerator(AudioManager.STREAM_SYSTEM, CLICK_VOLUME)
        }.getOrNull()?.also { toneGenerator = it }
    }

    /** Soft tick: tab taps and other deliberate shell presses. */
    fun tick(context: Context, prefs: SensoryPreferences, haptic: HapticFeedback) {
        if (prefs.isVibrationEnabled()) {
            haptic.performHapticFeedback(HapticFeedbackType.TextHandleMove)
        }
        if (prefs.isSoundEnabled()) {
            runCatching {
                tone(context)?.startTone(ToneGenerator.TONE_PROP_BEEP, CLICK_DURATION_MS)
            }
        }
    }

    /** Release the shared tone generator (app teardown; safe to skip). */
    fun release() {
        runCatching { toneGenerator?.release() }
        toneGenerator = null
    }
}

/**
 * Composable convenience: remembers the [SensoryPreferences] for this
 * composition and returns a `tick()` lambda wired to the local haptics.
 * Usage:
 * ```
 * val sensoryTick = rememberSensoryTick()
 * ... onClick = { sensoryTick(); onNavigate(tab) }
 * ```
 */
@Composable
fun rememberSensoryTick(): () -> Unit {
    val context = LocalContext.current
    val haptic = LocalHapticFeedback.current
    val prefs = remember(context) { SensoryPreferences(context) }
    DisposableEffect(Unit) {
        onDispose { SensoryFeedback.release() }
    }
    return remember(context, prefs, haptic) {
        { SensoryFeedback.tick(context, prefs, haptic) }
    }
}

/** Observable smoothness switch for animation-duration consumers. */
@Composable
fun rememberSmoothness(): StateFlow<Boolean> {
    val context = LocalContext.current
    val prefs = remember(context) { SensoryPreferences(context) }
    return prefs.observeSmoothness()
}
