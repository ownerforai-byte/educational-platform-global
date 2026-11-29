package com.ravikisan.platform.compose.ui.screens.pyqs

import androidx.lifecycle.ViewModel
import com.ravikisan.platform.compose.ui.screens.pyqs.local.MobilePyqs
import com.ravikisan.platform.compose.ui.screens.pyqs.local.PyqBankSource
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import javax.inject.Inject

/**
 * PYQs ViewModel — synchronous over an injectable [PyqBankSource].
 * Production binds [MobilePyqBankSource] (real API, plus-tier gated via
 * the backend); tests pass [FakePyqBank] through the explicit-source
 * constructor.
 *
 * Parity note: the website gates /pyqs at `minLevel: "plus"`
 * (frontend/lib/core/navigation.ts). Tier enforcement is in the data
 * layer ([MobileBankRepository] passes the session token; the backend
 * returns null/403 for unauthenticated or below-plus callers) — the UI
 * renders whatever the source authorizes, and never invents a gate.
 */
data class PyqsHubUiState(
    val subjects: List<PyqSubjectSummary> = emptyList(),
)

data class PyqSubjectUiState(
    val loading: Boolean = false,
    val classSlug: String = "",
    val subjectSlug: String = "",
    val subjectName: String = "",
    val bank: SubjectPyqBank? = null,
)

@HiltViewModel
class PyqsViewModel @Inject constructor(
    @MobilePyqs private val source: PyqBankSource,
) : ViewModel() {

    private val _hub = MutableStateFlow(PyqsHubUiState())
    val hub: StateFlow<PyqsHubUiState> = _hub.asStateFlow()

    private val _subject = MutableStateFlow(PyqSubjectUiState())
    val subject: StateFlow<PyqSubjectUiState> = _subject.asStateFlow()

    init {
        _hub.value = PyqsHubUiState(subjects = source.subjects())
    }

    /** Called on navigation into `pyq/{classSlug}/{subjectSlug}`. */
    fun openSubject(classSlug: String, subjectSlug: String) {
        if (_subject.value.classSlug == classSlug && _subject.value.subjectSlug == subjectSlug) return
        _subject.value = PyqSubjectUiState(
            loading = true,
            classSlug = classSlug,
            subjectSlug = subjectSlug,
            subjectName = subjectSlug.replaceFirstChar { it.uppercase() },
        )
        val bank = source.bank(classSlug, subjectSlug)
        _subject.value = if (bank == null) {
            // Honest empty state — no invented content (same rule as the reader).
            PyqSubjectUiState(
                classSlug = classSlug,
                subjectSlug = subjectSlug,
                subjectName = subjectSlug.replaceFirstChar { it.uppercase() },
            )
        } else {
            PyqSubjectUiState(
                classSlug = classSlug,
                subjectSlug = subjectSlug,
                subjectName = subjectSlug.replaceFirstChar { it.uppercase() },
                bank = bank,
            )
        }
    }

    fun closeSubject() {
        _subject.value = PyqSubjectUiState()
    }
}
