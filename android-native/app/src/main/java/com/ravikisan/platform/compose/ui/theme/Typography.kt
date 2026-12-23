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
    // ── .type-display-* — Space Grotesk 700 (mobile-compact scale) ──────────
    val displayXl = heading(44.0f, 48.0f, -0.03f, FontWeight.Bold)
    val displayLg = heading(38.0f, 42.0f, -0.03f, FontWeight.Bold)
    val displayMd = heading(34.0f, 38.0f, -0.025f, FontWeight.Bold)
    val displaySm = heading(30.0f, 36.0f, -0.025f, FontWeight.Bold)

    // ── .type-heading-1..6 — Space Grotesk 700 (1–2) / 600 (3–6) ───────────
    val heading1 = heading(28.0f, 34.0f, -0.025f, FontWeight.Bold)
    val heading2 = heading(24.0f, 30.0f, -0.02f, FontWeight.Bold)
    val heading3 = heading(20.0f, 26.0f, -0.015f, FontWeight.SemiBold)
    val heading4 = heading(18.5f, 24.0f, -0.015f, FontWeight.SemiBold)
    val heading5 = heading(16.5f, 22.0f, -0.01f, FontWeight.SemiBold)
    val heading6 = heading(15.0f, 20.0f, -0.005f, FontWeight.SemiBold)

    // ── .type-body-sm/md/lg — Inter 400 (mobile-compact scale) ─────────────
    val bodySm = body(11.0f, 15.0f)
    val bodyMd = body(12.5f, 17.5f)
    val bodyLg = body(13.5f, 19.0f)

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
 *  titleLarge     → Inter 18 / 600
 *  titleMedium    → Inter 16 / 600
 *  titleSmall     → Inter 14 / 600
 *  bodyLarge      → .type-body-lg     (20, lh 1.6)
 *  bodyMedium     → .type-body-md     (16, lh 1.6 — web body)
 *  bodySmall      → Inter 14 / 400
 *  labelLarge     → Inter 14 / 600    (buttons, web text-sm font-semibold)
 *  labelMedium    → Inter 12 / 600    (chips, web text-xs font-semibold)
 *  labelSmall     → Inter 11 / 600    (tab labels, uppercase badges)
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
    titleLarge = body(14.5f, 19.0f, FontWeight.SemiBold),
    titleMedium = body(13.5f, 18.0f, FontWeight.SemiBold),
    titleSmall = body(12.5f, 16.5f, FontWeight.SemiBold),
    bodyLarge = RnType.bodyLg,
    bodyMedium = RnType.bodyMd,
    bodySmall = body(11.5f, 15.5f),
    labelLarge = body(12.0f, 16.0f, FontWeight.SemiBold),
    labelMedium = body(10.5f, 14.0f, FontWeight.SemiBold),
    labelSmall = body(9.5f, 12.5f, FontWeight.SemiBold).copy(letterSpacing = 0.sp),
)
