package com.ravikisan.platform.compose.ui.screens.mynotes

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

/**
 * Access-tier gate for the device-local personal sections (/my-notes,
 * /downloads) — the native counterpart of the website's `SparkGate` route mode
 * (`frontend/features/credits/spark-gate.tsx`) over the access ladder
 * (`frontend/lib/core/access-level.ts` + `frontend/features/ai/ai-spark-tiers.ts`).
 *
 * The website gates /my-notes at `minLevel: "member"` and /downloads at
 * `minLevel: "owner"` (`frontend/lib/core/navigation.ts`); a viewer below the
 * rung sees the muted locked card, never the section. This port reproduces
 * that card's copy verbatim (sections.ts title/description + SparkGate lines).
 *
 * Documented deviation: the web resolver reads `email/role/plan/premiumStatus`;
 * the mobile [UserDto] contract (Worker 3-owned) carries `email/role/tier` only,
 * so `tier` is read as the plan equivalent (legacy `plus_20` included). For the
 * two rungs these sections gate on (member = any signed-in account, owner =
 * allowlist/role) the result is identical to `aiSparkTierFor`.
 */
enum class AccessLevel(val rank: Int, val label: String) {
    GUEST(0, "Guest"),
    MEMBER(1, "Member"),
    PLUS(2, "Plus"),
    PRO(3, "Pro"),
    OWNER(4, "Owner"),
}

/** `frontend/lib/owner.ts` — the configured operator account (public allowlist). */
private const val OWNER_EMAIL = "ravikisan1814@gmail.com"

/** Port of `aiSparkTierFor`: owner allowlist/role first, then pro, plus, member. */
fun accessLevelFor(user: UserDto?): AccessLevel {
    if (user == null) return AccessLevel.GUEST
    val email = user.email?.trim()?.lowercase()
    if (email == OWNER_EMAIL) return AccessLevel.OWNER
    val role = user.role?.trim()?.lowercase().orEmpty()
    if (role == "owner") return AccessLevel.OWNER
    val plan = (user.plan ?: user.tier)?.trim()?.lowercase().orEmpty()
    val tier = user.tier?.trim()?.lowercase().orEmpty()
    if (role == "pro" || plan == "pro" || tier == "pro" || user.premiumStatus == true) return AccessLevel.PRO
    if (role == "plus" || plan in PLUS_ALIASES || tier in PLUS_ALIASES) return AccessLevel.PLUS
    return AccessLevel.MEMBER
}

private val PLUS_ALIASES = setOf("plus", "plus_20")

/** Whether [level] reaches at least [min] (guest = 0, owner = 4). */
fun hasLevel(level: AccessLevel, min: AccessLevel): Boolean = level.rank >= min.rank

/** Map the study-side ladder onto the access-gate ladder (same five rungs). */
fun studyToAccessLevel(level: com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel): AccessLevel =
    when (level) {
        com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel.GUEST -> AccessLevel.GUEST
        com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel.MEMBER -> AccessLevel.MEMBER
        com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel.PLUS -> AccessLevel.PLUS
        com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel.PRO -> AccessLevel.PRO
        com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel.OWNER -> AccessLevel.OWNER
    }

/**
 * The website's locked section card (SparkGate route mode) — two variants:
 *
 *  - signed out: "Please sign in" with a Sign in action, because nothing above
 *    Guest is reachable without an account;
 *  - signed in below the rung: "will be added soon", naming the tier it opens
 *    to, instead of "unavailable on this plan".
 *
 * [current] is the viewer's rung and [required] the rung this section needs;
 * callers that only know "locked" can omit both and get the signed-in copy.
 */
@Composable
fun SectionLockedCard(
    title: String,
    description: String,
    onGoHome: () -> Unit,
    current: AccessLevel = AccessLevel.MEMBER,
    required: AccessLevel = AccessLevel.MEMBER,
    onSignIn: (() -> Unit)? = null,
) {
    val signedOut = current == AccessLevel.GUEST
    val heading = if (signedOut) "Please sign in" else "$title will be added soon"
    val body = if (signedOut) {
        "$title is part of the member area. Sign in with your account to open it."
    } else {
        "$title will be added soon for ${required.label} members. $description"
    }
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
                    heading,
                    style = MaterialTheme.typography.headlineSmall,
                    fontWeight = FontWeight.ExtraBold,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    textAlign = TextAlign.Center,
                )
                Text(
                    body,
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    textAlign = TextAlign.Center,
                )
                if (signedOut && onSignIn != null) {
                    Button(onClick = onSignIn) { Text("Sign in") }
                }
                OutlinedButton(onClick = onGoHome) { Text("Go to my home") }
            }
        }
    }
}