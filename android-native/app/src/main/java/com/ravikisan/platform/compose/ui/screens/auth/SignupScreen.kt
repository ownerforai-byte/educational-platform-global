package com.ravikisan.platform.compose.ui.screens.auth

import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Mail
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.Visibility
import androidx.compose.material.icons.filled.VisibilityOff
import androidx.compose.material3.Button
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ravikisan.platform.compose.data.auth.GoogleSignInManager
import com.ravikisan.platform.compose.data.auth.GoogleSignInResult
import com.ravikisan.platform.compose.ui.components.auth.AuthCard
import com.ravikisan.platform.compose.ui.components.auth.AuthConsent
import com.ravikisan.platform.compose.ui.components.auth.AuthFeedback
import com.ravikisan.platform.compose.ui.components.auth.AuthFeedbackTone
import com.ravikisan.platform.compose.ui.components.auth.GoogleSignInButton
import com.ravikisan.platform.compose.ui.components.auth.PasswordStrength
import com.ravikisan.platform.compose.ui.components.common.CalmSpinner
import kotlinx.coroutines.launch

@Composable
fun SignupScreen(
    onSignedUp: () -> Unit,
    onLogin: () -> Unit,
    onOpenTerms: () -> Unit = {},
    onOpenPrivacy: () -> Unit = {},
    modifier: Modifier = Modifier,
    viewModel: AuthViewModel = hiltViewModel(),
    googleSignInManager: GoogleSignInManager = LocalGoogleSignInManager.current,
) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    val context = LocalContext.current
    val activity = remember(context) { context.findActivity() }
    val scope = rememberCoroutineScope()

    var fullName by remember { mutableStateOf("") }
    var email by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var showPassword by remember { mutableStateOf(false) }
    var googleError by remember { mutableStateOf<String?>(null) }
    var googleBusy by remember { mutableStateOf(false) }
    var lastAuthViaGoogle by remember { mutableStateOf(false) }

    val isGooglePlayAvailable = remember { googleSignInManager.isGooglePlayServicesAvailable() }

    val completeGoogleSuccess: (GoogleSignInResult.Success) -> Unit = { success ->
        lastAuthViaGoogle = true
        googleError = null
        if (success.isFirebaseIdToken) {
            viewModel.googleFirebaseTokenSignIn(success.idToken)
        } else {
            viewModel.googleSignIn(success.idToken)
        }
    }

    LaunchedEffect(Unit) {
        when (val pending = googleSignInManager.consumePendingFirebaseOAuthResult()) {
            is GoogleSignInResult.Success -> completeGoogleSuccess(pending)
            is GoogleSignInResult.Error -> googleError = pending.message
            else -> Unit
        }
    }

    val runFirebaseGoogleFallback: () -> Unit = {
        if (activity == null) {
            googleError = "Unable to open Google Sign-In from this context."
        } else {
            googleBusy = true
            googleError = null
            scope.launch {
                when (val fallback = googleSignInManager.signInWithFirebaseWebOAuth(activity)) {
                    is GoogleSignInResult.Success -> {
                        googleBusy = false
                        completeGoogleSuccess(fallback)
                    }
                    is GoogleSignInResult.Cancelled -> {
                        googleBusy = false
                    }
                    is GoogleSignInResult.FallbackNeeded -> {
                        googleBusy = false
                        googleError = fallback.reason
                    }
                    is GoogleSignInResult.Error -> {
                        googleBusy = false
                        googleError = fallback.message
                    }
                }
            }
        }
    }

    val googleSignInLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.StartActivityForResult(),
    ) { result ->
        googleBusy = false
        when (val signInResult = googleSignInManager.handleSignInResult(result.data)) {
            is GoogleSignInResult.Success -> completeGoogleSuccess(signInResult)
            is GoogleSignInResult.Cancelled -> {
                googleError = null
            }
            is GoogleSignInResult.FallbackNeeded -> {
                runFirebaseGoogleFallback()
            }
            is GoogleSignInResult.Error -> {
                googleError = signInResult.message
            }
        }
    }

    val startGoogleSignIn: () -> Unit = {
        viewModel.clearError()
        lastAuthViaGoogle = true
        googleError = null
        if (activity == null) {
            googleError = "Unable to open Google Sign-In from this context."
        } else {
            googleBusy = true
            scope.launch {
                when (val credResult = googleSignInManager.signInWithCredentialManager(activity)) {
                    is GoogleSignInResult.Success -> {
                        googleBusy = false
                        completeGoogleSuccess(credResult)
                    }
                    is GoogleSignInResult.Cancelled -> {
                        googleBusy = false
                    }
                    is GoogleSignInResult.FallbackNeeded -> {
                        if (isGooglePlayAvailable) {
                            val launched = runCatching {
                                googleSignInLauncher.launch(googleSignInManager.prepareLegacySignInIntent())
                            }.isSuccess
                            if (!launched) {
                                googleBusy = false
                                runFirebaseGoogleFallback()
                            }
                        } else {
                            googleBusy = false
                            runFirebaseGoogleFallback()
                        }
                    }
                    is GoogleSignInResult.Error -> {
                        googleBusy = false
                        googleError = credResult.message
                    }
                }
            }
        }
    }

    LaunchedEffect(state.signedInUser) {
        if (state.signedInUser != null) {
            password = ""
            onSignedUp()
        }
    }

    val busy = state.loading || googleBusy

    Column(
        modifier = modifier
            .fillMaxSize()
            .statusBarsPadding()
            .imePadding()
            .verticalScroll(rememberScrollState())
            .padding(24.dp),
    ) {
        AuthKicker()
        Spacer(Modifier.height(12.dp))
        Text("Create an account", style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold)
        Spacer(Modifier.height(4.dp))
        Text(
            "Your own study space — notes, practice and Veer.",
            style = MaterialTheme.typography.bodyMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
        Spacer(Modifier.height(20.dp))

        AuthCard {
        GoogleSignInButton(
            onClick = startGoogleSignIn,
            enabled = !busy,
            loading = googleBusy,
            modifier = Modifier.fillMaxWidth(),
            mode = "signup",
        )

        AuthFeedback(message = googleError ?: if (lastAuthViaGoogle) state.error else null)

        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            HorizontalDivider(modifier = Modifier.weight(1f), color = MaterialTheme.colorScheme.outlineVariant)
            Text("or", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            HorizontalDivider(modifier = Modifier.weight(1f), color = MaterialTheme.colorScheme.outlineVariant)
        }

        OutlinedTextField(
            value = fullName,
            onValueChange = { fullName = it },
            label = { Text("Full name") },
            leadingIcon = { Icon(Icons.Filled.Person, contentDescription = null) },
            singleLine = true,
            keyboardOptions = KeyboardOptions(imeAction = ImeAction.Next),
            modifier = Modifier.fillMaxWidth(),
        )
        Spacer(Modifier.height(12.dp))
        OutlinedTextField(
            value = email,
            onValueChange = { email = it },
            label = { Text("Email Address") },
            placeholder = { Text("you@example.com") },
            leadingIcon = { Icon(Icons.Filled.Mail, contentDescription = null) },
            singleLine = true,
            keyboardOptions = KeyboardOptions(
                keyboardType = KeyboardType.Email,
                imeAction = ImeAction.Next,
            ),
            modifier = Modifier.fillMaxWidth(),
        )
        Spacer(Modifier.height(12.dp))
        OutlinedTextField(
            value = password,
            onValueChange = { password = it },
            label = { Text("Password (min 8 characters)") },
            placeholder = { Text("Create a password") },
            leadingIcon = { Icon(Icons.Filled.Lock, contentDescription = null) },
            trailingIcon = {
                IconButton(onClick = { showPassword = !showPassword }) {
                    Icon(
                        if (showPassword) Icons.Filled.VisibilityOff else Icons.Filled.Visibility,
                        contentDescription = if (showPassword) "Hide password" else "Show password",
                    )
                }
            },
            singleLine = true,
            visualTransformation = if (showPassword) VisualTransformation.None else PasswordVisualTransformation(),
            keyboardOptions = KeyboardOptions(
                keyboardType = KeyboardType.Password,
                imeAction = ImeAction.Done,
            ),
            keyboardActions = KeyboardActions(
                onDone = {
                    if (!busy &&
                        fullName.trim().length >= 2 &&
                        email.isNotBlank() &&
                        password.length >= 8
                    ) {
                        lastAuthViaGoogle = false
                        viewModel.signup(fullName, email, password)
                    }
                },
            ),
            modifier = Modifier.fillMaxWidth(),
        )
        Spacer(Modifier.height(8.dp))
        PasswordStrength(password)
        Spacer(Modifier.height(16.dp))

        AuthFeedback(message = state.error)
        AuthFeedback(message = state.info, tone = AuthFeedbackTone.SUCCESS)

        Button(
            onClick = {
                lastAuthViaGoogle = false
                viewModel.signup(fullName, email, password)
            },
            enabled = !busy &&
                fullName.trim().length >= 2 &&
                email.isNotBlank() &&
                password.length >= 8,
            modifier = Modifier.fillMaxWidth(),
        ) {
            if (state.loading) {
                CalmSpinner(size = 20.dp, strokeWidth = 2.dp)
            } else {
                Text("Create account")
            }
        }
        AuthConsent(
            onOpenTerms = onOpenTerms,
            onOpenPrivacy = onOpenPrivacy,
            leadingText = "By creating an account, you agree to our",
        )

        TextButton(onClick = onLogin, modifier = Modifier.fillMaxWidth()) {
            Text("Already have an account? Log in")
        }
        }

        Spacer(Modifier.height(16.dp))
        AuthTrustFooter()
    }
}
