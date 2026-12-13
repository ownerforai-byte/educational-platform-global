package com.ravikisan.platform.compose.ui.components.shell

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.border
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
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.HorizontalDivider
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
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel
import com.ravikisan.platform.compose.ui.theme.LocalRnPalette
import com.ravikisan.platform.compose.ui.theme.RnMotion

/**
 * Website `bottom-tab-bar.tsx`: five thumb destinations, 56dp tall, icon in a
 * 48dp pill (active pill = primary/10%), label at 10sp, active row in primary.
 * Locked tabs dim to 40% but still navigate — the destination shows its own
 * "Unavailable on this plan" card, exactly like the web.
 */
@Composable
fun AppBottomBar(
    tabs: List<AppTab>,
    currentRoute: String?,
    access: StudyAccessLevel,
    onNavigate: (AppTab) -> Unit,
    modifier: Modifier = Modifier,
) {
    val colors = MaterialTheme.colorScheme
    val palette = LocalRnPalette.current
    Surface(
        color = colors.surfaceContainerLowest.copy(alpha = if (palette.isDarkCanvas) 0.78f else 0.94f),
        contentColor = colors.onBackground,
        modifier = modifier.fillMaxWidth(),
    ) {
        Column(Modifier.navigationBarsPadding()) {
            HorizontalDivider(color = palette.cardBorder)
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceAround,
            ) {
                tabs.forEach { tab ->
                    val active = currentRoute == tab.route
                    val unlocked = access.rank >= tab.minTier.rank
                    val targetTint = when {
                        active -> colors.primary
                        unlocked -> colors.onSurfaceVariant
                        else -> colors.onSurfaceVariant.copy(alpha = 0.4f)
                    }
                    val tint by animateColorAsState(
                        targetValue = targetTint,
                        animationSpec = tween(RnMotion.FAST_MS, easing = RnMotion.EnterEasing),
                        label = "tabTint",
                    )
                    val pillColor by animateColorAsState(
                        targetValue = if (active) {
                            colors.primary.copy(alpha = if (palette.isDarkCanvas) 0.22f else 0.14f)
                        } else {
                            Color.Transparent
                        },
                        animationSpec = tween(RnMotion.FAST_MS, easing = RnMotion.EnterEasing),
                        label = "tabPillColor",
                    )
                    val iconScale by animateFloatAsState(
                        targetValue = if (active) 1.08f else 1f,
                        animationSpec = tween(RnMotion.FAST_MS, easing = RnMotion.EnterEasing),
                        label = "tabIconScale",
                    )
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.Center,
                        modifier = Modifier
                            .weight(1f)
                            .heightIn(min = 56.dp)
                            // selectable: TalkBack announces "tab, selected" and a
                            // screen reader can tell which of the five is current.
                            .selectable(
                                selected = active,
                                role = Role.Tab,
                                onClick = { onNavigate(tab) },
                            )
                            .padding(start = 1.dp, end = 1.dp, top = 6.dp, bottom = 4.dp),
                    ) {
                        Box(
                            modifier = Modifier
                                .size(width = 48.dp, height = 28.dp)
                                .clip(CircleShape)
                                .background(pillColor)
                                .then(
                                    if (active) Modifier.border(1.dp, colors.primary.copy(alpha = 0.28f), CircleShape)
                                    else Modifier,
                                ),
                            contentAlignment = Alignment.Center,
                        ) {
                            Icon(
                                imageVector = tab.icon,
                                contentDescription = tab.label,
                                tint = tint,
                                modifier = Modifier
                                    .size(18.dp)
                                    .graphicsLayer {
                                        scaleX = iconScale
                                        scaleY = iconScale
                                    },
                            )
                        }
                        Text(
                            // Nepali/English via the shell string table; the APP_TABS
                            // label stays as the fallback for tabs added later.
                            text = com.ravikisan.platform.compose.core.i18n.LocalStrings.current
                                .tabLabel(tab.route, tab.label),
                            // Web tab labels: `text-[10px] font-semibold tracking-tight`.
                            style = MaterialTheme.typography.labelSmall.copy(
                                fontSize = 10.sp,
                                letterSpacing = (-0.25).sp,
                            ),
                            color = tint,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                    }
                }
            }
        }
    }
}
