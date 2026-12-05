package com.ravikisan.platform.compose.ui.theme

import androidx.compose.material3.Typography
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ravikisan.platform.compose.R

/*
 * Website type system, ported 1:1 from `frontend/app/globals.css`
 * ("MODULAR TYPE SCALE — Major Third, 1.25 ratio", `:root` type tokens +
 * the `.type-*` component classes).
 *
 * Font roles (same as the web):
 *  • Space Grotesk 500/600/700 — display + headings. The web asks for 800 on
 *    `.type-display-xl`; only 500/600/700 are bundled, so 800 resolves to the
 *    700 cut (Compose picks the closest available weight).
 *  • Inter 400/500/600/700 — body, labels and every UI string.
 *
 * Two layers, both in this file:
 *  1. [RnType] — the EXACT website classes (`type-display-xl` … `type-body-sm`,
 *     `type-numerical`), named after the CSS, for heroes and long-form where
 *     the precise web size matters.
 *  2. [RnTypography] — the same scale mapped onto the Material 3 slot names so
 *     every screen can consume `MaterialTheme.typography.*` and still land on
 *     a real website size (mapping table below).
 *
 * Text is measured in sp — the density-independent twin of the web's CSS px —
 * so a 16px web body renders as 16sp here.
 */

/** Space Grotesk — display + headings (web `font-family: "Space Grotesk"`). */
val SpaceGrotesk = FontFamily(
    Font(R.font.space_grotesk_500, FontWeight.Medium),
    Font(R.font.space_grotesk_600, FontWeight.SemiBold),
    Font(R.font.space_grotesk_700, FontWeight.Bold),
)

/** Inter — body + labels (web `font-family: "Inter"`). */
val InterSans = FontFamily(
    Font(R.font.inter_400, FontWeight.Normal),
    Font(R.font.inter_500, FontWeight.Medium),
    Font(R.font.inter_600, FontWeight.SemiBold),
    Font(R.font.inter_700, FontWeight.Bold),
)

/** Space Grotesk heading: css size/line-height/em tracking → TextStyle. */
private fun heading(
    size: Float,
    lineHeight: Float,
    letterSpacingEm: Float,
    weight: FontWeight,
): TextStyle = TextStyle(
    fontFamily = SpaceGrotesk,
    fontWeight = weight,
    fontSize = size.sp,
    lineHeight = lineHeight.sp,
    letterSpacing = (size * letterSpacingEm).sp,
)

/** Inter body: css size/line-height → TextStyle (Inter tracks at 0). */
private fun body(size: Float, lineHeight: Float, weight: FontWeight = FontWeight.Normal): TextStyle =
    TextStyle(
        fontFamily = InterSans,
        fontWeight = weight,
        fontSize = size.sp,
        lineHeight = lineHeight.sp,
        letterSpacing = 0.sp,
    )

/**
 * The website's modular scale, verbatim.
 *
 * Sizes are the CSS px values from `globals.css` (`--type-scale-*`), line
 * heights and letter-spacings are the unitless/em values of each `.type-*`
 * class multiplied out.
 */
object RnType {
    // ── .type-display-* — Space Grotesk 700 (xl asks for 800) ───────────────
    val displayXl = heading(149.0f, 146.0f, -0.05f, FontWeight.Bold)      // 9.313rem, lh 0.98
    val displayLg = heading(119.2f, 119.2f, -0.045f, FontWeight.Bold)     // 7.45rem,  lh 1
    val displayMd = heading(95.4f, 97.3f, -0.04f, FontWeight.Bold)        // 5.96rem,  lh 1.02
    val displaySm = heading(76.3f, 80.1f, -0.035f, FontWeight.Bold)       // 4.768rem, lh 1.05

    // ── .type-heading-1..6 — Space Grotesk 700 (1–2) / 600 (3–6) ───────────
    val heading1 = heading(61.0f, 67.1f, -0.03f, FontWeight.Bold)         // 3.815rem, lh 1.1
    val heading2 = heading(48.8f, 56.2f, -0.025f, FontWeight.Bold)        // 3.052rem, lh 1.15
    val heading3 = heading(39.1f, 46.9f, -0.02f, FontWeight.SemiBold)     // 2.441rem, lh 1.2
    val heading4 = heading(31.25f, 39.1f, -0.015f, FontWeight.SemiBold)   // 1.953rem, lh 1.25
    val heading5 = heading(25.0f, 32.5f, -0.01f, FontWeight.SemiBold)     // 1.563rem, lh 1.3
    val heading6 = heading(20.0f, 27.0f, -0.005f, FontWeight.SemiBold)    // 1.25rem,  lh 1.35

    // ── .type-body-sm/md/lg — Inter 400 ────────────────────────────────────
    val bodySm = body(12.8f, 19.8f)                                       // 0.8rem,   lh 1.55
    val bodyMd = body(16.0f, 25.6f)                                       // 1rem,     lh 1.6
    val bodyLg = body(20.0f, 32.0f)                                       // 1.25rem,  lh 1.6

    /**
     * `.type-numerical` — tabular inline figures (stats, counters, credit
     * balances) so digits do not jitter as they change. Apply with
     * [tabular] to any style, e.g. `MaterialTheme.typography.bodySmall.tabular()`.
     */
    val numerical: TextStyle = bodyMd.copy(
        fontFeatureSettings = TABULAR_FIGURES,
        letterSpacing = -0.16f.sp,
    )
}

/** Web `.type-numerical` font-feature list: tabular + lining + cv11 figures. */
private const val TABULAR_FIGURES = "\"tnum\" on, \"lnum\" on, \"cv11\" on"

/** `.type-numerical` for any style — shared entry point for numeric UI. */
fun TextStyle.tabular(): TextStyle = copy(fontFeatureSettings = TABULAR_FIGURES)

/**
 * Web `.type-nepali`: Devanagari text keeps Inter's fallback chain on Android
 * (the system Devanagari face substitutes), with the web's kern feature and
 * +0.005em tracking.
 */
fun TextStyle.nepali(): TextStyle = copy(
    fontFeatureSettings = "\"kern\" on",
    letterSpacing = (fontSize.value * 0.005f).sp,
)

/** Web `.prose` h2 left rule: 4px primary bar on the heading. Not a text style
 *  token, but the same scale family, so the metric lives beside the scale. */
val RnProseHeading2Rule: androidx.compose.ui.unit.Dp = 4.dp

/**
 * Material 3 slot → website class map (ascending, so a screen that already
 * uses `MaterialTheme.typography.headlineSmall` for a page title now renders
 * the website's title size instead of the Material default):
 *
 *  displayLarge   → .type-heading-1   (61px, Space Grotesk 700)
 *  displayMedium  → .type-heading-2   (49)
 *  displaySmall   → .type-heading-3   (39, Space Grotesk 600)
 *  headlineLarge  → .type-heading-4   (31)
 *  headlineMedium → .type-heading-5   (25 — the web page title, text-2xl)
 *  headlineSmall  → .type-heading-6   (20 — the web section h2, text-xl)
 *  titleLarge     → Inter 16 / 600    (web text-base font-semibold)
 *  titleMedium    → Inter 14 / 600    (web text-sm font-bold — card titles)
 *  titleSmall     → .type-body-sm 600 (12.8 — web text-xs font-bold)
 *  bodyLarge      → .type-body-lg     (20, lh 1.6)
 *  bodyMedium     → .type-body-md     (16, lh 1.6 — web body)
 *  bodySmall      → .type-body-sm     (12.8, lh 1.55)
 *  labelLarge     → Inter 14 / 600    (buttons, web text-sm font-semibold)
 *  labelMedium    → Inter 12 / 600    (chips, web text-xs font-semibold)
 *  labelSmall     → Inter 10 / 700    (tab labels, uppercase badges)
 *
 * `.type-display-*` (76–149px) has no Material slot of that scale — use
 * [RnType] directly for hero/cover surfaces.
 */
val RnTypography: Typography = Typography(
    displayLarge = RnType.heading1,
    displayMedium = RnType.heading2,
    displaySmall = RnType.heading3,
    headlineLarge = RnType.heading4,
    headlineMedium = RnType.heading5,
    headlineSmall = RnType.heading6,
    titleLarge = body(16.0f, 22.0f, FontWeight.SemiBold),
    titleMedium = body(14.0f, 20.0f, FontWeight.SemiBold),
    titleSmall = body(12.8f, 18.0f, FontWeight.SemiBold),
    bodyLarge = RnType.bodyLg,
    bodyMedium = RnType.bodyMd,
    bodySmall = RnType.bodySm,
    labelLarge = body(14.0f, 20.0f, FontWeight.SemiBold),
    labelMedium = body(12.0f, 16.0f, FontWeight.SemiBold),
    // Web uppercase badges (`text-[10px] font-extrabold uppercase
    // tracking-wider`) — 10px with the ~0.05em tracking those chips use.
    labelSmall = body(10.0f, 14.0f, FontWeight.Bold).copy(letterSpacing = 0.5.sp),
)
