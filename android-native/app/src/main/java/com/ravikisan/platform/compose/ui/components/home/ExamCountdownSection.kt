package com.ravikisan.platform.compose.ui.components.home

import android.content.Context
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.AlarmOn
import androidx.compose.material.icons.filled.ArrowDropDown
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.CalendarToday
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.ChevronRight
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.DeleteOutline
import androidx.compose.material.icons.filled.Edit
import androidx.compose.material.icons.filled.Flag
import androidx.compose.material.icons.filled.MoreVert
import androidx.compose.material.icons.filled.Schedule
import androidx.compose.material.icons.filled.School
import androidx.compose.material.icons.filled.Title
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.DatePicker
import androidx.compose.material3.DatePickerDialog
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberDatePickerState
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.core.contract.ExamCountdownRecord
import com.ravikisan.platform.compose.core.contract.StudyPlanRecord
import com.ravikisan.platform.compose.data.repository.AiChatRepository
import com.ravikisan.platform.compose.data.repository.AiChatTurn
import com.ravikisan.platform.compose.data.repository.AiStreamChunk
import com.ravikisan.platform.compose.data.repository.LearnerIntelligenceRepository
import com.ravikisan.platform.compose.ui.components.chat.ChatMarkdown
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.filterIsInstance
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.toList
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneOffset
import java.time.format.DateTimeFormatter
import java.time.temporal.ChronoUnit
import java.util.UUID
import javax.inject.Inject

// ── Data & Persistence ────────────────────────────────────────────────────────

data class ExamCountdownItem(
    val id: String,
    val name: String,
    val subject: String,
    val adIsoDate: String,
    val bsDateLabel: String,
    val colorHex: Long,
)

data class SavedStudyPlan(
    val id: String,
    val title: String,
    val examName: String,
    val createdAt: Long,
    val markdown: String,
)

object ExamCountdownStore {
    private const val PREFS = "rn_exam_countdowns"
    private const val KEY = "items_json"
    private val _items = MutableStateFlow<List<ExamCountdownItem>>(emptyList())
    val items: StateFlow<List<ExamCountdownItem>> = _items.asStateFlow()
    private var loaded = false

    fun load(context: Context) {
        if (loaded) return
        loaded = true
        val raw = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(KEY, null) ?: return
        val list = runCatching {
            val arr = JSONArray(raw)
            List(arr.length()) { i ->
                val obj = arr.getJSONObject(i)
                ExamCountdownItem(
                    id = obj.getString("id"),
                    name = obj.getString("name"),
                    subject = obj.optString("subject", "All Subjects"),
                    adIsoDate = obj.getString("adIsoDate"),
                    bsDateLabel = obj.optString("bsDateLabel", obj.getString("adIsoDate")),
                    colorHex = obj.optLong("colorHex", 0xFF0B6B8AL),
                )
            }
        }.getOrDefault(emptyList())
        _items.value = list
    }

    fun add(context: Context, item: ExamCountdownItem) {
        val next = _items.value + item
        _items.value = next
        persist(context, next)
        val nowIso = Instant.now().toString()
        LearnerIntelligenceRepository.loadLocal(context)
        LearnerIntelligenceRepository.upsertCountdown(
            context,
            null,
            ExamCountdownRecord(
                id = item.id,
                title = item.name,
                subject = item.subject,
                examType = "board",
                calendar = if (item.bsDateLabel.isNotBlank() && item.bsDateLabel != item.adIsoDate) "BS" else "AD",
                examDate = item.bsDateLabel.ifBlank { item.adIsoDate },
                examDateAD = item.adIsoDate,
                colorHex = item.colorHex,
                isActive = true,
                createdAt = nowIso,
                updatedAt = nowIso,
            ),
        )
    }

    fun update(context: Context, item: ExamCountdownItem) {
        val next = _items.value.map { if (it.id == item.id) item else it }
        _items.value = next
        persist(context, next)
        val nowIso = Instant.now().toString()
        LearnerIntelligenceRepository.loadLocal(context)
        LearnerIntelligenceRepository.upsertCountdown(
            context,
            null,
            ExamCountdownRecord(
                id = item.id,
                title = item.name,
                subject = item.subject,
                examType = "board",
                calendar = if (item.bsDateLabel.isNotBlank() && item.bsDateLabel != item.adIsoDate) "BS" else "AD",
                examDate = item.bsDateLabel.ifBlank { item.adIsoDate },
                examDateAD = item.adIsoDate,
                colorHex = item.colorHex,
                isActive = true,
                createdAt = nowIso,
                updatedAt = nowIso,
            ),
        )
    }

    fun remove(context: Context, id: String) {
        val next = _items.value.filterNot { it.id == id }
        _items.value = next
        persist(context, next)
        LearnerIntelligenceRepository.loadLocal(context)
        LearnerIntelligenceRepository.removeCountdown(context, null, id)
    }

    private fun persist(context: Context, list: List<ExamCountdownItem>) {
        val arr = JSONArray()
        list.forEach { item ->
            arr.put(
                JSONObject()
                    .put("id", item.id)
                    .put("name", item.name)
                    .put("subject", item.subject)
                    .put("adIsoDate", item.adIsoDate)
                    .put("bsDateLabel", item.bsDateLabel)
                    .put("colorHex", item.colorHex),
            )
        }
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString(KEY, arr.toString()).apply()
    }
}

object StudyPlanStore {
    private const val PREFS = "rn_ai_study_plans"
    private const val KEY = "plans_json"
    private val _plans = MutableStateFlow<List<SavedStudyPlan>>(emptyList())
    val plans: StateFlow<List<SavedStudyPlan>> = _plans.asStateFlow()
    private var loaded = false

    fun load(context: Context) {
        if (loaded) return
        loaded = true
        val raw = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(KEY, null) ?: return
        val list = runCatching {
            val arr = JSONArray(raw)
            List(arr.length()) { i ->
                val obj = arr.getJSONObject(i)
                SavedStudyPlan(
                    id = obj.getString("id"),
                    title = obj.getString("title"),
                    examName = obj.optString("examName", ""),
                    createdAt = obj.optLong("createdAt", 0L),
                    markdown = obj.getString("markdown"),
                )
            }
        }.getOrDefault(emptyList())
        _plans.value = list
    }

    fun save(context: Context, plan: SavedStudyPlan) {
        val next = listOf(plan) + _plans.value.take(19)
        _plans.value = next
        val arr = JSONArray()
        next.forEach { p ->
            arr.put(
                JSONObject()
                    .put("id", p.id)
                    .put("title", p.title)
                    .put("examName", p.examName)
                    .put("createdAt", p.createdAt)
                    .put("markdown", p.markdown),
            )
        }
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString(KEY, arr.toString()).apply()
        val nowIso = Instant.now().toString()
        LearnerIntelligenceRepository.loadLocal(context)
        LearnerIntelligenceRepository.upsertPlan(
            context,
            null,
            StudyPlanRecord(
                id = plan.id,
                title = plan.title,
                targetExam = plan.examName,
                markdown = plan.markdown,
                createdAt = if (plan.createdAt > 0L) Instant.ofEpochMilli(plan.createdAt).toString() else nowIso,
                updatedAt = nowIso,
                status = "active",
            ),
        )
    }
}

// ── BS ↔ AD Calendar Helper (2075–2090 BS) ────────────────────────────────────

private object BsCalendar {
    val MONTHS = listOf(
        "Baisakh" to "बैशाख",
        "Jestha" to "जेठ",
        "Ashar" to "असार",
        "Shrawan" to "साउन",
        "Bhadra" to "भदौ",
        "Ashwin" to "असोज",
        "Kartik" to "कार्तिक",
        "Mangsir" to "मंसिर",
        "Poush" to "पुस",
        "Magh" to "माघ",
        "Falgun" to "फागुन",
        "Chaitra" to "चैत",
    )

    // Days per month for BS years 2075..2090 (anchored to 2075-01-01 BS = 2018-04-14 AD)
    private val MONTH_DAYS: Map<Int, IntArray> = mapOf(
        2075 to intArrayOf(31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30),
        2076 to intArrayOf(31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30),
        2077 to intArrayOf(31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31),
        2078 to intArrayOf(31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30),
        2079 to intArrayOf(31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30),
        2080 to intArrayOf(31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30),
        2081 to intArrayOf(31, 31, 32, 32, 31, 30, 30, 30, 29, 30, 30, 30),
        2082 to intArrayOf(30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30),
        2083 to intArrayOf(31, 31, 32, 31, 31, 30, 30, 30, 29, 30, 30, 30),
        2084 to intArrayOf(31, 31, 32, 31, 31, 30, 30, 30, 29, 30, 30, 30),
        2085 to intArrayOf(31, 32, 31, 32, 30, 31, 30, 30, 29, 30, 30, 30),
        2086 to intArrayOf(30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30),
        2087 to intArrayOf(31, 31, 32, 31, 31, 31, 30, 30, 29, 30, 30, 30),
        2088 to intArrayOf(30, 31, 32, 32, 30, 31, 30, 30, 29, 30, 30, 30),
        2089 to intArrayOf(30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30),
        2090 to intArrayOf(30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30),
    )

    private val ANCHOR_AD: LocalDate = LocalDate.of(2018, 4, 14)
    val YEARS = (2075..2090).toList()

    fun daysInMonth(year: Int, month1Based: Int): Int =
        MONTH_DAYS[year]?.getOrNull(month1Based - 1) ?: 30

    fun bsToAd(year: Int, month1Based: Int, day: Int): LocalDate {
        var days = 0L
        for (y in 2075 until year) {
            days += MONTH_DAYS[y]?.sum() ?: 365
        }
        val arr = MONTH_DAYS[year] ?: return LocalDate.now()
        for (m in 0 until (month1Based - 1).coerceIn(0, 11)) {
            days += arr[m]
        }
        days += (day - 1).coerceAtLeast(0)
        return ANCHOR_AD.plusDays(days)
    }

    fun adToBs(date: LocalDate): Triple<Int, Int, Int> {
        var remaining = ChronoUnit.DAYS.between(ANCHOR_AD, date).coerceAtLeast(0L)
        for (y in 2075..2090) {
            val arr = MONTH_DAYS[y] ?: continue
            val yearDays = arr.sum().toLong()
            if (remaining >= yearDays) {
                remaining -= yearDays
                continue
            }
            for (m in 0..11) {
                if (remaining < arr[m]) return Triple(y, m + 1, remaining.toInt() + 1)
                remaining -= arr[m]
            }
        }
        return Triple(2083, 1, 1)
    }

    fun formatBs(year: Int, month1Based: Int, day: Int): String =
        "$day ${MONTHS.getOrNull(month1Based - 1)?.first ?: "Baisakh"} $year BS"
}

// ── AI Study Plan ViewModel ───────────────────────────────────────────────────

data class StudyPlanGeneratorUiState(
    val generating: Boolean = false,
    val generatedMarkdown: String? = null,
    val error: String? = null,
)

@HiltViewModel
class AiStudyPlanViewModel @Inject constructor(
    private val aiChatRepository: AiChatRepository,
) : ViewModel() {
    private val _state = MutableStateFlow(StudyPlanGeneratorUiState())
    val state: StateFlow<StudyPlanGeneratorUiState> = _state.asStateFlow()

    fun generate(
        context: Context,
        title: String,
        goal: String,
        examName: String,
        targetDateLabel: String,
        subjects: List<String>,
        difficulty: String,
        dailyHours: String,
        durationWeeks: String,
        timeRange: String,
        includeWeekends: Boolean,
        adaptive: Boolean,
    ) {
        if (_state.value.generating) return
        _state.update { it.copy(generating = true, error = null) }
        viewModelScope.launch {
            val prompt = buildString {
                append("Create a personalized NEB study plan in clear Markdown.\n")
                append("Title: $title\n")
                if (examName.isNotBlank()) append("Target Exam: $examName ($targetDateLabel)\n")
                append("Goal: $goal\n")
                append("Subjects: ${subjects.joinToString(", ").ifBlank { "All NEB subjects" }}\n")
                append("Difficulty: $difficulty\n")
                append("Daily study time: $dailyHours ($timeRange)\n")
                append("Duration: $durationWeeks\n")
                append("Include weekends: ${if (includeWeekends) "Yes" else "No"}\n")
                append("Adaptive learning: ${if (adaptive) "Yes — prioritize weak areas and weekly self-tests" else "No"}\n")
                append("Format with: 1) Quick strategy summary, 2) Week-by-week schedule, 3) Daily time-block routine, 4) Revision & mock test checklist.")
            }
            val result = withContext(Dispatchers.IO) {
                runCatching {
                    aiChatRepository.streamChat(
                        listOf(AiChatTurn("user", prompt)),
                        console = "study-planner",
                    )
                        .filterIsInstance<AiStreamChunk.Content>()
                        .map { it.text }
                        .toList()
                        .joinToString("")
                        .trim()
                }
            }
            result.fold(
                onSuccess = { text ->
                    if (text.isBlank()) {
                        _state.update { it.copy(generating = false, error = "Could not generate study plan. Please try again.") }
                    } else {
                        StudyPlanStore.save(
                            context,
                            SavedStudyPlan(
                                id = UUID.randomUUID().toString(),
                                title = title.ifBlank { "$examName Plan" },
                                examName = examName,
                                createdAt = System.currentTimeMillis(),
                                markdown = text,
                            ),
                        )
                        _state.update { it.copy(generating = false, generatedMarkdown = text) }
                    }
                },
                onFailure = { err ->
                    _state.update { it.copy(generating = false, error = err.message ?: "Generation failed. Check connection.") }
                },
            )
        }
    }

    fun reset() {
        _state.value = StudyPlanGeneratorUiState()
    }
}

// ── Constants ─────────────────────────────────────────────────────────────────

private val QUICK_ADD_EXAMS = listOf(
    "SEE Exam", "NEB Grade 11", "NEB Grade 12",
    "Half-Yearly Exam", "Final Exam", "Unit Test",
)

private val CARD_COLORS = listOf(
    0xFF0B6B8AL, 0xFF059669L, 0xFFD97706L, 0xFFDC2626L,
    0xFF0284C7L, 0xFF3B82F6L, 0xFFEA580CL, 0xFF0D9488L,
)

private val PLANNER_SUBJECTS = listOf(
    "Mathematics", "Optional Mathematics", "Physics", "Chemistry", "Biology",
    "Nepali", "English", "Social Studies", "Accountancy", "Economics", "Computer Science",
)

private val DIFFICULTIES = listOf("Easy", "Intermediate", "Hard")
private val STUDY_HOURS_OPTIONS = listOf("1 hour", "2 hours", "3 hours", "4 hours", "5 hours", "6 hours")
private val DURATION_OPTIONS = listOf("1 week", "2 weeks", "3 weeks", "4 weeks", "5 weeks", "6 weeks", "8 weeks", "12 weeks")
private val TIME_OPTIONS = listOf("5:00 AM", "6:00 AM", "7:00 AM", "4:00 PM", "5:00 PM", "6:00 PM", "7:00 PM", "8:00 PM", "9:00 PM", "10:00 PM")

// ── Main Home Section ─────────────────────────────────────────────────────────

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun HomeExamCountdownSection(
    readinessPercent: Int,
    modifier: Modifier = Modifier,
    onOpenStudyPlan: (() -> Unit)? = null,
) {
    val context = LocalContext.current
    LaunchedEffect(Unit) {
        ExamCountdownStore.load(context)
        StudyPlanStore.load(context)
    }
    val exams by ExamCountdownStore.items.collectAsStateWithLifecycle()
    val savedPlans by StudyPlanStore.plans.collectAsStateWithLifecycle()

    var editorTarget by remember { mutableStateOf<ExamCountdownItem?>(null) }
    var showAddEditor by remember { mutableStateOf(false) }
    var menuExam by remember { mutableStateOf<ExamCountdownItem?>(null) }
    var plannerExam by remember { mutableStateOf<ExamCountdownItem?>(null) }
    var viewingPlan by remember { mutableStateOf<SavedStudyPlan?>(null) }

    Column(
        modifier = modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 10.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        // Section Header
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween,
        ) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Box(
                    Modifier
                        .width(3.5.dp)
                        .height(18.dp)
                        .clip(CircleShape)
                        .background(Color(0xFF0B6B8A)),
                )
                Text(
                    text = "Exam Countdown",
                    fontSize = 16.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFF0F172A),
                )
                if (exams.isNotEmpty()) {
                    Surface(shape = CircleShape, color = Color(0xFFE6F3F8)) {
                        Text(
                            text = "${exams.size} upcoming",
                            fontSize = 11.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = Color(0xFF0B6B8A),
                            modifier = Modifier.padding(horizontal = 8.dp, vertical = 2.dp),
                        )
                    }
                }
            }
            Surface(
                onClick = { showAddEditor = true },
                shape = CircleShape,
                color = Color(0xFFE6F3F8),
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 11.dp, vertical = 6.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(4.dp),
                ) {
                    Icon(Icons.Filled.Add, contentDescription = null, tint = Color(0xFF0B6B8A), modifier = Modifier.size(15.dp))
                    Text("Add exam", fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = Color(0xFF0B6B8A))
                }
            }
        }

        if (exams.isEmpty()) {
            Surface(
                onClick = { showAddEditor = true },
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(18.dp),
                color = Color.White,
                border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 18.dp, vertical = 20.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(14.dp),
                ) {
                    Box(
                        modifier = Modifier
                            .size(44.dp)
                            .clip(CircleShape)
                            .background(Color(0xFFE6F3F8)),
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(Icons.Filled.AlarmOn, contentDescription = null, tint = Color(0xFF0B6B8A), modifier = Modifier.size(22.dp))
                    }
                    Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                        Text("Add your exam dates", fontSize = 14.5.sp, fontWeight = FontWeight.Bold, color = Color(0xFF0F172A))
                        Text("Track how many days until your exams", fontSize = 12.5.sp, color = Color(0xFF64748B))
                    }
                }
            }
        } else {
            LazyRow(
                horizontalArrangement = Arrangement.spacedBy(12.dp),
                contentPadding = PaddingValues(end = 4.dp),
            ) {
                items(exams, key = { it.id }) { exam ->
                    ExamCountdownCard(
                        exam = exam,
                        readinessPercent = readinessPercent,
                        onMenuClick = { menuExam = exam },
                        onBuildPlan = { plannerExam = exam },
                    )
                }
            }
        }

        if (savedPlans.isNotEmpty()) {
            val latest = savedPlans.first()
            Surface(
                onClick = { onOpenStudyPlan?.invoke() ?: run { viewingPlan = latest } },
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(14.dp),
                color = Color.White,
                border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween,
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.weight(1f)) {
                        Icon(Icons.Filled.AutoAwesome, contentDescription = null, tint = Color(0xFF0B6B8A), modifier = Modifier.size(16.dp))
                        Text(
                            text = "Latest AI Plan: ${latest.title}",
                            fontSize = 12.5.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = Color(0xFF0F172A),
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                    }
                    Icon(Icons.Filled.ChevronRight, contentDescription = null, tint = Color(0xFF64748B), modifier = Modifier.size(18.dp))
                }
            }
        }
    }

    if (showAddEditor) {
        ExamEditorSheet(
            initial = null,
            onDismiss = { showAddEditor = false },
            onSave = { item ->
                ExamCountdownStore.add(context, item)
                showAddEditor = false
            },
        )
    }

    editorTarget?.let { target ->
        ExamEditorSheet(
            initial = target,
            onDismiss = { editorTarget = null },
            onSave = { updated ->
                ExamCountdownStore.update(context, updated)
                editorTarget = null
            },
        )
    }

    menuExam?.let { exam ->
        ModalBottomSheet(
            onDismissRequest = { menuExam = null },
            containerColor = Color.White,
            shape = RoundedCornerShape(topStart = 24.dp, topEnd = 24.dp),
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .navigationBarsPadding()
                    .padding(horizontal = 20.dp)
                    .padding(bottom = 24.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                Text(exam.name, fontSize = 17.sp, fontWeight = FontWeight.Bold, color = Color(0xFF0F172A), textAlign = TextAlign.Center, modifier = Modifier.fillMaxWidth())
                Text("${exam.bsDateLabel} · $readinessPercent% Ready", fontSize = 12.5.sp, color = Color(0xFF64748B), textAlign = TextAlign.Center, modifier = Modifier.fillMaxWidth())
                Spacer(Modifier.height(6.dp))
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(12.dp))
                        .clickable {
                            menuExam = null
                            plannerExam = exam
                        }
                        .padding(horizontal = 12.dp, vertical = 12.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Icon(Icons.Filled.AutoAwesome, contentDescription = null, tint = Color(0xFF0B6B8A), modifier = Modifier.size(22.dp))
                    Column {
                        Text("Build Plan for This Exam", fontSize = 14.5.sp, fontWeight = FontWeight.SemiBold, color = Color(0xFF0F172A))
                        Text("Auto-weights weak subjects until exam day", fontSize = 12.sp, color = Color(0xFF64748B))
                    }
                }
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(12.dp))
                        .clickable {
                            menuExam = null
                            editorTarget = exam
                        }
                        .padding(horizontal = 12.dp, vertical = 12.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Icon(Icons.Filled.Edit, contentDescription = null, tint = Color(0xFF334155), modifier = Modifier.size(22.dp))
                    Text("Edit exam", fontSize = 14.5.sp, fontWeight = FontWeight.Medium, color = Color(0xFF0F172A))
                }
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(12.dp))
                        .clickable {
                            ExamCountdownStore.remove(context, exam.id)
                            menuExam = null
                        }
                        .padding(horizontal = 12.dp, vertical = 12.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Icon(Icons.Filled.DeleteOutline, contentDescription = null, tint = Color(0xFFDC2626), modifier = Modifier.size(22.dp))
                    Text("Remove exam", fontSize = 14.5.sp, fontWeight = FontWeight.SemiBold, color = Color(0xFFDC2626))
                }
            }
        }
    }

    plannerExam?.let { exam ->
        AiStudyPlanGeneratorSheet(
            exam = exam,
            onDismiss = { plannerExam = null },
        )
    }

    viewingPlan?.let { plan ->
        ModalBottomSheet(
            onDismissRequest = { viewingPlan = null },
            sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true),
            containerColor = Color.White,
            shape = RoundedCornerShape(topStart = 24.dp, topEnd = 24.dp),
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .heightIn(max = 620.dp)
                    .verticalScroll(rememberScrollState())
                    .navigationBarsPadding()
                    .padding(horizontal = 20.dp)
                    .padding(bottom = 24.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Text(plan.title, fontSize = 17.sp, fontWeight = FontWeight.Bold, color = Color(0xFF0F172A), modifier = Modifier.weight(1f))
                    IconButton(onClick = { viewingPlan = null }) { Icon(Icons.Filled.Close, contentDescription = "Close") }
                }
                ChatMarkdown(plan.markdown)
            }
        }
    }
}

@Composable
private fun ExamCountdownCard(
    exam: ExamCountdownItem,
    readinessPercent: Int,
    onMenuClick: () -> Unit,
    onBuildPlan: () -> Unit,
) {
    val bgColor = Color(exam.colorHex)
    val daysLeft = remember(exam.adIsoDate) {
        runCatching {
            val target = LocalDate.parse(exam.adIsoDate)
            ChronoUnit.DAYS.between(LocalDate.now(), target).coerceAtLeast(0L)
        }.getOrDefault(0L)
    }
    val ringProgress = (1f - (daysLeft.toFloat() / 120f)).coerceIn(0.08f, 1f)

    Surface(
        modifier = Modifier.width(188.dp),
        shape = RoundedCornerShape(20.dp),
        color = bgColor,
    ) {
        Column(
            modifier = Modifier.padding(14.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text(
                    text = exam.name,
                    fontSize = 14.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color.White,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                    modifier = Modifier.weight(1f),
                )
                Icon(
                    imageVector = Icons.Filled.MoreVert,
                    contentDescription = "Exam options",
                    tint = Color.White,
                    modifier = Modifier
                        .size(20.dp)
                        .clip(CircleShape)
                        .clickable(onClick = onMenuClick),
                )
            }
            Surface(shape = CircleShape, color = Color.White.copy(alpha = 0.22f)) {
                Text(
                    text = exam.subject.ifBlank { "All Subjects" },
                    fontSize = 10.5.sp,
                    fontWeight = FontWeight.SemiBold,
                    color = Color.White,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 2.dp),
                )
            }
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(vertical = 4.dp),
                contentAlignment = Alignment.Center,
            ) {
                Canvas(modifier = Modifier.size(86.dp)) {
                    drawArc(
                        color = Color.White.copy(alpha = 0.28f),
                        startAngle = -90f,
                        sweepAngle = 360f,
                        useCenter = false,
                        style = Stroke(width = 6.dp.toPx(), cap = StrokeCap.Round),
                    )
                    drawArc(
                        color = Color.White,
                        startAngle = -90f,
                        sweepAngle = 360f * ringProgress,
                        useCenter = false,
                        style = Stroke(width = 6.dp.toPx(), cap = StrokeCap.Round),
                    )
                }
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Text("$daysLeft", fontSize = 22.sp, fontWeight = FontWeight.ExtraBold, color = Color.White)
                    Text("days left", fontSize = 10.sp, color = Color.White.copy(alpha = 0.9f))
                }
            }
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(3.dp), modifier = Modifier.weight(1f)) {
                    Icon(Icons.Filled.CalendarToday, contentDescription = null, tint = Color.White.copy(alpha = 0.9f), modifier = Modifier.size(11.dp))
                    Text(
                        text = exam.bsDateLabel,
                        fontSize = 10.sp,
                        color = Color.White.copy(alpha = 0.9f),
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                    )
                }
                Surface(shape = CircleShape, color = Color.Black.copy(alpha = 0.2f)) {
                    Text(
                        text = "$readinessPercent% ready",
                        fontSize = 10.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color.White,
                        modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp),
                    )
                }
            }
            Surface(
                onClick = onBuildPlan,
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(10.dp),
                color = Color.White.copy(alpha = 0.24f),
            ) {
                Row(
                    modifier = Modifier.padding(vertical = 8.dp),
                    horizontalArrangement = Arrangement.Center,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Icon(Icons.Filled.AutoAwesome, contentDescription = null, tint = Color.White, modifier = Modifier.size(13.dp))
                    Spacer(Modifier.width(5.dp))
                    Text("Build Plan", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = Color.White)
                }
            }
        }
    }
}

// ── Add / Edit Exam Modal Sheet ───────────────────────────────────────────────

@OptIn(ExperimentalMaterial3Api::class, ExperimentalLayoutApi::class)
@Composable
private fun ExamEditorSheet(
    initial: ExamCountdownItem?,
    onDismiss: () -> Unit,
    onSave: (ExamCountdownItem) -> Unit,
) {
    var name by remember { mutableStateOf(initial?.name.orEmpty()) }
    var subject by remember { mutableStateOf(initial?.subject ?: "All Subjects") }
    var selectedAdIso by remember { mutableStateOf(initial?.adIsoDate.orEmpty()) }
    var selectedBsLabel by remember { mutableStateOf(initial?.bsDateLabel.orEmpty()) }
    var colorHex by remember { mutableLongStateOf(initial?.colorHex ?: CARD_COLORS.first()) }
    var showDatePicker by remember { mutableStateOf(false) }

    val canSave = name.isNotBlank() && selectedAdIso.isNotBlank()

    ModalBottomSheet(
        onDismissRequest = onDismiss,
        sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true),
        containerColor = Color.White,
        shape = RoundedCornerShape(topStart = 24.dp, topEnd = 24.dp),
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .verticalScroll(rememberScrollState())
                .navigationBarsPadding()
                .padding(horizontal = 20.dp)
                .padding(bottom = 24.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            Text(
                text = if (initial == null) "Add Exam" else "Edit Exam",
                fontSize = 20.sp,
                fontWeight = FontWeight.Bold,
                color = Color(0xFF0F172A),
            )

            if (initial == null) {
                Text("Quick add", fontSize = 12.5.sp, fontWeight = FontWeight.SemiBold, color = Color(0xFF475569))
                FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    QUICK_ADD_EXAMS.forEach { preset ->
                        Surface(
                            onClick = { name = preset },
                            shape = CircleShape,
                            color = if (name == preset) Color(0xFFE6F3F8) else Color(0xFFF8FAFC),
                            border = BorderStroke(1.dp, if (name == preset) Color(0xFF0B6B8A) else Color(0xFFCBD5E1)),
                        ) {
                            Text(preset, fontSize = 12.sp, fontWeight = FontWeight.Medium, color = Color(0xFF0B6B8A), modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp))
                        }
                    }
                }
            }

            OutlinedTextField(
                value = name,
                onValueChange = { name = it },
                label = { Text("Exam name") },
                leadingIcon = { Icon(Icons.Filled.School, contentDescription = null, modifier = Modifier.size(18.dp)) },
                singleLine = true,
                shape = RoundedCornerShape(14.dp),
                modifier = Modifier.fillMaxWidth(),
            )

            OutlinedTextField(
                value = subject,
                onValueChange = { subject = it },
                label = { Text("Subject (optional)") },
                singleLine = true,
                shape = RoundedCornerShape(14.dp),
                modifier = Modifier.fillMaxWidth(),
            )

            Surface(
                onClick = { showDatePicker = true },
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(14.dp),
                color = Color(0xFFF8FAFC),
                border = BorderStroke(1.dp, if (selectedBsLabel.isNotBlank()) Color(0xFF0B6B8A) else Color(0xFFE2E8F0)),
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 14.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween,
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        Icon(Icons.Filled.CalendarToday, contentDescription = null, tint = Color(0xFF475569), modifier = Modifier.size(18.dp))
                        Text(
                            text = selectedBsLabel.ifBlank { "Select exam date" },
                            fontSize = 14.sp,
                            fontWeight = if (selectedBsLabel.isNotBlank()) FontWeight.SemiBold else FontWeight.Normal,
                            color = if (selectedBsLabel.isNotBlank()) Color(0xFF0F172A) else Color(0xFF64748B),
                        )
                    }
                    Icon(Icons.Filled.ChevronRight, contentDescription = null, tint = Color(0xFF64748B), modifier = Modifier.size(18.dp))
                }
            }

            Text("Card color", fontSize = 12.5.sp, fontWeight = FontWeight.SemiBold, color = Color(0xFF475569))
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                CARD_COLORS.forEach { hex ->
                    val selected = colorHex == hex
                    Box(
                        modifier = Modifier
                            .size(30.dp)
                            .clip(CircleShape)
                            .background(Color(hex))
                            .border(if (selected) 2.5.dp else 0.dp, if (selected) Color(0xFF0F172A) else Color.Transparent, CircleShape)
                            .clickable { colorHex = hex },
                    )
                }
            }

            Button(
                onClick = {
                    onSave(
                        ExamCountdownItem(
                            id = initial?.id ?: UUID.randomUUID().toString(),
                            name = name.trim(),
                            subject = subject.trim().ifBlank { "All Subjects" },
                            adIsoDate = selectedAdIso,
                            bsDateLabel = selectedBsLabel,
                            colorHex = colorHex,
                        ),
                    )
                },
                enabled = canSave,
                shape = RoundedCornerShape(14.dp),
                colors = ButtonDefaults.buttonColors(containerColor = Color(colorHex)),
                modifier = Modifier.fillMaxWidth().height(50.dp),
            ) {
                Text(if (initial == null) "Add Exam" else "Save Changes", fontSize = 15.sp, fontWeight = FontWeight.Bold, color = Color.White)
            }
        }
    }

    if (showDatePicker) {
        BsAdDatePickerSheet(
            initialAdIso = selectedAdIso,
            onDismiss = { showDatePicker = false },
            onSelected = { adDate, bsLabel ->
                selectedAdIso = adDate.toString()
                selectedBsLabel = bsLabel
                showDatePicker = false
            },
        )
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun BsAdDatePickerSheet(
    initialAdIso: String,
    onDismiss: () -> Unit,
    onSelected: (LocalDate, String) -> Unit,
) {
    val startAd = remember(initialAdIso) {
        runCatching { LocalDate.parse(initialAdIso) }.getOrDefault(LocalDate.now().plusDays(30))
    }
    val initialBs = remember(startAd) { BsCalendar.adToBs(startAd) }
    var bsYear by remember { mutableIntStateOf(initialBs.first) }
    var bsMonth by remember { mutableIntStateOf(initialBs.second) }
    var bsDay by remember { mutableIntStateOf(initialBs.third) }
    var showMonthMenu by remember { mutableStateOf(false) }
    var showYearMenu by remember { mutableStateOf(false) }
    var useAdDialog by remember { mutableStateOf(false) }

    val adPreview = remember(bsYear, bsMonth, bsDay) { BsCalendar.bsToAd(bsYear, bsMonth, bsDay) }
    val bsLabel = remember(bsYear, bsMonth, bsDay) { BsCalendar.formatBs(bsYear, bsMonth, bsDay) }
    val nepMonth = BsCalendar.MONTHS.getOrNull(bsMonth - 1)?.second.orEmpty()
    val daysCount = BsCalendar.daysInMonth(bsYear, bsMonth)

    if (useAdDialog) {
        val pickerState = rememberDatePickerState(
            initialSelectedDateMillis = adPreview.atStartOfDay(ZoneOffset.UTC).toInstant().toEpochMilli(),
        )
        DatePickerDialog(
            onDismissRequest = { useAdDialog = false },
            confirmButton = {
                TextButton(
                    onClick = {
                        val ms = pickerState.selectedDateMillis
                        if (ms != null) {
                            val picked = Instant.ofEpochMilli(ms).atZone(ZoneOffset.UTC).toLocalDate()
                            val bs = BsCalendar.adToBs(picked)
                            bsYear = bs.first
                            bsMonth = bs.second
                            bsDay = bs.third
                            onSelected(picked, BsCalendar.formatBs(bs.first, bs.second, bs.third))
                        }
                        useAdDialog = false
                    },
                ) { Text("OK") }
            },
            dismissButton = {
                TextButton(onClick = { useAdDialog = false }) { Text("Cancel") }
            },
        ) {
            DatePicker(state = pickerState)
        }
        return
    }

    ModalBottomSheet(
        onDismissRequest = onDismiss,
        sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true),
        containerColor = Color.White,
        shape = RoundedCornerShape(topStart = 24.dp, topEnd = 24.dp),
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .navigationBarsPadding()
                .padding(horizontal = 20.dp)
                .padding(bottom = 24.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Icon(Icons.Filled.CalendarToday, contentDescription = null, tint = Color(0xFF0B6B8A), modifier = Modifier.size(18.dp))
                    Text("Select Date (BS)", fontSize = 17.sp, fontWeight = FontWeight.Bold, color = Color(0xFF0F172A))
                }
                TextButton(onClick = { useAdDialog = true }) {
                    Text("Use AD", fontSize = 13.sp, fontWeight = FontWeight.Bold, color = Color(0xFF0B6B8A))
                }
            }

            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(14.dp),
                color = Color(0xFFE6F3F8),
            ) {
                Column(Modifier.padding(14.dp)) {
                    Text(bsLabel, fontSize = 16.sp, fontWeight = FontWeight.Bold, color = Color(0xFF0B6B8A))
                    Text(
                        "AD: ${adPreview.format(DateTimeFormatter.ofPattern("dd MMM yyyy"))} · $nepMonth",
                        fontSize = 12.sp,
                        color = Color(0xFF475569),
                    )
                }
            }

            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Box(Modifier.weight(1.3f)) {
                    Surface(
                        onClick = { showMonthMenu = true },
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(12.dp),
                        color = Color(0xFFF8FAFC),
                        border = BorderStroke(1.dp, Color(0xFFCBD5E1)),
                    ) {
                        Row(Modifier.padding(horizontal = 12.dp, vertical = 12.dp), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                            Text("${BsCalendar.MONTHS[bsMonth - 1].first} ($bsMonth)", fontSize = 13.sp, fontWeight = FontWeight.Medium)
                            Icon(Icons.Filled.ArrowDropDown, contentDescription = null)
                        }
                    }
                    DropdownMenu(expanded = showMonthMenu, onDismissRequest = { showMonthMenu = false }) {
                        BsCalendar.MONTHS.forEachIndexed { idx, (name, _) ->
                            DropdownMenuItem(
                                text = { Text("$name (${idx + 1})") },
                                onClick = {
                                    bsMonth = idx + 1
                                    bsDay = bsDay.coerceAtMost(BsCalendar.daysInMonth(bsYear, bsMonth))
                                    showMonthMenu = false
                                },
                            )
                        }
                    }
                }
                Box(Modifier.weight(1f)) {
                    Surface(
                        onClick = { showYearMenu = true },
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(12.dp),
                        color = Color(0xFFF8FAFC),
                        border = BorderStroke(1.dp, Color(0xFFCBD5E1)),
                    ) {
                        Row(Modifier.padding(horizontal = 12.dp, vertical = 12.dp), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                            Text("$bsYear", fontSize = 13.sp, fontWeight = FontWeight.Medium)
                            Icon(Icons.Filled.ArrowDropDown, contentDescription = null)
                        }
                    }
                    DropdownMenu(expanded = showYearMenu, onDismissRequest = { showYearMenu = false }) {
                        BsCalendar.YEARS.forEach { y ->
                            DropdownMenuItem(
                                text = { Text("$y") },
                                onClick = {
                                    bsYear = y
                                    bsDay = bsDay.coerceAtMost(BsCalendar.daysInMonth(bsYear, bsMonth))
                                    showYearMenu = false
                                },
                            )
                        }
                    }
                }
            }

            LazyVerticalGrid(
                columns = GridCells.Fixed(7),
                modifier = Modifier.fillMaxWidth().heightIn(max = 220.dp),
                horizontalArrangement = Arrangement.spacedBy(6.dp),
                verticalArrangement = Arrangement.spacedBy(6.dp),
            ) {
                items((1..daysCount).toList()) { d ->
                    val active = d == bsDay
                    Surface(
                        onClick = { bsDay = d },
                        shape = RoundedCornerShape(10.dp),
                        color = if (active) Color(0xFF0B6B8A) else Color(0xFFF8FAFC),
                    ) {
                        Box(Modifier.height(36.dp), contentAlignment = Alignment.Center) {
                            Text(
                                text = "$d",
                                fontSize = 13.sp,
                                fontWeight = if (active) FontWeight.Bold else FontWeight.Normal,
                                color = if (active) Color.White else Color(0xFF0F172A),
                            )
                        }
                    }
                }
            }

            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.End, verticalAlignment = Alignment.CenterVertically) {
                TextButton(onClick = onDismiss) { Text("Cancel", color = Color(0xFF0B6B8A)) }
                Spacer(Modifier.width(8.dp))
                Button(
                    onClick = { onSelected(adPreview, bsLabel) },
                    shape = CircleShape,
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF0B6B8A)),
                ) {
                    Text("Select", fontWeight = FontWeight.Bold, color = Color.White)
                }
            }
        }
    }
}

// ── AI Study Plan Generator Sheet ─────────────────────────────────────────────

@OptIn(ExperimentalMaterial3Api::class, ExperimentalLayoutApi::class)
@Composable
private fun AiStudyPlanGeneratorSheet(
    exam: ExamCountdownItem,
    onDismiss: () -> Unit,
    viewModel: AiStudyPlanViewModel = hiltViewModel(),
) {
    val context = LocalContext.current
    val state by viewModel.state.collectAsStateWithLifecycle()

    var title by remember(exam.id) { mutableStateOf("${exam.name} Plan") }
    var goal by remember(exam.id) {
        mutableStateOf("Prepare thoroughly for ${exam.name} on ${exam.bsDateLabel}. Prioritize my weakest subjects.")
    }
    var selectedSubjects by remember { mutableStateOf(setOf("Physics", "Biology")) }
    var difficulty by remember { mutableStateOf("Intermediate") }
    var dailyHours by remember { mutableStateOf("2 hours") }
    var durationWeeks by remember { mutableStateOf("5 weeks") }
    var fromTime by remember { mutableStateOf("5:00 PM") }
    var toTime by remember { mutableStateOf("9:00 PM") }
    var includeWeekends by remember { mutableStateOf(false) }
    var adaptive by remember { mutableStateOf(true) }

    var showHoursMenu by remember { mutableStateOf(false) }
    var showDurationMenu by remember { mutableStateOf(false) }
    var showFromMenu by remember { mutableStateOf(false) }
    var showToMenu by remember { mutableStateOf(false) }

    LaunchedEffect(exam.id) { viewModel.reset() }

    ModalBottomSheet(
        onDismissRequest = onDismiss,
        sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true),
        containerColor = Color.White,
        shape = RoundedCornerShape(topStart = 24.dp, topEnd = 24.dp),
        dragHandle = null,
    ) {
        Column(modifier = Modifier.fillMaxWidth().heightIn(max = 760.dp)) {
            // Teal Header Banner
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(Color(0xFF0B6B8A))
                    .padding(horizontal = 18.dp, vertical = 16.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                Box(
                    modifier = Modifier.size(40.dp).clip(RoundedCornerShape(10.dp)).background(Color.White.copy(alpha = 0.18f)),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(Icons.Filled.AutoAwesome, contentDescription = null, tint = Color.White, modifier = Modifier.size(22.dp))
                }
                Column(Modifier.weight(1f)) {
                    Text("AI Study Plan Generator", fontSize = 17.sp, fontWeight = FontWeight.Bold, color = Color.White)
                    Text("Create a personalized study plan with AI", fontSize = 12.sp, color = Color.White.copy(alpha = 0.85f))
                }
                IconButton(onClick = onDismiss) {
                    Icon(Icons.Filled.Close, contentDescription = "Close", tint = Color.White)
                }
            }

            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .weight(1f, fill = false)
                    .verticalScroll(rememberScrollState())
                    .navigationBarsPadding()
                    .padding(18.dp),
                verticalArrangement = Arrangement.spacedBy(14.dp),
            ) {
                if (state.generatedMarkdown != null) {
                    Surface(
                        shape = RoundedCornerShape(14.dp),
                        color = Color(0xFFECFDF5),
                        border = BorderStroke(1.dp, Color(0xFF6EE7B7)),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Text(
                            "Plan saved! You can reopen it anytime from Exam Countdown on Home.",
                            fontSize = 12.5.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = Color(0xFF065F46),
                            modifier = Modifier.padding(12.dp),
                        )
                    }
                    ChatMarkdown(state.generatedMarkdown.orEmpty())
                    OutlinedButton(onClick = { viewModel.reset() }, modifier = Modifier.fillMaxWidth()) {
                        Text("Generate another plan")
                    }
                } else {
                    Surface(
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(12.dp),
                        color = Color(0xFFE6F3F8),
                        border = BorderStroke(1.dp, Color(0xFF93C5FD)),
                    ) {
                        Row(Modifier.padding(12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                            Icon(Icons.Filled.CalendarToday, contentDescription = null, tint = Color(0xFF0B6B8A), modifier = Modifier.size(18.dp))
                            Column {
                                Text("Exam-Aware Plan · Target ${exam.bsDateLabel}", fontSize = 12.5.sp, fontWeight = FontWeight.Bold, color = Color(0xFF0B6B8A))
                                Text("Weighted toward weak topics: ${selectedSubjects.joinToString(", ").ifBlank { "All" }}", fontSize = 11.5.sp, color = Color(0xFF475569))
                            }
                        }
                    }

                    OutlinedTextField(
                        value = title,
                        onValueChange = { title = it },
                        label = { Text("Study Plan Title") },
                        leadingIcon = { Icon(Icons.Filled.Title, contentDescription = null, modifier = Modifier.size(18.dp)) },
                        singleLine = true,
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.fillMaxWidth(),
                    )

                    OutlinedTextField(
                        value = goal,
                        onValueChange = { goal = it },
                        label = { Text("Learning Goal") },
                        leadingIcon = { Icon(Icons.Filled.Flag, contentDescription = null, modifier = Modifier.size(18.dp)) },
                        minLines = 3,
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.fillMaxWidth(),
                    )

                    Text("Select Subjects", fontSize = 13.5.sp, fontWeight = FontWeight.Bold, color = Color(0xFF0F172A))
                    FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        PLANNER_SUBJECTS.forEach { subj ->
                            val selected = subj in selectedSubjects
                            Surface(
                                onClick = {
                                    selectedSubjects = if (selected) selectedSubjects - subj else selectedSubjects + subj
                                },
                                shape = RoundedCornerShape(10.dp),
                                color = if (selected) Color(0xFFE6F3F8) else Color(0xFFF8FAFC),
                                border = BorderStroke(1.dp, if (selected) Color(0xFF0B6B8A) else Color(0xFFE2E8F0)),
                            ) {
                                Row(Modifier.padding(horizontal = 10.dp, vertical = 7.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                                    if (selected) Icon(Icons.Filled.Check, contentDescription = null, tint = Color(0xFF0B6B8A), modifier = Modifier.size(14.dp))
                                    Text(subj, fontSize = 12.sp, fontWeight = FontWeight.Medium, color = Color(0xFF0F172A))
                                }
                            }
                        }
                    }

                    Text("Difficulty Level", fontSize = 13.5.sp, fontWeight = FontWeight.Bold, color = Color(0xFF0F172A))
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        DIFFICULTIES.forEach { level ->
                            val active = difficulty == level
                            Surface(
                                onClick = { difficulty = level },
                                modifier = Modifier.weight(1f),
                                shape = RoundedCornerShape(10.dp),
                                color = if (active) Color(0xFFE6F3F8) else Color(0xFFF8FAFC),
                                border = BorderStroke(1.dp, if (active) Color(0xFF0B6B8A) else Color(0xFFE2E8F0)),
                            ) {
                                Row(Modifier.padding(vertical = 9.dp), horizontalArrangement = Arrangement.Center, verticalAlignment = Alignment.CenterVertically) {
                                    if (active) Icon(Icons.Filled.Check, contentDescription = null, tint = Color(0xFF0B6B8A), modifier = Modifier.size(13.dp))
                                    if (active) Spacer(Modifier.width(3.dp))
                                    Text(level, fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = Color(0xFF0F172A), maxLines = 1, overflow = TextOverflow.Ellipsis)
                                }
                            }
                        }
                    }

                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            Text("Daily Study Hours", fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = Color(0xFF475569))
                            Box {
                                Surface(
                                    onClick = { showHoursMenu = true },
                                    modifier = Modifier.fillMaxWidth(),
                                    shape = RoundedCornerShape(12.dp),
                                    color = Color(0xFFF8FAFC),
                                    border = BorderStroke(1.dp, Color(0xFFCBD5E1)),
                                ) {
                                    Row(Modifier.padding(horizontal = 12.dp, vertical = 12.dp), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                        Text(dailyHours, fontSize = 13.sp)
                                        Icon(Icons.Filled.ArrowDropDown, contentDescription = null)
                                    }
                                }
                                DropdownMenu(expanded = showHoursMenu, onDismissRequest = { showHoursMenu = false }) {
                                    STUDY_HOURS_OPTIONS.forEach { h ->
                                        DropdownMenuItem(text = { Text(h) }, onClick = { dailyHours = h; showHoursMenu = false })
                                    }
                                }
                            }
                        }
                        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            Text("Duration (Weeks)", fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = Color(0xFF475569))
                            Box {
                                Surface(
                                    onClick = { showDurationMenu = true },
                                    modifier = Modifier.fillMaxWidth(),
                                    shape = RoundedCornerShape(12.dp),
                                    color = Color(0xFFF8FAFC),
                                    border = BorderStroke(1.dp, Color(0xFFCBD5E1)),
                                ) {
                                    Row(Modifier.padding(horizontal = 12.dp, vertical = 12.dp), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                        Text(durationWeeks, fontSize = 13.sp)
                                        Icon(Icons.Filled.ArrowDropDown, contentDescription = null)
                                    }
                                }
                                DropdownMenu(expanded = showDurationMenu, onDismissRequest = { showDurationMenu = false }) {
                                    DURATION_OPTIONS.forEach { w ->
                                        DropdownMenuItem(text = { Text(w) }, onClick = { durationWeeks = w; showDurationMenu = false })
                                    }
                                }
                            }
                        }
                    }

                    Text("Preferred Study Hours", fontSize = 13.5.sp, fontWeight = FontWeight.Bold, color = Color(0xFF0F172A))
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        Box(Modifier.weight(1f)) {
                            Surface(
                                onClick = { showFromMenu = true },
                                modifier = Modifier.fillMaxWidth(),
                                shape = CircleShape,
                                color = Color.White,
                                border = BorderStroke(1.dp, Color(0xFFCBD5E1)),
                            ) {
                                Row(Modifier.padding(vertical = 10.dp), horizontalArrangement = Arrangement.Center, verticalAlignment = Alignment.CenterVertically) {
                                    Icon(Icons.Filled.Schedule, contentDescription = null, tint = Color(0xFF0B6B8A), modifier = Modifier.size(16.dp))
                                    Spacer(Modifier.width(5.dp))
                                    Text("From $fromTime", fontSize = 12.5.sp, fontWeight = FontWeight.SemiBold, color = Color(0xFF0B6B8A))
                                }
                            }
                            DropdownMenu(expanded = showFromMenu, onDismissRequest = { showFromMenu = false }) {
                                TIME_OPTIONS.forEach { t ->
                                    DropdownMenuItem(text = { Text(t) }, onClick = { fromTime = t; showFromMenu = false })
                                }
                            }
                        }
                        Box(Modifier.weight(1f)) {
                            Surface(
                                onClick = { showToMenu = true },
                                modifier = Modifier.fillMaxWidth(),
                                shape = CircleShape,
                                color = Color.White,
                                border = BorderStroke(1.dp, Color(0xFFCBD5E1)),
                            ) {
                                Row(Modifier.padding(vertical = 10.dp), horizontalArrangement = Arrangement.Center, verticalAlignment = Alignment.CenterVertically) {
                                    Icon(Icons.Filled.Schedule, contentDescription = null, tint = Color(0xFF0B6B8A), modifier = Modifier.size(16.dp))
                                    Spacer(Modifier.width(5.dp))
                                    Text("To $toTime", fontSize = 12.5.sp, fontWeight = FontWeight.SemiBold, color = Color(0xFF0B6B8A))
                                }
                            }
                            DropdownMenu(expanded = showToMenu, onDismissRequest = { showToMenu = false }) {
                                TIME_OPTIONS.forEach { t ->
                                    DropdownMenuItem(text = { Text(t) }, onClick = { toTime = t; showToMenu = false })
                                }
                            }
                        }
                    }

                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Column(Modifier.weight(1f)) {
                            Text("Include Weekends", fontSize = 14.sp, fontWeight = FontWeight.SemiBold, color = Color(0xFF0F172A))
                            Text("Study on Saturday and Sunday", fontSize = 12.sp, color = Color(0xFF64748B))
                        }
                        Switch(
                            checked = includeWeekends,
                            onCheckedChange = { includeWeekends = it },
                            colors = SwitchDefaults.colors(checkedTrackColor = Color(0xFF0B6B8A)),
                        )
                    }
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Column(Modifier.weight(1f)) {
                            Text("Adaptive Learning", fontSize = 14.sp, fontWeight = FontWeight.SemiBold, color = Color(0xFF0F172A))
                            Text("AI adjusts difficulty based on performance", fontSize = 12.sp, color = Color(0xFF64748B))
                        }
                        Switch(
                            checked = adaptive,
                            onCheckedChange = { adaptive = it },
                            colors = SwitchDefaults.colors(checkedTrackColor = Color(0xFF0B6B8A)),
                        )
                    }

                    state.error?.let { err ->
                        Text(err, fontSize = 12.5.sp, color = Color(0xFFDC2626))
                    }

                    Button(
                        onClick = {
                            viewModel.generate(
                                context = context,
                                title = title,
                                goal = goal,
                                examName = exam.name,
                                targetDateLabel = exam.bsDateLabel,
                                subjects = selectedSubjects.toList(),
                                difficulty = difficulty,
                                dailyHours = dailyHours,
                                durationWeeks = durationWeeks,
                                timeRange = "$fromTime - $toTime",
                                includeWeekends = includeWeekends,
                                adaptive = adaptive,
                            )
                        },
                        enabled = !state.generating,
                        shape = RoundedCornerShape(14.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF0B6B8A)),
                        modifier = Modifier.fillMaxWidth().height(50.dp),
                    ) {
                        if (state.generating) {
                            CircularProgressIndicator(modifier = Modifier.size(20.dp), color = Color.White, strokeWidth = 2.dp)
                        } else {
                            Icon(Icons.Filled.AutoAwesome, contentDescription = null, tint = Color.White, modifier = Modifier.size(18.dp))
                            Spacer(Modifier.width(8.dp))
                            Text("Generate Study Plan", fontSize = 14.5.sp, fontWeight = FontWeight.Bold, color = Color.White)
                        }
                    }
                }
            }
        }
    }
}
