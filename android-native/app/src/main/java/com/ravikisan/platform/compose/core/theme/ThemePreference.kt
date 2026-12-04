package com.ravikisan.platform.compose.core.theme

import android.content.Context
import android.content.SharedPreferences
import androidx.security.crypto.EncryptedSharedPreferences
import androidx.security.crypto.MasterKey
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

/**
 * Dark mode preference manager. Stores the non-sensitive theme choice in
 * standard [SharedPreferences] (migrating once from legacy encrypted storage
 * on a best-effort basis) so reading/toggling theme never triggers Android
 * KeyStore main-thread exceptions that could close the activity.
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
    private val appContext = context.applicationContext
    private val prefs: SharedPreferences =
        appContext.getSharedPreferences(PLAIN_PREFS_NAME, Context.MODE_PRIVATE)

    init {
        if (!initialized) {
            synchronized(LOCK) {
                if (!initialized) {
                    val saved = prefs.getString(THEME_MODE_KEY, null)
                        ?: migrateFromLegacyEncryptedPrefs(appContext)?.also { migrated ->
                            prefs.edit().putString(THEME_MODE_KEY, migrated).apply()
                        }
                    _themeModeFlow.value = ThemeMode.from(saved)
                    initialized = true
                }
            }
        }
    }

    private fun migrateFromLegacyEncryptedPrefs(ctx: Context): String? = runCatching {
        val masterKey = MasterKey.Builder(ctx)
            .setKeyScheme(MasterKey.KeyScheme.AES256_GCM)
            .build()
        val legacy = EncryptedSharedPreferences.create(
            ctx,
            LEGACY_PREFS_NAME,
            masterKey,
            EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
            EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM,
        )
        legacy.getString(THEME_MODE_KEY, null)
    }.getOrNull()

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
        private const val PLAIN_PREFS_NAME = "rn_theme_mode_prefs"
        private const val LEGACY_PREFS_NAME = "rn_theme_prefs"
        private const val THEME_MODE_KEY = "dark_mode_preference"
        private val LOCK = Any()
        @Volatile
        private var initialized = false
        private val _themeModeFlow = MutableStateFlow(ThemeMode.SYSTEM)
    }
}
