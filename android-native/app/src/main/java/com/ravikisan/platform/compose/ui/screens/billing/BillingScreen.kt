package com.ravikisan.platform.compose.ui.screens.billing

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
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
import kotlin.math.abs

/**
 * /billing screen (Wave 3 cluster E), mirroring components/study/billing-view.tsx:
 * balance / plan / ledger cards, receipt history (newest first) and the
 * "Online payments" coming-soon notice. Receipts are spark ledger entries only.
 */
@Composable
fun BillingScreen(
    viewModel: BillingViewModel = hiltViewModel(),
    onOpenCredits: () -> Unit = {},
) {
    val state by viewModel.state.collectAsState()
    LazyColumn(
        modifier = Modifier.fillMaxSize().padding(horizontal = 16.dp),
        contentPadding = PaddingValues(vertical = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            Text("Billing", style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold)
            Text(
                "Your spark balance, plan status and receipt history.",
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                modifier = Modifier.padding(top = 4.dp),
            )
            TextButton(onClick = onOpenCredits, contentPadding = PaddingValues(0.dp)) { Text("See My Sparks for how sparks work") }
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

        if (state.loading) {
            item { Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) { CircularProgressIndicator() } }
        }

        val info = state.info
        if (!state.loading && info != null) {
            item { SummaryCard("Content sparks", "${info.credits}", null) }
            item {
                val caption = when {
                    info.pendingRequests.isNotEmpty() -> "${info.pendingRequests.size} premium request pending"
                    info.premiumApprovedAt != null -> "Approved ${info.premiumApprovedAt.take(10)}"
                    else -> "No premium request open"
                }
                SummaryCard("Plan", state.tier.label, caption)
            }
            item {
                val sum = state.summary
                SummaryCard("Ledger", "+${sum?.granted ?: 0} / -${sum?.spent ?: 0}", "${sum?.count ?: 0} entries")
            }
        }

        item {
            Text("Receipt history", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
            Text(
                "Every spark grant, unlock and adjustment on your account, newest first.",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
        if (!state.loading && state.receipts.isEmpty()) {
            item { Text("No receipts yet.", style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant) }
        } else {
            items(state.receipts) { r ->
                Card(modifier = Modifier.fillMaxWidth()) {
                    Row(Modifier.padding(12.dp).fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Column(Modifier.weight(1f)) {
                            Text(r.label, style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.Medium)
                            Text(r.date.take(10), style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                        val spend = r.kind == "SPEND"
                        Text(
                            (if (spend) "-" else "+") + "${abs(r.amount)}",
                            fontWeight = FontWeight.Bold,
                            color = if (spend) MaterialTheme.colorScheme.error else MaterialTheme.colorScheme.primary,
                        )
                    }
                }
            }
        }

        item {
            Card(modifier = Modifier.fillMaxWidth()) {
                Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text("Online payments", fontWeight = FontWeight.SemiBold)
                    Text(
                        "Subscription and spark purchases by card or wallet are not available yet. Payment invoices appear here once a payment provider is connected.",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                    TextButton(onClick = onOpenCredits, contentPadding = PaddingValues(0.dp)) { Text("My Sparks") }
                }
            }
        }
    }
}

@Composable
private fun SummaryCard(label: String, value: String, caption: String?) {
    Card(modifier = Modifier.fillMaxWidth()) {
        Column(Modifier.padding(16.dp)) {
            Text(label, style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
            Text(value, style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
            caption?.let { Text(it, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant) }
        }
    }
}