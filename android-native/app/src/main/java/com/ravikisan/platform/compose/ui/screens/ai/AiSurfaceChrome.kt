package com.ravikisan.platform.compose.ui.screens.ai

import android.annotation.SuppressLint
import android.webkit.WebView
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import com.ravikisan.platform.compose.core.contract.UserDto
import com.ravikisan.platform.compose.data.repository.AiChatRepository
import com.ravikisan.platform.compose.ui.screens.mynotes.AccessLevel
import com.ravikisan.platform.compose.ui.screens.mynotes.accessLevelFor

/**
 * Shared chrome for the AI surfaces family — the native port of the website's
 * `AiToolShell` header, `AiPlanStrip` meter, `ai-surface-states` trio and the
 * inline `SparkGate` locked card. Copy is preserved verbatim from
 * `frontend/features/ai/components/...` so a failure looks the same everywhere.
 */

/** `DUAL_SPARK_SUMMARY` — frontend/lib/spark-metering.ts, verbatim. */
const val DUAL_SPARK_SUMMARY =
    "Two separate meters: AI sparks for Veer and AI tools; content sparks for note and PYQ unlocks. They never mix."

/** Everything the plan strip renders (website AiPlanStrip state). */
data class SparkStripState(
    val loading: Boolean = true,
    val signedIn: Boolean = false,
    val tierLabel: String = "Guest",
    /** null = unlimited (owner). */
    val limit: Int? = null,
    val used: Int = 0,
    val guestUsed: Int = 0,
    val contentSparks: Int = 0,
) {
    val metered: Boolean get() = limit != null
    val remaining: Int? get() = limit?.let { maxOf(0, it - used) }
    val guestLeft: Int get() = maxOf(0, GUEST_TRIAL_LIMIT - guestUsed)
}

/** Guest trial pool mirror (backend GUEST_DAILY_LIMIT = 3; server attests the real remainder). */
const val GUEST_TRIAL_LIMIT = 3

/**
 * Build the strip from the live `/api/ai/spark` meter (signed-in) or the
 * device-mirrored guest count. A failed read shows 0 used, exactly like the
 * website's catch branch — never an invented allowance.
 */
suspend fun loadSparkStrip(
    repository: AiChatRepository,
    user: UserDto?,
    guestUsed: Int = 0,
): SparkStripState {
    if (user == null) {
        return SparkStripState(loading = false, signedIn = false, guestUsed = guestUsed)
    }
    val level = accessLevelFor(user)
    val usage = repository.sparkUsage().getOrNull()
    return SparkStripState(
        loading = false,
        signedIn = true,
        tierLabel = level.label,
        limit = usage?.limit ?: clientLimitFor(level),
        used = usage?.used ?: 0,
        contentSparks = user.sparkBalance ?: 0,
    )
}

/** Client mirror of AI_SPARK_LIMITS (backend/src/utils/aiSpark.ts) — fallback only. */
private fun clientLimitFor(level: AccessLevel): Int? = when (level) {
    AccessLevel.PLUS -> 25
    AccessLevel.PRO -> 50
    AccessLevel.OWNER -> null
    else -> 0
}

/** The live plan strip — AI spark meter only; content sparks never bill chat. */
@Composable
fun AiPlanStrip(
    state: SparkStripState,
    onSignIn: () -> Unit,
    onOpenProfile: () -> Unit,
    modifier: Modifier = Modifier,
) {
    Card(
        modifier = modifier.fillMaxWidth(),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant),
    ) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            when {
                state.loading -> Text(
                    "Checking your plan...",
                    style = MaterialTheme.typography.labelMedium,
                )
                !state.signedIn -> {
                    val left = state.guestLeft
                    Text(
                        "AI spark trial",
                        style = MaterialTheme.typography.labelLarge,
                        fontWeight = FontWeight.SemiBold,
                    )
                    Text(
                        if (left > 0) "$left AI spark${if (left == 1) "" else "s"} left today · resets at midnight UTC"
                        else "Today's AI sparks used · sign in for a higher daily allowance",
                        style = MaterialTheme.typography.labelMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                    Text(
                        DUAL_SPARK_SUMMARY,
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                    Button(onClick = onSignIn) { Text("Sign in to keep chatting") }
                }
                else -> {
                    Text(
                        "AI spark (${state.tierLabel})",
                        style = MaterialTheme.typography.labelLarge,
                        fontWeight = FontWeight.SemiBold,
                    )
                    Text(
                        if (state.metered) "${state.remaining} of ${state.limit} Veer messages left today · resets at midnight UTC"
                        else "Unlimited AI sparks on the owner plan",
                        style = MaterialTheme.typography.labelMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                    OutlinedButton(onClick = onOpenProfile) {
                        Text("${state.contentSparks} content sparks")
                    }
                    Text(
                        DUAL_SPARK_SUMMARY,
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }
        }
    }
}

/** AiToolShell header: icon chip + title + description (copy per page). */
@Composable
fun AiToolShellHeader(
    title: String,
    description: String,
    modifier: Modifier = Modifier,
) {
    Column(modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(4.dp)) {
        Text(
            title,
            style = MaterialTheme.typography.titleLarge,
            fontWeight = FontWeight.Bold,
        )
        Text(
            description,
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
    }
}

/** `AiLoadingState` — shared spinner copy. */
@Composable
fun AiLoadingState(label: String = "Asking Veer…", modifier: Modifier = Modifier) {
    Row(
        modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(16.dp))
            .background(MaterialTheme.colorScheme.surfaceVariant)
            .padding(24.dp),
        horizontalArrangement = Arrangement.spacedBy(10.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        CircularProgressIndicator(modifier = Modifier.padding(2.dp), strokeWidth = 2.dp)
        Text(label, style = MaterialTheme.typography.bodyMedium)
    }
}

/** `AiErrorState` — "Something went wrong" + the server's human message + retry. */
@Composable
fun AiErrorState(message: String, onRetry: (() -> Unit)? = null, modifier: Modifier = Modifier) {
    Column(
        modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(16.dp))
            .background(MaterialTheme.colorScheme.errorContainer)
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(4.dp),
    ) {
        Text(
            "Something went wrong",
            style = MaterialTheme.typography.labelLarge,
            fontWeight = FontWeight.SemiBold,
            color = MaterialTheme.colorScheme.onErrorContainer,
        )
        Text(
            message,
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onErrorContainer,
        )
        if (onRetry != null) {
            OutlinedButton(onClick = onRetry) { Text("Try again") }
        }
    }
}

/** `AiEmptyState` — dashed empty card. */
@Composable
fun AiEmptyState(
    description: String,
    title: String = "Nothing here yet",
    actionLabel: String? = null,
    onAction: (() -> Unit)? = null,
    modifier: Modifier = Modifier,
) {
    Column(
        modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(16.dp))
            .background(MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.5f))
            .padding(24.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(6.dp),
    ) {
        Text(title, style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.Bold)
        Text(
            description,
            style = MaterialTheme.typography.labelMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
        if (actionLabel != null && onAction != null) {
            OutlinedButton(onClick = onAction) { Text(actionLabel) }
        }
    }
}

/**
 * Inline `SparkGate` locked card (minLevel mode): greyed, disabled,
 * "{title}" / "Available to {label} and above" / description — verbatim copy.
 */
@Composable
fun AiInlineSparkGate(
    title: String,
    description: String,
    minLevelLabel: String,
    modifier: Modifier = Modifier,
) {
    Card(
        modifier = modifier.fillMaxWidth(),
        colors = CardDefaults.cardColors(
            containerColor = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.6f),
        ),
    ) {
        Column(
            Modifier.padding(24.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(6.dp),
        ) {
            Text(
                title,
                style = MaterialTheme.typography.bodyLarge,
                fontWeight = FontWeight.ExtraBold,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            Text(
                "Available to $minLevelLabel and above",
                style = MaterialTheme.typography.labelMedium,
                fontWeight = FontWeight.SemiBold,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            Text(
                description,
                style = MaterialTheme.typography.labelMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
    }
}

/**
 * One Veer answer as a "briefing" card — the website's article chrome
 * ("Solution briefing" / "Diagram briefing" / "History briefing",
 * "Organised for learning"). Prose renders as text (the live native Veer
 * reader's current format); ```steps fences become numbered step cards and
 * guarded ```svg fences render as real figures in a JS-disabled WebView.
 */
@Composable
fun AiBriefingCard(
    label: String,
    content: String,
    modifier: Modifier = Modifier,
) {
    Card(
        modifier = modifier.fillMaxWidth(),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp),
    ) {
        Column {
            Row(
                Modifier
                    .fillMaxWidth()
                    .background(MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.4f))
                    .padding(horizontal = 14.dp, vertical = 8.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                Text(
                    label.uppercase(),
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
                Text(
                    "ORGANISED FOR LEARNING",
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
            Column(
                Modifier.padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                splitAiReplySegments(content).forEach { segment ->
                    when (segment) {
                        is AiReplySegment.Prose -> Text(
                            segment.text,
                            style = MaterialTheme.typography.bodyMedium,
                        )
                        is AiReplySegment.Steps -> segment.steps.forEachIndexed { index, step ->
                            Column(
                                Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(12.dp))
                                    .background(MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.5f))
                                    .padding(12.dp),
                                verticalArrangement = Arrangement.spacedBy(4.dp),
                            ) {
                                Text(
                                    if (step.title.isNotEmpty()) "Step ${index + 1} — ${step.title}" else "Step ${index + 1}",
                                    style = MaterialTheme.typography.labelLarge,
                                    fontWeight = FontWeight.SemiBold,
                                )
                                if (step.body.isNotEmpty()) {
                                    Text(step.body, style = MaterialTheme.typography.bodySmall)
                                }
                            }
                        }
                        is AiReplySegment.Figure -> {
                            if (segment.caption.isNotEmpty()) {
                                Text(
                                    segment.caption,
                                    style = MaterialTheme.typography.labelMedium,
                                    fontWeight = FontWeight.SemiBold,
                                )
                            }
                            SvgFigure(segment.svg)
                        }
                    }
                }
            }
        }
    }
}

/**
 * One guarded SVG figure. WebView is framework API (no new dependency);
 * JavaScript stays disabled and the guard in [isGuardedSvg] has already
 * stripped every active/external construct, mirroring the website's fence
 * pipeline. An unusable drawing never reaches this composable.
 */
@SuppressLint("SetJavaScriptEnabled")
@Composable
fun SvgFigure(svg: String, modifier: Modifier = Modifier) {
    AndroidView(
        modifier = modifier.fillMaxWidth(),
        factory = { context ->
            WebView(context).apply {
                settings.javaScriptEnabled = false
                settings.allowFileAccess = false
                settings.allowContentAccess = false
                setBackgroundColor(android.graphics.Color.WHITE)
            }
        },
        update = { webView ->
            val html = "<!doctype html><html><head><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">" +
                "<style>body{margin:0;display:flex;justify-content:center;background:#fff}svg{max-width:100%;height:auto}</style>" +
                "</head><body>$svg</body></html>"
            webView.loadDataWithBaseURL(null, html, "text/html", "utf-8", null)
        },
    )
}