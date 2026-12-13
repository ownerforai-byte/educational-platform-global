package com.ravikisan.platform.compose.ui.screens.ai

import android.annotation.SuppressLint
import android.webkit.WebView
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import com.ravikisan.platform.compose.ui.icons.Sparkles
import androidx.compose.material.icons.outlined.Warning
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import com.ravikisan.platform.compose.core.contract.UserDto
import com.ravikisan.platform.compose.data.repository.AiChatRepository
import com.ravikisan.platform.compose.ui.components.chat.ChatMarkdown
import com.ravikisan.platform.compose.ui.components.chat.ChatRichText
import com.ravikisan.platform.compose.ui.components.chat.dashedBorder
import com.ravikisan.platform.compose.ui.screens.mynotes.AccessLevel
import com.ravikisan.platform.compose.ui.screens.mynotes.accessLevelFor
import com.ravikisan.platform.compose.ui.theme.RnAccent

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
    val serverTier = usage?.tier?.trim()?.lowercase()
    val resolvedLabel = when (serverTier) {
        "owner", "pro", "plus", "member" -> serverTier.replaceFirstChar { it.uppercase() }
        else -> level.label
    }
    return SparkStripState(
        loading = false,
        signedIn = true,
        tierLabel = resolvedLabel,
        limit = usage?.limit ?: clientLimitFor(level),
        used = usage?.used ?: 0,
        contentSparks = user.credits ?: user.sparkBalance ?: 0,
    )
}

/** Client mirror of AI_SPARK_LIMITS (backend/src/utils/aiSpark.ts) — fallback only. */
private fun clientLimitFor(level: AccessLevel): Int? = when (level) {
    AccessLevel.PLUS -> 25
    AccessLevel.PRO -> 50
    AccessLevel.OWNER -> null
    else -> 0
}

/**
 * Owner direction 2026-12-05: the AI spark meter is fully IN THE BACKGROUND.
 * The allowance is still enforced server-side (and the guest trial counts),
 * but no screen shows the meter. Flip to true to surface it again.
 */
const val SHOW_AI_SPARK_METER = false

/** The live plan strip - AI spark meter only; content sparks never bill chat. */
@Composable
fun AiPlanStrip(
    state: SparkStripState,
    onSignIn: () -> Unit,
    modifier: Modifier = Modifier,
) {
    if (!SHOW_AI_SPARK_METER) return
    Column(
        modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(16.dp))
            .border(2.dp, MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.8f), RoundedCornerShape(16.dp))
            .background(MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.3f))
            .padding(horizontal = 16.dp, vertical = 12.dp),
        verticalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        when {
            state.loading -> Text(
                "Checking your plan…",
                style = MaterialTheme.typography.labelMedium,
                fontWeight = FontWeight.Medium,
                color = MaterialTheme.colorScheme.onSurface,
            )
            !state.signedIn -> {
                val left = state.guestLeft
                Row(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Icon(
                        Icons.Filled.Sparkles,
                        contentDescription = null,
                        modifier = Modifier.size(14.dp),
                        tint = RnAccent.violet,
                    )
                    Text(
                        "AI spark trial",
                        style = MaterialTheme.typography.labelMedium,
                        fontWeight = FontWeight.SemiBold,
                        color = MaterialTheme.colorScheme.onSurface,
                    )
                    Text(
                        if (left > 0) "$left AI spark${if (left == 1) "" else "s"} left today · resets at midnight UTC"
                        else "Today's AI sparks used · sign in for a higher daily allowance",
                        style = MaterialTheme.typography.labelMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
                Text(
                    DUAL_SPARK_SUMMARY,
                    style = MaterialTheme.typography.labelMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
                Button(
                    onClick = onSignIn,
                    shape = RoundedCornerShape(12.dp),
                    contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp),
                    modifier = Modifier.height(32.dp),
                ) { Text("Sign in to keep chatting", style = MaterialTheme.typography.labelMedium) }
            }
            else -> {
                Row(
                    Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Row(
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        modifier = Modifier.weight(1f),
                    ) {
                        Icon(
                            Icons.Filled.Sparkles,
                            contentDescription = null,
                            modifier = Modifier.size(14.dp),
                            tint = RnAccent.violet,
                        )
                        Text(
                            "AI spark (${state.tierLabel})",
                            style = MaterialTheme.typography.labelMedium,
                            fontWeight = FontWeight.SemiBold,
                            color = MaterialTheme.colorScheme.onSurface,
                        )
                        Text(
                            if (state.metered) "${state.remaining} of ${state.limit} Veer messages left today · resets at midnight UTC"
                            else "Unlimited AI sparks on the owner plan",
                            style = MaterialTheme.typography.labelMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                }
                Text(
                    DUAL_SPARK_SUMMARY,
                    style = MaterialTheme.typography.labelMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }
    }
}

/** Website `ai-status-dot.tsx`: emerald pulsing "Veer online", amber "Checking…", muted "Offline". */
@Composable
fun AiStatusDot(
    online: Boolean?,
    modifier: Modifier = Modifier,
) {
    // Slow blink (2.4 s per direction) with a HARD glow: the halo stays opaque
    // and only swells slightly, so the edge reads crisp instead of hazy.
    val transition = rememberInfiniteTransition(label = "aiStatusPulse")
    val pulseAlpha by transition.animateFloat(
        initialValue = 1f,
        targetValue = 0.6f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 2400, easing = LinearEasing),
            repeatMode = RepeatMode.Reverse,
        ),
        label = "pulseAlpha",
    )
    val glowScale by transition.animateFloat(
        initialValue = 1f,
        targetValue = 1.45f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 2400, easing = LinearEasing),
            repeatMode = RepeatMode.Reverse,
        ),
        label = "glowScale",
    )
    val dotColor = when (online) {
        true -> RnAccent.emerald
        null -> RnAccent.amber
        false -> MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = 0.5f)
    }
    val label = when (online) {
        true -> "Veer online"
        null -> "Checking…"
        false -> "Offline"
    }
    Row(
        modifier = modifier
            .clip(RoundedCornerShape(999.dp))
            .background(dotColor.copy(alpha = 0.12f))
            .border(1.dp, dotColor.copy(alpha = 0.35f), RoundedCornerShape(999.dp))
            .padding(horizontal = 8.dp, vertical = 3.dp),
        horizontalArrangement = Arrangement.spacedBy(5.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(contentAlignment = Alignment.Center) {
            if (online == true) {
                Box(
                    Modifier
                        .size(7.dp)
                        .graphicsLayer {
                            scaleX = glowScale
                            scaleY = glowScale
                        }
                        .alpha(pulseAlpha * 0.75f)
                        .clip(CircleShape)
                        .background(dotColor),
                )
            }
            Box(
                Modifier
                    .size(7.dp)
                    .clip(CircleShape)
                    .alpha(if (online == true) pulseAlpha else 1f)
                    .background(dotColor),
            )
        }
        Text(
            label,
            style = MaterialTheme.typography.labelSmall,
            fontWeight = FontWeight.SemiBold,
            color = if (online == false) MaterialTheme.colorScheme.onSurfaceVariant else dotColor,
        )
    }
}

/** AiToolShell header: title + optional live status dot + description. */
@Composable
fun AiToolShellHeader(
    title: String,
    description: String,
    modifier: Modifier = Modifier,
    online: Boolean? = null,
) {
    Column(modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(4.dp)) {
        Row(
            Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Text(
                title,
                style = MaterialTheme.typography.titleLarge,
                fontWeight = FontWeight.Bold,
                modifier = Modifier.weight(1f),
            )
            if (online != null) {
                AiStatusDot(online = online)
            }
        }
        Text(
            description,
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
    }
}

/** `AiLoadingState` — shared spinner copy (ai-surface-states.tsx). */
@Composable
fun AiLoadingState(label: String = "Asking Veer…", modifier: Modifier = Modifier) {
    Row(
        modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(16.dp))
            .border(2.dp, MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.8f), RoundedCornerShape(16.dp))
            .background(MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.3f))
            .padding(horizontal = 16.dp, vertical = 32.dp),
        horizontalArrangement = Arrangement.spacedBy(10.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        CircularProgressIndicator(modifier = Modifier.size(16.dp), strokeWidth = 2.dp, color = MaterialTheme.colorScheme.primary)
        Text(label, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
}

/** `AiErrorState` — rose banner + "Something went wrong" + retry (verbatim). */
@Composable
fun AiErrorState(message: String, onRetry: (() -> Unit)? = null, modifier: Modifier = Modifier) {
    Row(
        modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(16.dp))
            .background(RnAccent.rose.copy(alpha = 0.05f))
            .border(1.dp, RnAccent.rose.copy(alpha = 0.35f), RoundedCornerShape(16.dp))
            .padding(16.dp),
        horizontalArrangement = Arrangement.spacedBy(10.dp),
        verticalAlignment = Alignment.Top,
    ) {
        Icon(
            Icons.Outlined.Warning,
            contentDescription = null,
            modifier = Modifier
                .padding(top = 2.dp)
                .size(16.dp),
            tint = RnAccent.rose,
        )
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(
                "Something went wrong",
                style = MaterialTheme.typography.bodySmall,
                fontWeight = FontWeight.SemiBold,
                color = RnAccent.rose,
            )
            Text(
                message,
                style = MaterialTheme.typography.bodySmall,
                color = RnAccent.rose,
            )
            if (onRetry != null) {
                OutlinedButton(
                    onClick = onRetry,
                    modifier = Modifier.padding(top = 4.dp),
                    shape = RoundedCornerShape(12.dp),
                ) { Text("Try again") }
            }
        }
    }
}

/** `AiEmptyState` — dashed empty card (ai-surface-states.tsx). */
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
            .background(MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.2f))
            .dashedBorder(MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.7f), 16.dp)
            .padding(horizontal = 24.dp, vertical = 40.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        Icon(
            Icons.Filled.Sparkles,
            contentDescription = null,
            modifier = Modifier.size(20.dp),
            tint = MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = 0.6f),
        )
        Text(title, style = MaterialTheme.typography.bodySmall, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.onSurface)
        Text(
            description,
            style = MaterialTheme.typography.labelMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            maxLines = 3,
        )
        if (actionLabel != null && onAction != null) {
            OutlinedButton(onClick = onAction, shape = RoundedCornerShape(12.dp), modifier = Modifier.padding(top = 4.dp)) {
                Text(actionLabel)
            }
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
                        is AiReplySegment.Prose -> ChatMarkdown(segment.text, classificationTree = true, treeTitle = label)
                        is AiReplySegment.Steps -> segment.steps.forEachIndexed { index, step ->
                            Column(
                                Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(12.dp))
                                    .background(MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.5f))
                                    .padding(12.dp),
                                verticalArrangement = Arrangement.spacedBy(4.dp),
                            ) {
                                ChatRichText(
                                    text = if (step.title.isNotEmpty()) "Step ${index + 1} — ${step.title}" else "Step ${index + 1}",
                                    style = MaterialTheme.typography.labelLarge.copy(fontWeight = FontWeight.SemiBold),
                                    color = MaterialTheme.colorScheme.onSurface,
                                )
                                if (step.body.isNotEmpty()) {
                                    ChatMarkdown(step.body, classificationTree = true, highlightKeyTerms = true)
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
    // A WebView is an Android view: without the nested-scroll bridge it swallows
    // vertical drags, so the figure's card can't scroll the list it sits in.
    AndroidView(
        modifier = modifier
            .fillMaxWidth()
            .heightIn(min = 220.dp)
            .clip(RoundedCornerShape(12.dp))
            .border(1.dp, MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.6f), RoundedCornerShape(12.dp)),
        factory = { context ->
            WebView(context).apply {
                settings.javaScriptEnabled = false
                settings.allowFileAccess = false
                settings.allowContentAccess = false
                isVerticalScrollBarEnabled = false
                isHorizontalScrollBarEnabled = false
                overScrollMode = WebView.OVER_SCROLL_NEVER
                isNestedScrollingEnabled = true
                setBackgroundColor(android.graphics.Color.WHITE)
            }
        },
        update = { webView ->
            val html = "<!doctype html><html><head><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">" +
                "<style>body{margin:0;display:flex;justify-content:center;background:#fff}svg{max-width:100%;height:auto}</style>" +
                "</head><body>$svg</body></html>"
            webView.loadDataWithBaseURL(null, html, "text/html", "utf-8", null)
        },
        onRelease = { webView ->
            // A WebView is an Android view: it swallows vertical drags even when
            // it has nothing to scroll, freezing the Compose list it sits in.
            // Claim the gesture only while the WebView can still scroll itself;
            // otherwise let it through to the parent list.
            var downY = 0f
            webView.setOnTouchListener { view, event ->
                when (event.actionMasked) {
                    android.view.MotionEvent.ACTION_DOWN -> downY = event.y
                    android.view.MotionEvent.ACTION_MOVE -> {
                        val dy = event.y - downY
                        val canScrollDown = view.canScrollVertically(1)
                        val canScrollUp = view.canScrollVertically(-1)
                        val webConsumes = (dy < 0 && canScrollDown) || (dy > 0 && canScrollUp)
                        if (!webConsumes) return@setOnTouchListener false
                    }
                }
                false
            }
        },
    )
}