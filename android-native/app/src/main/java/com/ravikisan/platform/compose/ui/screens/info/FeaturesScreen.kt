package com.ravikisan.platform.compose.ui.screens.info

import android.content.Context
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.ravikisan.platform.compose.navigation.Routes
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json

/**
 * Native `/features` — the feature list, with no tiers attached.
 *
 * Generated from `assets/info/features.json` (see
 * `content-tools/native-info-pages.ts`). The plan cards on `/plans` answer
 * "what does each plan include", so this screen names the features only.
 */
@Serializable
data class FeatureTier(val id: String = "", val rank: Int = 0, val label: String = "")

@Serializable
data class FeatureSection(
    val id: String = "",
    val title: String = "",
    val description: String = "",
    val minTier: String = "",
)

@Serializable
private data class FeaturesFile(
    val tiers: List<FeatureTier> = emptyList(),
    val sections: List<FeatureSection> = emptyList(),
)

private val featuresJson = Json { ignoreUnknownKeys = true }

private fun loadFeatures(context: Context): FeaturesFile = try {
    context.assets.open("info/features.json").bufferedReader().use { reader ->
        featuresJson.decodeFromString(FeaturesFile.serializer(), reader.readText())
    }
} catch (_: Exception) {
    FeaturesFile()
}

/** The generated descriptions carry the rung ("Opens at Plus."); the plan cards own that story. */
private fun featureDescription(raw: String): String =
    raw.substringBefore("Opens at").replace("Owner only.", "").trim()

@Composable
fun FeaturesScreen(
    onNavigateRoute: (String) -> Unit,
    modifier: Modifier = Modifier,
) {
    val context = LocalContext.current
    val data = remember { loadFeatures(context) }
    val scheme = MaterialTheme.colorScheme

    LazyColumn(
        modifier = modifier.fillMaxSize(),
        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 16.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        item(key = "header") {
            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text("Features", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
                Text(
                    "Everything the platform offers — from free flashcards to full entrance prep. " +
                        "What each plan includes is listed on the Plans page.",
                    style = MaterialTheme.typography.bodySmall,
                    color = scheme.onSurfaceVariant,
                )
            }
        }

        if (data.sections.isEmpty()) {
            item {
                Text(
                    "The feature list isn't available right now. Please try again shortly.",
                    style = MaterialTheme.typography.bodySmall,
                    color = scheme.onSurfaceVariant,
                )
            }
        }

        items(data.sections, key = { it.id }) { section ->
            Column(
                Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(12.dp))
                    .background(scheme.surfaceVariant.copy(alpha = 0.35f))
                    .padding(12.dp),
                verticalArrangement = Arrangement.spacedBy(4.dp),
            ) {
                Text(
                    section.title,
                    style = MaterialTheme.typography.bodyMedium,
                    fontWeight = FontWeight.SemiBold,
                )
                val description = featureDescription(section.description)
                if (description.isNotBlank()) {
                    Text(
                        description,
                        style = MaterialTheme.typography.bodySmall,
                        color = scheme.onSurfaceVariant,
                    )
                }
            }
        }

        item(key = "cta") {
            Box(
                Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(10.dp))
                    .background(scheme.primary.copy(alpha = 0.10f))
                    .clickable { onNavigateRoute(Routes.PLANS) }
                    .padding(horizontal = 12.dp, vertical = 12.dp),
            ) {
                Text(
                    "See plan pricing",
                    style = MaterialTheme.typography.labelLarge,
                    fontWeight = FontWeight.SemiBold,
                    color = scheme.primary,
                )
            }
        }
    }
}
