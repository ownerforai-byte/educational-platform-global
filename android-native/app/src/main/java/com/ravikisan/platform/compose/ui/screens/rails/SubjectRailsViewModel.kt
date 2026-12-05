package com.ravikisan.platform.compose.ui.screens.rails

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.Job
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

/** One rail's UI state on the home surface. */
data class SubjectRailState(
    val subject: RailSubject,
    val slides: List<RailSlide> = emptyList(),
    val loading: Boolean = false,
    val error: String? = null,
    val fromCache: Boolean = false,
)

/**
 * Home rails state: six independent rails, each loaded from its Home
 * shortlist ([RailsCatalog.homePathsFor]). A rail with no ready cards shows
 * its empty state instead of failing the whole section, exactly like the
 * website (a subject whose canonical cards are still unwritten simply has
 * nothing to stream).
 */
@HiltViewModel
class SubjectRailsViewModel @Inject constructor(
    private val repository: RailsRepository,
) : ViewModel() {

    private val _rails = MutableStateFlow(
        RailSubjects.ALL.map { SubjectRailState(subject = it) },
    )
    val rails: StateFlow<List<SubjectRailState>> = _rails.asStateFlow()
    private var refreshJob: Job? = null

    init {
        refresh()
    }

    /** Reload all six rails (retry / pull-to-refresh). */
    fun refresh() {
        if (refreshJob?.isActive == true) return
        _rails.value = _rails.value.map { it.copy(loading = true, error = null) }
        refreshJob = viewModelScope.launch {
            for (state in _rails.value) {
                val load = repository.loadHomeRail(state.subject.slug)
                _rails.value = _rails.value.map { current ->
                    if (current.subject.slug != state.subject.slug) {
                        current
                    } else {
                        current.copy(
                            slides = load.slides,
                            loading = false,
                            fromCache = load.fromCache,
                            error = if (load.slides.isEmpty() && load.unavailable > 0) {
                                "Couldn't reach the server"
                            } else {
                                null
                            },
                        )
                    }
                }
            }
        }
    }
}
