package com.ravikisan.platform.compose.ui.components.shell

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel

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
    Surface(
        color = colors.background.copy(alpha = 0.95f),
        contentColor = colors.onBackground,
        modifier = modifier.fillMaxWidth(),
    ) {
        Column(Modifier.navigationBarsPadding()) {
            HorizontalDivider(color = colors.outline.copy(alpha = 0.6f))
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceAround,
            ) {
                tabs.forEach { tab ->
                    val active = currentRoute == tab.route
                    val unlocked = access.rank >= tab.minTier.rank
                    val tint = when {
                        active -> colors.primary
                        unlocked -> colors.onSurfaceVariant
                        else -> colors.onSurfaceVariant.copy(alpha = 0.4f)
                    }
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.Center,
                        modifier = Modifier
                            .weight(1f)
                            .heightIn(min = 56.dp)
                            .clickable { onNavigate(tab) }
                            .padding(start = 1.dp, end = 1.dp, top = 6.dp, bottom = 4.dp),
                    ) {
                        Box(
                            modifier = Modifier
                                .size(width = 48.dp, height = 28.dp)
                                .clip(CircleShape)
                                .background(
                                    if (active) colors.primary.copy(alpha = 0.1f) else androidx.compose.ui.graphics.Color.Transparent,
                                ),
                            contentAlignment = Alignment.Center,
                        ) {
                            Icon(
                                imageVector = tab.icon,
                                contentDescription = tab.label,
                                tint = tint,
                                modifier = Modifier.size(18.dp),
                            )
                        }
                        Text(
                            text = tab.label,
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
