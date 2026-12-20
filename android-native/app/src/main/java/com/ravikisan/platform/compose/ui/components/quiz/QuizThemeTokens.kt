package com.ravikisan.platform.compose.ui.components.quiz

import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.ReadOnlyComposable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

/**
 * Quiz Pro design tokens — plans/quiz-pro-upgrade-plan.md Aspect 1.
 *
 * One palette shared by all three quiz surfaces (Practice runner, Veer AI Quiz
 * Studio, Timed Mock Exams) on Android. Values mirror the web Tailwind set in
 * `frontend/features/practice/components/quiz-ui/` so both platforms render
 * the same hues; every token resolves against the current theme so the runner
 * follows dark mode automatically.
 *
 * RULE: never rely on colour alone — every state here is paired with an icon
 * and a text label at the call site (acceptance criterion).
 */
object QuizTokens {

    private val isDark: Boolean
        @ReadOnlyComposable @Composable get() = MaterialTheme.colorScheme.background.luminance() < 0.5f

    // ── Brand / chrome ──────────────────────────────────────────────────────
    val headerTeal: Color
        @Composable get() = if (isDark) Color(0xFF0A4F66) else Color(0xFF0B6B8A)
    val progressStart: Color
        @Composable get() = if (isDark) Color(0xFF0E7490) else Color(0xFF0D7490)
    val progressEnd: Color
        @Composable get() = if (isDark) Color(0xFF22C55E) else Color(0xFF16A34A)

    // ── State colours (fg + surface tint pairs) ─────────────────────────────
    val correct: Color
        @Composable get() = if (isDark) Color(0xFF22C55E) else Color(0xFF16A34A)
    val correctSurface: Color
        @Composable get() = if (isDark) Color(0xFF052E16) else Color(0xFFECFDF5)
    val wrong: Color
        @Composable get() = if (isDark) Color(0xFFF87171) else Color(0xFFE53935)
    val wrongSurface: Color
        @Composable get() = if (isDark) Color(0xFF450A0A) else Color(0xFFFEF2F2)

    // ── Difficulty tiers ────────────────────────────────────────────────────
    val easyTier: Color
        @Composable get() = if (isDark) Color(0xFF4ADE80) else Color(0xFF16A34A)
    val easyTierSurface: Color
        @Composable get() = if (isDark) Color(0xFF052E16) else Color(0xFFF0FDF4)
    val midTier: Color
        @Composable get() = if (isDark) Color(0xFFFBBF24) else Color(0xFFD97706)
    val midTierSurface: Color
        @Composable get() = if (isDark) Color(0xFF451A03) else Color(0xFFFFFBEB)
    val hardTier: Color
        @Composable get() = if (isDark) Color(0xFFF87171) else Color(0xFFDC2626)
    val hardTierSurface: Color
        @Composable get() = if (isDark) Color(0xFF450A0A) else Color(0xFFFEF2F2)

    /** Score-tier hero colours for the results modal (<50% / 50–79% / 80–100%). */
    val heroLow: Color
        @Composable get() = if (isDark) Color(0xFFF87171) else Color(0xFFE53935)
    val heroMid: Color
        @Composable get() = if (isDark) Color(0xFFFBBF24) else Color(0xFFD97706)
    val heroHigh: Color
        @Composable get() = if (isDark) Color(0xFF22C55E) else Color(0xFF16A34A)

    // ── Surfaces ────────────────────────────────────────────────────────────
    val neutralSurface: Color
        @Composable get() = if (isDark) Color(0xFF111827) else Color(0xFFFFFFFF)
    val neutralSurfaceAlt: Color
        @Composable get() = if (isDark) Color(0xFF1E293B) else Color(0xFFF8FAFC)
    val modalScrim: Color
        @Composable get() = if (isDark) Color(0xD10F172A) else Color(0xCFFFFFFF)

    // ── Shapes (plan: 20.dp cards, 14.dp options, full pill CTAs) ───────────
    val cardCorner: Dp = 20.dp
    val optionCorner: Dp = 14.dp

    /** Colour for a difficulty chip; [difficulty] is normalized (easy/intermediate/hard). */
    @Composable
    fun difficultyColor(difficulty: String?): Pair<Color, Color> = when (difficulty?.lowercase()) {
        "easy" -> easyTier to easyTierSurface
        "intermediate", "medium" -> midTier to midTierSurface
        "hard" -> hardTier to hardTierSurface
        else -> MaterialTheme.colorScheme.onSurfaceVariant to MaterialTheme.colorScheme.surfaceVariant
    }
}

private fun Color.luminance(): Float = 0.299f * red + 0.587f * green + 0.114f * blue