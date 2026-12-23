package com.ravikisan.platform.compose.ui.components.shell

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * The hide-on-scroll rule shared by Learn / AI Tools / Community / Profile:
 * down past the threshold hides, up past it shows, small jitter is ignored,
 * and reversing direction starts a fresh accumulation.
 */
class BottomBarScrollSignalTest {

    @Test
    fun `scrolling down past threshold hides`() {
        val step = BottomBarScrollSignal.step(visible = true, accumulatedPx = 0f, deltaPx = 30f)
        assertFalse(step.visible)
    }

    @Test
    fun `scrolling up past threshold shows`() {
        val step = BottomBarScrollSignal.step(visible = false, accumulatedPx = 0f, deltaPx = -30f)
        assertTrue(step.visible)
    }

    @Test
    fun `small jitter below threshold keeps current visibility`() {
        val step = BottomBarScrollSignal.step(visible = true, accumulatedPx = 0f, deltaPx = 6f)
        assertTrue(step.visible)
        assertEquals(6f, step.accumulatedPx)
    }

    @Test
    fun `accumulated drift in one direction eventually flips`() {
        var visible = true
        var accumulated = 0f
        repeat(4) {
            val step = BottomBarScrollSignal.step(visible, accumulated, 8f)
            visible = step.visible
            accumulated = step.accumulatedPx
        }
        assertFalse(visible)
    }

    @Test
    fun `reversing direction resets accumulation instead of cancelling out`() {
        // Was drifting down (positive), now a single up-frame must not need
        // to unwind the whole down-accumulation first.
        val step = BottomBarScrollSignal.step(visible = false, accumulatedPx = 80f, deltaPx = -30f)
        assertTrue(step.visible)
    }

    @Test
    fun `zero delta is a no-op`() {
        val step = BottomBarScrollSignal.step(visible = false, accumulatedPx = 12f, deltaPx = 0f)
        assertFalse(step.visible)
        assertEquals(12f, step.accumulatedPx)
    }
}
