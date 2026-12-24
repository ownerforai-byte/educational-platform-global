package com.ravikisan.platform.compose.ui.screens.diagramstudio

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.Send
import androidx.compose.material3.Button
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Button
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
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
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import coil.compose.AsyncImage
import com.ravikisan.platform.compose.data.api.ImageHistoryItem
import com.ravikisan.platform.compose.ui.screens.ai.AiEmptyState
import com.ravikisan.platform.compose.ui.screens.ai.AiErrorState
import com.ravikisan.platform.compose.ui.screens.ai.AiToolShellHeader
import com.ravikisan.platform.compose.ui.screens.ai.SvgFigure

/**
 * Diagram Studio, natively. The native counterpart of the website's Diagram Hub
 * (`/mind-studio`): describe a figure, the DRAW agent writes a labelled SVG and
 * the FETCH agent streams related images, then everything drawn is listed in
 * your history. All of it runs through the same `/api/ai/figure/agents` and
 * `/api/ai/image-history` endpoints, so the app and website show one account.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun DiagramStudioScreen(
    onBack: () -> Unit,
    onOpenUrl: (String) -> Unit,
    viewModel: DiagramStudioViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsStateWithLifecycle()

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("Diagram Studio") },
                navigationIcon = { BackButton(onBack) },
            )
        },
    ) { padding ->
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
                .padding(horizontal = 16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            item {
                AiToolShellHeader(
                    title = "Draw any academic figure",
                    description = "Describe a labelled diagram, an apparatus or a process. Every part is labelled with its detail.",
                )
            }
            item { PromptBar(state.prompt, state.drawing, viewModel::onPromptChange, viewModel::draw) }
            state.error?.let { item { AiErrorState(it, onRetry = viewModel::draw) } }
            state.figureError?.let { item { AiErrorState(it, onRetry = viewModel::draw) } }
            state.figure?.let { figure ->
                item { FigureCard(figure) }
            }
            if (state.drawing && state.figure == null) {
                item {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        CircularProgressIndicator(Modifier.size(18.dp), strokeWidth = 2.dp)
                        Text("Drawing your figure and fetching related images…", style = MaterialTheme.typography.bodySmall)
                    }
                }
            }
            if (state.related.isNotEmpty()) {
                item {
                    Text(
                        "Related images (${state.related.size}${if (state.relatedTarget > 0) "/${state.relatedTarget}" else ""})",
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.Bold,
                    )
                }
                item {
                    LazyRow(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        items(state.related) { image ->
                            AsyncImage(
                                model = image.url,
                                contentDescription = image.title,
                                modifier = Modifier
                                    .size(150.dp, 110.dp)
                                    .clip(RoundedCornerShape(12.dp))
                                    .background(MaterialTheme.colorScheme.surfaceVariant)
                                    .clickable { onOpenUrl(image.page ?: image.url) },
                            )
                        }
                    }
                }
            }
            item {
                Text(
                    "Your history (${state.filteredHistory.size})",
                    style = MaterialTheme.typography.titleSmall,
                    fontWeight = FontWeight.Bold,
                    modifier = Modifier.padding(top = 8.dp),
                )
            }
            item {
                val figures = state.history.count { it.kind == "figure" }
                val pictures = state.history.count { it.kind != "figure" }
                LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    item { FilterChip(state.historyFilter == "all", { viewModel.setFilter("all") }, { Text("All") }) }
                    if (figures > 0) item { FilterChip(state.historyFilter == "figure", { viewModel.setFilter("figure") }, { Text("Figures") }) }
                    if (pictures > 0) item { FilterChip(state.historyFilter == "picture", { viewModel.setFilter("picture") }, { Text("Pictures") }) }
                }
            }
            if (state.filteredHistory.isEmpty()) {
                item {
                    AiEmptyState(
                        title = "No drawings yet",
                        description = "Describe a figure above and it will be saved to your history.",
                    )
                }
            } else {
                items(state.filteredHistory) { item ->
                    HistoryCard(item, onOpenUrl)
                }
            }
            item { Box(Modifier.height(24.dp)) }
        }
    }
}

@Composable
private fun PromptBar(prompt: String, drawing: Boolean, onChange: (String) -> Unit, onSend: () -> Unit) {
    Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        OutlinedTextField(
            value = prompt,
            onValueChange = onChange,
            modifier = Modifier.weight(1f),
            placeholder = { Text("e.g. labelled human heart with all chambers and valves") },
            maxLines = 3,
            shape = RoundedCornerShape(14.dp),
        )
        IconButton(
            onClick = onSend,
            enabled = prompt.isNotBlank() && !drawing,
            modifier = Modifier
                .size(48.dp)
                .clip(RoundedCornerShape(14.dp))
                .background(MaterialTheme.colorScheme.primary),
        ) {
            Icon(
                Icons.AutoMirrored.Filled.Send,
                contentDescription = "Draw",
                tint = MaterialTheme.colorScheme.onPrimary,
            )
        }
    }
}

@Composable
private fun FigureCard(figure: DrawnFigure) {
    Column(
        Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(16.dp))
            .border(1.dp, MaterialTheme.colorScheme.outlineVariant, RoundedCornerShape(16.dp))
            .padding(12.dp),
        verticalArrangement = Arrangement.spacedBy(6.dp),
    ) {
        SvgFigure(figure.svg, Modifier.fillMaxWidth().heightIn(min = 220.dp))
        if (figure.caption.isNotBlank()) {
            Text(figure.caption, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
        figure.kind?.let { kind ->
            Box(
                Modifier
                    .clip(RoundedCornerShape(50))
                    .background(MaterialTheme.colorScheme.secondaryContainer)
                    .padding(horizontal = 10.dp, vertical = 4.dp),
            ) {
                Text(
                    kind,
                    style = MaterialTheme.typography.labelMedium,
                    color = MaterialTheme.colorScheme.onSecondaryContainer,
                )
            }
        }
    }
}

@Composable
private fun HistoryCard(item: ImageHistoryItem, onOpenUrl: (String) -> Unit) {
    Column(
        Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(14.dp))
            .background(MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.3f))
            .padding(10.dp),
        verticalArrangement = Arrangement.spacedBy(6.dp),
    ) {
        Text(item.prompt, style = MaterialTheme.typography.bodySmall, fontWeight = FontWeight.SemiBold, maxLines = 2)
        when {
            !item.svg.isNullOrBlank() -> SvgFigure(item.svg, Modifier.fillMaxWidth().heightIn(min = 160.dp))
            !item.url.isNullOrBlank() -> AsyncImage(
                model = item.url,
                contentDescription = item.caption ?: item.prompt,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(180.dp)
                    .clip(RoundedCornerShape(10.dp))
                    .clickable { onOpenUrl(item.url) },
            )
        }
        val meta = listOfNotNull(item.kind, item.archetype, item.engine, item.createdAt.take(10).ifBlank { null })
        if (meta.isNotEmpty()) {
            Text(meta.joinToString(" · "), style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
    }
}

@Composable
private fun BackButton(onBack: () -> Unit) {
    IconButton(onClick = onBack) {
        Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back")
    }
}
