package com.ravikisan.platform.compose.ui.screens.auth

import android.app.Activity
import android.content.Context
import android.content.ContextWrapper
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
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
import androidx.compose.foundation.Image
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.FiberManualRecord
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Mail
import androidx.compose.material.icons.filled.Visibility
import androidx.compose.material.icons.filled.VisibilityOff
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TextFieldColors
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
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ravikisan.platform.compose.R
import com.ravikisan.platform.compose.core.design.RnDesign
import com.ravikisan.platform.compose.data.auth.GoogleSignInManager
import com.ravikisan.platform.compose.data.auth.GoogleSignInResult
import com.ravikisan.platform.compose.ui.components.auth.AuthCard
import com.ravikisan.platform.compose.ui.components.auth.AuthConsent
import com.ravikisan.platform.compose.ui.components.auth.AuthFeedback
import com.ravikisan.platform.compose.ui.components.auth.AuthFeedbackTone
import com.ravikisan.platform.compose.ui.components.auth.GoogleSignInButton
import com.ravikisan.platform.compose.ui.components.common.CalmSpinner
import com.ravikisan.platform.compose.ui.theme.LocalRnPalette
import com.ravikisan.platform.compose.ui.theme.RnShapes
import com.ravikisan.platform.compose.ui.theme.RnWelcomeThemeScope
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
    onBack: (() -> Unit)? = null,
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
    var legacyLaunchedAtMs by remember { mutableStateOf(0L) }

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
                try {
                    when (val fallback = googleSignInManager.signInWithFirebaseWebOAuth(activity)) {
                        is GoogleSignInResult.Success -> completeGoogleSuccess(fallback)
                        is GoogleSignInResult.Cancelled -> Unit
                        is GoogleSignInResult.FallbackNeeded -> googleSignInError = fallback.reason
                        is GoogleSignInResult.Error -> googleSignInError = fallback.message
                    }
                } catch (e: Exception) {
                    googleSignInError = e.message?.takeIf { it.isNotBlank() }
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
                    googleSignInError = null
                }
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
                            googleSignInError = credResult.message
                        }
                    }
                } catch (e: Exception) {
                    googleBusy = false
                    googleSignInError = e.message?.takeIf { it.isNotBlank() }
                        ?: "Google Sign-In failed. Please try again."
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
    var submittedEmpty by remember { mutableStateOf(false) }
    val lightBg = androidx.compose.ui.graphics.Color(0xFFF9FBFD)
    val darkInk = androidx.compose.ui.graphics.Color(0xFF0F172A)
    val mutedInk = androidx.compose.ui.graphics.Color(0xFF64748B)
    val brandTeal = androidx.compose.ui.graphics.Color(0xFF0A648C)
    val errorRed = androidx.compose.ui.graphics.Color(0xFFB91C1C)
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
                Spacer(Modifier.height(16.dp))
            }

            Box(
                modifier = Modifier
                    .size(72.dp)
                    .clip(RoundedCornerShape(18.dp))
                    .background(androidx.compose.ui.graphics.Color.White)
                    .border(1.dp, androidx.compose.ui.graphics.Color(0xFFE2E8F0), RoundedCornerShape(18.dp)),
                contentAlignment = Alignment.Center,
            ) {
                Image(
                    painter = painterResource(id = R.mipmap.ic_launcher_foreground),
                    contentDescription = "Verner",
                    modifier = Modifier.size(56.dp).clip(RoundedCornerShape(14.dp)),
                )
            }
            Spacer(Modifier.height(14.dp))
            Text(
                text = "Verner",
                style = MaterialTheme.typography.headlineSmall,
                fontWeight = FontWeight.ExtraBold,
                color = darkInk,
            )
            Spacer(Modifier.height(4.dp))
            Text(
                text = "Welcome back! Log in to continue learning",
                style = MaterialTheme.typography.bodyMedium,
                color = mutedInk,
                textAlign = TextAlign.Center,
            )
            Spacer(Modifier.height(24.dp))

            Column(modifier = Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text("Email", style = MaterialTheme.typography.labelLarge, fontWeight = FontWeight.SemiBold, color = darkInk)
                val emailError = submittedEmpty && email.isBlank()
                OutlinedTextField(
                    value = email,
                    onValueChange = { email = it },
                    placeholder = { Text("Enter your email address", color = mutedInk) },
                    leadingIcon = { Icon(Icons.Filled.Mail, contentDescription = null, tint = mutedInk) },
                    singleLine = true,
                    isError = emailError,
                    shape = RoundedCornerShape(12.dp),
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedContainerColor = androidx.compose.ui.graphics.Color.White,
                        unfocusedContainerColor = androidx.compose.ui.graphics.Color.White,
                        focusedBorderColor = brandTeal,
                        unfocusedBorderColor = fieldBorder,
                        errorBorderColor = errorRed,
                        focusedTextColor = darkInk,
                        unfocusedTextColor = darkInk,
                        cursorColor = brandTeal,
                    ),
                    keyboardOptions = KeyboardOptions(
                        keyboardType = KeyboardType.Email,
                        imeAction = ImeAction.Next,
                    ),
                    modifier = Modifier.fillMaxWidth(),
                )
                if (emailError) {
                    Text("Please enter your email", style = MaterialTheme.typography.labelSmall, color = errorRed)
                }
            }

            Spacer(Modifier.height(14.dp))

            Column(modifier = Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text("Password", style = MaterialTheme.typography.labelLarge, fontWeight = FontWeight.SemiBold, color = darkInk)
                val passwordError = submittedEmpty && password.isBlank()
                OutlinedTextField(
                    value = password,
                    onValueChange = { password = it },
                    placeholder = { Text("Enter your password", color = mutedInk) },
                    leadingIcon = { Icon(Icons.Filled.Lock, contentDescription = null, tint = mutedInk) },
                    trailingIcon = {
                        IconButton(onClick = { showPassword = !showPassword }) {
                            Icon(
                                if (showPassword) Icons.Filled.VisibilityOff else Icons.Filled.Visibility,
                                contentDescription = if (showPassword) "Hide password" else "Show password",
                                tint = if (passwordError) errorRed else mutedInk,
                            )
                        }
                    },
                    singleLine = true,
                    isError = passwordError,
                    shape = RoundedCornerShape(12.dp),
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedContainerColor = androidx.compose.ui.graphics.Color.White,
                        unfocusedContainerColor = androidx.compose.ui.graphics.Color.White,
                        focusedBorderColor = brandTeal,
                        unfocusedBorderColor = fieldBorder,
                        errorBorderColor = errorRed,
                        focusedTextColor = darkInk,
                        unfocusedTextColor = darkInk,
                        cursorColor = brandTeal,
                    ),
                    visualTransformation = if (showPassword) VisualTransformation.None else PasswordVisualTransformation(),
                    keyboardOptions = KeyboardOptions(
                        keyboardType = KeyboardType.Password,
                        imeAction = ImeAction.Done,
                    ),
                    keyboardActions = KeyboardActions(
                        onDone = {
                            if (email.isBlank() || password.isBlank()) {
                                submittedEmpty = true
                            } else if (!busy) {
                                lastAuthViaGoogle = false
                                viewModel.login(email, password)
                            }
                        },
                    ),
                    modifier = Modifier.fillMaxWidth(),
                )
                if (passwordError) {
                    Text("Please enter your password", style = MaterialTheme.typography.labelSmall, color = errorRed)
                }
            }

            Box(modifier = Modifier.fillMaxWidth(), contentAlignment = Alignment.CenterEnd) {
                TextButton(
                    onClick = onForgotPassword,
                    contentPadding = PaddingValues(horizontal = 4.dp, vertical = 4.dp),
                ) {
                    Text(
                        "Forgot Password?",
                        style = MaterialTheme.typography.labelLarge,
                        fontWeight = FontWeight.SemiBold,
                        color = brandTeal,
                    )
                }
            }

            if (!lastAuthViaGoogle) {
                AuthFeedback(message = state.error)
            }
            AuthFeedback(message = state.info, tone = AuthFeedbackTone.INFO)

            Spacer(Modifier.height(6.dp))

            Button(
                onClick = {
                    if (email.isBlank() || password.isBlank()) {
                        submittedEmpty = true
                    } else {
                        lastAuthViaGoogle = false
                        viewModel.login(email, password)
                    }
                },
                enabled = !busy,
                shape = RoundedCornerShape(12.dp),
                colors = ButtonDefaults.buttonColors(
                    containerColor = brandTeal,
                    contentColor = androidx.compose.ui.graphics.Color.White,
                ),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(52.dp),
            ) {
                if (state.loading) {
                    CalmSpinner(size = 20.dp, strokeWidth = 2.dp, color = androidx.compose.ui.graphics.Color.White)
                } else {
                    Icon(Icons.AutoMirrored.Filled.ArrowForward, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(Modifier.width(8.dp))
                    Text("Log In", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                }
            }

            Spacer(Modifier.height(18.dp))
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                HorizontalDivider(modifier = Modifier.weight(1f), color = androidx.compose.ui.graphics.Color(0xFFE2E8F0))
                Text("OR", style = MaterialTheme.typography.labelSmall, color = mutedInk)
                HorizontalDivider(modifier = Modifier.weight(1f), color = androidx.compose.ui.graphics.Color(0xFFE2E8F0))
            }
            Spacer(Modifier.height(18.dp))

            GoogleSignInButton(
                onClick = startGoogleSignIn,
                enabled = !busy,
                loading = googleBusy,
                modifier = Modifier.fillMaxWidth(),
            )
            val googleFeedback = googleSignInError ?: if (lastAuthViaGoogle) state.error else null
            if (!googleFeedback.isNullOrBlank()) {
                Spacer(Modifier.height(10.dp))
                AuthFeedback(message = googleFeedback)
            }

            Spacer(Modifier.height(24.dp))
            Row(
                horizontalArrangement = Arrangement.Center,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text(
                    "Don't have an account? ",
                    style = MaterialTheme.typography.bodyMedium,
                    color = mutedInk,
                )
                Text(
                    "Create Account",
                    style = MaterialTheme.typography.bodyMedium,
                    fontWeight = FontWeight.Bold,
                    color = brandTeal,
                    modifier = Modifier.clickable(onClick = onSignup),
                )
            }
            Spacer(Modifier.height(16.dp))
        }
    }
}

@Composable
internal fun AuthTopBar(
    onBack: (() -> Unit)? = null,
    trailingAction: (@Composable () -> Unit)? = null,
) {
    val palette = LocalRnPalette.current
    val colors = MaterialTheme.colorScheme
    Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween,
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            if (onBack != null) {
                Box(
                    modifier = Modifier
                        .size(38.dp)
                        .clip(CircleShape)
                        .background(palette.cardFill)
                        .border(1.dp, palette.cardBorder, CircleShape)
                        .clickable(onClick = onBack),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                        contentDescription = "Back",
                        tint = colors.onBackground,
                        modifier = Modifier.size(18.dp),
                    )
                }
            }
            Row(
                modifier = Modifier
                    .clip(CircleShape)
                    .background(palette.cardFill)
                    .border(1.dp, palette.cardBorder, CircleShape)
                    .padding(horizontal = 12.dp, vertical = 6.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Box(
                    modifier = Modifier
                        .size(22.dp)
                        .clip(RnShapes.xs)
                        .background(colors.primaryContainer),
                    contentAlignment = Alignment.Center,
                ) {
                    Text(
                        "V",
                        style = MaterialTheme.typography.labelMedium,
                        fontWeight = FontWeight.ExtraBold,
                        color = colors.onPrimaryContainer,
                    )
                }
                Spacer(Modifier.width(8.dp))
                Text(
                    "Verner",
                    style = MaterialTheme.typography.titleSmall,
                    fontWeight = FontWeight.Bold,
                    color = colors.onBackground,
                )
            }
        }

        // Theme controls were removed from the auth screens — the picker lives
        // in Settings, so the top bar carries only the caller's trailing action
        // (e.g. the welcome Skip pill).
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            trailingAction?.invoke()
        }
    }
}

@Composable
internal fun AuthHeroHeader(
    icon: ImageVector? = null,
    logo: Boolean = false,
    kicker: String,
    title: String,
    subtitle: String,
) {
    val palette = LocalRnPalette.current
    val colors = MaterialTheme.colorScheme
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier.fillMaxWidth(),
    ) {
        Box(
            modifier = Modifier
                .size(76.dp)
                .clip(CircleShape)
                .background(palette.cardFill),
            contentAlignment = Alignment.Center,
        ) {
            Box(
                modifier = Modifier
                    .size(56.dp)
                    .clip(CircleShape)
                    .background(colors.primaryContainer)
                    .border(1.dp, palette.cardBorder, CircleShape),
                contentAlignment = Alignment.Center,
            ) {
                if (logo) {
                    // The app logo replaces an icon here (owner direction).
                    // ic_launcher_foreground is a raster PNG; ic_launcher itself
                    // resolves to an adaptive-icon XML that painterResource
                    // cannot load on API 26+.
                    Image(
                        painter = painterResource(R.mipmap.ic_launcher_foreground),
                        contentDescription = "Verner",
                        modifier = Modifier.size(56.dp).clip(CircleShape),
                    )
                } else if (icon != null) {
                    Icon(
                        imageVector = icon,
                        contentDescription = null,
                        tint = colors.onPrimaryContainer,
                        modifier = Modifier.size(26.dp),
                    )
                }
            }
        }
        Spacer(Modifier.height(12.dp))
        Box(
            modifier = Modifier
                .clip(CircleShape)
                .background(palette.cardFill)
                .border(1.dp, palette.cardBorder, CircleShape)
                .padding(horizontal = 14.dp, vertical = 4.dp),
        ) {
            Text(
                text = kicker,
                style = MaterialTheme.typography.labelSmall.copy(letterSpacing = 0.8.sp),
                color = colors.onBackground,
                fontWeight = FontWeight.Bold,
            )
        }
        Spacer(Modifier.height(10.dp))
        Text(
            text = title,
            style = MaterialTheme.typography.headlineMedium,
            fontWeight = FontWeight.ExtraBold,
            color = colors.onBackground,
            textAlign = TextAlign.Center,
        )
        Spacer(Modifier.height(6.dp))
        Text(
            text = subtitle,
            style = MaterialTheme.typography.bodyMedium,
            color = colors.onSurfaceVariant,
            textAlign = TextAlign.Center,
        )
    }
}

@Composable
internal fun AuthModeTabs(
    isLogin: Boolean,
    onSelectLogin: () -> Unit,
    onSelectSignup: () -> Unit,
) {
    val palette = LocalRnPalette.current
    val colors = MaterialTheme.colorScheme
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clip(CircleShape)
            .background(colors.surfaceVariant.copy(alpha = 0.45f))
            .border(1.dp, palette.cardBorder, CircleShape)
            .padding(4.dp),
        horizontalArrangement = Arrangement.spacedBy(4.dp),
    ) {
        listOf(
            Triple("Sign in", isLogin, onSelectLogin),
            Triple("Create account", !isLogin, onSelectSignup),
        ).forEach { (label, active, onClick) ->
            Box(
                modifier = Modifier
                    .weight(1f)
                    .clip(CircleShape)
                    .background(if (active) colors.primary else colors.surface.copy(alpha = 0f))
                    .clickable(enabled = !active, onClick = onClick)
                    .padding(vertical = 10.dp),
                contentAlignment = Alignment.Center,
            ) {
                Text(
                    text = label,
                    style = MaterialTheme.typography.labelLarge,
                    fontWeight = if (active) FontWeight.Bold else FontWeight.Medium,
                    color = if (active) colors.onPrimary else colors.onSurfaceVariant,
                )
            }
        }
    }
}

@Composable
internal fun AuthDividerRow(label: String) {
    val colors = MaterialTheme.colorScheme
    Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        HorizontalDivider(modifier = Modifier.weight(1f), color = colors.outlineVariant)
        Text(
            text = label,
            style = MaterialTheme.typography.labelSmall,
            color = colors.onSurfaceVariant,
        )
        HorizontalDivider(modifier = Modifier.weight(1f), color = colors.outlineVariant)
    }
}

@Composable
internal fun authFieldColors(): TextFieldColors {
    val palette = LocalRnPalette.current
    val colors = MaterialTheme.colorScheme
    return OutlinedTextFieldDefaults.colors(
        focusedContainerColor = colors.surfaceVariant.copy(alpha = 0.36f),
        unfocusedContainerColor = colors.surfaceVariant.copy(alpha = 0.22f),
        focusedBorderColor = colors.primary,
        unfocusedBorderColor = palette.cardBorder,
        focusedTextColor = colors.onSurface,
        unfocusedTextColor = colors.onSurface,
        focusedLabelColor = colors.primary,
        unfocusedLabelColor = colors.onSurfaceVariant,
        focusedLeadingIconColor = colors.primary,
        unfocusedLeadingIconColor = colors.onSurfaceVariant,
        focusedTrailingIconColor = colors.onSurface,
        unfocusedTrailingIconColor = colors.onSurfaceVariant,
        focusedPlaceholderColor = colors.onSurfaceVariant.copy(alpha = 0.7f),
        unfocusedPlaceholderColor = colors.onSurfaceVariant.copy(alpha = 0.7f),
        cursorColor = colors.primary,
    )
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
            tint = MaterialTheme.colorScheme.primary,
            modifier = Modifier.size(16.dp),
        )
        Spacer(Modifier.width(6.dp))
        Text(
            "Protected session · Synced across app & web",
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
    }
}
