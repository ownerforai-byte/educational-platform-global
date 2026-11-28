package com.ravikisan.platform.compose.ui.screens.users

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.core.contract.UserSearchItemDto
import com.ravikisan.platform.compose.data.repository.ClusterEUsersRepository
import com.ravikisan.platform.compose.data.session.SessionStore
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

/**
 * /users — "Find students" (Wave 3 cluster E). Mirrors app/(app)/users/page.tsx:
 * a name/username search (≥2 chars) over the social read, each result linking to
 * the public profile. Member-gated.
 */
data class UsersUiState(
    val query: String = "",
    val results: List<UserSearchItemDto> = emptyList(),
    val loading: Boolean = false,
    val signedIn: Boolean = false,
    val error: String? = null,
    val searched: Boolean = false,
)

@HiltViewModel
class UsersViewModel @Inject constructor(
    private val repository: ClusterEUsersRepository,
    private val session: SessionStore,
) : ViewModel() {

    private val _state = MutableStateFlow(UsersUiState(signedIn = session.isSignedIn))
    val state: StateFlow<UsersUiState> = _state.asStateFlow()

    fun onQueryChange(value: String) {
        _state.value = _state.value.copy(query = value)
    }

    fun search() {
        val q = _state.value.query.trim()
        if (q.length < 2) {
            _state.value = _state.value.copy(error = "Enter at least 2 characters to search")
            return
        }
        if (!session.isSignedIn) {
            _state.value = _state.value.copy(signedIn = false, error = "Sign in to find students.")
            return
        }
        _state.value = _state.value.copy(loading = true, error = null, signedIn = true)
        viewModelScope.launch {
            repository.search(q).fold(
                onSuccess = { data ->
                    _state.value = _state.value.copy(loading = false, results = data.users, searched = true)
                },
                onFailure = { e ->
                    _state.value = _state.value.copy(loading = false, error = e.message ?: "Search failed", searched = true)
                },
            )
        }
    }

    companion object {
        /** frontend/lib/api/profile.ts profilePath. */
        fun profilePath(username: String?, id: String): String =
            if (!username.isNullOrBlank()) "/profile/$username" else "/profile/$id"
    }
}