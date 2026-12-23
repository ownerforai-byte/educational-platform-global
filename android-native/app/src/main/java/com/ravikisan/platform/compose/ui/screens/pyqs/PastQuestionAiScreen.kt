package com.ravikisan.platform.compose.ui.screens.pyqs

import android.content.Context
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Bookmark
import androidx.compose.material.icons.filled.BookmarkBorder
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.ContentCopy
import androidx.compose.material.icons.filled.ContentPaste
import androidx.compose.material.icons.filled.DownloadDone
import androidx.compose.material.icons.filled.GridOn
import androidx.compose.material.icons.filled.KeyboardArrowDown
import androidx.compose.material.icons.filled.KeyboardArrowUp
import androidx.compose.material.icons.filled.Lightbulb
import androidx.compose.material.icons.filled.MenuBook
import androidx.compose.material.icons.filled.PictureAsPdf
import androidx.compose.material.icons.filled.PresentToAll
import androidx.compose.material.icons.filled.QuestionAnswer
import androidx.compose.material.icons.filled.RadioButtonUnchecked
import androidx.compose.material.icons.filled.RateReview
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.Schedule
import androidx.compose.material.icons.filled.Style
import androidx.compose.material.icons.filled.Timeline
import androidx.compose.material.icons.filled.Tune
import androidx.compose.material.icons.filled.Visibility
import androidx.compose.material.icons.filled.VisibilityOff
import androidx.compose.material.icons.filled.WarningAmber
import androidx.compose.material.icons.filled.Verified
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberModalBottomSheetState
import com.ravikisan.platform.compose.ui.screens.ai.ImportDownloadsSheet
import com.ravikisan.platform.compose.ui.screens.ai.PickAppChapterSheet
import com.ravikisan.platform.compose.ui.screens.ai.local.AiToolHistoryStore
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import com.ravikisan.platform.compose.core.contract.MobileClassDto
import com.ravikisan.platform.compose.core.contract.MobileUnitDto
import com.ravikisan.platform.compose.data.local.BookmarkStore
import com.ravikisan.platform.compose.ui.components.chat.ChatMarkdown
import kotlinx.coroutines.launch
import org.json.JSONArray
import org.json.JSONObject

private data class ModelPaperHistoryEntry(
    val id: String,
    val title: String,
    val markType: String,
    val style: String,
    val minutes: Int,
    val content: String,
    val timestamp: Long,
)

private fun parseModelPaperHistory(raw: String): List<ModelPaperHistoryEntry> = runCatching {
    val arr = JSONArray(raw)
    List(arr.length()) { i ->
        val o = arr.getJSONObject(i)
        ModelPaperHistoryEntry(
            id = o.optString("id"),
            title = o.optString("title"),
            markType = o.optString("markType"),
            style = o.optString("style"),
            minutes = o.optInt("minutes", 15),
            content = o.optString("content"),
            timestamp = o.optLong("timestamp", 0L),
        )
    }
}.getOrDefault(emptyList())

private fun loadModelPaperHistory(context: Context): List<ModelPaperHistoryEntry> =
    parseModelPaperHistory(AiToolHistoryStore.readLocal(context, "rn_past_question_ai_history"))

private fun saveModelPaperHistory(context: Context, entries: List<ModelPaperHistoryEntry>) {
    val arr = JSONArray()
    entries.take(30).forEach { e ->
        arr.put(
            JSONObject().apply {
                put("id", e.id)
                put("title", e.title)
                put("markType", e.markType)
                put("style", e.style)
                put("minutes", e.minutes)
                put("content", e.content)
                put("timestamp", e.timestamp)
            },
        )
    }
    AiToolHistoryStore.writeAndSync(context, "past_question_ai", "rn_past_question_ai_history", arr.toString())
}

private val PqTeal = Color(0xFF0B6B8A)
private val PqTealSoft = Color(0xFFE6F3F8)
private val PqBg = Color(0xFFF6F8FA)

@OptIn(ExperimentalMaterial3Api::class, ExperimentalLayoutApi::class)
@Composable
fun PastQuestionAiScreen(
    initialGradeSlug: String = "class-11-notes",
    initialSubjectSlug: String = "biology",
    openGridOnStart: Boolean = false,
    onBack: () -> Unit,
    onOpenQuestionAssistant: (subject: String, question: String) -> Unit = { _, _ -> },
    onOpenAnswerChecker: (gradeSlug: String, subjectName: String, question: String) -> Unit = { _, _, _ -> },
    onOpenDownloads: () -> Unit = {},
    model: PaperStudioModel = hiltViewModel(),
) {
    val context = LocalContext.current
    val clipboard = LocalClipboardManager.current
    val scope = rememberCoroutineScope()

    var track by rememberSaveable { mutableStateOf(initialGradeSlug.ifBlank { "class-11-notes" }) }
    var subjectSlug by rememberSaveable { mutableStateOf(initialSubjectSlug.ifBlank { "biology" }) }
    var classes by remember { mutableStateOf<List<MobileClassDto>>(emptyList()) }
    var chapters by remember { mutableStateOf<List<MobileUnitDto>>(emptyList()) }
    var bank by remember { mutableStateOf<SubjectPyqBank?>(null) }
    var loadingData by remember { mutableStateOf(true) }

    var showSubjectSheet by remember { mutableStateOf(false) }
    var showGridSheet by remember { mutableStateOf(openGridOnStart) }
    var showSavedSheet by remember { mutableStateOf(false) }

    // 3 main tabs: Chapters (0), Past Bank (1), AI Paper (2)
    var mainTab by rememberSaveable { mutableIntStateOf(2) }
    // 3 AI Paper sub-tabs: Model Questions (0), Hot Repeats (1), Notes / Paper (2)
    var aiSubTab by rememberSaveable { mutableIntStateOf(0) }

    // Model Questions customizer state (dynamic for any selected Class & Subject)
    var selectedMarkType by rememberSaveable { mutableStateOf("Full Paper") }
    var selectedStyle by rememberSaveable { mutableStateOf("Short") }
    var selectedChapterSlug by rememberSaveable { mutableStateOf("ALL") }
    var generating by remember { mutableStateOf(false) }
    var generatedOutput by remember { mutableStateOf("") }
    var modelHistory by remember { mutableStateOf(loadModelPaperHistory(context)) }

    LaunchedEffect(Unit) {
        classes = paperLoad { model.classes() }.orEmpty()
        AiToolHistoryStore.pullFromFirestore(context, "past_question_ai", "rn_past_question_ai_history") { cloudJson ->
            modelHistory = parseModelPaperHistory(cloudJson)
        }
    }

    LaunchedEffect(track, subjectSlug) {
        loadingData = true
        chapters = paperLoad { model.units(track, subjectSlug) }.orEmpty()
        bank = paperLoad { model.loadBank(track, subjectSlug) }
        selectedChapterSlug = "ALL"
        generatedOutput = ""
        loadingData = false
    }

    val gradeNum = remember(track) {
        track.substringAfter("class-").substringBefore("-").ifBlank { "11" }
    }
    val gradeBadge = remember(gradeNum) {
        when (gradeNum) {
            "10" -> "SEE 10"
            "11" -> "NEB 11"
            "12" -> "NEB 12"
            else -> "Class $gradeNum"
        }
    }
    val activeClassDto = remember(classes, track) { classes.find { it.slug == track } }
    val subjectsForClass = activeClassDto?.subjects.orEmpty()
    val activeSubjectName = remember(subjectsForClass, subjectSlug) {
        subjectsForClass.find { it.slug == subjectSlug }?.name
            ?: subjectSlug.replaceFirstChar { it.uppercase() }
    }
    val fullMarks = bank?.grid?.totalMarks?.toInt() ?: 75
    val passMarks = (fullMarks * 0.36).toInt().coerceAtLeast(27)

    // Choose Class & Subject BottomSheet
    if (showSubjectSheet) {
        val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
        ModalBottomSheet(
            onDismissRequest = { showSubjectSheet = false },
            sheetState = sheetState,
            containerColor = Color.White,
            shape = RoundedCornerShape(topStart = 24.dp, topEnd = 24.dp),
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp, vertical = 8.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                Text(
                    "Choose Class & Subject",
                    fontSize = 18.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFF111827),
                )
                Row(
                    modifier = Modifier.horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    listOf(
                        "class-9-notes" to "Class 9",
                        "class-10-notes" to "SEE 10",
                        "class-11-notes" to "NEB 11",
                        "class-12-notes" to "NEB 12",
                    ).forEach { (slug, label) ->
                        val active = track == slug
                        Surface(
                            onClick = {
                                track = slug
                                val firstSub = classes.find { it.slug == slug }?.subjects?.firstOrNull()?.slug
                                if (!firstSub.isNullOrBlank()) subjectSlug = firstSub
                            },
                            shape = RoundedCornerShape(10.dp),
                            color = if (active) PqTeal else Color(0xFFF3F4F6),
                        ) {
                            Text(
                                label,
                                modifier = Modifier.padding(horizontal = 16.dp, vertical = 8.dp),
                                fontSize = 13.sp,
                                fontWeight = FontWeight.SemiBold,
                                color = if (active) Color.White else Color(0xFF374151),
                            )
                        }
                    }
                }
                LazyColumn(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(360.dp),
                ) {
                    items(subjectsForClass, key = { it.slug }) { subj ->
                        val active = subj.slug == subjectSlug
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable {
                                    subjectSlug = subj.slug
                                    showSubjectSheet = false
                                }
                                .padding(vertical = 12.dp, horizontal = 4.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Column(Modifier.weight(1f)) {
                                Text(
                                    subj.name,
                                    fontSize = 15.sp,
                                    fontWeight = if (active) FontWeight.Bold else FontWeight.SemiBold,
                                    color = if (active) PqTeal else Color(0xFF111827),
                                )
                                Text(
                                    "${subj.slug} · FM $fullMarks",
                                    fontSize = 12.sp,
                                    color = Color(0xFF6B7280),
                                )
                            }
                            if (active) {
                                Icon(
                                    Icons.Filled.CheckCircle,
                                    contentDescription = "Selected",
                                    tint = PqTeal,
                                    modifier = Modifier.size(20.dp),
                                )
                            }
                        }
                        HorizontalDivider(color = Color(0xFFF3F4F6))
                    }
                }
            }
        }
    }

    // Official Grid BottomSheet
    if (showGridSheet) {
        val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
        ModalBottomSheet(
            onDismissRequest = { showGridSheet = false },
            sheetState = sheetState,
            containerColor = Color.White,
            shape = RoundedCornerShape(topStart = 24.dp, topEnd = 24.dp),
        ) {
            LazyColumn(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                item {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Column(Modifier.weight(1f)) {
                            Text(
                                "$gradeBadge $activeSubjectName · Official Grid",
                                fontSize = 16.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color(0xFF111827),
                            )
                            Text(
                                "FM $fullMarks · Pass $passMarks · 3 hrs",
                                fontSize = 12.sp,
                                color = Color(0xFF6B7280),
                            )
                        }
                        IconButton(onClick = { showGridSheet = false }) {
                            Icon(Icons.Filled.Close, contentDescription = "Close")
                        }
                    }
                }

                item {
                    Surface(
                        shape = RoundedCornerShape(16.dp),
                        color = Color(0xFFF9FAFB),
                        border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
                    ) {
                        Column(
                            modifier = Modifier.padding(14.dp),
                            verticalArrangement = Arrangement.spacedBy(10.dp),
                        ) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Icon(Icons.Filled.Verified, contentDescription = null, tint = PqTeal, modifier = Modifier.size(20.dp))
                                Spacer(Modifier.width(8.dp))
                                Column(Modifier.weight(1f)) {
                                    Text(activeSubjectName, fontSize = 15.sp, fontWeight = FontWeight.Bold, color = Color(0xFF111827))
                                    Text("CDC / NEB Grade $gradeNum Official Grid", fontSize = 11.sp, color = Color(0xFF6B7280))
                                }
                            }
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(8.dp),
                            ) {
                                GridStatBox("Theory FM", "$fullMarks", "Pass $passMarks", Modifier.weight(1f))
                                GridStatBox("Internal", "${100 - fullMarks}", "35% min", Modifier.weight(1f))
                                GridStatBox("Duration", "3 hrs", "${chapters.size} units", Modifier.weight(1f))
                            }
                            Button(
                                onClick = {
                                    showGridSheet = false
                                    mainTab = 2
                                    aiSubTab = 0
                                },
                                modifier = Modifier.fillMaxWidth().height(44.dp),
                                shape = RoundedCornerShape(12.dp),
                                colors = ButtonDefaults.buttonColors(containerColor = PqTeal),
                            ) {
                                Text("Generate Model Paper from Grid", fontSize = 13.sp, fontWeight = FontWeight.SemiBold, color = Color.White)
                            }
                        }
                    }
                }

                item {
                    Text("Official Specification Grid", fontSize = 14.sp, fontWeight = FontWeight.Bold, color = Color(0xFF111827))
                }

                val specGroups = listOf(
                    Triple("Group A · MCQ / VSA", "${(fullMarks * 0.15).toInt().coerceAtLeast(5)} Marks", false to "MCQ · ~${(fullMarks * 0.24).toInt().coerceAtLeast(10)} min budget"),
                    Triple("Group B · Short Answer", "${(fullMarks * 0.43).toInt().coerceAtLeast(16)} Marks", true to "Short Answer · ~${(fullMarks * 0.9).toInt().coerceAtLeast(40)} min budget"),
                    Triple("Group C · Long Answer", "${(fullMarks * 0.42).toInt().coerceAtLeast(16)} Marks", true to "Long Answer · ~${(fullMarks * 1.1).toInt().coerceAtLeast(45)} min budget"),
                )
                items(specGroups) { (gTitle, gMarks, meta) ->
                    val (hasOr, gDesc) = meta
                    Surface(
                        shape = RoundedCornerShape(14.dp),
                        color = Color.White,
                        border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
                    ) {
                        Column(
                            modifier = Modifier.fillMaxWidth().padding(12.dp),
                            verticalArrangement = Arrangement.spacedBy(4.dp),
                        ) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                Text(gTitle, modifier = Modifier.weight(1f), fontSize = 13.sp, fontWeight = FontWeight.Bold, color = Color(0xFF111827))
                                if (hasOr) {
                                    Surface(shape = RoundedCornerShape(6.dp), color = Color(0xFFFEF3C7)) {
                                        Text("OR choice", modifier = Modifier.padding(horizontal = 7.dp, vertical = 2.dp), fontSize = 10.sp, fontWeight = FontWeight.SemiBold, color = Color(0xFFB45309))
                                    }
                                    Spacer(Modifier.width(6.dp))
                                }
                                Surface(shape = RoundedCornerShape(6.dp), color = PqTealSoft) {
                                    Text(gMarks, modifier = Modifier.padding(horizontal = 7.dp, vertical = 2.dp), fontSize = 10.sp, fontWeight = FontWeight.Bold, color = PqTeal)
                                }
                            }
                            Text(gDesc, fontSize = 12.sp, color = Color(0xFF4B5563))
                        }
                    }
                }

                item {
                    Surface(
                        shape = RoundedCornerShape(14.dp),
                        color = Color(0xFFF9FAFB),
                        border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
                    ) {
                        Column(Modifier.fillMaxWidth().padding(12.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            Text("CDC Cognitive Domain Split", fontSize = 13.sp, fontWeight = FontWeight.Bold, color = Color(0xFF111827))
                            Text("Knowledge ~25% · Understanding ~35% · Application ~25% · Higher Ability ~15%", fontSize = 12.sp, color = Color(0xFF4B5563))
                        }
                    }
                }

                item {
                    Text("Unit Weightage & Past Seen In", fontSize = 14.sp, fontWeight = FontWeight.Bold, color = Color(0xFF111827))
                }

                val gridUnits = bank?.grid?.units.orEmpty()
                if (gridUnits.isEmpty()) {
                    itemsIndexed(chapters.take(12)) { idx, ch ->
                        Surface(
                            shape = RoundedCornerShape(14.dp),
                            color = Color.White,
                            border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
                        ) {
                            Row(
                                modifier = Modifier.fillMaxWidth().padding(12.dp),
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                Surface(shape = RoundedCornerShape(8.dp), color = PqTealSoft) {
                                    Text(
                                        "U${idx + 1}",
                                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                                        fontSize = 11.sp,
                                        fontWeight = FontWeight.Bold,
                                        color = PqTeal,
                                    )
                                }
                                Spacer(Modifier.width(10.dp))
                                Text(
                                    ch.title,
                                    modifier = Modifier.weight(1f),
                                    fontSize = 13.sp,
                                    fontWeight = FontWeight.SemiBold,
                                    color = Color(0xFF111827),
                                )
                                TextButton(onClick = {
                                    selectedChapterSlug = ch.slug
                                    showGridSheet = false
                                    mainTab = 2
                                    aiSubTab = 0
                                }) {
                                    Text("Drill chapter →", fontSize = 12.sp, color = PqTeal, fontWeight = FontWeight.SemiBold)
                                }
                            }
                        }
                    }
                } else {
                    itemsIndexed(gridUnits) { idx, gu ->
                        val marksVal = (gu.marks ?: gu.marksEstimate)?.toInt()
                        Surface(
                            shape = RoundedCornerShape(14.dp),
                            color = Color.White,
                            border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
                        ) {
                            Column(
                                modifier = Modifier.fillMaxWidth().padding(12.dp),
                                verticalArrangement = Arrangement.spacedBy(6.dp),
                            ) {
                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    Surface(shape = RoundedCornerShape(8.dp), color = PqTealSoft) {
                                        Text(
                                            "U${idx + 1}",
                                            modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                                            fontSize = 11.sp,
                                            fontWeight = FontWeight.Bold,
                                            color = PqTeal,
                                        )
                                    }
                                    Spacer(Modifier.width(8.dp))
                                    Text(
                                        gu.unit.replace('-', ' ').replaceFirstChar { it.uppercase() },
                                        modifier = Modifier.weight(1f),
                                        fontSize = 13.sp,
                                        fontWeight = FontWeight.Bold,
                                        color = Color(0xFF111827),
                                    )
                                    if (marksVal != null) {
                                        Surface(shape = RoundedCornerShape(8.dp), color = Color(0xFFFEF3C7)) {
                                            Text(
                                                "${marksVal}m",
                                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp),
                                                fontSize = 11.sp,
                                                fontWeight = FontWeight.Bold,
                                                color = Color(0xFFB45309),
                                            )
                                        }
                                    }
                                }
                                if (gu.concepts.isNotEmpty()) {
                                    Text(
                                        gu.concepts.joinToString(" · "),
                                        fontSize = 12.sp,
                                        color = Color(0xFF4B5563),
                                        maxLines = 2,
                                        overflow = TextOverflow.Ellipsis,
                                    )
                                }
                                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.End) {
                                    TextButton(onClick = {
                                        selectedChapterSlug = gu.unit
                                        showGridSheet = false
                                        mainTab = 2
                                        aiSubTab = 0
                                    }) {
                                        Text("Drill chapter →", fontSize = 12.sp, color = PqTeal, fontWeight = FontWeight.SemiBold)
                                    }
                                }
                            }
                        }
                    }
                }
                item {
                    Surface(
                        shape = RoundedCornerShape(14.dp),
                        color = Color(0xFFF0FDF4),
                        border = BorderStroke(1.dp, Color(0xFFBBF7D0)),
                    ) {
                        Column(
                            modifier = Modifier.fillMaxWidth().padding(12.dp),
                            verticalArrangement = Arrangement.spacedBy(6.dp),
                        ) {
                            Text("Official Examiner Marking Rules", fontSize = 13.sp, fontWeight = FontWeight.Bold, color = Color(0xFF111827))
                            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                Icon(Icons.Filled.CheckCircle, contentDescription = null, tint = Color(0xFF16A34A), modifier = Modifier.size(15.dp))
                                Text("Show step-by-step formulas, units, and labelled diagrams where applicable.", fontSize = 12.sp, color = Color(0xFF374151))
                            }
                            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                Icon(Icons.Filled.CheckCircle, contentDescription = null, tint = Color(0xFF16A34A), modifier = Modifier.size(15.dp))
                                Text("Stick to official CDC / NEB mark allocation and time budget per section.", fontSize = 12.sp, color = Color(0xFF374151))
                            }
                        }
                    }
                }
                item { Spacer(Modifier.height(20.dp)) }
            }
        }
    }

    // Saved Bookmarks Sheet
    if (showSavedSheet) {
        val savedItems = remember(showSavedSheet) {
            BookmarkStore.all(context).filter { it.kind == "pyq" }
        }
        val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
        ModalBottomSheet(
            onDismissRequest = { showSavedSheet = false },
            sheetState = sheetState,
            containerColor = Color.White,
        ) {
            Column(
                modifier = Modifier.fillMaxWidth().padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                Text("Saved Past Questions & Papers", fontSize = 16.sp, fontWeight = FontWeight.Bold)
                if (savedItems.isEmpty()) {
                    Text("No saved past papers or questions yet.", fontSize = 13.sp, color = Color(0xFF6B7280))
                } else {
                    savedItems.forEach { item ->
                        Surface(
                            shape = RoundedCornerShape(12.dp),
                            color = Color(0xFFF9FAFB),
                            border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
                            modifier = Modifier.fillMaxWidth(),
                        ) {
                            Column(Modifier.padding(12.dp)) {
                                Text(item.title, fontSize = 13.sp, fontWeight = FontWeight.Bold)
                                Text(item.subtitle ?: "", fontSize = 11.sp, color = Color(0xFF6B7280))
                            }
                        }
                    }
                }
                Spacer(Modifier.height(16.dp))
            }
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(PqBg),
    ) {
        // Teal Header: < Back | Past Question AI | [Grid] [Save]
        Surface(color = PqTeal) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .statusBarsPadding()
                    .padding(horizontal = 8.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                IconButton(onClick = onBack) {
                    Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back", tint = Color.White)
                }
                Text(
                    "Past Question AI",
                    modifier = Modifier.weight(1f),
                    textAlign = TextAlign.Center,
                    color = Color.White,
                    fontSize = 17.sp,
                    fontWeight = FontWeight.Bold,
                )
                IconButton(onClick = { showGridSheet = true }) {
                    Icon(Icons.Filled.GridOn, contentDescription = "Official Grid", tint = Color.White)
                }
                IconButton(onClick = { showSavedSheet = true }) {
                    Icon(Icons.Filled.BookmarkBorder, contentDescription = "Saved", tint = Color.White)
                }
            }
        }

        // Top Class & Subject Selector + FM Grid strip
        Surface(color = Color.White) {
            Column(Modifier.fillMaxWidth()) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 14.dp, vertical = 10.dp),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Surface(
                        onClick = { showSubjectSheet = true },
                        shape = RoundedCornerShape(12.dp),
                        color = Color(0xFFF3F4F6),
                        border = BorderStroke(1.dp, Color(0xFFD1D5DB)),
                        modifier = Modifier.weight(1f),
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 8.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Surface(shape = RoundedCornerShape(6.dp), color = PqTealSoft) {
                                Text(
                                    gradeBadge,
                                    modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp),
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = PqTeal,
                                )
                            }
                            Spacer(Modifier.width(8.dp))
                            Text(
                                activeSubjectName,
                                modifier = Modifier.weight(1f),
                                fontSize = 13.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color(0xFF111827),
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                            )
                            Icon(Icons.Filled.KeyboardArrowDown, contentDescription = null, tint = Color(0xFF4B5563), modifier = Modifier.size(18.dp))
                        }
                    }

                    Surface(
                        onClick = { showGridSheet = true },
                        shape = RoundedCornerShape(12.dp),
                        color = PqTealSoft,
                        border = BorderStroke(1.dp, PqTeal.copy(alpha = 0.25f)),
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 9.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(5.dp),
                        ) {
                            Icon(Icons.Filled.GridOn, contentDescription = null, tint = PqTeal, modifier = Modifier.size(15.dp))
                            Text("FM $fullMarks · Grid", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = PqTeal)
                        }
                    }
                }

                // 3 Main Tabs: Chapters | Past Bank | AI Paper
                Row(Modifier.fillMaxWidth()) {
                    listOf("Chapters", "Past Bank", "AI Paper").forEachIndexed { idx, label ->
                        val active = mainTab == idx
                        Column(
                            modifier = Modifier
                                .weight(1f)
                                .clickable { mainTab = idx }
                                .padding(top = 6.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                        ) {
                            Text(
                                label,
                                fontSize = 13.sp,
                                fontWeight = if (active) FontWeight.Bold else FontWeight.Medium,
                                color = if (active) PqTeal else Color(0xFF6B7280),
                            )
                            Spacer(Modifier.height(8.dp))
                            Box(
                                modifier = Modifier
                                    .fillMaxWidth(0.6f)
                                    .height(3.dp)
                                    .background(if (active) PqTeal else Color.Transparent, RoundedCornerShape(2.dp)),
                            )
                        }
                    }
                }
                HorizontalDivider(color = Color(0xFFE5E7EB))
            }
        }

        Column(
            modifier = Modifier
                .fillMaxSize()
                .verticalScroll(rememberScrollState())
                .padding(14.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            if (loadingData) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    CircularProgressIndicator(color = PqTeal, strokeWidth = 2.dp, modifier = Modifier.size(18.dp))
                    Text("Loading $gradeBadge $activeSubjectName…", fontSize = 12.sp, color = Color(0xFF6B7280))
                }
            }

            when (mainTab) {
                0 -> {
                    // Chapters Tab — one card per NEB unit with grid weightage, past-question
                    // counts, and hand-off actions to the AI Paper tab / answer checker.
                    val gridUnitsMap = remember(bank) {
                        bank?.grid?.units?.associateBy { it.unit }.orEmpty()
                    }
                    val questionsByUnit = remember(bank) {
                        val normalized = mutableListOf<Pair<String, PyqQuestion>>()
                        bank?.pyqs?.forEach { year ->
                            val fallback = year.units.singleOrNull()
                            year.questions.forEach { q -> normalized += (q.unit ?: fallback ?: "") to q }
                        }
                        normalized.groupBy { it.first }.mapValues { entry -> entry.value.map { it.second } }
                    }
                    val totalPast = bank?.pyqs?.sumOf { it.questions.size } ?: 0
                    val coveredUnits = chapters.count { ch -> gridUnitsMap[ch.slug] != null }

                    Surface(
                        shape = RoundedCornerShape(16.dp),
                        color = Color.White,
                        border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Column(
                            modifier = Modifier.fillMaxWidth().padding(14.dp),
                            verticalArrangement = Arrangement.spacedBy(12.dp),
                        ) {
                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                Icon(Icons.Filled.MenuBook, contentDescription = null, tint = PqTeal, modifier = Modifier.size(18.dp))
                                Text("Chapters · $gradeBadge $activeSubjectName", fontSize = 14.sp, fontWeight = FontWeight.Bold, color = Color(0xFF111827))
                            }
                            Text(
                                "${chapters.size} NEB units · FM $fullMarks · $totalPast past questions · $coveredUnits on the official grid",
                                fontSize = 12.sp,
                                color = Color(0xFF6B7280),
                            )
                            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                GridStatBox("Units", "${chapters.size}", "Official NEB chapters", Modifier.weight(1f))
                                GridStatBox("Past Qs", "$totalPast", "Across all years", Modifier.weight(1f))
                                GridStatBox("Grid", "$coveredUnits/${chapters.size}", "Verified weightage", Modifier.weight(1f))
                            }
                            HorizontalDivider(color = Color(0xFFF3F4F6))
                            if (chapters.isEmpty()) {
                                Text("No chapters loaded for $activeSubjectName yet.", fontSize = 12.sp, color = Color(0xFF6B7280))
                            } else {
                                chapters.forEachIndexed { idx, ch ->
                                    val gridUnit = gridUnitsMap[ch.slug]
                                    val uMarks = (gridUnit?.marks ?: gridUnit?.marksEstimate)?.toInt()
                                    val concepts = gridUnit?.concepts.orEmpty()
                                    val unitQuestions = questionsByUnit[ch.slug].orEmpty()
                                    val qCount = unitQuestions.size
                                    val sampleQuestion = unitQuestions.firstOrNull()?.question?.takeIf { it.isNotBlank() }
                                    Surface(
                                        shape = RoundedCornerShape(14.dp),
                                        color = Color(0xFFFBFCFE),
                                        border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
                                        modifier = Modifier.fillMaxWidth(),
                                    ) {
                                        Column(
                                            modifier = Modifier.fillMaxWidth().padding(12.dp),
                                            verticalArrangement = Arrangement.spacedBy(8.dp),
                                        ) {
                                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                                Surface(shape = RoundedCornerShape(8.dp), color = PqTealSoft) {
                                                    Text(
                                                        "U${idx + 1}",
                                                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                                                        fontSize = 11.sp,
                                                        fontWeight = FontWeight.Bold,
                                                        color = PqTeal,
                                                    )
                                                }
                                                Text(
                                                    ch.title,
                                                    modifier = Modifier.weight(1f),
                                                    fontSize = 13.sp,
                                                    fontWeight = FontWeight.SemiBold,
                                                    color = Color(0xFF111827),
                                                    maxLines = 2,
                                                    overflow = TextOverflow.Ellipsis,
                                                )
                                                if (uMarks != null) {
                                                    Surface(shape = RoundedCornerShape(8.dp), color = Color(0xFFFEF3C7)) {
                                                        Text(
                                                            "${uMarks}m",
                                                            modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp),
                                                            fontSize = 11.sp,
                                                            fontWeight = FontWeight.Bold,
                                                            color = Color(0xFFB45309),
                                                        )
                                                    }
                                                }
                                                Surface(shape = RoundedCornerShape(8.dp), color = Color(0xFFECFDF5)) {
                                                    Text(
                                                        "$qCount qs",
                                                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp),
                                                        fontSize = 11.sp,
                                                        fontWeight = FontWeight.Bold,
                                                        color = Color(0xFF047857),
                                                    )
                                                }
                                            }
                                            if (concepts.isNotEmpty()) {
                                                Text(
                                                    concepts.joinToString(" · "),
                                                    fontSize = 11.sp,
                                                    color = Color(0xFF6B7280),
                                                    maxLines = 2,
                                                    overflow = TextOverflow.Ellipsis,
                                                )
                                            }
                                            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                                Button(
                                                    onClick = {
                                                        selectedChapterSlug = ch.slug
                                                        mainTab = 2
                                                        aiSubTab = 0
                                                    },
                                                    modifier = Modifier.weight(1f).height(38.dp),
                                                    shape = RoundedCornerShape(10.dp),
                                                    colors = ButtonDefaults.buttonColors(containerColor = PqTeal),
                                                ) {
                                                    Icon(Icons.Filled.AutoAwesome, contentDescription = null, modifier = Modifier.size(15.dp))
                                                    Spacer(Modifier.width(6.dp))
                                                    Text("Practice Chapter", fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = Color.White)
                                                }
                                                OutlinedButton(
                                                    onClick = {
                                                        onOpenAnswerChecker(track, activeSubjectName, sampleQuestion ?: ch.title)
                                                    },
                                                    modifier = Modifier.weight(1f).height(38.dp),
                                                    shape = RoundedCornerShape(10.dp),
                                                ) {
                                                    Icon(Icons.Filled.RateReview, contentDescription = null, tint = PqTeal, modifier = Modifier.size(15.dp))
                                                    Spacer(Modifier.width(6.dp))
                                                    Text("Check Answer", fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = PqTeal)
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }

                1 -> {
                    // Past Bank Tab — year-wise board papers with marks filters, repeat-question
                    // highlighting, and inline worked solutions rendered through ChatMarkdown (KaTeX).
                    var selectedYear by remember { mutableStateOf<Int?>(null) }
                    var selectedMarks by remember { mutableStateOf<String?>(null) }
                    var repeatsOnly by rememberSaveable { mutableStateOf(false) }
                    var expandedQuestions by remember { mutableStateOf<Set<String>>(emptySet()) }

                    val entries = remember(bank) {
                        bank?.pyqs
                            ?.sortedByDescending { it.year }
                            ?.flatMap { year ->
                                year.questions.mapIndexed { qi, q ->
                                    PastBankEntry(
                                        id = "${year.year}-${qi}-${q.question.hashCode()}",
                                        year = year.year,
                                        yearTitle = year.title,
                                        examSource = year.examSource ?: "NEB",
                                        question = q.question,
                                        marks = q.marks,
                                        solution = q.solution,
                                        unit = q.unit,
                                    )
                                }
                            }
                            .orEmpty()
                    }
                    val repeatCounts = remember(entries) {
                        entries.groupingBy { it.question.trim().lowercase() }.eachCount().filterValues { it > 1 }
                    }
                    val markValues = remember(entries) {
                        entries.mapNotNull { marksValueOf(it.marks) }.distinct().sorted()
                    }
                    val years = remember(bank) {
                        bank?.pyqs?.map { it.year }?.distinct()?.sortedDescending().orEmpty()
                    }
                    val yearItems = remember(years) { listOf<Int?>(null) + years }
                    val markItems = remember(markValues) { listOf<String?>(null) + markValues }

                    val filtered = remember(entries, selectedYear, selectedMarks, repeatsOnly, repeatCounts) {
                        entries.filter { e ->
                            val yearOk = selectedYear == null || e.year == selectedYear
                            val marksOk = selectedMarks == null || marksValueOf(e.marks) == selectedMarks
                            val repeatOk = !repeatsOnly || (repeatCounts[e.question.trim().lowercase()] ?: 0) > 1
                            yearOk && marksOk && repeatOk
                        }
                    }
                    val repeatedTotal = entries.count { (repeatCounts[it.question.trim().lowercase()] ?: 0) > 1 }

                    Surface(
                        shape = RoundedCornerShape(16.dp),
                        color = Color.White,
                        border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Column(
                            modifier = Modifier.fillMaxWidth().padding(14.dp),
                            verticalArrangement = Arrangement.spacedBy(12.dp),
                        ) {
                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                Icon(Icons.Filled.Timeline, contentDescription = null, tint = PqTeal, modifier = Modifier.size(18.dp))
                                Text("Past Bank · $gradeBadge $activeSubjectName", fontSize = 14.sp, fontWeight = FontWeight.Bold, color = Color(0xFF111827))
                            }
                            Text(
                                "${entries.size} questions from ${years.size} exam years · FM $fullMarks · $repeatedTotal repeated questions",
                                fontSize = 12.sp,
                                color = Color(0xFF6B7280),
                            )

                            Text("Exam Year", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFF374151))
                            Row(
                                modifier = Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()),
                                horizontalArrangement = Arrangement.spacedBy(8.dp),
                            ) {
                                yearItems.forEach { y ->
                                    val active = selectedYear == y
                                    Surface(
                                        onClick = { selectedYear = y },
                                        shape = RoundedCornerShape(999.dp),
                                        color = if (active) PqTeal else Color.White,
                                        border = BorderStroke(1.dp, if (active) PqTeal else Color(0xFFD1D5DB)),
                                    ) {
                                        Text(
                                            if (y == null) "All Years" else "$y BS",
                                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 7.dp),
                                            fontSize = 12.sp,
                                            fontWeight = if (active) FontWeight.Bold else FontWeight.Medium,
                                            color = if (active) Color.White else Color(0xFF374151),
                                        )
                                    }
                                }
                            }

                            Text("Marks", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFF374151))
                            Row(
                                modifier = Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()),
                                horizontalArrangement = Arrangement.spacedBy(8.dp),
                            ) {
                                markItems.forEach { v ->
                                    val active = selectedMarks == v
                                    Surface(
                                        onClick = { selectedMarks = v },
                                        shape = RoundedCornerShape(999.dp),
                                        color = if (active) PqTeal else Color.White,
                                        border = BorderStroke(1.dp, if (active) PqTeal else Color(0xFFD1D5DB)),
                                    ) {
                                        Text(
                                            if (v == null) "All" else "${v}m",
                                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 7.dp),
                                            fontSize = 12.sp,
                                            fontWeight = if (active) FontWeight.Bold else FontWeight.Medium,
                                            color = if (active) Color.White else Color(0xFF374151),
                                        )
                                    }
                                }
                            }

                            Surface(
                                onClick = { repeatsOnly = !repeatsOnly },
                                shape = RoundedCornerShape(12.dp),
                                color = if (repeatsOnly) Color(0xFFFEF3C7) else Color(0xFFF9FAFB),
                                border = BorderStroke(1.dp, if (repeatsOnly) Color(0xFFF59E0B) else Color(0xFFE5E7EB)),
                                modifier = Modifier.fillMaxWidth(),
                            ) {
                                Row(
                                    modifier = Modifier.fillMaxWidth().padding(10.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                                ) {
                                    Icon(
                                        Icons.Filled.Refresh,
                                        contentDescription = null,
                                        tint = if (repeatsOnly) Color(0xFFB45309) else Color(0xFF6B7280),
                                        modifier = Modifier.size(16.dp),
                                    )
                                    Text(
                                        if (repeatsOnly) "Repeat questions only · $repeatedTotal" else "Repeat-question filter ($repeatedTotal)",
                                        modifier = Modifier.weight(1f),
                                        fontSize = 12.sp,
                                        fontWeight = FontWeight.SemiBold,
                                        color = if (repeatsOnly) Color(0xFF92400E) else Color(0xFF374151),
                                    )
                                    Text(if (repeatsOnly) "On" else "Off", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = if (repeatsOnly) Color(0xFFB45309) else Color(0xFF6B7280))
                                }
                            }

                            Text(
                                "Showing ${filtered.size} of ${entries.size} questions",
                                fontSize = 11.sp,
                                color = Color(0xFF6B7280),
                            )

                            if (entries.isEmpty()) {
                                Text("No PYQ bank loaded for $activeSubjectName yet.", fontSize = 12.sp, color = Color(0xFF6B7280))
                            } else if (filtered.isEmpty()) {
                                Text("No questions match these filters.", fontSize = 12.sp, color = Color(0xFF6B7280))
                            } else {
                                filtered.forEach { entry ->
                                    val key = entry.question.trim().lowercase()
                                    val repeatN = repeatCounts[key] ?: 0
                                    val repeated = repeatN > 1
                                    val expanded = entry.id in expandedQuestions
                                    Surface(
                                        shape = RoundedCornerShape(14.dp),
                                        color = Color(0xFFFBFCFE),
                                        border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
                                        modifier = Modifier.fillMaxWidth(),
                                    ) {
                                        Column(
                                            modifier = Modifier.fillMaxWidth().padding(12.dp),
                                            verticalArrangement = Arrangement.spacedBy(8.dp),
                                        ) {
                                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                                Surface(shape = RoundedCornerShape(8.dp), color = PqTealSoft) {
                                                    Text(
                                                        "${entry.year} BS",
                                                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                                                        fontSize = 11.sp,
                                                        fontWeight = FontWeight.Bold,
                                                        color = PqTeal,
                                                    )
                                                }
                                                val vMarks = marksValueOf(entry.marks)
                                                if (vMarks != null) {
                                                    Surface(shape = RoundedCornerShape(8.dp), color = Color(0xFFFEF3C7)) {
                                                        Text(
                                                            "${vMarks}m",
                                                            modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp),
                                                            fontSize = 11.sp,
                                                            fontWeight = FontWeight.Bold,
                                                            color = Color(0xFFB45309),
                                                        )
                                                    }
                                                }
                                                if (repeated) {
                                                    Surface(shape = RoundedCornerShape(8.dp), color = Color(0xFFFEF2F2)) {
                                                        Text(
                                                            "Repeat ×$repeatN",
                                                            modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp),
                                                            fontSize = 11.sp,
                                                            fontWeight = FontWeight.Bold,
                                                            color = Color(0xFFB91C1C),
                                                        )
                                                    }
                                                }
                                                Text(
                                                    entry.examSource,
                                                    modifier = Modifier.weight(1f),
                                                    fontSize = 11.sp,
                                                    color = Color(0xFF6B7280),
                                                    maxLines = 1,
                                                    overflow = TextOverflow.Ellipsis,
                                                    textAlign = TextAlign.End,
                                                )
                                            }
                                            ChatMarkdown(mathify(entry.question))
                                            Row(
                                                modifier = Modifier.fillMaxWidth(),
                                                horizontalArrangement = Arrangement.spacedBy(8.dp),
                                                verticalAlignment = Alignment.CenterVertically,
                                            ) {
                                                TextButton(onClick = {
                                                    expandedQuestions = if (expanded) expandedQuestions - entry.id else expandedQuestions + entry.id
                                                }) {
                                                    Icon(
                                                        if (expanded) Icons.Filled.VisibilityOff else Icons.Filled.Visibility,
                                                        contentDescription = null,
                                                        tint = PqTeal,
                                                        modifier = Modifier.size(15.dp),
                                                    )
                                                    Spacer(Modifier.width(5.dp))
                                                    Text(if (expanded) "Hide Solution" else "Show Solution", fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = PqTeal)
                                                }
                                                Surface(
                                                    onClick = { onOpenAnswerChecker(track, activeSubjectName, entry.question) },
                                                    shape = RoundedCornerShape(10.dp),
                                                    color = Color(0xFFECFDF5),
                                                    border = BorderStroke(1.dp, Color(0xFFA7F3D0)),
                                                    modifier = Modifier.weight(1f),
                                                ) {
                                                    Row(
                                                        modifier = Modifier.fillMaxWidth().padding(horizontal = 10.dp, vertical = 7.dp),
                                                        verticalAlignment = Alignment.CenterVertically,
                                                        horizontalArrangement = Arrangement.spacedBy(5.dp),
                                                    ) {
                                                        Icon(Icons.Filled.RateReview, contentDescription = null, tint = Color(0xFF047857), modifier = Modifier.size(14.dp))
                                                        Text("Check My Answer", fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = Color(0xFF047857))
                                                    }
                                                }
                                            }
                                            if (expanded && !entry.solution.isNullOrBlank()) {
                                                Surface(
                                                    shape = RoundedCornerShape(12.dp),
                                                    color = Color(0xFFF8FAFC),
                                                    border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                                                    modifier = Modifier.fillMaxWidth(),
                                                ) {
                                                    Column(Modifier.fillMaxWidth().padding(12.dp)) {
                                                        Text("Solution", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFF374151))
                                                        ChatMarkdown(mathify(entry.solution))
                                                    }
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }

                else -> {
                    // AI Paper Tab with 3 Sub-tabs: Model Paper | Hot Repeats | Notes / Paper
                    Surface(
                        shape = RoundedCornerShape(14.dp),
                        color = Color(0xFFEFF3F8),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(4.dp),
                            horizontalArrangement = Arrangement.spacedBy(4.dp),
                        ) {
                            listOf("Model Paper", "Hot Repeats", "Notes / Paper").forEachIndexed { idx, label ->
                                val active = aiSubTab == idx
                                Surface(
                                    onClick = { aiSubTab = idx },
                                    shape = RoundedCornerShape(10.dp),
                                    color = if (active) Color.White else Color.Transparent,
                                    shadowElevation = if (active) 1.dp else 0.dp,
                                    modifier = Modifier.weight(1f),
                                ) {
                                    Text(
                                        label,
                                        modifier = Modifier.padding(vertical = 9.dp, horizontal = 6.dp),
                                        textAlign = TextAlign.Center,
                                        fontSize = 12.sp,
                                        fontWeight = if (active) FontWeight.Bold else FontWeight.Medium,
                                        color = if (active) PqTeal else Color(0xFF4B5563),
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis,
                                    )
                                }
                            }
                        }
                    }

                    when (aiSubTab) {
                        0 -> {
                            // 1. Model Questions (Mark-based types + Class/Subject Customize + Short/Long/IQ + All Chapters one-by-one + Generate AI)
                            val markTypes = remember(fullMarks, bank) {
                                val distinctMarks = bank?.pyqs
                                    ?.flatMap { it.questions }
                                    ?.mapNotNull { it.marks?.trim()?.takeIf { m -> m.isNotEmpty() } }
                                    ?.distinct()
                                    .orEmpty()
                                val base = mutableListOf("Full Paper (${fullMarks}m)")
                                if (distinctMarks.isNotEmpty()) {
                                    distinctMarks.sortedBy { it.toIntOrNull() ?: 99 }.forEach { m ->
                                        base += if (m == "1") "1 Mark (MCQ / VSA)" else "$m Marks"
                                    }
                                } else {
                                    base += listOf("1 Mark (MCQ)", "4 Marks (Short)", "5 Marks (Short)", "8 Marks (Long)")
                                }
                                base
                            }

                            Surface(
                                shape = RoundedCornerShape(16.dp),
                                color = Color.White,
                                border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
                            ) {
                                Column(
                                    modifier = Modifier.fillMaxWidth().padding(14.dp),
                                    verticalArrangement = Arrangement.spacedBy(12.dp),
                                ) {
                                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                        Icon(Icons.Filled.Tune, contentDescription = null, tint = PqTeal, modifier = Modifier.size(18.dp))
                                        Text(
                                            "Model Questions · $gradeBadge $activeSubjectName",
                                            fontSize = 14.sp,
                                            fontWeight = FontWeight.Bold,
                                            color = Color(0xFF111827),
                                        )
                                    }

                                    Text("Question Type (by Marks)", fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = Color(0xFF374151))
                                    FlowRow(
                                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                                        verticalArrangement = Arrangement.spacedBy(8.dp),
                                    ) {
                                        markTypes.forEach { mType ->
                                            FilterChip(
                                                selected = selectedMarkType == mType,
                                                onClick = { selectedMarkType = mType },
                                                label = { Text(mType, fontSize = 12.sp) },
                                            )
                                        }
                                    }

                                    Text("Question Style", fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = Color(0xFF374151))
                                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                        listOf("Short", "Long", "IQ").forEach { style ->
                                            FilterChip(
                                                selected = selectedStyle == style,
                                                onClick = { selectedStyle = style },
                                                label = { Text(style, fontSize = 12.sp) },
                                            )
                                        }
                                    }

                                    Text(
                                        "Focus (Chapters — ${chapters.size} available)",
                                        fontSize = 12.sp,
                                        fontWeight = FontWeight.SemiBold,
                                        color = Color(0xFF374151),
                                    )
                                    FlowRow(
                                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                                        verticalArrangement = Arrangement.spacedBy(8.dp),
                                    ) {
                                        FilterChip(
                                            selected = selectedChapterSlug == "ALL",
                                            onClick = { selectedChapterSlug = "ALL" },
                                            label = { Text("All Chapters", fontSize = 12.sp) },
                                        )
                                        chapters.forEachIndexed { idx, ch ->
                                            FilterChip(
                                                selected = selectedChapterSlug == ch.slug,
                                                onClick = { selectedChapterSlug = ch.slug },
                                                label = {
                                                    Text(
                                                        "Ch ${idx + 1}: ${ch.title}",
                                                        fontSize = 12.sp,
                                                        maxLines = 1,
                                                        overflow = TextOverflow.Ellipsis,
                                                    )
                                                },
                                            )
                                        }
                                    }

                                    val estimatedMinutes = remember(selectedMarkType, selectedStyle) {
                                        when {
                                            selectedMarkType.contains("Full Paper") -> 180
                                            selectedMarkType.contains("8") || selectedStyle == "Long" -> 20
                                            selectedMarkType.contains("1") -> 5
                                            else -> 12
                                        }
                                    }

                                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                        Surface(shape = RoundedCornerShape(8.dp), color = PqTealSoft) {
                                            Text(
                                                selectedMarkType,
                                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                                                fontSize = 11.sp,
                                                fontWeight = FontWeight.SemiBold,
                                                color = PqTeal,
                                            )
                                        }
                                        Surface(shape = RoundedCornerShape(8.dp), color = Color(0xFFFEF3C7)) {
                                            Row(
                                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                                                verticalAlignment = Alignment.CenterVertically,
                                                horizontalArrangement = Arrangement.spacedBy(4.dp),
                                            ) {
                                                Icon(Icons.Filled.Schedule, contentDescription = null, tint = Color(0xFFB45309), modifier = Modifier.size(12.dp))
                                                Text(
                                                    "~$estimatedMinutes min",
                                                    fontSize = 11.sp,
                                                    fontWeight = FontWeight.SemiBold,
                                                    color = Color(0xFFB45309),
                                                )
                                            }
                                        }
                                        Surface(shape = RoundedCornerShape(8.dp), color = Color(0xFFECFDF5)) {
                                            Text(
                                                "Style: $selectedStyle",
                                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                                                fontSize = 11.sp,
                                                fontWeight = FontWeight.SemiBold,
                                                color = Color(0xFF047857),
                                            )
                                        }
                                    }

                                    Button(
                                        onClick = {
                                            if (generating) return@Button
                                            val focusLabel = if (selectedChapterSlug == "ALL") {
                                                "All Chapters (${chapters.joinToString { it.title }.take(400)})"
                                            } else {
                                                chapters.find { it.slug == selectedChapterSlug }?.title ?: selectedChapterSlug
                                            }
                                            val contextPrompt = "$gradeBadge $activeSubjectName (FM $fullMarks) · Type: $selectedMarkType · Time: ~$estimatedMinutes min · Style: $selectedStyle · Focus: $focusLabel"
                                            generating = true
                                            generatedOutput = ""
                                            scope.launch {
                                                val res = paperLoad {
                                                    model.ask(
                                                        PaperTask.Model,
                                                        contextPrompt,
                                                        "Generate $selectedStyle model questions ($selectedMarkType, ~$estimatedMinutes min) with concise answers focused on $focusLabel for $gradeBadge $activeSubjectName following official CDC/NEB grid.",
                                                        "",
                                                    )
                                                }
                                                val out = res ?: "Unable to generate model questions right now. Please try again."
                                                generatedOutput = out
                                                generating = false
                                                val entry = ModelPaperHistoryEntry(
                                                    id = System.currentTimeMillis().toString(),
                                                    title = "$gradeBadge $activeSubjectName",
                                                    markType = selectedMarkType,
                                                    style = selectedStyle,
                                                    minutes = estimatedMinutes,
                                                    content = out,
                                                    timestamp = System.currentTimeMillis(),
                                                )
                                                modelHistory = listOf(entry) + modelHistory
                                                saveModelPaperHistory(context, modelHistory)
                                            }
                                        },
                                        enabled = !generating,
                                        modifier = Modifier.fillMaxWidth().height(48.dp),
                                        shape = RoundedCornerShape(12.dp),
                                        colors = ButtonDefaults.buttonColors(containerColor = PqTeal),
                                    ) {
                                        if (generating) {
                                            CircularProgressIndicator(color = Color.White, strokeWidth = 2.dp, modifier = Modifier.size(18.dp))
                                            Spacer(Modifier.width(8.dp))
                                            Text("Generating Model Questions…", fontSize = 13.sp, fontWeight = FontWeight.Bold, color = Color.White)
                                        } else {
                                            Icon(Icons.Filled.AutoAwesome, contentDescription = null, modifier = Modifier.size(18.dp))
                                            Spacer(Modifier.width(8.dp))
                                            Text("Generate Model Questions", fontSize = 14.sp, fontWeight = FontWeight.Bold, color = Color.White)
                                        }
                                    }
                                }
                            }

                            if (generatedOutput.isNotEmpty()) {
                                Surface(
                                    shape = RoundedCornerShape(16.dp),
                                    color = Color.White,
                                    border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
                                ) {
                                    Column(
                                        modifier = Modifier.fillMaxWidth().padding(14.dp),
                                        verticalArrangement = Arrangement.spacedBy(10.dp),
                                    ) {
                                        Row(
                                            modifier = Modifier.fillMaxWidth(),
                                            horizontalArrangement = Arrangement.SpaceBetween,
                                            verticalAlignment = Alignment.CenterVertically,
                                        ) {
                                            Text("Generated Model Questions", fontSize = 14.sp, fontWeight = FontWeight.Bold, color = PqTeal)
                                            OutlinedButton(onClick = { clipboard.setText(AnnotatedString(generatedOutput)) }) {
                                                Icon(Icons.Filled.ContentCopy, contentDescription = null, modifier = Modifier.size(14.dp))
                                                Spacer(Modifier.width(4.dp))
                                                Text("Copy", fontSize = 12.sp)
                                            }
                                        }
                                        ChatMarkdown(generatedOutput)
                                        // Extra Chip -> opens AI Question Assistant and saves to history
                                        Surface(
                                            onClick = {
                                                val promptForAssistant = "Discuss and solve step-by-step ($gradeBadge $activeSubjectName · $selectedMarkType · $selectedStyle):\n${generatedOutput.take(500)}"
                                                onOpenQuestionAssistant(activeSubjectName, promptForAssistant)
                                            },
                                            shape = RoundedCornerShape(999.dp),
                                            color = PqTealSoft,
                                            border = BorderStroke(1.dp, PqTeal.copy(alpha = 0.35f)),
                                        ) {
                                            Row(
                                                modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
                                                verticalAlignment = Alignment.CenterVertically,
                                                horizontalArrangement = Arrangement.spacedBy(6.dp),
                                            ) {
                                                Icon(Icons.Filled.QuestionAnswer, contentDescription = null, tint = PqTeal, modifier = Modifier.size(15.dp))
                                                Text(
                                                    "Ask AI Question Assistant →",
                                                    fontSize = 12.sp,
                                                    fontWeight = FontWeight.SemiBold,
                                                    color = PqTeal,
                                                )
                                            }
                                        }
                                    }
                                }
                            }

                            if (modelHistory.isNotEmpty()) {
                                Surface(
                                    shape = RoundedCornerShape(16.dp),
                                    color = Color.White,
                                    border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
                                ) {
                                    Column(
                                        modifier = Modifier.fillMaxWidth().padding(14.dp),
                                        verticalArrangement = Arrangement.spacedBy(8.dp),
                                    ) {
                                        Text("Recent Model Questions (${modelHistory.size})", fontSize = 13.sp, fontWeight = FontWeight.Bold, color = Color(0xFF111827))
                                        modelHistory.take(5).forEach { h ->
                                            Surface(
                                                onClick = { generatedOutput = h.content },
                                                shape = RoundedCornerShape(10.dp),
                                                color = Color(0xFFF9FAFB),
                                                border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
                                                modifier = Modifier.fillMaxWidth(),
                                            ) {
                                                Row(
                                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 8.dp),
                                                    verticalAlignment = Alignment.CenterVertically,
                                                ) {
                                                    Column(Modifier.weight(1f)) {
                                                        Text(h.title, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                                                        Text("${h.markType} · ~${h.minutes} min · ${h.style}", fontSize = 11.sp, color = Color(0xFF6B7280))
                                                    }
                                                    Text("Open", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = PqTeal)
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }

                        1 -> {
                            // 2. Hot Repeats sub-tab
                            var hotCustomizeOpen by rememberSaveable { mutableStateOf(false) }
                            var hotStyle by rememberSaveable { mutableStateOf("Official Grid") }
                            var hotDifficulty by rememberSaveable { mutableStateOf("Board Standard") }
                            var hotFocusChapters by remember { mutableStateOf<Set<String>>(emptySet()) }
                            var hotGenerating by remember { mutableStateOf(false) }
                            var hotOutput by remember { mutableStateOf("") }

                            Surface(
                                shape = RoundedCornerShape(14.dp),
                                color = Color.White,
                                border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
                            ) {
                                Column(Modifier.fillMaxWidth()) {
                                    Row(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .clickable { hotCustomizeOpen = !hotCustomizeOpen }
                                            .padding(horizontal = 14.dp, vertical = 12.dp),
                                        verticalAlignment = Alignment.CenterVertically,
                                    ) {
                                        Icon(Icons.Filled.Tune, contentDescription = null, tint = Color(0xFF4B5563), modifier = Modifier.size(16.dp))
                                        Spacer(Modifier.width(8.dp))
                                        Text(
                                            "$hotStyle · $hotDifficulty",
                                            modifier = Modifier.weight(1f),
                                            fontSize = 13.sp,
                                            fontWeight = FontWeight.Medium,
                                            color = Color(0xFF374151),
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis,
                                        )
                                        Text(
                                            if (hotCustomizeOpen) "Hide" else "Customize",
                                            fontSize = 12.sp,
                                            fontWeight = FontWeight.Bold,
                                            color = PqTeal,
                                        )
                                        Icon(
                                            if (hotCustomizeOpen) Icons.Filled.KeyboardArrowUp else Icons.Filled.KeyboardArrowDown,
                                            contentDescription = null,
                                            tint = PqTeal,
                                            modifier = Modifier.size(18.dp),
                                        )
                                    }

                                    if (hotCustomizeOpen) {
                                        Column(
                                            modifier = Modifier
                                                .fillMaxWidth()
                                                .padding(start = 14.dp, end = 14.dp, bottom = 14.dp),
                                            verticalArrangement = Arrangement.spacedBy(10.dp),
                                        ) {
                                            Text("Question Style", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = Color(0xFF1F2937))
                                            Row(
                                                modifier = Modifier.horizontalScroll(rememberScrollState()),
                                                horizontalArrangement = Arrangement.spacedBy(8.dp),
                                            ) {
                                                listOf("Official Grid", "Short Answer", "Long Answer", "MCQ / 1 Mark").forEach { style ->
                                                    val active = hotStyle == style
                                                    Surface(
                                                        onClick = { hotStyle = style },
                                                        shape = RoundedCornerShape(999.dp),
                                                        color = if (active) PqTealSoft else Color.White,
                                                        border = BorderStroke(1.dp, if (active) PqTeal else Color(0xFFD1D5DB)),
                                                    ) {
                                                        Text(
                                                            style,
                                                            modifier = Modifier.padding(horizontal = 14.dp, vertical = 7.dp),
                                                            fontSize = 12.sp,
                                                            fontWeight = if (active) FontWeight.Bold else FontWeight.Medium,
                                                            color = if (active) PqTeal else Color(0xFF374151),
                                                        )
                                                    }
                                                }
                                            }

                                            Text("Difficulty", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = Color(0xFF1F2937))
                                            Row(
                                                modifier = Modifier.horizontalScroll(rememberScrollState()),
                                                horizontalArrangement = Arrangement.spacedBy(8.dp),
                                            ) {
                                                listOf("Board Standard", "High-Yield Revision", "A+ Distinction").forEach { diff ->
                                                    val active = hotDifficulty == diff
                                                    Surface(
                                                        onClick = { hotDifficulty = diff },
                                                        shape = RoundedCornerShape(999.dp),
                                                        color = if (active) PqTealSoft else Color.White,
                                                        border = BorderStroke(1.dp, if (active) PqTeal else Color(0xFFD1D5DB)),
                                                    ) {
                                                        Text(
                                                            diff,
                                                            modifier = Modifier.padding(horizontal = 14.dp, vertical = 7.dp),
                                                            fontSize = 12.sp,
                                                            fontWeight = if (active) FontWeight.Bold else FontWeight.Medium,
                                                            color = if (active) PqTeal else Color(0xFF374151),
                                                        )
                                                    }
                                                }
                                            }

                                            Text("Focus Chapters (optional)", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = Color(0xFF1F2937))
                                            val gridUnitsMap = remember(bank) {
                                                bank?.grid?.units?.associateBy { it.unit }.orEmpty()
                                            }
                                            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                                chapters.forEach { ch ->
                                                    val uMarks = (gridUnitsMap[ch.slug]?.marks ?: gridUnitsMap[ch.slug]?.marksEstimate)?.toInt()
                                                    val label = if (uMarks != null) "${ch.title} (${uMarks}m)" else ch.title
                                                    val active = ch.slug in hotFocusChapters
                                                    Surface(
                                                        onClick = {
                                                            hotFocusChapters = if (active) hotFocusChapters - ch.slug else hotFocusChapters + ch.slug
                                                        },
                                                        shape = RoundedCornerShape(999.dp),
                                                        color = if (active) PqTealSoft else Color.White,
                                                        border = BorderStroke(1.dp, if (active) PqTeal else Color(0xFFD1D5DB)),
                                                    ) {
                                                        Text(
                                                            label,
                                                            modifier = Modifier.padding(horizontal = 14.dp, vertical = 8.dp),
                                                            fontSize = 12.sp,
                                                            fontWeight = if (active) FontWeight.Bold else FontWeight.Medium,
                                                            color = if (active) PqTeal else Color(0xFF374151),
                                                        )
                                                    }
                                                }
                                            }
                                        }
                                    }
                                }
                            }

                            Button(
                                onClick = {
                                    if (hotGenerating) return@Button
                                    val focusText = if (hotFocusChapters.isEmpty()) {
                                        "All Chapters"
                                    } else {
                                        chapters.filter { it.slug in hotFocusChapters }.joinToString { it.title }
                                    }
                                    val pastSamples = bank?.pyqs
                                        ?.flatMap { it.questions }
                                        ?.take(20)
                                        ?.joinToString("\n") { "- ${it.question} (${it.marks ?: "?"}m)" }
                                        .orEmpty()
                                    val contextPrompt = "$gradeBadge $activeSubjectName · Hot Repeats · Style: $hotStyle · Difficulty: $hotDifficulty · Focus: $focusText"
                                    hotGenerating = true
                                    hotOutput = ""
                                    scope.launch {
                                        val res = paperLoad {
                                            model.ask(
                                                PaperTask.Patterns,
                                                contextPrompt,
                                                "Generate a Hot Repeat Paper with the highest-frequency repeated board questions, mark weightage, and brief key points.\n$pastSamples",
                                                "",
                                            )
                                        }
                                        val out = res ?: "Unable to generate Hot Repeat Paper right now. Please try again."
                                        hotOutput = out
                                        hotGenerating = false
                                        val entry = ModelPaperHistoryEntry(
                                            id = System.currentTimeMillis().toString(),
                                            title = "$gradeBadge $activeSubjectName · Hot Repeats",
                                            markType = hotStyle,
                                            style = hotDifficulty,
                                            minutes = 45,
                                            content = out,
                                            timestamp = System.currentTimeMillis(),
                                        )
                                        modelHistory = listOf(entry) + modelHistory
                                        saveModelPaperHistory(context, modelHistory)
                                    }
                                },
                                enabled = !hotGenerating,
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(48.dp),
                                shape = RoundedCornerShape(14.dp),
                                colors = ButtonDefaults.buttonColors(containerColor = PqTeal),
                            ) {
                                if (hotGenerating) {
                                    CircularProgressIndicator(color = Color.White, strokeWidth = 2.dp, modifier = Modifier.size(18.dp))
                                    Spacer(Modifier.width(8.dp))
                                    Text("Generating Hot Repeat Paper…", fontSize = 14.sp, fontWeight = FontWeight.Bold, color = Color.White)
                                } else {
                                    Icon(Icons.Filled.PresentToAll, contentDescription = null, modifier = Modifier.size(18.dp))
                                    Spacer(Modifier.width(8.dp))
                                    Text("Generate Hot Repeat Paper", fontSize = 14.sp, fontWeight = FontWeight.Bold, color = Color.White)
                                }
                            }

                            if (hotOutput.isNotEmpty()) {
                                Surface(
                                    shape = RoundedCornerShape(16.dp),
                                    color = Color.White,
                                    border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
                                ) {
                                    Column(
                                        modifier = Modifier.fillMaxWidth().padding(14.dp),
                                        verticalArrangement = Arrangement.spacedBy(10.dp),
                                    ) {
                                        Row(
                                            modifier = Modifier.fillMaxWidth(),
                                            horizontalArrangement = Arrangement.SpaceBetween,
                                            verticalAlignment = Alignment.CenterVertically,
                                        ) {
                                            Text("Hot Repeat Paper", fontSize = 14.sp, fontWeight = FontWeight.Bold, color = PqTeal)
                                            OutlinedButton(onClick = { clipboard.setText(AnnotatedString(hotOutput)) }) {
                                                Icon(Icons.Filled.ContentCopy, contentDescription = null, modifier = Modifier.size(14.dp))
                                                Spacer(Modifier.width(4.dp))
                                                Text("Copy", fontSize = 12.sp)
                                            }
                                        }
                                        ChatMarkdown(hotOutput)
                                        Surface(
                                            onClick = {
                                                val promptForAssistant = "Discuss these Hot Repeat questions ($gradeBadge $activeSubjectName · $hotStyle · $hotDifficulty):\n${hotOutput.take(500)}"
                                                onOpenQuestionAssistant(activeSubjectName, promptForAssistant)
                                            },
                                            shape = RoundedCornerShape(999.dp),
                                            color = PqTealSoft,
                                            border = BorderStroke(1.dp, PqTeal.copy(alpha = 0.35f)),
                                        ) {
                                            Row(
                                                modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
                                                verticalAlignment = Alignment.CenterVertically,
                                                horizontalArrangement = Arrangement.spacedBy(6.dp),
                                            ) {
                                                Icon(Icons.Filled.QuestionAnswer, contentDescription = null, tint = PqTeal, modifier = Modifier.size(15.dp))
                                                Text("Ask AI Question Assistant →", fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = PqTeal)
                                            }
                                        }
                                    }
                                }
                            }
                        }

                        else -> {
                            // 3. Notes / Paper sub-tab: Paste Notes/Paper + Pick App Chapter + Downloads + Predict + Analyze Paper Patterns
                            var notesInput by rememberSaveable { mutableStateOf("") }
                            var notesCustomizeOpen by rememberSaveable { mutableStateOf(false) }
                            var notesStyle by rememberSaveable { mutableStateOf("Official Grid") }
                            var notesDifficulty by rememberSaveable { mutableStateOf("Board Standard") }
                            var notesFocusChapters by remember { mutableStateOf<Set<String>>(emptySet()) }
                            var showChapterPicker by remember { mutableStateOf(false) }
                            var showDownloadsPicker by remember { mutableStateOf(false) }

                            var predicting by remember { mutableStateOf(false) }
                            var analyzingPattern by remember { mutableStateOf(false) }
                            var predictedOutput by remember { mutableStateOf("") }
                            var patternReport by remember { mutableStateOf("") }
                            var practicedSet by remember { mutableStateOf<Set<Int>>(emptySet()) }
                            var expandedAnswers by remember { mutableStateOf<Set<Int>>(emptySet()) }

                            if (showChapterPicker) {
                                PickAppChapterSheet(
                                    onDismiss = { showChapterPicker = false },
                                    onSelectChapter = { cls, subj, chTitle ->
                                        val prefix = if (notesInput.isBlank()) "" else "${notesInput.trim()}\n\n"
                                        notesInput = "${prefix}Class $cls · $subj — $chTitle"
                                        showChapterPicker = false
                                    },
                                )
                            }

                            if (showDownloadsPicker) {
                                ImportDownloadsSheet(
                                    onDismiss = { showDownloadsPicker = false },
                                    onSelectSource = { title ->
                                        val prefix = if (notesInput.isBlank()) "" else "${notesInput.trim()}\n\n"
                                        notesInput = "${prefix}$title"
                                        showDownloadsPicker = false
                                    },
                                    onOpenDownloads = {
                                        showDownloadsPicker = false
                                        onOpenDownloads()
                                    },
                                )
                            }

                            Surface(
                                shape = RoundedCornerShape(16.dp),
                                color = Color.White,
                                border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
                            ) {
                                Column(
                                    modifier = Modifier.fillMaxWidth().padding(14.dp),
                                    verticalArrangement = Arrangement.spacedBy(10.dp),
                                ) {
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        verticalAlignment = Alignment.CenterVertically,
                                    ) {
                                        Icon(Icons.Filled.MenuBook, contentDescription = null, tint = PqTeal, modifier = Modifier.size(18.dp))
                                        Spacer(Modifier.width(8.dp))
                                        Text(
                                            "Paste Notes or Past Paper",
                                            modifier = Modifier.weight(1f),
                                            fontSize = 14.sp,
                                            fontWeight = FontWeight.Bold,
                                            color = Color(0xFF111827),
                                        )
                                        Surface(
                                            onClick = {
                                                val clip = clipboard.getText()?.text
                                                if (!clip.isNullOrBlank()) notesInput = clip
                                            },
                                            shape = RoundedCornerShape(8.dp),
                                            color = PqTealSoft,
                                        ) {
                                            Row(
                                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                                                verticalAlignment = Alignment.CenterVertically,
                                                horizontalArrangement = Arrangement.spacedBy(4.dp),
                                            ) {
                                                Icon(Icons.Filled.ContentPaste, contentDescription = "Paste", tint = PqTeal, modifier = Modifier.size(13.dp))
                                                Text("Paste", fontSize = 11.sp, fontWeight = FontWeight.SemiBold, color = PqTeal)
                                            }
                                        }
                                        if (notesInput.isNotEmpty()) {
                                            Spacer(Modifier.width(6.dp))
                                            IconButton(onClick = { notesInput = "" }, modifier = Modifier.size(26.dp)) {
                                                Icon(Icons.Filled.Close, contentDescription = "Clear", tint = Color(0xFF6B7280), modifier = Modifier.size(16.dp))
                                            }
                                        }
                                    }

                                    OutlinedTextField(
                                        value = notesInput,
                                        onValueChange = { notesInput = it },
                                        placeholder = {
                                            Text(
                                                "Paste chapter notes, syllabus topics, or a past board paper (KaTeX/LaTeX supported)...",
                                                fontSize = 13.sp,
                                            )
                                        },
                                        minLines = 4,
                                        maxLines = 8,
                                        shape = RoundedCornerShape(14.dp),
                                        colors = OutlinedTextFieldDefaults.colors(
                                            focusedBorderColor = PqTeal,
                                            unfocusedBorderColor = Color(0xFFD1D5DB),
                                        ),
                                        modifier = Modifier.fillMaxWidth(),
                                    )

                                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                        Surface(
                                            onClick = { showChapterPicker = true },
                                            shape = RoundedCornerShape(10.dp),
                                            color = PqTealSoft,
                                            border = BorderStroke(1.dp, PqTeal.copy(alpha = 0.25f)),
                                        ) {
                                            Row(
                                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 8.dp),
                                                verticalAlignment = Alignment.CenterVertically,
                                                horizontalArrangement = Arrangement.spacedBy(5.dp),
                                            ) {
                                                Icon(Icons.Filled.MenuBook, contentDescription = null, tint = PqTeal, modifier = Modifier.size(15.dp))
                                                Text("Pick App Chapter", fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = PqTeal)
                                            }
                                        }
                                        Surface(
                                            onClick = { showDownloadsPicker = true },
                                            shape = RoundedCornerShape(10.dp),
                                            color = Color.White,
                                            border = BorderStroke(1.dp, Color(0xFFD1D5DB)),
                                        ) {
                                            Row(
                                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 8.dp),
                                                verticalAlignment = Alignment.CenterVertically,
                                                horizontalArrangement = Arrangement.spacedBy(5.dp),
                                            ) {
                                                Icon(Icons.Filled.DownloadDone, contentDescription = null, tint = PqTeal, modifier = Modifier.size(15.dp))
                                                Text("Downloads", fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = Color(0xFF1F2937))
                                            }
                                        }
                                    }
                                }
                            }

                            // Collapsible Official Grid · Board Standard Customizer
                            Surface(
                                shape = RoundedCornerShape(14.dp),
                                color = Color.White,
                                border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
                            ) {
                                Column(Modifier.fillMaxWidth()) {
                                    Row(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .clickable { notesCustomizeOpen = !notesCustomizeOpen }
                                            .padding(horizontal = 14.dp, vertical = 12.dp),
                                        verticalAlignment = Alignment.CenterVertically,
                                    ) {
                                        Icon(Icons.Filled.Tune, contentDescription = null, tint = Color(0xFF4B5563), modifier = Modifier.size(16.dp))
                                        Spacer(Modifier.width(8.dp))
                                        Text(
                                            "$notesStyle · $notesDifficulty",
                                            modifier = Modifier.weight(1f),
                                            fontSize = 13.sp,
                                            fontWeight = FontWeight.Medium,
                                            color = Color(0xFF374151),
                                        )
                                        Text(
                                            if (notesCustomizeOpen) "Hide" else "Customize",
                                            fontSize = 12.sp,
                                            fontWeight = FontWeight.Bold,
                                            color = PqTeal,
                                        )
                                        Icon(
                                            if (notesCustomizeOpen) Icons.Filled.KeyboardArrowUp else Icons.Filled.KeyboardArrowDown,
                                            contentDescription = null,
                                            tint = PqTeal,
                                            modifier = Modifier.size(18.dp),
                                        )
                                    }
                                    if (notesCustomizeOpen) {
                                        Column(
                                            modifier = Modifier.padding(start = 14.dp, end = 14.dp, bottom = 14.dp),
                                            verticalArrangement = Arrangement.spacedBy(10.dp),
                                        ) {
                                            Text("Question Style", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = Color(0xFF1F2937))
                                            Row(
                                                modifier = Modifier.horizontalScroll(rememberScrollState()),
                                                horizontalArrangement = Arrangement.spacedBy(8.dp),
                                            ) {
                                                listOf("Official Grid", "Short Answer", "Long Answer", "MCQ / 1 Mark").forEach { style ->
                                                    val active = notesStyle == style
                                                    Surface(
                                                        onClick = { notesStyle = style },
                                                        shape = RoundedCornerShape(999.dp),
                                                        color = if (active) PqTealSoft else Color.White,
                                                        border = BorderStroke(1.dp, if (active) PqTeal else Color(0xFFD1D5DB)),
                                                    ) {
                                                        Text(
                                                            style,
                                                            modifier = Modifier.padding(horizontal = 14.dp, vertical = 7.dp),
                                                            fontSize = 12.sp,
                                                            fontWeight = if (active) FontWeight.Bold else FontWeight.Medium,
                                                            color = if (active) PqTeal else Color(0xFF374151),
                                                        )
                                                    }
                                                }
                                            }
                                            Text("Difficulty", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = Color(0xFF1F2937))
                                            Row(
                                                modifier = Modifier.horizontalScroll(rememberScrollState()),
                                                horizontalArrangement = Arrangement.spacedBy(8.dp),
                                            ) {
                                                listOf("Board Standard", "High-Yield Revision", "A+ Distinction").forEach { diff ->
                                                    val active = notesDifficulty == diff
                                                    Surface(
                                                        onClick = { notesDifficulty = diff },
                                                        shape = RoundedCornerShape(999.dp),
                                                        color = if (active) PqTealSoft else Color.White,
                                                        border = BorderStroke(1.dp, if (active) PqTeal else Color(0xFFD1D5DB)),
                                                    ) {
                                                        Text(
                                                            diff,
                                                            modifier = Modifier.padding(horizontal = 14.dp, vertical = 7.dp),
                                                            fontSize = 12.sp,
                                                            fontWeight = if (active) FontWeight.Bold else FontWeight.Medium,
                                                            color = if (active) PqTeal else Color(0xFF374151),
                                                        )
                                                    }
                                                }
                                            }
                                            Text("Focus Chapters (optional)", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = Color(0xFF1F2937))
                                            val gridUnitsMap = remember(bank) {
                                                bank?.grid?.units?.associateBy { it.unit }.orEmpty()
                                            }
                                            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                                chapters.forEach { ch ->
                                                    val uMarks = (gridUnitsMap[ch.slug]?.marks ?: gridUnitsMap[ch.slug]?.marksEstimate)?.toInt()
                                                    val label = if (uMarks != null) "${ch.title} (${uMarks}m)" else ch.title
                                                    val active = ch.slug in notesFocusChapters
                                                    Surface(
                                                        onClick = {
                                                            notesFocusChapters = if (active) notesFocusChapters - ch.slug else notesFocusChapters + ch.slug
                                                        },
                                                        shape = RoundedCornerShape(999.dp),
                                                        color = if (active) PqTealSoft else Color.White,
                                                        border = BorderStroke(1.dp, if (active) PqTeal else Color(0xFFD1D5DB)),
                                                    ) {
                                                        Text(
                                                            label,
                                                            modifier = Modifier.padding(horizontal = 14.dp, vertical = 8.dp),
                                                            fontSize = 12.sp,
                                                            fontWeight = if (active) FontWeight.Bold else FontWeight.Medium,
                                                            color = if (active) PqTeal else Color(0xFF374151),
                                                        )
                                                    }
                                                }
                                            }
                                        }
                                    }
                                }
                            }

                            val effectiveNotes = notesInput.trim().ifBlank {
                                chapters.filter { notesFocusChapters.isEmpty() || it.slug in notesFocusChapters }
                                    .joinToString("\n") { it.title }
                            }

                            fun runPredictPaper(patternContext: String = "") {
                                if (predicting || effectiveNotes.isBlank()) return
                                predicting = true
                                predictedOutput = ""
                                practicedSet = emptySet()
                                expandedAnswers = emptySet()
                                scope.launch {
                                    val prompt = """
                                        Generate 6 board-grade predicted questions for $gradeBadge $activeSubjectName ($notesStyle · $notesDifficulty) from these notes/topics.
                                        Use LaTeX/KaTeX (${'$'}...${'$'}) for formulas/equations where relevant.
                                        Format each question strictly as:
                                        ### Q<N> | <Marks> Marks | <Cognitive: K/U/A/HA> | <Chapter>
                                        <Question text>
                                        **Examiner Tip:** <tip>
                                        **Avoid Trap:** <trap>
                                        **Model Answer:** <detailed model answer>
                                    """.trimIndent()
                                    val combinedInput = buildString {
                                        append(prompt)
                                        if (patternContext.isNotBlank()) {
                                            append("\n\nPattern Intelligence Report to base predictions on:\n")
                                            append(patternContext.take(1500))
                                        }
                                        append("\n\nNotes / Paper:\n")
                                        append(effectiveNotes)
                                    }
                                    val res = paperLoad {
                                        model.ask(
                                            PaperTask.Model,
                                            "$gradeBadge $activeSubjectName · Predict Question Paper from Notes",
                                            combinedInput,
                                            "",
                                        )
                                    }
                                    val out = res ?: "Unable to predict question paper right now. Please try again."
                                    predictedOutput = out
                                    predicting = false
                                    val entry = ModelPaperHistoryEntry(
                                        id = System.currentTimeMillis().toString(),
                                        title = "$gradeBadge $activeSubjectName · Predicted Paper",
                                        markType = notesStyle,
                                        style = notesDifficulty,
                                        minutes = 60,
                                        content = out,
                                        timestamp = System.currentTimeMillis(),
                                    )
                                    modelHistory = listOf(entry) + modelHistory
                                    saveModelPaperHistory(context, modelHistory)
                                }
                            }

                            // 2 Bottom Buttons:
                            // 1) Predict Question Paper from Notes
                            Button(
                                onClick = { runPredictPaper() },
                                enabled = !predicting && effectiveNotes.isNotBlank(),
                                modifier = Modifier.fillMaxWidth().height(48.dp),
                                shape = RoundedCornerShape(14.dp),
                                colors = ButtonDefaults.buttonColors(containerColor = PqTeal),
                            ) {
                                if (predicting) {
                                    CircularProgressIndicator(color = Color.White, strokeWidth = 2.dp, modifier = Modifier.size(18.dp))
                                    Spacer(Modifier.width(8.dp))
                                    Text("Predicting Question Paper…", fontSize = 14.sp, fontWeight = FontWeight.Bold, color = Color.White)
                                } else {
                                    Icon(Icons.Filled.AutoAwesome, contentDescription = null, modifier = Modifier.size(18.dp))
                                    Spacer(Modifier.width(8.dp))
                                    Text("Predict Question Paper from Notes", fontSize = 14.sp, fontWeight = FontWeight.Bold, color = Color.White)
                                }
                            }

                            // 2) Analyze Paper Patterns
                            Surface(
                                onClick = {
                                    if (analyzingPattern || effectiveNotes.isBlank()) return@Surface
                                    analyzingPattern = true
                                    patternReport = ""
                                    scope.launch {
                                        val patternPrompt = """
                                            Analyze these notes/past paper for $gradeBadge $activeSubjectName (FM $fullMarks) and produce a structured Pattern Intelligence Report with these exact 5 sections:
                                            1. Grid & Difficulty Audit (Section Balance, Cognitive Split K/U/A/HA percentages, Numerical vs. Theory Ratio)
                                            2. High-Weightage Chapters Spotted (with estimated marks)
                                            3. Recurring Question Templates & Examiner Patterns
                                            4. Top 5 Predicted Twists for the Next Board Exam
                                            5. Smart 7-Day Revision Priority Plan (Days 1-2, Days 3-4, Days 5-6, Day 7)
                                            Use LaTeX/KaTeX (${'$'}...${'$'}) where helpful.
                                        """.trimIndent()
                                        val res = paperLoad {
                                            model.ask(
                                                PaperTask.Patterns,
                                                "$gradeBadge $activeSubjectName · Pattern Intelligence Report",
                                                "$patternPrompt\n\n$effectiveNotes",
                                                "",
                                            )
                                        }
                                        val reportOut = res ?: "Unable to analyze paper patterns right now. Please try again."
                                        patternReport = reportOut
                                        analyzingPattern = false
                                        if (res != null) {
                                            val entry = ModelPaperHistoryEntry(
                                                id = System.currentTimeMillis().toString(),
                                                title = "$gradeBadge $activeSubjectName · Pattern Report",
                                                markType = notesStyle,
                                                style = notesDifficulty,
                                                minutes = 10,
                                                content = reportOut,
                                                timestamp = System.currentTimeMillis(),
                                            )
                                            modelHistory = listOf(entry) + modelHistory
                                            saveModelPaperHistory(context, modelHistory)
                                        }
                                    }
                                },
                                shape = RoundedCornerShape(14.dp),
                                color = PqTealSoft,
                                border = BorderStroke(1.dp, PqTeal.copy(alpha = 0.25f)),
                                modifier = Modifier.fillMaxWidth(),
                            ) {
                                Row(
                                    modifier = Modifier.padding(vertical = 13.dp),
                                    horizontalArrangement = Arrangement.Center,
                                    verticalAlignment = Alignment.CenterVertically,
                                ) {
                                    if (analyzingPattern) {
                                        CircularProgressIndicator(color = PqTeal, strokeWidth = 2.dp, modifier = Modifier.size(16.dp))
                                        Spacer(Modifier.width(8.dp))
                                        Text("Analyzing Paper Patterns…", fontSize = 13.sp, fontWeight = FontWeight.Bold, color = PqTeal)
                                    } else {
                                        Icon(Icons.Filled.Timeline, contentDescription = null, tint = PqTeal, modifier = Modifier.size(17.dp))
                                        Spacer(Modifier.width(8.dp))
                                        Text("Analyze Paper Patterns", fontSize = 13.sp, fontWeight = FontWeight.Bold, color = PqTeal)
                                    }
                                }
                            }

                            // Pattern Intelligence Report Card
                            if (patternReport.isNotEmpty()) {
                                val reportBookmarkId = "pyq-pattern:$track:$subjectSlug"
                                var reportSaved by remember(reportBookmarkId) {
                                    mutableStateOf(BookmarkStore.all(context).any { it.id == reportBookmarkId })
                                }
                                Surface(
                                    shape = RoundedCornerShape(16.dp),
                                    color = Color.White,
                                    border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
                                ) {
                                    Column(
                                        modifier = Modifier.fillMaxWidth().padding(14.dp),
                                        verticalArrangement = Arrangement.spacedBy(10.dp),
                                    ) {
                                        Row(
                                            modifier = Modifier.fillMaxWidth(),
                                            verticalAlignment = Alignment.CenterVertically,
                                        ) {
                                            Icon(Icons.Filled.Timeline, contentDescription = null, tint = PqTeal, modifier = Modifier.size(18.dp))
                                            Spacer(Modifier.width(8.dp))
                                            Text(
                                                "Pattern Intelligence Report",
                                                modifier = Modifier.weight(1f),
                                                fontSize = 15.sp,
                                                fontWeight = FontWeight.Bold,
                                                color = Color(0xFF111827),
                                            )
                                            OutlinedButton(onClick = { clipboard.setText(AnnotatedString(patternReport)) }) {
                                                Icon(Icons.Filled.ContentCopy, contentDescription = null, modifier = Modifier.size(14.dp))
                                                Spacer(Modifier.width(4.dp))
                                                Text("Copy", fontSize = 12.sp)
                                            }
                                            IconButton(
                                                onClick = {
                                                    reportSaved = BookmarkStore.toggle(
                                                        context,
                                                        reportBookmarkId,
                                                        "$gradeBadge $activeSubjectName · Pattern Intelligence Report",
                                                        "Class $gradeNum · $activeSubjectName",
                                                        "/pyqs?grade=$track&subject=$subjectSlug",
                                                        "pyq",
                                                    )
                                                },
                                            ) {
                                                Icon(
                                                    if (reportSaved) Icons.Filled.Bookmark else Icons.Filled.BookmarkBorder,
                                                    contentDescription = "Save report",
                                                    tint = PqTeal,
                                                    modifier = Modifier.size(18.dp),
                                                )
                                            }
                                        }
                                        ChatMarkdown(patternReport)
                                        Button(
                                            onClick = { runPredictPaper(patternReport) },
                                            enabled = !predicting,
                                            modifier = Modifier.fillMaxWidth().height(46.dp),
                                            shape = RoundedCornerShape(12.dp),
                                            colors = ButtonDefaults.buttonColors(containerColor = PqTeal),
                                        ) {
                                            Text(
                                                if (predicting) "Predicting Paper…" else "Generate Predicted Paper from This Pattern",
                                                fontSize = 13.sp,
                                                fontWeight = FontWeight.Bold,
                                                color = Color.White,
                                            )
                                        }
                                    }
                                }
                            }

                            // Predicted Board-Grade Questions Cards
                            if (predictedOutput.isNotEmpty()) {
                                val parsedCards = remember(predictedOutput) {
                                    parseBoardQuestions(predictedOutput, activeSubjectName)
                                }
                                if (parsedCards.isEmpty()) {
                                    Surface(
                                        shape = RoundedCornerShape(16.dp),
                                        color = Color.White,
                                        border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
                                    ) {
                                        Column(Modifier.fillMaxWidth().padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                            Text("Predicted Questions", fontSize = 14.sp, fontWeight = FontWeight.Bold, color = PqTeal)
                                            ChatMarkdown(predictedOutput)
                                        }
                                    }
                                } else {
                                    val totalMarksSum = parsedCards.sumOf { it.marksInt }
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        verticalAlignment = Alignment.CenterVertically,
                                    ) {
                                        Text(
                                            "${parsedCards.size} Board-Grade Questions",
                                            modifier = Modifier.weight(1f),
                                            fontSize = 15.sp,
                                            fontWeight = FontWeight.Bold,
                                            color = Color(0xFF111827),
                                        )
                                        Surface(shape = RoundedCornerShape(8.dp), color = PqTealSoft) {
                                            Text(
                                                "Total: $totalMarksSum Marks",
                                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                                                fontSize = 11.sp,
                                                fontWeight = FontWeight.Bold,
                                                color = PqTeal,
                                            )
                                        }
                                    }

                                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                        OutlinedButton(onClick = { clipboard.setText(AnnotatedString(predictedOutput)) }) {
                                            Icon(Icons.Filled.ContentCopy, contentDescription = null, modifier = Modifier.size(14.dp))
                                            Spacer(Modifier.width(4.dp))
                                            Text("Copy", fontSize = 12.sp)
                                        }
                                        Surface(
                                            shape = RoundedCornerShape(999.dp),
                                            color = Color.White,
                                            border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
                                        ) {
                                            Text(
                                                "${practicedSet.size}/${parsedCards.size} practiced",
                                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 7.dp),
                                                fontSize = 12.sp,
                                                color = Color(0xFF374151),
                                            )
                                        }
                                    }

                                    parsedCards.forEach { card ->
                                        val isDone = card.number in practicedSet
                                        val showAns = card.number in expandedAnswers
                                        Surface(
                                            shape = RoundedCornerShape(16.dp),
                                            color = Color.White,
                                            border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
                                            modifier = Modifier.fillMaxWidth(),
                                        ) {
                                            Column(
                                                modifier = Modifier.padding(14.dp),
                                                verticalArrangement = Arrangement.spacedBy(10.dp),
                                            ) {
                                                Row(
                                                    modifier = Modifier.fillMaxWidth(),
                                                    verticalAlignment = Alignment.CenterVertically,
                                                ) {
                                                    Surface(shape = RoundedCornerShape(8.dp), color = PqTeal) {
                                                        Text(
                                                            "${card.number}",
                                                            modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                                                            fontSize = 12.sp,
                                                            fontWeight = FontWeight.Bold,
                                                            color = Color.White,
                                                        )
                                                    }
                                                    Spacer(Modifier.width(8.dp))
                                                    Surface(shape = RoundedCornerShape(6.dp), color = PqTealSoft) {
                                                        Text("${card.marksInt} Marks", modifier = Modifier.padding(horizontal = 7.dp, vertical = 3.dp), fontSize = 11.sp, fontWeight = FontWeight.SemiBold, color = PqTeal)
                                                    }
                                                    Spacer(Modifier.width(6.dp))
                                                    Surface(shape = RoundedCornerShape(6.dp), color = Color(0xFFF3F4F6)) {
                                                        Text(card.cognitive, modifier = Modifier.padding(horizontal = 7.dp, vertical = 3.dp), fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFF374151))
                                                    }
                                                    Spacer(Modifier.weight(1f))
                                                    IconButton(
                                                        onClick = {
                                                            practicedSet = if (isDone) practicedSet - card.number else practicedSet + card.number
                                                        },
                                                        modifier = Modifier.size(28.dp),
                                                    ) {
                                                        Icon(
                                                            if (isDone) Icons.Filled.CheckCircle else Icons.Filled.RadioButtonUnchecked,
                                                            contentDescription = "Mark practiced",
                                                            tint = if (isDone) Color(0xFF059669) else Color(0xFF9CA3AF),
                                                            modifier = Modifier.size(20.dp),
                                                        )
                                                    }
                                                }

                                                Text(card.chapter, fontSize = 11.sp, fontWeight = FontWeight.SemiBold, color = Color(0xFF4B5563))
                                                ChatMarkdown(card.question)

                                                if (card.examinerTip.isNotBlank()) {
                                                    Surface(
                                                        shape = RoundedCornerShape(12.dp),
                                                        color = Color(0xFFFFFBEB),
                                                        border = BorderStroke(1.dp, Color(0xFFFDE68A)),
                                                    ) {
                                                        Row(
                                                            modifier = Modifier.fillMaxWidth().padding(10.dp),
                                                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                                                        ) {
                                                            Icon(Icons.Filled.Lightbulb, contentDescription = null, tint = Color(0xFFD97706), modifier = Modifier.size(16.dp))
                                                            Column {
                                                                Text("Examiner Tip:", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFF92400E))
                                                                ChatMarkdown(card.examinerTip)
                                                            }
                                                        }
                                                    }
                                                }

                                                if (card.avoidTrap.isNotBlank()) {
                                                    Surface(
                                                        shape = RoundedCornerShape(12.dp),
                                                        color = Color(0xFFFEF2F2),
                                                        border = BorderStroke(1.dp, Color(0xFFFECACA)),
                                                    ) {
                                                        Row(
                                                            modifier = Modifier.fillMaxWidth().padding(10.dp),
                                                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                                                        ) {
                                                            Icon(Icons.Filled.WarningAmber, contentDescription = null, tint = Color(0xFFDC2626), modifier = Modifier.size(16.dp))
                                                            Column {
                                                                Text("Avoid Trap:", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFF991B1B))
                                                                ChatMarkdown(card.avoidTrap)
                                                            }
                                                        }
                                                    }
                                                }

                                                Row(
                                                    modifier = Modifier.fillMaxWidth(),
                                                    horizontalArrangement = Arrangement.SpaceBetween,
                                                    verticalAlignment = Alignment.CenterVertically,
                                                ) {
                                                    TextButton(
                                                        onClick = {
                                                            expandedAnswers = if (showAns) expandedAnswers - card.number else expandedAnswers + card.number
                                                        },
                                                    ) {
                                                        Icon(
                                                            if (showAns) Icons.Filled.VisibilityOff else Icons.Filled.Visibility,
                                                            contentDescription = null,
                                                            tint = PqTeal,
                                                            modifier = Modifier.size(15.dp),
                                                        )
                                                        Spacer(Modifier.width(5.dp))
                                                        Text(
                                                            if (showAns) "Hide Model Answer" else "Show Model Answer",
                                                            fontSize = 12.sp,
                                                            fontWeight = FontWeight.SemiBold,
                                                            color = PqTeal,
                                                        )
                                                    }

                                                    Surface(
                                                        onClick = {
                                                            onOpenAnswerChecker(track, activeSubjectName, card.question)
                                                        },
                                                        shape = RoundedCornerShape(10.dp),
                                                        color = Color(0xFFECFDF5),
                                                        border = BorderStroke(1.dp, Color(0xFFA7F3D0)),
                                                    ) {
                                                        Row(
                                                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 7.dp),
                                                            verticalAlignment = Alignment.CenterVertically,
                                                            horizontalArrangement = Arrangement.spacedBy(5.dp),
                                                        ) {
                                                            Icon(Icons.Filled.RateReview, contentDescription = null, tint = Color(0xFF047857), modifier = Modifier.size(14.dp))
                                                            Text("Check My Answer", fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = Color(0xFF047857))
                                                        }
                                                    }
                                                }

                                                if (showAns && card.modelAnswer.isNotBlank()) {
                                                    Surface(
                                                        shape = RoundedCornerShape(12.dp),
                                                        color = Color(0xFFF8FAFC),
                                                        border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                                                    ) {
                                                        Column(Modifier.fillMaxWidth().padding(12.dp)) {
                                                            ChatMarkdown(card.modelAnswer)
                                                        }
                                                    }
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }

            Spacer(Modifier.height(20.dp))
        }
    }
}

private data class ParsedBoardQuestion(
    val number: Int,
    val marksInt: Int,
    val cognitive: String,
    val chapter: String,
    val question: String,
    val examinerTip: String,
    val avoidTrap: String,
    val modelAnswer: String,
)

private fun parseBoardQuestions(raw: String, fallbackSubject: String): List<ParsedBoardQuestion> {
    val blocks = raw.split(Regex("(?=###\\s*Q\\d+)")).map { it.trim() }.filter { it.startsWith("###") }
    return blocks.mapIndexedNotNull { idx, block ->
        val lines = block.lines()
        val header = lines.firstOrNull().orEmpty().removePrefix("###").trim()
        val parts = header.split("|").map { it.trim() }
        val marksInt = parts.getOrNull(1)?.filter { it.isDigit() }?.toIntOrNull() ?: 8
        val cognitive = parts.getOrNull(2)?.take(4)?.ifBlank { "U" } ?: "U"
        val chapter = parts.getOrNull(3)?.ifBlank { fallbackSubject } ?: fallbackSubject

        val bodyText = lines.drop(1).joinToString("\n")
        val tipIdx = bodyText.indexOf("**Examiner Tip:**")
        val trapIdx = bodyText.indexOf("**Avoid Trap:**")
        val ansIdx = bodyText.indexOf("**Model Answer:**")

        val qEnd = listOf(tipIdx, trapIdx, ansIdx).filter { it >= 0 }.minOrNull() ?: bodyText.length
        val question = bodyText.substring(0, qEnd).trim()
        if (question.isBlank()) return@mapIndexedNotNull null

        val examinerTip = if (tipIdx >= 0) {
            val end = listOf(trapIdx, ansIdx).filter { it > tipIdx }.minOrNull() ?: bodyText.length
            bodyText.substring(tipIdx + "**Examiner Tip:**".length, end).trim()
        } else ""

        val avoidTrap = if (trapIdx >= 0) {
            val end = if (ansIdx > trapIdx) ansIdx else bodyText.length
            bodyText.substring(trapIdx + "**Avoid Trap:**".length, end).trim()
        } else ""

        val modelAnswer = if (ansIdx >= 0) {
            bodyText.substring(ansIdx + "**Model Answer:**".length).trim()
        } else ""

        ParsedBoardQuestion(
            number = idx + 1,
            marksInt = marksInt,
            cognitive = cognitive,
            chapter = chapter,
            question = question,
            examinerTip = examinerTip,
            avoidTrap = avoidTrap,
            modelAnswer = modelAnswer,
        )
    }
}

private data class PastBankEntry(
    val id: String,
    val year: Int,
    val yearTitle: String,
    val examSource: String,
    val question: String,
    val marks: String?,
    val solution: String?,
    val unit: String?,
)

/** Wraps a standalone math expression in inline LaTeX so ChatMarkdown/KaTeX renders it. */
private fun mathify(text: String): String {
    val trimmed = text.trim()
    if (trimmed.isEmpty() || trimmed.contains('$')) return text
    val proseWord = Regex("[A-Za-z]{3,}")
    val mathChar = Regex("[0-9²³¹⁰⁴⁵⁶⁷⁸⁹₀-⁹·=+\\-÷×/√≤≥<>]")
    val looksLikeMath = trimmed.length <= 160 &&
        !proseWord.containsMatchIn(trimmed) &&
        mathChar.containsMatchIn(trimmed)
    return if (looksLikeMath) "${'$'}$trimmed${'$'}" else text
}

/** Largest mark value embedded in a marks string like "1+2" or "4". */
private fun marksValueOf(marks: String?): String? =
    marks?.trim()?.takeIf { it.isNotEmpty() }
        ?.split(Regex("[+/]"))
        ?.mapNotNull { part -> part.trim().toIntOrNull() }
        ?.maxOrNull()
        ?.toString()

@Composable
private fun GridStatBox(
    label: String,
    value: String,
    sub: String,
    modifier: Modifier = Modifier,
) {
    Surface(
        shape = RoundedCornerShape(12.dp),
        color = Color.White,
        border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
        modifier = modifier,
    ) {
        Column(Modifier.padding(10.dp)) {
            Text(label, fontSize = 11.sp, color = Color(0xFF6B7280))
            Text(value, fontSize = 16.sp, fontWeight = FontWeight.Bold, color = Color(0xFF111827))
            Text(sub, fontSize = 11.sp, color = Color(0xFF6B7280))
        }
    }
}


