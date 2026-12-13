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
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Mail
import androidx.compose.material.icons.filled.Palette
import androidx.compose.material.icons.filled.Visibility
import androidx.compose.material.icons.filled.VisibilityOff
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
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
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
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
import com.ravikisan.platform.compose.core.design.RnDesign
import com.ravikisan.platform.compose.core.theme.ThemeMode
import com.ravikisan.platform.compose.core.theme.ThemePreference
import com.ravikisan.platform.compose.data.auth.GoogleSignInManager
import com.ravikisan.platform.compose.data.auth.GoogleSignInResult
import com.ravikisan.platform.compose.ui.components.auth.AuthCard
import com.ravikisan.platform.compose.ui.components.auth.AuthConsent
import com.ravikisan.platform.compose.ui.components.auth.AuthFeedback
import com.ravikisan.platform.compose.ui.components.auth.AuthFeedbackTone
import com.ravikisan.platform.compose.ui.components.auth.GoogleSignInButton
import com.ravikisan.platform.compose.ui.components.common.CalmSpinner
import com.ravikisan.platform.compose.ui.components.shell.ThemeMenuContent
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
                    icon = Icons.Filled.Lock,
                    kicker = "YOUR NEB STUDY SPACE",
                    title = "Welcome back",
                    subtitle = "Sign in to sync notes, streaks, and Veer AI across app & web.",
                )
                Spacer(Modifier.height(20.dp))

                AuthCard {
                    AuthModeTabs(
                        isLogin = true,
                        onSelectLogin = {},
                        onSelectSignup = onSignup,
                    )

                    GoogleSignInButton(
                        onClick = startGoogleSignIn,
                        enabled = !busy,
                        loading = googleBusy,
                        modifier = Modifier.fillMaxWidth(),
                    )

                    AuthFeedback(
                        message = googleSignInError ?: if (lastAuthViaGoogle) state.error else null,
                    )

                    AuthDividerRow(label = "or continue with email")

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
                    shape = RoundedCornerShape(16.dp),
                    colors = authFieldColors(),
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

                Box(modifier = Modifier.fillMaxWidth(), contentAlignment = Alignment.CenterEnd) {
                    TextButton(
                        onClick = onForgotPassword,
                        contentPadding = PaddingValues(horizontal = 8.dp, vertical = 2.dp),
                    ) {
                        Text(
                            "Forgot password?",
                            style = MaterialTheme.typography.labelMedium,
                            fontWeight = FontWeight.SemiBold,
                            color = colors.primary,
                        )
                    }
                }

                if (!lastAuthViaGoogle) {
                    AuthFeedback(message = state.error)
                }
                AuthFeedback(message = state.info, tone = AuthFeedbackTone.INFO)

                Button(
                    onClick = {
                        lastAuthViaGoogle = false
                        viewModel.login(email, password)
                    },
                    enabled = !busy && email.isNotBlank() && password.isNotBlank(),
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
                            "Sign in",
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

                AuthConsent(onOpenTerms = onOpenTerms, onOpenPrivacy = onOpenPrivacy)
            }

            Spacer(Modifier.height(14.dp))
            Box(
                modifier = Modifier
                    .clip(CircleShape)
                    .background(palette.cardFill)
                    .border(1.dp, palette.cardBorder, CircleShape)
                    .clickable(onClick = onSignup)
                    .padding(horizontal = 18.dp, vertical = 10.dp),
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    Text(
                        "New here?",
                        style = MaterialTheme.typography.bodySmall,
                        color = colors.onSurfaceVariant,
                    )
                    Text(
                        "Create an account",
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

        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            AuthThemePill()
            trailingAction?.invoke()
        }
    }
}

@Composable
internal fun AuthThemePill() {
    val context = LocalContext.current
    val themePref = remember(context) { ThemePreference(context) }
    val currentTheme by themePref.observeThemeMode().collectAsState()
    val themesEnabled by themePref.observeThemesEnabled().collectAsState()
    val themeIntensity by themePref.observeThemeIntensity().collectAsState()
    val palette = LocalRnPalette.current
    val colors = MaterialTheme.colorScheme
    var open by remember { mutableStateOf(false) }

    Box {
        Row(
            modifier = Modifier
                .clip(CircleShape)
                .background(palette.cardFill)
                .border(1.dp, palette.cardBorder, CircleShape)
                .clickable { open = true }
                .padding(horizontal = 12.dp, vertical = 7.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(6.dp),
        ) {
            Box(
                modifier = Modifier
                    .size(12.dp)
                    .clip(CircleShape)
                    .background(Brush.linearGradient(palette.swatch)),
            )
            Icon(
                imageVector = Icons.Filled.Palette,
                contentDescription = "Choose theme",
                tint = colors.onBackground,
                modifier = Modifier.size(15.dp),
            )
        }
        DropdownMenu(
            expanded = open,
            onDismissRequest = { open = false },
            modifier = Modifier.width(248.dp),
        ) {
            ThemeMenuContent(
                themeMode = currentTheme,
                themesEnabled = themesEnabled,
                themeIntensity = themeIntensity,
                onToggleThemesEnabled = { themePref.toggleThemesEnabled() },
                onSelectIntensity = { themePref.setThemeIntensity(it) },
                onSelectTheme = { themePref.setThemeMode(it) },
                onDismiss = { open = false },
            )
        }
    }
}

@Composable
internal fun AuthHeroHeader(
    icon: ImageVector,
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
                Icon(
                    imageVector = icon,
                    contentDescription = null,
                    tint = colors.onPrimaryContainer,
                    modifier = Modifier.size(26.dp),
                )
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
