package com.ravikisan.platform.compose.ui.screens.corpus

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Card
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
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
        if (hasStudyLevel(access, StudyAccessLevel.PLUS)) load(reset = true)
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
)

private fun MobileFormulaItemDto.toRow() = BankRow(
    id = id,
    title = title,
    meta = listOf(classDir, subject, unit).joinToString(" · ") + " · $formulaCount formulas",
)

@Composable
fun ManifestBankScreen(
    kind: BankKind,
    classDir: String? = null,
    subject: String? = null,
    unit: String? = null,
    onBack: () -> Unit = {},
    onSignIn: () -> Unit = {},
    onGoHome: () -> Unit = {},
    viewModel: ManifestBankViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsState()
    var query by remember { mutableStateOf("") }
    val title = if (kind == BankKind.PYQS) "Past Year Questions" else "Formula Sheets"
    val subtitle = if (kind == BankKind.PYQS) "NEB question banks with worked source material." else "Formula sheets by class, subject and syllabus unit."
    LaunchedEffect(kind, classDir, subject, unit) { viewModel.open(kind, classDir, subject, unit) }

    Column(Modifier.fillMaxSize().padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        TextButton(onClick = onBack) { Text("Back") }
        Text(state.detailTitle ?: title, style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
        if (state.detailTitle == null) Text(subtitle, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
        when {
            !hasStudyLevel(state.access, StudyAccessLevel.PLUS) -> {
                if (state.access == StudyAccessLevel.GUEST) ProgressSignInCard("Sign in to continue", "Available to Plus members and above.", onSignIn)
                else ProgressLockedCard(title, "Plus", "Choose a plan with access to continue.", onGoHome)
            }
            state.loading -> CircularProgressIndicator()
            state.error != null -> ProgressErrorCard("Bank unavailable", state.error ?: "Unknown error") { viewModel.load(reset = true) }
            state.detailTitle != null -> {
                if (state.fromCache) ProgressOfflineBanner()
                LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(bottom = 32.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
                    items(state.lines) { line -> MathText(line, modifier = Modifier.fillMaxWidth()) }
                    item { OutlinedButton(onClick = viewModel::closeDetail) { Text("Back to bank") } }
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
                LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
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
