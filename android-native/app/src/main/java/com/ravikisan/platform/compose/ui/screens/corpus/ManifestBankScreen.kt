package com.ravikisan.platform.compose.ui.screens.corpus

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.Card
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.ui.unit.sp
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.ravikisan.platform.compose.ui.theme.RnShapes
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.core.contract.MobileFormulaFileDto
import com.ravikisan.platform.compose.core.contract.MobileFormulaItemDto
import com.ravikisan.platform.compose.core.contract.MobilePyqFileDto
import com.ravikisan.platform.compose.core.contract.MobilePyqItemDto
import com.ravikisan.platform.compose.data.repository.ManifestBankRepository
import com.ravikisan.platform.compose.data.session.SessionStore
import com.ravikisan.platform.compose.ui.components.common.RnListCardSkeleton
import com.ravikisan.platform.compose.ui.components.reader.MathText
import com.ravikisan.platform.compose.ui.screens.progress.ProgressErrorCard
import com.ravikisan.platform.compose.ui.screens.progress.ProgressLockedCard
import com.ravikisan.platform.compose.ui.screens.progress.ProgressOfflineBanner
import com.ravikisan.platform.compose.ui.screens.progress.ProgressSignInCard
import com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel
import com.ravikisan.platform.compose.ui.screens.study.hasStudyLevel
import com.ravikisan.platform.compose.ui.screens.study.studyAccessLevelFor
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

enum class BankKind { PYQS, FORMULAS }

data class BankRow(
    val id: String,
    val title: String,
    val meta: String,
    val classDir: String = "",
    val subject: String = "",
    val unit: String = "",
    val count: Int = 0,
)

private data class BankPage(
    val rows: List<BankRow>,
    val nextCursor: String?,
    val fromCache: Boolean,
)

data class ManifestBankUiState(
    val access: StudyAccessLevel = StudyAccessLevel.GUEST,
    val kind: BankKind = BankKind.PYQS,
    val loading: Boolean = true,
    val loadingMore: Boolean = false,
    val fromCache: Boolean = false,
    val error: String? = null,
    val rows: List<BankRow> = emptyList(),
    val nextCursor: String? = null,
    val detailTitle: String? = null,
    val lines: List<String> = emptyList(),
)

@HiltViewModel
class ManifestBankViewModel @Inject constructor(
    private val repository: ManifestBankRepository,
    private val session: SessionStore,
) : ViewModel() {
    private val _state = MutableStateFlow(ManifestBankUiState())
    val state: StateFlow<ManifestBankUiState> = _state.asStateFlow()
    private var classDir: String? = null
    private var subject: String? = null
    private var unit: String? = null

    fun open(kind: BankKind, classDir: String?, subject: String?, unit: String?) {
        this.classDir = classDir
        this.subject = subject
        this.unit = unit
        val access = studyAccessLevelFor(session.getUser())
        _state.value = ManifestBankUiState(access = access, kind = kind, loading = hasStudyLevel(access, StudyAccessLevel.PLUS))
        if (hasStudyLevel(access, StudyAccessLevel.PLUS)) {
            if (kind == BankKind.FORMULAS) loadAllFormulas() else load(reset = true)
        }
    }

    private fun loadAllFormulas() {
        viewModelScope.launch {
            _state.value = _state.value.copy(loading = true, loadingMore = false, error = null, detailTitle = null)
            val collected = mutableListOf<BankRow>()
            var cursor: String? = null
            var pages = 0
            var anyCached = false
            while (pages < 12) {
                pages += 1
                when (val page = repository.formulas(classDir, subject, unit, cursor)) {
                    is ManifestBankRepository.Result.Fresh -> {
                        collected += page.value.items.map { it.toRow() }
                        cursor = page.value.nextCursor
                        if (cursor == null) break
                    }
                    is ManifestBankRepository.Result.Cached -> {
                        anyCached = true
                        collected += page.value.items.map { it.toRow() }
                        cursor = page.value.nextCursor
                        if (cursor == null) break
                    }
                    is ManifestBankRepository.Result.Unavailable -> {
                        if (collected.isEmpty()) {
                            _state.value = _state.value.copy(loading = false, error = page.message)
                            return@launch
                        }
                        break
                    }
                }
            }
            _state.value = _state.value.copy(
                loading = false,
                loadingMore = false,
                fromCache = anyCached,
                rows = collected,
                nextCursor = cursor,
            )
        }
    }

    fun load(reset: Boolean = false) {
        if (_state.value.loadingMore) return
        viewModelScope.launch {
            _state.value = _state.value.copy(loading = reset, loadingMore = !reset, error = null, detailTitle = null)
            val cursor = if (reset) null else _state.value.nextCursor
            val result: ManifestBankRepository.Result<BankPage> = when (_state.value.kind) {
                BankKind.PYQS -> when (val page = repository.pyqs(classDir, subject, cursor)) {
                    is ManifestBankRepository.Result.Fresh -> ManifestBankRepository.Result.Fresh(
                        BankPage(page.value.items.map { it.toRow() }, page.value.nextCursor, false),
                    )
                    is ManifestBankRepository.Result.Cached -> ManifestBankRepository.Result.Cached(
                        BankPage(page.value.items.map { it.toRow() }, page.value.nextCursor, true),
                        page.ageMs,
                    )
                    is ManifestBankRepository.Result.Unavailable -> page
                }
                BankKind.FORMULAS -> when (val page = repository.formulas(classDir, subject, unit, cursor)) {
                    is ManifestBankRepository.Result.Fresh -> ManifestBankRepository.Result.Fresh(
                        BankPage(page.value.items.map { it.toRow() }, page.value.nextCursor, false),
                    )
                    is ManifestBankRepository.Result.Cached -> ManifestBankRepository.Result.Cached(
                        BankPage(page.value.items.map { it.toRow() }, page.value.nextCursor, true),
                        page.ageMs,
                    )
                    is ManifestBankRepository.Result.Unavailable -> page
                }
            }
            when (result) {
                is ManifestBankRepository.Result.Fresh -> applyPage(result.value, reset, false)
                is ManifestBankRepository.Result.Cached -> applyPage(result.value, reset, true)
                is ManifestBankRepository.Result.Unavailable -> _state.value = _state.value.copy(
                    loading = false,
                    loadingMore = false,
                    error = result.message,
                )
            }
        }
    }

    private fun applyPage(page: BankPage, reset: Boolean, cached: Boolean) {
        _state.value = _state.value.copy(
            loading = false,
            loadingMore = false,
            fromCache = cached,
            rows = if (reset) page.rows else _state.value.rows + page.rows,
            nextCursor = page.nextCursor,
        )
    }

    fun openRow(row: BankRow) {
        viewModelScope.launch {
            _state.value = _state.value.copy(loading = true, error = null)
            when (_state.value.kind) {
                BankKind.PYQS -> when (val result = repository.pyqFile(row.id)) {
                    is ManifestBankRepository.Result.Fresh -> applyDetail(result.value.title, result.value.questions, false)
                    is ManifestBankRepository.Result.Cached -> applyDetail(result.value.title, result.value.questions, true)
                    is ManifestBankRepository.Result.Unavailable -> _state.value = _state.value.copy(loading = false, error = result.message)
                }
                BankKind.FORMULAS -> when (val result = repository.formulaFile(row.id)) {
                    is ManifestBankRepository.Result.Fresh -> applyDetail(result.value.title, result.value.formulas, false)
                    is ManifestBankRepository.Result.Cached -> applyDetail(result.value.title, result.value.formulas, true)
                    is ManifestBankRepository.Result.Unavailable -> _state.value = _state.value.copy(loading = false, error = result.message)
                }
            }
        }
    }

    private fun applyDetail(title: String, lines: List<String>, cached: Boolean) {
        _state.value = _state.value.copy(loading = false, fromCache = cached, detailTitle = title, lines = lines)
    }

    fun closeDetail() {
        _state.value = _state.value.copy(detailTitle = null, lines = emptyList())
    }
}

private fun MobilePyqItemDto.toRow() = BankRow(
    id = id,
    title = title,
    meta = listOf(classDir, subject, unit, year?.toString()).filterNotNull().joinToString(" · ") + " · $questionCount questions",
    classDir = classDir,
    subject = subject,
    unit = unit.orEmpty(),
    count = questionCount,
)

private fun MobileFormulaItemDto.toRow() = BankRow(
    id = id,
    title = title,
    meta = listOf(formatClassLabel(classDir), formatSubjectLabel(subject)).filter { it.isNotBlank() }.joinToString(" · ") + " · $formulaCount formulas",
    classDir = classDir,
    subject = subject,
    unit = unit.orEmpty(),
    count = formulaCount,
)

private val FORMULA_CLASS_FILTERS = listOf(
    "" to "All",
    "class-11" to "Class 11",
    "class-12" to "Class 12",
)

private val FORMULA_SUBJECT_FILTERS = listOf(
    "" to "All",
    "biology" to "Biology",
    "chemistry" to "Chemistry",
    "english" to "English",
    "mathematics" to "Mathematics",
    "nepali" to "Nepali",
    "physics" to "Physics",
)

private fun formatClassLabel(classDir: String): String = when (classDir.lowercase()) {
    "class-11" -> "Class 11"
    "class-12" -> "Class 12"
    else -> classDir.replace("-", " ").replaceFirstChar { it.uppercase() }
}

private fun formatSubjectLabel(subject: String): String = when (subject.lowercase()) {
    "physics" -> "Physics"
    "chemistry" -> "Chemistry"
    "biology" -> "Biology"
    "mathematics" -> "Mathematics"
    "english" -> "English"
    "nepali" -> "Nepali"
    else -> subject.replace("-", " ").replaceFirstChar { it.uppercase() }
}

// ---------------------------------------------------------------------------
// Formula classification + bordering (mirrors the website's formula-sheet
// classification: equations cyan, definitions emerald, rules amber, notes
// neutral). Pure helpers first, then the card composable.
// ---------------------------------------------------------------------------

private enum class FormulaKind { DISPLAY, EQUATION, DEFINITION, RULE, NOTE }

private val MATH_COMMAND_HINT = Regex(
    """\\(?:frac|dfrac|tfrac|sqrt|sum|int|prod|lim|ce|pu|alpha|beta|gamma|delta|epsilon|theta|lambda|mu|nu|pi|rho|sigma|tau|phi|chi|psi|omega|Delta|Omega|Sigma|Phi|Theta|Pi|Lambda|nabla|partial|hbar|ell|sin|cos|tan|cot|sec|csc|log|ln|exp|cdot|times|div|pm|mp|leq|geq|neq|approx|equiv|infty|rightarrow|leftarrow|Rightarrow|vec|hat|bar|dot|overline|underline|mathbb|mathrm|text|begin|end|left|right|binom|angle|perp|parallel|circ|degree|therefore)""",
)
private val MATH_SPAN_HINT = Regex("""\$\$[\s\S]+?\$\$|\$[^$\n]+?\$""")
private val EQUATION_HINT = Regex("=[^=]")
private val DEFINITION_HINT = Regex(
    """\b(?:defined as|is defined|defined by|means|means that|refers to|called|defined to be)\b""",
    RegexOption.IGNORE_CASE,
)
private val RULE_HINT = Regex(
    """\b(?:law of|law is|rule is|rule:|condition|must|always|never|only if|if and only if|proportional to|varies (?:directly|inversely)|conservation|conserved|holds when|applies when|given by|is given by|states that)\b""",
    RegexOption.IGNORE_CASE,
)

private fun classifyFormulaLine(line: String): FormulaKind {
    if (line.startsWith("### ") || line.startsWith("## ") || line.startsWith("# ")) return FormulaKind.NOTE
    val trimmed = line.trim()
    if (trimmed.startsWith("$$") && trimmed.endsWith("$$") && trimmed.length > 4) return FormulaKind.DISPLAY
    if (MATH_SPAN_HINT.containsMatchIn(line) || MATH_COMMAND_HINT.containsMatchIn(line)) return FormulaKind.EQUATION
    if (DEFINITION_HINT.containsMatchIn(line)) return FormulaKind.DEFINITION
    if (RULE_HINT.containsMatchIn(line) || EQUATION_HINT.containsMatchIn(line)) return FormulaKind.RULE
    return FormulaKind.NOTE
}

/** Strip the cosmetic markdown that the plain-Text fallback would show raw. */
private fun stripCosmeticMarkdown(line: String): String = line
    .replace(Regex("""\*\*(.+?)\*\*""")) { it.groupValues[1] }
    .replace(Regex("""(?<!\w)_(.+?)_(?!\w)""")) { it.groupValues[1] }
    .replace(Regex("""^\s*[-*]\s+"""), "")
    .trim()

@Composable
private fun FormulaBankLine(line: String) {
    if (line.startsWith("### ") || line.startsWith("## ") || line.startsWith("# ")) {
        Text(
            text = line.removePrefix("### ").removePrefix("## ").removePrefix("# ").trim(),
            style = MaterialTheme.typography.titleSmall,
            fontWeight = FontWeight.Bold,
            color = MaterialTheme.colorScheme.primary,
            modifier = Modifier.padding(top = 8.dp),
        )
        return
    }
    val kind = remember(line) { classifyFormulaLine(line) }
    val accent: Color
    val label: String
    when (kind) {
        FormulaKind.DISPLAY, FormulaKind.EQUATION -> {
            accent = Color(0xFF0891B2) // cyan-600
            label = if (kind == FormulaKind.DISPLAY) "FORMULA" else "EQUATION"
        }
        FormulaKind.DEFINITION -> {
            accent = Color(0xFF059669) // emerald-600
            label = "DEFINITION"
        }
        FormulaKind.RULE -> {
            accent = Color(0xFFD97706) // amber-600
            label = "RULE"
        }
        FormulaKind.NOTE -> {
            accent = MaterialTheme.colorScheme.outline
            label = "NOTE"
        }
    }
    Surface(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(14.dp),
        color = Color.White,
        border = BorderStroke(1.dp, accent.copy(alpha = 0.28f)),
    ) {
        Column(Modifier.padding(horizontal = 14.dp, vertical = 12.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                Box(
                    Modifier
                        .width(4.dp)
                        .height(14.dp)
                        .clip(RoundedCornerShape(2.dp))
                        .background(accent),
                )
                Text(
                    text = label,
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.Bold,
                    color = accent,
                )
            }
            if (kind == FormulaKind.NOTE) {
                // Plain prose: strip bold/italic/bullet cosmetics the fallback
                // would otherwise show as literal asterisks.
                Text(
                    text = stripCosmeticMarkdown(line),
                    style = MaterialTheme.typography.bodyMedium,
                )
            } else {
                MathText(line, modifier = Modifier.fillMaxWidth())
            }
        }
    }
}

@Composable
fun ManifestBankScreen(
    kind: BankKind,
    classDir: String? = null,
    subject: String? = null,
    unit: String? = null,
    onBack: () -> Unit = {},
    onSignIn: () -> Unit = {},
    onGoHome: () -> Unit = {},
    embedded: Boolean = false,
    viewModel: ManifestBankViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsState()
    var query by remember { mutableStateOf("") }
    var selectedClass by remember(classDir) { mutableStateOf(classDir.orEmpty()) }
    var selectedSubject by remember(subject) { mutableStateOf(subject.orEmpty()) }
    var showDictionary by remember { mutableStateOf(false) }
    val title = if (kind == BankKind.PYQS) "Past Year Questions" else "Formula Sheets"
    val subtitle = if (kind == BankKind.PYQS) {
        "NEB question banks with worked source material."
    } else {
        "All subjects classified by class and official NEB syllabus unit."
    }
    LaunchedEffect(kind, classDir, subject, unit) {
        if (kind == BankKind.FORMULAS) viewModel.open(kind, null, null, null)
        else viewModel.open(kind, classDir, subject, unit)
    }

    if (showDictionary) {
        com.ravikisan.platform.compose.ui.components.common.DictionaryBottomSheet(
            onDismiss = { showDictionary = false },
        )
    }

    Column(
        (if (embedded) Modifier.fillMaxWidth() else Modifier.fillMaxSize())
            .background(Color(0xFFF4F7FA)),
    ) {
        if (!embedded) {
            com.ravikisan.platform.compose.ui.components.common.LearnTealHeader(
                title = state.detailTitle ?: title,
                subtitle = if (state.detailTitle == null) subtitle else "Formula & Unit Detail",
                onOpenSearch = { query = "" },
                onOpenDictionary = { showDictionary = true },
            )
        }
        Column(
            Modifier
                .then(if (embedded) Modifier.fillMaxWidth() else Modifier.fillMaxSize())
                .padding(horizontal = if (embedded) 0.dp else 16.dp, vertical = 12.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
        when {
            !hasStudyLevel(state.access, StudyAccessLevel.PLUS) -> {
                if (state.access == StudyAccessLevel.GUEST) ProgressSignInCard("Sign in to continue", "Sign in to open this bank.", onSignIn)
                else ProgressLockedCard(title, "Choose a plan with access to continue.", onGoHome)
            }
            state.loading -> RnListCardSkeleton(count = 5)
            state.error != null -> ProgressErrorCard("Bank unavailable", state.error ?: "Unknown error") { viewModel.load(reset = true) }
            state.detailTitle != null -> {
                if (state.fromCache) ProgressOfflineBanner()
                val listMod = if (embedded) Modifier.fillMaxWidth().height(540.dp) else Modifier.fillMaxSize()
                LazyColumn(listMod, contentPadding = PaddingValues(bottom = 32.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    items(state.lines) { line ->
                        FormulaBankLine(line)
                    }
                    item { OutlinedButton(onClick = viewModel::closeDetail) { Text("Back to bank") } }
                }
            }
            kind == BankKind.FORMULAS -> {
                if (state.fromCache) ProgressOfflineBanner()
                val filteredRows = state.rows.filter { row ->
                    (selectedClass.isBlank() || row.classDir == selectedClass) &&
                        (selectedSubject.isBlank() || row.subject.equals(selectedSubject, ignoreCase = true)) &&
                        (
                            query.isBlank() ||
                                row.title.contains(query, true) ||
                                row.meta.contains(query, true) ||
                                row.subject.contains(query, true) ||
                                row.unit.contains(query, true)
                            )
                }
                val totalFormulas = filteredRows.sumOf { it.count }
                val grouped = linkedMapOf<Pair<String, String>, MutableList<BankRow>>()
                for (row in filteredRows) {
                    val key = row.classDir to row.subject
                    grouped.getOrPut(key) { mutableListOf() }.add(row)
                }
                OutlinedTextField(
                    value = query,
                    onValueChange = { query = it },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true,
                    shape = RoundedCornerShape(14.dp),
                    leadingIcon = {
                        Icon(Icons.Filled.Search, contentDescription = null, tint = Color(0xFF64748B), modifier = Modifier.size(20.dp))
                    },
                    placeholder = { Text("Search formulas, units, subjects…", color = Color(0xFF94A3B8)) },
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedContainerColor = Color.White,
                        unfocusedContainerColor = Color.White,
                        focusedBorderColor = Color(0xFF0B6B8A),
                        unfocusedBorderColor = Color(0xFFE2E8F0),
                    ),
                    trailingIcon = { if (query.isNotBlank()) TextButton(onClick = { query = "" }) { Text("Clear") } },
                )
                Row(
                    modifier = Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    FORMULA_CLASS_FILTERS.forEach { (value, label) ->
                        val active = selectedClass == value
                        Surface(
                            onClick = { selectedClass = value },
                            shape = CircleShape,
                            color = if (active) Color(0xFF0B6B8A) else Color.White,
                            border = BorderStroke(1.dp, if (active) Color(0xFF0B6B8A) else Color(0xFFE2E8F0)),
                        ) {
                            Text(
                                text = label,
                                fontSize = 12.sp,
                                fontWeight = FontWeight.SemiBold,
                                color = if (active) Color.White else Color(0xFF334155),
                                modifier = Modifier.padding(horizontal = 13.dp, vertical = 7.dp),
                            )
                        }
                    }
                }
                Row(
                    modifier = Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    FORMULA_SUBJECT_FILTERS.forEach { (value, label) ->
                        val active = selectedSubject.equals(value, ignoreCase = true)
                        Surface(
                            onClick = { selectedSubject = value },
                            shape = CircleShape,
                            color = if (active) Color(0xFF0B6B8A) else Color.White,
                            border = BorderStroke(1.dp, if (active) Color(0xFF0B6B8A) else Color(0xFFE2E8F0)),
                        ) {
                            Text(
                                text = label,
                                fontSize = 12.sp,
                                fontWeight = FontWeight.SemiBold,
                                color = if (active) Color.White else Color(0xFF334155),
                                modifier = Modifier.padding(horizontal = 13.dp, vertical = 7.dp),
                            )
                        }
                    }
                }
                Text(
                    "${filteredRows.size} units · $totalFormulas formulas",
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Medium,
                    color = Color(0xFF64748B),
                )
                val formulaListMod = if (embedded) Modifier.fillMaxWidth().height(540.dp) else Modifier.fillMaxSize()
                LazyColumn(formulaListMod, contentPadding = PaddingValues(bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    grouped.forEach { (groupKey, groupRows) ->
                        item(key = "header:${groupKey.first}:${groupKey.second}") {
                            Row(
                                modifier = Modifier.fillMaxWidth().padding(top = 8.dp, bottom = 2.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                Text(
                                    "${formatClassLabel(groupKey.first)} · ${formatSubjectLabel(groupKey.second)}",
                                    fontSize = 15.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = Color(0xFF0F172A),
                                )
                                Surface(
                                    shape = CircleShape,
                                    color = Color(0xFFE6F3F8),
                                ) {
                                    Text(
                                        "${groupRows.size} units",
                                        fontSize = 11.sp,
                                        fontWeight = FontWeight.Bold,
                                        color = Color(0xFF0B6B8A),
                                        modifier = Modifier.padding(horizontal = 9.dp, vertical = 3.dp),
                                    )
                                }
                            }
                        }
                        items(groupRows, key = { it.id }) { row ->
                            Surface(
                                onClick = { viewModel.openRow(row) },
                                modifier = Modifier.fillMaxWidth(),
                                shape = RoundedCornerShape(16.dp),
                                color = Color.White,
                                border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                            ) {
                                Row(
                                    modifier = Modifier.padding(horizontal = 16.dp, vertical = 14.dp),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically,
                                ) {
                                    Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(3.dp)) {
                                        Text(
                                            row.title,
                                            fontSize = 14.5.sp,
                                            fontWeight = FontWeight.SemiBold,
                                            color = Color(0xFF0F172A),
                                        )
                                        Text(
                                            "${row.count} formulas",
                                            fontSize = 12.sp,
                                            fontWeight = FontWeight.Medium,
                                            color = Color(0xFF0B6B8A),
                                        )
                                    }
                                    Text(
                                        "Open →",
                                        fontSize = 12.sp,
                                        fontWeight = FontWeight.Bold,
                                        color = Color(0xFF0B6B8A),
                                    )
                                }
                            }
                        }
                    }
                    if (filteredRows.isEmpty()) item {
                        Text(
                            if (state.rows.isEmpty()) "No formula sheets are available yet." else "No units match this filter.",
                            modifier = Modifier.padding(24.dp),
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                }
            }
            else -> {
                if (state.fromCache) ProgressOfflineBanner()
                val rows = state.rows.filter { query.isBlank() || it.title.contains(query, true) || it.meta.contains(query, true) }
                OutlinedTextField(
                    value = query,
                    onValueChange = { query = it },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true,
                    placeholder = { Text("Search banks") },
                    trailingIcon = { if (query.isNotBlank()) TextButton(onClick = { query = "" }) { Text("Clear") } },
                )
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("${rows.size} shown${if (state.nextCursor != null) " · more available" else ""}", style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    if (query.isNotBlank()) Text("Loaded entries only", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
                val formulaListMod = if (embedded) Modifier.fillMaxWidth().height(540.dp) else Modifier.fillMaxSize()
                LazyColumn(formulaListMod, contentPadding = PaddingValues(bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    items(rows, key = { it.id }) { row ->
                        Card(onClick = { viewModel.openRow(row) }, modifier = Modifier.fillMaxWidth(), shape = RnShapes.xl) {
                            Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(5.dp)) {
                                Text(row.title, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold)
                                Text(row.meta, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            }
                        }
                    }
                    item {
                        OutlinedButton(onClick = { viewModel.load() }, enabled = !state.loadingMore && state.nextCursor != null) {
                            Text(if (state.loadingMore) "Loading…" else "Load more")
                        }
                    }
                    if (rows.isEmpty()) item {
                        Text(
                            if (state.rows.isEmpty()) "No bank entries are available in this selection yet." else "No loaded entries match your search. Load more entries or try a different phrase.",
                            modifier = Modifier.padding(24.dp),
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                }
            }
        }
    }
}
}
