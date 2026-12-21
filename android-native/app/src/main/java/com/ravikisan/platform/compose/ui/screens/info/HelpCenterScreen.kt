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
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.ravikisan.platform.compose.core.i18n.LocalStrings
import com.ravikisan.platform.compose.navigation.Routes
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json

/**
 * Native Help Center (Phase B of docs/native-webview-retirement-plan.md).
 *
 * Replaces the `/help` WebView. The FAQ copy is NOT duplicated here: it is
 * extracted from `frontend/lib/platform-content.ts` by
 * `content-tools/native-info-pages.ts` into `assets/info/help.json`, so the
 * website stays the single source of truth and the screen works with no
 * network at all.
 */
@Serializable
data class HelpItem(
    val category: String = "",
    val question: String = "",
    val answer: String = "",
)

@Serializable
private data class HelpFile(val items: List<HelpItem> = emptyList())

private val helpJson = Json { ignoreUnknownKeys = true }

fun loadHelpItems(context: Context): List<HelpItem> = try {
    context.assets.open("info/help.json").bufferedReader().use { reader ->
        helpJson.decodeFromString(HelpFile.serializer(), reader.readText()).items
    }
} catch (_: Exception) {
    emptyList()
}

private data class HelpShortcut(val title: String, val text: String, val label: String, val route: String)

@Composable
fun HelpCenterScreen(
    onNavigateRoute: (String) -> Unit,
    modifier: Modifier = Modifier,
) {
    val strings = LocalStrings.current
    val context = LocalContext.current
    val items = remember { loadHelpItems(context) }
    var query by remember { mutableStateOf("") }
    var expanded by remember { mutableStateOf<Set<String>>(emptySet()) }
    androidx.activity.compose.BackHandler(enabled = query.isNotEmpty() || expanded.isNotEmpty()) {
        if (expanded.isNotEmpty()) expanded = emptySet() else query = ""
    }

    val results = remember(query, items) {
        val q = query.trim()
        if (q.isEmpty()) {
            items
        } else {
            items.filter {
                it.question.contains(q, ignoreCase = true) ||
                    it.answer.contains(q, ignoreCase = true) ||
                    it.category.contains(q, ignoreCase = true)
            }
        }
    }
    val grouped = remember(results) { results.groupBy { it.category } }

    val shortcuts = listOf(
        HelpShortcut(
            "New here?",
            "Start with the study workflow.",
            "How it works",
            Routes.HOW_IT_WORKS,
        ),
        HelpShortcut(
            "Need to report something?",
            "Prepare the details that make a support request useful.",
            "Contact checklist",
            Routes.CONTACT,
        ),
        HelpShortcut(
            "Checking an exam notice?",
            "Verify the source before relying on a date or deadline.",
            "Verify a notice",
            Routes.NEB_UPDATES,
        ),
    )

    LazyColumn(
        modifier = modifier.fillMaxSize(),
        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 16.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        item {
            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(
                    strings.helpCenter,
                    style = MaterialTheme.typography.headlineSmall,
                    fontWeight = FontWeight.Bold,
                )
                Text(
                    "Find out how accounts, access and sparks work, or narrow down a problem before getting in touch.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }

        items(shortcuts, key = { it.title }) { shortcut ->
            Box(
                Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(12.dp))
                    .background(MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.5f))
                    .clickable { onNavigateRoute(shortcut.route) }
                    .padding(12.dp),
            ) {
                Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                    Text(
                        shortcut.title,
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.SemiBold,
                    )
                    Text(
                        shortcut.text,
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                    Text(
                        shortcut.label,
                        style = MaterialTheme.typography.labelMedium,
                        color = MaterialTheme.colorScheme.primary,
                        fontWeight = FontWeight.SemiBold,
                    )
                }
            }
        }

        item {
            OutlinedTextField(
                value = query,
                onValueChange = { query = it },
                modifier = Modifier.fillMaxWidth(),
                singleLine = true,
                shape = RoundedCornerShape(12.dp),
                placeholder = { Text(strings.searchHelp, style = MaterialTheme.typography.bodySmall) },
                trailingIcon = {
                    if (query.isNotEmpty()) {
                        TextButton(onClick = { query = "" }) { Text("Clear") }
                    }
                },
            )
        }

        if (results.isEmpty()) {
            item {
                Text(
                    strings.noResults,
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }

        grouped.forEach { (category, questions) ->
            item(key = "cat-$category") {
                Text(
                    category.uppercase(),
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.primary,
                    modifier = Modifier.padding(top = 6.dp),
                )
            }
            items(questions, key = { it.question }) { item ->
                val isOpen = item.question in expanded
                Column(
                    Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(12.dp))
                        .background(MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.35f))
                        .clickable {
                            expanded = if (isOpen) expanded - item.question else expanded + item.question
                        }
                        .padding(12.dp),
                    verticalArrangement = Arrangement.spacedBy(4.dp),
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalAlignment = Alignment.Top,
                    ) {
                        Text(
                            item.question,
                            style = MaterialTheme.typography.bodyMedium,
                            fontWeight = FontWeight.Medium,
                            modifier = Modifier.weight(1f),
                        )
                        Text(
                            if (isOpen) "–" else "+",
                            style = MaterialTheme.typography.titleMedium,
                            color = MaterialTheme.colorScheme.primary,
                        )
                    }
                    if (isOpen) {
                        Text(
                            item.answer,
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                }
            }
        }

        item(key = "footer") {
            Box(
                Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(12.dp))
                    .background(MaterialTheme.colorScheme.primary.copy(alpha = 0.08f))
                    .clickable { onNavigateRoute(Routes.CONTACT) }
                    .padding(12.dp),
            ) {
                Text(
                    "Still stuck? Open the contact checklist — it lists exactly what to include.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurface,
                )
            }
        }
    }
}
