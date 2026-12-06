package com.ravikisan.platform.compose.ui.screens.billing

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
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.Construction
import androidx.compose.material.icons.filled.Receipt
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.ravikisan.platform.compose.ui.components.chat.dashedBorder
import com.ravikisan.platform.compose.ui.theme.RnAccent
import com.ravikisan.platform.compose.ui.theme.tabular
import kotlin.math.abs

/**
 * /billing — the native port of `components/study/billing-view.tsx`:
 * title block with the receipt icon, the destructive error banner, the
 * three summary cards (Content sparks / Plan / Ledger), the receipt-history
 * card with divide-y rows and the amber "Online payments" ComingSoon panel.
 * Copy is verbatim from the website.
 */
@Composable
fun BillingScreen(
    viewModel: BillingViewModel = hiltViewModel(),
    onOpenCredits: () -> Unit = {},
) {
    val state by viewModel.state.collectAsState()
    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 24.dp),
        verticalArrangement = Arrangement.spacedBy(24.dp),
    ) {
        // ── Title block ───────────────────────────────────────────────
        item {
            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Row(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Icon(
                        Icons.Filled.Receipt,
                        contentDescription = null,
                        modifier = Modifier.size(24.dp),
                        tint = MaterialTheme.colorScheme.onSurface,
                    )
                    Text(
                        "Billing",
                        style = MaterialTheme.typography.headlineMedium,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.onSurface,
                    )
                }
                Text(
                    buildAnnotatedString {
                        append("Your spark balance, plan status and receipt history. See ")
                        withStyle(SpanStyle(textDecoration = TextDecoration.Underline)) {
                            append("My Sparks")
                        }
                        append(" for how sparks work.")
                    },
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    modifier = Modifier.clickable(onClick = onOpenCredits),
                )
            }
        }

        // ── Error banner (web: destructive/10 bordered strip) ─────────
        state.error?.let { err ->
            item {
                Box(
                    Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(6.dp))
                        .background(MaterialTheme.colorScheme.error.copy(alpha = 0.1f))
                        .border(
                            1.dp,
                            MaterialTheme.colorScheme.error.copy(alpha = 0.5f),
                            RoundedCornerShape(6.dp),
                        )
                        .padding(horizontal = 16.dp, vertical = 12.dp),
                ) {
                    Text(
                        err,
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.error,
                    )
                }
            }
        }

        // ── Summary grid (web: Skeleton h-32 while loading) ───────────
        if (state.loading) {
            item {
                Box(
                    Modifier
                        .fillMaxWidth()
                        .height(128.dp)
                        .clip(RoundedCornerShape(6.dp))
                        .background(MaterialTheme.colorScheme.surfaceVariant),
                )
            }
        } else {
            state.info?.let { info ->
                item {
                    SummaryCard(label = "Content sparks", value = "${info.credits}", big = true)
                }
            item {
                val caption = when {
                    info.pendingRequests.isNotEmpty() -> "${info.pendingRequests.size} premium request pending"
                    info.premiumApprovedAt != null -> "Approved ${info.premiumApprovedAt.take(10)}"
                    else -> "No premium request open"
                }
                // Owner direction 2026-12-05: plan cards mention usage only -
                // no spark counts. Pro reads "PRO AI Usage".
                val usageLabel = if (state.tier == com.ravikisan.platform.compose.ui.screens.mynotes.AccessLevel.PRO) "PRO AI Usage" else "AI Usage"
                SummaryCard(label = "Plan", value = state.tier.label, caption = "$caption · $usageLabel")
            }
            item {
                val sum = state.summary
                SummaryCard(
                    label = "Ledger",
                    value = "+${sum?.granted ?: 0} / -${sum?.spent ?: 0}",
                    caption = "${sum?.count ?: 0} entries",
                )
            }
            }
        }

        // ── Receipt history card (web: Card + divide-y list) ──────────
        item {
            Column(
                Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(12.dp))
                    .border(1.dp, MaterialTheme.colorScheme.outlineVariant, RoundedCornerShape(12.dp))
                    .background(MaterialTheme.colorScheme.surface)
                    .padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(4.dp),
            ) {
                Text(
                    "Receipt history",
                    style = MaterialTheme.typography.titleLarge,
                    color = MaterialTheme.colorScheme.onSurface,
                )
                Text(
                    "Every spark grant, unlock and adjustment on your account, newest first.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
                if (state.receipts.isEmpty()) {
                    Text(
                        "No receipts yet.",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        modifier = Modifier.padding(top = 8.dp),
                    )
                }
            }
        }
        items(state.receipts, key = { it.id }) { r ->
            Column(
                Modifier
                    .fillMaxWidth()
                    .padding(start = 16.dp, end = 16.dp),
            ) {
                Row(
                    Modifier
                        .fillMaxWidth()
                        .padding(vertical = 8.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Column {
                        Text(
                            r.label,
                            style = MaterialTheme.typography.bodySmall,
                            fontWeight = FontWeight.Medium,
                            color = MaterialTheme.colorScheme.onSurface,
                        )
                        Text(
                            r.date.replace('T', ' ').take(16),
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                    val spend = r.kind == "SPEND"
                    Text(
                        (if (spend) "-" else "+") + abs(r.amount),
                        style = MaterialTheme.typography.bodySmall.tabular(),
                        fontWeight = FontWeight.Bold,
                        color = if (spend) MaterialTheme.colorScheme.error else RnAccent.emeraldDeep,
                    )
                }
            }
        }

        // ── Online payments — ComingSoon panel (amber, dashed) ────────
        item {
            ComingSoonAmber(
                title = "Online payments",
                kind = "Notes",
                message = "Subscription and spark purchases by card or wallet are not available yet. " +
                    "payment invoices appear here once a payment provider is connected.",
                backLabel = "My Sparks",
                onBack = onOpenCredits,
            )
        }
    }
}

/** Web Card header — muted description + large title (+ optional caption). */
@Composable
private fun SummaryCard(label: String, value: String, caption: String? = null, big: Boolean = false) {
    Column(
        Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(12.dp))
            .border(1.dp, MaterialTheme.colorScheme.outlineVariant, RoundedCornerShape(12.dp))
            .background(MaterialTheme.colorScheme.surface)
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(2.dp),
    ) {
        Text(
            label,
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
        Text(
            value,
            style = (if (big) MaterialTheme.typography.headlineLarge else MaterialTheme.typography.headlineSmall).tabular(),
            fontWeight = FontWeight.Bold,
            color = MaterialTheme.colorScheme.onSurface,
        )
        caption?.let {
            Text(
                it,
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
    }
}

/**
 * `ComingSoon` (components/content/coming-soon.tsx) — the amber dashed
 * placeholder panel: icon tile, title, "kind — status" pill, message and
 * the primary back link. Copy verbatim.
 */
@Composable
private fun ComingSoonAmber(
    title: String,
    kind: String,
    message: String,
    backLabel: String,
    onBack: () -> Unit,
) {
    val amber = RnAccent.amber
    Column(
        Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(16.dp))
            .background(amber.copy(alpha = 0.05f))
            .then(
                Modifier.dashedBorder(
                    amber.copy(alpha = 0.4f),
                    16.dp,
                ),
            )
            .padding(horizontal = 24.dp, vertical = 32.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        Box(
            Modifier
                .size(56.dp)
                .clip(RoundedCornerShape(16.dp))
                .background(amber.copy(alpha = 0.1f)),
            contentAlignment = Alignment.Center,
        ) {
            Icon(
                Icons.Filled.Construction,
                contentDescription = null,
                modifier = Modifier.size(28.dp),
                tint = amber,
            )
        }
        Text(
            title,
            style = MaterialTheme.typography.headlineSmall,
            fontWeight = FontWeight.Bold,
            color = MaterialTheme.colorScheme.onSurface,
        )
        Row(
            horizontalArrangement = Arrangement.spacedBy(6.dp),
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier
                .clip(RoundedCornerShape(percent = 50))
                .background(amber.copy(alpha = 0.1f))
                .border(1.dp, amber.copy(alpha = 0.2f), RoundedCornerShape(percent = 50))
                .padding(horizontal = 12.dp, vertical = 4.dp),
        ) {
            Icon(
                Icons.Filled.Construction,
                contentDescription = null,
                modifier = Modifier.size(12.dp),
                tint = RnAccent.amberDark,
            )
            Text(
                "$kind — Under Progress",
                style = MaterialTheme.typography.labelSmall,
                fontWeight = FontWeight.Bold,
                color = RnAccent.amberDark,
            )
        }
        Text(
            message,
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
        Row(
            horizontalArrangement = Arrangement.spacedBy(4.dp),
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier.clickable(onClick = onBack),
        ) {
            Icon(
                Icons.AutoMirrored.Filled.ArrowBack,
                contentDescription = null,
                modifier = Modifier.size(14.dp),
                tint = MaterialTheme.colorScheme.primary,
            )
            Text(
                backLabel,
                style = MaterialTheme.typography.bodySmall,
                fontWeight = FontWeight.SemiBold,
                color = MaterialTheme.colorScheme.primary,
            )
        }
    }
}
