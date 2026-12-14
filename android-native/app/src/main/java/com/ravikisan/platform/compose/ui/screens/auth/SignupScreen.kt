package com.ravikisan.platform.compose.ui.screens.auth

import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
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
import androidx.compose.material.icons.automirrored.filled.ArrowForward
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
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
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
    var email by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var showPassword by remember { mutableStateOf(false) }
    // Referral code: pre-filled from an invite deep link (`?ref=<code>`) and
    // editable so a friend can type a code they were given. The server is
    // authoritative — an unknown or self code credits nothing.
    var referralCode by remember { mutableStateOf(initialReferralCode) }
    var referralOpen by remember { mutableStateOf(initialReferralCode.isNotBlank()) }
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

    RnWelcomeThemeScope(modifier = modifier) {
        val colors = MaterialTheme.colorScheme
        val palette = LocalRnPalette.current
        Box(
            modifier = Modifier
                .fillMaxSize()
                .statusBarsPadding()
                .navigationBarsPadding()
                .imePadding(),
            contentAlignment = Alignment.TopCenter,
        ) {
            Column(
                modifier = Modifier
                    .widthIn(max = 460.dp)
                    .fillMaxSize()
                    .verticalScroll(rememberScrollState())
                    .padding(horizontal = RnDesign.ScreenPadding, vertical = 16.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                AuthTopBar(onBack = onBack)
                Spacer(Modifier.height(18.dp))

                AuthHeroHeader(
                    icon = Icons.Filled.Person,
                    kicker = "CREATE YOUR ACCOUNT",
                    title = "Join Verner",
                    subtitle = "Your personal study space for NEB notes, past papers, and Veer AI.",
                )
                Spacer(Modifier.height(20.dp))

                AuthCard {
                    AuthModeTabs(
                        isLogin = false,
                        onSelectLogin = onLogin,
                        onSelectSignup = {},
                    )

                    GoogleSignInButton(
                        onClick = startGoogleSignIn,
                        enabled = !busy,
                        loading = googleBusy,
                        modifier = Modifier.fillMaxWidth(),
                        mode = "signup",
                    )

                    AuthFeedback(message = googleError ?: if (lastAuthViaGoogle) state.error else null)

                    AuthDividerRow(label = "or sign up with email")

                    OutlinedTextField(
                        value = fullName,
                        onValueChange = { fullName = it },
                        label = { Text("Full name") },
                        placeholder = { Text("Aarav Sharma") },
                        leadingIcon = { Icon(Icons.Filled.Person, contentDescription = null) },
                        singleLine = true,
                        shape = RoundedCornerShape(16.dp),
                        colors = authFieldColors(),
                        keyboardOptions = KeyboardOptions(imeAction = ImeAction.Next),
                        modifier = Modifier.fillMaxWidth(),
                    )

                    OutlinedTextField(
                        value = email,
                        onValueChange = { email = it },
                        label = { Text("Email Address") },
                        placeholder = { Text("you@example.com") },
                        leadingIcon = { Icon(Icons.Filled.Mail, contentDescription = null) },
                    singleLine = true,
                    shape = RoundedCornerShape(16.dp),
                    colors = authFieldColors(),
                    keyboardOptions = KeyboardOptions(
                        keyboardType = KeyboardType.Email,
                        imeAction = ImeAction.Next,
                    ),
                    modifier = Modifier.fillMaxWidth(),
                )

                OutlinedTextField(
                    value = password,
                    onValueChange = { password = it },
                    label = { Text("Password (min 8 characters)") },
                    placeholder = { Text("Create a strong password") },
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
                    shape = RoundedCornerShape(16.dp),
                    colors = authFieldColors(),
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
                                viewModel.signup(fullName, email, password, referralCode)
                            }
                        },
                    ),
                    modifier = Modifier.fillMaxWidth(),
                )

                PasswordStrength(password)

                if (referralOpen) {
                    OutlinedTextField(
                        value = referralCode,
                        onValueChange = { referralCode = it.trim().uppercase().filter(Char::isLetterOrDigit).take(32) },
                        label = { Text("Referral code (optional)") },
                        placeholder = { Text("RN XXXX XXXX XXXX XXXX") },
                        leadingIcon = { Icon(Icons.Filled.Gift, contentDescription = null) },
                        supportingText = { Text("You and your friend each get 500 sparks.") },
                        singleLine = true,
                        shape = RoundedCornerShape(16.dp),
                        colors = authFieldColors(),
                        keyboardOptions = KeyboardOptions(imeAction = ImeAction.Next),
                        modifier = Modifier.fillMaxWidth(),
                    )
                } else {
                    Text(
                        text = "Have a referral code?",
                        style = MaterialTheme.typography.labelLarge,
                        fontWeight = FontWeight.Bold,
                        color = colors.primary,
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable { referralOpen = true }
                            .padding(vertical = 8.dp),
                    )
                }

                if (!lastAuthViaGoogle) {
                    AuthFeedback(message = state.error)
                }
                AuthFeedback(message = state.info, tone = AuthFeedbackTone.SUCCESS)

                Button(
                    onClick = {
                        lastAuthViaGoogle = false
                        viewModel.signup(fullName, email, password, referralCode)
                    },
                    enabled = !busy &&
                        fullName.trim().length >= 2 &&
                        email.isNotBlank() &&
                        password.length >= 8,
                    shape = CircleShape,
                    colors = ButtonDefaults.buttonColors(
                        containerColor = colors.primary,
                        contentColor = colors.onPrimary,
                        disabledContainerColor = colors.primary.copy(alpha = 0.38f),
                        disabledContentColor = colors.onPrimary.copy(alpha = 0.72f),
                    ),
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(52.dp),
                ) {
                    if (state.loading) {
                        CalmSpinner(size = 20.dp, strokeWidth = 2.dp, color = colors.onPrimary)
                    } else {
                        Text(
                            "Create account",
                            style = MaterialTheme.typography.titleSmall,
                            fontWeight = FontWeight.Bold,
                        )
                        Spacer(Modifier.width(8.dp))
                        Icon(
                            Icons.AutoMirrored.Filled.ArrowForward,
                            contentDescription = null,
                            modifier = Modifier.size(18.dp),
                        )
                    }
                }

                AuthConsent(
                    onOpenTerms = onOpenTerms,
                    onOpenPrivacy = onOpenPrivacy,
                    leadingText = "By creating an account, you agree to our",
                )
            }

            Spacer(Modifier.height(14.dp))
            Box(
                modifier = Modifier
                    .clip(CircleShape)
                    .background(palette.cardFill)
                    .border(1.dp, palette.cardBorder, CircleShape)
                    .clickable(onClick = onLogin)
                    .padding(horizontal = 18.dp, vertical = 10.dp),
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    Text(
                        "Already have an account?",
                        style = MaterialTheme.typography.bodySmall,
                        color = colors.onSurfaceVariant,
                    )
                    Text(
                        "Sign in",
                        style = MaterialTheme.typography.labelLarge,
                        fontWeight = FontWeight.Bold,
                        color = colors.primary,
                    )
                }
            }

            Spacer(Modifier.height(18.dp))
            AuthTrustFooter()
            Spacer(Modifier.height(12.dp))
        }
        }
    }
}
