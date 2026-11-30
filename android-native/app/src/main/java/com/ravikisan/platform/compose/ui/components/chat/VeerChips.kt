package com.ravikisan.platform.compose.ui.components.chat

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.em
import com.ravikisan.platform.compose.ui.theme.RnAccent

/**
 * Veer "nature" chips + section frames — the native port of
 * `frontend/features/ai/components/veer-chip.tsx` (VeerChip / VeerSection):
 * tiny emerald dashed chips inside dashed section frames, the visual language
 * of the tutor home, suggestion decks and reply suggestion rows on the web.
 * Emerald accents come from [RnAccent] (the web's emerald), never hardcoded.
 */

private val emerald get() = RnAccent.emerald
private val emeraldDeep get() = RnAccent.emeraldDeep

/** `VeerChip` — compact emerald dashed chip. */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun VeerChip(
    label: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    active: Boolean = false,
    icon: ImageVector? = null,
) {
    Row(
        modifier
            .clip(RoundedCornerShape(4.dp))
            .dashedBorder(
                color = (if (active) emeraldDeep else emerald).copy(alpha = if (active) 0.55f else 0.25f),
                radius = 4.dp,
            )
            .background(emerald.copy(alpha = if (active) 0.15f else 0.04f))
            .clickable(onClick = onClick)
            .padding(horizontal = 6.dp, vertical = 2.dp),
        horizontalArrangement = Arrangement.spacedBy(2.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        if (icon != null) {
            Icon(
                icon,
                contentDescription = null,
                modifier = Modifier.size(10.dp),
                tint = emerald.copy(alpha = 0.8f),
            )
        }
        Text(
            label,
            style = MaterialTheme.typography.labelSmall,
            fontWeight = FontWeight.Medium,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
            color = if (active) emeraldDeep else MaterialTheme.colorScheme.onSurface.copy(alpha = 0.85f),
        )
    }
}

/** `VeerSection` scroll container: x = chip rail, y = stacked list, wrap = grid. */
enum class VeerScroll { X, Y, WRAP }

/**
 * `VeerSection` — dashed emerald frame with the tiny uppercase kicker header
 * and one of the three scroll layouts the website uses.
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun VeerSection(
    title: String,
    modifier: Modifier = Modifier,
    icon: ImageVector? = null,
    scroll: VeerScroll = VeerScroll.X,
    dashed: Boolean = true,
    content: @Composable () -> Unit,
) {
    val border = if (dashed) {
        Modifier.dashedBorder(emerald.copy(alpha = 0.30f), 6.dp)
    } else {
        Modifier
    }
    Column(
        modifier
            .clip(RoundedCornerShape(6.dp))
            .then(border)
            .background(emerald.copy(alpha = 0.03f))
            .padding(horizontal = 6.dp, vertical = 4.dp),
        verticalArrangement = Arrangement.spacedBy(4.dp),
    ) {
        Row(
            horizontalArrangement = Arrangement.spacedBy(4.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            if (icon != null) {
                Icon(
                    icon,
                    contentDescription = null,
                    modifier = Modifier.size(10.dp),
                    tint = emerald,
                )
            }
            Text(
                title.uppercase(),
                style = MaterialTheme.typography.labelSmall,
                fontWeight = FontWeight.SemiBold,
                letterSpacing = 0.12.em,
                color = emeraldDeep.copy(alpha = 0.7f),
            )
        }
        when (scroll) {
            VeerScroll.X -> Row(
                Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(4.dp),
                content = { content() },
            )
            VeerScroll.Y -> Column(
                Modifier.verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(4.dp),
                content = { content() },
            )
            VeerScroll.WRAP -> FlowRow(
                horizontalArrangement = Arrangement.spacedBy(4.dp),
                verticalArrangement = Arrangement.spacedBy(4.dp),
                content = { content() },
            )
        }
    }
}
