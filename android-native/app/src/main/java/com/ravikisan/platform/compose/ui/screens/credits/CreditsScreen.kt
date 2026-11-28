package com.ravikisan.platform.compose.ui.screens.credits

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.ravikisan.platform.compose.core.contract.CreditTransactionDto
import com.ravikisan.platform.compose.ui.screens.mynotes.AccessLevel

/**
 * /credits — "My Sparks" screen (Wave 3 cluster E), mirroring
 * app/(app)/credits/page.tsx. Guest view shows the free-balance meters + the
 * Spark Cost & Access table + sign-in CTA; the signed-in view shows the live
 * meters, account status, pending-premium card and Spark History.
 */
@Composable
fun CreditsScreen(
    viewModel: CreditsViewModel = hiltViewModel(),
    onOpenAuth: () -> Unit = {},
) {
    val state by viewModel.state.collectAsState()
    LazyColumn(
        modifier = Modifier.fillMaxSize().padding(horizontal = 16.dp),
        contentPadding = PaddingValues(vertical = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            Text("My Sparks", style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold)
            Text(
                if (state.signedIn) {
                    "Content sparks unlock notes and PYQs for 20 minutes. Members get 13 Veer sparks a day. Labs, videos, and visuals open at Plus."
                } else {
                    "Sign in to track content sparks (notes) and AI sparks (Veer) on separate meters."
                },
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                modifier = Modifier.padding(top = 4.dp),
            )
        }

        if (state.loading) {
            item { Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) { CircularProgressIndicator() } }
            return@LazyColumn
        }

        state.error?.let { err ->
            item {
                Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.errorContainer)) {
                    Column(Modifier.padding(16.dp)) {
                        Text(err, color = MaterialTheme.colorScheme.onErrorContainer)
                        TextButton(onClick = { viewModel.refresh() }) { Text("Retry") }
                    }
                }
            }
        }

        if (!state.signedIn) {
            item { GuestMeters() }
            item { SparkCostTable() }
            item { SignInCta(onOpenAuth) }
            return@LazyColumn
        }

        val info = state.info
        if (info != null) {
            val unlimited = state.tier == AccessLevel.OWNER || state.tier == AccessLevel.PRO
            item {
                MetricCard("Content Sparks", "${info.credits}", "Spent only on notes & content")
            }
            item {
                MetricCard(
                    "Sparks Limit",
                    if (unlimited) "Unlimited" else "${info.creditsLimit}",
                    if (unlimited) "No daily cap" else "Daily content spark cap",
                )
            }
            item {
                MetricCard(
                    "Account Status",
                    state.tier.label,
                    CreditsViewModel.ACCESS_TAGLINES[state.tier].orEmpty(),
                    extra = "Veer: ${CreditsViewModel.sparkAllowanceLabel(state.tier)}",
                )
            }
            if (info.pendingRequests.isNotEmpty()) {
                item {
                    Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.tertiaryContainer)) {
                        Column(Modifier.padding(16.dp)) {
                            Text("Premium Request Pending", fontWeight = FontWeight.SemiBold)
                            Text("Your request is being reviewed.", style = MaterialTheme.typography.bodySmall)
                        }
                    }
                }
            }
            if (state.tier.rank < AccessLevel.PRO.rank) {
                item {
                    Card {
                        Column(Modifier.padding(16.dp)) {
                            Text("Want Premium Access?", fontWeight = FontWeight.SemiBold)
                            Text(
                                "Leave a message to this email; sahrocky81@gmail.com for premium status and full access.",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                        }
                    }
                }
            }
            item {
                Text("Spark History", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
            }
            if (state.transactions.isEmpty()) {
                item {
                    Text(
                        "No transactions yet.",
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            } else {
                items(state.transactions) { tx -> TransactionRow(tx) }
            }
        }
    }
}

@Composable
private fun MetricCard(label: String, value: String, caption: String, extra: String? = null) {
    Card(modifier = Modifier.fillMaxWidth()) {
        Column(Modifier.padding(16.dp)) {
            Text(label, style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
            Text(value, style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.primary)
            Text(caption, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            extra?.let { Text(it, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant) }
        }
    }
}

@Composable
private fun GuestMeters() {
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        MetricCard("Content Sparks", "50", "Free Guest Balance")
        MetricCard("Daily Reset", "Every 24h", "Automatic daily replenish")
        MetricCard("Account Status", AccessLevel.GUEST.label, CreditsViewModel.ACCESS_TAGLINES[AccessLevel.GUEST].orEmpty())
    }
}

@Composable
private fun SparkCostTable() {
    Card(modifier = Modifier.fillMaxWidth()) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Text("Spark Cost & Access", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold)
            SparkCostRow("Interactive Mindmaps & KaTeX Formulas", "FREE / No limits")
            SparkCostRow("118-Element CEE Periodic Table", "FREE / No limits")
            SparkCostRow("Visual Theorems & Derivations", "FREE / No limits")
            SparkCostRow("Veer Instant Explanations", "AI spark metered")
            SparkCostRow("CEE / IOE Mock Test Generation", "FREE")
        }
    }
}

@Composable
private fun SparkCostRow(title: String, badge: String) {
    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
        Text(title, style = MaterialTheme.typography.bodySmall, modifier = Modifier.weight(1f))
        Text(badge, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.primary)
    }
}

@Composable
private fun SignInCta(onOpenAuth: () -> Unit) {
    Card(modifier = Modifier.fillMaxWidth()) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text("Want to sync sparks across devices?", fontWeight = FontWeight.SemiBold)
            Text(
                "Sign in or create a free student account to save quiz progress, bookmark mindmaps, and earn spark bonuses.",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Button(onClick = onOpenAuth) { Text("Sign In") }
                OutlinedButton(onClick = onOpenAuth) { Text("Register") }
            }
        }
    }
}

@Composable
private fun TransactionRow(tx: CreditTransactionDto) {
    val positive = tx.amount > 0
    Card(modifier = Modifier.fillMaxWidth()) {
        Row(Modifier.padding(12.dp).fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) {
                Text(
                    tx.reason?.takeIf { it.isNotBlank() } ?: tx.type,
                    style = MaterialTheme.typography.bodyMedium,
                    fontWeight = FontWeight.Medium,
                )
                Text(tx.createdAt.take(10), style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
            Text(
                (if (positive) "+" else "") + "${tx.amount}",
                fontWeight = FontWeight.Bold,
                color = if (positive) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.error,
            )
        }
    }
}