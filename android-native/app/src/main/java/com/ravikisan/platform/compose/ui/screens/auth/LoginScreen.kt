package com.ravikisan.platform.compose.ui.screens.auth

import android.app.Activity
import android.content.Context
import android.content.ContextWrapper
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Mail
import androidx.compose.material.icons.filled.School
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
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.style.TextAlign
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
import com.ravikisan.platform.compose.core.design.RnDesign
import com.ravikisan.platform.compose.ui.components.auth.AuthConsent
import com.ravikisan.platform.compose.ui.components.auth.AuthFeedback
import com.ravikisan.platform.compose.ui.components.auth.GoogleSignInButton
import com.ravikisan.platform.compose.ui.components.common.CalmSpinner
import com.ravikisan.platform.compose.ui.theme.RnAccent
import kotlinx.coroutines.launch

val LocalGoogleSignInManager = compositionLocalOf<GoogleSignInManager> {
    error("GoogleSignInManager not provided.")
}

@Composable
fun LoginScreen(
    onSignedIn: () -> Unit,
    onSignup: () -> Unit,
    onForgotPassword: () -> Unit = {},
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

    var email by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var showPassword by remember { mutableStateOf(false) }
    var googleSignInError by remember { mutableStateOf<String?>(null) }
    var googleBusy by remember { mutableStateOf(false) }
    var lastAuthViaGoogle by remember { mutableStateOf(false) }

    val isGooglePlayAvailable = remember { googleSignInManager.isGooglePlayServicesAvailable() }

    val completeGoogleSuccess: (GoogleSignInResult.Success) -> Unit = { success ->
        lastAuthViaGoogle = true
        googleSignInError = null
        if (success.isFirebaseIdToken) {
            viewModel.googleFirebaseTokenSignIn(success.idToken)
        } else {
            viewModel.googleSignIn(success.idToken)
        }
    }

    LaunchedEffect(Unit) {
        when (val pending = googleSignInManager.consumePendingFirebaseOAuthResult()) {
            is GoogleSignInResult.Success -> completeGoogleSuccess(pending)
            is GoogleSignInResult.Error -> googleSignInError = pending.message
            else -> Unit
        }
    }

    val runFirebaseGoogleFallback: () -> Unit = {
        if (activity == null) {
            googleSignInError = "Unable to open Google Sign-In from this context."
        } else {
            googleBusy = true
            googleSignInError = null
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
                        googleSignInError = fallback.reason
                    }
                    is GoogleSignInResult.Error -> {
                        googleBusy = false
                        googleSignInError = fallback.message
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
                googleSignInError = null
            }
            is GoogleSignInResult.FallbackNeeded -> {
                // Play App Signing SHA-1 mismatch or missing GMS token -> seamless Firebase OAuth
                runFirebaseGoogleFallback()
            }
            is GoogleSignInResult.Error -> {
                googleSignInError = signInResult.message
            }
        }
    }

    val startGoogleSignIn: () -> Unit = {
        viewModel.clearError()
        lastAuthViaGoogle = true
        googleSignInError = null
        if (activity == null) {
            googleSignInError = "Unable to open Google Sign-In from this context."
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
                        googleSignInError = credResult.message
                    }
                }
            }
        }
    }

    LaunchedEffect(state.signedInUser) {
        if (state.signedInUser != null) {
            password = ""
            onSignedIn()
        }
    }

    val busy = state.loading || googleBusy

    Box(
        modifier = modifier
            .fillMaxSize()
            .statusBarsPadding()
            .imePadding()
            .background(MaterialTheme.colorScheme.surfaceContainerLowest),
        contentAlignment = Alignment.TopCenter,
    ) {
        Column(
            modifier = Modifier
                .widthIn(max = 480.dp)
                .fillMaxSize()
                .verticalScroll(rememberScrollState())
                .padding(
                    horizontal = RnDesign.ScreenPadding,
                    vertical = RnDesign.SectionSpacing,
                ),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            AuthBrandMark()
            Spacer(Modifier.height(14.dp))
            Text(
                "YOUR NEB STUDY SPACE",
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.primary,
                fontWeight = FontWeight.Bold,
            )
            Spacer(Modifier.height(6.dp))
            Text(
                "Welcome back",
                style = MaterialTheme.typography.headlineMedium,
                fontWeight = FontWeight.Bold,
                color = MaterialTheme.colorScheme.onSurface,
                textAlign = TextAlign.Center,
            )
            Spacer(Modifier.height(4.dp))
            Text(
                "Log in to open your study home.",
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                textAlign = TextAlign.Center,
            )
            Spacer(Modifier.height(RnDesign.SectionSpacing))

            AuthCard {
        GoogleSignInButton(
            onClick = startGoogleSignIn,
            enabled = !busy,
            loading = googleBusy,
            modifier = Modifier.fillMaxWidth(),
        )

        AuthFeedback(message = googleSignInError ?: if (lastAuthViaGoogle) state.error else null)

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
            label = { Text("Password") },
            placeholder = { Text("Enter your password") },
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
                    if (!busy && email.isNotBlank() && password.isNotBlank()) {
                        lastAuthViaGoogle = false
                        viewModel.login(email, password)
                    }
                },
            ),
            modifier = Modifier.fillMaxWidth(),
        )
        TextButton(
            onClick = onForgotPassword,
            modifier = Modifier.align(Alignment.End),
        ) {
            Text("Forgot password?")
        }

        AuthFeedback(message = state.error)

        Button(
            onClick = {
                lastAuthViaGoogle = false
                viewModel.login(email, password)
            },
            enabled = !busy && email.isNotBlank() && password.isNotBlank(),
            shape = RnDesign.ButtonShape,
            modifier = Modifier
                .fillMaxWidth()
                .height(52.dp),
        ) {
            if (state.loading) {
                CalmSpinner(size = 20.dp, strokeWidth = 2.dp)
            } else {
                Text(
                    "Log in",
                    style = MaterialTheme.typography.titleSmall,
                    fontWeight = FontWeight.SemiBold,
                )
            }
        }

        AuthConsent(onOpenTerms = onOpenTerms, onOpenPrivacy = onOpenPrivacy)

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.Center,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Text(
                "New here?",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            TextButton(onClick = onSignup) {
                Text(
                    "Create an account",
                    fontWeight = FontWeight.SemiBold,
                )
            }
        }
            }

            Spacer(Modifier.height(16.dp))
            AuthTrustFooter()
        }
    }
}

/** Small circular brand mark — gives the screen a designed anchor instead of raw text. */
@Composable
private fun AuthBrandMark() {
    val scheme = MaterialTheme.colorScheme
    Box(
        modifier = Modifier
            .size(56.dp)
            .clip(RoundedCornerShape(18.dp))
            .background(scheme.primaryContainer)
            .border(RnDesign.Hairline, scheme.outlineVariant, RoundedCornerShape(18.dp)),
        contentAlignment = Alignment.Center,
    ) {
        Icon(
            imageVector = Icons.Filled.School,
            contentDescription = null,
            tint = scheme.onPrimaryContainer,
            modifier = Modifier.size(26.dp),
        )
    }
}

@Composable
internal fun AuthKicker() {
    Row(verticalAlignment = Alignment.CenterVertically) {
        Text(
            "YOUR NEB STUDY SPACE",
            style = MaterialTheme.typography.labelSmall,
            color = MaterialTheme.colorScheme.primary,
            fontWeight = FontWeight.Bold,
        )
    }
}

internal tailrec fun Context.findActivity(): Activity? = when (this) {
    is Activity -> this
    is ContextWrapper -> baseContext.findActivity()
    else -> null
}

@Composable
internal fun AuthTrustFooter() {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.Center,
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Icon(
            Icons.Filled.CheckCircle,
            contentDescription = null,
            tint = RnAccent.emerald,
            modifier = Modifier.size(16.dp),
        )
        Spacer(Modifier.width(6.dp))
        Text(
            "Secure access. Your progress stays with you.",
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
    }
}
