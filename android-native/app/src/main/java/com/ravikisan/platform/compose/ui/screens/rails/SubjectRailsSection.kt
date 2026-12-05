package com.ravikisan.platform.compose.ui.screens.rails

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.snapping.rememberSnapFlingBehavior
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.interaction.DragInteraction
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Pause
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ravikisan.platform.compose.ui.screens.ai.SvgFigure
import com.ravikisan.platform.compose.ui.screens.ai.isGuardedSvg
import com.ravikisan.platform.compose.ui.theme.RnMotion
import com.ravikisan.platform.compose.ui.theme.RnShapes
import com.ravikisan.platform.compose.ui.theme.subjectVisual
import kotlinx.coroutines.delay
import kotlinx.coroutines.isActive

/**
 * The six continuous subject rails on the home screen - the native port of
 * `frontend/components/home/subject-rails.tsx`.
 *
 * Each rail is a heading row (subject name, tagline, its own Pause/Play
 * toggle) over a card stream that drifts one card at a time and loops
 * forever. Like the website's doubled track, the stream renders its slide set
 * TWICE and rewinds invisibly from the second copy to the first, so the loop
 * has no cut. A swipe holds the rail where the reader dropped it and the
 * cycle resumes after [RailMotion.RAIL_IDLE_RESUME_MS] of no interaction;
 * flings snap to card boundaries, so a quick flick steps one card.
 * Pause/Play is independent per rail. Tapping a card reports its
 * `card.href` through [onNavigatePath].
 *
 * [motionEnabled] is the native `prefers-reduced-motion` equivalent: false
 * renders static, scrollable rails with no auto-scroll.
 */
@Composable
fun SubjectRailsSection(
    onNavigatePath: (String) -> Unit,
    modifier: Modifier = Modifier,
    motionEnabled: Boolean = true,
    viewModel: SubjectRailsViewModel = hiltViewModel(),
) {
    val rails by viewModel.rails.collectAsStateWithLifecycle()
    Column(
        modifier = modifier.fillMaxWidth(),
        verticalArrangement = Arrangement.spacedBy(24.dp),
    ) {
        rails.forEach { rail ->
            SubjectRailRow(
                state = rail,
                motionEnabled = motionEnabled,
                onNavigatePath = onNavigatePath,
                onRetry = viewModel::refresh,
            )
        }
    }
}

/** One rail: heading + Pause/Play + the continuous slide stream. */
@Composable
private fun SubjectRailRow(
    state: SubjectRailState,
    motionEnabled: Boolean,
    onNavigatePath: (String) -> Unit,
    onRetry: () -> Unit,
) {
    // Independent per-rail on/off - pausing one rail never touches the others.
    var paused by remember(state.subject.slug) { mutableStateOf(false) }
    // Held by hand: keeps the dropped position until the idle resume rule fires.
    var held by remember(state.subject.slug) { mutableStateOf(false) }
    var lastInteractionAt by remember(state.subject.slug) { mutableLongStateOf(0L) }

    val visual = subjectVisual(state.subject.slug)
    val accent = visual.accent
    val listState = rememberLazyListState()
    val snapFling = rememberSnapFlingBehavior(lazyListState = listState)
    val count = state.slides.size
    val loopSlides = remember(state.slides) { if (count > 1) state.slides + state.slides else state.slides }
    val sliding = motionEnabled && !paused && !held && count > 1

    // Continuous drift: one card per tick, rewinding invisibly at the loop
    // seam. Pace derives from the rail's website duration (one full pass).
    LaunchedEffect(sliding, count) {
        if (!sliding) return@LaunchedEffect
        val perCardMs = ((state.subject.durationSecs * 1000f) / count).toLong().coerceAtLeast(600L)
        while (isActive) {
            delay(perCardMs)
            if (listState.layoutInfo.visibleItemsInfo.isEmpty()) continue
            if (listState.firstVisibleItemIndex >= count) {
                // Same pixels in the first copy - rewind with no visible jump.
                listState.scrollToItem(listState.firstVisibleItemIndex - count)
            }
            listState.animateScrollToItem(listState.firstVisibleItemIndex + 1)
        }
    }

    // A user gesture holds the rail; the idle countdown restarts on every move.
    // Drag interactions are only emitted by real gestures, never by our loop.
    LaunchedEffect(listState) {
        listState.interactionSource.interactions.collect { interaction ->
            when (interaction) {
                is DragInteraction.Start -> {
                    held = true
                    lastInteractionAt = System.currentTimeMillis()
                }
                is DragInteraction.Cancel -> lastInteractionAt = System.currentTimeMillis()
                is DragInteraction.Stop -> lastInteractionAt = System.currentTimeMillis()
                else -> Unit
            }
        }
    }

    // Resume after RAIL_IDLE_RESUME_MS untouched - the owner rule's idle half.
    LaunchedEffect(held, paused, lastInteractionAt) {
        if (!held || paused) return@LaunchedEffect
        val elapsed = System.currentTimeMillis() - lastInteractionAt
        delay((RailMotion.RAIL_IDLE_RESUME_MS - elapsed).coerceAtLeast(0L))
        if (RailMotion.canResume(
                held = true,
                sinceInteractionMs = System.currentTimeMillis() - lastInteractionAt,
                leftRailArea = true,
            )
        ) {
            held = false
        }
    }

    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
        RailHeading(
            state = state,
            glyph = visual.glyph,
            accent = accent,
            paused = paused,
            onTogglePause = { paused = !paused },
        )

        when {
            state.loading && count == 0 -> RailStatusRow(
                accent = accent,
                text = "Loading ${state.subject.name} cards…",
                loading = true,
            )

            count == 0 -> RailStatusRow(
                accent = accent,
                text = state.error
                    ?: "${state.subject.name} cards are being authored - open ${state.subject.name} to read the notes meanwhile.",
                loading = false,
                onRetry = if (state.error != null) onRetry else null,
            )

            else -> {
                // Held rails dim softly (theme motion), so the reader sees that
                // the stream is paused under their hand, not broken.
                val streamAlpha by animateFloatAsState(
                    targetValue = if (held && !paused) 0.85f else 1f,
                    animationSpec = tween(durationMillis = RnMotion.BASE_MS, easing = RnMotion.StandardEasing),
                    label = "railHeldAlpha",
                )
                LazyRow(
                    state = listState,
                    flingBehavior = snapFling,
                    contentPadding = PaddingValues(horizontal = 16.dp),
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                    modifier = Modifier
                        .fillMaxWidth()
                        .alpha(streamAlpha),
                ) {
                    itemsIndexed(loopSlides, key = { index, slide -> "${slide.path}#$index" }) { _, slide ->
                        RailSlideCard(
                            slide = slide,
                            railName = state.subject.name,
                            accent = accent,
                            onNavigatePath = onNavigatePath,
                        )
                    }
                }
            }
        }
    }
}

/** Rail heading: subject icon, name, tagline and this rail's Pause/Play. */
@Composable
private fun RailHeading(
    state: SubjectRailState,
    glyph: String,
    accent: Color,
    paused: Boolean,
    onTogglePause: () -> Unit,
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        Box(
            modifier = Modifier
                .size(36.dp)
                .clip(RnShapes.lg)
                .background(accent.copy(alpha = 0.15f)),
            contentAlignment = Alignment.Center,
        ) {
            Text(glyph, style = MaterialTheme.typography.titleMedium)
        }
        Column(Modifier.weight(1f)) {
            Text(
                state.subject.name,
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.ExtraBold,
            )
            Text(
                state.subject.tagline,
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
        }
        IconButton(onClick = onTogglePause) {
            Icon(
                if (paused) Icons.Filled.PlayArrow else Icons.Filled.Pause,
                contentDescription = if (paused) {
                    "Play the ${state.subject.name} slides"
                } else {
                    "Pause the ${state.subject.name} slides"
                },
                tint = if (paused) accent else MaterialTheme.colorScheme.onSurfaceVariant,
                modifier = Modifier.size(20.dp),
            )
        }
    }
}

/** Loading / empty / error line under a rail heading. */
@Composable
private fun RailStatusRow(
    accent: Color,
    text: String,
    loading: Boolean,
    onRetry: (() -> Unit)? = null,
) {
    Row(
        Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp),
        horizontalArrangement = Arrangement.spacedBy(8.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        if (loading) {
            CircularProgressIndicator(Modifier.size(14.dp), strokeWidth = 2.dp, color = accent)
        }
        Text(
            text,
            style = MaterialTheme.typography.labelMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            modifier = Modifier.weight(1f),
        )
        if (onRetry != null) {
            Text(
                "Retry",
                style = MaterialTheme.typography.labelMedium,
                fontWeight = FontWeight.Bold,
                color = accent,
                modifier = Modifier
                    .clip(RnShapes.sm)
                    .clickable(onClick = onRetry)
                    .padding(horizontal = 8.dp, vertical = 4.dp),
            )
        }
    }
}

/**
 * One knowledge card: tag chip, title, ordered rows (formula rows styled in
 * monospace) with a guarded figure under any row that carries one, and the
 * footer that opens the card's href.
 */
@Composable
private fun RailSlideCard(
    slide: RailSlide,
    railName: String,
    accent: Color,
    onNavigatePath: (String) -> Unit,
) {
    Column(
        modifier = Modifier
            .width(300.dp)
            .heightIn(min = 240.dp)
            .clip(RnShapes.xl)
            .border(1.dp, accent.copy(alpha = 0.3f), RnShapes.xl)
            .background(MaterialTheme.colorScheme.surface)
            .clickable { if (slide.href.isNotEmpty()) onNavigatePath(slide.href) }
            .padding(14.dp),
        verticalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        Row(
            Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Text(
                slide.tag.uppercase(),
                style = MaterialTheme.typography.labelSmall,
                fontWeight = FontWeight.Bold,
                color = accent,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
                modifier = Modifier.weight(1f, fill = false),
            )
            slide.statKey?.let {
                Text(
                    it.substringAfter(':').replaceFirstChar { c -> c.uppercase() },
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }
        Text(
            slide.title,
            style = MaterialTheme.typography.titleSmall,
            fontWeight = FontWeight.ExtraBold,
            maxLines = 3,
            overflow = TextOverflow.Ellipsis,
        )
        Text(
            buildString {
                append(railName)
                append(" • ")
                slide.unitTitle?.let { append(it).append(" • ") }
                append(slide.rows.size).append(" sections in order")
            },
            style = MaterialTheme.typography.labelSmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
        )
        slide.rows.take(MAX_CARD_ROWS).forEachIndexed { index, row ->
            Column(verticalArrangement = Arrangement.spacedBy(3.dp)) {
                Text(
                    "${(index + 1).toString().padStart(2, '0')} / " +
                        "${slide.rows.size.toString().padStart(2, '0')}  ${row.label.uppercase()}",
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
                Text(
                    row.text,
                    style = if (row.formula) {
                        MaterialTheme.typography.bodySmall.copy(fontFamily = FontFamily.Monospace)
                    } else {
                        MaterialTheme.typography.bodySmall
                    },
                    color = if (row.formula) {
                        MaterialTheme.colorScheme.onSurface
                    } else {
                        MaterialTheme.colorScheme.onSurfaceVariant
                    },
                    maxLines = if (row.formula) 6 else 5,
                    overflow = TextOverflow.Ellipsis,
                )
                val svg = row.figure?.svg
                if (svg != null && isGuardedSvg(svg)) {
                    SvgFigure(svg, modifier = Modifier.height(160.dp))
                    row.figure.caption?.let { caption ->
                        Text(
                            caption,
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            maxLines = 2,
                            overflow = TextOverflow.Ellipsis,
                        )
                    }
                }
            }
        }
        Text(
            "Open $railName →",
            style = MaterialTheme.typography.labelMedium,
            fontWeight = FontWeight.Bold,
            color = accent,
        )
    }
}

/** Rows rendered per card before the stream moves on (kept bounded). */
private const val MAX_CARD_ROWS = 9
