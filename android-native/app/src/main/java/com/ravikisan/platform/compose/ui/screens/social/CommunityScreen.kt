package com.ravikisan.platform.compose.ui.screens.social

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Notifications
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp

/**
 * Community — CEE-only (owner directive 2026-12-08): the app community shows
 * ONLY the 200-mark CEE model-question templates from
 * `assets/cee_sets.json`. The general post feed (and its bot nature posts,
 * e.g. the terrace-field images) stays website-only, so the app surface is
 * a focused exam-preparation panel instead of a copy of the web feed.
 *
 * Notifications stay: the header entry opens the in-app notification feed.
 */
@Composable
fun CommunityScreen(
    unreadCount: Int = 0,
    onOpenNotifications: () -> Unit = {},
    onOpenCeeSet: (CeeSetEntry) -> Unit = {},
) {
    // App-unique: 200-mark CEE set templates from bundled assets (data-driven,
    // one card template for every set). Empty assets simply hide the section.
    val context = LocalContext.current
    val ceeSets = remember { loadCeeSets(context) }

    Column(Modifier.fillMaxSize()) {
        Row(
            modifier = Modifier.fillMaxWidth().padding(start = 16.dp, end = 4.dp, top = 12.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Column(Modifier.weight(1f)) {
                Text("Community", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                Text(
                    "CEE model questions",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
            IconButton(onClick = onOpenNotifications) {
                Box(contentAlignment = Alignment.TopEnd) {
                    Icon(
                        Icons.Filled.Notifications,
                        contentDescription = if (unreadCount > 0) "Notifications, $unreadCount new" else "Notifications",
                        tint = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                    if (unreadCount > 0) {
                        Box(
                            modifier = Modifier
                                .offset(x = 6.dp, y = (-4).dp)
                                .clip(CircleShape)
                                .background(MaterialTheme.colorScheme.primary)
                                .padding(horizontal = 4.dp, vertical = 1.dp),
                            contentAlignment = Alignment.Center,
                        ) {
                            Text(
                                text = if (unreadCount > 99) "99+" else unreadCount.toString(),
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.onPrimary,
                            )
                        }
                    }
                }
            }
        }
        Spacer(Modifier.height(4.dp))
        if (ceeSets.isNotEmpty()) {
            CeeSetsSection(sets = ceeSets, onOpen = onOpenCeeSet)
        } else {
            Column(Modifier.padding(32.dp)) {
                Text("No CEE sets are bundled yet.", style = MaterialTheme.typography.titleMedium)
                Text(
                    "Add a set to assets/cee_sets.json to list it here.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }
    }
}

