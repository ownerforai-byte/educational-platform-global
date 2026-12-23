package com.ravikisan.platform.compose.ui.screens.legal

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.MailOutline
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.Button
import androidx.compose.material3.FilledTonalButton
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ravikisan.platform.compose.core.design.RnDesign
import com.ravikisan.platform.compose.core.contract.UserDto
import com.ravikisan.platform.compose.core.i18n.LocalStrings
import com.ravikisan.platform.compose.navigation.Routes

/**
 * Account & data deletion — native, structured page (Phase B follow-up).
 *
 * Replaces the generic [com.ravikisan.platform.compose.ui.components.policy.PolicyScreen]
 * rendering of `assets/policy/pages.json`. The copy is verbatim from
 * `frontend/app/legal/delete-account/page.tsx`; only the presentation changed:
 * a category pill header, a security callout, a scope list, actions and a
 * retention disclosure.
 *
 * The email is never printed as a raw `mailto:` string — it goes through
 * [LocalUriHandler] with a properly encoded subject, which is what produced the
 * broken `sahrocky81@https://gmail.com` text on the web page.
 */
private const val PACKAGE_NAME = "com.ravikisan.platform"
private const val UPDATED = "1 November 2026"

private const val BODY =
    "For Ravikisan's Platform (com.ravikisan.platform), sign in and use the request form, " +
        "or email us from your account email with the subject \u201cAccount deletion request\u201d. " +
        "You do not need to reinstall the app or obtain premium access."

private const val SECURITY_BODY =
    "Support verifies account ownership before acting. Treat any request for a password, " +
        "one-time code, or session token as unsafe."

private const val RETENTION =
    "Support confirms completion or explains any data that must be retained for a legal or " +
        "security obligation, its purpose and retention period. Provider backups may expire on " +
        "their separate retention schedule."

private const val STATUS_LINE =
    "Contact support for request status. Sign in to send a request using your existing account."

/** Features & records permanently erased once an account deletion request is verified. */
private val SCOPE: List<String> = listOf(
    "Your sign-in account and linked authentication profile",
    "NEB Classes 6–12 learning progress, streaks, and mastery stats",
    "Verner AI tutor conversations and study history",
    "Sparks wallet balance, plan receipts, and referral records",
    "Private notes, flashcards (SRS), bookmarks, and uploaded files",
)

@Composable
fun AccountDeletionScreen(
    user: UserDto?,
    onNavigateRoute: (String) -> Unit,
    modifier: Modifier = Modifier,
) {
    val strings = LocalStrings.current
    val uriHandler = LocalUriHandler.current
    val scheme = MaterialTheme.colorScheme
    val signedIn = user?.id != null

    Box(
        modifier = modifier
            .fillMaxSize()
            .background(scheme.surfaceContainerLowest),
        contentAlignment = Alignment.TopCenter,
    ) {
        LazyColumn(
            modifier = Modifier
                .widthIn(max = RnDesign.FormMaxWidth)
                .fillMaxSize(),
            contentPadding = PaddingValues(
                start = RnDesign.ScreenPadding,
                end = RnDesign.ScreenPadding,
                top = RnDesign.ScreenPadding,
                bottom = RnDesign.ScreenPaddingWide,
            ),
            verticalArrangement = Arrangement.spacedBy(RnDesign.SectionSpacing),
        ) {
            item(key = "header") {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text(
                        text = "LEGAL \u00b7 ACCOUNT",
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.Bold,
                        color = scheme.primary,
                        modifier = Modifier
                            .clip(RnDesign.PillShape)
                            .background(scheme.primaryContainer)
                            .padding(horizontal = 10.dp, vertical = 4.dp),
                    )
                    Text(
                        text = "Account and data deletion",
                        style = MaterialTheme.typography.headlineMedium,
                        fontWeight = FontWeight.Bold,
                        color = scheme.onSurface,
                    )
                    Row(
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        MetaPill(PACKAGE_NAME, monospace = true)
                        MetaPill("Last updated: $UPDATED")
                    }
                }
            }

            item(key = "security") {
                Surface(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RnDesign.CardShape,
                    color = scheme.errorContainer,
                    contentColor = scheme.onErrorContainer,
                ) {
                    Row(
                        modifier = Modifier.padding(RnDesign.CardPadding),
                        horizontalArrangement = Arrangement.spacedBy(12.dp),
                    ) {
                        Icon(
                            imageVector = Icons.Filled.Warning,
                            contentDescription = null,
                            modifier = Modifier.size(20.dp),
                        )
                        Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            Text(
                                text = "Never send a password",
                                style = MaterialTheme.typography.titleSmall,
                                fontWeight = FontWeight.Bold,
                            )
                            Text(
                                text = SECURITY_BODY,
                                style = MaterialTheme.typography.bodySmall.copy(
                                    lineHeight = RnDesign.BodyLineHeight,
                                ),
                            )
                        }
                    }
                }
            }

            item(key = "scope") {
                CardSurface {
                    Text(
                        text = "Permanently delete",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold,
                        color = scheme.onSurface,
                    )
                    Text(
                        text = "Once your ownership is verified, all of your platform features and saved records below are erased:",
                        style = MaterialTheme.typography.bodySmall.copy(
                            lineHeight = RnDesign.BodyLineHeight,
                        ),
                        color = scheme.onSurfaceVariant,
                        modifier = Modifier.padding(top = 4.dp),
                    )
                    Spacer(Modifier.height(10.dp))
                    SCOPE.forEach { item ->
                        Row(
                            modifier = Modifier.padding(vertical = 4.dp),
                            horizontalArrangement = Arrangement.spacedBy(10.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Icon(
                                imageVector = Icons.Filled.CheckCircle,
                                contentDescription = null,
                                tint = scheme.primary,
                                modifier = Modifier.size(18.dp),
                            )
                            Text(
                                text = item,
                                style = MaterialTheme.typography.bodyMedium,
                                color = scheme.onSurface,
                            )
                        }
                    }
                    Spacer(Modifier.height(10.dp))
                    Text(
                        text = "This action can't be undone — once permanently deleted, your Verner history, sparks, and saved study progress are gone for good and cannot be recovered.",
                        style = MaterialTheme.typography.bodySmall.copy(
                            lineHeight = RnDesign.BodyLineHeight,
                            fontWeight = FontWeight.Bold,
                        ),
                        color = scheme.error,
                    )
                }
            }

            item(key = "body") {
                CardSurface {
                    Text(
                        text = BODY,
                        style = MaterialTheme.typography.bodyMedium.copy(
                            lineHeight = RnDesign.BodyLineHeight,
                        ),
                        color = scheme.onSurface,
                    )
                    Text(
                        text = STATUS_LINE,
                        style = MaterialTheme.typography.bodySmall.copy(
                            lineHeight = RnDesign.BodyLineHeight,
                        ),
                        color = scheme.onSurfaceVariant,
                        modifier = Modifier.padding(top = 10.dp),
                    )
                    Spacer(Modifier.height(16.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        Button(
                            onClick = {
                                onNavigateRoute(if (signedIn) Routes.FEEDBACK else Routes.AUTH_LOGIN)
                            },
                            shape = RnDesign.ButtonShape,
                        ) {
                            Icon(
                                imageVector = Icons.Filled.CheckCircle,
                                contentDescription = null,
                                modifier = Modifier.size(18.dp),
                            )
                            Spacer(Modifier.size(8.dp))
                            Text(
                                text = if (signedIn) "Open request form" else "Sign in to request",
                                style = MaterialTheme.typography.labelLarge,
                                fontWeight = FontWeight.SemiBold,
                            )
                        }
                        FilledTonalButton(
                            onClick = {
                                uriHandler.openUri(
                                    "mailto:${strings.supportEmail}" +
                                        "?subject=Account%20deletion%20request",
                                )
                            },
                            shape = RnDesign.ButtonShape,
                        ) {
                            Icon(
                                imageVector = Icons.Filled.MailOutline,
                                contentDescription = null,
                                modifier = Modifier.size(18.dp),
                            )
                            Spacer(Modifier.size(8.dp))
                            Text(
                                text = "Email support",
                                style = MaterialTheme.typography.labelLarge,
                                fontWeight = FontWeight.SemiBold,
                            )
                        }
                    }
                    Text(
                        text = strings.supportEmail,
                        style = MaterialTheme.typography.labelMedium,
                        fontFamily = FontFamily.Monospace,
                        color = scheme.onSurfaceVariant,
                        modifier = Modifier.padding(top = 10.dp),
                    )
                }
            }

            item(key = "retention") {
                Surface(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RnDesign.CardShape,
                    color = scheme.surfaceVariant.copy(alpha = 0.6f),
                    contentColor = scheme.onSurfaceVariant,
                ) {
                    Column(
                        modifier = Modifier.padding(RnDesign.CardPadding),
                        verticalArrangement = Arrangement.spacedBy(4.dp),
                    ) {
                        Text(
                            text = "Retention and backups",
                            style = MaterialTheme.typography.titleSmall,
                            fontWeight = FontWeight.Bold,
                            color = scheme.onSurface,
                        )
                        Text(
                            text = RETENTION,
                            style = MaterialTheme.typography.bodySmall.copy(
                                lineHeight = RnDesign.BodyLineHeight,
                            ),
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun MetaPill(text: String, monospace: Boolean = false) {
    Surface(
        shape = RnDesign.PillShape,
        color = MaterialTheme.colorScheme.surfaceVariant,
        contentColor = MaterialTheme.colorScheme.onSurfaceVariant,
    ) {
        Text(
            text = text,
            style = if (monospace) {
                MaterialTheme.typography.labelSmall.copy(fontFamily = FontFamily.Monospace)
            } else {
                MaterialTheme.typography.labelSmall
            },
            fontSize = 11.sp,
            modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
        )
    }
}

@Composable
private fun CardSurface(content: @Composable androidx.compose.foundation.layout.ColumnScope.() -> Unit) {
    val scheme = MaterialTheme.colorScheme
    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .border(RnDesign.Hairline, scheme.outlineVariant, RnDesign.CardShape),
        shape = RnDesign.CardShape,
        color = scheme.surface,
    ) {
        Column(modifier = Modifier.padding(RnDesign.CardPadding), content = content)
    }
}
