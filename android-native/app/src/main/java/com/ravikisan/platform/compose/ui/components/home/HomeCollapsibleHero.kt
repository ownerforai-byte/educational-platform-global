package com.ravikisan.platform.compose.ui.components.home

import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Notifications
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.nestedscroll.NestedScrollConnection
import androidx.compose.ui.input.nestedscroll.NestedScrollSource
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.invisibleToUser
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import com.ravikisan.platform.compose.ui.screens.achievements.local.ScholarLevelInfo
import com.ravikisan.platform.compose.ui.theme.tabular
import java.time.LocalTime

val HOME_HERO_EXPANDED_HEIGHT: Dp = 148.dp
val HOME_HERO_COLLAPSED_HEIGHT: Dp = 64.dp

/**
 * Scroll-linked state coordinating the collapsible teal hero header, the
 * bottom navigation bar, and the auto-hiding floating AI button at 60fps.
 */
@Stable
class HomeScrollState(
    val maxCollapsePx: Float,
    private val hideThresholdPx: Float = 24f,
    private val showThresholdPx: Float = 16f,
) {
    var collapseOffsetPx by mutableFloatStateOf(0f)
        private set

    var chromeVisible by mutableStateOf(true)
        private set

    val fabVisible: Boolean
        get() = chromeVisible

    private var accumulatedDeltaPx: Float = 0f

    val collapseProgress: Float
        get() = if (maxCollapsePx <= 0f) 0f else (collapseOffsetPx / maxCollapsePx).coerceIn(0f, 1f)

    val nestedScrollConnection: NestedScrollConnection = object : NestedScrollConnection {
        override fun onPreScroll(available: Offset, source: NestedScrollSource): Offset {
            val deltaY = available.y
            updateChromeVisibility(deltaY)

            if (deltaY < 0f && collapseOffsetPx < maxCollapsePx) {
                val previous = collapseOffsetPx
                val next = (previous - deltaY).coerceIn(0f, maxCollapsePx)
                collapseOffsetPx = next
                return Offset(0f, previous - next)
            }
            return Offset.Zero
        }

        override fun onPostScroll(
            consumed: Offset,
            available: Offset,
            source: NestedScrollSource,
        ): Offset {
            val deltaY = available.y
            if (deltaY > 0f && collapseOffsetPx > 0f) {
                val previous = collapseOffsetPx
                val next = (previous - deltaY).coerceIn(0f, maxCollapsePx)
                collapseOffsetPx = next
                if (next <= 4f) {
                    chromeVisible = true
                    accumulatedDeltaPx = 0f
                }
                return Offset(0f, previous - next)
            }
            return Offset.Zero
        }
    }

    private fun updateChromeVisibility(deltaY: Float) {
        if (deltaY < 0f) {
            if (accumulatedDeltaPx > 0f) accumulatedDeltaPx = 0f
            accumulatedDeltaPx += deltaY
            if (accumulatedDeltaPx <= -hideThresholdPx && collapseOffsetPx > 4f) {
                chromeVisible = false
            }
        } else if (deltaY > 0f) {
            if (accumulatedDeltaPx < 0f) accumulatedDeltaPx = 0f
            accumulatedDeltaPx += deltaY
            if (accumulatedDeltaPx >= showThresholdPx || collapseOffsetPx <= 4f) {
                chromeVisible = true
            }
        }
    }

    fun expand() {
        collapseOffsetPx = 0f
        accumulatedDeltaPx = 0f
        chromeVisible = true
    }

    fun ensureTopVisible() {
        chromeVisible = true
        accumulatedDeltaPx = 0f
    }
}

@Composable
fun rememberHomeScrollState(
    expandedHeight: Dp = HOME_HERO_EXPANDED_HEIGHT,
    collapsedHeight: Dp = HOME_HERO_COLLAPSED_HEIGHT,
): HomeScrollState {
    val density = LocalDensity.current
    val maxCollapsePx = with(density) { (expandedHeight - collapsedHeight).toPx() }
    val hideThresholdPx = with(density) { 12.dp.toPx() }
    val showThresholdPx = with(density) { 8.dp.toPx() }
    return remember(maxCollapsePx, hideThresholdPx, showThresholdPx) {
        HomeScrollState(
            maxCollapsePx = maxCollapsePx,
            hideThresholdPx = hideThresholdPx,
            showThresholdPx = showThresholdPx,
        )
    }
}

private fun homeGreeting(hour: Int): String = when {
    hour < 5 -> "Good night"
    hour < 12 -> "Good morning"
    hour < 17 -> "Good afternoon"
    else -> "Good evening"
}

/**
 * Scroll-linked collapsible teal hero header for the Home screen:
 * - Expanded (`148dp`, `progress = 0f`): Greeting + User Name, compact `42dp` avatar,
 *   notification bell, `LV X · title` / `SP` pill row, and compact `6dp` XP progress bar.
 * - Scrolling down: Smoothly shrinks height and fades/slides lower details out via GPU transforms.
 * - Collapsed (`64dp`, `progress = 1f`): Compact pinned single-row bar displaying
 *   `"Hi, [User Name]!"` and the notification bell icon with zero abrupt snapping.
 */
@Composable
fun HomeCollapsibleHeroHeader(
    scrollState: HomeScrollState,
    fullName: String?,
    email: String?,
    avatarUrl: String?,
    level: ScholarLevelInfo,
    sparks: Int,
    unreadCount: Int,
    isSignedIn: Boolean,
    onOpenProfile: () -> Unit,
    onOpenNotifications: () -> Unit,
    onOpenAuth: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val progress = scrollState.collapseProgress
    val expandedAlpha = (1f - progress * 1.45f).coerceIn(0f, 1f)
    val collapsedAlpha = ((progress - 0.50f) / 0.50f).coerceIn(0f, 1f)
    val expandedDetailsInteractive = expandedAlpha > 0.05f
    val collapsedVisible = collapsedAlpha > 0.05f

    val density = LocalDensity.current
    val currentHeight = HOME_HERO_EXPANDED_HEIGHT - (HOME_HERO_EXPANDED_HEIGHT - HOME_HERO_COLLAPSED_HEIGHT) * progress
    val displayName = remember(fullName, email, isSignedIn) {
        if (!isSignedIn) {
            "Hello"
        } else {
            fullName?.trim()?.takeIf { it.isNotEmpty() }
                ?: email?.substringBefore('@')?.takeIf { it.isNotBlank() }
                ?: "Hello"
        }
    }
    val firstName = remember(displayName) {
        displayName.substringBefore(' ').ifBlank { displayName }
    }
    val initials = remember(displayName, isSignedIn) {
        if (!isSignedIn) "H"
        else displayName.split(' ')
            .filter { it.isNotBlank() }
            .take(2)
            .joinToString("") { it.first().uppercase() }
            .ifBlank { "H" }
    }
    val greeting = remember { homeGreeting(LocalTime.now().hour) }

    val tealGradient = remember {
        Brush.verticalGradient(
            colors = listOf(
                Color(0xFF0D9488),
                Color(0xFF0F766E),
                Color(0xFF115E59),
            ),
        )
    }

    Surface(
        modifier = modifier.fillMaxWidth(),
        color = Color.Transparent,
        shadowElevation = (progress * 6f).dp,
        shape = RoundedCornerShape(
            bottomStart = ((1f - progress) * 20f).dp,
            bottomEnd = ((1f - progress) * 20f).dp,
        ),
    ) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .background(tealGradient)
                .statusBarsPadding()
                .height(currentHeight)
                .padding(horizontal = 16.dp),
        ) {
            // ── Expanded Layer (148dp compact layout; smoothly slides/fades out) ─
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(top = 10.dp, bottom = 10.dp)
                    .graphicsLayer {
                        alpha = expandedAlpha
                        translationY = with(density) { (-18.dp).toPx() } * progress
                    }
                    .then(
                        if (!expandedDetailsInteractive) Modifier.semantics { invisibleToUser() }
                        else Modifier,
                    ),
                verticalArrangement = Arrangement.SpaceBetween,
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(end = 52.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    Box(
                        modifier = Modifier
                            .size(42.dp)
                            .clip(CircleShape)
                            .background(Color.White.copy(alpha = 0.22f))
                            .border(1.75.dp, Color.White.copy(alpha = 0.55f), CircleShape)
                            .clickable(
                                enabled = expandedDetailsInteractive,
                                onClick = { if (isSignedIn) onOpenProfile() else onOpenAuth() },
                            ),
                        contentAlignment = Alignment.Center,
                    ) {
                        if (!avatarUrl.isNullOrBlank()) {
                            AsyncImage(
                                model = avatarUrl,
                                contentDescription = "Profile photo",
                                contentScale = ContentScale.Crop,
                                modifier = Modifier.fillMaxSize(),
                            )
                        } else {
                            Text(
                                text = initials,
                                style = MaterialTheme.typography.titleSmall,
                                fontWeight = FontWeight.ExtraBold,
                                color = Color.White,
                            )
                        }
                    }

                    Column(
                        modifier = Modifier.weight(1f),
                        verticalArrangement = Arrangement.spacedBy(1.dp),
                    ) {
                        if (isSignedIn) {
                            Text(
                                text = greeting,
                                style = MaterialTheme.typography.labelSmall.copy(fontSize = 12.sp),
                                color = Color.White.copy(alpha = 0.86f),
                                maxLines = 1,
                            )
                        }
                        Text(
                            text = if (isSignedIn) displayName else "Hello",
                            style = MaterialTheme.typography.titleMedium.copy(
                                fontSize = 19.sp,
                                lineHeight = 22.sp,
                            ),
                            fontWeight = FontWeight.ExtraBold,
                            color = Color.White,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                    }
                }

                // Compact lower details: LV badge + title / SP pill + 6dp XP bar
                Column(verticalArrangement = Arrangement.spacedBy(7.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween,
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(7.dp),
                            modifier = Modifier.weight(1f, fill = false),
                        ) {
                            Surface(
                                shape = CircleShape,
                                color = Color.White.copy(alpha = 0.20f),
                                border = BorderStroke(1.dp, Color.White.copy(alpha = 0.35f)),
                            ) {
                                Text(
                                    text = "LV ${level.level}",
                                    style = MaterialTheme.typography.labelSmall.copy(fontSize = 11.sp).tabular(),
                                    fontWeight = FontWeight.ExtraBold,
                                    color = Color.White,
                                    maxLines = 1,
                                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp),
                                )
                            }
                            Text(
                                text = level.title,
                                style = MaterialTheme.typography.labelSmall.copy(fontSize = 12.sp),
                                fontWeight = FontWeight.SemiBold,
                                color = Color.White.copy(alpha = 0.90f),
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                            )
                        }

                        Surface(
                            shape = CircleShape,
                            color = Color.White.copy(alpha = 0.22f),
                            border = BorderStroke(1.dp, Color.White.copy(alpha = 0.40f)),
                            modifier = if (!isSignedIn) {
                                Modifier.clickable(enabled = expandedDetailsInteractive, onClick = onOpenAuth)
                            } else {
                                Modifier
                            },
                        ) {
                            Text(
                                text = if (isSignedIn) "$sparks SP" else "Sign in",
                                style = MaterialTheme.typography.labelSmall.copy(fontSize = 11.sp).tabular(),
                                fontWeight = FontWeight.ExtraBold,
                                color = Color.White,
                                maxLines = 1,
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 3.dp),
                            )
                        }
                    }

                    // Compact XP progress bar
                    Column(verticalArrangement = Arrangement.spacedBy(3.dp)) {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(6.dp)
                                .clip(CircleShape)
                                .background(Color.White.copy(alpha = 0.22f)),
                        ) {
                            Box(
                                modifier = Modifier
                                    .fillMaxWidth((level.progressPercent / 100f).coerceIn(0.03f, 1f))
                                    .height(6.dp)
                                    .clip(CircleShape)
                                    .background(Color(0xFFFDE68A)),
                            )
                        }
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                        ) {
                            Text(
                                text = "${level.currentXp} XP",
                                style = MaterialTheme.typography.labelSmall.copy(fontSize = 10.5.sp).tabular(),
                                fontWeight = FontWeight.SemiBold,
                                color = Color.White.copy(alpha = 0.90f),
                            )
                            Text(
                                text = if (level.level >= 6) "Max level" else "${level.nextXp} XP next",
                                style = MaterialTheme.typography.labelSmall.copy(fontSize = 10.5.sp).tabular(),
                                color = Color.White.copy(alpha = 0.80f),
                            )
                        }
                    }
                }
            }

            // ── Collapsed Sticky Bar (64dp pinned single row) ─────────────
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(HOME_HERO_COLLAPSED_HEIGHT)
                    .padding(end = 52.dp)
                    .align(Alignment.TopStart)
                    .graphicsLayer {
                        alpha = collapsedAlpha
                        translationY = (1f - collapsedAlpha) * with(density) { 8.dp.toPx() }
                    }
                    .then(
                        if (!collapsedVisible) Modifier.semantics { invisibleToUser() }
                        else Modifier,
                    ),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text(
                    text = if (isSignedIn) "Hi, $firstName!" else "Hello",
                    style = MaterialTheme.typography.titleMedium.copy(fontSize = 18.sp),
                    fontWeight = FontWeight.ExtraBold,
                    color = Color.White,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
            }

            // ── Pinned Notification Bell (always accessible top-right) ────
            Box(
                modifier = Modifier
                    .align(Alignment.TopEnd)
                    .padding(top = 11.dp),
            ) {
                IconButton(
                    onClick = onOpenNotifications,
                    modifier = Modifier
                        .size(42.dp)
                        .clip(CircleShape)
                        .background(Color.White.copy(alpha = 0.16f)),
                ) {
                    Icon(
                        imageVector = Icons.Filled.Notifications,
                        contentDescription = "Notifications",
                        tint = Color.White,
                        modifier = Modifier.size(21.dp),
                    )
                }
                if (unreadCount > 0) {
                    Box(
                        modifier = Modifier
                            .align(Alignment.TopEnd)
                            .padding(top = 2.dp, end = 2.dp)
                            .size(17.dp)
                            .clip(CircleShape)
                            .background(Color(0xFFEF4444))
                            .border(1.5.dp, Color(0xFF0F766E), CircleShape),
                        contentAlignment = Alignment.Center,
                    ) {
                        Text(
                            text = if (unreadCount > 9) "9+" else unreadCount.toString(),
                            style = MaterialTheme.typography.labelSmall.copy(fontSize = 9.sp),
                            fontWeight = FontWeight.ExtraBold,
                            color = Color.White,
                        )
                    }
                }
            }
        }
    }
}

/**
 * Circular floating AI assistant button positioned cleanly above the bottom nav bar.
 * Slides down and fades out smoothly (250ms ease-out) in sync with the bottom bar
 * when scrolling down, and removes itself from hit-testing when hidden.
 */
@Composable
fun AutoHidingMascotFab(
    visible: Boolean,
    contentDescription: String = "Open Veer Assistant",
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val anim by animateFloatAsState(
        targetValue = if (visible) 1f else 0f,
        animationSpec = tween(durationMillis = 250, easing = FastOutSlowInEasing),
        label = "mascotFabVisibility",
    )
    if (anim <= 0.02f) return

    val density = LocalDensity.current
    Surface(
        onClick = onClick,
        shape = CircleShape,
        color = Color.Transparent,
        shadowElevation = (8f * anim).dp,
        border = BorderStroke(2.dp, Color.White.copy(alpha = 0.72f)),
        modifier = modifier
            .padding(end = 16.dp, bottom = 18.dp)
            .size(56.dp)
            .graphicsLayer {
                alpha = anim
                scaleX = 0.80f + 0.20f * anim
                scaleY = 0.80f + 0.20f * anim
                translationY = (1f - anim) * with(density) { 48.dp.toPx() }
            },
    ) {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(
                    Brush.linearGradient(
                        colors = listOf(Color(0xFF14B8A6), Color(0xFF0F766E)),
                    ),
                ),
            contentAlignment = Alignment.Center,
        ) {
            Icon(
                imageVector = Icons.Filled.AutoAwesome,
                contentDescription = contentDescription,
                tint = Color.White,
                modifier = Modifier.size(24.dp),
            )
            Box(
                modifier = Modifier
                    .align(Alignment.TopEnd)
                    .padding(top = 10.dp, end = 10.dp)
                    .size(8.dp)
                    .clip(CircleShape)
                    .background(Color(0xFFFDE68A)),
            )
        }
    }
}
