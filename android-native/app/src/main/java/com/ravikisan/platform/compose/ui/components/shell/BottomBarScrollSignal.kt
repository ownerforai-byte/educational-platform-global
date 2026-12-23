package com.ravikisan.platform.compose.ui.components.shell

import androidx.compose.foundation.ScrollState
import androidx.compose.foundation.lazy.LazyListState
import androidx.compose.foundation.lazy.grid.LazyGridState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.snapshotFlow
import kotlinx.coroutines.flow.distinctUntilChanged

/**
 * Sink a screen reports its scroll direction into. RnNavHost provides the
 * implementation that drives the bottom bar; screens just read it — no
 * callback threading through every intermediate composable.
 */
val LocalBottomBarChromeVisibility = compositionLocalOf<(Boolean) -> Unit> { {} }

/**
 * Shared hide-on-scroll signal for the app shell's bottom bar — the same
 * behaviour Home already had, now available to every top-level tab
 * (Learn, AI Tools, Community, Profile).
 *
 * Rule (mirrors the web [frontend/components/layout/bottom-tab-bar.tsx]):
 *  - scrolling DOWN past ~24px hides the bar,
 *  - scrolling UP brings it back,
 *  - near the very top (first item, offset 0) it is always visible.
 *
 * Direction is derived from the *change* between consecutive scroll frames
 * with a small dead-zone, so a slow drag that reverses direction still
 * flips the bar instead of needing a long travel.
 *
 * Screens opt in by collecting one of the `onChange` effects below and
 * forwarding the result into the shell (see RnNavHost's
 * `bottomBarChromeVisible`). Home keeps its own richer hero-coupled
 * [com.ravikisan.platform.compose.ui.components.home.HomeScrollState] and
 * is intentionally not migrated.
 */
internal object BottomBarScrollSignal {

    /** Px of travel in one direction before the bar flips. ~web's 12px. */
    private const val FLIP_THRESHOLD_PX = 24f

    /** Accumulated delta is clamped so a long fling doesn't overshoot. */
    private const val ACCUMULATOR_CAP_PX = 96f

    /**
     * Pure reducer for one scroll dispatch. Given the current visibility,
     * the accumulated same-direction travel, and this frame's delta
     * (positive = content moved up = user scrolled down), returns the new
     * visibility and accumulator. Extracted so the rule is unit-testable
     * without Compose.
     */
    internal data class Step(val visible: Boolean, val accumulatedPx: Float)

    internal fun step(visible: Boolean, accumulatedPx: Float, deltaPx: Float): Step {
        if (deltaPx == 0f) return Step(visible, accumulatedPx)
        val sameDirection = (deltaPx > 0f) == (accumulatedPx > 0f) || accumulatedPx == 0f
        val next = if (sameDirection) {
            (accumulatedPx + deltaPx).coerceIn(-ACCUMULATOR_CAP_PX, ACCUMULATOR_CAP_PX)
        } else {
            // Direction reversed: this frame starts a fresh accumulation.
            deltaPx.coerceIn(-ACCUMULATOR_CAP_PX, ACCUMULATOR_CAP_PX)
        }
        return when {
            next >= FLIP_THRESHOLD_PX -> Step(false, next)
            next <= -FLIP_THRESHOLD_PX -> Step(true, next)
            else -> Step(visible, next)
        }
    }

    /** Feeds a [LazyListState] position stream into [onChange]. */
    @Composable
    fun observe(listState: LazyListState, onChange: (Boolean) -> Unit = LocalBottomBarChromeVisibility.current) {
        LaunchedEffect(listState) {
            var visible = true
            var accumulated = 0f
            var lastIndex = 0
            var lastOffset = 0
            snapshotFlow {
                listState.firstVisibleItemIndex to listState.firstVisibleItemScrollOffset
            }.collect { (index, offset) ->
                if (index == 0 && offset == 0) {
                    // At the very top the bar is always one tap away.
                    visible = true
                    accumulated = 0f
                } else {
                    // Scrolling down advances the index (or offset within
                    // the first item); estimate the frame delta in px from
                    // the offset change, using index as the coarse signal
                    // when the offset wraps between items.
                    val delta = when {
                        index > lastIndex -> FLIP_THRESHOLD_PX
                        index < lastIndex -> -FLIP_THRESHOLD_PX
                        else -> (offset - lastOffset).toFloat()
                    }
                    val next = step(visible, accumulated, delta)
                    accumulated = next.accumulatedPx
                    if (next.visible != visible) {
                        visible = next.visible
                        onChange(visible)
                    }
                }
                lastIndex = index
                lastOffset = offset
            }
        }
    }

    /** Feeds a [LazyGridState] (AI Tools hub grid) into [onChange]. */
    @Composable
    fun observe(gridState: LazyGridState, onChange: (Boolean) -> Unit = LocalBottomBarChromeVisibility.current) {
        LaunchedEffect(gridState) {
            var visible = true
            var accumulated = 0f
            var lastIndex = 0
            var lastOffset = 0
            snapshotFlow {
                gridState.firstVisibleItemIndex to gridState.firstVisibleItemScrollOffset
            }.collect { (index, offset) ->
                if (index == 0 && offset == 0) {
                    visible = true
                    accumulated = 0f
                } else {
                    val delta = when {
                        index > lastIndex -> FLIP_THRESHOLD_PX
                        index < lastIndex -> -FLIP_THRESHOLD_PX
                        else -> (offset - lastOffset).toFloat()
                    }
                    val next = step(visible, accumulated, delta)
                    accumulated = next.accumulatedPx
                    if (next.visible != visible) {
                        visible = next.visible
                        onChange(visible)
                    }
                }
                lastIndex = index
                lastOffset = offset
            }
        }
    }

    /** Feeds a [ScrollState] (Column + verticalScroll screens) into [onChange]. */
    @Composable
    fun observe(scrollState: ScrollState, onChange: (Boolean) -> Unit = LocalBottomBarChromeVisibility.current) {
        LaunchedEffect(scrollState) {
            var visible = true
            var accumulated = 0f
            var last = 0
            snapshotFlow { scrollState.value }
                .distinctUntilChanged()
                .collect { value ->
                    if (value == 0) {
                        visible = true
                        accumulated = 0f
                    } else {
                        val next = step(visible, accumulated, (value - last).toFloat())
                        accumulated = next.accumulatedPx
                        if (next.visible != visible) {
                            visible = next.visible
                            onChange(visible)
                        }
                    }
                    last = value
                }
        }
    }
}
