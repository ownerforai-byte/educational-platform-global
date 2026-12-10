package com.ravikisan.platform.compose.ui.screens.info

import android.content.Context
import androidx.compose.foundation.background
import androidx.compose.foundation.border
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
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.ravikisan.platform.compose.BuildConfig
import com.ravikisan.platform.compose.core.i18n.LocalStrings
import com.ravikisan.platform.compose.navigation.Routes
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json

/**
 * Native `/plans` — access levels, not a shop.
 *
 * Two generated inputs drive this screen:
 *  - `assets/info/plans.json` (tier cards: name, audience, bullets, CTA) from
 *    `frontend/components/plans/tier-cards.tsx`
 *  - `assets/info/features.json` (section × tier matrix) — reused to answer
 *    "how many sections does this plan open?" without a second data source.
 *
 * There is deliberately no checkout here: digital goods are sold on the website
 * only, which is what keeps the Play listing compliant. The purchase CTA opens
 * the web page in the browser.
 */
@Serializable
data class PlanCard(
    val id: String = "",
    val name: String = "",
    val who: String = "",
    val features: List<String> = emptyList(),
    val ctaLabel: String? = null,
    val ctaHref: String? = null,
)

@Serializable
private data class PlansFile(val cards: List<PlanCard> = emptyList())

private val plansJson = Json { ignoreUnknownKeys = true }

private fun loadPlanCards(context: Context): List<PlanCard> = try {
    context.assets.open("info/plans.json").bufferedReader().use { reader ->
        plansJson.decodeFromString(PlansFile.serializer(), reader.readText()).cards
    }
} catch (_: Exception) {
    emptyList()
}

@Composable
fun PlansScreen(
    onNavigateRoute: (String) -> Unit,
    modifier: Modifier = Modifier,
) {
    val strings = LocalStrings.current
    val context = LocalContext.current
    val uriHandler = LocalUriHandler.current
    val cards = remember { loadPlanCards(context) }
    val coverage = remember { loadCoverage(context) }
    val scheme = MaterialTheme.colorScheme

    LazyColumn(
        modifier = modifier.fillMaxSize(),
        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 16.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        item(key = "hero") {
            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(
                    "PLANS & ACCESS",
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.Bold,
                    color = scheme.primary,
                )
                Text(
                    "Plans for every stage of learning.",
                    style = MaterialTheme.typography.headlineSmall,
                    fontWeight = FontWeight.Bold,
                )
                Text(
                    "Each plan opens a different set of study sections. Choose the one " +
                        "that fits how you study.",
                    style = MaterialTheme.typography.bodySmall,
                    color = scheme.onSurfaceVariant,
                )
                Text(
                    "Create your account and sign in to open your study home.",
                    style = MaterialTheme.typography.bodySmall,
                )
            }
        }

        items(cards, key = { it.id }) { card ->
            val opens = coverage?.opens?.get(card.id)
            Column(
                Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(14.dp))
                    .background(scheme.surfaceVariant.copy(alpha = 0.35f))
                    .border(1.dp, scheme.outlineVariant.copy(alpha = 0.4f), RoundedCornerShape(14.dp))
                    .padding(14.dp),
                verticalArrangement = Arrangement.spacedBy(4.dp),
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Text(
                        card.name,
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold,
                    )
                    Text(
                        if (card.id == "guest") "Free" else if (card.id == "owner") "Full" else "Plan",
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.Bold,
                        color = scheme.primary,
                    )
                }
                if (card.who.isNotBlank()) {
                    Text(
                        card.who,
                        style = MaterialTheme.typography.bodySmall,
                        color = scheme.onSurfaceVariant,
                    )
                }
                if (opens != null && coverage != null) {
                    Text(
                        "Opens $opens of ${coverage.total} sections",
                        style = MaterialTheme.typography.labelMedium,
                        fontWeight = FontWeight.SemiBold,
                        color = scheme.primary,
                    )
                }
                card.features.forEach { feature ->
                    Row(
                        modifier = Modifier.padding(top = 3.dp),
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                    ) {
                        Text("•", style = MaterialTheme.typography.bodySmall, color = scheme.onSurfaceVariant)
                        Text(feature, style = MaterialTheme.typography.bodySmall)
                    }
                }
                card.ctaLabel?.let { label ->
                    Box(
                        Modifier
                            .padding(top = 8.dp)
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(10.dp))
                            .background(scheme.primary.copy(alpha = 0.10f))
                            .clickable {
                                val href = card.ctaHref
                                if (href != null && href.startsWith("/")) {
                                    val native = routeForWebPath(href)
                                    if (native != null) {
                                        onNavigateRoute(native)
                                    } else {
                                        uriHandler.openUri("${BuildConfig.WEB_ROOT}$href")
                                    }
                                } else {
                                    onNavigateRoute(Routes.AUTH_SIGNUP)
                                }
                            }
                            .padding(horizontal = 12.dp, vertical = 10.dp),
                    ) {
                        Text(
                            label,
                            style = MaterialTheme.typography.labelLarge,
                            fontWeight = FontWeight.SemiBold,
                            color = scheme.primary,
                        )
                    }
                }
            }
        }

        item(key = "matrix-cta") {
            Box(
                Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(10.dp))
                    .background(scheme.surfaceVariant.copy(alpha = 0.5f))
                    .clickable { onNavigateRoute(Routes.FEATURES) }
                    .padding(12.dp),
            ) {
                Column {
                    Text(
                        "What each plan opens",
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.Bold,
                    )
                    Text(
                        "A ✓ means the section is included in that plan. Open the full " +
                            "feature matrix to compare every section side by side.",
                        style = MaterialTheme.typography.bodySmall,
                        color = scheme.onSurfaceVariant,
                    )
                }
            }
        }

        item(key = "footer") {
            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text(
                    "Plans and sparks are separate: a plan decides which sections open, " +
                        "sparks cover supported note, past-question and AI unlocks. Check " +
                        "your account for the current balance.",
                    style = MaterialTheme.typography.bodySmall,
                    color = scheme.onSurfaceVariant,
                )
                Text(
                    "Questions: ${strings.supportEmail}",
                    style = MaterialTheme.typography.bodySmall,
                    fontWeight = FontWeight.Medium,
                )
                Box(
                    Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(10.dp))
                        .background(scheme.primary.copy(alpha = 0.10f))
                        .clickable { onNavigateRoute(Routes.CONTACT) }
                        .padding(12.dp),
                ) {
                    Text(
                        "Ask about access",
                        style = MaterialTheme.typography.labelLarge,
                        fontWeight = FontWeight.SemiBold,
                        color = scheme.primary,
                    )
                }
            }
        }
    }
}

/**
 * "Opens N of 47 sections" per tier, derived from the same `features.json` the
 * Features screen renders — one generated matrix, two screens, no drift.
 */
private data class Coverage(val opens: Map<String, Int>, val total: Int)

private fun loadCoverage(context: Context): Coverage? = try {
    val raw = context.assets.open("info/features.json").bufferedReader().use { it.readText() }
    val parsed = Json { ignoreUnknownKeys = true }
        .decodeFromString(FeaturesCountFile.serializer(), raw)
    val rankById = parsed.tiers.associate { it.id to it.rank }
    val opens = parsed.tiers.associate { tier ->
        tier.id to parsed.sections.count { section ->
            (rankById[section.minTier] ?: 0) <= tier.rank
        }
    }
    Coverage(opens = opens, total = parsed.sections.size)
} catch (_: Exception) {
    null
}

@kotlinx.serialization.Serializable
private data class FeaturesCountFile(
    val tiers: List<FeatureTier> = emptyList(),
    val sections: List<FeatureSection> = emptyList(),
)

/** `/home` → `home`, `/plans` → `plans`; anything unknown returns null. */
private fun routeForWebPath(path: String): String? = when (path.trimEnd('/')) {
    "/home" -> Routes.HOME
    "/plans" -> Routes.PLANS
    "/features" -> Routes.FEATURES
    "/help" -> Routes.HELP
    "/contact" -> Routes.CONTACT
    "/about" -> Routes.ABOUT
    "/signup" -> Routes.AUTH_SIGNUP
    "/login" -> Routes.AUTH_LOGIN
    else -> null
}
