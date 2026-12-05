package com.ravikisan.platform.compose.ui.theme

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import org.junit.Assert.assertEquals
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
    fun `brand hex values match the current globals_css HSL tokens`() {
        // --primary: 217 91% 50% → #0B64F4 ; .dark --primary: 217 91% 60% → #3C83F6
        assertEquals(Color(0xFF0B64F4), RnPrimary)
        assertEquals(Color(0xFF3C83F6), RnPrimaryDark)
        // --background: 210 40% 98% → #F8FAFC ; .dark --background: 222 47% 10% → #0E1525
        assertEquals(Color(0xFFF8FAFC), RnBackground)
        assertEquals(Color(0xFF0E1525), RnBackgroundDark)
        // --radius card surface: --card 0 0% 100% ; .dark --card 217 33% 15% → #1A2333
        assertEquals(Color(0xFFFFFFFF), RnSurface)
        assertEquals(Color(0xFF1A2333), RnSurfaceDark)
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
    fun `mesh alphas mirror bg-mesh light and dark rules`() {
        // .bg-mesh: primary .06 / cyan .05 / violet .04 ; .dark: .12 / .08 / .06
        assertEquals(0.06f, RnBackgroundField.LIGHT_PRIMARY_ALPHA, 0f)
        assertEquals(0.05f, RnBackgroundField.LIGHT_CYAN_ALPHA, 0f)
        assertEquals(0.04f, RnBackgroundField.LIGHT_VIOLET_ALPHA, 0f)
        assertEquals(0.12f, RnBackgroundField.DARK_PRIMARY_ALPHA, 0f)
        assertEquals(0.08f, RnBackgroundField.DARK_CYAN_ALPHA, 0f)
        assertEquals(0.06f, RnBackgroundField.DARK_VIOLET_ALPHA, 0f)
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
}
