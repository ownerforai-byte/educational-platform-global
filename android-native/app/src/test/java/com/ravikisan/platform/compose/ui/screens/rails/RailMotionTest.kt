package com.ravikisan.platform.compose.ui.screens.rails

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

/** Ports the behaviour of `frontend/lib/rail-motion.ts` (+ its vitest suite). */
class RailMotionTest {

    private val eps = 0.001f

    @Test
    fun `constants match the website`() {
        assertEquals(3000L, RailMotion.RAIL_IDLE_RESUME_MS)
        assertEquals(28f, RailMotion.RAIL_FLICK_MIN_PX, eps)
        assertEquals(400L, RailMotion.RAIL_FLICK_MAX_MS)
    }

    @Test
    fun `normalize wraps any offset into one loop`() {
        assertEquals(0f, RailMotion.normalizeRailOffset(0f, 1000f), eps)
        assertEquals(-200f, RailMotion.normalizeRailOffset(-200f, 1000f), eps)
        // Past one full loop wraps back.
        assertEquals(-200f, RailMotion.normalizeRailOffset(-1200f, 1000f), eps)
        // Positive offsets become negative loop positions.
        assertEquals(-800f, RailMotion.normalizeRailOffset(200f, 1000f), eps)
        // Exactly one loop is the origin.
        assertEquals(0f, RailMotion.normalizeRailOffset(-1000f, 1000f), eps)
    }

    @Test
    fun `normalize falls back to zero on unknown geometry`() {
        assertEquals(0f, RailMotion.normalizeRailOffset(Float.NaN, 1000f), eps)
        assertEquals(0f, RailMotion.normalizeRailOffset(-200f, 0f), eps)
        assertEquals(0f, RailMotion.normalizeRailOffset(-200f, -5f), eps)
    }

    @Test
    fun `flick left steps one card forward from the nearest boundary`() {
        // At 3.1 cards, swipe left (dx < 0) -> card 4.
        assertEquals(-400f, RailMotion.railFlickTarget(-310f, 100f, -50f, 2000f), eps)
        // Exactly on a boundary still steps exactly one.
        assertEquals(-400f, RailMotion.railFlickTarget(-300f, 100f, -50f, 2000f), eps)
    }

    @Test
    fun `flick right steps one card back`() {
        assertEquals(-200f, RailMotion.railFlickTarget(-290f, 100f, 45f, 2000f), eps)
        // Right from the first card wraps to the last card of the loop.
        assertEquals(-1900f, RailMotion.railFlickTarget(0f, 100f, 45f, 2000f), eps)
    }

    @Test
    fun `flick target falls back to wrapping when the step is unknown`() {
        assertEquals(-310f, RailMotion.railFlickTarget(-310f, 0f, -50f, 2000f), eps)
        assertEquals(-310f, RailMotion.railFlickTarget(-310f, -1f, -50f, 2000f), eps)
    }

    @Test
    fun `isRailFlick needs both distance and speed`() {
        assertTrue(RailMotion.isRailFlick(-30f, 200L))
        assertTrue(RailMotion.isRailFlick(28f, 400L))
        assertFalse(RailMotion.isRailFlick(-27f, 200L)) // too short
        assertFalse(RailMotion.isRailFlick(-40f, 401L)) // too slow
    }

    @Test
    fun `resume delay is the phase into the loop`() {
        assertEquals(0f, RailMotion.railResumeDelaySecs(0f, 1000f, 60f), eps)
        assertEquals(15f, RailMotion.railResumeDelaySecs(-250f, 1000f, 60f), eps)
        assertEquals(45f, RailMotion.railResumeDelaySecs(-750f, 1000f, 60f), eps)
        assertEquals(0f, RailMotion.railResumeDelaySecs(-250f, 1000f, 0f), eps)
    }

    @Test
    fun `advance moves the loop by elapsed time`() {
        // 1000 px in 10 s = 100 px/s; 100 ms = 10 px.
        assertEquals(-10f, RailMotion.advanceOffset(0f, 100L, 1000f, 10f), eps)
        // Wraps at the loop end.
        assertEquals(-995f, RailMotion.advanceOffset(-990f, 50L, 1000f, 10f), eps)
        // Unknown geometry leaves the offset wrapped, not advanced.
        assertEquals(0f, RailMotion.advanceOffset(0f, 100L, 0f, 10f), eps)
    }

    @Test
    fun `canResume needs idle time and leaving the rail`() {
        assertTrue(RailMotion.canResume(held = true, sinceInteractionMs = 3000L, leftRailArea = true))
        assertFalse(RailMotion.canResume(held = true, sinceInteractionMs = 2999L, leftRailArea = true))
        assertFalse(RailMotion.canResume(held = true, sinceInteractionMs = 5000L, leftRailArea = false))
        assertFalse(RailMotion.canResume(held = false, sinceInteractionMs = 5000L, leftRailArea = true))
    }
}
