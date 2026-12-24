package com.ravikisan.platform.compose.ui.screens.about

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp

/**
 * /official-sources — native port of `frontend/app/official-sources/page.tsx`
 * (Google Play "Misleading Claims" compliance): the independence disclaimer
 * first, then the official government domains that publish the NEB
 * curriculum, syllabus and exam notices, then the honest split of what
 * Verner adds on top.
 *
 * Every external link opens in the device browser via [onOpenUrl] (the
 * website opens them with target="_blank"), never inside a WebView.
 */
@Composable
fun OfficialSourcesScreen(
    onOpenUrl: (String) -> Unit = {},
    onOpenPath: (String) -> Unit = {},
) {
    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 20.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        item {
            Text(
                "PRIMARY SOURCES",
                style = MaterialTheme.typography.labelSmall,
                fontWeight = FontWeight.ExtraBold,
                color = MaterialTheme.colorScheme.primary,
            )
            Text(
                "Where this syllabus actually comes from.",
                style = MaterialTheme.typography.headlineSmall,
                fontWeight = FontWeight.Bold,
            )
            Text(
                "Verner is a study layer. The curriculum, the syllabus and the examinations are " +
                    "published by Government of Nepal bodies — here they are, in one place, so you " +
                    "can always check the primary document.",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }

        item {
            OwnerPanel(title = "Independence disclaimer", eyebrow = "Read this first") {
                Text(
                    "Disclaimer: $INDEPENDENCE_DISCLAIMER",
                    style = MaterialTheme.typography.bodySmall,
                )
                Text(
                    "In practice: the syllabus structure, unit order and examination framing here " +
                        "are aligned to the official CDC curriculum and NEB examination pattern, " +
                        "but the notes, past-paper solutions, diagrams, labs and AI answers are " +
                        "written by Verner. Only the authorities below can confirm an official " +
                        "date, marking scheme or curriculum change.",
                    style = MaterialTheme.typography.bodySmall,
                )
            }
        }

        item {
            OwnerPanel(title = "Official government sources", eyebrow = "The primary documents") {
                Text(
                    "Every link opens the authority's own website in your browser. Open them " +
                        "directly for the current curriculum, notices and results — especially " +
                        "before quoting a date or a rule.",
                    style = MaterialTheme.typography.bodySmall,
                )
            }
        }

        items(OFFICIAL_GOVERNMENT_SOURCES, key = { it.url }) { source ->
            Card(Modifier.fillMaxWidth()) {
                Row(Modifier.padding(14.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text(
                        source.abbr,
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.ExtraBold,
                        color = MaterialTheme.colorScheme.primary,
                        modifier = Modifier
                            .clip(RoundedCornerShape(8.dp))
                            .padding(4.dp),
                    )
                    Column(Modifier.weight(1f)) {
                        Text(source.name, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                        Text(
                            source.url,
                            style = MaterialTheme.typography.bodySmall,
                            fontWeight = FontWeight.SemiBold,
                            color = MaterialTheme.colorScheme.primary,
                            modifier = Modifier
                                .padding(top = 2.dp)
                                .fillMaxWidth(),
                        )
                        Text(
                            source.publishes,
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            modifier = Modifier.padding(top = 4.dp),
                        )
                        OutlinedButton(
                            onClick = { onOpenUrl(source.url) },
                            modifier = Modifier.padding(top = 6.dp),
                        ) { Text("Open ${source.abbr}") }
                    }
                }
            }
        }

        item {
            OwnerPanel(title = "What Verner adds, and what stays official", eyebrow = "The honest split") {
                Bullet("Aligned, not issued. Units and topics follow the published curriculum; the wording, examples and explanations are Verner's own.")
                Bullet("Past questions are reproduced for practice. They are not an official marking service and are not endorsed by NEB.")
                Bullet("AI answers can be wrong. Verner is study support; check calculations and facts against your textbook and the official documents.")
                Bullet("Official notice beats this app. Where an exam date, routine or syllabus change is announced, the authority's notice is decisive.")
                OutlinedButton(onClick = { onOpenPath("/legal/attribution") }) { Text("Read the content licences") }
            }
        }

        item {
            OwnerPanel(title = "Found a mismatch?", eyebrow = "Corrections") {
                Text(
                    "If a unit here no longer matches the official curriculum, or a fact " +
                        "contradicts the current textbook, report it with the page URL and the " +
                        "official reference so it can be corrected at the source.",
                    style = MaterialTheme.typography.bodySmall,
                )
                OutlinedButton(onClick = { onOpenPath("/contact") }) { Text("Report a correction") }
            }
        }
    }
}

@Composable
private fun OwnerPanel(
    title: String,
    eyebrow: String,
    content: @Composable () -> Unit,
) {
    Card(
        Modifier.fillMaxWidth(),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant),
    ) {
        Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
            Text(
                eyebrow.uppercase(),
                style = MaterialTheme.typography.labelSmall,
                fontWeight = FontWeight.Bold,
                color = MaterialTheme.colorScheme.primary,
            )
            Text(title, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
            content()
        }
    }
}

@Composable
private fun Bullet(text: String) {
    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
        Text("•", style = MaterialTheme.typography.bodySmall)
        Text(text, style = MaterialTheme.typography.bodySmall)
    }
}
