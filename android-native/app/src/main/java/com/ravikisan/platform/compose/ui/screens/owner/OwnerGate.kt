package com.ravikisan.platform.compose.ui.screens.owner

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.ravikisan.platform.compose.core.contract.UserDto
import com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel
import com.ravikisan.platform.compose.ui.screens.study.studyAccessLevelFor

/**
 * Owner-console gate, mirroring `frontend/app/owner/layout.tsx`:
 *  - signed out  → sign-in prompt (web redirects to /login?next=/owner);
 *  - signed in but not an owner → "Owner access only" card;
 *  - owner (allowlisted email or a live role:"owner" grant) → content.
 *
 * The same rung resolver as the rest of the app (`studyAccessLevelFor`) is
 * used, so the native gate and the backend `ownerGate` agree on who is owner.
 */
@Composable
fun OwnerGate(
    user: UserDto?,
    onOpenAuth: () -> Unit = {},
    onGoHome: () -> Unit = {},
    content: @Composable () -> Unit,
) {
    val isOwner = studyAccessLevelFor(user) == StudyAccessLevel.OWNER
    if (isOwner) {
        content()
        return
    }
    val signedIn = user != null
    Column(
        Modifier
            .fillMaxWidth()
            .padding(24.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center,
    ) {
        Card(
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant),
        ) {
            Column(
                Modifier.padding(32.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                Text(
                    if (signedIn) "Owner access only" else "Sign in for the owner console",
                    style = MaterialTheme.typography.headlineSmall,
                    fontWeight = FontWeight.ExtraBold,
                    textAlign = TextAlign.Center,
                )
                Text(
                    if (signedIn) {
                        "This area is not available for your account."
                    } else {
                        "The owner console opens for the operator account after sign-in."
                    },
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    textAlign = TextAlign.Center,
                )
                if (!signedIn) {
                    Button(onClick = onOpenAuth) { Text("Sign in") }
                }
                OutlinedButton(onClick = onGoHome) { Text("Go to my home") }
            }
        }
    }
}
