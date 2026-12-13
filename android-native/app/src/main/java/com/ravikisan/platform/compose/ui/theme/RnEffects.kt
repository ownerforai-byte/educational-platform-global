package com.ravikisan.platform.compose.ui.theme

import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.clickable
import androidx.compose.foundation.hoverable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsHoveredAsState
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.unit.dp

/*
 * Website interaction-effect parity, ported from `frontend/app/hover-effects.css`
 * and the `@keyframes` blocks of `frontend/app/globals.css`:
 *
 *  • .hover-lift / .card-interactive  → [rnHoverLift]   (scale 1.01, 100ms)
 *  • .hover-subtle-scale             → [rnHoverScale]  (scale 1.01, 100ms)
 *  • .icon-btn-interactive:hover    → [rnHoverIcon]   (rotate 5deg + scale 1.05)
 *  • .edu-copy-btn:active           → [rnPressScale]  (scale 0.96, 100ms)
 *  • .merit-badge-flash shimmer     → [RnShimmer]      (3.2s ease-in-out loop)
 *
 * All web hover effects are wrapped in `@media (hover: hover)` and removed for
 * reduced motion; on Android the equivalent guards are the hover capability of
 * the input device (mouse/stylus on tablets and Chromebooks) and the system
 * animator-duration scale, which Compose honors for `animate*AsState` specs.
 */

/** Scale targets used by the web hover/press utilities. */
object RnEffectScale {
    /** Web `.hover-lift:hover` / `.hover-subtle-scale:hover` / `.card-interactive:hover`. */
    const val HOVER: Float = 1.01f

    /** Web `.icon-btn-interactive:hover` icon scale. */
    const val ICON_HOVER: Float = 1.05f

    /** Web `.edu-copy-btn:active { transform: scale(0.96) }`. */
    const val PRESSED: Float = 0.96f

    /** Web `.icon-btn-interactive:hover { transform: rotate(5deg) }`. */
    const val ICON_ROTATION: Float = 5f
}

/**
 * Web `.hover-lift` / `.card-interactive`: lift to 1.01 while hovered.
 * Graphics-layer only, so it never changes layout; shadow lift is left to
 * [rnCardElevation] because Android has no CSS box-shadow transition.
 */
@Composable
fun Modifier.rnHoverLift(enabled: Boolean = true): Modifier {
    val source = remember { MutableInteractionSource() }
    val hovered by source.collectIsHoveredAsState()
    val scale by animateFloatAsState(
        targetValue = if (enabled && hovered) RnEffectScale.HOVER else 1f,
        animationSpec = tween(durationMillis = RnMotion.HOVER_MS, easing = RnMotion.StandardEasing),
        label = "rnHoverLift",
    )
    return this
        .hoverable(interactionSource = source, enabled = enabled)
        .graphicsLayer {
            scaleX = scale
            scaleY = scale
        }
}

/** Web `.hover-subtle-scale`: scale-only hover (no shadow change on Android). */
@Composable
fun Modifier.rnHoverScale(enabled: Boolean = true): Modifier = this.rnHoverLift(enabled = enabled)

/**
 * Web `.icon-btn-interactive:hover`: rotate 5deg and scale 1.05 while hovered.
 * Intended for icon buttons; pairs naturally with `IconButton` content.
 */
@Composable
fun Modifier.rnHoverIcon(enabled: Boolean = true): Modifier {
    val source = remember { MutableInteractionSource() }
    val hovered by source.collectIsHoveredAsState()
    val active = enabled && hovered
    val scale by animateFloatAsState(
        targetValue = if (active) RnEffectScale.ICON_HOVER else 1f,
        animationSpec = tween(durationMillis = RnMotion.HOVER_MS, easing = RnMotion.StandardEasing),
        label = "rnHoverIconScale",
    )
    val rotation by animateFloatAsState(
        targetValue = if (active) RnEffectScale.ICON_ROTATION else 0f,
        animationSpec = tween(durationMillis = RnMotion.HOVER_MS, easing = RnMotion.StandardEasing),
        label = "rnHoverIconRotation",
    )
    return this
        .hoverable(interactionSource = source, enabled = enabled)
        .graphicsLayer {
            scaleX = scale
            scaleY = scale
            rotationZ = rotation
        }
}

/**
 * Web `.edu-copy-btn:active`: press-scale to 0.96 (100ms). Works for touch too,
 * so it is the one effect that is NOT hover-gated. Adds the click handling.
 */
@Composable
fun Modifier.rnPressScale(
    enabled: Boolean = true,
    onClick: (() -> Unit)? = null,
): Modifier {
    val source = remember { MutableInteractionSource() }
    val pressed by source.collectIsPressedAsState()
    val scale by animateFloatAsState(
        targetValue = if (enabled && pressed) RnEffectScale.PRESSED else 1f,
        animationSpec = tween(durationMillis = RnMotion.HOVER_MS, easing = RnMotion.StandardEasing),
        label = "rnPressScale",
    )
    val clickableModifier = if (onClick != null) {
        this.clickable(
            interactionSource = source,
            indication = null,
            enabled = enabled,
            onClick = onClick,
        )
    } else {
        this
    }
    return clickableModifier.graphicsLayer {
        scaleX = scale
        scaleY = scale
    }
}

/**
 * Web `--elev-N` shadow for a card surface: `Modifier.shadow` tinted with the
 * web shadow colour (`rgba(15,23,42,α)` light, black dark) at the [RnElevation]
 * dp ladder, clipped to the website card radius by default.
 */
@Composable
fun Modifier.rnCardElevation(
    elevation: androidx.compose.ui.unit.Dp = RnElevation.Level2,
    shape: androidx.compose.ui.graphics.Shape = RnShapes.lg,
): Modifier {
    val shadowColor = if (LocalRnDarkTheme.current) Color.Black else Color(0xFF0F172A)
    return this.shadow(elevation = elevation, shape = shape, ambientColor = shadowColor, spotColor = shadowColor)
}

/**
 * Shared infinite 0→1 loop driver for decorative effects. When [enabled] is
 * false no transition is created (and no clock runs) — reading `.value` stays
 * cheap. Read the returned state inside the draw phase (Canvas/`drawBehind`)
 * so per-frame updates only invalidate drawing, never composition.
 */
@Composable
internal fun rememberRnLoopProgress(
    enabled: Boolean,
    durationMs: Int,
    label: String,
): androidx.compose.runtime.State<Float> {
    if (!enabled) {
        return remember { androidx.compose.runtime.mutableStateOf(0f) }
    }
    val transition = rememberInfiniteTransition(label = label)
    return transition.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = durationMs, easing = LinearEasing),
        ),
        label = "$label progress",
    )
}

/**
 * Web `.merit-badge-flash::after` shimmer overlay (`community-shimmer-slide`,
 * 3.2s ease-in-out infinite): a translucent diagonal band sweeping across the
 * content. Draw on top of a badge/card inside a clipped shape.
 *
 * [tint] defaults to the primary accent at the web's 0.4 alpha midpoint.
 */
@Composable
fun RnShimmer(
    modifier: Modifier = Modifier,
    tint: Color = Color.Unspecified,
    durationMs: Int = RnMotion.SHIMMER_MS,
    enabled: Boolean = true,
) {
    val color = if (tint == Color.Unspecified) {
        androidx.compose.material3.MaterialTheme.colorScheme.primary
    } else {
        tint
    }
    val active = enabled && LocalRnMotionEnabled.current
    // No transition is created while inactive, so no animation clock runs.
    val progressState = rememberRnLoopProgress(
        enabled = active,
        durationMs = durationMs,
        label = "rnShimmer",
    )
    Canvas(modifier = modifier.fillMaxSize()) {
        if (!active) return@Canvas
        val progress = progressState.value
        val bandWidth = size.width * 0.36f
        val travel = size.width * 2.4f
        val x = -size.width * 1.2f + travel * progress
        val brush = Brush.linearGradient(
            colors = listOf(Color.Transparent, color.copy(alpha = 0.4f), Color.Transparent),
            start = Offset(x, 0f),
            end = Offset(x + bandWidth, size.height),
        )
        drawRect(brush = brush)
    }
}

/**
 * Theme-aware colours of the mesh/aurora background, mirroring
 * `globals.css` `.bg-mesh` (light) and `.dark .bg-mesh` radial gradients.
 */
object RnBackgroundField {
    /** Light aurora mesh alphas: Royal Indigo 0.13, Rose-Orchid 0.09, Electric Amethyst 0.11. */
    const val LIGHT_PRIMARY_ALPHA: Float = 0.13f
    const val LIGHT_CYAN_ALPHA: Float = 0.09f
    const val LIGHT_VIOLET_ALPHA: Float = 0.11f

    /** Dark aurora mesh alphas: Periwinkle 0.22, Rose-Pink 0.15, Orchid 0.18. */
    const val DARK_PRIMARY_ALPHA: Float = 0.22f
    const val DARK_CYAN_ALPHA: Float = 0.15f
    const val DARK_VIOLET_ALPHA: Float = 0.18f

    /** Web `.bg-mesh` ellipse centres: (10%, 15%), (90%, 10%), (50%, 85%). */
    val PRIMARY_CENTER = Offset(0.10f, 0.15f)
    val CYAN_CENTER = Offset(0.90f, 0.10f)
    val VIOLET_CENTER = Offset(0.50f, 0.85f)

    /** Orbit radius (dp) of the drifting glow, relative to the canvas short side. */
    val DriftRadius = 48.dp
}
