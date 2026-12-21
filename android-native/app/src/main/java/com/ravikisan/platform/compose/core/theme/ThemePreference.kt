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
enum class ThemeMode(val displayLabel: String) {
    SYSTEM("System Auto"),
    PURE_WHITE("White"),
    PURE_BLACK("Black"),
    AURORA_MIX("Aurora Mix"),
    SUNSET_MIX("Sunset Mix"),
    PRISM_MIX("Prism Mix"),
    OCEAN_SAPPHIRE("Ocean Sapphire"),
    TEAL_LAGOON("Teal Lagoon"),
    EMERALD_FOREST("Emerald Jade"),
    ROYAL_INDIGO("Royal Indigo"),
    AMETHYST_VELVET("Amethyst"),
    RUBY_CRIMSON("Ruby Rose"),
    GOLDEN_AMBER("Warm Amber"),
    NORDIC_FJORD("Nordic Fjord"),
    PINE_MOSS("Pine Forest"),
    MIDNIGHT_NAVY("Midnight Navy"),
    DARK("Deep Slate"),
    OLED("OLED Black"),
    LIGHT("Sky Daylight"),
    SEPIA("Warm Paper"),
    ;

    companion object {
        fun from(value: String?): ThemeMode {
            val raw = value?.trim() ?: return SYSTEM
            values().firstOrNull {
                it.name.equals(raw, ignoreCase = true) ||
                    it.displayLabel.equals(raw, ignoreCase = true)
            }?.let { return it }
            return when (raw.uppercase()) {
                "WHITE", "PURE_WHITE" -> PURE_WHITE
                "BLACK", "PURE_BLACK" -> PURE_BLACK
                "SAPPHIRE" -> OCEAN_SAPPHIRE
                "EMERALD" -> EMERALD_FOREST
                "SUNSET" -> GOLDEN_AMBER
                "CYBERPUNK" -> AMETHYST_VELVET
                else -> SYSTEM
            }
        }
    }
}

/** Multi-stop background/surface intensity when custom themes are enabled. */
enum class ThemeIntensity(val displayLabel: String) {
    LIGHT("Light"),
    MID("Mid"),
    DARK("Dark"),
    ;

    companion object {
        fun from(value: String?): ThemeIntensity {
            val raw = value?.trim() ?: return MID
            return values().firstOrNull {
                it.name.equals(raw, ignoreCase = true) ||
                    it.displayLabel.equals(raw, ignoreCase = true)
            } ?: MID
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
                    _themesEnabledFlow.value = prefs.getBoolean(THEMES_ENABLED_KEY, true)
                    reducedMotion.value = prefs.getBoolean(REDUCED_MOTION_KEY, false)
                    _themeIntensityFlow.value = ThemeIntensity.from(prefs.getString(THEME_INTENSITY_KEY, null))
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

    fun isThemesEnabled(): Boolean = prefs.getBoolean(THEMES_ENABLED_KEY, true)

    fun observeThemesEnabled(): StateFlow<Boolean> = _themesEnabledFlow.asStateFlow()

    fun observeReducedMotion(): StateFlow<Boolean> = reducedMotion.asStateFlow()

    fun setReducedMotion(enabled: Boolean) {
        prefs.edit().putBoolean(REDUCED_MOTION_KEY, enabled).apply()
        reducedMotion.value = enabled
    }

    fun setThemesEnabled(enabled: Boolean) {
        prefs.edit().putBoolean(THEMES_ENABLED_KEY, enabled).apply()
        _themesEnabledFlow.value = enabled
    }

    fun toggleThemesEnabled(): Boolean {
        val next = !isThemesEnabled()
        setThemesEnabled(next)
        return next
    }

    fun getThemeIntensity(): ThemeIntensity =
        ThemeIntensity.from(prefs.getString(THEME_INTENSITY_KEY, null))

    fun observeThemeIntensity(): StateFlow<ThemeIntensity> = _themeIntensityFlow.asStateFlow()

    fun setThemeIntensity(intensity: ThemeIntensity) {
        prefs.edit().putString(THEME_INTENSITY_KEY, intensity.name.uppercase()).apply()
        _themeIntensityFlow.value = intensity
    }

    fun cycleThemeMode(@Suppress("UNUSED_PARAMETER") currentlyDark: Boolean): ThemeMode {
        val cycleable = ThemeMode.values().filter { it != ThemeMode.SYSTEM }
        val idx = cycleable.indexOf(getThemeMode())
        val next = cycleable[(idx + 1) % cycleable.size]
        setThemeMode(next)
        return next
    }

    fun isDarkMode(systemDarkMode: Boolean): Boolean {
        if (!isThemesEnabled()) return false
        return when (getThemeMode()) {
            ThemeMode.PURE_WHITE -> false
            ThemeMode.PURE_BLACK -> true
            else -> when (getThemeIntensity()) {
                ThemeIntensity.DARK -> true
                ThemeIntensity.LIGHT -> false
                ThemeIntensity.MID -> when (getThemeMode()) {
                    ThemeMode.MIDNIGHT_NAVY, ThemeMode.DARK, ThemeMode.OLED -> true
                    ThemeMode.SYSTEM -> systemDarkMode
                    else -> false
                }
            }
        }
    }

    companion object {
        private const val PLAIN_PREFS_NAME = "rn_theme_mode_prefs"
        private const val LEGACY_PREFS_NAME = "rn_theme_prefs"
        private const val THEME_MODE_KEY = "dark_mode_preference"
        private const val THEMES_ENABLED_KEY = "custom_themes_enabled"
        private const val REDUCED_MOTION_KEY = "reduced_navigation_motion"
        private val reducedMotion = MutableStateFlow(false)
        private const val THEME_INTENSITY_KEY = "theme_intensity_preference"
        private val LOCK = Any()
        @Volatile
        private var initialized = false
        private val _themeModeFlow = MutableStateFlow(ThemeMode.SYSTEM)
        private val _themesEnabledFlow = MutableStateFlow(true)
        private val _themeIntensityFlow = MutableStateFlow(ThemeIntensity.MID)
    }
}
