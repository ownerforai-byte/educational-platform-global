package com.ravikisan.platform.compose.ui.screens.auth

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.core.contract.UserDto
import com.ravikisan.platform.compose.data.api.AuthRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

/** State for the auth screens. UI (Agent 4-owned screens render it; this VM is Agent 3). */
data class AuthUiState(
    val loading: Boolean = false,
    val error: String? = null,
    val info: String? = null,
    val signedInUser: UserDto? = null,
    val pendingEmailConfirmation: Boolean = false,
    /** Reset email accepted by the server (forgot-password confirmation). */
    val resetEmailSent: Boolean = false,
    /** New password accepted (reset-password confirmation). */
    val passwordUpdated: Boolean = false,
)

@HiltViewModel
class AuthViewModel @Inject constructor(
    private val repository: AuthRepository,
) : ViewModel() {

    private val _state = MutableStateFlow(AuthUiState())
    val state: StateFlow<AuthUiState> = _state.asStateFlow()

    fun login(email: String, password: String) = submit {
        repository.login(email, password)
    }

    fun googleSignIn(idToken: String, referralCode: String? = null) = submit {
        repository.googleLogin(idToken, referralCode)
    }

    fun googleFirebaseTokenSignIn(firebaseIdToken: String, referralCode: String? = null) = submit {
        repository.loginWithFirebaseIdToken(firebaseIdToken, referralCode)
    }

    fun signup(
        fullName: String,
        email: String,
        password: String,
        referralCode: String? = null,
        username: String? = null,
    ) = submit {
        repository.signup(fullName, email, password, referralCode, username)
    }

    fun requestPasswordReset(email: String) {
        if (_state.value.loading) return
        _state.value = _state.value.copy(loading = true, error = null, info = null, resetEmailSent = false)
        viewModelScope.launch {
            when (val result = repository.forgotPassword(email)) {
                is AuthRepository.Result.Success ->
                    _state.value = _state.value.copy(loading = false, resetEmailSent = true)
                is AuthRepository.Result.Failure ->
                    _state.value = _state.value.copy(loading = false, error = result.message)
            }
        }
    }

    fun updatePassword(password: String, code: String?, oobCode: String?) {
        if (_state.value.loading) return
        _state.value = _state.value.copy(loading = true, error = null, info = null, passwordUpdated = false)
        viewModelScope.launch {
            when (val result = repository.resetPassword(password, code, oobCode)) {
                is AuthRepository.Result.Success ->
                    _state.value = _state.value.copy(loading = false, passwordUpdated = true)
                is AuthRepository.Result.Failure ->
                    _state.value = _state.value.copy(loading = false, error = result.message)
            }
        }
    }

    /** Re-validate a stored session on app start (wipes dead tokens). */
    fun refreshSession() {
        if (_state.value.loading) return
        _state.value = _state.value.copy(loading = true, error = null)
        viewModelScope.launch {
            when (val result = repository.refreshMe()) {
                is AuthRepository.Result.Success ->
                    _state.value = AuthUiState(signedInUser = result.user)
                is AuthRepository.Result.Failure ->
                    _state.value = AuthUiState(error = result.message)
            }
        }
    }

    fun signOut() {
        repository.signOut()
        _state.value = AuthUiState()
    }

    fun clearError() {
        _state.value = _state.value.copy(error = null, info = null)
    }

    /** Back from the sent/updated confirmation to the empty form. */
    fun resetRecoveryState() {
        _state.value = _state.value.copy(
            error = null,
            info = null,
            resetEmailSent = false,
            passwordUpdated = false,
        )
    }

    private fun submit(block: suspend () -> AuthRepository.Result) {
        if (_state.value.loading) return
        _state.value = _state.value.copy(
            loading = true,
            error = null,
            info = null,
            pendingEmailConfirmation = false,
        )
        viewModelScope.launch {
            when (val result = block()) {
                is AuthRepository.Result.Success ->
                    _state.value = AuthUiState(
                        signedInUser = result.user,
                        info = result.message,
                        pendingEmailConfirmation = result.pendingEmailConfirmation,
                    )
                is AuthRepository.Result.Failure ->
                    _state.value = _state.value.copy(loading = false, error = result.message)
            }
        }
    }
}
