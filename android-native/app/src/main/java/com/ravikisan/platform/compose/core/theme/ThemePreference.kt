package com.ravikisan.platform.compose.core.theme

import android.content.Context
import androidx.security.crypto.EncryptedSharedPreferences
import androidx.security.crypto.MasterKey

/**
 * Dark mode preference manager. Stores the user's theme choice in
 * EncryptedSharedPreferences (read-only by this app, encrypted on disk).
 *
 * Modes:
 *  - SYSTEM (default): follow the device's system theme
 *  - LIGHT: force light theme
 *  - DARK: force dark theme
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
        context,
        PREFS_NAME,
        MasterKey.Builder(context).setKeyScheme(MasterKey.KeyScheme.AES256_GCM).build(),
        EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
        EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM,
    )

    fun getThemeMode(): ThemeMode =
        ThemeMode.from(prefs.getString(THEME_MODE_KEY, null))

    fun setThemeMode(mode: ThemeMode) {
        prefs.edit().putString(THEME_MODE_KEY, mode.name.uppercase()).apply()
    }

    fun isDarkMode(systemDarkMode: Boolean): Boolean = when (getThemeMode()) {
        ThemeMode.SYSTEM -> systemDarkMode
        ThemeMode.LIGHT -> false
        ThemeMode.DARK -> true
    }

    companion object {
        private const val PREFS_NAME = "rn_theme_prefs"
        private const val THEME_MODE_KEY = "dark_mode_preference"
    }
}
