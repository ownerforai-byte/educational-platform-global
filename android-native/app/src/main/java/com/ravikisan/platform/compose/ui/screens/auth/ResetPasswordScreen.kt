package com.ravikisan.platform.compose.ui.screens.auth

import androidx.compose.foundation.layout.Column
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
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Visibility
import androidx.compose.material.icons.filled.VisibilityOff
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.Button
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ravikisan.platform.compose.ui.components.auth.PasswordStrength
import com.ravikisan.platform.compose.ui.components.common.CalmSpinner
import com.ravikisan.platform.compose.ui.theme.RnWelcomeThemeScope

/**
 * Reset password landing, mirroring the web `reset-password-form.tsx`.
 * Recovery links carry either a Supabase PKCE `code` or a Firebase `oobCode`;
 * without one the link is treated as missing/expired.
 */
@Composable
fun ResetPasswordScreen(
    code: String?,
    oobCode: String?,
    onBackToLogin: () -> Unit,
    onRequestNewLink: () -> Unit,
    modifier: Modifier = Modifier,
    viewModel: AuthViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    var password by remember { mutableStateOf("") }
    var confirm by remember { mutableStateOf("") }
    var showPassword by remember { mutableStateOf(false) }
    var mismatch by remember { mutableStateOf(false) }
    val hasProof = !code.isNullOrBlank() || !oobCode.isNullOrBlank()

    RnWelcomeThemeScope(modifier = modifier) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .statusBarsPadding()
                .imePadding()
                .verticalScroll(rememberScrollState())
                .padding(24.dp),
        ) {
        AuthKicker()
        Spacer(Modifier.height(12.dp))
        Text("Set a new password", style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold)
        Spacer(Modifier.height(4.dp))
        Text(
            "Choose a new password for your account.",
            style = MaterialTheme.typography.bodyMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
        Spacer(Modifier.height(20.dp))

        when {
            state.passwordUpdated -> {
                Icon(
                    Icons.Filled.CheckCircle,
                    contentDescription = null,
                    tint = MaterialTheme.colorScheme.primary,
                    modifier = Modifier
                        .align(Alignment.CenterHorizontally)
                        .size(40.dp),
                )
                Spacer(Modifier.height(12.dp))
                Text(
                    "Password updated",
                    style = MaterialTheme.typography.titleLarge,
                    fontWeight = FontWeight.SemiBold,
                    textAlign = TextAlign.Center,
                    modifier = Modifier.fillMaxWidth(),
                )
                Spacer(Modifier.height(6.dp))
                Text(
                    "Your new password is live. Sign in with it whenever you're ready.",
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    textAlign = TextAlign.Center,
                )
                Spacer(Modifier.height(20.dp))
                Button(onClick = onBackToLogin, modifier = Modifier.fillMaxWidth()) {
                    Text("Sign in now")
                }
            }

            !hasProof -> {
                Icon(
                    Icons.Filled.Warning,
                    contentDescription = null,
                    tint = MaterialTheme.colorScheme.error,
                    modifier = Modifier
                        .align(Alignment.CenterHorizontally)
                        .size(40.dp),
                )
                Spacer(Modifier.height(12.dp))
                Text(
                    "This reset link is missing or expired",
                    style = MaterialTheme.typography.titleLarge,
                    fontWeight = FontWeight.SemiBold,
                    textAlign = TextAlign.Center,
                    modifier = Modifier.fillMaxWidth(),
                )
                Spacer(Modifier.height(6.dp))
                Text(
                    "Recovery links are single-use and short-lived. Ask for a fresh one and open it right away.",
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    textAlign = TextAlign.Center,
                )
                Spacer(Modifier.height(20.dp))
                Button(onClick = onRequestNewLink, modifier = Modifier.fillMaxWidth()) {
                    Text("Request a new link")
                }
            }

            else -> {
                OutlinedTextField(
                    value = password,
                    onValueChange = {
                        password = it
                        if (!mismatch && confirm.isNotEmpty() && it == confirm) mismatch = false
                    },
                    label = { Text("New password") },
                    placeholder = { Text("At least 8 characters") },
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
                        imeAction = ImeAction.Next,
                    ),
                    modifier = Modifier.fillMaxWidth(),
                )
                Spacer(Modifier.height(8.dp))
                PasswordStrength(password)
                Spacer(Modifier.height(12.dp))

                OutlinedTextField(
                    value = confirm,
                    onValueChange = {
                        confirm = it
                        mismatch = it.isNotEmpty() && password != it
                    },
                    label = { Text("Confirm new password") },
                    placeholder = { Text("Repeat the new password") },
                    leadingIcon = { Icon(Icons.Filled.Lock, contentDescription = null) },
                    isError = mismatch,
                    supportingText = if (mismatch) {
                        { Text("Passwords do not match") }
                    } else {
                        null
                    },
                    singleLine = true,
                    visualTransformation = if (showPassword) VisualTransformation.None else PasswordVisualTransformation(),
                    keyboardOptions = KeyboardOptions(
                        keyboardType = KeyboardType.Password,
                        imeAction = ImeAction.Done,
                    ),
                    keyboardActions = KeyboardActions(
                        onDone = {
                            if (!state.loading && password.length >= 8 && password == confirm) {
                                viewModel.updatePassword(password, code, oobCode)
                            }
                        },
                    ),
                    modifier = Modifier.fillMaxWidth(),
                )
                Spacer(Modifier.height(12.dp))

                com.ravikisan.platform.compose.ui.components.auth.AuthFeedback(message = state.error)

                Button(
                    onClick = { viewModel.updatePassword(password, code, oobCode) },
                    enabled = !state.loading && password.length >= 8 && password == confirm,
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    if (state.loading) {
                        CalmSpinner(size = 20.dp, strokeWidth = 2.dp)
                    } else {
                        Text("Update password")
                    }
                }
                Spacer(Modifier.height(4.dp))
                TextButton(onClick = onRequestNewLink, modifier = Modifier.fillMaxWidth()) {
                    Text("Request a new link instead")
                }
            }
        }

        Spacer(Modifier.height(16.dp))
        AuthTrustFooter()
        }
    }
}
