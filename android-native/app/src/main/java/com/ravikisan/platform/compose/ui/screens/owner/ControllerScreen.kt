package com.ravikisan.platform.compose.ui.screens.owner

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.core.contract.ControllerContentStatsDto
import com.ravikisan.platform.compose.core.contract.ControllerHealthDto
import com.ravikisan.platform.compose.data.repository.AdminRepository
import com.ravikisan.platform.compose.ui.screens.ai.AiErrorState
import com.ravikisan.platform.compose.ui.screens.ai.AiLoadingState
import dagger.hilt.android.lifecycle.HiltViewModel
import javax.inject.Inject
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

data class ControllerState(
    val loading: Boolean = true,
    val health: ControllerHealthDto? = null,
    val stats: ControllerContentStatsDto? = null,
    val error: String? = null,
)

/** System controller desk (`/api/controller/<path>`, admin-only): health and content counts. */
@HiltViewModel
class ControllerViewModel @Inject constructor(
    private val repository: AdminRepository,
) : ViewModel() {

    private val _state = MutableStateFlow(ControllerState())
    val state: StateFlow<ControllerState> = _state.asStateFlow()

    init { refresh() }

    fun refresh() {
        _state.update { it.copy(loading = true, error = null) }
        viewModelScope.launch {
            val health = repository.controllerHealth()
            val stats = repository.contentStats()
            _state.update {
                it.copy(
                    loading = false,
                    health = health.getOrNull() ?: it.health,
                    stats = stats.getOrNull() ?: it.stats,
                    error = (health.exceptionOrNull() ?: stats.exceptionOrNull())?.message,
                )
            }
        }
    }
}

/** Controller, natively - the counterpart of the website's owner-only `/controller` desk. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ControllerScreen(
    onBack: () -> Unit,
    viewModel: ControllerViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsStateWithLifecycle()

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("Controller") },
                navigationIcon = {
                    IconButton(onClick = onBack) { Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back") }
                },
            )
        },
    ) { padding ->
        LazyColumn(
            Modifier.fillMaxSize().padding(padding).padding(horizontal = 16.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            state.error?.let { item { AiErrorState(it, onRetry = viewModel::refresh) } }
            if (state.loading) item { AiLoadingState("Loading controller data…") }
            state.health?.let { health ->
                item {
                    StatCard("Server health") {
                        Line("Status", health.status.ifBlank { "unknown" })
                        Line("Uptime", "%d h %d m".format((health.uptime / 3600).toInt(), ((health.uptime % 3600) / 60).toInt()))
                        Line("Checked at", health.timestamp.take(19).replace('T', ' '))
                    }
                }
            }
            state.stats?.let { stats ->
                item {
                    StatCard("Content") {
                        Line("Levels", "${stats.levels}")
                        Line("Classes", "${stats.classes}")
                        Line("Subjects", "${stats.subjects}")
                        Line("Chapters", "${stats.chapters}")
                        Line("Topics", "${stats.topics}")
                        Line("Resources", "${stats.resources}")
                        Line("Users", "${stats.users}")
                    }
                }
            }
        }
    }
}

@Composable
private fun StatCard(title: String, content: @Composable () -> Unit) {
    Column(
        Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(14.dp))
            .background(MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.35f))
            .padding(12.dp),
        verticalArrangement = Arrangement.spacedBy(4.dp),
    ) {
        Text(title, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
        content()
    }
}

@Composable
private fun Line(label: String, value: String) {
    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
        Text(label, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
        Text(value, style = MaterialTheme.typography.bodySmall, fontWeight = FontWeight.SemiBold)
    }
}
