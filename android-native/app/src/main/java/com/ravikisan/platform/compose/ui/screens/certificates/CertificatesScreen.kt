package com.ravikisan.platform.compose.ui.screens.certificates

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Card
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.data.repository.ProgressRepository
import com.ravikisan.platform.compose.data.session.SessionStore
import com.ravikisan.platform.compose.ui.screens.certificates.local.CertStats
import com.ravikisan.platform.compose.ui.screens.certificates.local.SubjectCert
import com.ravikisan.platform.compose.ui.screens.certificates.local.UnitCert
import com.ravikisan.platform.compose.ui.screens.certificates.local.UnitCertState
import com.ravikisan.platform.compose.ui.screens.certificates.local.buildSubjectCerts
import com.ravikisan.platform.compose.ui.screens.certificates.local.certStats
import com.ravikisan.platform.compose.ui.screens.progress.ProgressChip
import com.ravikisan.platform.compose.ui.screens.progress.ProgressErrorCard
import com.ravikisan.platform.compose.ui.screens.progress.ProgressHeader
import com.ravikisan.platform.compose.ui.screens.progress.ProgressLockedCard
import com.ravikisan.platform.compose.ui.screens.progress.ProgressMiniBar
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

enum class CertificateFilter { ALL, EARNED, IN_PROGRESS, LOCKED }

data class CertificatesUiState(
    val access: StudyAccessLevel = StudyAccessLevel.GUEST,
    val loading: Boolean = true,
    val fromCache: Boolean = false,
    val needsSignIn: Boolean = false,
    val error: String? = null,
    val subjects: List<SubjectCert> = emptyList(),
    val filter: CertificateFilter = CertificateFilter.ALL,
    val subjectKey: String = "all",
)

@HiltViewModel
class CertificatesViewModel @Inject constructor(
    private val repository: ProgressRepository,
    private val session: SessionStore,
) : ViewModel() {
    private val _state = MutableStateFlow(CertificatesUiState())
    val state: StateFlow<CertificatesUiState> = _state.asStateFlow()

    init {
        val access = studyAccessLevelFor(session.getUser())
        _state.value = _state.value.copy(access = access, loading = hasStudyLevel(access, StudyAccessLevel.PLUS))
        if (hasStudyLevel(access, StudyAccessLevel.PLUS)) refresh()
    }

    fun refresh() {
        viewModelScope.launch {
            _state.value = _state.value.copy(loading = true, error = null, needsSignIn = false)
            when (val result = repository.loadProgress()) {
                is ProgressRepository.Result.Unavailable -> {
                    val signIn = result.message == ProgressRepository.SIGN_IN_JOURNEY
                    _state.value = _state.value.copy(
                        loading = false,
                        needsSignIn = signIn,
                        error = if (signIn) null else result.message,
                    )
                }
                is ProgressRepository.Result.Fresh -> apply(result.payload as ProgressRepository.Payload.Progress, false)
                is ProgressRepository.Result.Cached -> apply(result.payload as ProgressRepository.Payload.Progress, true)
            }
        }
    }

    private fun apply(payload: ProgressRepository.Payload.Progress, fromCache: Boolean) {
        _state.value = _state.value.copy(
            loading = false,
            fromCache = fromCache,
            subjects = buildSubjectCerts(payload.entries, payload.names),
        )
    }

    fun setFilter(filter: CertificateFilter) {
        _state.value = _state.value.copy(filter = filter)
    }

    fun setSubject(key: String) {
        _state.value = _state.value.copy(subjectKey = key)
    }

    fun visibleSubjects(): List<SubjectCert> = _state.value.let { state ->
        state.subjects
            .filter { state.subjectKey == "all" || it.key == state.subjectKey }
            .map { subject ->
                subject.copy(units = subject.units.filter { state.filter == CertificateFilter.ALL || it.state.name == state.filter.name })
            }
            .filter { it.units.isNotEmpty() }
    }
}

@Composable
private fun SummaryCard(label: String, value: String, detail: String) {
    Card(modifier = Modifier.fillMaxWidth()) {
        Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(3.dp)) {
            Text(label, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            Text(value, style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Black)
            Text(detail, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
    }
}

@Composable
private fun UnitCertificateRow(unit: UnitCert, onClick: () -> Unit) {
    val earned = unit.state == UnitCertState.EARNED
    Row(
        Modifier.fillMaxWidth()
            .clip(RoundedCornerShape(12.dp))
            .clickable(onClick = onClick)
            .padding(12.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(unit.title, style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.SemiBold)
            Text(
                "${unit.completed}/${unit.total} topics · ${when (unit.state) {
                    UnitCertState.EARNED -> "Certified"
                    UnitCertState.IN_PROGRESS -> "${unit.percent}% complete"
                    UnitCertState.LOCKED -> "Not started"
                }}",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            ProgressMiniBar(unit.percent, Modifier.fillMaxWidth())
        }
    }
}

@Composable
private fun SubjectCertificateSection(
    subject: SubjectCert,
    onOpenSubject: () -> Unit,
) {
    val percent = if (subject.totalTopics > 0) {
        Math.round(subject.completedTopics * 100.0 / subject.totalTopics).toInt()
    } else 0
    Card(modifier = Modifier.fillMaxWidth()) {
        Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(3.dp)) {
                    Text(subject.subjectName, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                    Text(
                        "${subject.className} · ${subject.certifiedUnits}/${subject.units.size} units certified" +
                            if (subject.mastered) " · Subject certified" else "",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
                Text("$percent%", style = MaterialTheme.typography.labelLarge, fontWeight = FontWeight.SemiBold)
            }
            ProgressMiniBar(percent, Modifier.fillMaxWidth())
            for (unit in subject.units) UnitCertificateRow(unit, onOpenSubject)
        }
    }
}

@Composable
fun CertificatesScreen(
    onSignIn: () -> Unit = {},
    onGoHome: () -> Unit = {},
    onOpenSubject: (classSlug: String, subjectSlug: String) -> Unit = { _, _ -> },
    viewModel: CertificatesViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsState()
    val stats: CertStats = certStats(state.subjects)
    LazyColumn(
        modifier = Modifier.fillMaxSize().padding(horizontal = 16.dp),
        contentPadding = PaddingValues(vertical = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item { ProgressHeader("Certificates", "Finish every topic in a unit to certify it; certify every unit to master a subject.") }
        when {
            state.needsSignIn -> item {
                ProgressSignInCard(
                    "Sign in to earn certificates",
                    "Certificates are derived from your completed topics.",
                    onSignIn,
                )
            }
            !hasStudyLevel(state.access, StudyAccessLevel.PLUS) -> item {
                ProgressLockedCard("Certificates", "Plus", "Upgrade to track and display your subject certificates.", onGoHome)
            }
            else -> {
                if (state.fromCache) item { ProgressOfflineBanner() }
                state.error?.let { item { ProgressErrorCard("Certificates could not load", it, viewModel::refresh) } }
                if (state.loading) item { CircularProgressIndicator(Modifier.padding(16.dp)) }
                if (!state.loading && state.error == null) {
                    item {
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            SummaryCard("Earned", stats.earned.toString(), "${stats.unitCerts} unit · ${stats.subjectCerts} subject")
                            SummaryCard("Units", "${stats.unitCerts}/${stats.totalUnits}", "Finish every topic")
                            SummaryCard("Syllabus", "${stats.percent}%", "${stats.completedTopics}/${stats.totalTopics} topics")
                        }
                    }
                    item {
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            CertificateFilter.entries.forEach { filter ->
                                ProgressChip(
                                    when (filter) {
                                        CertificateFilter.ALL -> "All"
                                        CertificateFilter.EARNED -> "Certified"
                                        CertificateFilter.IN_PROGRESS -> "In progress"
                                        CertificateFilter.LOCKED -> "Not started"
                                    },
                                    state.filter == filter,
                                ) { viewModel.setFilter(filter) }
                            }
                        }
                    }
                    if (state.subjects.size > 1) {
                        item {
                            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                ProgressChip("All subjects", state.subjectKey == "all") { viewModel.setSubject("all") }
                                state.subjects.forEach { subject ->
                                    ProgressChip(subject.subjectName, state.subjectKey == subject.key) {
                                        viewModel.setSubject(subject.key)
                                    }
                                }
                            }
                        }
                    }
                    val visible = viewModel.visibleSubjects()
                    if (visible.isEmpty()) {
                        item {
                            Card(modifier = Modifier.fillMaxWidth()) {
                                Text(
                                    if (stats.totalTopics == 0) "Complete units in your subjects to earn your first certificate."
                                    else "No certificates match these filters yet — try All, or keep studying.",
                                    Modifier.padding(24.dp),
                                    style = MaterialTheme.typography.bodyMedium,
                                )
                            }
                        }
                    }
                    items(visible, key = { it.key }) { subject ->
                        SubjectCertificateSection(subject) {
                            onOpenSubject(subject.classSlug, subject.subjectSlug)
                        }
                    }
                }
            }
        }
    }
}
