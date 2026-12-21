package com.ravikisan.platform.compose.ui.components.common

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.ravikisan.platform.compose.ui.theme.RnMotion
import kotlinx.coroutines.delay

/**
 * Unified shimmer brush matching the clean cool slate-gray card skeletons.
 * Uses a calm, softened diagonal sweep (2200ms ease-in-out) so reloading
 * never flashes harshly.
 */
@Composable
fun rememberRnShimmerBrush(
    label: String = "rnShimmer",
    periodMs: Int = 2200,
): Brush {
    val isDark = isSystemInDarkTheme()
    val base = if (isDark) {
        MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.50f)
    } else {
        Color(0xFFDCE3EC)
    }
    val highlight = if (isDark) {
        MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.16f)
    } else {
        Color(0xFFE6ECF3)
    }
    val transition = rememberInfiniteTransition(label = label)
    val shift by transition.animateFloat(
        initialValue = -350f,
        targetValue = 1100f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = periodMs, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Restart,
        ),
        label = "${label}Shift",
    )
    return Brush.linearGradient(
        colors = listOf(base, highlight, base),
        start = Offset(shift - 360f, 0f),
        end = Offset(shift + 240f, 220f),
    )
}

@Composable
fun RnSkeletonBox(
    modifier: Modifier = Modifier,
    shape: Shape = RoundedCornerShape(12.dp),
    brush: Brush = rememberRnShimmerBrush(),
) {
    Box(
        modifier = modifier
            .clip(shape)
            .background(brush),
    )
}

/**
 * 2-column subject card shimmer skeleton: rounded card with top-left icon tile,
 * two pill text lines, and a thin bottom progress bar.
 */
@Composable
fun RnSubjectGridSkeleton(
    cardCount: Int = 4,
    modifier: Modifier = Modifier,
) {
    val brush = rememberRnShimmerBrush(label = "rnSubjectGridShimmer")
    val rows = (cardCount + 1) / 2
    Column(
        modifier = modifier.fillMaxWidth(),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        repeat(rows) { rowIndex ->
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                repeat(2) { colIndex ->
                    val index = rowIndex * 2 + colIndex
                    if (index < cardCount) {
                        RnSubjectSkeletonCard(
                            brush = brush,
                            modifier = Modifier
                                .weight(1f)
                                .rnStaggerEntrance(index),
                        )
                    } else {
                        Spacer(Modifier.weight(1f))
                    }
                }
            }
        }
    }
}

@Composable
private fun RnSubjectSkeletonCard(
    brush: Brush,
    modifier: Modifier = Modifier,
    cardHeight: Dp = 196.dp,
) {
    Surface(
        modifier = modifier.height(cardHeight),
        shape = RoundedCornerShape(20.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.55f)),
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp),
            verticalArrangement = Arrangement.SpaceBetween,
        ) {
            Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
                RnSkeletonBox(
                    modifier = Modifier.size(48.dp),
                    shape = RoundedCornerShape(14.dp),
                    brush = brush,
                )
                Column(verticalArrangement = Arrangement.spacedBy(9.dp)) {
                    RnSkeletonBox(
                        modifier = Modifier
                            .fillMaxWidth(0.84f)
                            .height(12.dp),
                        shape = CircleShape,
                        brush = brush,
                    )
                    RnSkeletonBox(
                        modifier = Modifier
                            .fillMaxWidth(0.58f)
                            .height(12.dp),
                        shape = CircleShape,
                        brush = brush,
                    )
                }
            }
            RnSkeletonBox(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(6.dp),
                shape = CircleShape,
                brush = brush,
            )
        }
    }
}

/**
 * Stacked list card shimmer skeleton with optional leading icon tile and thin bottom bar.
 */
@Composable
fun RnListCardSkeleton(
    count: Int = 4,
    showLeadingIcon: Boolean = true,
    showBottomBar: Boolean = true,
    modifier: Modifier = Modifier,
) {
    val brush = rememberRnShimmerBrush(label = "rnListCardShimmer")
    Column(
        modifier = modifier.fillMaxWidth(),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        repeat(count) { index ->
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .rnStaggerEntrance(index),
                shape = RoundedCornerShape(18.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.52f)),
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(12.dp),
                    ) {
                        if (showLeadingIcon) {
                            RnSkeletonBox(
                                modifier = Modifier.size(42.dp),
                                shape = RoundedCornerShape(12.dp),
                                brush = brush,
                            )
                        }
                        Column(
                            modifier = Modifier.weight(1f),
                            verticalArrangement = Arrangement.spacedBy(8.dp),
                        ) {
                            RnSkeletonBox(
                                modifier = Modifier
                                    .fillMaxWidth(0.76f)
                                    .height(12.dp),
                                shape = CircleShape,
                                brush = brush,
                            )
                            RnSkeletonBox(
                                modifier = Modifier
                                    .fillMaxWidth(0.50f)
                                    .height(10.dp),
                                shape = CircleShape,
                                brush = brush,
                            )
                        }
                    }
                    if (showBottomBar) {
                        RnSkeletonBox(
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(6.dp),
                            shape = CircleShape,
                            brush = brush,
                        )
                    }
                }
            }
        }
    }
}

/**
 * Hero banner + stacked structured cards shimmer skeleton for detail and profile screens.
 */
@Composable
fun RnHeroAndCardsSkeleton(
    cardCount: Int = 3,
    modifier: Modifier = Modifier,
) {
    val brush = rememberRnShimmerBrush(label = "rnHeroShimmer")
    Column(
        modifier = modifier.fillMaxWidth(),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        Surface(
            modifier = Modifier
                .fillMaxWidth()
                .rnStaggerEntrance(0),
            shape = RoundedCornerShape(22.dp),
            color = MaterialTheme.colorScheme.surface,
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.52f)),
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(156.dp)
                    .padding(18.dp),
                verticalArrangement = Arrangement.SpaceBetween,
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    RnSkeletonBox(
                        modifier = Modifier.size(48.dp),
                        shape = CircleShape,
                        brush = brush,
                    )
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        RnSkeletonBox(
                            modifier = Modifier
                                .width(150.dp)
                                .height(14.dp),
                            shape = CircleShape,
                            brush = brush,
                        )
                        RnSkeletonBox(
                            modifier = Modifier
                                .width(96.dp)
                                .height(10.dp),
                            shape = CircleShape,
                            brush = brush,
                        )
                    }
                }
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    RnSkeletonBox(
                        modifier = Modifier
                            .fillMaxWidth(0.92f)
                            .height(11.dp),
                        shape = CircleShape,
                        brush = brush,
                    )
                    RnSkeletonBox(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(8.dp),
                        shape = CircleShape,
                        brush = brush,
                    )
                }
            }
        }
        RnListCardSkeleton(count = cardCount)
    }
}

/**
 * Smooth crossfade + subtle scale reveal transitioning from shimmer skeleton to live content.
 */
@Composable
fun RnLoadingReveal(
    loading: Boolean,
    modifier: Modifier = Modifier,
    skeleton: @Composable () -> Unit,
    content: @Composable () -> Unit,
) {
    AnimatedContent(
        targetState = loading,
        modifier = modifier,
        transitionSpec = {
            (fadeIn(animationSpec = tween(400, easing = RnMotion.EnterEasing)) +
                scaleIn(
                    initialScale = 0.99f,
                    animationSpec = tween(400, easing = RnMotion.EnterEasing),
                )) togetherWith fadeOut(animationSpec = tween(280, easing = RnMotion.ExitEasing))
        },
        label = "rnLoadingReveal",
    ) { isLoading ->
        if (isLoading) {
            skeleton()
        } else {
            content()
        }
    }
}

/**
 * 60fps GPU-only staggered entrance using `graphicsLayer` (`alpha` + `translationY`).
 * Avoids layout reflows during card appearance animations.
 */
@Composable
fun Modifier.rnStaggerEntrance(
    index: Int,
    offsetDp: Dp = 14.dp,
): Modifier {
    var visible by remember { mutableStateOf(false) }
    val delayMs = remember(index) { (minOf(index.coerceAtLeast(0), 6) * 35).toLong() }
    LaunchedEffect(Unit) {
        if (delayMs > 0L) delay(delayMs)
        visible = true
    }
    val progress by animateFloatAsState(
        targetValue = if (visible) 1f else 0f,
        animationSpec = tween(durationMillis = 320, easing = RnMotion.EnterEasing),
        label = "rnStaggerProgress",
    )
    return this.graphicsLayer {
        alpha = progress
        translationY = (1f - progress) * offsetDp.toPx()
    }
}

/**
 * 2x2 stat cards + wide chart/progress panel shimmer skeleton.
 * Matches Dashboard, Analytics, Report Card, and Streaks screens.
 */
@Composable
fun RnStatsAndChartSkeleton(
    modifier: Modifier = Modifier,
) {
    val brush = rememberRnShimmerBrush(label = "rnStatsChartShimmer")
    Column(
        modifier = modifier.fillMaxWidth(),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        repeat(2) { rowIdx ->
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                repeat(2) { colIdx ->
                    val idx = rowIdx * 2 + colIdx
                    Surface(
                        modifier = Modifier
                            .weight(1f)
                            .rnStaggerEntrance(idx),
                        shape = RoundedCornerShape(18.dp),
                        color = MaterialTheme.colorScheme.surface,
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.52f)),
                    ) {
                        Column(
                            modifier = Modifier.padding(14.dp),
                            verticalArrangement = Arrangement.spacedBy(10.dp),
                        ) {
                            RnSkeletonBox(
                                modifier = Modifier.size(34.dp),
                                shape = RoundedCornerShape(10.dp),
                                brush = brush,
                            )
                            RnSkeletonBox(
                                modifier = Modifier.fillMaxWidth(0.55f).height(18.dp),
                                shape = CircleShape,
                                brush = brush,
                            )
                            RnSkeletonBox(
                                modifier = Modifier.fillMaxWidth(0.78f).height(10.dp),
                                shape = CircleShape,
                                brush = brush,
                            )
                        }
                    }
                }
            }
        }
        Surface(
            modifier = Modifier
                .fillMaxWidth()
                .rnStaggerEntrance(4),
            shape = RoundedCornerShape(20.dp),
            color = MaterialTheme.colorScheme.surface,
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.52f)),
        ) {
            Column(
                modifier = Modifier.padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                RnSkeletonBox(
                    modifier = Modifier.fillMaxWidth(0.42f).height(14.dp),
                    shape = CircleShape,
                    brush = brush,
                )
                RnSkeletonBox(
                    modifier = Modifier.fillMaxWidth().height(128.dp),
                    shape = RoundedCornerShape(14.dp),
                    brush = brush,
                )
                RnSkeletonBox(
                    modifier = Modifier.fillMaxWidth().height(6.dp),
                    shape = CircleShape,
                    brush = brush,
                )
            }
        }
    }
}

/**
 * Ranked list rows shimmer skeleton: rank pill, circular avatar, 2 text pills,
 * and right-side score pill. Matches Leaderboard screen.
 */
@Composable
fun RnLeaderboardSkeleton(
    count: Int = 6,
    modifier: Modifier = Modifier,
) {
    val brush = rememberRnShimmerBrush(label = "rnLeaderboardShimmer")
    Column(
        modifier = modifier.fillMaxWidth(),
        verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        repeat(count) { idx ->
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .rnStaggerEntrance(idx),
                shape = RoundedCornerShape(16.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.50f)),
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 14.dp, vertical = 12.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    RnSkeletonBox(
                        modifier = Modifier.size(width = 24.dp, height = 16.dp),
                        shape = CircleShape,
                        brush = brush,
                    )
                    RnSkeletonBox(
                        modifier = Modifier.size(38.dp),
                        shape = CircleShape,
                        brush = brush,
                    )
                    Column(
                        modifier = Modifier.weight(1f),
                        verticalArrangement = Arrangement.spacedBy(6.dp),
                    ) {
                        RnSkeletonBox(
                            modifier = Modifier.fillMaxWidth(0.68f).height(12.dp),
                            shape = CircleShape,
                            brush = brush,
                        )
                        RnSkeletonBox(
                            modifier = Modifier.fillMaxWidth(0.42f).height(9.dp),
                            shape = CircleShape,
                            brush = brush,
                        )
                    }
                    RnSkeletonBox(
                        modifier = Modifier.size(width = 48.dp, height = 22.dp),
                        shape = CircleShape,
                        brush = brush,
                    )
                }
            }
        }
    }
}

/**
 * Profile/editor form shimmer skeleton: banner rectangle, avatar circle, and
 * 4 labeled input bars. Matches ProfileEdit screen.
 */
@Composable
fun RnFormSkeleton(
    fieldCount: Int = 4,
    modifier: Modifier = Modifier,
) {
    val brush = rememberRnShimmerBrush(label = "rnFormShimmer")
    Column(
        modifier = modifier.fillMaxWidth(),
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        Surface(
            modifier = Modifier
                .fillMaxWidth()
                .rnStaggerEntrance(0),
            shape = RoundedCornerShape(20.dp),
            color = MaterialTheme.colorScheme.surface,
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.50f)),
        ) {
            Column(
                modifier = Modifier.padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                RnSkeletonBox(
                    modifier = Modifier.fillMaxWidth().height(92.dp),
                    shape = RoundedCornerShape(14.dp),
                    brush = brush,
                )
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    RnSkeletonBox(
                        modifier = Modifier.size(56.dp),
                        shape = CircleShape,
                        brush = brush,
                    )
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        RnSkeletonBox(
                            modifier = Modifier.width(140.dp).height(13.dp),
                            shape = CircleShape,
                            brush = brush,
                        )
                        RnSkeletonBox(
                            modifier = Modifier.width(92.dp).height(10.dp),
                            shape = CircleShape,
                            brush = brush,
                        )
                    }
                }
            }
        }
        repeat(fieldCount) { idx ->
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .rnStaggerEntrance(idx + 1),
                verticalArrangement = Arrangement.spacedBy(6.dp),
            ) {
                RnSkeletonBox(
                    modifier = Modifier.width(96.dp).height(10.dp),
                    shape = CircleShape,
                    brush = brush,
                )
                RnSkeletonBox(
                    modifier = Modifier.fillMaxWidth().height(48.dp),
                    shape = RoundedCornerShape(12.dp),
                    brush = brush,
                )
            }
        }
    }
}

/**
 * Large centered study/flashcard/mindmap card + bottom action pill row skeleton.
 * Matches SRS, Mindmap, and ChapterPostPanel screens.
 */
@Composable
fun RnFlashcardSkeleton(
    modifier: Modifier = Modifier,
) {
    val brush = rememberRnShimmerBrush(label = "rnFlashcardShimmer")
    Column(
        modifier = modifier.fillMaxWidth(),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        Surface(
            modifier = Modifier
                .fillMaxWidth()
                .rnStaggerEntrance(0),
            shape = RoundedCornerShape(22.dp),
            color = MaterialTheme.colorScheme.surface,
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.52f)),
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(220.dp)
                    .padding(20.dp),
                verticalArrangement = Arrangement.SpaceBetween,
            ) {
                RnSkeletonBox(
                    modifier = Modifier.width(110.dp).height(12.dp),
                    shape = CircleShape,
                    brush = brush,
                )
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    RnSkeletonBox(
                        modifier = Modifier.fillMaxWidth(0.90f).height(15.dp),
                        shape = CircleShape,
                        brush = brush,
                    )
                    RnSkeletonBox(
                        modifier = Modifier.fillMaxWidth(0.74f).height(15.dp),
                        shape = CircleShape,
                        brush = brush,
                    )
                    RnSkeletonBox(
                        modifier = Modifier.fillMaxWidth(0.50f).height(12.dp),
                        shape = CircleShape,
                        brush = brush,
                    )
                }
                RnSkeletonBox(
                    modifier = Modifier.fillMaxWidth().height(6.dp),
                    shape = CircleShape,
                    brush = brush,
                )
            }
        }
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .rnStaggerEntrance(1),
            horizontalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            repeat(3) {
                RnSkeletonBox(
                    modifier = Modifier.weight(1f).height(40.dp),
                    shape = CircleShape,
                    brush = brush,
                )
            }
        }
    }
}
