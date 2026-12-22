package com.ravikisan.platform.compose.ui.screens.srs

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun FlashcardChapterPicker(state: SrsUiState, onLoad: (Int) -> Unit, onDismiss: () -> Unit,
                           onSelect: (Triple<String, String, String>) -> Unit) {
    var query by remember(state.chapterClass) { mutableStateOf("") }
    var subject by remember(state.chapterClass) { mutableStateOf<String?>(null) }
    val subjects = state.chapterOptions.groupingBy { it.second }.eachCount()
    val matches = state.chapterOptions.filter {
        (subject == null || subject == it.second) && it.third.contains(query.trim(), ignoreCase = true)
    }
    ModalBottomSheet(onDismissRequest = onDismiss, sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)) {
        Column(Modifier.fillMaxWidth().fillMaxHeight(.82f).imePadding().padding(horizontal = 16.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text("Pick app chapter", Modifier.weight(1f), style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                TextButton(onClick = onDismiss) { Text("Close") }
            }
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                for (grade in 9..12) {
                    FilterChip(selected = state.chapterClass == grade, onClick = { onLoad(grade) },
                        label = { Text("Class $grade", style = MaterialTheme.typography.labelSmall) })
                }
            }
            OutlinedTextField(query, { query = it }, Modifier.fillMaxWidth(), singleLine = true,
                placeholder = { Text("Search chapters in Class ${state.chapterClass}") })
            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                item { FilterChip(subject == null, { subject = null }, label = { Text("All") }) }
                items(subjects.keys.toList()) { name ->
                    FilterChip(subject == name, { subject = name }, label = { Text("$name  ${subjects[name]}") })
                }
            }
            if (state.chaptersLoading) LinearProgressIndicator(Modifier.fillMaxWidth())
            if (state.chapterLoadFailed) TextButton(onClick = { onLoad(state.chapterClass) }) { Text("Some chapters unavailable · Retry") }
            if (matches.isEmpty() && !state.chaptersLoading) Text("No matching chapters. Try another subject or class.")
            key(subject, query, state.chapterClass) {
                LazyColumn(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    itemsIndexed(matches) { index, chapter ->
                        OutlinedCard(onClick = { onSelect(chapter) }, modifier = Modifier.fillMaxWidth()) {
                            Row(Modifier.padding(14.dp), verticalAlignment = Alignment.CenterVertically) {
                                Text("${index + 1}", color = MaterialTheme.colorScheme.primary)
                                Column(Modifier.padding(horizontal = 12.dp).weight(1f)) {
                                    Text(chapter.first, fontWeight = FontWeight.SemiBold)
                                    Text(chapter.second, style = MaterialTheme.typography.labelSmall)
                                }
                                Text("›")
                            }
                        }
                    }
                }
            }
        }
    }
}
