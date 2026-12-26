package com.ravikisan.platform.compose.ui.screens.auth

import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Mail
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.Visibility
import androidx.compose.material.icons.filled.VisibilityOff
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ravikisan.platform.compose.core.design.RnDesign
import com.ravikisan.platform.compose.data.auth.GoogleSignInManager
import com.ravikisan.platform.compose.data.auth.GoogleSignInResult
import com.ravikisan.platform.compose.ui.icons.Gift
import com.ravikisan.platform.compose.ui.components.auth.AuthCard
import com.ravikisan.platform.compose.ui.components.auth.AuthConsent
import com.ravikisan.platform.compose.ui.components.auth.AuthFeedback
import com.ravikisan.platform.compose.ui.components.auth.AuthFeedbackTone
import com.ravikisan.platform.compose.ui.components.auth.GoogleSignInButton
import com.ravikisan.platform.compose.ui.components.auth.PasswordStrength
import com.ravikisan.platform.compose.ui.components.common.CalmSpinner
import com.ravikisan.platform.compose.ui.theme.LocalRnPalette
import com.ravikisan.platform.compose.ui.theme.RnWelcomeThemeScope
import kotlinx.coroutines.launch

@Composable
fun SignupScreen(
    onSignedUp: () -> Unit,
    onLogin: () -> Unit,
    onOpenTerms: () -> Unit = {},
    onOpenPrivacy: () -> Unit = {},
    onBack: (() -> Unit)? = null,
    /** Referral code carried from an invite link, pre-fills the optional field. */
    initialReferralCode: String = "",
    modifier: Modifier = Modifier,
    viewModel: AuthViewModel = hiltViewModel(),
    googleSignInManager: GoogleSignInManager = LocalGoogleSignInManager.current,
) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    val context = LocalContext.current
    val activity = remember(context) { context.findActivity() }
    val scope = rememberCoroutineScope()

    var fullName by remember { mutableStateOf("") }
    var username by remember { mutableStateOf("") }
    var email by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var showPassword by remember { mutableStateOf(false) }
    // Referral code: pre-filled from an invite deep link (`?ref=<code>`) and
    // editable so a friend can type a code they were given. The server is
    // authoritative — an unknown or self code credits nothing.
    var referralCode by rememberSaveable(initialReferralCode) { mutableStateOf(initialReferralCode) }
    var referralOpen by rememberSaveable(initialReferralCode) { mutableStateOf(initialReferralCode.isNotBlank()) }
    var googleError by remember { mutableStateOf<String?>(null) }
    var googleBusy by remember { mutableStateOf(false) }
    var lastAuthViaGoogle by remember { mutableStateOf(false) }
    var legacyLaunchedAtMs by remember { mutableStateOf(0L) }

    val isGooglePlayAvailable = remember { googleSignInManager.isGooglePlayServicesAvailable() }

    val completeGoogleSuccess: (GoogleSignInResult.Success) -> Unit = { success ->
        lastAuthViaGoogle = true
        googleError = null
        val refCode = referralCode.trim().takeIf { it.isNotEmpty() }
        if (success.isFirebaseIdToken) {
            viewModel.googleFirebaseTokenSignIn(success.idToken, refCode)
        } else {
            viewModel.googleSignIn(success.idToken, refCode)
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
                try {
                    when (val fallback = googleSignInManager.signInWithFirebaseWebOAuth(activity)) {
                        is GoogleSignInResult.Success -> completeGoogleSuccess(fallback)
                        is GoogleSignInResult.Cancelled -> Unit
                        is GoogleSignInResult.FallbackNeeded -> googleError = fallback.reason
                        is GoogleSignInResult.Error -> googleError = fallback.message
                    }
                } catch (e: Exception) {
                    googleError = e.message?.takeIf { it.isNotBlank() }
                        ?: "Google Sign-In failed. Please try again."
                } finally {
                    googleBusy = false
                }
            }
        }
    }

    val googleSignInLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.StartActivityForResult(),
    ) { result ->
        googleBusy = false
        val elapsedMs = System.currentTimeMillis() - legacyLaunchedAtMs
        when (val signInResult = googleSignInManager.handleSignInResult(result.data)) {
            is GoogleSignInResult.Success -> completeGoogleSuccess(signInResult)
            is GoogleSignInResult.Cancelled -> {
                if (elapsedMs in 0..800L) {
                    runFirebaseGoogleFallback()
                } else {
                    googleError = null
                }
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
        } else if (googleSignInManager.shouldPreferFirebaseWebOAuth()) {
            runFirebaseGoogleFallback()
        } else {
            googleBusy = true
            scope.launch {
                try {
                    val credResult = runCatching {
                        googleSignInManager.signInWithCredentialManager(activity)
                    }.getOrElse { err ->
                        GoogleSignInResult.FallbackNeeded(err.message ?: "Credential Manager failed")
                    }
                    when (credResult) {
                        is GoogleSignInResult.Success -> {
                            googleBusy = false
                            completeGoogleSuccess(credResult)
                        }
                        is GoogleSignInResult.Cancelled -> {
                            googleBusy = false
                        }
                        is GoogleSignInResult.FallbackNeeded -> {
                            if (isGooglePlayAvailable) {
                                val legacyIntent = runCatching {
                                    googleSignInManager.prepareLegacySignInIntent()
                                }.getOrNull()
                                legacyLaunchedAtMs = System.currentTimeMillis()
                                val launched = legacyIntent != null && runCatching {
                                    googleSignInLauncher.launch(legacyIntent)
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
                } catch (e: Exception) {
                    googleBusy = false
                    googleError = e.message?.takeIf { it.isNotBlank() }
                        ?: "Google Sign-In failed. Please try again."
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

    LaunchedEffect(state.pendingEmailConfirmation) {
        if (state.pendingEmailConfirmation) {
            password = ""
        }
    }

    val busy = state.loading || googleBusy
    val lightBg = androidx.compose.ui.graphics.Color(0xFFF9FBFD)
    val darkInk = androidx.compose.ui.graphics.Color(0xFF0F172A)
    val mutedInk = androidx.compose.ui.graphics.Color(0xFF64748B)
    val brandTeal = androidx.compose.ui.graphics.Color(0xFF0A648C)
    val fieldBorder = androidx.compose.ui.graphics.Color(0xFFCBD5E1)

    Box(
        modifier = modifier
            .fillMaxSize()
            .background(lightBg)
            .statusBarsPadding()
            .navigationBarsPadding()
            .imePadding(),
        contentAlignment = Alignment.TopCenter,
    ) {
        Column(
            modifier = Modifier
                .widthIn(max = 440.dp)
                .fillMaxSize()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 24.dp, vertical = 20.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            if (onBack != null) {
                Box(modifier = Modifier.fillMaxWidth(), contentAlignment = Alignment.CenterStart) {
                    IconButton(onClick = onBack) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                            contentDescription = "Back",
                            tint = darkInk,
                        )
                    }
                }
            } else {
                Spacer(Modifier.height(12.dp))
            }

            Box(
                modifier = Modifier
                    .size(72.dp)
                    .clip(RoundedCornerShape(18.dp))
                    .background(androidx.compose.ui.graphics.Color.White)
                    .border(1.dp, androidx.compose.ui.graphics.Color(0xFFE2E8F0), RoundedCornerShape(18.dp)),
                contentAlignment = Alignment.Center,
            ) {
                androidx.compose.foundation.Image(
                    painter = androidx.compose.ui.res.painterResource(id = com.ravikisan.platform.compose.R.mipmap.ic_launcher_foreground),
                    contentDescription = "Verner",
                    modifier = Modifier.size(56.dp).clip(RoundedCornerShape(14.dp)),
                )
            }
            Spacer(Modifier.height(14.dp))
            Text(
                text = "Create Account",
                style = MaterialTheme.typography.headlineSmall,
                fontWeight = FontWeight.ExtraBold,
                color = darkInk,
            )
            Spacer(Modifier.height(4.dp))
            Text(
                text = "Sign up to sync notes, streaks, and Verner AI across devices",
                style = MaterialTheme.typography.bodyMedium,
                color = mutedInk,
                textAlign = androidx.compose.ui.text.style.TextAlign.Center,
            )
            Spacer(Modifier.height(22.dp))

            Column(modifier = Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                val fieldColors = OutlinedTextFieldDefaults.colors(
                    focusedContainerColor = androidx.compose.ui.graphics.Color.White,
                    unfocusedContainerColor = androidx.compose.ui.graphics.Color.White,
                    focusedBorderColor = brandTeal,
                    unfocusedBorderColor = fieldBorder,
                    focusedTextColor = darkInk,
                    unfocusedTextColor = darkInk,
                    cursorColor = brandTeal,
                )

                Text("Full Name", style = MaterialTheme.typography.labelLarge, fontWeight = FontWeight.SemiBold, color = darkInk)
                OutlinedTextField(
                    value = fullName,
                    onValueChange = {
                        fullName = it
                        if (state.error != null || state.info != null) viewModel.clearError()
                    },
                    placeholder = { Text("Enter your full name", color = mutedInk) },
                    leadingIcon = { Icon(Icons.Filled.Person, contentDescription = null, tint = mutedInk) },
                    singleLine = true,
                    shape = RoundedCornerShape(12.dp),
                    colors = fieldColors,
                    keyboardOptions = KeyboardOptions(imeAction = ImeAction.Next),
                    modifier = Modifier.fillMaxWidth(),
                )

                Text("Username (@handle)", style = MaterialTheme.typography.labelLarge, fontWeight = FontWeight.SemiBold, color = darkInk)
                OutlinedTextField(
                    value = username,
                    onValueChange = { raw ->
                        username = raw.removePrefix("@").lowercase().filter { it.isLetterOrDigit() || it == '_' || it == '.' }.take(32)
                        if (state.error != null || state.info != null) viewModel.clearError()
                    },
                    placeholder = { Text("e.g. ravikisan01 or badal67", color = mutedInk) },
                    prefix = { Text("@", color = brandTeal, fontWeight = FontWeight.SemiBold) },
                    singleLine = true,
                    shape = RoundedCornerShape(12.dp),
                    colors = fieldColors,
                    keyboardOptions = KeyboardOptions(imeAction = ImeAction.Next),
                    modifier = Modifier.fillMaxWidth(),
                )

                Text("Email", style = MaterialTheme.typography.labelLarge, fontWeight = FontWeight.SemiBold, color = darkInk)
                OutlinedTextField(
                    value = email,
                    onValueChange = {
                        email = it
                        if (state.error != null || state.info != null) viewModel.clearError()
                    },
                    placeholder = { Text("Enter your email address", color = mutedInk) },
                    leadingIcon = { Icon(Icons.Filled.Mail, contentDescription = null, tint = mutedInk) },
                    singleLine = true,
                    shape = RoundedCornerShape(12.dp),
                    colors = fieldColors,
                    keyboardOptions = KeyboardOptions(
                        keyboardType = KeyboardType.Email,
                        imeAction = ImeAction.Next,
                    ),
                    modifier = Modifier.fillMaxWidth(),
                )

                Text("Password", style = MaterialTheme.typography.labelLarge, fontWeight = FontWeight.SemiBold, color = darkInk)
                OutlinedTextField(
                    value = password,
                    onValueChange = {
                        password = it
                        if (state.error != null || state.info != null) viewModel.clearError()
                    },
                    placeholder = { Text("Create a password (min 8 chars)", color = mutedInk) },
                    leadingIcon = { Icon(Icons.Filled.Lock, contentDescription = null, tint = mutedInk) },
                    trailingIcon = {
                        IconButton(onClick = { showPassword = !showPassword }) {
                            Icon(
                                if (showPassword) Icons.Filled.VisibilityOff else Icons.Filled.Visibility,
                                contentDescription = if (showPassword) "Hide password" else "Show password",
                                tint = mutedInk,
                            )
                        }
                    },
                    singleLine = true,
                    shape = RoundedCornerShape(12.dp),
                    colors = fieldColors,
                    visualTransformation = if (showPassword) VisualTransformation.None else PasswordVisualTransformation(),
                    keyboardOptions = KeyboardOptions(
                        keyboardType = KeyboardType.Password,
                        imeAction = ImeAction.Done,
                    ),
                    keyboardActions = KeyboardActions(
                        onDone = {
                            if (!busy && fullName.trim().length >= 2 && email.isNotBlank() && password.length >= 8) {
                                lastAuthViaGoogle = false
                                viewModel.signup(fullName, email, password, referralCode, username)
                            }
                        },
                    ),
                    modifier = Modifier.fillMaxWidth(),
                )

                PasswordStrength(password)

                AnimatedVisibility(
                    visible = referralOpen,
                    enter = fadeIn() + expandVertically(),
                    exit = fadeOut() + shrinkVertically(),
                ) {
                    Column(
                        modifier = Modifier.fillMaxWidth(),
                        verticalArrangement = Arrangement.spacedBy(4.dp),
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Text(
                                text = "Referral code (optional)",
                                style = MaterialTheme.typography.labelLarge,
                                fontWeight = FontWeight.SemiBold,
                                color = darkInk,
                            )
                            Text(
                                text = "Hide",
                                style = MaterialTheme.typography.labelMedium,
                                fontWeight = FontWeight.SemiBold,
                                color = mutedInk,
                                modifier = Modifier
                                    .clip(RoundedCornerShape(8.dp))
                                    .clickable { referralOpen = false }
                                    .padding(horizontal = 8.dp, vertical = 4.dp),
                            )
                        }
                        OutlinedTextField(
                            value = referralCode,
                            onValueChange = { input ->
                                val link = android.net.Uri.parse(input.trim())
                                val code = if (link.isHierarchical) link.getQueryParameter("ref") else null
                                referralCode = (code ?: input).uppercase().filter(Char::isLetterOrDigit).take(32)
                            },
                            placeholder = { Text("Enter your friend's code", color = mutedInk) },
                            leadingIcon = { Icon(Icons.Filled.Gift, contentDescription = null, tint = mutedInk) },
                            trailingIcon = if (referralCode.isNotEmpty()) {
                                {
                                    IconButton(onClick = { referralCode = "" }) {
                                        Icon(Icons.Filled.Close, contentDescription = "Clear referral code", tint = mutedInk)
                                    }
                                }
                            } else null,
                            supportingText = { Text("You each get 100 Sparks. Claiming shares your email addresses with each other.") },
                            singleLine = true,
                            shape = RoundedCornerShape(12.dp),
                            colors = fieldColors,
                            keyboardOptions = KeyboardOptions(imeAction = ImeAction.Next),
                            modifier = Modifier.fillMaxWidth(),
                        )
                    }
                }
                if (!referralOpen) {
                    Text(
                        text = if (referralCode.isNotBlank()) {
                            "Referral code added ($referralCode) · Edit"
                        } else {
                            "Have a referral code?"
                        },
                        style = MaterialTheme.typography.labelLarge,
                        fontWeight = FontWeight.SemiBold,
                        color = brandTeal,
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable { referralOpen = true }
                            .padding(vertical = 4.dp),
                    )
                }

                if (!lastAuthViaGoogle) {
                    AuthFeedback(message = state.error)
                }
                AuthFeedback(message = state.info, tone = AuthFeedbackTone.SUCCESS)

                Button(
                    onClick = {
                        if (state.pendingEmailConfirmation) {
                            onLogin()
                        } else {
                            lastAuthViaGoogle = false
                            viewModel.signup(fullName, email, password, referralCode, username)
                        }
                    },
                    enabled = if (state.pendingEmailConfirmation) {
                        !busy
                    } else {
                        !busy && fullName.trim().length >= 2 && email.isNotBlank() && password.length >= 8
                    },
                    shape = RoundedCornerShape(12.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = brandTeal,
                        contentColor = androidx.compose.ui.graphics.Color.White,
                        disabledContainerColor = brandTeal.copy(alpha = 0.45f),
                        disabledContentColor = androidx.compose.ui.graphics.Color.White.copy(alpha = 0.8f),
                    ),
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(52.dp),
                ) {
                    if (state.loading) {
                        CalmSpinner(size = 20.dp, strokeWidth = 2.dp, color = androidx.compose.ui.graphics.Color.White)
                    } else {
                        Text(
                            if (state.pendingEmailConfirmation) "Go to Log In" else "Create Account",
                            style = MaterialTheme.typography.titleSmall,
                            fontWeight = FontWeight.Bold,
                        )
                    }
                }

                AuthConsent(
                    onOpenTerms = onOpenTerms,
                    onOpenPrivacy = onOpenPrivacy,
                    leadingText = "By creating an account, you agree to our",
                )

                Spacer(Modifier.height(4.dp))
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    androidx.compose.material3.HorizontalDivider(modifier = Modifier.weight(1f), color = androidx.compose.ui.graphics.Color(0xFFE2E8F0))
                    Text("OR", style = MaterialTheme.typography.labelSmall, color = mutedInk)
                    androidx.compose.material3.HorizontalDivider(modifier = Modifier.weight(1f), color = androidx.compose.ui.graphics.Color(0xFFE2E8F0))
                }
                Spacer(Modifier.height(4.dp))

                GoogleSignInButton(
                    onClick = startGoogleSignIn,
                    enabled = !busy,
                    loading = googleBusy,
                    modifier = Modifier.fillMaxWidth(),
                    mode = "signup",
                )
                val googleFeedback = googleError ?: if (lastAuthViaGoogle) state.error else null
                if (!googleFeedback.isNullOrBlank()) {
                    AuthFeedback(message = googleFeedback)
                }
            }

            Spacer(Modifier.height(20.dp))
            Row(
                horizontalArrangement = Arrangement.Center,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text(
                    "Already have an account? ",
                    style = MaterialTheme.typography.bodyMedium,
                    color = mutedInk,
                )
                Text(
                    "Log In",
                    style = MaterialTheme.typography.bodyMedium,
                    fontWeight = FontWeight.Bold,
                    color = brandTeal,
                    modifier = Modifier.clickable(onClick = onLogin),
                )
            }
            Spacer(Modifier.height(16.dp))
        }
    }
}
