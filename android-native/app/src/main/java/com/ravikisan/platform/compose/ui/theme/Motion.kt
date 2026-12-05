package com.ravikisan.platform.compose.ui.theme

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.AnimatedContentTransitionScope
import androidx.compose.animation.ContentTransform
import androidx.compose.animation.EnterTransition
import androidx.compose.animation.ExitTransition
import androidx.compose.animation.SizeTransform
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.scaleOut
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.animation.slideOutVertically
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.navigation.NavBackStackEntry
import kotlinx.coroutines.delay

/*
 * Website CSS motion, elevation & transition parity layer.
 *
 * Mirrors `frontend/app/globals.css` and `frontend/app/hover-effects.css`:
 *   --motion-fast: 160ms
 *   --motion-base: 240ms
 *   --motion-slow: 420ms
 *   --motion-enter: cubic-bezier(0.16, 1, 0.3, 1)
 *   --motion-exit:  cubic-bezier(0.4, 0, 1, 1)
 *   ::view-transition (.page-soft, .auth-forward, .auth-back)
 *   @keyframes fade-scale-in/out, slide-in/out, auth-rise, auth-card-in
 */

object RnMotion {
    const val FAST_MS: Int = 160
    const val BASE_MS: Int = 240
    const val SLOW_MS: Int = 420
    const val ROUTE_ENTER_MS: Int = 300
    const val ROUTE_EXIT_MS: Int = 200
    const val FLIP_MS: Int = 420

    // ── Named `@keyframes` of globals.css, as Compose durations ─────────────
    /** `.animate-fade-in` — fadeIn 0.25s. */
    const val FADE_IN_MS: Int = 250
    /** `.animate-slide-in-left` — slideInLeft 0.28s. */
    const val SLIDE_IN_LEFT_MS: Int = 280
    /** `.animate-backdrop-in` — backdropIn 0.2s. */
    const val BACKDROP_IN_MS: Int = 200
    /** `.animate-pop-in` — popIn 0.3s. */
    const val POP_IN_MS: Int = 300
    /** `.card-rise-in` / `portal-block-reveal` entrance. */
    const val CARD_RISE_MS: Int = 500
    /** `.viz-in` / `viz-fade-up` 360ms. */
    const val VIZ_IN_MS: Int = 360
    /** `.auth-card-in` 520ms. */
    const val AUTH_CARD_MS: Int = 520
    /** `.animate-gradient-text` gradientShift 5s. */
    const val GRADIENT_SHIFT_MS: Int = 5000
    /** `.auth-shell-aurora` 16s alternate. */
    const val AURORA_MS: Int = 16000
    /** `.merit-badge-flash` shimmer 3.2s. */
    const val SHIMMER_MS: Int = 3200
    /** `.subject-rail-track` marquee 48s linear. */
    const val RAIL_SCROLL_MS: Int = 48000
    /** Hover/press micro-interactions (`hover-effects.css`) 100ms. */
    const val HOVER_MS: Int = 100

    /** `cubic-bezier(0.22, 1, 0.36, 1)` used by viz/card entrances. */
    val SoftEnterEasing = CubicBezierEasing(0.22f, 1f, 0.36f, 1f)

    /** Mirrors `--motion-enter: cubic-bezier(0.16, 1, 0.3, 1)`. */
    val EnterEasing = CubicBezierEasing(0.16f, 1f, 0.3f, 1f)

    /** Mirrors `--motion-exit: cubic-bezier(0.4, 0, 1, 1)`. */
    val ExitEasing = CubicBezierEasing(0.4f, 0f, 1f, 1f)

    /** Smooth standard ease for symmetric micro-interactions. */
    val StandardEasing = CubicBezierEasing(0.2f, 0f, 0f, 1f)
}

/**
 * Elevation dp tokens mirroring `globals.css` `--elev-0`..`--elev-7` and `--card-viz`.
 */
object RnElevation {
    val Level0: Dp = 0.dp
    val Level1: Dp = 1.dp
    val Level2: Dp = 2.dp
    val Level3: Dp = 4.dp
    val Level4: Dp = 8.dp
    val Level5: Dp = 12.dp
    val Level6: Dp = 16.dp
    val Level7: Dp = 24.dp
    val CardViz: Dp = 6.dp
}

/** Semantic transition categories used by [RnNavTransitions]. */
enum class RnTransitionKind {
    FORWARD,
    BACKWARD,
    TAB_SOFT,
    MODAL,
}

/** Axis for 3D flip transitions in [RnFlipCard]. */
enum class FlipAxis {
    HORIZONTAL_Y,
    VERTICAL_X,
}

/**
 * Pure route classifier so navigation transitions can be unit-tested on the JVM
 * without spinning up a Compose UI harness.
 */
fun classifyNavigationTransition(
    fromRoute: String?,
    toRoute: String?,
    topLevelRoutes: Set<String>,
    modalRoutes: Set<String>,
): RnTransitionKind {
    if (fromRoute != null && toRoute != null && fromRoute in topLevelRoutes && toRoute in topLevelRoutes) {
        return RnTransitionKind.TAB_SOFT
    }
    if (toRoute != null && toRoute in modalRoutes) {
        return RnTransitionKind.MODAL
    }
    if (fromRoute != null && fromRoute in modalRoutes) {
        return RnTransitionKind.MODAL
    }
    return RnTransitionKind.FORWARD
}

/** Returns true when a 3D flip rotation (0..180 deg) has crossed the midpoint. */
fun isBackFaceVisible(rotationDegrees: Float): Boolean = rotationDegrees > 90f

/**
 * Directional, modal, and soft-tab navigation transitions mirroring `globals.css`
 * `::view-transition` rules (`.page-soft`, `.auth-forward`, `.auth-back`, `fade-scale`).
 */
object RnNavTransitions {

    private fun intOffsetEnterSpec() = tween<IntOffset>(
        durationMillis = RnMotion.ROUTE_ENTER_MS,
        easing = RnMotion.EnterEasing,
    )

    private fun intOffsetExitSpec() = tween<IntOffset>(
        durationMillis = RnMotion.ROUTE_EXIT_MS,
        easing = RnMotion.ExitEasing,
    )

    /** Forward push entry: slide in from right (+28%) + fade + subtle scale (0.98 → 1.0). */
    fun forwardEnter(): EnterTransition =
        slideInHorizontally(animationSpec = intOffsetEnterSpec()) { fullWidth -> (fullWidth * 0.28f).toInt() } +
            fadeIn(animationSpec = tween(RnMotion.ROUTE_ENTER_MS, easing = RnMotion.EnterEasing)) +
            scaleIn(
                initialScale = 0.98f,
                animationSpec = tween(RnMotion.ROUTE_ENTER_MS, easing = RnMotion.EnterEasing),
            )

    /** Forward push exit: subtle parallax slide left (-12%) + fade out. */
    fun forwardExit(): ExitTransition =
        slideOutHorizontally(animationSpec = intOffsetExitSpec()) { fullWidth -> -(fullWidth * 0.12f).toInt() } +
            fadeOut(animationSpec = tween(RnMotion.ROUTE_EXIT_MS, easing = RnMotion.ExitEasing))

    /** Backward pop entry: parallax slide back from left (-12%) + fade in. */
    fun backwardEnter(): EnterTransition =
        slideInHorizontally(animationSpec = intOffsetEnterSpec()) { fullWidth -> -(fullWidth * 0.12f).toInt() } +
            fadeIn(animationSpec = tween(RnMotion.ROUTE_ENTER_MS, easing = RnMotion.EnterEasing))

    /** Backward pop exit: slide out to right (+28%) + fade + subtle scale (1.0 → 0.98). */
    fun backwardExit(): ExitTransition =
        slideOutHorizontally(animationSpec = intOffsetExitSpec()) { fullWidth -> (fullWidth * 0.28f).toInt() } +
            fadeOut(animationSpec = tween(RnMotion.ROUTE_EXIT_MS, easing = RnMotion.ExitEasing)) +
            scaleOut(
                targetScale = 0.98f,
                animationSpec = tween(RnMotion.ROUTE_EXIT_MS, easing = RnMotion.ExitEasing),
            )

    /** Top-level tab crossfade + soft scale (mirrors `.page-soft` / `fade-scale-in`). */
    fun tabEnter(): EnterTransition =
        fadeIn(animationSpec = tween(RnMotion.BASE_MS, easing = RnMotion.EnterEasing)) +
            scaleIn(
                initialScale = 0.97f,
                animationSpec = tween(RnMotion.BASE_MS, easing = RnMotion.EnterEasing),
            )

    /** Top-level tab soft exit. */
    fun tabExit(): ExitTransition =
        fadeOut(animationSpec = tween(RnMotion.FAST_MS, easing = RnMotion.ExitEasing)) +
            scaleOut(
                targetScale = 0.985f,
                animationSpec = tween(RnMotion.FAST_MS, easing = RnMotion.ExitEasing),
            )

    /** Modal / auth / search entry: rise + fade + scale (mirrors `auth-card-in`). */
    fun modalEnter(): EnterTransition =
        slideInVertically(animationSpec = intOffsetEnterSpec()) { fullHeight -> (fullHeight * 0.08f).toInt() } +
            fadeIn(animationSpec = tween(RnMotion.ROUTE_ENTER_MS, easing = RnMotion.EnterEasing)) +
            scaleIn(
                initialScale = 0.96f,
                animationSpec = tween(RnMotion.ROUTE_ENTER_MS, easing = RnMotion.EnterEasing),
            )

    /** Modal / auth / search exit: drop + fade + scale. */
    fun modalExit(): ExitTransition =
        slideOutVertically(animationSpec = intOffsetExitSpec()) { fullHeight -> (fullHeight * 0.08f).toInt() } +
            fadeOut(animationSpec = tween(RnMotion.ROUTE_EXIT_MS, easing = RnMotion.ExitEasing)) +
            scaleOut(
                targetScale = 0.96f,
                animationSpec = tween(RnMotion.ROUTE_EXIT_MS, easing = RnMotion.ExitEasing),
            )

    /** Opening splash exit: smooth fade + slight expansion. */
    fun splashExit(): ExitTransition =
        fadeOut(animationSpec = tween(durationMillis = 360, easing = RnMotion.ExitEasing)) +
            scaleOut(
                targetScale = 1.04f,
                animationSpec = tween(durationMillis = 360, easing = RnMotion.ExitEasing),
            )

    fun resolveEnter(
        scope: AnimatedContentTransitionScope<NavBackStackEntry>,
        topLevelRoutes: Set<String>,
        modalRoutes: Set<String>,
    ): EnterTransition = when (
        classifyNavigationTransition(
            fromRoute = scope.initialState.destination.route,
            toRoute = scope.targetState.destination.route,
            topLevelRoutes = topLevelRoutes,
            modalRoutes = modalRoutes,
        )
    ) {
        RnTransitionKind.TAB_SOFT -> tabEnter()
        RnTransitionKind.MODAL -> modalEnter()
        RnTransitionKind.BACKWARD -> backwardEnter()
        RnTransitionKind.FORWARD -> forwardEnter()
    }

    fun resolveExit(
        scope: AnimatedContentTransitionScope<NavBackStackEntry>,
        topLevelRoutes: Set<String>,
        modalRoutes: Set<String>,
    ): ExitTransition = when (
        classifyNavigationTransition(
            fromRoute = scope.initialState.destination.route,
            toRoute = scope.targetState.destination.route,
            topLevelRoutes = topLevelRoutes,
            modalRoutes = modalRoutes,
        )
    ) {
        RnTransitionKind.TAB_SOFT -> tabExit()
        RnTransitionKind.MODAL -> modalExit()
        RnTransitionKind.BACKWARD -> backwardExit()
        RnTransitionKind.FORWARD -> forwardExit()
    }

    fun resolvePopEnter(
        scope: AnimatedContentTransitionScope<NavBackStackEntry>,
        topLevelRoutes: Set<String>,
        modalRoutes: Set<String>,
    ): EnterTransition = when (
        classifyNavigationTransition(
            fromRoute = scope.initialState.destination.route,
            toRoute = scope.targetState.destination.route,
            topLevelRoutes = topLevelRoutes,
            modalRoutes = modalRoutes,
        )
    ) {
        RnTransitionKind.TAB_SOFT -> tabEnter()
        RnTransitionKind.MODAL -> tabEnter()
        else -> backwardEnter()
    }

    fun resolvePopExit(
        scope: AnimatedContentTransitionScope<NavBackStackEntry>,
        topLevelRoutes: Set<String>,
        modalRoutes: Set<String>,
    ): ExitTransition = when (
        classifyNavigationTransition(
            fromRoute = scope.initialState.destination.route,
            toRoute = scope.targetState.destination.route,
            topLevelRoutes = topLevelRoutes,
            modalRoutes = modalRoutes,
        )
    ) {
        RnTransitionKind.TAB_SOFT -> tabExit()
        RnTransitionKind.MODAL -> modalExit()
        else -> backwardExit()
    }
}

/**
 * 3D flip card supporting horizontal (Y-axis) or vertical (X-axis) perspective flips.
 * Counter-rotates the back face by 180 degrees so text and controls never appear mirrored.
 */
@Composable
fun RnFlipCard(
    flipped: Boolean,
    modifier: Modifier = Modifier,
    axis: FlipAxis = FlipAxis.HORIZONTAL_Y,
    durationMs: Int = RnMotion.FLIP_MS,
    onClick: (() -> Unit)? = null,
    front: @Composable BoxScope.() -> Unit,
    back: @Composable BoxScope.() -> Unit,
) {
    val rotation by animateFloatAsState(
        targetValue = if (flipped) 180f else 0f,
        animationSpec = tween(durationMillis = durationMs, easing = RnMotion.EnterEasing),
        label = "rnFlipRotation",
    )
    val density = LocalDensity.current.density
    val clickableModifier = if (onClick != null) modifier.clickable(onClick = onClick) else modifier

    Box(
        modifier = clickableModifier.graphicsLayer {
            cameraDistance = 12f * density
            when (axis) {
                FlipAxis.HORIZONTAL_Y -> rotationY = rotation
                FlipAxis.VERTICAL_X -> rotationX = rotation
            }
        },
    ) {
        if (!isBackFaceVisible(rotation)) {
            front()
        } else {
            Box(
                modifier = Modifier.graphicsLayer {
                    when (axis) {
                        FlipAxis.HORIZONTAL_Y -> rotationY = 180f
                        FlipAxis.VERTICAL_X -> rotationX = 180f
                    }
                },
                content = back,
            )
        }
    }
}

/**
 * Forward / backward directional transition wrapper for stepped content
 * (e.g. quiz questions advancing forward, flashcard deck progression, onboarding steps).
 */
@Composable
fun <S> RnDirectionalContent(
    targetState: S,
    isForward: (initial: S, target: S) -> Boolean,
    modifier: Modifier = Modifier,
    label: String = "rnDirectionalContent",
    content: @Composable (S) -> Unit,
) {
    AnimatedContent(
        targetState = targetState,
        modifier = modifier,
        label = label,
        transitionSpec = {
            val forward = isForward(initialState, targetState)
            val enter = slideInHorizontally(
                animationSpec = tween(RnMotion.BASE_MS, easing = RnMotion.EnterEasing),
            ) { width -> if (forward) (width * 0.25f).toInt() else -(width * 0.25f).toInt() } +
                fadeIn(animationSpec = tween(RnMotion.BASE_MS, easing = RnMotion.EnterEasing))
            val exit = slideOutHorizontally(
                animationSpec = tween(RnMotion.FAST_MS, easing = RnMotion.ExitEasing),
            ) { width -> if (forward) -(width * 0.20f).toInt() else (width * 0.20f).toInt() } +
                fadeOut(animationSpec = tween(RnMotion.FAST_MS, easing = RnMotion.ExitEasing))
            ContentTransform(
                targetContentEnter = enter,
                initialContentExit = exit,
                sizeTransform = SizeTransform(clip = false),
            )
        },
    ) { state ->
        content(state)
    }
}

/**
 * Staggered entry reveal mirroring `globals.css` `@keyframes auth-rise` + `fade-scale-in`.
 */
@Composable
fun RnEntryReveal(
    modifier: Modifier = Modifier,
    delayMs: Int = 0,
    content: @Composable BoxScope.() -> Unit,
) {
    var visible by remember { mutableStateOf(delayMs == 0) }
    LaunchedEffect(delayMs) {
        if (delayMs > 0) {
            delay(delayMs.toLong())
            visible = true
        }
    }
    val progress by animateFloatAsState(
        targetValue = if (visible) 1f else 0f,
        animationSpec = tween(durationMillis = RnMotion.BASE_MS, easing = RnMotion.EnterEasing),
        label = "rnEntryReveal",
    )
    val risePx = with(LocalDensity.current) { 12.dp.toPx() }
    Box(
        modifier = modifier.graphicsLayer {
            alpha = progress
            translationY = (1f - progress) * risePx
            val s = 0.98f + (0.02f * progress)
            scaleX = s
            scaleY = s
        },
        content = content,
    )
}
