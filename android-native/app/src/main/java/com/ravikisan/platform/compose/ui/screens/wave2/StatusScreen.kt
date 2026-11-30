package com.ravikisan.platform.compose.ui.screens.wave2

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material.icons.filled.History
import androidx.compose.material.icons.filled.Info
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.WifiOff
import com.ravikisan.platform.compose.ui.icons.Bell
import com.ravikisan.platform.compose.ui.icons.MessagesSquare
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.ravikisan.platform.compose.ui.theme.RnShapes

/**
 * /status — Platform Status (`app/(app)/status/page.tsx`, parity plan §2 P5).
 *
 * PARITY NOTE: the website's own /status page is deliberately an honest
 * "no invented telemetry" surface — it states that live uptime signals are not
 * wired up yet and does NOT claim every service is operational. Parity means
 * MATCH that page, so this screen renders the same static, honest content
 * (service-information hero + quick checks + updates) and shows no fabricated
 * live health. Links mirror the web hrefs and fire [onNavigatePath]; the nav
 * host can wire them (see REPORT — RnNavHost should pass the callback).
 */
@Composable
fun StatusScreen(
    onGoHome: () -> Unit = {},
    onNavigatePath: (String) -> Unit = {},
) {
    LazyColumn(
        modifier = Modifier.fillMaxSize().padding(horizontal = 16.dp),
        contentPadding = PaddingValues(vertical = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            TextButton(
                onClick = onGoHome,
                contentPadding = PaddingValues(start = 4.dp),
            ) {
                Icon(Icons.Filled.ArrowBack, contentDescription = null, modifier = Modifier.size(18.dp))
                Spacer(Modifier.width(6.dp))
                Text("Back to Home", style = MaterialTheme.typography.labelLarge, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
        }

        // Hero — the web's "Platform status, without invented telemetry" card.
        item {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = MaterialTheme.shapes.large,
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant),
            ) {
                Column(Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                        modifier = Modifier
                            .clip(RnShapes.full)
                            .background(MaterialTheme.colorScheme.primaryContainer)
                            .padding(horizontal = 12.dp, vertical = 4.dp),
                    ) {
                        Icon(
                            Icons.Filled.Info,
                            contentDescription = null,
                            tint = MaterialTheme.colorScheme.primary,
                            modifier = Modifier.size(14.dp),
                        )
                        Text(
                            "Service information",
                            style = MaterialTheme.typography.labelMedium,
                            color = MaterialTheme.colorScheme.primary,
                            fontWeight = FontWeight.SemiBold,
                        )
                    }
                    Text(
                        "Platform status, without invented telemetry",
                        style = MaterialTheme.typography.headlineSmall,
                        fontWeight = FontWeight.Bold,
                    )
                    Text(
                        "Live uptime signals are not wired up yet, so this page does not claim that every " +
                            "service is operational. Use the checks below, then use the support paths if " +
                            "something still looks wrong.",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }
        }

        item {
            Text(
                "Quick checks",
                style = MaterialTheme.typography.headlineSmall,
                fontWeight = FontWeight.Bold,
            )
        }
        items(QUICK_CHECKS) { card -> StatusLinkCard(card, onNavigatePath) }

        item {
            Text(
                "Updates",
                style = MaterialTheme.typography.headlineSmall,
                fontWeight = FontWeight.Bold,
            )
        }
        items(UPDATES) { card -> StatusLinkCard(card, onNavigatePath) }
    }
}

private data class StatusLinkCard(
    val icon: ImageVector,
    val title: String,
    val body: String,
    val href: String,
    val linkLabel: String,
)

// Mirrors the web /status CHECKS + UPDATES arrays (app/(app)/status/page.tsx).
private val QUICK_CHECKS = listOf(
    StatusLinkCard(
        Icons.Filled.WifiOff,
        "Check your connection",
        "If a page looks empty, confirm the device is online, then read the offline guide for the limits of cached study material.",
        "/offline",
        "Offline guide",
    ),
    StatusLinkCard(
        Icons.Filled.Refresh,
        "Try a clean reload",
        "Refresh the route once. If it still fails, send feedback with the route path and what you expected to see.",
        "/feedback",
        "Send feedback",
    ),
    StatusLinkCard(
        Icons.Filled.History,
        "Check recent changes",
        "The changelog and announcements explain shipped changes, planned work and content updates.",
        "/changelog",
        "Open changelog",
    ),
)

private val UPDATES = listOf(
    StatusLinkCard(
        Icons.Filled.Bell,
        "Announcements",
        "Platform news and syllabus changes, newest first.",
        "/announcements",
        "View announcements",
    ),
    StatusLinkCard(
        Icons.Filled.MessagesSquare,
        "Feedback",
        "Report a bug, broken link or content error with the exact route.",
        "/feedback",
        "Report a problem",
    ),
    StatusLinkCard(
        Icons.Filled.History,
        "Notice board",
        "Account notices grouped by what they affect.",
        "/notice",
        "Open notices",
    ),
)

@Composable
private fun StatusLinkCard(card: StatusLinkCard, onNavigatePath: (String) -> Unit) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = MaterialTheme.shapes.large,
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
    ) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
            Icon(
                card.icon,
                contentDescription = null,
                tint = MaterialTheme.colorScheme.primary,
                modifier = Modifier.size(20.dp),
            )
            Text(card.title, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
            Text(
                card.body,
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            TextButton(
                onClick = { onNavigatePath(card.href) },
                contentPadding = PaddingValues(0.dp),
            ) {
                Text(card.linkLabel, style = MaterialTheme.typography.labelLarge, color = MaterialTheme.colorScheme.primary)
            }
        }
    }
}
