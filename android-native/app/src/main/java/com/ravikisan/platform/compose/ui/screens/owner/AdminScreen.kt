package com.ravikisan.platform.compose.ui.screens.owner

import androidx.compose.foundation.background
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ravikisan.platform.compose.core.contract.FeatureFlagDto
import com.ravikisan.platform.compose.ui.screens.ai.AiEmptyState
import com.ravikisan.platform.compose.ui.screens.ai.AiErrorState
import com.ravikisan.platform.compose.ui.screens.ai.AiLoadingState

private val ADMIN_TABS = listOf("Flags", "Tiers", "Spark", "Rate limits", "Audit log")

/**
 * Admin Console, natively - the counterpart of the website's owner-only
 * `/admin` panel. Flags are fully wired to `/api/admin/flags`; the other
 * sections are presented as summaries until their write endpoints exist.
 * The owner gate for every API stays server-side (`requireAdmin`).
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AdminScreen(
    onBack: () -> Unit,
    flagsViewModel: AdminFlagsViewModel = hiltViewModel(),
) {
    var tab by remember { mutableStateOf("Flags") }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("Admin Console") },
                navigationIcon = {
                    IconButton(onClick = onBack) { Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back") }
                },
            )
        },
    ) { padding ->
        Column(Modifier.fillMaxSize().padding(padding)) {
            Row(
                Modifier
                    .horizontalScroll(rememberScrollState())
                    .padding(horizontal = 12.dp),
                horizontalArrangement = Arrangement.spacedBy(6.dp),
            ) {
                ADMIN_TABS.forEach { name ->
                    FilterChip(selected = tab == name, onClick = { tab = name }, label = { Text(name) })
                }
            }
            when (tab) {
                "Flags" -> FlagsTab(flagsViewModel)
                "Tiers" -> SummaryTab("Tier Settings", "visitor -> member -> plus -> pro -> owner. Per-tier gates are enforced server-side; edit tiers on the website admin until a native write route exists.")
                "Spark" -> SummaryTab("Spark Limits", "AI Spark daily allowances: member 3, plus 25, pro 50, owner unlimited. Managed on the server.")
                "Rate limits" -> SummaryTab("Rate Limits", "Per-IP throttling is configured in backend/src/middleware/rateLimit.ts and applied in app.ts.")
                else -> SummaryTab("Audit Log", "Flag changes are versioned on the server; the audit log is readable on the website admin panel.")
            }
        }
    }
}

@Composable
private fun FlagsTab(viewModel: AdminFlagsViewModel) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    LazyColumn(
        Modifier.fillMaxSize().padding(horizontal = 12.dp),
        verticalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        state.message?.let { msg ->
            item { Text(msg, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.primary) }
        }
        state.error?.let { err ->
            item { AiErrorState(err, onRetry = viewModel::refresh) }
        }
        if (state.loading) item { AiLoadingState("Loading flags…") }
        if (!state.loading && state.flags.isEmpty() && state.error == null) {
            item { AiEmptyState(title = "No flags", description = "Create feature flags on the website admin panel; they appear here.") }
        }
        items(state.flags, key = { it.id }) { flag ->
            FlagRow(flag, busy = state.busyId == flag.id, viewModel)
        }
        item { androidx.compose.foundation.layout.Spacer(Modifier.height(16.dp)) }
    }
}

@Composable
private fun FlagRow(flag: FeatureFlagDto, busy: Boolean, viewModel: AdminFlagsViewModel) {
    Column(
        Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(14.dp))
            .background(MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.35f))
            .padding(12.dp),
        verticalArrangement = Arrangement.spacedBy(4.dp),
    ) {
        Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) {
                Text(flag.name, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                Text(
                    "${flag.tierAccess} · v${flag.version}",
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
            if (busy) {
                CircularProgressIndicator(Modifier.size(20.dp), strokeWidth = 2.dp)
            } else {
                Switch(checked = flag.enabled, onCheckedChange = { viewModel.setEnabled(flag, it) })
            }
        }
        if (flag.description.isNotBlank()) {
            Text(flag.description, style = MaterialTheme.typography.bodySmall)
        }
        Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
            TextButton(onClick = { viewModel.kill(flag) }, enabled = !busy && flag.enabled) { Text("Kill switch") }
            TextButton(onClick = { viewModel.delete(flag) }, enabled = !busy) { Text("Delete") }
            Box(
                Modifier
                    .clip(RoundedCornerShape(50))
                    .background(
                        if (flag.enabled) MaterialTheme.colorScheme.primaryContainer
                        else MaterialTheme.colorScheme.surfaceVariant,
                    )
                    .padding(horizontal = 10.dp, vertical = 4.dp),
            ) {
                Text(
                    if (flag.enabled) "enabled" else "disabled",
                    style = MaterialTheme.typography.labelMedium,
                    color = if (flag.enabled) MaterialTheme.colorScheme.onPrimaryContainer else MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }
    }
}

@Composable
private fun SummaryTab(title: String, text: String) {
    Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
        Text(title, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
        Text(text, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
}
