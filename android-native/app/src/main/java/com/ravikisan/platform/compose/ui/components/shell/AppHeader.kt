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
import androidx.compose.material.icons.filled.ExpandMore
import androidx.compose.material.icons.filled.LightMode
import androidx.compose.material.icons.filled.Menu
import androidx.compose.material.icons.filled.Notifications
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.School
import androidx.compose.material.icons.filled.Science
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.Star
import androidx.compose.material.icons.filled.Toll
import androidx.compose.material3.DropdownMenu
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
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalDensity
import com.ravikisan.platform.compose.core.i18n.LocalStrings
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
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
    onOpenDirectory: () -> Unit = {},
    onOpenSettings: () -> Unit,
    onSignIn: () -> Unit,
    onOpenController: () -> Unit = {},
    onOpenOwner: () -> Unit = {},
    onOpenPeriodicTable: () -> Unit = {},
    canNavigateBack: Boolean = false,
    onNavigateBack: () -> Unit = {},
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

    Surface(
        color = colors.surface,
        contentColor = colors.onBackground,
        modifier = modifier.fillMaxWidth(),
    ) {
        Column(Modifier.statusBarsPadding()) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .heightIn(min = 50.dp)
                    .padding(horizontal = 8.dp, vertical = 4.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                if (canNavigateBack) {
                    IconActionButton(Icons.AutoMirrored.Filled.ArrowBack, LocalStrings.current.back, onNavigateBack)
                }
                // Navigation lives in Settings now; the header keeps only the brand.
                BrandMark(
                    onClick = onOpenHome,
                    modifier = Modifier.weight(1f),
                )

                if (LocalConfiguration.current.screenWidthDp >= 480 && LocalDensity.current.fontScale <= 1.2f) {
                    HeaderClock()
                    Spacer(Modifier.width(8.dp))
                }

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
                UserMenu(
                    state = state,
                    onOpenProfile = onOpenProfile,
                    onOpenCredits = onOpenCredits,
                    onOpenProgress = onOpenProgress,
                    onOpenBookmarks = onOpenBookmarks,
                    onOpenDirectory = onOpenDirectory,
                    onOpenSettings = onOpenSettings,
                    onSignIn = onSignIn,
                    onOpenController = onOpenController,
                    onOpenOwner = onOpenOwner,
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
                text = "V",
                style = MaterialTheme.typography.titleSmall.copy(
                    fontWeight = FontWeight.ExtraBold,
                    fontSize = 14.sp,
                ),
                color = Color.White,
            )
        }
        Spacer(Modifier.width(8.dp))
        Text(
            text = "Verner",
            style = MaterialTheme.typography.titleSmall.copy(
                fontWeight = FontWeight.SemiBold,
                fontSize = 14.sp,
                letterSpacing = (-0.25).sp,
            ),
            color = colors.onBackground,
            overflow = TextOverflow.Ellipsis,
            maxLines = 1,
            softWrap = false,
        )
    }
}

/** Web `h-8 w-8 rounded-xl border border-border/80 bg-card` icon button. */
@Composable
internal fun ReadingHeader(onBack: () -> Unit) {
    val colors = MaterialTheme.colorScheme
    Surface(color = colors.surface, shadowElevation = 1.dp) {
        Row(
            Modifier.fillMaxWidth().statusBarsPadding().padding(horizontal = 8.dp, vertical = 4.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            androidx.compose.material3.TextButton(onClick = onBack) {
                Icon(Icons.AutoMirrored.Filled.ArrowBack, null)
                Spacer(Modifier.width(8.dp))
                Text(LocalStrings.current.back)
            }
        }
    }
}

@Composable
private fun IconActionButton(icon: ImageVector, label: String, onClick: () -> Unit) {
    val colors = MaterialTheme.colorScheme
    Box(
        modifier = Modifier
            .size(48.dp)
            .clip(CircleShape)
            .clickable(role = androidx.compose.ui.semantics.Role.Button, onClick = onClick)
            .padding(4.dp)
            .background(colors.surfaceContainerHigh, CircleShape),
        contentAlignment = Alignment.Center,
    ) {
        Icon(
            imageVector = icon,
            contentDescription = label,
            tint = colors.onSurface,
            modifier = Modifier.size(22.dp),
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
                    .offset(x = (-2).dp, y = 2.dp)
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
    onOpenDirectory: () -> Unit = {},
    onOpenSettings: () -> Unit,
    onSignIn: () -> Unit,
    onOpenController: () -> Unit = {},
    onOpenOwner: () -> Unit = {},
) {
    val colors = MaterialTheme.colorScheme
    val user = state.user
    var open by remember { mutableStateOf(false) }

    if (user == null) {
        Box(
            modifier = Modifier
                .heightIn(min = 48.dp)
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
            }
            HorizontalDivider(color = colors.outline.copy(alpha = 0.5f))
            MenuItem(Icons.Filled.Person, "My Profile", colors.primary) { open = false; onOpenProfile() }
            MenuItem(Icons.Filled.Toll, "Spark Wallet", colors.primary) { open = false; onOpenCredits() }
            MenuItem(Icons.Filled.School, "Learning Progress", RnAccent.emerald) { open = false; onOpenProgress() }
            MenuItem(Icons.Filled.Bookmark, "Saved Bookmarks", RnAccent.blue) { open = false; onOpenBookmarks() }
            MenuItem(Icons.Filled.Menu, "All Study Tools & Directory", RnAccent.teal) { open = false; onOpenDirectory() }
            MenuItem(Icons.Filled.Settings, "Settings", colors.onSurfaceVariant) { open = false; onOpenSettings() }
            if (state.access == StudyAccessLevel.OWNER) {
                HorizontalDivider(color = colors.outline.copy(alpha = 0.5f))
                MenuItem(Icons.Filled.Settings, "Controller", RnAccent.violet) { open = false; onOpenController() }
                MenuItem(Icons.Filled.Star, "Owner Console", RnAccent.amber) { open = false; onOpenOwner() }
            }
        }
    }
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
