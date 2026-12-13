package com.ravikisan.platform.compose.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

/*
 * Accent palette used by the home desk + subject cards, mirrored 1:1 from the
 * website so the native chips/cards carry the SAME hues:
 *
 *  • subject accents — `frontend/lib/ui/subject-visuals.ts` (tailwind 500 in
 *    light mode, 400 in dark mode, exactly like `text-sky-500 dark:text-sky-400`);
 *  • tier accents — `frontend/components/home/tier-interfaces.tsx` TIER_ACCENT
 *    + `home-sections.tsx` TIER_CHIP (slate / emerald / sky / violet / amber).
 *
 * These are theme tokens (this file is part of the ui theme package), so screens tint
 * with `subjectAccent(slug)` / `tierAccent(level)` instead of hard-coded hex.
 */

// ── Tailwind scale values used by the web ───────────────────────────────────
private val Sky500 = Color(0xFF0EA5E9)
private val Sky400 = Color(0xFF38BDF8)
private val Sky600 = Color(0xFF0284C7)
private val Amber500 = Color(0xFFF59E0B)
private val Amber400 = Color(0xFFFBBF24)
private val Emerald500 = Color(0xFF10B981)
private val Emerald600 = Color(0xFF059669)
private val Emerald400 = Color(0xFF34D399)
private val Blue500 = Color(0xFF3B82F6)
private val Blue400 = Color(0xFF60A5FA)
private val Rose500 = Color(0xFFF43F5E)
private val Rose400 = Color(0xFFFB7185)
private val Violet500 = Color(0xFF8B5CF6)
private val Violet400 = Color(0xFFA78BFA)
private val Cyan500 = Color(0xFF06B6D4)
private val Cyan400 = Color(0xFF22D3EE)
private val Orange500 = Color(0xFFF97316)
private val Orange400 = Color(0xFFFB923C)
private val Lime500 = Color(0xFF84CC16)
private val Lime400 = Color(0xFFA3E635)
private val Indigo500 = Color(0xFF6366F1)
private val Indigo400 = Color(0xFF818CF8)
private val Fuchsia500 = Color(0xFFD946EF)
private val Fuchsia400 = Color(0xFFE879F9)
private val Teal500 = Color(0xFF14B8A6)
private val Teal400 = Color(0xFF2DD4BF)
private val Slate500 = Color(0xFF64748B)
private val Slate400 = Color(0xFF94A3B8)

/**
 * The website's subject identity: natural glyph + accent hue
 * (`subject-visuals.ts`; the glyphs are the same emoji the web renders).
 */
data class SubjectVisual(
    val glyph: String,
    val accent: Color,
)

/** Light-mode accent for a subject slug (web `text-<hue>-500`). */
private val SUBJECT_ACCENTS: Map<String, Pair<String, Color>> = mapOf(
    "mathematics" to ("☀️" to Violet500),
    "physics" to ("🌌" to Sky500),
    "chemistry" to ("🧪" to Amber500),
    "biology" to ("🌿" to Emerald500),
    "english" to ("📖" to Blue500),
    "nepali" to ("🇳🇵" to Rose500),
    "geography" to ("🏔️" to Cyan500),
    "history" to ("📜" to Orange500),
    "environment" to ("🌲" to Lime500),
    "economics" to ("🌾" to Indigo500),
    "general knowledge" to ("💡" to Fuchsia500),
    "computer science" to ("🧠" to Teal500),
    // Grade 8–10 subjects (web subject-visuals.ts, owner 2026-11-09).
    "science" to ("🔬" to Cyan500),
    "social studies" to ("🌍" to Emerald500),
    "health" to ("🍎" to Rose500),
    "health & pe" to ("🏃" to Orange500),
    "optional maths" to ("📐" to Indigo500),
)

/** Dark-mode twin of [SUBJECT_ACCENTS] (web `dark:text-<hue>-400`). */
private val SUBJECT_ACCENTS_DARK: Map<String, Color> = mapOf(
    "mathematics" to Violet400,
    "physics" to Sky400,
    "chemistry" to Amber400,
    "biology" to Emerald400,
    "english" to Blue400,
    "nepali" to Rose400,
    "geography" to Cyan400,
    "history" to Orange400,
    "environment" to Lime400,
    "economics" to Indigo400,
    "general knowledge" to Fuchsia400,
    "computer science" to Teal400,
    "science" to Cyan400,
    "social studies" to Emerald400,
    "health" to Rose400,
    "health & pe" to Orange400,
    "optional maths" to Indigo400,
)

/** `subject-visuals.ts` FALLBACK — a neutral book with the primary accent. */
private const val FALLBACK_GLYPH = "📘"

/**
 * Subject identity for a class/subject slug. Accepts the shapes the web's
 * `normalizeKey` handles: slugs (`"physics"`), composite keys (`"11/Physics"`)
 * and display names (`"General Knowledge"`).
 */
@Composable
fun subjectVisual(slug: String?, darkTheme: Boolean = LocalRnDarkTheme.current): SubjectVisual {
    val raw = slug?.trim()?.lowercase().orEmpty()
    val tail = if (raw.contains('/')) raw.substring(raw.lastIndexOf('/') + 1) else raw
    val key = tail.replace('-', ' ').replace('_', ' ')
    val entry = SUBJECT_ACCENTS[key]
    val accent = when {
        entry == null -> androidx.compose.material3.MaterialTheme.colorScheme.primary
        darkTheme -> SUBJECT_ACCENTS_DARK[key] ?: entry.second
        else -> entry.second
    }
    return SubjectVisual(glyph = entry?.first ?: FALLBACK_GLYPH, accent = accent)
}

// ── Tier accents (tier-interfaces.tsx TIER_ACCENT / home-sections.tsx) ──────

/** Hero gradient seed for a rung — the web's `from-<hue>-500/10 via-card`. */
@Composable
fun tierAccent(level: com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel): Color {
    val dark = LocalRnDarkTheme.current
    return when (level) {
        com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel.GUEST ->
            if (dark) Slate400 else Slate500
        com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel.MEMBER ->
            if (dark) Emerald400 else Emerald500
        com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel.PLUS ->
            if (dark) Sky400 else Sky500
        com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel.PRO ->
            if (dark) Violet400 else Violet500
        com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel.OWNER ->
            if (dark) Amber400 else Amber500
    }
}

/** Cream/ember tones the web uses for the spark wallet + streak chips. */
object RnAccent {
    val amber = Amber500
    val amberDark = Amber400
    val emerald = Emerald500
    val emeraldDark = Emerald400
    /** Web `text-emerald-600` — the darker emerald used in banners/kickers. */
    val emeraldDeep = Emerald600
    val orange = Orange500
    val orangeDark = Orange400
    val rose = Rose500
    val roseDark = Rose400
    val sky = Sky500
    val skyDark = Sky400
    val violet = Violet500
    val violetDark = Violet400
    val blue = Blue500
    val blueDark = Blue400
    val teal = Teal500
    val tealDark = Teal400
    val indigo = Indigo500
    val indigoDark = Indigo400
}
