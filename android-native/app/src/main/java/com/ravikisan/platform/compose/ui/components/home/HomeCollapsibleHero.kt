package com.ravikisan.platform.compose.ui.components.home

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
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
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
import com.ravikisan.platform.compose.ui.theme.RnMotion
import com.ravikisan.platform.compose.ui.theme.tabular
import java.time.LocalTime

val HOME_HERO_EXPANDED_HEIGHT: Dp = 192.dp
val HOME_HERO_COLLAPSED_HEIGHT: Dp = 58.dp

/**
 * Scroll-linked state coordinating the collapsible teal hero header and the
 * auto-hiding circular mascot FAB at 60fps.
 */
@Stable
class HomeScrollState(val maxCollapsePx: Float) {
    var collapseOffsetPx by mutableFloatStateOf(0f)
        private set

    var fabVisible by mutableStateOf(true)
        private set

    val collapseProgress: Float
        get() = if (maxCollapsePx <= 0f) 0f else (collapseOffsetPx / maxCollapsePx).coerceIn(0f, 1f)

    val nestedScrollConnection: NestedScrollConnection = object : NestedScrollConnection {
        override fun onPreScroll(available: Offset, source: NestedScrollSource): Offset {
            val deltaY = available.y
            if (deltaY < -3f) {
                fabVisible = false
            } else if (deltaY > 3f) {
                fabVisible = true
            }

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
                if (next < maxCollapsePx * 0.2f) {
                    fabVisible = true
                }
                return Offset(0f, previous - next)
            }
            return Offset.Zero
        }
    }

    fun expand() {
        collapseOffsetPx = 0f
        fabVisible = true
    }
}

@Composable
fun rememberHomeScrollState(
    expandedHeight: Dp = HOME_HERO_EXPANDED_HEIGHT,
    collapsedHeight: Dp = HOME_HERO_COLLAPSED_HEIGHT,
): HomeScrollState {
    val maxCollapsePx = with(LocalDensity.current) { (expandedHeight - collapsedHeight).toPx() }
    return remember(maxCollapsePx) { HomeScrollState(maxCollapsePx) }
}

private fun homeGreeting(hour: Int): String = when {
    hour < 5 -> "Good night"
    hour < 12 -> "Good morning"
    hour < 17 -> "Good afternoon"
    else -> "Good evening"
}

/**
 * Scroll-linked collapsible teal hero header for the Home screen:
 * - Expanded (`progress = 0f`): Greeting + User Name, circular avatar,
 *   notification bell, XP progress bar, level badge (`LV X`), and points pill (`SP`).
 * - Scrolling down: Smoothly shrinks header height and fades/slides out lower details
 *   using GPU `graphicsLayer` transforms.
 * - Collapsed (`progress = 1f`): Pinned compact sticky top bar displaying only
 *   `"Hi, [User Name]!"` and the notification bell icon.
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
    val collapsedAlpha = ((progress - 0.52f) / 0.48f).coerceIn(0f, 1f)
    val expandedDetailsInteractive = expandedAlpha > 0.05f
    val collapsedVisible = collapsedAlpha > 0.05f

    val density = LocalDensity.current
    val currentHeight = HOME_HERO_EXPANDED_HEIGHT - (HOME_HERO_EXPANDED_HEIGHT - HOME_HERO_COLLAPSED_HEIGHT) * progress
    val displayName = remember(fullName, email) {
        fullName?.trim()?.takeIf { it.isNotEmpty() }
            ?: email?.substringBefore('@')?.takeIf { it.isNotBlank() }
            ?: "Explorer"
    }
    val firstName = remember(displayName) {
        displayName.substringBefore(' ').ifBlank { displayName }
    }
    val initials = remember(displayName) {
        displayName.split(' ')
            .filter { it.isNotBlank() }
            .take(2)
            .joinToString("") { it.first().uppercase() }
            .ifBlank { "E" }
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
            bottomStart = ((1f - progress) * 24f).dp,
            bottomEnd = ((1f - progress) * 24f).dp,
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
            // ── Expanded Layer (fades & slides up out of view) ───────────
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(top = 14.dp, bottom = 16.dp)
                    .graphicsLayer {
                        alpha = expandedAlpha
                        translationY = with(density) { (-22.dp).toPx() } * progress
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
                        .padding(end = 48.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Box(
                        modifier = Modifier
                            .size(50.dp)
                            .clip(CircleShape)
                            .background(Color.White.copy(alpha = 0.22f))
                            .border(2.dp, Color.White.copy(alpha = 0.55f), CircleShape)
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
                                style = MaterialTheme.typography.titleMedium,
                                fontWeight = FontWeight.ExtraBold,
                                color = Color.White,
                            )
                        }
                    }

                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = if (isSignedIn) greeting else "Welcome to Verner",
                            style = MaterialTheme.typography.bodySmall,
                            color = Color.White.copy(alpha = 0.85f),
                            maxLines = 1,
                        )
                        Text(
                            text = displayName,
                            style = MaterialTheme.typography.headlineSmall.copy(fontSize = 22.sp),
                            fontWeight = FontWeight.ExtraBold,
                            color = Color.White,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                    }
                }

                // Lower details: Level badge, SP points pill, XP progress bar
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween,
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                        ) {
                            Surface(
                                shape = CircleShape,
                                color = Color.White.copy(alpha = 0.20f),
                                border = BorderStroke(1.dp, Color.White.copy(alpha = 0.35f)),
                            ) {
                                Text(
                                    text = "LV ${level.level}",
                                    style = MaterialTheme.typography.labelMedium.tabular(),
                                    fontWeight = FontWeight.ExtraBold,
                                    color = Color.White,
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
                                )
                            }
                            Text(
                                text = level.title,
                                style = MaterialTheme.typography.labelMedium,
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
                                style = MaterialTheme.typography.labelMedium.tabular(),
                                fontWeight = FontWeight.ExtraBold,
                                color = Color.White,
                                modifier = Modifier.padding(horizontal = 11.dp, vertical = 4.dp),
                            )
                        }
                    }

                    // XP progress bar
                    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(8.dp)
                                .clip(CircleShape)
                                .background(Color.White.copy(alpha = 0.22f)),
                        ) {
                            Box(
                                modifier = Modifier
                                    .fillMaxWidth((level.progressPercent / 100f).coerceIn(0.03f, 1f))
                                    .height(8.dp)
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
                                style = MaterialTheme.typography.labelSmall.tabular(),
                                fontWeight = FontWeight.SemiBold,
                                color = Color.White.copy(alpha = 0.88f),
                            )
                            Text(
                                text = if (level.level >= 6) "Max level" else "${level.nextXp} XP next",
                                style = MaterialTheme.typography.labelSmall.tabular(),
                                color = Color.White.copy(alpha = 0.80f),
                            )
                        }
                    }
                }
            }

            // ── Collapsed Sticky Bar Greeting (fades in on scroll down) ──
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(HOME_HERO_COLLAPSED_HEIGHT)
                    .padding(end = 48.dp)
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
                    text = "Hi, $firstName!",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.ExtraBold,
                    color = Color.White,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
            }

            // ── Pinned Notification Bell (always accessible top-right) ───
            Box(
                modifier = Modifier
                    .align(Alignment.TopEnd)
                    .padding(top = 7.dp),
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
 * Circular mascot FAB in the bottom-right corner above the bottom nav bar.
 * Smoothly fades, scales, and slides downward out of view while scrolling down,
 * and removes itself from hit-testing completely once opacity reaches 0.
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
        animationSpec = tween(durationMillis = 220, easing = RnMotion.StandardEasing),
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
            .padding(end = 16.dp, bottom = 16.dp)
            .size(58.dp)
            .graphicsLayer {
                alpha = anim
                scaleX = 0.72f + 0.28f * anim
                scaleY = 0.72f + 0.28f * anim
                translationY = (1f - anim) * with(density) { 44.dp.toPx() }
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
                modifier = Modifier.size(26.dp),
            )
            Box(
                modifier = Modifier
                    .align(Alignment.TopEnd)
                    .padding(top = 11.dp, end = 11.dp)
                    .size(8.dp)
                    .clip(CircleShape)
                    .background(Color(0xFFFDE68A)),
            )
        }
    }
}
