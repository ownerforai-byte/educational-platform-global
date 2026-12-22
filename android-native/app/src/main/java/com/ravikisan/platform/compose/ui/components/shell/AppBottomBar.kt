package com.ravikisan.platform.compose.ui.components.shell

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.invisibleToUser
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel
import com.ravikisan.platform.compose.ui.theme.LocalRnPalette
import com.ravikisan.platform.compose.ui.theme.RnMotion

/**
 * Keep all five tabs readable, including destinations with an access gate.
 * Supports synchronized scroll-linked slide-down/fade-out auto-hide (`250ms ease-out`).
 */
@Composable
fun AppBottomBar(
    tabs: List<AppTab>,
    currentRoute: String?,
    access: StudyAccessLevel,
    onNavigate: (AppTab) -> Unit,
    modifier: Modifier = Modifier,
    visible: Boolean = true,
) {
    val visibilityProgress by animateFloatAsState(
        targetValue = if (visible) 1f else 0f,
        animationSpec = tween(durationMillis = 250, easing = FastOutSlowInEasing),
        label = "bottomBarVisibility",
    )
    if (visibilityProgress <= 0.02f) return

    val colors = MaterialTheme.colorScheme
    val palette = LocalRnPalette.current
    Surface(
        shape = RoundedCornerShape(32.dp),
        border = androidx.compose.foundation.BorderStroke(1.dp, palette.cardBorder.copy(alpha = 0.7f)),
        color = colors.surface,
        shadowElevation = (6f * visibilityProgress).dp,
        contentColor = colors.onBackground,
        modifier = modifier
            .navigationBarsPadding()
            .padding(horizontal = 8.dp, vertical = 6.dp)
            .fillMaxWidth()
            .graphicsLayer {
                alpha = visibilityProgress
                translationY = (1f - visibilityProgress) * size.height
            }
            .then(
                if (visibilityProgress <= 0.05f) Modifier.semantics { invisibleToUser() }
                else Modifier,
            ),
    ) {
        Column {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .selectableGroup()
                    .padding(4.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceAround,
            ) {
                tabs.forEach { tab ->
                    val active = currentRoute == tab.route
                    val unlocked = access.rank >= tab.minTier.rank
                    val targetTint = when {
                        active -> colors.onPrimary
                        unlocked -> colors.onSurfaceVariant
                        else -> colors.onSurfaceVariant
                    }
                    val tint by animateColorAsState(
                        targetValue = targetTint,
                        animationSpec = tween(RnMotion.FAST_MS, easing = RnMotion.EnterEasing),
                        label = "tabTint",
                    )
                    val pillColor by animateColorAsState(
                        targetValue = if (active) colors.primary else Color.Transparent,
                        animationSpec = tween(RnMotion.FAST_MS, easing = RnMotion.EnterEasing),
                        label = "tabPillColor",
                    )
                    val iconScale by animateFloatAsState(
                        targetValue = if (active) 1.06f else 1f,
                        animationSpec = tween(RnMotion.FAST_MS, easing = RnMotion.EnterEasing),
                        label = "tabIconScale",
                    )
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(2.dp, Alignment.CenterVertically),
                        modifier = Modifier
                            .weight(if (tab.route == "/ai/community") 1.35f else 1f)
                            .heightIn(min = 56.dp)
                            .clip(RoundedCornerShape(28.dp))
                            .background(pillColor)
                            .selectable(
                                selected = active,
                                role = Role.Tab,
                                onClick = { onNavigate(tab) },
                            )
                            .padding(horizontal = 2.dp, vertical = 6.dp),
                    ) {
                        Box(
                            modifier = Modifier.size(width = 40.dp, height = 26.dp),
                            contentAlignment = Alignment.Center,
                        ) {
                            Icon(
                                imageVector = tab.icon,
                                contentDescription = null,
                                tint = tint,
                                modifier = Modifier
                                    .size(22.dp)
                                    .graphicsLayer {
                                        scaleX = iconScale
                                        scaleY = iconScale
                                    },
                            )
                        }
                        Text(
                            text = com.ravikisan.platform.compose.core.i18n.LocalStrings.current
                                .tabLabel(tab.route, tab.label),
                            style = MaterialTheme.typography.labelSmall.copy(
                                fontSize = 11.sp,
                                lineHeight = 13.sp,
                                letterSpacing = 0.sp,
                                fontWeight = if (active) FontWeight.Bold else FontWeight.Medium,
                            ),
                            color = tint,
                            textAlign = androidx.compose.ui.text.style.TextAlign.Center,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                    }
                }
            }
        }
    }
}
