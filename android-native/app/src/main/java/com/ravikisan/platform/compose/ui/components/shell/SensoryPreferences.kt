package com.ravikisan.platform.compose.ui.components.shell

import android.content.Context
import android.content.SharedPreferences
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

/**
 * Device-local sensory preferences: vibration, sound, and smoothness.
 *
 * Mirrors [com.ravikisan.platform.compose.core.theme.ThemePreference]:
 * plain [SharedPreferences] (`rn_sensory_prefs`), process-wide StateFlows
 * so any composable can observe live changes, defaults ON for all three
 * (the app's current feel — every tap already vibrates via Compose).
 *
 * "Smoothness" is intentionally a boolean, not a slider: ON = full
 * animated transitions (the bottom bar's 250ms hide/show slide, tab pill
 * animations); OFF = the same motion collapses to an instant switch, the
 * same spirit as the existing "Reduce motion" setting but scoped to the
 * shell chrome feedback. The user-facing label in Settings is
 * "Smooth animations".
 */
class SensoryPreferences(context: Context) {

    private val appContext = context.applicationContext
    private val prefs: SharedPreferences =
        appContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

    init {
        if (!initialized) {
            synchronized(LOCK) {
                if (!initialized) {
                    _vibration.value = prefs.getBoolean(KEY_VIBRATION, true)
                    _sound.value = prefs.getBoolean(KEY_SOUND, true)
                    _smoothness.value = prefs.getBoolean(KEY_SMOOTHNESS, true)
                    initialized = true
                }
            }
        }
    }

    fun observeVibration(): StateFlow<Boolean> = _vibration.asStateFlow()
    fun observeSound(): StateFlow<Boolean> = _sound.asStateFlow()
    fun observeSmoothness(): StateFlow<Boolean> = _smoothness.asStateFlow()

    fun isVibrationEnabled(): Boolean = _vibration.value
    fun isSoundEnabled(): Boolean = _sound.value
    fun isSmoothnessEnabled(): Boolean = _smoothness.value

    fun setVibration(enabled: Boolean) {
        prefs.edit().putBoolean(KEY_VIBRATION, enabled).apply()
        _vibration.value = enabled
    }

    fun setSound(enabled: Boolean) {
        prefs.edit().putBoolean(KEY_SOUND, enabled).apply()
        _sound.value = enabled
    }

    fun setSmoothness(enabled: Boolean) {
        prefs.edit().putBoolean(KEY_SMOOTHNESS, enabled).apply()
        _smoothness.value = enabled
    }

    companion object {
        private const val PREFS_NAME = "rn_sensory_prefs"
        private const val KEY_VIBRATION = "vibration_enabled"
        private const val KEY_SOUND = "sound_enabled"
        private const val KEY_SMOOTHNESS = "smoothness_enabled"
        private val LOCK = Any()
        @Volatile
        private var initialized = false
        private val _vibration = MutableStateFlow(true)
        private val _sound = MutableStateFlow(true)
        private val _smoothness = MutableStateFlow(true)
    }
}
