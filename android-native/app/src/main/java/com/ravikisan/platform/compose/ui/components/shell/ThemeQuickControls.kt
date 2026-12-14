package com.ravikisan.platform.compose.ui.components.shell

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.Palette
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.ravikisan.platform.compose.core.theme.ThemeIntensity
import com.ravikisan.platform.compose.core.theme.ThemeMode
import com.ravikisan.platform.compose.ui.theme.LocalRnPalette
import com.ravikisan.platform.compose.ui.theme.paletteForThemeMode

/**
 * Shared Theme Quick Controls:
 *  - Enable / Disable button (toggles colourful mixed theme ON vs classic web daylight Plain Mode OFF)
 *  - Light · Mid · Dark intensity selector chips
 *  - Horizontal swatch strip for selecting colour palettes and multi-colour mixes
 */
@Composable
fun ThemeQuickControls(
    themeMode: ThemeMode,
    themesEnabled: Boolean,
    themeIntensity: ThemeIntensity,
    onToggleThemesEnabled: () -> Unit,
    onSelectIntensity: (ThemeIntensity) -> Unit,
    onSelectTheme: (ThemeMode) -> Unit,
    modifier: Modifier = Modifier,
) {
    val colors = MaterialTheme.colorScheme
    val palette = LocalRnPalette.current
    val systemDark = isSystemInDarkTheme()

    Column(
        modifier = modifier.fillMaxWidth(),
        verticalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween,
        ) {
            // Enable / Disable custom theme button (keeps plain look when disabled)
            Row(
                modifier = Modifier
                    .clip(CircleShape)
                    .background(
                        if (themesEnabled) Brush.horizontalGradient(palette.pillGradient)
                        else Brush.horizontalGradient(listOf(colors.surfaceVariant, colors.surfaceVariant)),
                    )
                    .border(
                        1.dp,
                        if (themesEnabled) Color.White.copy(alpha = 0.25f) else colors.outline,
                        CircleShape,
                    )
                    .clickable(onClick = onToggleThemesEnabled)
                    .padding(horizontal = 10.dp, vertical = 5.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(5.dp),
            ) {
                Icon(
                    imageVector = Icons.Filled.Palette,
                    contentDescription = null,
                    tint = if (themesEnabled) Color.White else colors.onSurfaceVariant,
                    modifier = Modifier.size(13.dp),
                )
                Text(
                    text = if (themesEnabled) "Theme: ON" else "Plain Mode",
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.Bold,
                    color = if (themesEnabled) Color.White else colors.onSurface,
                )
            }

            // Light · Mid · Dark intensity chips
            Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                ThemeIntensity.values().forEach { level ->
                    val selected = themesEnabled && themeIntensity == level
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(8.dp))
                            .background(
                                when {
                                    selected -> colors.primary
                                    themesEnabled -> colors.surfaceVariant.copy(alpha = 0.7f)
                                    else -> colors.surfaceVariant.copy(alpha = 0.35f)
                                },
                            )
                            .border(
                                1.dp,
                                if (selected) colors.primary else colors.outlineVariant,
                                RoundedCornerShape(8.dp),
                            )
                            .clickable {
                                if (!themesEnabled) onToggleThemesEnabled()
                                onSelectIntensity(level)
                            }
                            .padding(horizontal = 8.dp, vertical = 4.dp),
                    ) {
                        Text(
                            text = level.displayLabel,
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium,
                            color = when {
                                selected -> colors.onPrimary
                                themesEnabled -> colors.onSurface
                                else -> colors.onSurfaceVariant.copy(alpha = 0.65f)
                            },
                        )
                    }
                }
            }
        }

        Row(
            modifier = Modifier
                .fillMaxWidth()
                .horizontalScroll(rememberScrollState()),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            ThemeMode.values().forEach { candidate ->
                val selected = themesEnabled && candidate == themeMode
                val swatch = paletteForThemeMode(candidate, systemDark).swatch
                Row(
                    modifier = Modifier
                        .clip(CircleShape)
                        .background(if (selected) colors.primaryContainer else colors.surfaceVariant.copy(alpha = 0.45f))
                        .border(
                            width = if (selected) 1.5.dp else 1.dp,
                            color = if (selected) colors.primary else colors.outlineVariant,
                            shape = CircleShape,
                        )
                        .clickable {
                            if (!themesEnabled) onToggleThemesEnabled()
                            onSelectTheme(candidate)
                        }
                        .padding(horizontal = 10.dp, vertical = 5.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Box(
                        modifier = Modifier
                            .size(12.dp)
                            .clip(CircleShape)
                            .background(Brush.linearGradient(swatch))
                            .border(1.dp, Color.White.copy(alpha = 0.5f), CircleShape),
                    )
                    Spacer(Modifier.width(6.dp))
                    Text(
                        text = candidate.displayLabel,
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium,
                        color = if (selected) colors.onPrimaryContainer else colors.onSurface,
                    )
                }
            }
        }
    }
}

/**
 * Dropdown menu body shared by [AppHeader] (and formerly the auth screens'
 * AuthThemePill, removed 2026-12-14 — theme picking lives in Settings) so users can
 * toggle Theme ON vs Plain Mode, pick Light / Mid / Dark intensity, and choose
 * any colour / mix palette from the top bar.
 */
@Composable
fun ThemeMenuContent(
    themeMode: ThemeMode,
    themesEnabled: Boolean,
    themeIntensity: ThemeIntensity,
    onToggleThemesEnabled: () -> Unit,
    onSelectIntensity: (ThemeIntensity) -> Unit,
    onSelectTheme: (ThemeMode) -> Unit,
    onDismiss: () -> Unit,
) {
    val colors = MaterialTheme.colorScheme
    val systemDark = isSystemInDarkTheme()
    val palette = LocalRnPalette.current

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 12.dp, vertical = 8.dp),
        verticalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(10.dp))
                .background(
                    if (themesEnabled) Brush.horizontalGradient(palette.pillGradient)
                    else Brush.horizontalGradient(listOf(colors.surfaceVariant, colors.surfaceVariant)),
                )
                .clickable(onClick = onToggleThemesEnabled)
                .padding(horizontal = 12.dp, vertical = 8.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween,
        ) {
            Text(
                text = if (themesEnabled) "Custom Theme: ON" else "Plain Theme: ON",
                style = MaterialTheme.typography.labelMedium,
                fontWeight = FontWeight.Bold,
                color = if (themesEnabled) Color.White else colors.onSurface,
            )
            Text(
                text = if (themesEnabled) "Tap for Plain" else "Enable Color",
                style = MaterialTheme.typography.labelSmall,
                color = if (themesEnabled) Color.White.copy(alpha = 0.85f) else colors.primary,
                fontWeight = FontWeight.SemiBold,
            )
        }

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(6.dp),
        ) {
            ThemeIntensity.values().forEach { level ->
                val selected = themesEnabled && themeIntensity == level
                Box(
                    modifier = Modifier
                        .weight(1f)
                        .clip(RoundedCornerShape(8.dp))
                        .background(
                            if (selected) colors.primary
                            else colors.surfaceVariant.copy(alpha = 0.65f),
                        )
                        .border(
                            1.dp,
                            if (selected) colors.primary else colors.outlineVariant,
                            RoundedCornerShape(8.dp),
                        )
                        .clickable {
                            if (!themesEnabled) onToggleThemesEnabled()
                            onSelectIntensity(level)
                        }
                        .padding(vertical = 6.dp),
                    contentAlignment = Alignment.Center,
                ) {
                    Text(
                        text = level.displayLabel,
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium,
                        color = if (selected) colors.onPrimary else colors.onSurface,
                    )
                }
            }
        }
    }

    HorizontalDivider(color = colors.outlineVariant)

    ThemeMode.values().forEach { mode ->
        val swatch = paletteForThemeMode(mode, systemDark).swatch
        val selected = themesEnabled && mode == themeMode
        DropdownMenuItem(
            text = {
                Text(
                    text = mode.displayLabel,
                    style = MaterialTheme.typography.bodySmall,
                    fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium,
                    color = colors.onSurface,
                )
            },
            leadingIcon = {
                Box(
                    modifier = Modifier
                        .size(15.dp)
                        .clip(CircleShape)
                        .background(Brush.linearGradient(swatch))
                        .border(1.dp, colors.outlineVariant, CircleShape),
                )
            },
            trailingIcon = if (selected) {
                {
                    Icon(
                        imageVector = Icons.Filled.Check,
                        contentDescription = null,
                        tint = colors.primary,
                        modifier = Modifier.size(16.dp),
                    )
                }
            } else {
                null
            },
            onClick = {
                if (!themesEnabled) onToggleThemesEnabled()
                onSelectTheme(mode)
                onDismiss()
            },
        )
    }
}
