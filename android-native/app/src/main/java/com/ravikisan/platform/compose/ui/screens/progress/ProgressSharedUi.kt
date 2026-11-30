package com.ravikisan.platform.compose.ui.screens.progress

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.ravikisan.platform.compose.ui.theme.RnAccent
import com.ravikisan.platform.compose.ui.theme.RnShapes
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneOffset
import java.time.format.DateTimeFormatter
import java.time.temporal.ChronoUnit

/**
 * Shared UI pieces for the Cluster A progress screens — the native
 * counterparts of the website's recurring cards (SparkGate locked card,
 * sign-in card, offline banner, filter chips, percent bars, status pills,
 * bordered list rows). Every screen composes these so the family reads as one
 * product, exactly like the web.
 */

/**
 * Honest offline notice — shown whenever a screen serves the cached copy.
 * Amber note surface (the theme has no `tertiaryContainer` slot; the web uses
 * amber banners for this kind of notice).
 */
@Composable
fun ProgressOfflineBanner() {
    Card(
        modifier = Modifier.fillMaxWidth(),
        colors = CardDefaults.cardColors(containerColor = RnAccent.amber.copy(alpha = 0.08f)),
    ) {
        Text(
            "Offline — showing your last saved copy.",
            style = MaterialTheme.typography.bodySmall,
            modifier = Modifier.padding(12.dp),
        )
    }
}

/** The website's sign-in card (progress-panel / certificates-board copy). */
@Composable
fun ProgressSignInCard(message: String, detail: String, onSignIn: () -> Unit) {
    Card(modifier = Modifier.fillMaxWidth()) {
        Column(
            Modifier
                .fillMaxWidth()
                .padding(32.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Text(message, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold, textAlign = TextAlign.Center)
            Text(
                detail,
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                textAlign = TextAlign.Center,
            )
            OutlinedButton(onClick = onSignIn) { Text("Sign in") }
        }
    }
}

/** SparkGate-style locked section card (viewer below the section minLevel). */
@Composable
fun ProgressLockedCard(title: String, minLabel: String, description: String, onGoHome: () -> Unit) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant),
    ) {
        Column(
            Modifier
                .fillMaxWidth()
                .padding(32.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Text("$title is unavailable on this plan", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold, textAlign = TextAlign.Center)
            Text("Available to $minLabel and above", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            Text(description, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant, textAlign = TextAlign.Center)
            OutlinedButton(onClick = onGoHome) { Text("Go to my home") }
        }
    }
}

/** Error card with retry — web `bg-destructive/10` note surface. */
@Composable
fun ProgressErrorCard(title: String, message: String, onRetry: (() -> Unit)? = null) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.error.copy(alpha = 0.1f)),
    ) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
            Text(title, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold)
            Text(message, style = MaterialTheme.typography.bodySmall)
            if (onRetry != null) {
                OutlinedButton(onClick = onRetry) { Text("Try again") }
            }
        }
    }
}

/** Section header (h1 + muted subtitle), the website page header pattern. */
@Composable
fun ProgressHeader(title: String, subtitle: String) {
    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
        Text(title, style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
        Text(subtitle, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
}

/** Rounded filter chip (status / range / certificate filters). */
@Composable
fun ProgressChip(label: String, active: Boolean, onClick: () -> Unit) {
    FilterChip(selected = active, onClick = onClick, label = { Text(label, style = MaterialTheme.typography.labelMedium) })
}

/**
 * Thin percent bar — the website's `h-1.5 rounded-full bg-muted` progress
 * bars (6dp, fully rounded). Pass [height] = 8.dp where the web page uses the
 * taller `h-2 rounded` bars (analytics accuracy/unit rows, XP fills).
 */
@Composable
fun ProgressMiniBar(
    percent: Int,
    modifier: Modifier = Modifier,
    color: Color = MaterialTheme.colorScheme.primary,
    height: Dp = 6.dp,
) {
    val clamped = percent.coerceIn(0, 100)
    Box(
        modifier
            .height(height)
            .clip(RoundedCornerShape(percent = 50))
            .background(MaterialTheme.colorScheme.surfaceVariant),
    ) {
        Box(
            Modifier
                .fillMaxWidth(clamped / 100f)
                .height(height)
                .clip(RoundedCornerShape(percent = 50))
                .background(color),
        )
    }
}

/** Web `accuracyTone()`: emerald at ≥80%, amber at ≥60%, muted otherwise. */
@Composable
fun accuracyToneColor(pct: Int): Color {
    val dark = isSystemInDarkTheme()
    return when {
        pct >= 80 -> if (dark) RnAccent.emeraldDark else RnAccent.emeraldDeep
        pct >= 60 -> if (dark) RnAccent.amberDark else RnAccent.amber
        else -> MaterialTheme.colorScheme.onSurfaceVariant
    }
}

/**
 * The web's small rounded status pill (`rounded-full px-2 py-0.5 text-xs
 * font-medium`), e.g. the progress-panel Completed / In progress / Not started
 * badges and the certificate "Certified" chips.
 */
@Composable
fun ProgressStatusPill(label: String, container: Color, content: Color) {
    Box(
        Modifier
            .clip(RoundedCornerShape(percent = 50))
            .background(container)
            .padding(horizontal = 8.dp, vertical = 2.dp),
    ) {
        Text(label, style = MaterialTheme.typography.labelMedium, color = content)
    }
}

/** Bordered rounded row wrapper — the web's `rounded-xl border border-border/60` list rows. */
@Composable
fun ProgressBorderedRow(
    modifier: Modifier = Modifier,
    onClick: (() -> Unit)? = null,
    content: @Composable RowScope.() -> Unit,
) {
    val shape = RnShapes.lg
    Row(
        modifier
            .clip(shape)
            .then(if (onClick != null) Modifier.clickable(onClick = onClick) else Modifier)
            .border(1.dp, MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.6f), shape)
            .padding(horizontal = 12.dp, vertical = 8.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(8.dp),
        content = content,
    )
}

// ── Date formatting (website `fmtDate` / toLocaleDateString equivalents) ───

private val QUIZ_DATE_FMT = DateTimeFormatter.ofPattern("d MMM yyyy")

/** /ai-quiz/history `fmtDate`: Today / Yesterday / N days ago / d MMM yyyy. */
fun quizHistoryDate(iso: String, today: LocalDate = LocalDate.now(ZoneOffset.UTC)): String {
    val date = runCatching { Instant.parse(iso).atZone(ZoneOffset.UTC).toLocalDate() }.getOrNull()
        ?: return iso
    val days = ChronoUnit.DAYS.between(date, today).toInt()
    return when {
        days == 0 -> "Today"
        days == 1 -> "Yesterday"
        days in 2..6 -> "$days days ago"
        else -> date.format(QUIZ_DATE_FMT)
    }
}

/** Short locale-style date for progress rows ("Done 1 Nov 2026"). */
fun progressShortDate(iso: String?): String? {
    if (iso.isNullOrBlank()) return null
    val date = runCatching { Instant.parse(iso).atZone(ZoneOffset.UTC).toLocalDate() }.getOrNull()
        ?: return null
    return date.format(QUIZ_DATE_FMT)
}