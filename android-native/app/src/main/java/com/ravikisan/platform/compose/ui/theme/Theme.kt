package com.ravikisan.platform.compose.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.remember
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.platform.LocalContext
import com.ravikisan.platform.compose.core.theme.ThemeMode
import android.provider.Settings

/*
 * Color schemes mirror the website's "Modern Neb" (light) and
 * "Deep Slate" (dark) themes — see Color.kt for the token source map.
 * Type + shapes come from the same design system: Typography.kt ports the
 * `globals.css` modular scale, Shape.kt ports the `--radius`/tailwind radii.
 *
 * The website also ships optional palettes (.cyberpunk, .emerald, .sepia,
 * .nord, .amber, .oled, .nebula). They are NOT ported natively on purpose:
 * [ThemeMode] is a SYSTEM/LIGHT/DARK enum owned by `core/theme` and surfaced
 * in Settings, so supporting them would require UI + persistence changes
 * outside this package. The two canonical themes are the web defaults and
 * stay 1:1 with `globals.css` `:root` / `.dark`.
 */

/** True when the effective theme is dark (honors a forced [ThemeMode], not just the system). */
val LocalRnDarkTheme = staticCompositionLocalOf { false }

/**
 * True when system animations are enabled (`Settings.Global.ANIMATOR_DURATION_SCALE`
 * is non-zero). Decorative infinite animations must check this.
 */
val LocalRnMotionEnabled = staticCompositionLocalOf { true }

/** Reads `Settings.Global.ANIMATOR_DURATION_SCALE`; 0 disables animations. */
fun isSystemAnimationEnabled(context: android.content.Context): Boolean = runCatching {
    Settings.Global.getFloat(
        context.contentResolver,
        Settings.Global.ANIMATOR_DURATION_SCALE,
        1f,
    ) > 0f
}.getOrDefault(true)

private val LightColors = lightColorScheme(
    primary = RnPrimary,
    onPrimary = RnOnPrimary,
    primaryContainer = RnPrimary.copy(alpha = 0.14f),
    onPrimaryContainer = RnPrimary,
    secondary = RnSecondary,
    onSecondary = RnOnPrimary,
    tertiary = RnAccentViolet,
    onTertiary = RnOnPrimary,
    tertiaryContainer = RnAccentViolet.copy(alpha = 0.14f),
    onTertiaryContainer = RnAccentViolet,
    background = RnBackground,
    onBackground = RnOnBackground,
    surface = RnSurface,
    onSurface = RnOnSurface,
    surfaceVariant = RnSurfaceVariant,
    onSurfaceVariant = RnOnSurfaceVariant,
    outline = RnOutline,
    outlineVariant = RnOutline,
    error = RnError,
    errorContainer = RnError.copy(alpha = 0.14f),
    onErrorContainer = RnError,
)

private val DarkColors = darkColorScheme(
    primary = RnPrimaryDark,
    onPrimary = RnOnPrimaryDark,
    primaryContainer = RnPrimaryDark.copy(alpha = 0.20f),
    onPrimaryContainer = RnOnBackgroundDark,
    secondary = RnSecondaryDark,
    onSecondary = RnOnBackgroundDark,
    tertiary = RnAccentVioletDark,
    onTertiary = RnOnPrimaryDark,
    tertiaryContainer = RnAccentVioletDark.copy(alpha = 0.20f),
    onTertiaryContainer = RnOnBackgroundDark,
    background = RnBackgroundDark,
    onBackground = RnOnBackgroundDark,
    surface = RnSurfaceDark,
    onSurface = RnOnSurfaceDark,
    surfaceVariant = RnSurfaceVariantDark,
    onSurfaceVariant = RnOnSurfaceVariantDark,
    outline = RnOutlineDark,
    outlineVariant = RnOutlineDark,
    error = RnErrorDark,
    errorContainer = RnErrorDark.copy(alpha = 0.20f),
    onErrorContainer = RnOnBackgroundDark,
)

@Composable
fun RnTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    themeMode: ThemeMode = ThemeMode.SYSTEM,
    content: @Composable () -> Unit,
) {
    val effectiveDarkMode = when (themeMode) {
        // `darkTheme` already defaults to `isSystemInDarkTheme()`; SYSTEM just follows it.
        ThemeMode.SYSTEM -> darkTheme
        ThemeMode.LIGHT -> false
        ThemeMode.DARK -> true
    }
    val context = LocalContext.current
    val motionEnabled = remember(context) { isSystemAnimationEnabled(context) }
    val view = androidx.compose.ui.platform.LocalView.current
    if (!view.isInEditMode) {
        androidx.compose.runtime.SideEffect {
            val window = (view.context as? android.app.Activity)?.window ?: return@SideEffect
            val insetsController = androidx.core.view.WindowCompat.getInsetsController(window, view)
            insetsController.isAppearanceLightStatusBars = !effectiveDarkMode
            insetsController.isAppearanceLightNavigationBars = !effectiveDarkMode
        }
    }

    CompositionLocalProvider(
        LocalRnDarkTheme provides effectiveDarkMode,
        LocalRnMotionEnabled provides motionEnabled,
    ) {
        MaterialTheme(
            colorScheme = if (effectiveDarkMode) DarkColors else LightColors,
            typography = RnTypography,
            shapes = RnMaterialShapes,
            content = content,
        )
    }
}
