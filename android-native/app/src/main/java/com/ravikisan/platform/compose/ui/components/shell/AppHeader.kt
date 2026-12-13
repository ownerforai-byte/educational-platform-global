package com.ravikisan.platform.compose.ui.components.shell

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.Bookmark
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.DarkMode
import androidx.compose.material.icons.filled.ExpandMore
import androidx.compose.material.icons.filled.LightMode
import androidx.compose.material.icons.filled.Menu
import androidx.compose.material.icons.filled.Notifications
import androidx.compose.material.icons.filled.Palette
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.School
import androidx.compose.material.icons.filled.Science
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.Toll
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ravikisan.platform.compose.core.theme.ThemeIntensity
import com.ravikisan.platform.compose.core.theme.ThemeMode
import com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel
import com.ravikisan.platform.compose.ui.theme.LocalRnPalette
import com.ravikisan.platform.compose.ui.theme.RnAccent
import com.ravikisan.platform.compose.ui.theme.RnShapes
import com.ravikisan.platform.compose.ui.theme.tabular

/**
 * THE APP HEADER — port of `frontend/components/layout/app-shell.tsx`
 * `<header>` plus the header items it composes:
 *
 *   app-shell.tsx header      → brand mark + title, global search entry,
 *                               notification bell, credit badge, user menu;
 *   global-search.tsx         → the full-width search row under the brand row
 *                               (the web renders it as header row 2 on phones);
 *   notification-bell.tsx     → bell with the unread badge, hidden at zero;
 *   credit-badge.tsx          → amber spark pill, hidden for guests/owners;
 *   user-nav.tsx              → avatar menu (name, email, tier chip, credits,
 *                               profile / wallet / progress / bookmarks / out;
 *                               "Sign in" button for guests).
 *
 * Sizes follow the web: 48dp min row, 32dp bordered icon buttons
 * (`h-8 w-8 rounded-xl`), 28dp brand tile, 24dp avatar, 16dp border dividers.
 */
@Composable
fun AppHeader(
    state: AppShellUiState,
    onOpenHome: () -> Unit,
    onOpenSearch: () -> Unit,
    onOpenCredits: () -> Unit,
    onOpenProfile: () -> Unit,
    onOpenProgress: () -> Unit,
    onOpenBookmarks: () -> Unit,
    onOpenSettings: () -> Unit,
    onSignIn: () -> Unit,
    onOpenPeriodicTable: () -> Unit = {},
    onOpenDrawer: () -> Unit = {},
    canNavigateBack: Boolean = false,
    onNavigateBack: () -> Unit = {},
    themeMode: ThemeMode = ThemeMode.SYSTEM,
    themesEnabled: Boolean = true,
    themeIntensity: ThemeIntensity = ThemeIntensity.MID,
    onToggleThemesEnabled: (() -> Unit)? = null,
    onSelectIntensity: ((ThemeIntensity) -> Unit)? = null,
    onSelectTheme: ((ThemeMode) -> Unit)? = null,
    onToggleTheme: () -> Unit = {},
    // Null until the shell route is wired (RnNavHost), so an unwired header
    // never renders a bell that does nothing.
    onOpenNotifications: (() -> Unit)? = null,
    showExpandedSearchRow: Boolean = true,
    modifier: Modifier = Modifier,
) {
    val colors = MaterialTheme.colorScheme
    val palette = LocalRnPalette.current
    val showSearchRow = showExpandedSearchRow &&
        (state.user != null || state.access.rank >= StudyAccessLevel.PLUS.rank)
    var themeMenuOpen by remember { mutableStateOf(false) }

    Surface(
        color = colors.surfaceContainerLowest.copy(alpha = if (palette.isDarkCanvas) 0.72f else 0.92f),
        contentColor = colors.onBackground,
        modifier = modifier.fillMaxWidth(),
    ) {
        Column(Modifier.statusBarsPadding()) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .heightIn(min = 50.dp)
                    .padding(horizontal = 12.dp, vertical = 6.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                if (canNavigateBack) {
                    IconActionButton(Icons.AutoMirrored.Filled.ArrowBack, "Back", onNavigateBack)
                    Spacer(Modifier.width(6.dp))
                }
                IconActionButton(Icons.Filled.Menu, "Open navigation menu", onOpenDrawer)
                Spacer(Modifier.width(8.dp))
                BrandMark(
                    onClick = onOpenHome,
                    modifier = Modifier.weight(1f, fill = false),
                )

                Spacer(Modifier.weight(1f))

                // Universal clock - the exact time at the device's place.
                HeaderClock()
                Spacer(Modifier.width(6.dp))

                if (!showSearchRow) {
                    IconActionButton(Icons.Filled.Search, "Search the platform", onOpenSearch)
                    Spacer(Modifier.width(6.dp))
                }
                // Web `notification-bell.tsx`: signed-in only, badge hidden at
                // zero — the same `unreadCount` the app shell already fetches.
                if (onOpenNotifications != null && state.user != null) {
                    val openNotifications = onOpenNotifications
                    NotificationBell(
                        unreadCount = state.unreadCount,
                        onClick = openNotifications,
                    )
                    Spacer(Modifier.width(6.dp))
                }
                Box {
                    IconActionButton(
                        icon = Icons.Filled.Palette,
                        label = "Choose theme",
                        onClick = {
                            if (onSelectTheme != null) themeMenuOpen = true else onToggleTheme()
                        },
                    )
                    DropdownMenu(
                        expanded = themeMenuOpen,
                        onDismissRequest = { themeMenuOpen = false },
                        modifier = Modifier.width(248.dp),
                    ) {
                        ThemeMenuContent(
                            themeMode = themeMode,
                            themesEnabled = themesEnabled,
                            themeIntensity = themeIntensity,
                            onToggleThemesEnabled = { onToggleThemesEnabled?.invoke() },
                            onSelectIntensity = { intensity -> onSelectIntensity?.invoke(intensity) },
                            onSelectTheme = { mode -> onSelectTheme?.invoke(mode) },
                            onDismiss = { themeMenuOpen = false },
                        )
                    }
                }
                // Sparks stay a background process: the balance is still fetched
                // (AppShellViewModel), but no spark pill is shown on screen.
                Spacer(Modifier.width(6.dp))
                Box(
                    Modifier
                        .width(1.dp)
                        .height(16.dp)
                        .background(colors.outline.copy(alpha = 0.6f)),
                )
                Spacer(Modifier.width(6.dp))
                UserMenu(
                    state = state,
                    onOpenProfile = onOpenProfile,
                    onOpenCredits = onOpenCredits,
                    onOpenProgress = onOpenProgress,
                    onOpenBookmarks = onOpenBookmarks,
                    onOpenSettings = onOpenSettings,
                    onSignIn = onSignIn,
                )
            }

            // Header row 2 — the web's centered global search + CEE Periodic Table
            // pill (visible on top-level tabs when viewer has search on their rung or is signed in).
            if (showSearchRow) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 12.dp)
                        .padding(bottom = 8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    SearchEntry(
                        onClick = onOpenSearch,
                        modifier = Modifier.weight(1f),
                    )
                    if (state.user != null) {
                        PeriodicTableCeePill(onClick = onOpenPeriodicTable)
                    }
                }
            }

            HorizontalDivider(color = palette.cardBorder)
        }
    }
}

/** Web brand: 28dp gradient tile with "R" + platform name (opens home). */
@Composable
private fun BrandMark(
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val colors = MaterialTheme.colorScheme
    Row(
        verticalAlignment = Alignment.CenterVertically,
        modifier = modifier
            .clip(RnShapes.lg)
            .clickable(onClick = onClick)
            .padding(horizontal = 4.dp, vertical = 4.dp),
    ) {
        val palette = LocalRnPalette.current
        Box(
            modifier = Modifier
                .size(28.dp)
                .clip(RnShapes.md)
                .background(Brush.linearGradient(palette.pillGradient))
                .border(1.dp, palette.cardBorder, RnShapes.md),
            contentAlignment = Alignment.Center,
        ) {
            Text(
                text = "R",
                style = MaterialTheme.typography.titleSmall.copy(
                    fontWeight = FontWeight.ExtraBold,
                    fontSize = 14.sp,
                ),
                color = Color.White,
            )
        }
        Spacer(Modifier.width(8.dp))
        Text(
            text = "verner",
            style = MaterialTheme.typography.titleSmall.copy(
                fontWeight = FontWeight.SemiBold,
                fontSize = 14.sp,
                letterSpacing = (-0.25).sp,
            ),
            color = colors.onBackground,
            // Lowercase and single-line: the brand must never break into a
            // vertical letter stack when the header runs out of width.
            maxLines = 1,
            softWrap = false,
        )
    }
}

/** Web `h-8 w-8 rounded-xl border border-border/80 bg-card` icon button. */
@Composable
private fun IconActionButton(icon: ImageVector, label: String, onClick: () -> Unit) {
    val colors = MaterialTheme.colorScheme
    val palette = LocalRnPalette.current
    Box(
        modifier = Modifier
            .size(32.dp)
            .clip(RnShapes.lg)
            .background(palette.cardFill)
            .border(1.dp, palette.cardBorder, RnShapes.lg)
            .clickable(onClick = onClick),
        contentAlignment = Alignment.Center,
    ) {
        Icon(
            imageVector = icon,
            contentDescription = label,
            tint = colors.onSurface,
            modifier = Modifier.size(16.dp),
        )
    }
}

/** Web `notification-bell.tsx` — bell with the unread badge, hidden at zero. */
@Composable
private fun NotificationBell(unreadCount: Int, onClick: () -> Unit) {
    val colors = MaterialTheme.colorScheme
    Box {
        IconActionButton(Icons.Filled.Notifications, "Notifications", onClick)
        if (unreadCount > 0) {
            val count = if (unreadCount > 9) "9+" else unreadCount.toString()
            Box(
                modifier = Modifier
                    .align(Alignment.TopEnd)
                    .offset(x = 4.dp, y = (-4).dp)
                    .clip(CircleShape)
                    .background(colors.error)
                    .padding(horizontal = 4.dp, vertical = 1.dp),
                contentAlignment = Alignment.Center,
            ) {
                Text(
                    text = count,
                    style = MaterialTheme.typography.labelSmall.copy(
                        fontSize = 9.sp,
                        fontWeight = FontWeight.ExtraBold,
                    ),
                    color = colors.onError,
                    maxLines = 1,
                )
            }
        }
    }
}

/** Web `global-search.tsx` entry — read-only field that opens `/search`. */
@Composable
private fun SearchEntry(
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val colors = MaterialTheme.colorScheme
    val palette = LocalRnPalette.current
    Row(
        verticalAlignment = Alignment.CenterVertically,
        modifier = modifier
            .heightIn(min = 40.dp)
            .clip(RnShapes.lg)
            .background(palette.cardFill)
            .border(1.dp, palette.cardBorder, RnShapes.lg)
            .clickable(onClick = onClick)
            .padding(horizontal = 12.dp),
    ) {
        Icon(
            imageVector = Icons.Filled.Search,
            contentDescription = null,
            tint = colors.onSurfaceVariant,
            modifier = Modifier.size(16.dp),
        )
        Spacer(Modifier.width(8.dp))
        Text(
            text = "Search units, topics, notes…",
            style = MaterialTheme.typography.bodySmall,
            color = colors.onSurfaceVariant.copy(alpha = 0.8f),
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
        )
    }
}

/** Web header `Periodic Table CEE` pill (`app-shell.tsx` lines 146-155). */
@Composable
private fun PeriodicTableCeePill(onClick: () -> Unit) {
    val colors = MaterialTheme.colorScheme
    val palette = LocalRnPalette.current
    Row(
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(6.dp),
        modifier = Modifier
            .heightIn(min = 40.dp)
            .clip(RnShapes.lg)
            .background(palette.cardFill)
            .border(1.dp, palette.cardBorder, RnShapes.lg)
            .clickable(onClick = onClick)
            .padding(horizontal = 10.dp),
    ) {
        Icon(
            imageVector = Icons.Filled.Science,
            contentDescription = "Periodic table and CEE chemistry question bank",
            tint = colors.onSurface,
            modifier = Modifier.size(15.dp),
        )
        Box(
            modifier = Modifier
                .clip(RnShapes.xs)
                .background(colors.primaryContainer)
                .padding(horizontal = 6.dp, vertical = 3.dp),
            contentAlignment = Alignment.Center,
        ) {
            Text(
                text = "CEE",
                style = MaterialTheme.typography.labelSmall.copy(
                    fontSize = 9.sp,
                    fontWeight = FontWeight.ExtraBold,
                    letterSpacing = 0.4.sp,
                ),
                color = colors.onPrimaryContainer,
            )
        }
    }
}

/** Web `user-nav.tsx` — avatar menu, or the "Sign in" pill for guests. */
@Composable
private fun UserMenu(
    state: AppShellUiState,
    onOpenProfile: () -> Unit,
    onOpenCredits: () -> Unit,
    onOpenProgress: () -> Unit,
    onOpenBookmarks: () -> Unit,
    onOpenSettings: () -> Unit,
    onSignIn: () -> Unit,
) {
    val colors = MaterialTheme.colorScheme
    val user = state.user
    var open by remember { mutableStateOf(false) }

    if (user == null) {
        Box(
            modifier = Modifier
                .heightIn(min = 32.dp)
                .clip(RnShapes.lg)
                .background(colors.primary)
                .clickable(onClick = onSignIn)
                .padding(horizontal = 12.dp, vertical = 6.dp),
            contentAlignment = Alignment.Center,
        ) {
            Text(
                text = "Sign in",
                style = MaterialTheme.typography.labelLarge,
                color = colors.onPrimary,
            )
        }
        return
    }

    val displayName = user.fullName?.takeIf { it.isNotBlank() }
        ?: user.email?.substringBefore('@')
        ?: "User"
    val initials = displayName
        .split(' ')
        .mapNotNull { part -> part.firstOrNull()?.toString() }
        .joinToString("")
        .take(2)
        .uppercase()

    Box {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(6.dp),
            modifier = Modifier
                .clip(RnShapes.xl)
                .background(colors.surface)
                .border(1.dp, colors.outline.copy(alpha = 0.8f), RnShapes.xl)
                .clickable { open = true }
                .padding(start = 6.dp, end = 8.dp, top = 4.dp, bottom = 4.dp),
        ) {
            Box(
                modifier = Modifier
                    .size(24.dp)
                    .clip(CircleShape)
                    .background(colors.primary.copy(alpha = 0.2f))
                    .border(1.dp, colors.primary.copy(alpha = 0.4f), CircleShape),
                contentAlignment = Alignment.Center,
            ) {
                Text(
                    text = initials,
                    style = MaterialTheme.typography.labelSmall,
                    color = colors.primary,
                )
            }
            Icon(
                imageVector = Icons.Filled.ExpandMore,
                contentDescription = "User profile menu",
                tint = colors.onSurfaceVariant,
                modifier = Modifier.size(14.dp),
            )
        }

        DropdownMenu(
            expanded = open,
            onDismissRequest = { open = false },
            modifier = Modifier.width(232.dp),
        ) {
            Column(Modifier.padding(horizontal = 8.dp, vertical = 4.dp)) {
                Text(
                    text = displayName,
                    style = MaterialTheme.typography.titleSmall,
                    color = colors.onSurface,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
                Text(
                    text = user.email.orEmpty(),
                    style = MaterialTheme.typography.bodySmall,
                    color = colors.onSurfaceVariant,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
                Spacer(Modifier.height(6.dp))
                TierChip(label = "${accessLabel(state.access)} Tier")
            }
            HorizontalDivider(color = colors.outline.copy(alpha = 0.5f))
            MenuItem(Icons.Filled.Person, "My Profile", colors.primary) { open = false; onOpenProfile() }
            MenuItem(Icons.Filled.Toll, "Spark Wallet", colors.primary) { open = false; onOpenCredits() }
            MenuItem(Icons.Filled.School, "Learning Progress", RnAccent.emerald) { open = false; onOpenProgress() }
            MenuItem(Icons.Filled.Bookmark, "Saved Bookmarks", RnAccent.blue) { open = false; onOpenBookmarks() }
            MenuItem(Icons.Filled.Settings, "Settings", colors.onSurfaceVariant) { open = false; onOpenSettings() }
        }
    }
}

/** Web tier chip in the menu header (`ACCESS_LABELS[tier]` + icon). */
@Composable
private fun TierChip(label: String) {
    val colors = MaterialTheme.colorScheme
    Text(
        text = label,
        style = MaterialTheme.typography.labelSmall,
        color = colors.primary,
        modifier = Modifier
            .clip(RnShapes.xs)
            .background(colors.primary.copy(alpha = 0.15f))
            .padding(horizontal = 6.dp, vertical = 2.dp),
    )
}

/** One dropdown row: icon + label, tinted like the website menu. */
@Composable
private fun MenuItem(
    icon: ImageVector,
    label: String,
    tint: Color,
    onClick: () -> Unit,
) {
    val colors = MaterialTheme.colorScheme
    Row(
        verticalAlignment = Alignment.CenterVertically,
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick)
            .padding(horizontal = 16.dp, vertical = 10.dp),
    ) {
        Icon(icon, contentDescription = null, tint = tint, modifier = Modifier.size(16.dp))
        Spacer(Modifier.width(10.dp))
        Text(
            text = label,
            style = MaterialTheme.typography.labelLarge,
            color = colors.onSurface,
        )
    }
}
