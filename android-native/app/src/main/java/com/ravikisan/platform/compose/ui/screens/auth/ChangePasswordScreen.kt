package com.ravikisan.platform.compose.ui.screens.auth

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Info
import androidx.compose.material.icons.filled.Visibility
import androidx.compose.material.icons.filled.VisibilityOff
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewModelScope
import com.google.firebase.auth.FirebaseAuthException
import com.ravikisan.platform.compose.data.auth.FirebaseAuthBridge
import com.ravikisan.platform.compose.data.session.SessionStore
import com.ravikisan.platform.compose.ui.theme.RnAccent
import dagger.hilt.android.lifecycle.HiltViewModel
import javax.inject.Inject
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

data class ChangePasswordState(
    val saving: Boolean = false,
    val done: Boolean = false,
    val error: String? = null,
    val sendingReset: Boolean = false,
    val resetSentTo: String? = null,
    val userEmail: String? = null,
    val isSignedIn: Boolean = true,
    val hasPasswordProvider: Boolean = true,
)

/**
 * Changes the signed-in user's password through the Firebase SDK (the app holds
 * the session): re-authenticates with the current password, updates it, and
 * rotates the stored API bearer token. Google-only accounts and forgotten
 * passwords are guided to send a Firebase password setup/reset email.
 */
@HiltViewModel
class ChangePasswordViewModel private constructor(
    private val firebaseAuth: FirebaseAuthBridge,
    private val sessionStore: SessionStore,
    private val overrideScope: CoroutineScope?,
) : ViewModel() {

    @Inject
    constructor(
        firebaseAuth: FirebaseAuthBridge,
        sessionStore: SessionStore,
    ) : this(firebaseAuth, sessionStore, null)

    /** Test constructor: injectable scope for pure JVM unit tests. */
    internal constructor(
        firebaseAuth: FirebaseAuthBridge,
        sessionStore: SessionStore,
        scope: CoroutineScope,
        @Suppress("UNUSED_PARAMETER") testMarker: Unit = Unit,
    ) : this(firebaseAuth, sessionStore, scope)

    private val workScope: CoroutineScope
        get() = overrideScope ?: viewModelScope

    private val _state = MutableStateFlow(
        ChangePasswordState(
            userEmail = sessionStore.getUser()?.email,
            isSignedIn = sessionStore.isSignedIn,
            hasPasswordProvider = firebaseAuth.hasPasswordProvider(),
        ),
    )
    val state: StateFlow<ChangePasswordState> = _state.asStateFlow()

    fun change(current: String, new: String) {
        if (_state.value.saving) return
        if (!_state.value.isSignedIn) {
            _state.update { it.copy(error = "Please sign in first.") }
            return
        }
        if (new.length < 8) {
            _state.update { it.copy(error = "New password must be at least 8 characters.") }
            return
        }
        _state.update { it.copy(saving = true, error = null, resetSentTo = null) }
        workScope.launch {
            runCatching {
                firebaseAuth.changePassword(
                    currentPassword = current,
                    newPassword = new,
                    emailFallback = sessionStore.getUser()?.email,
                )
            }.onSuccess { freshToken ->
                if (!freshToken.isNullOrBlank()) {
                    sessionStore.setAccessToken(freshToken)
                }
                _state.update { it.copy(saving = false, done = true) }
            }.onFailure { err ->
                _state.update {
                    it.copy(
                        saving = false,
                        hasPasswordProvider = if (err.message == "NO_PASSWORD_PROVIDER") false else it.hasPasswordProvider,
                        error = mapChangePasswordError(err),
                    )
                }
            }
        }
    }

    fun sendResetEmail() {
        if (_state.value.sendingReset) return
        val email = sessionStore.getUser()?.email?.trim()
        if (email.isNullOrBlank()) {
            _state.update { it.copy(error = "No email address found for this account.") }
            return
        }
        _state.update { it.copy(sendingReset = true, error = null, resetSentTo = null) }
        workScope.launch {
            runCatching { firebaseAuth.sendPasswordResetEmail(email) }
                .onSuccess {
                    _state.update { it.copy(sendingReset = false, resetSentTo = email) }
                }
                .onFailure { err ->
                    _state.update {
                        it.copy(
                            sendingReset = false,
                            error = err.message?.takeIf { m -> m.isNotBlank() }
                                ?: "Could not send password reset email. Please try again.",
                        )
                    }
                }
        }
    }

    private fun mapChangePasswordError(err: Throwable): String {
        val code = (err as? FirebaseAuthException)?.errorCode.orEmpty()
        val message = err.message.orEmpty()
        return when {
            message == "NO_PASSWORD_PROVIDER" ->
                "This account uses Google Sign-In and has no password yet. Tap 'Send password setup email' below to create one."
            code in setOf("ERROR_WRONG_PASSWORD", "ERROR_INVALID_CREDENTIAL") ||
                "wrong-password" in message ||
                "INVALID_LOGIN_CREDENTIALS" in message ||
                message.contains("supplied auth credential is incorrect", ignoreCase = true) ->
                "Current password is incorrect."
            code == "ERROR_WEAK_PASSWORD" || "weak-password" in message ->
                "New password is too weak. Use at least 8 characters with letters and numbers."
            code == "ERROR_REQUIRES_RECENT_LOGIN" || "requires-recent-login" in message ->
                "Please sign out and sign in again, then retry."
            code == "ERROR_TOO_MANY_REQUESTS" ->
                "Too many attempts. Please wait a few minutes and try again."
            message.isBlank() ->
                "Could not change the password."
            else -> message
        }
    }
}

/** Change password, reached from Settings. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ChangePasswordScreen(
    onBack: () -> Unit,
    viewModel: ChangePasswordViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    var current by remember { mutableStateOf("") }
    var next by remember { mutableStateOf("") }
    var confirm by remember { mutableStateOf("") }
    var showCurrent by remember { mutableStateOf(false) }
    var showNext by remember { mutableStateOf(false) }
    var showConfirm by remember { mutableStateOf(false) }
    val mismatch = confirm.isNotEmpty() && next != confirm
    val canSubmit = state.isSignedIn && state.hasPasswordProvider &&
        current.isNotEmpty() && next.length >= 8 && next == confirm && !state.saving

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("Change password") },
                navigationIcon = {
                    IconButton(onClick = onBack) { Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back") }
                },
            )
        },
    ) { padding ->
        Column(
            Modifier
                .fillMaxSize()
                .padding(padding)
                .verticalScroll(rememberScrollState())
                .padding(20.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            if (!state.isSignedIn) {
                Text(
                    "Please sign in to change your password.",
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
                Button(onClick = onBack, modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(12.dp)) {
                    Text("Go back")
                }
            } else if (state.done) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Icon(Icons.Filled.CheckCircle, contentDescription = null, tint = RnAccent.emerald)
                    Text("Your password has been changed.", fontWeight = FontWeight.SemiBold)
                }
                Text(
                    "Use the new password the next time you sign in.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
                Button(onClick = onBack, modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(12.dp)) {
                    Text("Done")
                }
            } else if (!state.hasPasswordProvider) {
                Card(
                    colors = CardDefaults.cardColors(
                        containerColor = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.5f),
                    ),
                    shape = RoundedCornerShape(12.dp),
                ) {
                    Row(
                        Modifier.padding(14.dp),
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                        verticalAlignment = Alignment.Top,
                    ) {
                        Icon(Icons.Filled.Info, contentDescription = null, tint = MaterialTheme.colorScheme.primary)
                        Text(
                            "Your account${state.userEmail?.let { " ($it)" }.orEmpty()} uses Google Sign-In and does not have a password yet. Send yourself a setup email to create one.",
                            style = MaterialTheme.typography.bodySmall,
                        )
                    }
                }
                state.resetSentTo?.let { sentEmail ->
                    Text(
                        "Password reset email sent to $sentEmail. Check your inbox and spam folder.",
                        color = RnAccent.emerald,
                        style = MaterialTheme.typography.bodySmall,
                    )
                }
                state.error?.let { error ->
                    Text(error, color = MaterialTheme.colorScheme.error, style = MaterialTheme.typography.bodySmall)
                }
                Button(
                    onClick = { viewModel.sendResetEmail() },
                    enabled = !state.sendingReset,
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(12.dp),
                ) {
                    if (state.sendingReset) {
                        CircularProgressIndicator(Modifier.size(18.dp), strokeWidth = 2.dp)
                    } else {
                        Text("Send password setup email")
                    }
                }
                OutlinedButton(
                    onClick = onBack,
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(12.dp),
                ) {
                    Text("Back")
                }
            } else {
                Text(
                    "Enter your current password, then choose a new one (at least 8 characters).",
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
                OutlinedTextField(
                    value = current,
                    onValueChange = { current = it },
                    label = { Text("Current password") },
                    singleLine = true,
                    visualTransformation = if (showCurrent) VisualTransformation.None else PasswordVisualTransformation(),
                    trailingIcon = {
                        IconButton(onClick = { showCurrent = !showCurrent }) {
                            Icon(
                                if (showCurrent) Icons.Filled.VisibilityOff else Icons.Filled.Visibility,
                                contentDescription = if (showCurrent) "Hide password" else "Show password",
                            )
                        }
                    },
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.fillMaxWidth(),
                )
                OutlinedTextField(
                    value = next,
                    onValueChange = { next = it },
                    label = { Text("New password") },
                    singleLine = true,
                    visualTransformation = if (showNext) VisualTransformation.None else PasswordVisualTransformation(),
                    trailingIcon = {
                        IconButton(onClick = { showNext = !showNext }) {
                            Icon(
                                if (showNext) Icons.Filled.VisibilityOff else Icons.Filled.Visibility,
                                contentDescription = if (showNext) "Hide password" else "Show password",
                            )
                        }
                    },
                    isError = next.isNotEmpty() && next.length < 8,
                    supportingText = if (next.isNotEmpty() && next.length < 8) {
                        { Text("At least 8 characters") }
                    } else null,
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.fillMaxWidth(),
                )
                OutlinedTextField(
                    value = confirm,
                    onValueChange = { confirm = it },
                    label = { Text("Confirm new password") },
                    singleLine = true,
                    visualTransformation = if (showConfirm) VisualTransformation.None else PasswordVisualTransformation(),
                    trailingIcon = {
                        IconButton(onClick = { showConfirm = !showConfirm }) {
                            Icon(
                                if (showConfirm) Icons.Filled.VisibilityOff else Icons.Filled.Visibility,
                                contentDescription = if (showConfirm) "Hide password" else "Show password",
                            )
                        }
                    },
                    isError = mismatch,
                    supportingText = if (mismatch) {
                        { Text("The two passwords do not match") }
                    } else null,
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.fillMaxWidth(),
                )
                state.resetSentTo?.let { sentEmail ->
                    Text(
                        "Password reset email sent to $sentEmail. Check your inbox and spam folder.",
                        color = RnAccent.emerald,
                        style = MaterialTheme.typography.bodySmall,
                    )
                }
                state.error?.let { error ->
                    Text(error, color = MaterialTheme.colorScheme.error, style = MaterialTheme.typography.bodySmall)
                }
                Button(
                    onClick = { viewModel.change(current, next) },
                    enabled = canSubmit,
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(12.dp),
                ) {
                    if (state.saving) {
                        CircularProgressIndicator(Modifier.size(18.dp), strokeWidth = 2.dp)
                    } else {
                        Text("Change password")
                    }
                }
                TextButton(
                    onClick = { viewModel.sendResetEmail() },
                    enabled = !state.sendingReset,
                    modifier = Modifier.align(Alignment.CenterHorizontally),
                ) {
                    Text(
                        if (state.sendingReset) "Sending reset link..."
                        else "Forgot current password? Email reset link",
                    )
                }
            }
        }
    }
}
