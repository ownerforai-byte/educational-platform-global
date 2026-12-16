package com.ravikisan.platform.compose.ui.screens.exams

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.ravikisan.platform.compose.ui.screens.mynotes.AccessLevel
import com.ravikisan.platform.compose.ui.screens.mynotes.SectionLockedCard

/**
 * /exams/{track} — NEB / CEE / IOE preparation map (Wave 3 cluster E), mirroring
 * features/mock-exam/components/exam-track.tsx (ExamTrackPage): back link, doc
 * toolbar, numbered Preparation Map steps, "Start With These Routes" resource
 * links (navigate to the existing study surfaces) and the academic notice.
 * Plus-gated like navigation.ts. Static content — the website fetches nothing.
 */
@Composable
fun ExamTrackScreen(
    track: String,
    viewModel: ExamHubViewModel = hiltViewModel(),
    onBack: () -> Unit = {},
    onNavigatePath: (String) -> Unit = {},
    onGoHome: () -> Unit = {},
) {
    val data = viewModel.track(track)
    if (!viewModel.unlocked) {
        SectionLockedCard(
            title = data?.title ?: "Exam Track",
            description = "Entrance and board exam preparation maps.",
            onGoHome = onGoHome,
            current = viewModel.tier,
            required = AccessLevel.PLUS,
        )
        return
    }
    if (data == null) {
        Column(Modifier.fillMaxSize().padding(24.dp)) {
            Text("Unknown exam track.", style = MaterialTheme.typography.bodyLarge)
            TextButton(onClick = onBack) { Text("Back to Exam Hub") }
        }
        return
    }
    LazyColumn(
        modifier = Modifier.fillMaxSize().padding(horizontal = 16.dp),
        contentPadding = PaddingValues(vertical = 16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        item { TextButton(onClick = onBack, contentPadding = PaddingValues(0.dp)) { Text("← Back to Exam Hub") } }
        item {
            Card(Modifier.fillMaxWidth()) {
                Column(Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text("Docs Viewer · ${data.eyebrow}", style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.primary)
                    Text(data.title, style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
                    Text(data.intro, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.padding(top = 6.dp)) {
                        MetaBadge(data.eyebrow)
                        MetaBadge("${data.steps.size} Preparation Steps")
                        MetaBadge("${data.resources.size} Live Resources")
                    }
                }
            }
        }
        item {
            Text("Preparation Map", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
            Text(
                "Recommended step-by-step track to maximize retention and exam performance.",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
        itemsIndexed(data.steps) { index, step ->
            Card(Modifier.fillMaxWidth()) {
                Column(Modifier.padding(16.dp)) {
                    Text("0${index + 1}", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.primary)
                    Text(step.title, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold, modifier = Modifier.padding(top = 6.dp))
                    Text(step.body, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.padding(top = 2.dp))
                }
            }
        }
        item {
            Text("Start With These Routes", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
            Text(
                "Curated entrance-prep materials, standalone apps, and chapter routes.",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
        itemsIndexed(data.resources) { _, resource ->
            Card(Modifier.fillMaxWidth().clickable { onNavigatePath(resource.href) }) {
                Column(Modifier.padding(16.dp)) {
                    Text(resource.meta.uppercase(), style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.primary)
                    Text(resource.label, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold, modifier = Modifier.padding(top = 2.dp))
                    Text(resource.description, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.padding(top = 2.dp))
                }
            }
        }
        item {
            Card(
                Modifier.fillMaxWidth(),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.tertiaryContainer),
            ) {
                Column(Modifier.padding(16.dp)) {
                    Text("Important Academic Notice", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold)
                    Text(data.note, style = MaterialTheme.typography.bodySmall, modifier = Modifier.padding(top = 4.dp))
                }
            }
        }
    }
}

@Composable
private fun MetaBadge(text: String) {
    Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant)) {
        Text(text, style = MaterialTheme.typography.labelSmall, modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp))
    }
}