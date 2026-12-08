package com.ravikisan.platform.compose.ui.screens.credits

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import com.ravikisan.platform.compose.ui.icons.BellRing
import com.ravikisan.platform.compose.ui.icons.Coins
import com.ravikisan.platform.compose.ui.icons.Crown
import com.ravikisan.platform.compose.ui.icons.ShieldCheck
import androidx.compose.material.icons.filled.TrendingDown
import androidx.compose.material.icons.filled.TrendingUp
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.material3.Button
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.em
import androidx.hilt.navigation.compose.hiltViewModel
import com.ravikisan.platform.compose.core.contract.CreditTransactionDto
import com.ravikisan.platform.compose.ui.components.chat.dashedBorder
import com.ravikisan.platform.compose.ui.screens.mynotes.AccessLevel
import com.ravikisan.platform.compose.ui.theme.RnAccent
import com.ravikisan.platform.compose.ui.theme.tabular

/**
 * /credits — "My Sparks", the native port of `app/(app)/credits/page.tsx`:
 * amber Coins title, the guest meter trio / signed-in metric trio with round
 * icon tiles, the Spark Cost & Access table with its status pills, the
 * gradient sign-in CTA, the amber pending-premium card, the dashed premium
 * card and the icon-tiled Spark History rows. Copy verbatim from the website.
 */
@Composable
fun CreditsScreen(
    viewModel: CreditsViewModel = hiltViewModel(),
    onOpenAuth: () -> Unit = {},
    onNavigate: (String) -> Unit = {},
) {
    val state by viewModel.state.collectAsState()
    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 24.dp),
        verticalArrangement = Arrangement.spacedBy(24.dp),
    ) {
        // ── Title block (amber Coins + "My Sparks") ───────────────────
        item {
            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Row(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Icon(
                        Icons.Filled.Coins,
                        contentDescription = null,
                        modifier = Modifier.size(24.dp),
                        tint = RnAccent.amber,
                    )
                    Text(
                        "My Sparks",
                        style = MaterialTheme.typography.headlineMedium,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.onSurface,
                    )
                }
                Text(
                    if (state.signedIn) {
                        "Content sparks unlock notes and PYQs for 20 minutes. Members get 13 Veer sparks a day. Labs, videos, and visuals open at Plus."
                    } else {
                        "Sign in to track content sparks (notes) and AI sparks (Veer) on separate meters."
                    },
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }

        // ── Loading: web skeleton (title + three h-32 cards) ──────────
        if (state.loading) {
            item {
                Box(
                    Modifier
                        .fillMaxWidth()
                        .height(32.dp)
                        .clip(RoundedCornerShape(6.dp))
                        .background(MaterialTheme.colorScheme.surfaceVariant),
                )
            }
            items(3) {
                Box(
                    Modifier
                        .fillMaxWidth()
                        .height(128.dp)
                        .clip(RoundedCornerShape(12.dp))
                        .background(MaterialTheme.colorScheme.surfaceVariant),
                )
            }
            return@LazyColumn
        }

        // ── Error banner (web destructive strip) ──────────────────────
        state.error?.let { err ->
            item {
                Box(
                    Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(6.dp))
                        .background(MaterialTheme.colorScheme.error.copy(alpha = 0.1f))
                        .border(1.dp, MaterialTheme.colorScheme.error.copy(alpha = 0.5f), RoundedCornerShape(6.dp))
                        .padding(horizontal = 16.dp, vertical = 12.dp),
                ) {
                    Text(err, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.error)
                }
            }
        }

        if (!state.signedIn) {
            // ── Guest meter trio ──────────────────────────────────────
            item {
                MetricCard(
                    icon = Icons.Filled.Coins,
                    tileColor = RnAccent.amber.copy(alpha = 0.15f),
                    iconTint = RnAccent.amberDark,
                    label = "Content Sparks",
                    value = "50",
                    valueStyle = MaterialTheme.typography.headlineLarge,
                    valueColor = RnAccent.amberDark,
                    caption = "Free Guest Balance",
                    highlighted = true,
                    uppercaseLabel = true,
                )
            }
            item {
                MetricCard(
                    icon = Icons.Filled.TrendingUp,
                    tileColor = RnAccent.blue.copy(alpha = 0.15f),
                    iconTint = RnAccent.blueDark,
                    label = "Daily Reset",
                    value = "Every 24h",
                    valueStyle = MaterialTheme.typography.headlineMedium,
                    caption = "Automatic daily replenish",
                    uppercaseLabel = true,
                )
            }
            item {
                MetricCard(
                    icon = Icons.Filled.Crown,
                    tileColor = RnAccent.violet.copy(alpha = 0.15f),
                    iconTint = RnAccent.violetDark,
                    label = "Account Status",
                    value = AccessLevel.GUEST.label,
                    valueStyle = MaterialTheme.typography.headlineMedium,
                    valueColor = RnAccent.violetDark,
                    caption = CreditsViewModel.ACCESS_TAGLINES[AccessLevel.GUEST].orEmpty(),
                    uppercaseLabel = true,
                )
            }
            item { SparkCostTable() }
            item { SignInCta(onOpenAuth, onNavigate) }
            return@LazyColumn
        }

        val info = state.info
        if (info != null) {
            val unlimited = state.tier == AccessLevel.OWNER || state.tier == AccessLevel.PRO
            item {
                MetricCard(
                    icon = Icons.Filled.Coins,
                    tileColor = RnAccent.amber.copy(alpha = 0.15f),
                    iconTint = RnAccent.amberDark,
                    label = "Content Sparks",
                    value = "${info.credits}",
                    valueStyle = MaterialTheme.typography.headlineLarge,
                    valueColor = RnAccent.amberDark,
                    caption = "Spent only on notes & content",
                )
            }
            item {
                MetricCard(
                    icon = Icons.Filled.TrendingUp,
                    tileColor = RnAccent.blue.copy(alpha = 0.15f),
                    iconTint = RnAccent.blueDark,
                    label = "Sparks Limit",
                    value = if (unlimited) "Unlimited" else "${info.creditsLimit}",
                    valueStyle = MaterialTheme.typography.headlineLarge,
                    extra = if (unlimited) "No daily cap" else null,
                    extraColor = RnAccent.violet,
                )
            }
            item {
                MetricCard(
                    icon = Icons.Filled.Crown,
                    tileColor = RnAccent.violet.copy(alpha = 0.15f),
                    iconTint = RnAccent.violetDark,
                    label = "Account Status",
                    value = state.tier.label,
                    valueStyle = MaterialTheme.typography.headlineSmall,
                    caption = CreditsViewModel.ACCESS_TAGLINES[state.tier].orEmpty(),
                    // Owner direction 2026-12-05: usage only, no spark counts.
                    extra = if (state.tier == AccessLevel.PRO) "PRO AI Usage" else "AI Usage",
                )
            }
            if (info.pendingRequests.isNotEmpty()) {
                // Amber pending card (web: border-amber-200 bg-amber-50).
                item {
                    Row(
                        Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(12.dp))
                            .background(RnAccent.amber.copy(alpha = 0.05f))
                            .border(1.dp, RnAccent.amber.copy(alpha = 0.35f), RoundedCornerShape(12.dp))
                            .padding(16.dp),
                        horizontalArrangement = Arrangement.spacedBy(12.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Icon(
                            Icons.Filled.ShieldCheck,
                            contentDescription = null,
                            modifier = Modifier.size(20.dp),
                            tint = RnAccent.amberDark,
                        )
                        Column {
                            Text(
                                "Premium Request Pending",
                                style = MaterialTheme.typography.bodySmall,
                                fontWeight = FontWeight.Medium,
                                color = MaterialTheme.colorScheme.onSurface,
                            )
                            Text(
                                "Your request is being reviewed.",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                        }
                    }
                }
            }
            if (state.tier.rank < AccessLevel.PRO.rank) {
                // Dashed "Want Premium Access?" card (web: Card border-dashed).
                item {
                    Column(
                        Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(12.dp))
                            .background(MaterialTheme.colorScheme.surface)
                            .then(
                                Modifier.dashedBorder(
                                    MaterialTheme.colorScheme.outlineVariant,
                                    12.dp,
                                ),
                            )
                            .padding(16.dp),
                        verticalArrangement = Arrangement.spacedBy(4.dp),
                    ) {
                        Text(
                            "Want Premium Access?",
                            style = MaterialTheme.typography.bodySmall,
                            fontWeight = FontWeight.Medium,
                            color = MaterialTheme.colorScheme.onSurface,
                        )
                        Text(
                            // Owner 2026-12-08: blur confidential details — the
                            // support email is no longer printed in the UI; the
                            // notice board carries the official contact channels.
                            "Want premium access? Talk with the owner — contact channels are on the notice board.",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                }
            }

            // ── Spark History (icon-tiled rows) ───────────────────────
            item {
                Column(
                    Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(12.dp))
                        .border(1.dp, MaterialTheme.colorScheme.outlineVariant, RoundedCornerShape(12.dp))
                        .background(MaterialTheme.colorScheme.surface)
                        .padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Row(
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Icon(
                            Icons.Filled.TrendingDown,
                            contentDescription = null,
                            modifier = Modifier.size(20.dp),
                            tint = MaterialTheme.colorScheme.onSurface,
                        )
                        Text(
                            "Spark History",
                            style = MaterialTheme.typography.titleLarge,
                            fontWeight = FontWeight.SemiBold,
                            color = MaterialTheme.colorScheme.onSurface,
                        )
                    }
                    if (state.transactions.isEmpty()) {
                        Text(
                            "No transactions yet.",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            textAlign = TextAlign.Center,
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(vertical = 16.dp),
                        )
                    }
                }
            }
            items(state.transactions, key = { it.id }) { tx ->
                TransactionRow(tx)
            }
        }
    }
}

/**
 * Web metric card — round tinted icon tile + label / big value / captions
 * (credits/page.tsx `CardContent className="pt-6 flex items-center gap-4"`).
 */
@Composable
private fun MetricCard(
    icon: ImageVector,
    tileColor: Color,
    iconTint: Color,
    label: String,
    value: String,
    valueStyle: TextStyle = MaterialTheme.typography.headlineSmall,
    valueColor: Color = MaterialTheme.colorScheme.onSurface,
    caption: String? = null,
    extra: String? = null,
    extraColor: Color = MaterialTheme.colorScheme.onSurfaceVariant,
    highlighted: Boolean = false,
    uppercaseLabel: Boolean = false,
) {
    Row(
        Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(12.dp))
            .background(
                if (highlighted) RnAccent.amber.copy(alpha = 0.05f)
                else MaterialTheme.colorScheme.surface,
            )
            .border(
                1.dp,
                if (highlighted) RnAccent.amber.copy(alpha = 0.3f) else MaterialTheme.colorScheme.outlineVariant,
                RoundedCornerShape(12.dp),
            )
            .padding(horizontal = 16.dp, vertical = 20.dp),
        horizontalArrangement = Arrangement.spacedBy(16.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(
            Modifier
                .size(48.dp)
                .clip(RoundedCornerShape(percent = 50))
                .background(tileColor),
            contentAlignment = Alignment.Center,
        ) {
            Icon(icon, contentDescription = null, modifier = Modifier.size(24.dp), tint = iconTint)
        }
        Column {
            Text(
                if (uppercaseLabel) label.uppercase() else label,
                style = if (uppercaseLabel) MaterialTheme.typography.labelSmall else MaterialTheme.typography.bodySmall,
                fontWeight = if (uppercaseLabel) FontWeight.SemiBold else FontWeight.Normal,
                letterSpacing = if (uppercaseLabel) 0.05.em else 0.em,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            Text(
                value,
                style = valueStyle.tabular(),
                fontWeight = FontWeight.Bold,
                color = valueColor,
            )
            caption?.let {
                Text(
                    it,
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
            extra?.let {
                Text(
                    it,
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.SemiBold,
                    color = extraColor,
                )
            }
        }
    }
}

/** Spark Cost & Access table (web: ShieldCheck header + divide-y rows + pills). */
@Composable
private fun SparkCostTable() {
    Column(
        Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(12.dp))
            .border(1.dp, MaterialTheme.colorScheme.outlineVariant, RoundedCornerShape(12.dp))
            .background(MaterialTheme.colorScheme.surface)
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
            Icon(
                Icons.Filled.ShieldCheck,
                contentDescription = null,
                modifier = Modifier.size(20.dp),
                tint = RnAccent.indigo,
            )
            Text(
                "Spark Cost & Access",
                style = MaterialTheme.typography.titleLarge,
                fontWeight = FontWeight.SemiBold,
                color = MaterialTheme.colorScheme.onSurface,
            )
        }
        SparkCostRow(
            "Interactive Mindmaps & KaTeX Formulas",
            "Explore isolated science branches, sub-branches & exam traps",
            "FREE / No limits",
            free = true,
        )
        SparkCostRow(
            "118-Element CEE Periodic Table",
            "Atomic radii, electron affinities & high-yield chemistry traps",
            "FREE / No limits",
            free = true,
        )
        SparkCostRow(
            "Visual Theorems & Derivations",
            "Class 11 & 12 NEB calculus proofs & mechanics derivations",
            "FREE / No limits",
            free = true,
        )
        SparkCostRow(
            "Veer Instant Explanations",
            "Step-by-step problem solver & doubt clearing",
            "AI spark metered",
            free = false,
        )
        SparkCostRow(
            "CEE / IOE Mock Test Generation",
            "Full timed test with negative marking analysis",
            "FREE",
            free = true,
        )
    }
}

@Composable
private fun SparkCostRow(title: String, subtitle: String, badge: String, free: Boolean) {
    Row(
        Modifier
            .fillMaxWidth()
            .padding(vertical = 10.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text(
                title,
                style = MaterialTheme.typography.bodySmall,
                fontWeight = FontWeight.SemiBold,
                color = MaterialTheme.colorScheme.onSurface,
            )
            Text(
                subtitle,
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
        Box(
            Modifier
                .clip(RoundedCornerShape(6.dp))
                .background((if (free) RnAccent.emerald else RnAccent.violet).copy(alpha = 0.1f))
                .padding(horizontal = 10.dp, vertical = 4.dp),
        ) {
            Text(
                badge,
                style = MaterialTheme.typography.labelSmall,
                fontWeight = FontWeight.Bold,
                color = if (free) RnAccent.emeraldDeep else RnAccent.violet,
            )
        }
    }
}

/** Sign-in CTA — indigo→violet gradient card with Notice board + pills. */
@Composable
private fun SignInCta(onOpenAuth: () -> Unit, onNavigate: (String) -> Unit) {
    Column(
        Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(12.dp))
            .background(
                Brush.horizontalGradient(
                    listOf(
                        RnAccent.indigo.copy(alpha = 0.1f),
                        MaterialTheme.colorScheme.background,
                        RnAccent.violet.copy(alpha = 0.1f),
                    ),
                ),
            )
            .border(1.dp, RnAccent.indigo.copy(alpha = 0.3f), RoundedCornerShape(12.dp))
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        Text(
            "Want to sync sparks across devices?",
            style = MaterialTheme.typography.titleLarge,
            fontWeight = FontWeight.Bold,
            color = MaterialTheme.colorScheme.onSurface,
        )
        Text(
            "Sign in or create a free student account to save quiz progress, bookmark mindmaps, and earn spark bonuses.",
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
        Row(
            horizontalArrangement = Arrangement.spacedBy(6.dp),
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier.clickable {
                com.ravikisan.platform.compose.ui.screens.ai.AiClusterNav
                    .routeForWebHref("/notice")?.let(onNavigate)
            },
        ) {
            Icon(
                Icons.Filled.BellRing,
                contentDescription = null,
                modifier = Modifier.size(14.dp),
                tint = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            Text(
                "Notice board",
                style = MaterialTheme.typography.labelMedium,
                fontWeight = FontWeight.SemiBold,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Button(onClick = onOpenAuth) { Text("Sign In") }
            OutlinedButton(onClick = onOpenAuth) { Text("Register") }
        }
    }
}

/** Spark history row — round tinted trend icon + reason/date + amount. */
@Composable
private fun TransactionRow(tx: CreditTransactionDto) {
    val positive = tx.amount > 0
    Row(
        Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp)
            .padding(vertical = 8.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(
            Modifier
                .size(32.dp)
                .clip(RoundedCornerShape(percent = 50))
                .background(
                    (if (positive) RnAccent.emerald else RnAccent.rose).copy(alpha = 0.15f),
                ),
            contentAlignment = Alignment.Center,
        ) {
            Icon(
                if (positive) Icons.Filled.TrendingUp else Icons.Filled.TrendingDown,
                contentDescription = null,
                modifier = Modifier.size(16.dp),
                tint = if (positive) RnAccent.emeraldDeep else RnAccent.rose,
            )
        }
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text(
                tx.reason?.takeIf { it.isNotBlank() } ?: tx.type,
                style = MaterialTheme.typography.bodySmall,
                fontWeight = FontWeight.Medium,
                color = MaterialTheme.colorScheme.onSurface,
            )
            Text(
                tx.createdAt.take(10),
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
        Text(
            (if (positive) "+" else "") + "${tx.amount}",
            style = MaterialTheme.typography.bodySmall.tabular(),
            fontWeight = FontWeight.Bold,
            color = if (positive) RnAccent.emeraldDeep else RnAccent.rose,
        )
    }
}
