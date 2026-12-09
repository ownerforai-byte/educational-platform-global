package com.ravikisan.platform.compose.ui.screens.info

import android.content.Context
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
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
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ravikisan.platform.compose.navigation.Routes
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json

/**
 * Native `/features` — the tier × section capability matrix.
 *
 * Generated, not authored: `content-tools/native-info-pages.ts` reads
 * `SECTIONS` from `frontend/lib/core/sections.ts` and the access ladder from
 * `frontend/lib/core/access-level.ts` into `assets/info/features.json`
 * (47 sections × 5 tiers). Adding a section to the website and re-running
 * `npm run native:info` updates this screen.
 *
 * A 5-column table does not fit a phone, so each row keeps the title and
 * description and shows the 5 tiers as compact cells — filled where that tier
 * unlocks the section.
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

/** "guest" → "GUEST", "plus" → "PLUS" — two safe characters would clip; keep 3. */
private fun shortLabel(tier: FeatureTier): String = tier.label.take(3).uppercase()

@Composable
fun FeaturesScreen(
    onNavigateRoute: (String) -> Unit,
    modifier: Modifier = Modifier,
) {
    val context = LocalContext.current
    val data = remember { loadFeatures(context) }
    val rankById = remember(data) { data.tiers.associate { it.id to it.rank } }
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
                    "A full feature grid showing exactly what each tier unlocks — from free " +
                        "flashcards to full entrance prep.",
                    style = MaterialTheme.typography.bodySmall,
                    color = scheme.onSurfaceVariant,
                )
                Text(
                    "${data.sections.size} features across ${data.tiers.size} tiers.",
                    style = MaterialTheme.typography.labelSmall,
                    color = scheme.onSurfaceVariant,
                )
            }
        }

        if (data.sections.isEmpty()) {
            item {
                Text(
                    "The feature list could not be loaded. Rebuild the app with an updated " +
                        "features asset.",
                    style = MaterialTheme.typography.bodySmall,
                    color = scheme.onSurfaceVariant,
                )
            }
        }

        items(data.sections, key = { it.id }) { section ->
            val minRank = rankById[section.minTier] ?: 0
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
                if (section.description.isNotBlank()) {
                    Text(
                        section.description,
                        style = MaterialTheme.typography.bodySmall,
                        color = scheme.onSurfaceVariant,
                    )
                }
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(top = 6.dp),
                    horizontalArrangement = Arrangement.spacedBy(4.dp),
                ) {
                    data.tiers.forEach { tier ->
                        val available = (rankById[tier.id] ?: 0) >= minRank
                        Box(
                            modifier = Modifier
                                .weight(1f)
                                .clip(RoundedCornerShape(6.dp))
                                .background(
                                    if (available) {
                                        scheme.primary.copy(alpha = 0.18f)
                                    } else {
                                        scheme.surface.copy(alpha = 0.4f)
                                    },
                                )
                                .padding(vertical = 4.dp),
                            contentAlignment = Alignment.Center,
                        ) {
                            Text(
                                if (available) "✓" else "–",
                                style = MaterialTheme.typography.labelSmall,
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold,
                                color = if (available) scheme.primary else scheme.onSurfaceVariant.copy(alpha = 0.5f),
                                textAlign = TextAlign.Center,
                            )
                        }
                    }
                }
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(4.dp),
                ) {
                    data.tiers.forEach { tier ->
                        Box(Modifier.weight(1f), contentAlignment = Alignment.Center) {
                            Text(
                                shortLabel(tier),
                                style = MaterialTheme.typography.labelSmall,
                                fontSize = 8.sp,
                                color = scheme.onSurfaceVariant,
                                textAlign = TextAlign.Center,
                            )
                        }
                    }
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
