package com.ravikisan.platform.compose.ui.screens.auth

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Mail
import androidx.compose.material.icons.filled.MarkEmailRead
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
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
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ravikisan.platform.compose.core.design.RnDesign
import com.ravikisan.platform.compose.ui.components.auth.AuthCard
import com.ravikisan.platform.compose.ui.components.auth.AuthFeedback
import com.ravikisan.platform.compose.ui.components.common.CalmSpinner
import com.ravikisan.platform.compose.ui.theme.LocalRnPalette
import com.ravikisan.platform.compose.ui.theme.RnWelcomeThemeScope

@Composable
fun ForgotPasswordScreen(
    onBackToLogin: () -> Unit,
    modifier: Modifier = Modifier,
    viewModel: AuthViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    var email by remember { mutableStateOf("") }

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
            AuthTopBar(onBack = onBackToLogin)
            Spacer(Modifier.height(18.dp))

            AuthHeroHeader(
                icon = if (state.resetEmailSent) Icons.Filled.MarkEmailRead else Icons.Filled.Mail,
                kicker = "ACCOUNT RECOVERY",
                title = if (state.resetEmailSent) "Check your inbox" else "Reset your password",
                subtitle = if (state.resetEmailSent) {
                    "If an account exists for $email, a password reset link is on its way."
                } else {
                    "Enter your registered email and we'll send you a secure reset link."
                },
            )
            Spacer(Modifier.height(20.dp))

            AuthCard {
                if (state.resetEmailSent) {
                    Text(
                        "It can take a minute or two to arrive — please check your spam folder as well.",
                        style = MaterialTheme.typography.bodySmall,
                        color = colors.onSurfaceVariant,
                        textAlign = TextAlign.Center,
                        modifier = Modifier.fillMaxWidth(),
                    )
                    Button(
                        onClick = onBackToLogin,
                        shape = CircleShape,
                        colors = ButtonDefaults.buttonColors(
                            containerColor = colors.primary,
                            contentColor = colors.onPrimary,
                        ),
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(52.dp),
                    ) {
                        Text("Back to sign in", fontWeight = FontWeight.Bold)
                    }
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(48.dp)
                            .clip(CircleShape)
                            .background(colors.surfaceVariant.copy(alpha = 0.45f))
                            .border(1.dp, palette.cardBorder, CircleShape)
                            .clickable { viewModel.resetRecoveryState() },
                        contentAlignment = Alignment.Center,
                    ) {
                        Text(
                            "Use a different email",
                            style = MaterialTheme.typography.labelLarge,
                            fontWeight = FontWeight.SemiBold,
                            color = colors.onSurface,
                        )
                    }
                } else {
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
                            imeAction = ImeAction.Done,
                        ),
                        keyboardActions = KeyboardActions(
                            onDone = {
                                if (!state.loading && email.isNotBlank()) {
                                    viewModel.requestPasswordReset(email)
                                }
                            },
                        ),
                        modifier = Modifier.fillMaxWidth(),
                    )

                    AuthFeedback(message = state.error)

                    Button(
                        onClick = { viewModel.requestPasswordReset(email) },
                        enabled = !state.loading && email.isNotBlank(),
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
                                "Send reset link",
                                style = MaterialTheme.typography.titleSmall,
                                fontWeight = FontWeight.Bold,
                            )
                        }
                    }

                    TextButton(
                        onClick = onBackToLogin,
                        modifier = Modifier.align(Alignment.CenterHorizontally),
                    ) {
                        Text("Back to sign in", fontWeight = FontWeight.SemiBold)
                    }
                }
            }

            Spacer(Modifier.height(18.dp))
            AuthTrustFooter()
        }
        }
    }
}
