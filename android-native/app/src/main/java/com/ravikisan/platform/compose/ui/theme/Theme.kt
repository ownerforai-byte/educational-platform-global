package com.ravikisan.platform.compose.ui.theme

import android.provider.Settings
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.ColorScheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.remember
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.platform.LocalContext
import com.ravikisan.platform.compose.core.theme.ThemeIntensity
import com.ravikisan.platform.compose.core.theme.ThemeMode

/** True when the effective theme is dark / deep tonal (light status-bar icons needed). */
val LocalRnDarkTheme = staticCompositionLocalOf { false }

/**
 * True when system animations are enabled (`Settings.Global.ANIMATOR_DURATION_SCALE`
 * is non-zero). Decorative infinite animations must check this.
 */
val LocalRnMotionEnabled = staticCompositionLocalOf { true }

/**
 * Global palette tokens shared across every screen and overlay.
 *
 * - Plain Mode (`themesEnabled = false`): follows the website's default
 *   "Modern NEB Light" CSS (`frontend/app/globals.css` `:root`) — soft `#F8FAFC`
 *   canvas, crisp `#FFFFFF` cards, subtle slate borders (`#D8E2EE`), deep slate
 *   ink (`#0F172A`), and clean web blue / cyan / violet accents across boxes,
 *   fonts, and borders.
 * - Custom themes (`themesEnabled = true`): vibrant palettes & intensities on
 *   Welcome / Auth, Home hero banners, active nav pill, brand tile, and Agent pill.
 */
data class RnGlobalPalette(
    val mode: ThemeMode,
    val themesEnabled: Boolean = true,
    val intensity: ThemeIntensity = ThemeIntensity.MID,
    val isDarkCanvas: Boolean,
    val isWelcomeDark: Boolean = true,
    val isHeroVibrant: Boolean = themesEnabled,
    val canvasGradient: List<Color>,
    val welcomeGradient: List<Color> = canvasGradient,
    val highlightGradient: List<Color> = canvasGradient,
    val ambientBlobs: List<Color> = emptyList(),
    val welcomeBlobs: List<Color> = emptyList(),
    val cardFill: Color,
    val cardBorder: Color,
    val pillGradient: List<Color>,
    val swatch: List<Color>,
    val termHighlightBg: Color = Color(0xFFE0F2FE),
    val termHighlightFg: Color = Color(0xFF0369A1),
    val colorScheme: ColorScheme,
    val welcomeScheme: ColorScheme = colorScheme,
    val welcomeCardFill: Color = Color.White.copy(alpha = 0.16f),
    val welcomeCardBorder: Color = Color.White.copy(alpha = 0.30f),
)

/** Reads `Settings.Global.ANIMATOR_DURATION_SCALE`; 0 disables animations. */
fun isSystemAnimationEnabled(context: android.content.Context): Boolean = runCatching {
    Settings.Global.getFloat(
        context.contentResolver,
        Settings.Global.ANIMATOR_DURATION_SCALE,
        1f,
    ) > 0f
}.getOrDefault(true)

/**
 * Default web "Modern NEB Light" CSS palette (`frontend/app/globals.css` `:root`):
 * soft `#F8FAFC` canvas, crisp `#FFFFFF` boxes, `#D8E2EE` borders, `#0F172A`
 * deep slate ink, `#475569` muted labels, and simple mixed blue / sky / violet accents.
 */
private val PlainLightColors = lightColorScheme(
    primary = Color(0xFF2563EB),
    onPrimary = Color.White,
    primaryContainer = Color(0xFFDBEAFE),
    onPrimaryContainer = Color(0xFF1E3A8A),
    secondary = Color(0xFF0284C7),
    onSecondary = Color.White,
    secondaryContainer = Color(0xFFE0F2FE),
    onSecondaryContainer = Color(0xFF0C4A6E),
    tertiary = Color(0xFF7C3AED),
    onTertiary = Color.White,
    tertiaryContainer = Color(0xFFEDE9FE),
    onTertiaryContainer = Color(0xFF4C1D95),
    background = Color(0xFFF8FAFC),
    onBackground = Color(0xFF0F172A),
    surface = Color(0xFFFFFFFF),
    onSurface = Color(0xFF0F172A),
    surfaceVariant = Color(0xFFF1F5F9),
    onSurfaceVariant = Color(0xFF475569),
    surfaceContainerLowest = Color(0xFFFFFFFF),
    surfaceContainerLow = Color(0xFFF7FAFC),
    surfaceContainer = Color(0xFFF1F5F9),
    surfaceContainerHigh = Color(0xFFE8EFF7),
    surfaceContainerHighest = Color(0xFFDCE6F2),
    outline = Color(0xFFCBD5E1),
    outlineVariant = Color(0xFFE2E8F0),
    error = Color(0xFFDC2626),
    onError = Color.White,
    errorContainer = Color(0xFFFEE2E2),
    onErrorContainer = Color(0xFF991B1B),
)

private val PureWhiteColors = lightColorScheme(
    primary = Color(0xFF09090B),
    onPrimary = Color.White,
    primaryContainer = Color(0xFFF1F5F9),
    onPrimaryContainer = Color(0xFF09090B),
    secondary = Color(0xFF3F3F46),
    onSecondary = Color.White,
    secondaryContainer = Color(0xFFF4F4F5),
    onSecondaryContainer = Color(0xFF09090B),
    tertiary = Color(0xFF52525B),
    onTertiary = Color.White,
    tertiaryContainer = Color(0xFFF4F4F5),
    onTertiaryContainer = Color(0xFF09090B),
    background = Color(0xFFFFFFFF),
    onBackground = Color(0xFF09090B),
    surface = Color(0xFFFFFFFF),
    onSurface = Color(0xFF09090B),
    surfaceVariant = Color(0xFFF5F5F6),
    onSurfaceVariant = Color(0xFF3F3F46),
    surfaceContainerLowest = Color(0xFFFFFFFF),
    surfaceContainerLow = Color(0xFFFFFFFF),
    surfaceContainer = Color(0xFFF8F8F8),
    surfaceContainerHigh = Color(0xFFF1F1F3),
    surfaceContainerHighest = Color(0xFFE4E4E7),
    outline = Color(0xFFD4D4D8),
    outlineVariant = Color(0xFFE4E4E7),
    error = Color(0xFFDC2626),
    onError = Color.White,
    errorContainer = Color(0xFFFEE2E2),
    onErrorContainer = Color(0xFF7F1D1D),
)

private val PureBlackColors = darkColorScheme(
    primary = Color.White,
    onPrimary = Color(0xFF09090B),
    primaryContainer = Color(0xFF27272A),
    onPrimaryContainer = Color.White,
    secondary = Color(0xFFD4D4D8),
    onSecondary = Color(0xFF09090B),
    secondaryContainer = Color(0xFF18181B),
    onSecondaryContainer = Color.White,
    tertiary = Color(0xFFA1A1AA),
    onTertiary = Color(0xFF09090B),
    tertiaryContainer = Color(0xFF18181B),
    onTertiaryContainer = Color.White,
    background = Color(0xFF000000),
    onBackground = Color(0xFFFFFFFF),
    surface = Color(0xFF0A0A0C),
    onSurface = Color(0xFFFFFFFF),
    surfaceVariant = Color(0xFF16161A),
    onSurfaceVariant = Color(0xFFD4D4D8),
    surfaceContainerLowest = Color(0xFF000000),
    surfaceContainerLow = Color(0xFF0A0A0C),
    surfaceContainer = Color(0xFF111114),
    surfaceContainerHigh = Color(0xFF1F1F24),
    surfaceContainerHighest = Color(0xFF27272A),
    outline = Color(0xFF2E2E34),
    outlineVariant = Color(0xFF242429),
    error = Color(0xFFF87171),
    onError = Color(0xFF450A0A),
    errorContainer = Color(0xFF7F1D1D),
    onErrorContainer = Color(0xFFFEE2E2),
)

private data class ThemeToneSpec(
    val deep: Color,
    val mid: Color,
    val bright: Color,
    val mixA: Color,
    val mixB: Color,
    val softTint: Color,
    val forceDarkInMid: Boolean = false,
)

private fun toneSpecFor(resolved: ThemeMode): ThemeToneSpec = when (resolved) {
    ThemeMode.PURE_WHITE -> ThemeToneSpec(
        deep = Color(0xFF09090B),
        mid = Color(0xFF18181B),
        bright = Color(0xFF27272A),
        mixA = Color(0xFFF1F5F9),
        mixB = Color(0xFFE4E4E7),
        softTint = Color(0xFFF1F5F9),
    )
    ThemeMode.PURE_BLACK -> ThemeToneSpec(
        deep = Color(0xFF000000),
        mid = Color(0xFF18181B),
        bright = Color(0xFF27272A),
        mixA = Color(0xFF3F3F46),
        mixB = Color(0xFF52525B),
        softTint = Color(0xFFE4E4E7),
        forceDarkInMid = true,
    )
    ThemeMode.AURORA_MIX -> ThemeToneSpec(
        deep = Color(0xFF095873),
        mid = Color(0xFF0B6B8A),
        bright = Color(0xFF0E8399),
        mixA = Color(0xFF38BDF8),
        mixB = Color(0xFF16A34A),
        softTint = Color(0xFFD6F4FA),
    )
    ThemeMode.SUNSET_MIX -> ThemeToneSpec(
        deep = Color(0xFF7C1D42),
        mid = Color(0xFFD9483B),
        bright = Color(0xFFF59E0B),
        mixA = Color(0xFFFB7185),
        mixB = Color(0xFFFBBF24),
        softTint = Color(0xFFFFE7D6),
    )
    ThemeMode.PRISM_MIX -> ThemeToneSpec(
        deep = Color(0xFF2E1E7A),
        mid = Color(0xFF4F46E5),
        bright = Color(0xFF06B6D4),
        mixA = Color(0xFFA855F7),
        mixB = Color(0xFFF43F5E),
        softTint = Color(0xFFE6E8FF),
    )
    ThemeMode.OCEAN_SAPPHIRE, ThemeMode.SYSTEM -> ThemeToneSpec(
        deep = Color(0xFF0B4B88),
        mid = Color(0xFF1363B8),
        bright = Color(0xFF1B7CE3),
        mixA = Color(0xFF38BDF8),
        mixB = Color(0xFF6366F1),
        softTint = Color(0xFFDCEBFF),
    )
    ThemeMode.TEAL_LAGOON -> ThemeToneSpec(
        deep = Color(0xFF095873),
        mid = Color(0xFF0B6B8A),
        bright = Color(0xFF0E8A9E),
        mixA = Color(0xFF2DD4BF),
        mixB = Color(0xFF38BDF8),
        softTint = Color(0xFFD6F4FA),
    )
    ThemeMode.EMERALD_FOREST -> ThemeToneSpec(
        deep = Color(0xFF064E3B),
        mid = Color(0xFF056C50),
        bright = Color(0xFF10B981),
        mixA = Color(0xFF34D399),
        mixB = Color(0xFF0EA5E9),
        softTint = Color(0xFFD4FBE9),
    )
    ThemeMode.ROYAL_INDIGO -> ThemeToneSpec(
        deep = Color(0xFF1C1A5E),
        mid = Color(0xFF2B2885),
        bright = Color(0xFF4F46E5),
        mixA = Color(0xFF818CF8),
        mixB = Color(0xFF38BDF8),
        softTint = Color(0xFFE0E2FF),
    )
    ThemeMode.AMETHYST_VELVET -> ThemeToneSpec(
        deep = Color(0xFF311263),
        mid = Color(0xFF5B21B6),
        bright = Color(0xFF7C3AED),
        mixA = Color(0xFFC084FC),
        mixB = Color(0xFFF472B6),
        softTint = Color(0xFFEDE2FF),
    )
    ThemeMode.RUBY_CRIMSON -> ThemeToneSpec(
        deep = Color(0xFF590B23),
        mid = Color(0xFF9F1239),
        bright = Color(0xFFE11D48),
        mixA = Color(0xFFFB7185),
        mixB = Color(0xFFF59E0B),
        softTint = Color(0xFFFFE0E9),
    )
    ThemeMode.GOLDEN_AMBER -> ThemeToneSpec(
        deep = Color(0xFF6B2F0A),
        mid = Color(0xFFB45309),
        bright = Color(0xFFF59E0B),
        mixA = Color(0xFFFBBF24),
        mixB = Color(0xFFFB7185),
        softTint = Color(0xFFFFECCF),
    )
    ThemeMode.NORDIC_FJORD -> ThemeToneSpec(
        deep = Color(0xFF1A2738),
        mid = Color(0xFF2E4968),
        bright = Color(0xFF3B82F6),
        mixA = Color(0xFF60A5FA),
        mixB = Color(0xFF2DD4BF),
        softTint = Color(0xFFDDE7F2),
    )
    ThemeMode.PINE_MOSS -> ThemeToneSpec(
        deep = Color(0xFF122E21),
        mid = Color(0xFF1B5E3F),
        bright = Color(0xFF22C55E),
        mixA = Color(0xFF4ADE80),
        mixB = Color(0xFF2DD4BF),
        softTint = Color(0xFFD7EDE2),
    )
    ThemeMode.MIDNIGHT_NAVY -> ThemeToneSpec(
        deep = Color(0xFF070E1C),
        mid = Color(0xFF142B54),
        bright = Color(0xFF2563EB),
        mixA = Color(0xFF38BDF8),
        mixB = Color(0xFF818CF8),
        softTint = Color(0xFFDCEBFF),
        forceDarkInMid = true,
    )
    ThemeMode.DARK -> ThemeToneSpec(
        deep = Color(0xFF0B1324),
        mid = Color(0xFF172642),
        bright = Color(0xFF3B82F6),
        mixA = Color(0xFF60A5FA),
        mixB = Color(0xFFA78BFA),
        softTint = Color(0xFFDCEBFF),
        forceDarkInMid = true,
    )
    ThemeMode.OLED -> ThemeToneSpec(
        deep = Color(0xFF000000),
        mid = Color(0xFF0D1526),
        bright = Color(0xFF2563EB),
        mixA = Color(0xFF38BDF8),
        mixB = Color(0xFF818CF8),
        softTint = Color(0xFFE0F2FE),
        forceDarkInMid = true,
    )
    ThemeMode.LIGHT -> ThemeToneSpec(
        deep = Color(0xFF1565C0),
        mid = Color(0xFF1E88E5),
        bright = Color(0xFF38BDF8),
        mixA = Color(0xFF60A5FA),
        mixB = Color(0xFF34D399),
        softTint = Color(0xFFE3F2FD),
    )
    ThemeMode.SEPIA -> ThemeToneSpec(
        deep = Color(0xFF7C2D12),
        mid = Color(0xFF9A4A12),
        bright = Color(0xFFD97706),
        mixA = Color(0xFFF59E0B),
        mixB = Color(0xFFE11D48),
        softTint = Color(0xFFFAF4E8),
    )
}

/**
 * Full-page immersive scheme used exclusively on the Welcome / Intro / Auth portion
 * when custom themes are enabled (except Pure White which stays light paper), keeping
 * white typography crisp over rich tonal stops.
 */
private fun immersiveWelcomeScheme(spec: ThemeToneSpec): ColorScheme = darkColorScheme(
    primary = Color.White,
    onPrimary = spec.deep,
    primaryContainer = spec.bright.copy(alpha = 0.36f),
    onPrimaryContainer = Color.White,
    secondary = spec.softTint,
    onSecondary = spec.deep,
    secondaryContainer = spec.mid.copy(alpha = 0.55f),
    onSecondaryContainer = Color.White,
    tertiary = spec.mixA,
    onTertiary = spec.deep,
    tertiaryContainer = spec.mixA.copy(alpha = 0.25f),
    onTertiaryContainer = Color.White,
    background = spec.mid,
    onBackground = Color.White,
    surface = spec.deep,
    onSurface = Color.White,
    surfaceVariant = spec.mid,
    onSurfaceVariant = spec.softTint,
    surfaceContainerLowest = spec.deep,
    surfaceContainerLow = spec.mid,
    surfaceContainer = spec.mid,
    surfaceContainerHigh = spec.bright,
    surfaceContainerHighest = spec.bright,
    outline = Color.White.copy(alpha = 0.34f),
    outlineVariant = Color.White.copy(alpha = 0.24f),
    error = Color(0xFFFCA5A5),
    onError = Color(0xFF7F1D1D),
    errorContainer = Color(0xFF991B1B),
    onErrorContainer = Color.White,
)

/**
 * Plain White background & cards with black content ink; theme colour applies
 * strictly to highlighted buttons/switches/tabs (`primary`).
 */
private fun buildTargetedLightScheme(
    spec: ThemeToneSpec,
    intensity: ThemeIntensity,
): ColorScheme {
    val primaryAccent = if (intensity == ThemeIntensity.LIGHT) spec.bright else spec.mid
    return lightColorScheme(
        primary = primaryAccent,
        onPrimary = Color.White,
        primaryContainer = spec.softTint,
        onPrimaryContainer = spec.deep,
        secondary = spec.mixA,
        onSecondary = Color(0xFF062033),
        secondaryContainer = Color(0xFFF4F4F5),
        onSecondaryContainer = Color(0xFF09090B),
        tertiary = spec.mixB,
        onTertiary = Color.White,
        tertiaryContainer = Color(0xFFF4F4F5),
        onTertiaryContainer = Color(0xFF09090B),
        background = Color(0xFFF4F6FB),
        onBackground = Color(0xFF0F172A),
        surface = Color.White,
        onSurface = Color(0xFF0F172A),
        surfaceVariant = Color(0xFFF1F5F9),
        onSurfaceVariant = Color(0xFF475569),
        surfaceContainerLowest = Color.White,
        surfaceContainerLow = Color(0xFFF7FAFC),
        surfaceContainer = Color(0xFFF1F5F9),
        surfaceContainerHigh = Color(0xFFE2E8F0),
        surfaceContainerHighest = Color(0xFFCBD5E1),
        outline = Color(0xFFCBD5E1),
        outlineVariant = Color(0xFFE2E8F0),
        error = Color(0xFFDC2626),
        onError = Color.White,
        errorContainer = Color(0xFFFEE2E2),
        onErrorContainer = Color(0xFF7F1D1D),
    )
}

/**
 * Plain Black background & obsidian cards with white content ink; theme colour
 * applies strictly to highlighted buttons/switches/tabs (`primary`).
 */
private fun buildTargetedDarkScheme(spec: ThemeToneSpec): ColorScheme {
    val lightPrimary = lerp(spec.bright, Color.White, 0.36f)
    return darkColorScheme(
        primary = lightPrimary,
        onPrimary = Color(0xFF09090B),
        primaryContainer = Color(0xFF27272A),
        onPrimaryContainer = Color.White,
        secondary = lerp(spec.mixA, Color.White, 0.28f),
        onSecondary = Color(0xFF09090B),
        secondaryContainer = Color(0xFF18181B),
        onSecondaryContainer = Color.White,
        tertiary = lerp(spec.mixB, Color.White, 0.28f),
        onTertiary = Color(0xFF09090B),
        tertiaryContainer = Color(0xFF18181B),
        onTertiaryContainer = Color.White,
        background = Color.Black,
        onBackground = Color.White,
        surface = Color(0xFF0A0A0C),
        onSurface = Color.White,
        surfaceVariant = Color(0xFF16161A),
        onSurfaceVariant = Color(0xFFD4D4D8),
        surfaceContainerLowest = Color.Black,
        surfaceContainerLow = Color(0xFF0A0A0C),
        surfaceContainer = Color(0xFF111114),
        surfaceContainerHigh = Color(0xFF1F1F24),
        surfaceContainerHighest = Color(0xFF27272A),
        outline = Color(0xFF2E2E34),
        outlineVariant = Color(0xFF242429),
        error = Color(0xFFF87171),
        onError = Color(0xFF450A0A),
        errorContainer = Color(0xFF7F1D1D),
        onErrorContainer = Color(0xFFFEE2E2),
    )
}

fun paletteForThemeMode(
    mode: ThemeMode,
    systemDark: Boolean,
    themesEnabled: Boolean = true,
    intensity: ThemeIntensity = ThemeIntensity.MID,
): RnGlobalPalette {
    val resolved = if (mode == ThemeMode.SYSTEM) {
        if (systemDark) ThemeMode.DARK else ThemeMode.AURORA_MIX
    } else {
        mode
    }

    if (!themesEnabled) {
        return RnGlobalPalette(
            mode = mode,
            themesEnabled = false,
            intensity = intensity,
            isDarkCanvas = false,
            isWelcomeDark = false,
            isHeroVibrant = false,
            canvasGradient = listOf(Color(0xFFF8FAFC), Color(0xFFF3F7FD), Color(0xFFF8FAFC)),
            welcomeGradient = listOf(Color(0xFFF8FAFC), Color(0xFFEFF6FF), Color(0xFFF5F3FF)),
            highlightGradient = listOf(Color(0xFFEFF6FF), Color(0xFFFFFFFF), Color(0xFFF5F3FF)),
            ambientBlobs = emptyList(),
            welcomeBlobs = emptyList(),
            cardFill = Color.White,
            cardBorder = Color(0xFFD8E2EE),
            pillGradient = listOf(Color(0xFF2563EB), Color(0xFF0284C7)),
            swatch = listOf(Color(0xFF2563EB), Color(0xFF0EA5E9), Color(0xFF7C3AED)),
            termHighlightBg = Color(0xFFE0F2FE),
            termHighlightFg = Color(0xFF0369A1),
            colorScheme = PlainLightColors,
            welcomeScheme = PlainLightColors,
            welcomeCardFill = Color.White,
            welcomeCardBorder = Color(0xFFD8E2EE),
        )
    }

    if (resolved == ThemeMode.PURE_WHITE) {
        return RnGlobalPalette(
            mode = mode,
            themesEnabled = true,
            intensity = intensity,
            isDarkCanvas = false,
            isWelcomeDark = false,
            isHeroVibrant = false,
            canvasGradient = listOf(Color.White, Color.White, Color.White),
            welcomeGradient = listOf(Color.White, Color(0xFFF8FAFC)),
            highlightGradient = listOf(Color(0xFF09090B), Color(0xFF18181B)),
            ambientBlobs = emptyList(),
            welcomeBlobs = emptyList(),
            cardFill = Color.White,
            cardBorder = Color(0xFFE4E4E7),
            pillGradient = listOf(Color(0xFF09090B), Color(0xFF18181B)),
            swatch = listOf(Color.White, Color(0xFFE4E4E7)),
            termHighlightBg = Color(0xFFF1F5F9),
            termHighlightFg = Color(0xFF09090B),
            colorScheme = PureWhiteColors,
            welcomeScheme = PureWhiteColors,
            welcomeCardFill = Color.White,
            welcomeCardBorder = Color(0xFFE4E4E7),
        )
    }

    if (resolved == ThemeMode.PURE_BLACK) {
        return RnGlobalPalette(
            mode = mode,
            themesEnabled = true,
            intensity = intensity,
            isDarkCanvas = true,
            isWelcomeDark = true,
            isHeroVibrant = true,
            canvasGradient = listOf(Color.Black, Color.Black, Color.Black),
            welcomeGradient = listOf(Color.Black, Color(0xFF121216), Color.Black),
            highlightGradient = listOf(Color(0xFF141418), Color(0xFF222228), Color(0xFF0A0A0D)),
            ambientBlobs = emptyList(),
            welcomeBlobs = emptyList(),
            cardFill = Color(0xFF0A0A0C),
            cardBorder = Color(0xFF27272A),
            pillGradient = listOf(Color(0xFF18181B), Color(0xFF27272A)),
            swatch = listOf(Color.Black, Color(0xFF27272A)),
            termHighlightBg = Color(0xFF27272A),
            termHighlightFg = Color.White,
            colorScheme = PureBlackColors,
            welcomeScheme = PureBlackColors,
            welcomeCardFill = Color(0xFF141418),
            welcomeCardBorder = Color(0xFF2E2E38),
        )
    }

    val spec = toneSpecFor(resolved)
    val swatch = listOf(spec.deep, spec.bright, spec.mixA)

    val effectiveDarkCanvas = when (intensity) {
        ThemeIntensity.DARK -> true
        ThemeIntensity.LIGHT -> false
        ThemeIntensity.MID -> spec.forceDarkInMid
    }

    val highlightGrad = when (intensity) {
        ThemeIntensity.LIGHT -> listOf(spec.mid, spec.bright, spec.mixA)
        ThemeIntensity.MID -> listOf(spec.deep, spec.mid, spec.bright)
        ThemeIntensity.DARK -> listOf(lerp(spec.deep, Color.Black, 0.25f), spec.deep, spec.mid)
    }

    // Soft cool-slate canvas in light mode so white cards pop cleanly; obsidian in dark mode.
    val canvasGrad = if (effectiveDarkCanvas) {
        listOf(Color.Black, Color.Black, Color.Black)
    } else {
        listOf(Color(0xFFF4F6FB), Color(0xFFF4F6FB), Color(0xFFF4F6FB))
    }

    val scheme = if (effectiveDarkCanvas) {
        buildTargetedDarkScheme(spec)
    } else {
        buildTargetedLightScheme(spec, intensity)
    }

    val cardFill = if (effectiveDarkCanvas) Color(0xFF0A0A0C) else Color.White
    val cardBorder = if (effectiveDarkCanvas) Color(0xFF1F2937) else Color(0xFFE5EAF2)

    return RnGlobalPalette(
        mode = mode,
        themesEnabled = true,
        intensity = intensity,
        isDarkCanvas = effectiveDarkCanvas,
        isWelcomeDark = true,
        isHeroVibrant = true,
        canvasGradient = canvasGrad,
        welcomeGradient = highlightGrad,
        highlightGradient = highlightGrad,
        ambientBlobs = emptyList(),
        welcomeBlobs = listOf(spec.mixA, spec.bright),
        cardFill = cardFill,
        cardBorder = cardBorder,
        pillGradient = listOf(highlightGrad.first(), highlightGrad.last()),
        swatch = swatch,
        termHighlightBg = if (effectiveDarkCanvas) Color(0xFF27272A) else Color(0xFFF1F5F9),
        termHighlightFg = if (effectiveDarkCanvas) Color.White else Color(0xFF09090B),
        colorScheme = scheme,
        welcomeScheme = immersiveWelcomeScheme(spec),
        welcomeCardFill = Color.White.copy(alpha = if (intensity == ThemeIntensity.LIGHT) 0.20f else 0.14f),
        welcomeCardBorder = Color.White.copy(alpha = 0.30f),
    )
}

val LocalRnPalette = staticCompositionLocalOf {
    paletteForThemeMode(ThemeMode.AURORA_MIX, systemDark = false)
}

/**
 * Wraps the Welcome / Auth portion so Welcome pages receive the complete rich
 * full-page theme when `themesEnabled == true` (and crisp white / black when White or Plain is selected).
 */
@Composable
fun RnWelcomeThemeScope(
    modifier: Modifier = Modifier,
    content: @Composable BoxScope.() -> Unit,
) {
    val parent = LocalRnPalette.current
    val scopedPalette = remember(parent) {
        if (!parent.themesEnabled || !parent.isWelcomeDark) {
            parent
        } else {
            parent.copy(
                isDarkCanvas = true,
                canvasGradient = parent.welcomeGradient,
                cardFill = parent.welcomeCardFill,
                cardBorder = parent.welcomeCardBorder,
                colorScheme = parent.welcomeScheme,
            )
        }
    }
    CompositionLocalProvider(
        LocalRnPalette provides scopedPalette,
        LocalRnDarkTheme provides scopedPalette.isWelcomeDark,
    ) {
        MaterialTheme(
            colorScheme = scopedPalette.colorScheme,
            typography = RnTypography,
            shapes = RnMaterialShapes,
        ) {
            Box(
                modifier = modifier
                    .fillMaxSize()
                    .background(Brush.linearGradient(scopedPalette.welcomeGradient)),
            ) {
                if (scopedPalette.themesEnabled && scopedPalette.isWelcomeDark && scopedPalette.welcomeBlobs.isNotEmpty()) {
                    Canvas(modifier = Modifier.fillMaxSize()) {
                        val blobs = scopedPalette.welcomeBlobs
                        val anchors = listOf(
                            Offset(0.16f * size.width, 0.12f * size.height) to (blobs.getOrElse(0) { Color.White } to 0.24f),
                            Offset(0.86f * size.width, 0.78f * size.height) to (blobs.getOrElse(1) { Color.White } to 0.20f),
                        )
                        anchors.forEach { (center, pair) ->
                            drawRect(
                                brush = Brush.radialGradient(
                                    colors = listOf(pair.first.copy(alpha = pair.second), Color.Transparent),
                                    center = center,
                                    radius = size.minDimension * 0.72f,
                                ),
                            )
                        }
                    }
                }
                content()
            }
        }
    }
}

@Composable
fun RnTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    themeMode: ThemeMode = ThemeMode.SYSTEM,
    themesEnabled: Boolean = true,
    themeIntensity: ThemeIntensity = ThemeIntensity.MID,
    content: @Composable () -> Unit,
) {
    val palette = remember(themeMode, darkTheme, themesEnabled, themeIntensity) {
        paletteForThemeMode(
            mode = themeMode,
            systemDark = darkTheme,
            themesEnabled = themesEnabled,
            intensity = themeIntensity,
        )
    }
    val effectiveDarkMode = palette.isDarkCanvas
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
        LocalRnPalette provides palette,
    ) {
        MaterialTheme(
            colorScheme = palette.colorScheme,
            typography = RnTypography,
            shapes = RnMaterialShapes,
            content = content,
        )
    }
}
