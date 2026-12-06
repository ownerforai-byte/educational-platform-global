package com.ravikisan.platform.compose.ui.screens.owner

import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Dashboard
import androidx.compose.material.icons.filled.MonitorHeart
import androidx.compose.material.icons.filled.People
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.Tune
import androidx.compose.material.icons.filled.WorkspacePremium
import androidx.compose.ui.graphics.vector.ImageVector
import com.ravikisan.platform.compose.ui.icons.Coins

/**
 * The owner rail registry — the native counterpart of the website's
 * `ownerItems` (frontend/lib/core/navigation.ts) plus the owner tools its
 * `/owner` layout links (users, credits, settings, sections) and the
 * `/controller` diagnostics page.
 *
 * Order matches the website: Console → Users → Sparks → Settings → Plans →
 * Approvals → Activity → Content → Tracking → Premium → Controller.
 */
data class OwnerRailItem(
    val id: String,
    val title: String,
    val description: String,
    val webHref: String,
    val icon: ImageVector,
    val primary: Boolean = false,
)

object OwnerRails {
    val items: List<OwnerRailItem> = listOf(
        OwnerRailItem(
            id = "owner-home",
            title = "Control home",
            description = "Overview, pending approvals and the console tools.",
            webHref = "/owner",
            icon = Icons.Filled.Dashboard,
            primary = true,
        ),
        OwnerRailItem(
            id = "owner-users",
            title = "User management",
            description = "Review accounts, grant tiers, adjust sparks.",
            webHref = "/owner/users",
            icon = Icons.Filled.People,
            primary = true,
        ),
        OwnerRailItem(
            id = "owner-credits",
            title = "Sparks",
            description = "Bulk spark grants and platform-wide adjustments.",
            webHref = "/owner/credits",
            icon = Icons.Filled.Coins,
        ),
        OwnerRailItem(
            id = "owner-settings",
            title = "Settings",
            description = "Platform toggles stored in the live database.",
            webHref = "/owner/settings",
            icon = Icons.Filled.Settings,
        ),
        OwnerRailItem(
            id = "owner-sections",
            title = "Plans & sections",
            description = "What each plan includes; change a section's rung.",
            webHref = "/owner/sections",
            icon = Icons.Filled.Tune,
        ),
        OwnerRailItem(
            id = "owner-premium",
            title = "Approvals",
            description = "Pending upgrade requests, approve or reject.",
            webHref = "/owner/premium",
            icon = Icons.Filled.WorkspacePremium,
        ),
        OwnerRailItem(
            id = "owner-activity",
            title = "Activity",
            description = "The credit audit trail across the platform.",
            webHref = "/owner/activity",
            icon = Icons.Filled.MonitorHeart,
        ),
        OwnerRailItem(
            id = "owner-content",
            title = "Content stats",
            webHref = "/owner/content",
            description = "Levels, classes, subjects, chapters, topics, resources.",
            icon = Icons.Filled.Dashboard,
        ),
        OwnerRailItem(
            id = "owner-tracking",
            title = "Tracking",
            description = "Per-user chat history and activity.",
            webHref = "/owner/tracking",
            icon = Icons.Filled.People,
        ),
        OwnerRailItem(
            id = "controller",
            title = "Controller",
            description = "System health and content diagnostics.",
            webHref = "/controller",
            icon = Icons.Filled.MonitorHeart,
        ),
    )
}
