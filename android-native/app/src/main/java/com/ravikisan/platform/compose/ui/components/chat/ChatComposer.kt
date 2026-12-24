package com.ravikisan.platform.compose.ui.components.chat

import android.content.ContentResolver
import android.net.Uri
import android.util.Base64
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.ime
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.requiredSize
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowUpward
import androidx.compose.material.icons.filled.AttachFile
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Mic
import androidx.compose.material.icons.filled.Square
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.IconButtonDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.ravikisan.platform.compose.ui.theme.LocalRnDarkTheme
import com.ravikisan.platform.compose.ui.theme.RnAccent

/**
 * Chat composer + thinking bubble — the native port of the website's
 * composer block (`ai-chat-interface.tsx` / `tutor-console.tsx` bottom bar):
 * the rounded-2xl bordered input shell, the violet "enhance" button, the
 * round gradient send button (destructive square while streaming) and the
 * tiny centered footer hint. The thinking bubble is the bouncing-dots row
 * with the rotating thinking lines, shown while Veer is still working.
 */

/** `THINKING_LINES` (ai-chat-interface.tsx) — verbatim. */
val THINKING_LINES = listOf(
    "Thinking it through…",
    "Extracting the ideas…",
    "Contemplating the concept…",
    "Musing it over…",
    "Pondering the question…",
    "Reflecting on what matters…",
    "Reasoning from first principles…",
    "Pulling in the NEB syllabus…",
    "Gathering the ideas in conceptual order…",
    "Building the answer from past to present…",
    "Connecting the dots…",
)

/** Encode a picked image URI as a base64 data URL (4MB limit, mirrors web ChatAttachButton). */
fun encodeImageUriToDataUrl(uri: Uri, resolver: ContentResolver): Result<String> = runCatching {
    val mimeType = resolver.getType(uri) ?: "image/jpeg"
    check(mimeType.startsWith("image/")) { "Only image files are supported." }
    val bytes = resolver.openInputStream(uri)?.use { it.readBytes() }
        ?: error("Couldn't read the selected image.")
    check(bytes.size <= 4L * 1024 * 1024) { "Image size must be under 4MB" }
    "data:$mimeType;base64,${Base64.encodeToString(bytes, Base64.NO_WRAP)}"
}

@Composable
fun ChatComposer(
    value: String,
    onValueChange: (String) -> Unit,
    onSend: () -> Unit,
    onStop: () -> Unit,
    isStreaming: Boolean,
    modifier: Modifier = Modifier,
    placeholder: String? = null,
    onEnhance: (() -> Unit)? = null,
    enhancing: Boolean = false,
    enabled: Boolean = true,
    footerHint: String? = null,
    attachments: List<String> = emptyList(),
    onAttach: (() -> Unit)? = null, // camera / gallery / files sheet (owner 2026-12-08)
    onRemoveAttachment: ((Int) -> Unit)? = null,
    onVoiceInput: (() -> Unit)? = null,
    showStudyWidgets: Boolean = true,
    /**
     * When false the composer does not apply its own imePadding — the caller
     * lifts it with an animated offset instead (see the spring-driven dock in
     * VeerChatScreen), so the keyboard inset is never counted twice.
     */
    animatedImePadding: Boolean = true,
) {
    val canSend = enabled && (value.isNotBlank() || attachments.isNotEmpty())
    val darkTheme = LocalRnDarkTheme.current
    val activeStudyWidget by ChatStudyWidgetStore.selected.collectAsState()
    var isFocused by remember { mutableStateOf(false) }
    val imeVisible = WindowInsets.ime.getBottom(LocalDensity.current) > 0
    // Nepali/English shell strings (see core/i18n/RnStrings.kt).
    val strings = com.ravikisan.platform.compose.core.i18n.LocalStrings.current
    val hint = placeholder ?: strings.askAnything
    // Keyboard inset, counted once: RnAnimatedBackground calls consumeWindowInsets(innerPadding),
    // so imePadding() absorbs max(0, ime - bottomBarHeight) frame-by-frame with the IME.
    Column(
        modifier
            .fillMaxWidth()
            .then(if (animatedImePadding) Modifier.imePadding() else Modifier)
            .padding(bottom = if (imeVisible) 2.dp else 6.dp),
        verticalArrangement = Arrangement.spacedBy(if (imeVisible) 4.dp else 6.dp),
    ) {
        if (showStudyWidgets) {
            ChatStudyWidgetBar(
                selected = activeStudyWidget,
                onSelect = ChatStudyWidgetStore::select,
                modifier = Modifier.padding(horizontal = 12.dp),
            )
        }
        if (attachments.isNotEmpty()) {
            Row(
                Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState())
                    .padding(horizontal = 12.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                attachments.forEachIndexed { index, _ ->
                    Row(
                        Modifier
                            .clip(RoundedCornerShape(10.dp))
                            .border(1.dp, MaterialTheme.colorScheme.outlineVariant, RoundedCornerShape(10.dp))
                            .background(MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.5f))
                            .padding(start = 10.dp, end = 4.dp, top = 4.dp, bottom = 4.dp),
                        horizontalArrangement = Arrangement.spacedBy(4.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Text(
                            "${strings.photo} ${index + 1}",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurface,
                        )
                        if (onRemoveAttachment != null) {
                            IconButton(
                                onClick = { onRemoveAttachment(index) },
                                modifier = Modifier.size(20.dp),
                            ) {
                                Icon(
                                    Icons.Filled.Close,
                                    contentDescription = strings.removePhoto,
                                    modifier = Modifier.size(12.dp),
                                )
                            }
                        }
                    }
                }
            }
        }
        Row(
            Modifier
                .fillMaxWidth()
                .padding(horizontal = 12.dp),
        ) {
            Row(
                Modifier
                    .weight(1f)
                    .clip(RoundedCornerShape(18.dp))
                    .border(
                        1.5.dp,
                        if (isFocused) {
                            MaterialTheme.colorScheme.primary.copy(alpha = 0.85f)
                        } else {
                            MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.9f)
                        },
                        RoundedCornerShape(18.dp),
                    )
                    .background(MaterialTheme.colorScheme.surface)
                    .padding(horizontal = 6.dp, vertical = 6.dp),
                verticalAlignment = Alignment.Bottom,
                horizontalArrangement = Arrangement.spacedBy(4.dp),
            ) {
                if (onAttach != null) {
                    val attachEnabled = enabled && !isStreaming && attachments.size < 4
                    IconButton(
                        onClick = onAttach,
                        enabled = attachEnabled,
                        modifier = Modifier
                            .size(36.dp)
                            .alpha(if (attachEnabled) 1f else 0.4f),
                    ) {
                        Icon(
                            Icons.Filled.AttachFile,
                            contentDescription = "Add a material",
                            modifier = Modifier.size(20.dp),
                            tint = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                }
                Box(
                    Modifier
                        .weight(1f)
                        .defaultMinSize(minHeight = 36.dp)
                        .padding(vertical = 8.dp, horizontal = 6.dp),
                    contentAlignment = Alignment.CenterStart,
                ) {
                    if (value.isEmpty()) {
                        Text(
                            hint,
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = 0.7f),
                        )
                    }
                    BasicTextField(
                        value = value,
                        onValueChange = onValueChange,
                        enabled = enabled,
                        maxLines = 5,
                        keyboardOptions = KeyboardOptions(
                            capitalization = KeyboardCapitalization.Sentences,
                            imeAction = ImeAction.Default,
                        ),
                        textStyle = MaterialTheme.typography.bodyMedium.copy(
                            color = MaterialTheme.colorScheme.onSurface,
                        ),
                        cursorBrush = SolidColor(MaterialTheme.colorScheme.primary),
                        modifier = Modifier
                            .fillMaxWidth()
                            .onFocusChanged { isFocused = it.isFocused },
                    )
                }
                if (onVoiceInput != null) {
                    val micEnabled = enabled && !isStreaming
                    IconButton(
                        onClick = onVoiceInput,
                        enabled = micEnabled,
                        modifier = Modifier
                            .size(36.dp)
                            .alpha(if (micEnabled) 1f else 0.4f),
                    ) {
                        Icon(
                            Icons.Filled.Mic,
                            contentDescription = strings.voiceInput,
                            modifier = Modifier.size(20.dp),
                            tint = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                }
                if (onEnhance != null) {
                    // "Enhance my prompt" — violet square button (web composer).
                    val enhanceEnabled = enabled && !enhancing && value.isNotBlank()
                    IconButton(
                        onClick = onEnhance,
                        enabled = enhanceEnabled,
                        modifier = Modifier
                            .size(38.dp)
                            .clip(RoundedCornerShape(12.dp))
                            .alpha(if (enhanceEnabled || enhancing) 1f else 0.45f)
                            .border(
                                1.dp,
                                RnAccent.violet.copy(alpha = 0.45f),
                                RoundedCornerShape(12.dp),
                            )
                            .background(RnAccent.violet.copy(alpha = 0.12f)),
                    ) {
                        if (enhancing) {
                            CircularProgressIndicator(
                                modifier = Modifier.size(15.dp),
                                strokeWidth = 2.dp,
                                color = RnAccent.violet,
                            )
                        } else {
                            Icon(
                                Icons.Filled.AutoAwesome,
                                contentDescription = strings.enhancePrompt,
                                modifier = Modifier.size(17.dp),
                                tint = RnAccent.violet,
                            )
                        }
                    }
                }
                if (isStreaming) {
                    // After send: red stop square inside a subtle progress ring —
                    // the ring shows the reply is still streaming, the square stops it.
                    IconButton(
                        onClick = onStop,
                        modifier = Modifier.size(36.dp),
                        colors = IconButtonDefaults.iconButtonColors(contentColor = MaterialTheme.colorScheme.error),
                    ) {
                        androidx.compose.material3.CircularProgressIndicator(
                            modifier = Modifier.size(34.dp),
                            strokeWidth = 2.dp,
                            color = MaterialTheme.colorScheme.error.copy(alpha = 0.5f),
                            trackColor = MaterialTheme.colorScheme.error.copy(alpha = 0.1f),
                        )
                        Icon(
                            Icons.Filled.Square,
                            contentDescription = strings.stopReply,
                            modifier = Modifier.size(12.dp),
                        )
                    }
                } else {
                    // High-contrast fixed-size send button that stays visible in both
                    // light and dark themes and can never squeeze off-screen as text grows.
                    val sendBg = if (canSend) {
                        if (darkTheme) Color(0xFF3B82F6) else Color(0xFF0B64F4)
                    } else {
                        MaterialTheme.colorScheme.surfaceVariant
                    }
                    val sendBorder = if (canSend) {
                        Color.White.copy(alpha = 0.24f)
                    } else {
                        MaterialTheme.colorScheme.outlineVariant
                    }
                    val sendTint = if (canSend) {
                        Color.White
                    } else {
                        MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = 0.65f)
                    }
                    Box(
                        modifier = Modifier
                            .requiredSize(40.dp)
                            .clip(CircleShape)
                            .background(sendBg)
                            .border(1.dp, sendBorder, CircleShape)
                            .clickable(
                                enabled = canSend,
                                role = Role.Button,
                                onClick = onSend,
                            ),
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(
                            Icons.Filled.ArrowUpward,
                            contentDescription = strings.send,
                            modifier = Modifier.size(20.dp),
                            tint = sendTint,
                        )
                    }
                }
            }
        }
        if (footerHint != null && !imeVisible) {
            Text(
                footerHint,
                style = MaterialTheme.typography.labelSmall,
                fontWeight = FontWeight.Medium,
                color = MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = 0.65f),
                textAlign = TextAlign.Center,
                maxLines = 2,
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(top = 6.dp, start = 16.dp, end = 16.dp),
            )
        }
    }
}

/**
 * The thinking indicator — three bouncing dots + the rotating thinking line
 * (or a live server phase while the answer continues).
 */
@Composable
fun ChatThinkingBubble(
    phase: String?,
    modifier: Modifier = Modifier,
) {
    var thinkIdx by remember { mutableIntStateOf(0) }
    LaunchedEffect(phase) {
        if (phase == null) {
            while (true) {
                kotlinx.coroutines.delay(2600)
                thinkIdx = (thinkIdx + 1) % THINKING_LINES.size
            }
        }
    }
    Row(modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        Box(
            Modifier
                .padding(top = 4.dp)
                .size(28.dp)
                .clip(RoundedCornerShape(10.dp))
                .background(
                    Brush.linearGradient(
                        listOf(
                            MaterialTheme.colorScheme.primary.copy(alpha = 0.2f),
                            RnAccent.violet.copy(alpha = 0.2f),
                        ),
                    ),
                )
                .border(
                    1.dp,
                    MaterialTheme.colorScheme.primary.copy(alpha = 0.25f),
                    RoundedCornerShape(10.dp),
                ),
            contentAlignment = Alignment.Center,
        ) {
            Icon(
                Icons.Filled.AutoAwesome,
                contentDescription = "Verner",
                modifier = Modifier.size(14.dp),
                tint = MaterialTheme.colorScheme.primary,
            )
        }
        Row(
            Modifier
                .clip(RoundedCornerShape(16.dp, 16.dp, 16.dp, 6.dp))
                .border(
                    1.dp,
                    MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.6f),
                    RoundedCornerShape(16.dp, 16.dp, 16.dp, 6.dp),
                )
                .background(MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.2f))
                .padding(horizontal = 16.dp, vertical = 12.dp),
            horizontalArrangement = Arrangement.spacedBy(10.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            SmoothThinkingDots()
            Text(
                phase ?: THINKING_LINES[thinkIdx],
                style = MaterialTheme.typography.labelMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
    }
}

/**
 * Silky-smooth three-dot thinking wave using a single shared clock and GPU-composited
 * `graphicsLayer` transforms (translationY + scale + alpha) with zero-velocity endpoints.
 */
@Composable
fun SmoothThinkingDots(
    modifier: Modifier = Modifier,
    dotSize: Dp = 6.dp,
) {
    val transition = rememberInfiniteTransition(label = "smoothThinkingWave")
    val cycle by transition.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 1350, easing = LinearEasing),
            repeatMode = RepeatMode.Restart,
        ),
        label = "waveCycle",
    )
    val liftPx = with(LocalDensity.current) { 5.dp.toPx() }
    val colors = listOf(
        MaterialTheme.colorScheme.primary,
        RnAccent.violet,
        RnAccent.amber,
    )
    val phaseOffsets = listOf(0f, 0.18f, 0.36f)
    val activeWindow = 0.56f

    Row(
        modifier = modifier,
        horizontalArrangement = Arrangement.spacedBy(5.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        colors.forEachIndexed { index, dotColor ->
            val phaseDelta = (cycle - phaseOffsets[index] + 1f) % 1f
            val lift = if (phaseDelta < activeWindow) {
                val local = phaseDelta / activeWindow
                (0.5f * (1f - kotlin.math.cos(2.0 * Math.PI * local))).toFloat()
            } else {
                0f
            }
            Box(
                Modifier
                    .size(dotSize)
                    .graphicsLayer {
                        translationY = -lift * liftPx
                        val scale = 0.86f + 0.32f * lift
                        scaleX = scale
                        scaleY = scale
                        alpha = 0.42f + 0.58f * lift
                    }
                    .clip(CircleShape)
                    .background(dotColor),
            )
        }
    }
}
