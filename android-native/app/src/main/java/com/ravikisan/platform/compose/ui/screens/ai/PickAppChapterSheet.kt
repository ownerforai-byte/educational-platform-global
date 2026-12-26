package com.ravikisan.platform.compose.ui.screens.ai

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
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
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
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

private data class ChapterPickerSubject(
    val slug: String,
    val name: String,
    val chapters: List<String>,
)

private data class ChapterPickerClass(
    val label: String,
    val classNumber: String,
    val subjects: List<ChapterPickerSubject>,
)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun PickAppChapterSheet(
    onDismiss: () -> Unit,
    onSelectChapter: (classNumber: String, subjectSlug: String, chapterTitle: String) -> Unit,
) {
    val context = LocalContext.current
    val classes = remember(context) {
        runCatching {
            val raw = context.assets.open("syllabus/syllabus-tree.json").bufferedReader().use { it.readText() }
            val arr = Json.parseToJsonElement(raw).jsonArray
            val wanted = listOf("9", "10", "11", "12")
            val parsed = arr.mapNotNull { elem ->
                val obj = elem as? JsonObject ?: return@mapNotNull null
                val name = (obj["name"] as? JsonPrimitive)?.contentOrNull.orEmpty().replace(" Notes", "").trim()
                val num = name.removePrefix("Class ").trim()
                if (num !in wanted) return@mapNotNull null
                val subs = (obj["subjects"] as? JsonArray)?.mapNotNull { sElem ->
                    val sObj = sElem as? JsonObject ?: return@mapNotNull null
                    val sSlug = (sObj["slug"] as? JsonPrimitive)?.contentOrNull.orEmpty()
                    val sName = (sObj["name"] as? JsonPrimitive)?.contentOrNull.orEmpty()
                    val units = (sObj["units"] as? JsonArray)?.mapNotNull { uElem ->
                        val uObj = uElem as? JsonObject ?: return@mapNotNull null
                        (uObj["title"] as? JsonPrimitive)?.contentOrNull?.trim()?.takeIf { it.isNotEmpty() }
                    }.orEmpty()
                    if (sName.isNotBlank() && units.isNotEmpty()) ChapterPickerSubject(sSlug, sName, units) else null
                }.orEmpty()
                ChapterPickerClass("Class $num", num, subs)
            }
            parsed.sortedBy { it.classNumber.toIntOrNull() ?: 99 }
        }.getOrDefault(emptyList())
    }

    var selectedClass by rememberSaveable { mutableStateOf("Class 11") }
    val activeClass = classes.firstOrNull { it.label == selectedClass } ?: classes.firstOrNull()
    var selectedSubjectSlug by rememberSaveable(selectedClass) {
        mutableStateOf(activeClass?.subjects?.firstOrNull()?.slug.orEmpty())
    }
    val activeSubject = activeClass?.subjects?.firstOrNull { it.slug == selectedSubjectSlug }
        ?: activeClass?.subjects?.firstOrNull()
    var search by rememberSaveable { mutableStateOf("") }

    val filteredChapters = remember(activeSubject, search) {
        val list = activeSubject?.chapters.orEmpty()
        val q = search.trim()
        if (q.isEmpty()) list else list.filter { it.contains(q, ignoreCase = true) }
    }

    val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
    ModalBottomSheet(
        onDismissRequest = onDismiss,
        sheetState = sheetState,
        containerColor = MaterialTheme.colorScheme.surface,
        shape = RoundedCornerShape(topStart = 24.dp, topEnd = 24.dp),
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .navigationBarsPadding()
                .padding(horizontal = 16.dp)
                .padding(bottom = 18.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                Box(
                    modifier = Modifier
                        .size(40.dp)
                        .clip(RoundedCornerShape(12.dp))
                        .background(Color(0xFFE0F2FE)),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        imageVector = Icons.AutoMirrored.Filled.MenuBook,
                        contentDescription = null,
                        tint = Color(0xFF0284C7),
                        modifier = Modifier.size(20.dp),
                    )
                }
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = "Pick App Chapter",
                        style = MaterialTheme.typography.titleSmall.copy(fontSize = 15.5.sp),
                        fontWeight = FontWeight.Bold,
                        color = Color(0xFF0F172A),
                    )
                    Text(
                        text = "Browse Class 9–12 chapters and linked solutions",
                        style = MaterialTheme.typography.bodySmall.copy(fontSize = 11.5.sp),
                        color = Color(0xFF64748B),
                    )
                }
                Icon(
                    imageVector = Icons.Filled.Close,
                    contentDescription = "Close",
                    tint = Color(0xFF475569),
                    modifier = Modifier
                        .size(24.dp)
                        .clickable(onClick = onDismiss),
                )
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                listOf("Class 9", "Class 10", "Class 11", "Class 12").forEach { label ->
                    val selected = selectedClass == label
                    Surface(
                        onClick = {
                            selectedClass = label
                            val firstSub = classes.firstOrNull { it.label == label }?.subjects?.firstOrNull()?.slug.orEmpty()
                            selectedSubjectSlug = firstSub
                        },
                        shape = RoundedCornerShape(10.dp),
                        color = if (selected) Color(0xFF0284C7) else Color(0xFFF8FAFC),
                        border = BorderStroke(1.dp, if (selected) Color(0xFF0284C7) else Color(0xFFE2E8F0)),
                        modifier = Modifier.weight(1f),
                    ) {
                        Box(
                            modifier = Modifier.padding(horizontal = 4.dp, vertical = 8.dp),
                            contentAlignment = Alignment.Center,
                        ) {
                            Text(
                                text = label,
                                style = MaterialTheme.typography.labelMedium.copy(fontSize = 11.5.sp),
                                fontWeight = FontWeight.SemiBold,
                                color = if (selected) Color.White else Color(0xFF334155),
                                maxLines = 1,
                                softWrap = false,
                                overflow = TextOverflow.Ellipsis,
                            )
                        }
                    }
                }
            }

            OutlinedTextField(
                value = search,
                onValueChange = { search = it },
                placeholder = {
                    Text(
                        "Search chapters in $selectedClass...",
                        style = MaterialTheme.typography.bodySmall.copy(fontSize = 12.5.sp),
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
                singleLine = true,
                shape = RoundedCornerShape(14.dp),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedBorderColor = Color(0xFF0284C7),
                    unfocusedBorderColor = Color(0xFFE2E8F0),
                ),
                modifier = Modifier.fillMaxWidth(),
            )

            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                activeClass?.subjects.orEmpty().forEach { sub ->
                    val selected = activeSubject?.slug == sub.slug
                    Surface(
                        onClick = { selectedSubjectSlug = sub.slug },
                        shape = CircleShape,
                        color = if (selected) Color(0xFFE0F2FE) else MaterialTheme.colorScheme.surface,
                        border = BorderStroke(1.dp, if (selected) Color(0xFF0284C7) else Color(0xFFE2E8F0)),
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 11.dp, vertical = 6.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(6.dp),
                        ) {
                            Text(
                                text = sub.name,
                                style = MaterialTheme.typography.labelMedium.copy(fontSize = 12.sp),
                                fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium,
                                color = if (selected) Color(0xFF0284C7) else Color(0xFF0F172A),
                            )
                            Text(
                                text = "${sub.chapters.size}",
                                style = MaterialTheme.typography.labelSmall.copy(fontSize = 11.sp).tabular(),
                                color = Color(0xFF64748B),
                            )
                        }
                    }
                }
            }

            LazyColumn(
                modifier = Modifier
                    .fillMaxWidth()
                    .heightIn(max = 320.dp),
                contentPadding = PaddingValues(vertical = 4.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                itemsIndexed(filteredChapters) { idx, title ->
                    Surface(
                        onClick = {
                            onSelectChapter(
                                activeClass?.classNumber ?: "11",
                                activeSubject?.slug ?: "physics",
                                title,
                            )
                        },
                        shape = RoundedCornerShape(14.dp),
                        color = Color(0xFFF8FAFC),
                        border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 11.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(10.dp),
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(28.dp)
                                    .clip(RoundedCornerShape(8.dp))
                                    .background(Color(0xFFE0F2FE)),
                                contentAlignment = Alignment.Center,
                            ) {
                                Text(
                                    text = "${idx + 1}",
                                    style = MaterialTheme.typography.labelMedium.copy(fontSize = 11.5.sp).tabular(),
                                    fontWeight = FontWeight.Bold,
                                    color = Color(0xFF0284C7),
                                )
                            }
                            Text(
                                text = title,
                                style = MaterialTheme.typography.bodyMedium.copy(fontSize = 13.sp),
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
