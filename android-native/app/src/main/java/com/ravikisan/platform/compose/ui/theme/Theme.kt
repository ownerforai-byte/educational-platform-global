package com.ravikisan.platform.compose.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.State
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import com.ravikisan.platform.compose.core.theme.ThemeMode
import com.ravikisan.platform.compose.core.theme.ThemePreference
import android.app.Application

/*
 * Color schemes mirror the website's "Modern Neb" (light) and
 * "Deep Slate" (dark) themes — see Color.kt for the token source map.
 * Type + shapes come from the same design system: Typography.kt ports the
 * `globals.css` modular scale, Shape.kt ports the `--radius`/tailwind radii.
 */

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
    val systemDarkMode = isSystemInDarkTheme()
    val effectiveDarkMode = when (themeMode) {
        ThemeMode.SYSTEM -> darkTheme && systemDarkMode || (!systemDarkMode && darkTheme)
        ThemeMode.LIGHT -> false
        ThemeMode.DARK -> true
    }
    val view = androidx.compose.ui.platform.LocalView.current
    if (!view.isInEditMode) {
        androidx.compose.runtime.SideEffect {
            val window = (view.context as? android.app.Activity)?.window ?: return@SideEffect
            val insetsController = androidx.core.view.WindowCompat.getInsetsController(window, view)
            insetsController.isAppearanceLightStatusBars = !effectiveDarkMode
            insetsController.isAppearanceLightNavigationBars = !effectiveDarkMode
        }
    }

    MaterialTheme(
        colorScheme = if (effectiveDarkMode) DarkColors else LightColors,
        typography = RnTypography,
        shapes = RnMaterialShapes,
        content = content,
    )
}
