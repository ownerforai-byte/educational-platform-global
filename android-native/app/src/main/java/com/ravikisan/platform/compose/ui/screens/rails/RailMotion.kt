package com.ravikisan.platform.compose.ui.screens.rails

import kotlin.math.abs
import kotlin.math.roundToLong

/**
 * Rail motion math — the Kotlin port of the website's pure motion helpers
 * (`frontend/lib/rail-motion.ts`), with the SAME constants and behaviour:
 *
 *  - a rail track holds its slide set TWICE and loops over one set width, so
 *    every offset wraps into a single loop `(-setWidth, 0]`;
 *  - a quick flick steps exactly one card from the nearest card boundary;
 *  - a hand-held rail waits [RAIL_IDLE_RESUME_MS] of no interaction before it
 *    may resume its cycle;
 *  - the resume phase is a "delay into the loop", so the rail continues from
 *    where the reader dropped it with no jump.
 *
 * Pure functions, no Compose, no Android — unit-tested on the JVM.
 */
object RailMotion {

    /** Idle time (ms) a hand-held rail waits before it may resume its cycle. */
    const val RAIL_IDLE_RESUME_MS: Long = 3000L

    /** Shortest gesture (px) that counts as a deliberate flick rather than a nudge. */
    const val RAIL_FLICK_MIN_PX: Float = 28f

    /** Longest gesture (ms) that still counts as a flick rather than a slow drag. */
    const val RAIL_FLICK_MAX_MS: Long = 400L

    /**
     * Wrap any pixel offset into one loop: `(-setWidth, 0]`.
     * Mirrors `normalizeRailOffset` in rail-motion.ts.
     */
    fun normalizeRailOffset(offsetPx: Float, setWidthPx: Float): Float {
        if (!offsetPx.isFinite() || !(setWidthPx > 0f)) return 0f
        val travelled = (((-offsetPx % setWidthPx) + setWidthPx) % setWidthPx)
        return if (travelled == 0f) 0f else -travelled
    }

    /**
     * The release offset for a flick: step exactly one card from the nearest
     * card boundary so a swipe reliably shows the previous (`dx > 0`) or next
     * (`dx < 0`) card. Falls back to plain wrapping when the step is unknown.
     * Mirrors `railFlickTarget` in rail-motion.ts.
     */
    fun railFlickTarget(offsetPx: Float, stepPx: Float, dx: Float, setWidthPx: Float): Float {
        if (!offsetPx.isFinite() || !(stepPx > 0f)) {
            return normalizeRailOffset(offsetPx, setWidthPx)
        }
        val boundary = (offsetPx / stepPx).roundToLong()
        val target = (boundary + if (dx < 0f) -1L else 1L).toFloat() * stepPx
        return normalizeRailOffset(target, setWidthPx)
    }

    /** True when a gesture was quick enough (and long enough) to mean "one card". */
    fun isRailFlick(dx: Float, elapsedMs: Long): Boolean =
        abs(dx) >= RAIL_FLICK_MIN_PX && elapsedMs <= RAIL_FLICK_MAX_MS

    /**
     * Seconds into a `0 → setWidth` loop of [durationSecs] at [offsetPx] — the
     * native twin of the website's negative animation-delay, so the loop resumes
     * in phase from a dropped position.
     */
    fun railResumeDelaySecs(offsetPx: Float, setWidthPx: Float, durationSecs: Float): Float {
        if (!offsetPx.isFinite() || !(setWidthPx > 0f) || !(durationSecs > 0f)) return 0f
        val travelled = (((-offsetPx % setWidthPx) + setWidthPx) % setWidthPx)
        return (travelled / setWidthPx) * durationSecs
    }

    /**
     * Advance a running loop offset by [elapsedMs] over one full pass of
     * [durationSecs], wrapped into a single loop. The native animation is
     * coroutine-driven (no CSS keyframes), so this is its frame step.
     */
    fun advanceOffset(offsetPx: Float, elapsedMs: Long, setWidthPx: Float, durationSecs: Float): Float {
        if (!(setWidthPx > 0f) || !(durationSecs > 0f) || elapsedMs <= 0L) {
            return normalizeRailOffset(offsetPx, setWidthPx)
        }
        val pxPerMs = setWidthPx / (durationSecs * 1000f)
        return normalizeRailOffset(offsetPx - pxPerMs * elapsedMs.toFloat(), setWidthPx)
    }

    /**
     * Whether a held rail may resume now: BOTH halves of the owner rule are
     * met once [RAIL_IDLE_RESUME_MS] passed with no interaction AND the reader
     * left the rail's area (clicked outside, or stopped interacting with it).
     */
    fun canResume(held: Boolean, sinceInteractionMs: Long, leftRailArea: Boolean): Boolean =
        held && leftRailArea && sinceInteractionMs >= RAIL_IDLE_RESUME_MS
}
