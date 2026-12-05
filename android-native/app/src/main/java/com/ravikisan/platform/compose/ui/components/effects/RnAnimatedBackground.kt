package com.ravikisan.platform.compose.ui.components.effects

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.platform.LocalDensity
import com.ravikisan.platform.compose.ui.theme.LocalRnDarkTheme
import com.ravikisan.platform.compose.ui.theme.LocalRnMotionEnabled
import com.ravikisan.platform.compose.ui.theme.RnBackgroundField
import com.ravikisan.platform.compose.ui.theme.rememberRnLoopProgress
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.sin

/*
 * Theme-aware animated mesh background, porting `globals.css` `.bg-mesh`:
 *
 *   light  radial-gradient primary 0.06 · cyan 0.05 · violet 0.04
 *   dark   radial-gradient primary 0.12 · cyan 0.08 · violet 0.06
 *
 * The web mesh is static (only reactivated by `prefers-reduced-motion`); the
 * native version adds a very slow drift of each glow around its ellipse centre
 * so the backdrop feels alive without costing a per-frame allocation: three
 * radial gradients on one Canvas, positions from a single infinite transition.
 *
 * When [enabled] is false, or the system animator scale is 0, the same field is
 * painted once at its base positions (static background).
 */

/** One full drift cycle of the glows, slow enough to be felt, not watched. */
private const val DRIFT_PERIOD_MS = 24000

/** Radial ellipse radius as a fraction of the canvas size (web: 55% stop). */
private const val GLOW_RADIUS_FRACTION = 0.55f

/**
 * Animated mesh/gradient backdrop.
 *
 * @param modifier layout modifier applied to the backing Box.
 * @param enabled master switch for the drift animation; when false the mesh renders static.
 * @param content optional content drawn ON TOP of the background (a Box scope).
 */
@Composable
fun RnAnimatedBackground(
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    content: (@Composable BoxScope.() -> Unit)? = null,
) {
    val dark = LocalRnDarkTheme.current
    val motionEnabled = LocalRnMotionEnabled.current
    val base = MaterialTheme.colorScheme.background
    val primary = MaterialTheme.colorScheme.primary
    val cyan = MaterialTheme.colorScheme.secondary
    val violet = MaterialTheme.colorScheme.tertiary

    val alphas = if (dark) {
        floatArrayOf(
            RnBackgroundField.DARK_PRIMARY_ALPHA,
            RnBackgroundField.DARK_CYAN_ALPHA,
            RnBackgroundField.DARK_VIOLET_ALPHA,
        )
    } else {
        floatArrayOf(
            RnBackgroundField.LIGHT_PRIMARY_ALPHA,
            RnBackgroundField.LIGHT_CYAN_ALPHA,
            RnBackgroundField.LIGHT_VIOLET_ALPHA,
        )
    }

    val animate = enabled && motionEnabled
    // Gated loop: no animation clock runs while disabled. The value is read
    // inside the Canvas draw scope below, so frames only invalidate drawing.
    val driftState = rememberRnLoopProgress(
        enabled = animate,
        durationMs = DRIFT_PERIOD_MS,
        label = "rnAnimatedBackground",
    )
    val driftPx = with(LocalDensity.current) { RnBackgroundField.DriftRadius.toPx() }

    Box(modifier = modifier) {
        Canvas(modifier = Modifier.fillMaxSize()) {
            drawRect(color = base)
            val progress = if (animate) driftState.value else 0f
            val colors = listOf(primary, cyan, violet)
            val centers = listOf(
                RnBackgroundField.PRIMARY_CENTER,
                RnBackgroundField.CYAN_CENTER,
                RnBackgroundField.VIOLET_CENTER,
            )
            colors.forEachIndexed { index, color ->
                val anchor = Offset(centers[index].x * size.width, centers[index].y * size.height)
                val center = if (animate) {
                    val angle = (((progress + index / 3f) % 1f) * 2.0 * PI).toFloat()
                    anchor + Offset(cos(angle) * driftPx, sin(angle) * driftPx)
                } else {
                    anchor
                }
                drawGlow(color = color.copy(alpha = alphas[index]), center = center)
            }
        }
        content?.invoke(this)
    }
}

/** One soft radial glow, sized to the canvas (cheap: a single gradient fill). */
private fun DrawScope.drawGlow(color: Color, center: Offset) {
    val radius = size.minDimension * GLOW_RADIUS_FRACTION
    drawRect(
        brush = Brush.radialGradient(
            colors = listOf(color, Color.Transparent),
            center = center,
            radius = radius,
        ),
    )
}
