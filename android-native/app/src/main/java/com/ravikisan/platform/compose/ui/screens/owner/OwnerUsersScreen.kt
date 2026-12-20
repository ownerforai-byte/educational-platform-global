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
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ravikisan.platform.compose.core.contract.OwnerUserDto

/**
 * /owner/users — User management, mirroring the decision actions of
 * `frontend/app/owner/users/page.tsx` in a phone-sized surface: search the
 * directory, see each account's rung and access status, then approve (with a
 * tier), deny, re-tier or adjust sparks in one tap. Bulk tools and CSV export
 * stay on the web page.
 */
@Composable
fun OwnerUsersScreen(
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
                "User management",
                style = MaterialTheme.typography.headlineSmall,
                fontWeight = FontWeight.Bold,
            )
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(
                    value = state.query,
                    onValueChange = viewModel::onQueryChange,
                    placeholder = { Text("Search email or name") },
                    singleLine = true,
                    leadingIcon = { Icon(Icons.Filled.Search, contentDescription = null) },
                    keyboardActions = KeyboardActions(onSearch = { viewModel.search() }),
                    modifier = Modifier.weight(1f),
                )
                Button(onClick = { viewModel.search() }, enabled = !state.loading) { Text("Search") }
            }
        }
        state.error?.let { message ->
            item {
                Text(message, color = MaterialTheme.colorScheme.error, style = MaterialTheme.typography.bodySmall)
            }
        }
        state.actionMessage?.let { message ->
            item {
                Text(message, color = MaterialTheme.colorScheme.primary, style = MaterialTheme.typography.bodySmall)
            }
        }
        if (state.loading && state.users.isEmpty()) {
            item { Text("Loading accounts…", style = MaterialTheme.typography.bodySmall) }
        }
        items(state.users, key = { it.id }) { user ->
            OwnerUserRow(
                user = user,
                busy = state.busy,
                onApprove = { role -> viewModel.setAccess(user, "ACTIVE", role) },
                onGrant = { viewModel.setAccess(user, "ACTIVE") },
                onDeny = { viewModel.setAccess(user, "REJECTED") },
                onAdjust = { amount -> viewModel.adjustCredits(user, amount) },
            )
        }
    }
}

@Composable
private fun OwnerUserRow(
    user: OwnerUserDto,
    busy: Boolean,
    onApprove: (String) -> Unit,
    onGrant: () -> Unit,
    onDeny: () -> Unit,
    onAdjust: (Int) -> Unit,
) {
    val status = user.accessStatus?.uppercase().orEmpty()
    // The configured operator account is fixed: the backend refuses to
    // re-tier, revoke or delete it, and the web hides those tools for it.
    val isRootOwner = user.email.equals(OWNER_EMAIL, ignoreCase = true)
    Card(Modifier.fillMaxWidth()) {
        Column(Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
            Text(
                user.fullName ?: user.email.ifBlank { user.id },
                style = MaterialTheme.typography.titleSmall,
                fontWeight = FontWeight.Bold,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
            Text(
                user.email.ifBlank { user.id },
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                TierChip(user.effectiveTier ?: user.role ?: "member")
                TierChip(
                    when (status) {
                        "ACTIVE" -> "ACCESS GRANTED"
                        "PENDING" -> "PENDING APPROVAL"
                        "REJECTED" -> "DENIED"
                        else -> "NO STATUS"
                    },
                )
                TierChip("${user.credits} sparks")
            }
            if (!isRootOwner) Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                // Access decisions at every rung: PENDING → approve/deny,
                // REJECTED → grant access back, ACTIVE → revoke. Same as web.
                when (status) {
                    // Re-granting a REJECTED account only restores access —
                    // its tier stays (web handleAccess).
                    "REJECTED" -> FilterChip(
                        selected = false,
                        enabled = !busy,
                        onClick = { onGrant },
                        label = { Text("Grant access") },
                    )
                    "PENDING" -> {
                        listOf("plus", "pro").forEach { role ->
                            FilterChip(
                                selected = false,
                                enabled = !busy,
                                onClick = { onApprove(role) },
                                label = { Text("Approve ${role.replaceFirstChar { it.uppercase() }}") },
                            )
                        }
                        FilterChip(
                            selected = false,
                            enabled = !busy,
                            onClick = onDeny,
                            label = { Text("Deny") },
                        )
                    }
                    else -> FilterChip(
                        selected = false,
                        enabled = !busy,
                        onClick = onDeny,
                        label = { Text("Revoke") },
                    )
                }
            }
            // Spark adjustment is rung-independent (any non-owner account).
            if (!isRootOwner) {
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    listOf(50, -50).forEach { amount ->
                        FilterChip(
                            selected = false,
                            enabled = !busy,
                            onClick = { onAdjust(amount) },
                            label = { Text(if (amount > 0) "+$amount" else "$amount") },
                        )
                    }
                }
            }
        }
    }
}

/** `frontend/lib/owner.ts` OWNER_EMAIL — the configured operator account. */
private const val OWNER_EMAIL = "ravikisan1814@gmail.com"

@Composable
private fun TierChip(label: String) {
    Text(
        label.uppercase(),
        style = MaterialTheme.typography.labelSmall,
        fontWeight = FontWeight.Bold,
        color = MaterialTheme.colorScheme.primary,
        modifier = Modifier.padding(end = 4.dp),
    )
}
