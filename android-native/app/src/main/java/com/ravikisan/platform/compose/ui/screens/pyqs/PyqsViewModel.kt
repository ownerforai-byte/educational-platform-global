package com.ravikisan.platform.compose.ui.screens.pyqs

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.data.session.SessionStore
import com.ravikisan.platform.compose.ui.screens.pyqs.local.MobilePyqs
import com.ravikisan.platform.compose.ui.screens.pyqs.local.PyqBankSource
import com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel
import com.ravikisan.platform.compose.ui.screens.study.hasStudyLevel
import com.ravikisan.platform.compose.ui.screens.study.studyAccessLevelFor
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Job
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

data class PyqsHubUiState(
    val access: StudyAccessLevel = StudyAccessLevel.GUEST,
    val loading: Boolean = false,
    val error: String? = null,
    val subjects: List<PyqSubjectSummary> = emptyList(),
)

data class PyqSubjectUiState(
    val access: StudyAccessLevel = StudyAccessLevel.GUEST,
    val loading: Boolean = false,
    val error: String? = null,
    val classSlug: String = "",
    val subjectSlug: String = "",
    val subjectName: String = "",
    val bank: SubjectPyqBank? = null,
)

@HiltViewModel
class PyqsViewModel @Inject constructor(
    @MobilePyqs private val source: PyqBankSource,
    private val session: SessionStore,
) : ViewModel() {

    private val _hub = MutableStateFlow(PyqsHubUiState())
    val hub: StateFlow<PyqsHubUiState> = _hub.asStateFlow()

    private val _subject = MutableStateFlow(PyqSubjectUiState())
    val subject: StateFlow<PyqSubjectUiState> = _subject.asStateFlow()

    private var hubJob: Job? = null
    private var subjectJob: Job? = null

    fun openHub() {
        val access = studyAccessLevelFor(session.getUser())
        if (!hasStudyLevel(access, StudyAccessLevel.PLUS)) {
            hubJob?.cancel()
            _hub.value = PyqsHubUiState(access = access)
            return
        }
        if (_hub.value.loading) return
        hubJob?.cancel()
        _hub.value = _hub.value.copy(access = access, loading = true, error = null)
        hubJob = viewModelScope.launch {
            try {
                val subjects = source.subjects().sortedWith(
                    compareByDescending<PyqSubjectSummary> { it.questionCount }
                        .thenByDescending { it.yearCount }
                        .thenBy { it.subjectName },
                )
                _hub.value = _hub.value.copy(loading = false, subjects = subjects)
            } catch (cancelled: CancellationException) {
                throw cancelled
            } catch (error: Exception) {
                _hub.value = _hub.value.copy(
                    loading = false,
                    error = error.message ?: "Unable to load the PYQ bank.",
                )
            }
        }
    }

    fun openSubject(classSlug: String, subjectSlug: String) {
        val access = studyAccessLevelFor(session.getUser())
        val subjectName = subjectSlug.replaceFirstChar { it.uppercase() }
        if (!hasStudyLevel(access, StudyAccessLevel.PLUS)) {
            subjectJob?.cancel()
            _subject.value = PyqSubjectUiState(
                access = access,
                classSlug = classSlug,
                subjectSlug = subjectSlug,
                subjectName = subjectName,
            )
            return
        }
        val current = _subject.value
        if (current.classSlug == classSlug && current.subjectSlug == subjectSlug &&
            (current.loading || current.bank != null || current.error != null)
        ) {
            return
        }
        subjectJob?.cancel()
        _subject.value = PyqSubjectUiState(
            access = access,
            loading = true,
            classSlug = classSlug,
            subjectSlug = subjectSlug,
            subjectName = subjectName,
        )
        subjectJob = viewModelScope.launch {
            try {
                val bank = source.bank(classSlug, subjectSlug)
                _subject.value = _subject.value.copy(loading = false, bank = bank)
            } catch (cancelled: CancellationException) {
                throw cancelled
            } catch (error: Exception) {
                _subject.value = _subject.value.copy(
                    loading = false,
                    error = error.message ?: "Unable to load this subject bank.",
                )
            }
        }
    }

    fun closeSubject() {
        subjectJob?.cancel()
        _subject.value = PyqSubjectUiState()
    }

    override fun onCleared() {
        hubJob?.cancel()
        subjectJob?.cancel()
        super.onCleared()
    }
}
