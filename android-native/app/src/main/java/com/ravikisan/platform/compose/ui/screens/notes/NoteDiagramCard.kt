package com.ravikisan.platform.compose.ui.screens.notes

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import coil.compose.AsyncImage
import com.ravikisan.platform.compose.core.design.RnDesign

/**
 * One diagram slot.
 *
 * The note stores a **search query**, not an image, so the picture is looked up
 * at runtime against Wikimedia Commons (the app never hot-links or invents one).
 * The file's licence is shown with it, and the Google-image action stays
 * available as the escape hatch when Commons has nothing drawn for the topic.
 */
@Composable
fun NoteDiagramCard(
    diagram: NoteDiagramSlot,
    caption: String,
    modifier: Modifier = Modifier,
) {
    val scheme = MaterialTheme.colorScheme
    val viewModel: NoteDiagramViewModel = hiltViewModel()
    val images by viewModel.images.collectAsStateWithLifecycle()
    val loading by viewModel.loading.collectAsStateWithLifecycle()
    val uriHandler = androidx.compose.ui.platform.LocalUriHandler.current

    LaunchedEffect(diagram.searchQuery) { viewModel.load(diagram.searchQuery) }

    val found = images[diagram.searchQuery].orEmpty()
    val image = found.firstOrNull()
    val stillLoading = diagram.searchQuery.trim() in loading

    Column(
        modifier = modifier
            .fillMaxWidth()
            .border(RnDesign.Hairline, scheme.outlineVariant, RnDesign.CardShape),
    ) {
        when {
            diagram.imageUrl != null -> AsyncImage(
                model = diagram.imageUrl,
                contentDescription = diagram.caption,
                contentScale = ContentScale.Fit,
                modifier = Modifier.fillMaxWidth().height(220.dp),
            )

            image != null -> AsyncImage(
                model = image.url,
                contentDescription = diagram.caption.ifBlank { caption },
                contentScale = ContentScale.Fit,
                modifier = Modifier.fillMaxWidth().height(220.dp),
            )

            stillLoading -> Box(
                modifier = Modifier.fillMaxWidth().height(96.dp),
                contentAlignment = Alignment.Center,
            ) {
                Text(
                    "Finding a licensed diagram…",
                    style = MaterialTheme.typography.labelSmall,
                    color = scheme.onSurfaceVariant,
                )
            }
        }

        Column(
            modifier = Modifier
                .fillMaxWidth()
                .background(scheme.surfaceVariant.copy(alpha = 0.3f))
                .padding(10.dp),
            verticalArrangement = Arrangement.spacedBy(4.dp),
        ) {
            Text(
                diagram.caption.ifBlank { "Diagram" },
                style = MaterialTheme.typography.bodySmall,
                color = scheme.onSurface,
            )
            if (image != null) {
                Text(
                    "Wikimedia Commons · ${image.license}",
                    style = MaterialTheme.typography.labelSmall,
                    color = scheme.onSurfaceVariant,
                )
            } else if (!stillLoading) {
                Text(
                    "No drawn diagram on Commons for this topic.",
                    style = MaterialTheme.typography.labelSmall,
                    color = scheme.onSurfaceVariant,
                )
            }
            if (diagram.searchQuery.isNotBlank()) {
                val encoded = android.net.Uri.encode(diagram.searchQuery)
                Text(
                    "Search Google Images",
                    style = MaterialTheme.typography.labelMedium,
                    fontWeight = FontWeight.SemiBold,
                    color = scheme.primary,
                    modifier = Modifier
                        .clickable {
                            uriHandler.openUri("https://www.google.com/search?tbm=isch&q=$encoded")
                        }
                        .padding(vertical = 6.dp),
                )
            }
        }
    }
}
