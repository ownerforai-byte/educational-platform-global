package com.ravikisan.platform.compose.ui.screens.social

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.automirrored.filled.MenuBook
import androidx.compose.material.icons.filled.Bookmark
import androidx.compose.material.icons.filled.Help
import androidx.compose.material.icons.filled.Insights
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Notifications
import androidx.compose.material.icons.filled.Quiz
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.SupportAgent
import androidx.compose.material.icons.filled.Verified
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedCard
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ravikisan.platform.compose.navigation.Routes

/**
 * Help & Support hub — the study-facing tabs added alongside the existing
 * Help / Contact us / My tickets surfaces (nothing removed).
 *
 * Overview   one-glance state + the four things students actually need
 * Progress   where study figures live (progress, report card, history)
 * Saved      bookmarks, personal notes and downloads in one place
 * More       account, plans, notices, legal
 *
 * Every tab is a launcher surface: it routes into the screen that owns the
 * data, so no state is duplicated and nothing here can drift from the source.
 */

/** Shared row: fixed height so every row in a list lines up exactly. */
@Composable
private fun HubRow(
    icon: ImageVector,
    title: String,
    subtitle: String,
    tint: Color,
    onClick: () -> Unit,
) {
    OutlinedCard(
        onClick = onClick,
        modifier = Modifier.fillMaxWidth().heightIn(min = 68.dp),
        shape = RoundedCornerShape(16.dp),
    ) {
        Row(
            modifier = Modifier.fillMaxWidth().padding(horizontal = 14.dp, vertical = 12.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Box(
                modifier = Modifier
                    .size(40.dp)
                    .background(tint.copy(alpha = 0.14f), RoundedCornerShape(12.dp)),
                contentAlignment = Alignment.Center,
            ) {
                Icon(icon, contentDescription = null, tint = tint, modifier = Modifier.size(21.dp))
            }
            Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                Text(title, fontSize = 14.5.sp, fontWeight = FontWeight.Bold, maxLines = 1)
                Text(
                    subtitle,
                    fontSize = 12.sp,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    maxLines = 2,
                    lineHeight = 16.sp,
                )
            }
            Icon(
                Icons.AutoMirrored.Filled.ArrowForward,
                contentDescription = null,
                tint = MaterialTheme.colorScheme.onSurfaceVariant,
                modifier = Modifier.size(18.dp),
            )
        }
    }
}

/** Section label shared by every tab, so all lists read the same way. */
@Composable
private fun HubSection(title: String) {
    Text(
        title.uppercase(),
        modifier = Modifier.padding(start = 4.dp, top = 4.dp),
        fontSize = 11.sp,
        fontWeight = FontWeight.Bold,
        letterSpacing = 0.8.sp,
        color = MaterialTheme.colorScheme.primary,
    )
}

/** Three equal tiles — same height and width, numbers optional. */
@Composable
private fun HubStatTile(value: String, label: String, tint: Color, modifier: Modifier = Modifier) {
    Surface(
        modifier = modifier.height(72.dp),
        shape = RoundedCornerShape(16.dp),
        color = tint.copy(alpha = 0.10f),
    ) {
        Column(
            modifier = Modifier.fillMaxWidth().padding(12.dp),
            verticalArrangement = Arrangement.Center,
        ) {
            Text(value, fontSize = 18.sp, fontWeight = FontWeight.ExtraBold, color = tint, maxLines = 1)
            Spacer(Modifier.height(2.dp))
            Text(
                label,
                fontSize = 11.5.sp,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                maxLines = 2,
                lineHeight = 14.sp,
            )
        }
    }
}

/**
 * Overview — the landing tab. A status card, three equal stat tiles, then the
 * actions students open this hub for. Every row routes to the screen that owns
 * the data; nothing here holds or invents a figure.
 */
@Composable
fun SupportOverviewTab(
    onNavigateRoute: (String) -> Unit,
    onOpenTickets: () -> Unit,
) {
    val teal = Color(0xFF0B6986)
    val emerald = Color(0xFF0B7F54)
    val violet = Color(0xFF6D28D9)
    LazyColumn(
        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 14.dp),
        verticalArrangement = Arrangement.spacedBy(11.dp),
    ) {
        item {
            Surface(shape = RoundedCornerShape(18.dp), color = teal) {
                Column(
                    modifier = Modifier.fillMaxWidth().padding(18.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    Icon(
                        Icons.Filled.SupportAgent, contentDescription = null,
                        tint = Color.White, modifier = Modifier.size(26.dp),
                    )
                    Text("Help & Support", fontSize = 18.sp, fontWeight = FontWeight.Bold, color = Color.White)
                    Text(
                        "Find an answer, track a ticket, or reach the team. Your study figures live in Progress.",
                        fontSize = 12.5.sp, lineHeight = 17.sp, color = Color.White.copy(alpha = 0.88f),
                    )
                }
            }
        }
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                HubStatTile("24/7", "Help centre", teal, Modifier.weight(1f))
                HubStatTile("2", "Channels", emerald, Modifier.weight(1f))
                HubStatTile("Live", "Tracking", violet, Modifier.weight(1f))
            }
        }

        item { HubSection("Get help") }
        item {
            HubRow(
                Icons.Filled.Help, "Help centre",
                "Answers on accounts, access, sparks and study features.",
                teal,
            ) { onNavigateRoute(Routes.HELP) }
        }
        item {
            HubRow(
                Icons.Filled.SupportAgent, "Contact us",
                "Open a ticket with every detail the team needs.",
                emerald,
            ) { onNavigateRoute(Routes.CONTACT) }
        }
        item {
            HubRow(
                Icons.Filled.Verified, "My tickets",
                "Follow a ticket you opened, reply to it, then close it.",
                violet,
            ) { onOpenTickets() }
        }

        item { HubSection("Study") }
        item {
            HubRow(
                Icons.Filled.Insights, "Progress",
                "Chapters completed, subject mastery and study streak.",
                teal,
            ) { onNavigateRoute(Routes.PROGRESS) }
        }
        item {
            HubRow(
                Icons.Filled.Bookmark, "Saved",
                "Bookmarks, personal notes and offline downloads.",
                emerald,
            ) { onNavigateRoute(Routes.BOOKMARKS) }
        }
        item { Spacer(Modifier.height(4.dp)) }
    }
}
/** Progress — every study-record surface, each row live. */
@Composable
fun SupportProgressTab(onNavigateRoute: (String) -> Unit) {
    val teal = Color(0xFF0B6986)
    val amber = Color(0xFF986206)
    val violet = Color(0xFF6D28D9)
    LazyColumn(
        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 14.dp),
        verticalArrangement = Arrangement.spacedBy(11.dp),
    ) {
        item { HubSection("Your study record") }
        item {
            HubRow(
                Icons.Filled.Insights, "Progress overview",
                "Chapters completed, subject mastery and the study streak.",
                teal,
            ) { onNavigateRoute(Routes.PROGRESS) }
        }
        item {
            HubRow(
                Icons.AutoMirrored.Filled.MenuBook, "Report card",
                "Term by term results and the marks recorded per subject.",
                amber,
            ) { onNavigateRoute(Routes.REPORT_CARD) }
        }
        item {
            HubRow(
                Icons.Filled.Quiz, "Practice history",
                "Every quiz you completed, with answers and explanations.",
                violet,
            ) { onNavigateRoute(Routes.PRACTICE_HISTORY) }
        }
        item { Spacer(Modifier.height(4.dp)) }
    }
}

/** Saved — bookmarks, notes and downloads in one place. */
@Composable
fun SupportSavedTab(onNavigateRoute: (String) -> Unit) {
    val emerald = Color(0xFF0B7F54)
    val teal = Color(0xFF0B6986)
    val amber = Color(0xFF986206)
    LazyColumn(
        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 14.dp),
        verticalArrangement = Arrangement.spacedBy(11.dp),
    ) {
        item { HubSection("Saved for later") }
        item {
            HubRow(
                Icons.Filled.Bookmark, "Bookmarks",
                "Topics and questions you saved while studying.",
                emerald,
            ) { onNavigateRoute(Routes.BOOKMARKS) }
        }
        item {
            HubRow(
                Icons.AutoMirrored.Filled.MenuBook, "My notes",
                "Private notes you wrote inside the reader.",
                teal,
            ) { onNavigateRoute(Routes.MY_NOTES) }
        }
        item {
            HubRow(
                Icons.Filled.Lock, "Downloads",
                "Chapters saved on this device for offline study.",
                amber,
            ) { onNavigateRoute(Routes.DOWNLOADS) }
        }
        item { Spacer(Modifier.height(4.dp)) }
    }
}

/** More — account, notifications and the reference pages. */
@Composable
fun SupportMoreTab(onNavigateRoute: (String) -> Unit) {
    val teal = Color(0xFF0B6986)
    val violet = Color(0xFF6D28D9)
    val amber = Color(0xFF986206)
    LazyColumn(
        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 14.dp),
        verticalArrangement = Arrangement.spacedBy(11.dp),
    ) {
        item { HubSection("Account") }
        item {
            HubRow(
                Icons.Filled.Settings, "Settings",
                "Study goals, notifications, sound and storage.",
                teal,
            ) { onNavigateRoute(Routes.SETTINGS) }
        }
        item {
            HubRow(
                Icons.Filled.Notifications, "Notifications",
                "Achievements, reminders and platform announcements.",
                violet,
            ) { onNavigateRoute(Routes.NOTIFICATIONS) }
        }
        item { HubSection("Reference") }
        item {
            HubRow(
                Icons.Filled.Verified, "Official sources",
                "Where every fact and figure on the platform comes from.",
                amber,
            ) { onNavigateRoute(Routes.OFFICIAL_SOURCES) }
        }
        item {
            HubRow(
                Icons.Filled.SupportAgent, "Status",
                "Live platform health and scheduled maintenance.",
                teal,
            ) { onNavigateRoute(Routes.STATUS) }
        }
        item { Spacer(Modifier.height(4.dp)) }
    }
}


