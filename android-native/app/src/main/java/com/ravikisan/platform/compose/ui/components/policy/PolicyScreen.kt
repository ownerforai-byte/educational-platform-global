package com.ravikisan.platform.compose.ui.components.policy

import android.content.Context
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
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
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json

/**
 * Native small-policy pages (owner directive 2026-12-08): Terms of Service,
 * Privacy Policy and Contact render directly in the app from
 * `assets/policy/pages.json` — no website WebView for the small pages.
 *
 * The asset is generated from the live Next.js sources by
 * `scripts/build/native-policy-pages.mjs`, so there is one source of truth:
 * edit the web page, re-run the script, rebuild the app. Confidential details
 * arrive pre-blurred in the text ("[Confidential details are hidden — talk with
 * the owner…]", matching the web's LegalBlurGate/ConfidentialBlur rule).
 */
@Serializable
data class PolicySection(val heading: String? = null, val paragraphs: List<String> = emptyList())

@Serializable
data class PolicyPage(
    val id: String,
    val title: String,
    val updated: String? = null,
    val intro: String? = null,
    val sections: List<PolicySection> = emptyList(),
)

@Serializable
private data class PolicyFile(val pages: List<PolicyPage> = emptyList())

private val policyJson = Json { ignoreUnknownKeys = true }

fun loadPolicyPage(context: Context, pageId: String): PolicyPage? = try {
    context.assets.open("policy/pages.json").bufferedReader().use { reader ->
        policyJson.decodeFromString(PolicyFile.serializer(), reader.readText())
            .pages.firstOrNull { it.id == pageId }
    }
} catch (_: Exception) {
    null
}

@Composable
fun PolicyScreen(pageId: String, modifier: Modifier = Modifier) {
    val context = LocalContext.current
    val page = remember(pageId) { loadPolicyPage(context, pageId) }
    Column(modifier = modifier.fillMaxSize()) {
        if (page == null) {
            Column(Modifier.padding(24.dp)) {
                Text(
                    "This page isn't available right now.",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.SemiBold,
                )
                Text(
                    "Please try again in a moment. If it keeps happening, contact support.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
            return
        }
        LazyColumn(
            modifier = Modifier.fillMaxSize(),
            contentPadding = PaddingValues(horizontal = 16.dp, vertical = 16.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            item {
                Text(page.title, style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
                page.updated?.let {
                    Text(
                        "Last updated: $it",
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }
            page.intro?.let { intro ->
                item {
                    Box(
                        Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(12.dp))
                            .background(MaterialTheme.colorScheme.primary.copy(alpha = 0.08f))
                            .padding(12.dp),
                    ) {
                        Text(intro, style = MaterialTheme.typography.bodySmall)
                    }
                }
            }
            page.sections.forEach { section ->
                item(key = section.heading) {
                    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        section.heading?.let {
                            Text(
                                it,
                                style = MaterialTheme.typography.titleSmall,
                                fontWeight = FontWeight.Bold,
                                color = MaterialTheme.colorScheme.onSurface,
                            )
                        }
                        section.paragraphs.forEach { paragraph ->
                            val confidential = paragraph.startsWith("[Confidential")
                            Text(
                                paragraph,
                                style = MaterialTheme.typography.bodySmall,
                                color = if (confidential) {
                                    MaterialTheme.colorScheme.onSurfaceVariant
                                } else {
                                    MaterialTheme.colorScheme.onSurface
                                },
                            )
                        }
                    }
                }
            }
        }
    }
}
