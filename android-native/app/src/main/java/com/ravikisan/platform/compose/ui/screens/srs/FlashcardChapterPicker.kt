package com.ravikisan.platform.compose.ui.screens.srs

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowRight
import androidx.compose.material.icons.automirrored.filled.MenuBook
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ravikisan.platform.compose.ui.theme.tabular
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.contentOrNull
import kotlinx.serialization.json.jsonArray

private data class FlashcardPickerSubject(
    val slug: String,
    val name: String,
    val chapters: List<String>,
)

private data class FlashcardPickerClass(
    val grade: Int,
    val label: String,
    val subjects: List<FlashcardPickerSubject>,
)

private val PickerAccent = Color(0xFF0B6B8A)
private val PickerAccentSoft = Color(0xFFE0F2FE)
private val PickerChipBlue = Color(0xFF0284C7)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun FlashcardChapterPicker(
    state: SrsUiState,
    onLoad: (Int) -> Unit,
    onDismiss: () -> Unit,
    onSelect: (Triple<String, String, String>) -> Unit,
) {
    val context = LocalContext.current
    val bundledClasses = remember(context) {
        runCatching {
            val raw = context.assets.open("syllabus/syllabus-tree.json").bufferedReader().use { it.readText() }
            val arr = Json.parseToJsonElement(raw).jsonArray
            val wanted = setOf(9, 10, 11, 12)
            arr.mapNotNull { elem ->
                val obj = elem as? JsonObject ?: return@mapNotNull null
                val name = (obj["name"] as? JsonPrimitive)?.contentOrNull.orEmpty().replace(" Notes", "").trim()
                val grade = name.removePrefix("Class ").trim().toIntOrNull() ?: return@mapNotNull null
                if (grade !in wanted) return@mapNotNull null
                val subs = (obj["subjects"] as? JsonArray)?.mapNotNull { sElem ->
                    val sObj = sElem as? JsonObject ?: return@mapNotNull null
                    val sSlug = (sObj["slug"] as? JsonPrimitive)?.contentOrNull.orEmpty()
                    val sName = (sObj["name"] as? JsonPrimitive)?.contentOrNull.orEmpty()
                    val units = (sObj["units"] as? JsonArray)?.mapNotNull { uElem ->
                        val uObj = uElem as? JsonObject ?: return@mapNotNull null
                        (uObj["title"] as? JsonPrimitive)?.contentOrNull?.trim()?.takeIf { it.isNotEmpty() }
                    }.orEmpty()
                    if (sName.isNotBlank() && units.isNotEmpty()) {
                        FlashcardPickerSubject(sSlug, sName, units)
                    } else null
                }.orEmpty().sortedBy { it.name.lowercase() }
                FlashcardPickerClass(grade, "Class $grade", subs)
            }.sortedBy { it.grade }
        }.getOrDefault(emptyList())
    }

    var selectedGrade by rememberSaveable {
        mutableIntStateOf(if (state.chapterClass in 9..12) state.chapterClass else 11)
    }
    var search by rememberSaveable(selectedGrade) { mutableStateOf("") }

    val activeBundledClass = bundledClasses.firstOrNull { it.grade == selectedGrade }
        ?: bundledClasses.firstOrNull()

    val fallbackSubjects = remember(state.chapterOptions) {
        state.chapterOptions
            .groupBy { it.second }
            .entries
            .sortedBy { it.key.lowercase() }
            .map { (subjectName, items) ->
                FlashcardPickerSubject(
                    slug = subjectName.lowercase().replace(Regex("[^a-z0-9]+"), "-").trim('-'),
                    name = subjectName,
                    chapters = items.map { it.first },
                )
            }
    }

    val subjects = if (activeBundledClass != null && activeBundledClass.subjects.isNotEmpty()) {
        activeBundledClass.subjects
    } else {
        fallbackSubjects
    }

    val usingBundled = bundledClasses.isNotEmpty() && activeBundledClass?.subjects?.isNotEmpty() == true

    var selectedSubjectSlug by rememberSaveable(selectedGrade) {
        val preferred = subjects.firstOrNull {
            it.name.equals(state.generatorSubject, ignoreCase = true)
        } ?: subjects.firstOrNull()
        mutableStateOf(preferred?.slug.orEmpty())
    }

    val activeSubject = subjects.firstOrNull { it.slug == selectedSubjectSlug } ?: subjects.firstOrNull()

    val filteredEntries = remember(subjects, activeSubject, search) {
        val q = search.trim()
        if (q.isEmpty()) {
            activeSubject?.chapters.orEmpty().map { title -> title to (activeSubject?.name.orEmpty()) }
        } else {
            val inActive = activeSubject?.chapters.orEmpty()
                .filter { it.contains(q, ignoreCase = true) }
                .map { it to (activeSubject?.name.orEmpty()) }
            if (inActive.isNotEmpty()) inActive
            else subjects.flatMap { sub ->
                sub.chapters
                    .filter { it.contains(q, ignoreCase = true) }
                    .map { it to sub.name }
            }
        }
    }

    ModalBottomSheet(
        onDismissRequest = onDismiss,
        sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true),
        containerColor = MaterialTheme.colorScheme.surface,
        shape = RoundedCornerShape(topStart = 24.dp, topEnd = 24.dp),
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .fillMaxHeight(0.84f)
                .imePadding()
                .navigationBarsPadding()
                .padding(horizontal = 16.dp)
                .padding(bottom = 14.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            // Header matching reference "Pick App Chapter" sheet
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                Box(
                    modifier = Modifier
                        .size(40.dp)
                        .clip(RoundedCornerShape(12.dp))
                        .background(PickerAccentSoft),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        imageVector = Icons.AutoMirrored.Filled.MenuBook,
                        contentDescription = null,
                        tint = PickerChipBlue,
                        modifier = Modifier.size(20.dp),
                    )
                }
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = "Pick App Chapter",
                        style = MaterialTheme.typography.titleMedium.copy(fontSize = 16.sp),
                        fontWeight = FontWeight.Bold,
                        color = Color(0xFF0F172A),
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                    )
                    Text(
                        text = "Browse Class 9–12 chapters and linked solutions",
                        style = MaterialTheme.typography.bodySmall.copy(fontSize = 11.5.sp),
                        color = Color(0xFF64748B),
                        maxLines = 2,
                    )
                }
                IconButton(
                    onClick = onDismiss,
                    modifier = Modifier.size(34.dp),
                ) {
                    Icon(
                        imageVector = Icons.Filled.Close,
                        contentDescription = "Close",
                        tint = Color(0xFF334155),
                        modifier = Modifier.size(21.dp),
                    )
                }
            }

            // Equal-width Class 9–12 buttons so all 4 lie cleanly on screen
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                (9..12).forEach { grade ->
                    val selected = selectedGrade == grade
                    Surface(
                        onClick = {
                            selectedGrade = grade
                            val nextClass = bundledClasses.firstOrNull { it.grade == grade }
                            val firstSlug = nextClass?.subjects?.firstOrNull()?.slug.orEmpty()
                            selectedSubjectSlug = firstSlug
                            if (!usingBundled) onLoad(grade)
                        },
                        shape = RoundedCornerShape(10.dp),
                        color = if (selected) PickerAccent else Color(0xFFF8FAFC),
                        border = BorderStroke(
                            1.dp,
                            if (selected) PickerAccent else Color(0xFFE2E8F0),
                        ),
                        modifier = Modifier.weight(1f),
                    ) {
                        Box(
                            modifier = Modifier.padding(horizontal = 4.dp, vertical = 9.dp),
                            contentAlignment = Alignment.Center,
                        ) {
                            Text(
                                text = "Class $grade",
                                style = MaterialTheme.typography.labelMedium.copy(fontSize = 11.5.sp),
                                fontWeight = FontWeight.SemiBold,
                                color = if (selected) Color.White else Color(0xFF0F172A),
                                maxLines = 1,
                                softWrap = false,
                                overflow = TextOverflow.Ellipsis,
                            )
                        }
                    }
                }
            }

            // Search box
            OutlinedTextField(
                value = search,
                onValueChange = { search = it },
                placeholder = {
                    Text(
                        text = "Search chapters in Class $selectedGrade...",
                        style = MaterialTheme.typography.bodySmall.copy(fontSize = 12.5.sp),
                        color = Color(0xFF64748B),
                    )
                },
                leadingIcon = {
                    Icon(
                        imageVector = Icons.Filled.Search,
                        contentDescription = null,
                        tint = Color(0xFF64748B),
                        modifier = Modifier.size(18.dp),
                    )
                },
                trailingIcon = {
                    if (search.isNotEmpty()) {
                        IconButton(onClick = { search = "" }) {
                            Icon(
                                imageVector = Icons.Filled.Close,
                                contentDescription = "Clear search",
                                tint = Color(0xFF64748B),
                                modifier = Modifier.size(17.dp),
                            )
                        }
                    }
                },
                singleLine = true,
                shape = RoundedCornerShape(14.dp),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedBorderColor = PickerChipBlue,
                    unfocusedBorderColor = Color(0xFFE2E8F0),
                ),
                modifier = Modifier.fillMaxWidth(),
            )

            // Horizontally scrollable subject chips with counts
            if (subjects.isNotEmpty()) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    subjects.forEach { sub ->
                        val selected = activeSubject?.slug == sub.slug
                        Surface(
                            onClick = { selectedSubjectSlug = sub.slug },
                            shape = CircleShape,
                            color = if (selected) PickerAccentSoft else MaterialTheme.colorScheme.surface,
                            border = BorderStroke(
                                1.dp,
                                if (selected) PickerChipBlue else Color(0xFFE2E8F0),
                            ),
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 12.dp, vertical = 7.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(6.dp),
                            ) {
                                Text(
                                    text = sub.name,
                                    style = MaterialTheme.typography.labelMedium.copy(fontSize = 12.sp),
                                    fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium,
                                    color = if (selected) PickerChipBlue else Color(0xFF0F172A),
                                    maxLines = 1,
                                    softWrap = false,
                                )
                                Text(
                                    text = "${sub.chapters.size}",
                                    style = MaterialTheme.typography.labelSmall.copy(fontSize = 11.sp).tabular(),
                                    color = Color(0xFF64748B),
                                    maxLines = 1,
                                )
                            }
                        }
                    }
                }
            }

            if (!usingBundled && state.chapterLoadFailed && filteredEntries.isEmpty()) {
                TextButton(onClick = { onLoad(selectedGrade) }) {
                    Text("Some chapters unavailable · Retry", color = PickerAccent)
                }
            }

            if (filteredEntries.isEmpty()) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .weight(1f),
                    contentAlignment = Alignment.Center,
                ) {
                    Text(
                        text = "No matching chapters. Try another subject or class.",
                        style = MaterialTheme.typography.bodySmall,
                        color = Color(0xFF64748B),
                    )
                }
            } else {
                LazyColumn(
                    modifier = Modifier
                        .fillMaxWidth()
                        .weight(1f),
                    contentPadding = PaddingValues(vertical = 2.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    itemsIndexed(filteredEntries) { idx, (chapterTitle, subjectName) ->
                        Surface(
                            onClick = {
                                val resolvedSubject = subjectName.ifBlank { activeSubject?.name.orEmpty() }
                                val body = "Chapter: $chapterTitle ($resolvedSubject, Class $selectedGrade)"
                                onSelect(Triple(chapterTitle, resolvedSubject, body))
                            },
                            shape = RoundedCornerShape(14.dp),
                            color = Color(0xFFF8FAFC),
                            border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                            modifier = Modifier.fillMaxWidth(),
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 12.dp, vertical = 12.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(12.dp),
                            ) {
                                Box(
                                    modifier = Modifier
                                        .size(30.dp)
                                        .clip(RoundedCornerShape(8.dp))
                                        .background(PickerAccentSoft),
                                    contentAlignment = Alignment.Center,
                                ) {
                                    Text(
                                        text = "${idx + 1}",
                                        style = MaterialTheme.typography.labelMedium.copy(fontSize = 12.sp).tabular(),
                                        fontWeight = FontWeight.Bold,
                                        color = PickerChipBlue,
                                    )
                                }
                                Text(
                                    text = chapterTitle,
                                    style = MaterialTheme.typography.bodyMedium.copy(fontSize = 13.5.sp),
                                    fontWeight = FontWeight.SemiBold,
                                    color = Color(0xFF0F172A),
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis,
                                    modifier = Modifier.weight(1f),
                                )
                                Icon(
                                    imageVector = Icons.AutoMirrored.Filled.KeyboardArrowRight,
                                    contentDescription = null,
                                    tint = Color(0xFF64748B),
                                    modifier = Modifier.size(18.dp),
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}
