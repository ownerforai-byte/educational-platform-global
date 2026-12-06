package com.ravikisan.platform.compose.ui.screens.owner

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle

/**
 * /owner/premium — upgrade approvals, mirroring `frontend/app/owner/premium/page.tsx`:
 * every premium request with its requester, message and status, plus the
 * one-tap approve / reject the website offers for PENDING rows.
 */
@Composable
fun OwnerPremiumScreen(
    viewModel: OwnerConsoleViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 20.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        item {
            Text(
                "Upgrade approvals",
                style = MaterialTheme.typography.headlineSmall,
                fontWeight = FontWeight.Bold,
            )
            Text(
                "Approve or reject pending premium requests.",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
        state.actionMessage?.let { message ->
            item {
                Text(message, color = MaterialTheme.colorScheme.primary, style = MaterialTheme.typography.bodySmall)
            }
        }
        if (state.premiumRequests.isEmpty() && !state.loading) {
            item { Text("No upgrade requests.", style = MaterialTheme.typography.bodyMedium) }
        }
        items(state.premiumRequests, key = { it.id }) { request ->
            Card(Modifier.fillMaxWidth()) {
                Column(Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text(
                        request.profiles?.fullName ?: request.profiles?.email ?: request.userId ?: request.id,
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.Bold,
                    )
                    request.profiles?.email?.let {
                        Text(it, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                    request.message?.let {
                        Text(it, style = MaterialTheme.typography.bodySmall)
                    }
                    Text(
                        request.status,
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.primary,
                    )
                    if (request.status.equals("PENDING", ignoreCase = true)) {
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Button(
                                onClick = { viewModel.approvePremium(request) },
                                enabled = !state.busy,
                            ) { Text("Approve") }
                            OutlinedButton(
                                onClick = { viewModel.rejectPremium(request) },
                                enabled = !state.busy,
                            ) { Text("Reject") }
                        }
                    }
                }
            }
        }
    }
}
