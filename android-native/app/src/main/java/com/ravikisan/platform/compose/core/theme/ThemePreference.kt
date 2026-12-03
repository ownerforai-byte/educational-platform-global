package com.ravikisan.platform.compose.core.theme

import android.content.Context
import androidx.security.crypto.EncryptedSharedPreferences
import androidx.security.crypto.MasterKey
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

/**
 * Dark mode preference manager. Stores the user's theme choice in
 * EncryptedSharedPreferences and broadcasts live updates via [observeThemeMode]
 * so switching Light / Dark / System updates the entire app immediately.
 */
enum class ThemeMode {
    SYSTEM, LIGHT, DARK;

    companion object {
        fun from(value: String?): ThemeMode = when (value?.uppercase()) {
            "LIGHT" -> LIGHT
            "DARK" -> DARK
            else -> SYSTEM
        }
    }
}

class ThemePreference(context: Context) {
    private val prefs = EncryptedSharedPreferences.create(
        context.applicationContext,
        PREFS_NAME,
        MasterKey.Builder(context.applicationContext).setKeyScheme(MasterKey.KeyScheme.AES256_GCM).build(),
        EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
        EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM,
    )

    init {
        if (!initialized) {
            synchronized(LOCK) {
                if (!initialized) {
                    _themeModeFlow.value = ThemeMode.from(prefs.getString(THEME_MODE_KEY, null))
                    initialized = true
                }
            }
        }
    }

    fun getThemeMode(): ThemeMode =
        ThemeMode.from(prefs.getString(THEME_MODE_KEY, null))

    fun observeThemeMode(): StateFlow<ThemeMode> = _themeModeFlow.asStateFlow()

    fun setThemeMode(mode: ThemeMode) {
        prefs.edit().putString(THEME_MODE_KEY, mode.name.uppercase()).apply()
        _themeModeFlow.value = mode
    }

    fun cycleThemeMode(currentlyDark: Boolean): ThemeMode {
        val next = if (currentlyDark) ThemeMode.LIGHT else ThemeMode.DARK
        setThemeMode(next)
        return next
    }

    fun isDarkMode(systemDarkMode: Boolean): Boolean = when (getThemeMode()) {
        ThemeMode.SYSTEM -> systemDarkMode
        ThemeMode.LIGHT -> false
        ThemeMode.DARK -> true
    }

    companion object {
        private const val PREFS_NAME = "rn_theme_prefs"
        private const val THEME_MODE_KEY = "dark_mode_preference"
        private val LOCK = Any()
        @Volatile
        private var initialized = false
        private val _themeModeFlow = MutableStateFlow(ThemeMode.SYSTEM)
    }
}
