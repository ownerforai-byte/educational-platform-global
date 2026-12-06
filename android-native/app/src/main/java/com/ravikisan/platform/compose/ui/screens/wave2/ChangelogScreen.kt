package com.ravikisan.platform.compose.ui.screens.wave2

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.History
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.core.contract.ChangelogEntry
import com.ravikisan.platform.compose.data.repository.Wave2Repository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class ChangelogViewModel @Inject constructor(
    private val repository: Wave2Repository,
) : ViewModel() {
    data class UiState(
        val loading: Boolean = true,
        val items: List<ChangelogEntry> = emptyList(),
        val error: String? = null,
    )

    private val _state = MutableStateFlow(UiState())
    val state: StateFlow<UiState> = _state

    init { load() }

    fun load() {
        viewModelScope.launch {
            _state.value = UiState(loading = true)
            repository.loadChangelog().fold(
                onSuccess = { _state.value = UiState(loading = false, items = it.items) },
                onFailure = { _state.value = UiState(loading = false, error = it.message) },
            )
        }
    }
}

@Composable
fun ChangelogScreen(
    onGoHome: () -> Unit = {},
    viewModel: ChangelogViewModel = androidx.hilt.navigation.compose.hiltViewModel(),
) {
    val state by viewModel.state.collectAsState()
    // Changelog is a paid surface: Plus, Pro and Owner only (owner rule
    // 2026-12-05). Members see the same locked card as other Plus routes.
    val context = androidx.compose.ui.platform.LocalContext.current.applicationContext
    val session = androidx.compose.runtime.remember(context) {
        com.ravikisan.platform.compose.data.session.SessionManager(context)
    }
    val access = com.ravikisan.platform.compose.ui.screens.study.studyAccessLevelFor(session.getUser())
    if (access == com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel.GUEST) {
        com.ravikisan.platform.compose.ui.screens.progress.ProgressSignInCard(
            message = "Sign in to see what's new.",
            detail = "The changelog is available to Plus members, Pro and Owner.",
            onSignIn = onGoHome,
        )
        return
    }
    if (!com.ravikisan.platform.compose.ui.screens.study.hasStudyLevel(access, com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel.PLUS)) {
        com.ravikisan.platform.compose.ui.screens.progress.ProgressLockedCard(
            title = "Changelog",
            minLabel = "Plus",
            description = "Every platform update, feature and content addition. Choose a plan with access to continue.",
            onGoHome = onGoHome,
        )
        return
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize().padding(horizontal = 16.dp),
        contentPadding = PaddingValues(vertical = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            Wave2PageHeader(
                Icons.Filled.History,
                "What's New",
                "Feature updates in reverse chronological order.",
            )
            Spacer(Modifier.height(8.dp))
        }

        if (state.loading) {
            item { Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) { CircularProgressIndicator() } }
        }

        state.error?.let { err ->
            item {
                Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.errorContainer)) {
                    Column(Modifier.padding(16.dp)) {
                        Text("Could not load changelog", style = MaterialTheme.typography.titleSmall)
                        TextButton(onClick = { viewModel.load() }) { Text("Retry") }
                    }
                }
            }
        }

        items(state.items) { entry ->
            Card(modifier = Modifier.fillMaxWidth(), colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant)) {
                Column(Modifier.padding(16.dp)) {
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                        Text("v${entry.version}", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                        Text(entry.date, style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        Surface(shape = MaterialTheme.shapes.small, color = MaterialTheme.colorScheme.primaryContainer) {
                            Text(entry.type, style = MaterialTheme.typography.labelSmall, modifier = Modifier.padding(horizontal = 8.dp, vertical = 2.dp))
                        }
                    }
                    entry.entries.forEach { line ->
                        Text("• $line", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.padding(top = 4.dp))
                    }
                }
            }
        }
    }
}
