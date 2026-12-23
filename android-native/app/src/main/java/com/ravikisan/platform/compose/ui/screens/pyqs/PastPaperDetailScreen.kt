package com.ravikisan.platform.compose.ui.screens.pyqs

import android.content.Context
import android.net.Uri
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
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
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.MenuBook
import androidx.compose.material.icons.filled.Bookmark
import androidx.compose.material.icons.filled.BookmarkBorder
import androidx.compose.material.icons.filled.CalendarToday
import androidx.compose.material.icons.filled.CheckBox
import androidx.compose.material.icons.filled.FolderOpen
import androidx.compose.material.icons.filled.GridView
import androidx.compose.material.icons.filled.School
import androidx.compose.material.icons.filled.ThumbUp
import androidx.compose.material.icons.filled.TrendingUp
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ravikisan.platform.compose.data.local.BookmarkStore
import com.ravikisan.platform.compose.ui.components.chat.ChatMarkdown

private val PaperOrange = Color(0xFFEA580C)
private val PaperOrangeSoft = Color(0xFFFFF4ED)
private val PaperOrangeBorder = Color(0xFFFED7AA)
private val PaperTeal = Color(0xFF0B6B8A)

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun PastPaperDetailScreen(
    classSlug: String,
    subjectSlug: String,
    year: Int,
    onBack: () -> Unit,
    onOpenPastQuestionAi: (gradeSlug: String, subjectSlug: String, openGrid: Boolean) -> Unit,
    onOpenAnswerChecker: (gradeSlug: String, subjectName: String) -> Unit,
    viewModel: PyqsViewModel = hiltViewModel(),
) {
    val context = LocalContext.current
    val state by viewModel.subject.collectAsStateWithLifecycle()

    LaunchedEffect(classSlug, subjectSlug) {
        viewModel.openSubject(classSlug, subjectSlug)
    }

    val grade = remember(classSlug) {
        classSlug.substringAfter("class-").substringBefore("-").ifBlank { "11" }
    }
    val subjectName = state.subjectName.ifBlank {
        subjectSlug.replaceFirstChar { it.uppercase() }
    }
    val paper = remember(state.bank, year) {
        state.bank?.pyqs?.firstOrNull { it.year == year }
            ?: state.bank?.pyqs?.firstOrNull()
    }
    val questions = paper?.questions.orEmpty()
    val fullMarks = state.bank?.grid?.totalMarks?.toInt() ?: 75
    val passMarks = (fullMarks * 0.36).toInt().coerceAtLeast(27)
    val titleText = "NEB $grade $year BS — $subjectName (${questions.size} Qs)"

    val bookmarkId = "pyq:$classSlug:$subjectSlug:$year"
    var isBookmarked by remember(bookmarkId) {
        mutableStateOf(BookmarkStore.all(context).any { it.id == bookmarkId })
    }
    val helpfulPrefs = remember(context) {
        context.getSharedPreferences("rn_paper_helpful", Context.MODE_PRIVATE)
    }
    val helpfulKey = "$classSlug:$subjectSlug:$year"
    var markedHelpful by remember(helpfulKey) {
        mutableStateOf(helpfulPrefs.getBoolean(helpfulKey, false))
    }
    var helpfulCount by remember(helpfulKey) {
        mutableIntStateOf(if (helpfulPrefs.getBoolean(helpfulKey, false)) 1 else 0)
    }

    val studioBase = "/pyqs?grade=${Uri.encode(classSlug)}&subject=${Uri.encode(subjectSlug)}&year=$year&studio=3tab"

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFF6F8FA)),
    ) {
        // Orange header
        Surface(color = PaperOrange) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .statusBarsPadding()
                    .padding(horizontal = 8.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                IconButton(onClick = onBack) {
                    Icon(
                        Icons.AutoMirrored.Filled.ArrowBack,
                        contentDescription = "Back",
                        tint = Color.White,
                    )
                }
                Text(
                    titleText,
                    modifier = Modifier.weight(1f),
                    color = Color.White,
                    fontSize = 16.sp,
                    fontWeight = FontWeight.Bold,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
                IconButton(
                    onClick = {
                        isBookmarked = BookmarkStore.toggle(
                            context,
                            bookmarkId,
                            titleText,
                            "Class $grade · $subjectName",
                            "/pyqs?grade=$classSlug&subject=$subjectSlug&year=$year",
                            "pyq",
                        )
                    },
                ) {
                    Icon(
                        if (isBookmarked) Icons.Filled.Bookmark else Icons.Filled.BookmarkBorder,
                        contentDescription = "Bookmark paper",
                        tint = Color.White,
                    )
                }
            }
        }

        if (state.loading && paper == null) {
            Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                CircularProgressIndicator(color = PaperOrange)
            }
            return
        }

        val grouped = remember(questions) {
            var runningNumber = 0
            questions.groupBy { q ->
                q.group?.takeIf { it.isNotBlank() } ?: "Group A"
            }.map { (groupTitle, list) ->
                groupTitle to list.map { q ->
                    runningNumber++
                    runningNumber to q
                }
            }
        }

        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 14.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            item {
                Spacer(Modifier.height(4.dp))
                FlowRow(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    PaperMetaPill(Icons.Filled.School, "Class $grade", PaperOrange, PaperOrangeSoft)
                    PaperMetaPill(Icons.AutoMirrored.Filled.MenuBook, subjectName, PaperOrange, PaperOrangeSoft)
                    PaperMetaPill(Icons.Filled.CalendarToday, "$year BS", PaperOrange, PaperOrangeSoft)
                    PaperMetaPill(Icons.Filled.FolderOpen, "Official CDC / NEB Archive", Color(0xFF4B5563), Color(0xFFF3F4F6))
                }
            }

            item {
                Surface(
                    shape = RoundedCornerShape(14.dp),
                    color = PaperOrangeSoft,
                    border = BorderStroke(1.dp, PaperOrangeBorder),
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    Column(
                        modifier = Modifier.padding(14.dp),
                        verticalArrangement = Arrangement.spacedBy(4.dp),
                    ) {
                        Text(
                            "Full Marks: $fullMarks · Pass Marks: $passMarks · Time: 3 hrs ·",
                            fontSize = 13.sp,
                            color = Color(0xFF1F2937),
                        )
                        Text(
                            "${questions.size} Questions",
                            fontSize = 13.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFF111827),
                        )
                    }
                }
            }

            if (questions.isEmpty()) {
                item {
                    Surface(
                        shape = RoundedCornerShape(14.dp),
                        color = Color.White,
                        border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Text(
                            "Paper questions for NEB Class $grade $subjectName ($year BS) are available via Past Question AI Studio below.",
                            modifier = Modifier.padding(16.dp),
                            fontSize = 13.sp,
                            color = Color(0xFF4B5563),
                        )
                    }
                }
            } else {
                grouped.forEach { (groupName, indexedQuestions) ->
                    item(key = "hdr_$groupName") {
                        Text(
                            groupName,
                            fontSize = 14.sp,
                            fontWeight = FontWeight.Bold,
                            color = PaperOrange,
                            modifier = Modifier.padding(top = 4.dp),
                        )
                    }
                    itemsIndexed(indexedQuestions, key = { _, pair -> "${groupName}_${pair.first}" }) { _, (qNum, q) ->
                        PaperQuestionCard(qNum = qNum, q = q)
                    }
                }
            }

            // About this paper + Past Question AI Studio
            item {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text(
                        "About this paper",
                        fontSize = 14.sp,
                        fontWeight = FontWeight.Bold,
                        color = PaperOrange,
                    )
                    Text(
                        "Compiled official NEB Class $grade $subjectName past board questions (${questions.size} questions · FM $fullMarks · 3 hrs).",
                        fontSize = 13.sp,
                        lineHeight = 19.sp,
                        color = Color(0xFF374151),
                    )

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
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(10.dp),
                            ) {
                                Box(
                                    modifier = Modifier
                                        .size(38.dp)
                                        .background(Color(0xFFEFF6FA), RoundedCornerShape(10.dp)),
                                    contentAlignment = Alignment.Center,
                                ) {
                                    Icon(
                                        Icons.Filled.School,
                                        contentDescription = null,
                                        tint = PaperTeal,
                                        modifier = Modifier.size(20.dp),
                                    )
                                }
                                Column {
                                    Text(
                                        "Past Question AI Studio",
                                        fontSize = 14.sp,
                                        fontWeight = FontWeight.Bold,
                                        color = Color(0xFF111827),
                                    )
                                    Text(
                                        "Official SEE/NEB grid, similar questions & answer grading",
                                        fontSize = 12.sp,
                                        color = Color(0xFF4B5563),
                                    )
                                }
                            }

                            Button(
                                onClick = {
                                    onOpenPastQuestionAi(classSlug, subjectSlug, false)
                                },
                                shape = RoundedCornerShape(12.dp),
                                colors = ButtonDefaults.buttonColors(
                                    containerColor = PaperTeal,
                                    contentColor = Color.White,
                                ),
                            ) {
                                Icon(Icons.Filled.TrendingUp, contentDescription = null, modifier = Modifier.size(16.dp))
                                Spacer(Modifier.width(6.dp))
                                Text(
                                    "Analyze Pattern & Predict",
                                    fontSize = 13.sp,
                                    fontWeight = FontWeight.SemiBold,
                                )
                            }

                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(8.dp),
                            ) {
                                Surface(
                                    onClick = { onOpenPastQuestionAi(classSlug, subjectSlug, true) },
                                    shape = RoundedCornerShape(10.dp),
                                    color = Color(0xFFEFF6FF),
                                    modifier = Modifier.weight(1f),
                                ) {
                                    Row(
                                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 9.dp),
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.Center,
                                    ) {
                                        Icon(Icons.Filled.GridView, contentDescription = null, tint = Color(0xFF1D4ED8), modifier = Modifier.size(14.dp))
                                        Spacer(Modifier.width(5.dp))
                                        Text(
                                            "Official Grid & Bank",
                                            fontSize = 11.sp,
                                            fontWeight = FontWeight.SemiBold,
                                            color = Color(0xFF1D4ED8),
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis,
                                        )
                                    }
                                }
                                Surface(
                                    onClick = { onOpenAnswerChecker(classSlug, subjectName) },
                                    shape = RoundedCornerShape(10.dp),
                                    color = Color(0xFFECFDF5),
                                    modifier = Modifier.weight(1f),
                                ) {
                                    Row(
                                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 9.dp),
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.Center,
                                    ) {
                                        Icon(Icons.Filled.CheckBox, contentDescription = null, tint = Color(0xFF047857), modifier = Modifier.size(14.dp))
                                        Spacer(Modifier.width(5.dp))
                                        Text(
                                            "Check My Answer",
                                            fontSize = 11.sp,
                                            fontWeight = FontWeight.SemiBold,
                                            color = Color(0xFF047857),
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis,
                                        )
                                    }
                                }
                            }
                        }
                    }

                    // Contributor card
                    Surface(
                        shape = RoundedCornerShape(16.dp),
                        color = Color.White,
                        border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Row(
                            modifier = Modifier.padding(14.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(38.dp)
                                    .background(PaperOrangeSoft, CircleShape),
                                contentAlignment = Alignment.Center,
                            ) {
                                Text("V", fontSize = 15.sp, fontWeight = FontWeight.Bold, color = PaperOrange)
                            }
                            Spacer(Modifier.width(10.dp))
                            Column(Modifier.weight(1f)) {
                                Text("Verner Official", fontSize = 13.sp, fontWeight = FontWeight.Bold, color = Color(0xFF111827))
                                Text("Contributed this paper", fontSize = 11.sp, color = Color(0xFF6B7280))
                            }
                            Column(horizontalAlignment = Alignment.End) {
                                Text("$helpfulCount", fontSize = 14.sp, fontWeight = FontWeight.Bold, color = PaperOrange)
                                Text("helpful", fontSize = 11.sp, color = Color(0xFF6B7280))
                            }
                        }
                    }

                    Button(
                        onClick = {
                            if (!markedHelpful) {
                                markedHelpful = true
                                helpfulCount++
                                helpfulPrefs.edit().putBoolean(helpfulKey, true).apply()
                            }
                        },
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(48.dp),
                        shape = RoundedCornerShape(14.dp),
                        colors = ButtonDefaults.buttonColors(
                            containerColor = PaperOrange,
                            contentColor = Color.White,
                        ),
                    ) {
                        Icon(Icons.Filled.ThumbUp, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(8.dp))
                        Text(
                            if (markedHelpful) "Marked as helpful" else "This was helpful",
                            fontSize = 14.sp,
                            fontWeight = FontWeight.Bold,
                        )
                    }
                    Spacer(Modifier.height(18.dp))
                }
            }
        }
    }
}

@Composable
private fun PaperMetaPill(
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    label: String,
    fg: Color,
    bg: Color,
) {
    Surface(
        shape = RoundedCornerShape(999.dp),
        color = bg,
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(5.dp),
        ) {
            Icon(icon, contentDescription = null, tint = fg, modifier = Modifier.size(13.dp))
            Text(label, fontSize = 11.sp, fontWeight = FontWeight.SemiBold, color = fg)
        }
    }
}

@Composable
private fun PaperQuestionCard(qNum: Int, q: PyqQuestion) {
    Surface(
        shape = RoundedCornerShape(16.dp),
        color = Color.White,
        border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
        modifier = Modifier.fillMaxWidth(),
    ) {
        Column(
            modifier = Modifier.padding(14.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                Surface(
                    shape = RoundedCornerShape(8.dp),
                    color = PaperOrangeSoft,
                ) {
                    Text(
                        "Q$qNum",
                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp),
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        color = PaperOrange,
                    )
                }
                val marksText = q.marks?.let { if (it == "1") "1 Mark" else "$it Marks" }
                val unitText = q.unit?.replace('-', ' ')?.replaceFirstChar { it.uppercase() }
                val subtitle = listOfNotNull(marksText, unitText).joinToString(" · ")
                if (subtitle.isNotBlank()) {
                    Text(
                        subtitle,
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Medium,
                        color = Color(0xFF4B5563),
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                    )
                }
            }
            ChatMarkdown(q.question)
        }
    }
}
