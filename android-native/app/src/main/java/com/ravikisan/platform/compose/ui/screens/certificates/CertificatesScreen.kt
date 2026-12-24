package com.ravikisan.platform.compose.ui.screens.certificates

import com.ravikisan.platform.compose.ui.components.common.RnListCardSkeleton
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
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
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material.icons.Icons
import com.ravikisan.platform.compose.ui.icons.Award
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.MenuBook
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
import com.ravikisan.platform.compose.ui.theme.RnAccent
import com.ravikisan.platform.compose.ui.theme.RnShapes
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

/**
 * Web summary-strip tile: `rounded-2xl border p-4` — amber-bordered for the
 * earned tile, plain border for the other two, uppercase label + icon.
 */
@Composable
private fun SummaryCard(label: String, value: String, detail: String, amber: Boolean = false) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RnShapes.xl,
        colors = if (amber) CardDefaults.cardColors(containerColor = RnAccent.amber.copy(alpha = 0.06f)) else CardDefaults.cardColors(),
        border = if (amber) BorderStroke(1.dp, RnAccent.amber.copy(alpha = 0.3f)) else null,
    ) {
        Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(3.dp)) {
            Text(label.uppercase(), style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.SemiBold, color = MaterialTheme.colorScheme.onSurfaceVariant)
            Text(value, style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Black)
            Text(detail, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
    }
}

/**
 * Web UnitRow: bordered rounded-xl row — state icon (award / book / lock),
 * unit title + "N/M topics", and a status pill on the right (Certified amber,
 * N% sky, Locked muted). The web row carries no progress bar.
 */
@Composable
private fun UnitCertificateRow(unit: UnitCert, onClick: () -> Unit) {
    val stateColor = when (unit.state) {
        UnitCertState.EARNED -> RnAccent.amber
        UnitCertState.IN_PROGRESS -> RnAccent.sky
        UnitCertState.LOCKED -> MaterialTheme.colorScheme.onSurfaceVariant
    }
    Row(
        Modifier.fillMaxWidth()
            .clip(RnShapes.lg)
            .clickable(onClick = onClick)
            .border(1.dp, MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.6f), RnShapes.lg)
            .padding(horizontal = 12.dp, vertical = 10.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        Icon(
            imageVector = when (unit.state) {
                UnitCertState.EARNED -> Icons.Filled.Award
                UnitCertState.IN_PROGRESS -> Icons.Filled.MenuBook
                UnitCertState.LOCKED -> Icons.Filled.Lock
            },
            contentDescription = null,
            tint = stateColor,
            modifier = Modifier.size(16.dp),
        )
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text(unit.title, style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.SemiBold, maxLines = 1)
            Text(
                "${unit.completed}/${unit.total} topics",
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
        Box(
            Modifier
                .clip(RoundedCornerShape(percent = 50))
                .background(stateColor.copy(alpha = 0.15f))
                .padding(horizontal = 8.dp, vertical = 2.dp),
        ) {
            Text(
                when (unit.state) {
                    UnitCertState.EARNED -> "CERTIFIED"
                    UnitCertState.IN_PROGRESS -> "${unit.percent}%"
                    UnitCertState.LOCKED -> "LOCKED"
                },
                style = MaterialTheme.typography.labelSmall,
                fontWeight = FontWeight.Bold,
                color = stateColor,
            )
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
        Column {
            // Web section header: divider below, bar (w-24) + percent on the right.
            Row(
                Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 12.dp),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(3.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text(subject.subjectName, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                        if (subject.mastered) {
                            Box(
                                Modifier
                                    .clip(RoundedCornerShape(percent = 50))
                                    .background(RnAccent.amber.copy(alpha = 0.15f))
                                    .padding(horizontal = 8.dp, vertical = 2.dp),
                            ) {
                                Text("SUBJECT CERTIFIED", style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold, color = RnAccent.amber)
                            }
                        }
                    }
                    Text(
                        "${subject.className} · ${subject.certifiedUnits}/${subject.units.size} units certified",
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
                Box(Modifier.width(96.dp)) {
                    ProgressMiniBar(percent, Modifier.fillMaxWidth())
                }
                Text("$percent%", style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.SemiBold)
            }
            HorizontalDivider()
            Column(Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                for (unit in subject.units) UnitCertificateRow(unit, onOpenSubject)
            }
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
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically) {
                Box(
                    Modifier
                        .size(38.dp)
                        .clip(RoundedCornerShape(12.dp))
                        .background(MaterialTheme.colorScheme.primary.copy(alpha = 0.12f)),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(Icons.Filled.Award, contentDescription = null, tint = MaterialTheme.colorScheme.primary, modifier = Modifier.size(19.dp))
                }
                Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                    Text("Certificates", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                    Text(
                        "Earn a certificate for each unit you complete. Finish all units in a subject to unlock the subject completion certificate.",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }
        }
        when {
            state.needsSignIn -> item {
                ProgressSignInCard(
                    "Sign in to earn certificates",
                    "Certificates are derived from your completed topics.",
                    onSignIn,
                )
            }
            !hasStudyLevel(state.access, StudyAccessLevel.PLUS) -> item {
                ProgressLockedCard("Certificates", "Certificates will be added soon for Plus members. Track and display your subject certificates.", onGoHome)
            }
            else -> {
                if (state.fromCache) item { ProgressOfflineBanner() }
                state.error?.let { item { ProgressErrorCard("Certificates could not load", it, viewModel::refresh) } }
                if (state.loading) item { RnListCardSkeleton(count = 3) }
                if (!state.loading && state.error == null) {
                    item {
                        Row(
                            Modifier
                                .fillMaxWidth()
                                .height(androidx.compose.foundation.layout.IntrinsicSize.Max),
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                        ) {
                            SummaryCard("Certificates earned", "${stats.earned}", "${stats.unitCerts} unit · ${stats.subjectCerts} subject", amber = true)
                            SummaryCard("Units certified", "${stats.unitCerts} / ${stats.totalUnits}", "Finish every topic")
                            SummaryCard("Syllabus complete", "${stats.percent}%", "${stats.completedTopics} of ${stats.totalTopics} topics")
                        }
                    }
                    item {
                        Row(
                            Modifier
                                .fillMaxWidth()
                                .horizontalScroll(androidx.compose.foundation.rememberScrollState()),
                            horizontalArrangement = Arrangement.spacedBy(6.dp),
                        ) {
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
                            Row(
                                Modifier
                                    .fillMaxWidth()
                                    .horizontalScroll(androidx.compose.foundation.rememberScrollState()),
                                horizontalArrangement = Arrangement.spacedBy(6.dp),
                            ) {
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
                                Column(Modifier.fillMaxWidth().padding(24.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                    Icon(Icons.Filled.Award, contentDescription = null, tint = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.size(32.dp))
                                    Text("Nothing here yet", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                                    Text(
                                        if (stats.totalTopics == 0) "Complete units in your subjects to earn your first certificate."
                                        else "No certificates match these filters yet — try All, or keep studying.",
                                        style = MaterialTheme.typography.bodySmall,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                                    )
                                }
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
