package com.ravikisan.platform.compose.ui.theme

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import com.ravikisan.platform.compose.core.theme.ThemeIntensity
import com.ravikisan.platform.compose.core.theme.ThemeMode
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Token-parity invariants between the native theme and the website CSS.
 * Pure JVM checks only (no Compose UI runtime): color values, dp/ms ladders.
 */
class ThemeParityTest {

    // ── Colors ─────────────────────────────────────────────────────────────

    @Test
    fun `every base color token has a distinct dark counterpart`() {
        val pairs = listOf(
            RnPrimary to RnPrimaryDark,
            RnBackground to RnBackgroundDark,
            RnOnBackground to RnOnBackgroundDark,
            RnSurface to RnSurfaceDark,
            RnOnSurface to RnOnSurfaceDark,
            RnSurfaceVariant to RnSurfaceVariantDark,
            RnOnSurfaceVariant to RnOnSurfaceVariantDark,
            RnOutline to RnOutlineDark,
            RnSecondary to RnSecondaryDark,
            RnError to RnErrorDark,
            RnAccentViolet to RnAccentVioletDark,
        )
        pairs.forEach { (light, dark) ->
            assertNotEquals("light token must differ from its dark twin", light, dark)
        }
    }

    @Test
    fun `brand hex values match the current single-family Sapphire and Slate tokens`() {
        assertEquals(Color(0xFF1565C0), RnPrimary)
        assertEquals(Color(0xFF60A5FA), RnPrimaryDark)
        assertEquals(Color(0xFFEAF3FF), RnBackground)
        assertEquals(Color(0xFF0B1324), RnBackgroundDark)
        assertEquals(Color(0xFFFFFFFF), RnSurface)
        assertEquals(Color(0xFF172642), RnSurfaceDark)
    }

    // ── Radius ladder ──────────────────────────────────────────────────────

    @Test
    fun `radius ladder is strictly ascending xs to xxl`() {
        val expected = listOf(6.dp, 8.dp, 10.dp, 12.dp, 16.dp, 22.dp)
        val actual = listOf(RnShapes.xs, RnShapes.sm, RnShapes.md, RnShapes.lg, RnShapes.xl, RnShapes.xxl)
        actual.forEachIndexed { index, shape ->
            assertEquals(
                "radius token #$index",
                androidx.compose.foundation.shape.RoundedCornerShape(expected[index]),
                shape,
            )
        }
        expected.zipWithNext().forEach { (a, b) ->
            assertTrue("radius ladder must ascend: $a < $b", a < b)
        }
    }

    // ── Elevation ladder ───────────────────────────────────────────────────

    @Test
    fun `elevation ladder is monotonically non-decreasing`() {
        val ladder = listOf(
            RnElevation.Level0, RnElevation.Level1, RnElevation.Level2, RnElevation.Level3,
            RnElevation.Level4, RnElevation.Level5, RnElevation.Level6, RnElevation.Level7,
        )
        ladder.zipWithNext().forEach { (a, b) ->
            assertTrue("elevation must not descend: $a <= $b", a <= b)
        }
        assertEquals(0.dp, RnElevation.Level0)
        assertEquals(24.dp, RnElevation.Level7)
    }

    // ── Motion constants ───────────────────────────────────────────────────

    @Test
    fun `keyframe durations mirror the documented web values`() {
        assertEquals(160, RnMotion.FAST_MS)
        assertEquals(240, RnMotion.BASE_MS)
        assertEquals(420, RnMotion.SLOW_MS)
        assertEquals(100, RnMotion.HOVER_MS)          // hover-effects.css transitions
        assertEquals(250, RnMotion.FADE_IN_MS)        // .animate-fade-in 0.25s
        assertEquals(200, RnMotion.BACKDROP_IN_MS)    // .animate-backdrop-in 0.2s
        assertEquals(300, RnMotion.POP_IN_MS)         // .animate-pop-in 0.3s
        assertEquals(500, RnMotion.CARD_RISE_MS)      // .card-rise-in 0.5s
        assertEquals(3200, RnMotion.SHIMMER_MS)       // community-shimmer-slide 3.2s
        assertEquals(48000, RnMotion.RAIL_SCROLL_MS)  // subject-rail-track 48s
        assertEquals(5000, RnMotion.GRADIENT_SHIFT_MS)
        assertEquals(16000, RnMotion.AURORA_MS)
    }

    // ── Effects ────────────────────────────────────────────────────────────

    @Test
    fun `web hover scale targets are 1_01 and press is 0_96`() {
        assertEquals(1.01f, RnEffectScale.HOVER, 0f)
        assertEquals(0.96f, RnEffectScale.PRESSED, 0f)
        assertEquals(1.05f, RnEffectScale.ICON_HOVER, 0f)
        assertEquals(5f, RnEffectScale.ICON_ROTATION, 0f)
    }

    @Test
    fun `mesh alphas mirror aurora light and dark rules`() {
        assertEquals(0.13f, RnBackgroundField.LIGHT_PRIMARY_ALPHA, 0f)
        assertEquals(0.09f, RnBackgroundField.LIGHT_CYAN_ALPHA, 0f)
        assertEquals(0.11f, RnBackgroundField.LIGHT_VIOLET_ALPHA, 0f)
        assertEquals(0.22f, RnBackgroundField.DARK_PRIMARY_ALPHA, 0f)
        assertEquals(0.15f, RnBackgroundField.DARK_CYAN_ALPHA, 0f)
        assertEquals(0.18f, RnBackgroundField.DARK_VIOLET_ALPHA, 0f)
        assertTrue(RnBackgroundField.DARK_PRIMARY_ALPHA > RnBackgroundField.LIGHT_PRIMARY_ALPHA)
    }

    // ── Background colour helpers ─────────────────────────────────────────

    @Test
    fun `background field ellipse anchors match the web gradient positions`() {
        assertEquals(0.10f, RnBackgroundField.PRIMARY_CENTER.x, 0f)
        assertEquals(0.15f, RnBackgroundField.PRIMARY_CENTER.y, 0f)
        assertEquals(0.90f, RnBackgroundField.CYAN_CENTER.x, 0f)
        assertEquals(0.10f, RnBackgroundField.CYAN_CENTER.y, 0f)
        assertEquals(0.50f, RnBackgroundField.VIOLET_CENTER.x, 0f)
        assertEquals(0.85f, RnBackgroundField.VIOLET_CENTER.y, 0f)
    }

    @Test
    fun `disabled plain mode uses web Modern NEB Light CSS colors instead of pure black`() {
        val plain = paletteForThemeMode(
            mode = ThemeMode.AURORA_MIX,
            systemDark = true,
            themesEnabled = false,
            intensity = ThemeIntensity.MID,
        )
        assertFalse(plain.themesEnabled)
        assertFalse(plain.isDarkCanvas)
        assertFalse(plain.isWelcomeDark)
        assertFalse(plain.isHeroVibrant)
        assertEquals(Color.White, plain.cardFill)
        assertEquals(Color(0xFFF8FAFC), plain.colorScheme.background)
        assertEquals(Color(0xFF0F172A), plain.colorScheme.onSurface)
        assertEquals(Color(0xFF2563EB), plain.colorScheme.primary)
        assertEquals(Color(0xFF0284C7), plain.colorScheme.secondary)
        assertEquals(Color(0xFF7C3AED), plain.colorScheme.tertiary)
        assertEquals(Color(0xFFD8E2EE), plain.cardBorder)
        assertNotEquals(Color(0xFF09090B), plain.colorScheme.primary)
        assertNotEquals(Color(0xFF09090B), plain.pillGradient.first())
        assertTrue(plain.ambientBlobs.isEmpty())
    }

    @Test
    fun `enabled multi-colour mix modes apply intensity to highlights while keeping main canvas pure White or Black`() {
        val lightMix = paletteForThemeMode(ThemeMode.AURORA_MIX, systemDark = false, themesEnabled = true, intensity = ThemeIntensity.LIGHT)
        val midMix = paletteForThemeMode(ThemeMode.SUNSET_MIX, systemDark = false, themesEnabled = true, intensity = ThemeIntensity.MID)
        val darkMix = paletteForThemeMode(ThemeMode.PRISM_MIX, systemDark = false, themesEnabled = true, intensity = ThemeIntensity.DARK)

        assertTrue(lightMix.isHeroVibrant)
        assertFalse(lightMix.isDarkCanvas)
        assertEquals(Color.White, lightMix.cardFill)
        assertEquals(Color(0xFFF4F6FB), lightMix.colorScheme.background)
        assertEquals(Color.White, midMix.cardFill)
        assertEquals(Color.White, midMix.colorScheme.surface)
        assertTrue(lightMix.ambientBlobs.isEmpty())
        assertTrue(midMix.ambientBlobs.isEmpty())
        assertTrue(darkMix.ambientBlobs.isEmpty())
        assertTrue(midMix.welcomeBlobs.isNotEmpty())
        assertTrue(darkMix.isDarkCanvas)
        assertEquals(Color.Black, darkMix.colorScheme.background)
        assertEquals(Color(0xFF0A0A0C), darkMix.colorScheme.surface)
        assertTrue(midMix.welcomeGradient.size >= 3)
        assertTrue(midMix.highlightGradient.size >= 3)
        assertEquals(ThemeIntensity.LIGHT, ThemeIntensity.from("light"))
        assertEquals(ThemeIntensity.DARK, ThemeIntensity.from("DARK"))
        assertEquals(ThemeMode.AURORA_MIX, ThemeMode.from("Aurora Mix"))
    }

    @Test
    fun `explicit White and Black themes lock neutral canvases and specific highlight accents`() {
        val pureWhite = paletteForThemeMode(ThemeMode.PURE_WHITE, systemDark = true, themesEnabled = true, intensity = ThemeIntensity.MID)
        val pureBlack = paletteForThemeMode(ThemeMode.PURE_BLACK, systemDark = false, themesEnabled = true, intensity = ThemeIntensity.MID)

        assertFalse(pureWhite.isDarkCanvas)
        assertFalse(pureWhite.isWelcomeDark)
        assertEquals(Color.White, pureWhite.cardFill)
        assertEquals(Color.White, pureWhite.colorScheme.surface)
        assertTrue(pureWhite.ambientBlobs.isEmpty())
        assertEquals(ThemeMode.PURE_WHITE, ThemeMode.from("White"))

        assertTrue(pureBlack.isDarkCanvas)
        assertTrue(pureBlack.isWelcomeDark)
        assertTrue(pureBlack.isHeroVibrant)
        assertEquals(Color.Black, pureBlack.colorScheme.background)
        assertTrue(pureBlack.ambientBlobs.isEmpty())
        assertEquals(ThemeMode.PURE_BLACK, ThemeMode.from("Black"))
    }
}
