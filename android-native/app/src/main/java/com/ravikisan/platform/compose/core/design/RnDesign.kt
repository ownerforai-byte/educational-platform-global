package com.ravikisan.platform.compose.core.design

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

/**
 * Shared layout + shape tokens for the native UI ("the app's CSS").
 *
 * Before this file every screen picked its own padding (12/14/16/24dp), corner
 * radius (4/8/10/12/14dp) and max width, so two screens side by side looked like
 * two different products. Colours are deliberately NOT here: they must come from
 * [androidx.compose.material3.MaterialTheme.colorScheme] so light and dark themes
 * keep working.
 *
 * Rules of thumb:
 *  - prose / forms      → [ProseMaxWidth] (or [FormMaxWidth] when it has actions)
 *  - dashboards, grids  → [GridMaxWidth]
 *  - cards              → [CardShape] + [Hairline] border in `outlineVariant`
 *  - any clickable row  → [RowShape] so ripple and hover look identical app-wide
 */
object RnDesign {

    /* ── Spacing ──────────────────────────────────────────────────────── */
    val ScreenPadding = 24.dp
    val ScreenPaddingWide = 32.dp
    val SectionSpacing = 20.dp
    val CardPadding = 18.dp
    val RowPaddingH = 10.dp
    val RowPaddingV = 10.dp
    val Hairline = 1.dp

    /* ── Measure ──────────────────────────────────────────────────────── */
    /** Reading measure for paragraphs — never let prose run the full width. */
    val ProseMaxWidth = 720.dp

    /** Narrower column used by policy/action screens with buttons. */
    val FormMaxWidth = 680.dp

    /** Dashboard + directory grids. */
    val GridMaxWidth = 1200.dp

    /** Minimum width of one grid card before the grid adds a column. */
    val GridMinCell = 320.dp

    /* ── Shapes ───────────────────────────────────────────────────────── */
    val CardShape = RoundedCornerShape(16.dp)
    val RowShape = RoundedCornerShape(10.dp)
    val ButtonShape = RoundedCornerShape(10.dp)
    val BadgeShape = RoundedCornerShape(6.dp)

    /** Full pill — category tags, metadata, monospace route paths. */
    val PillShape = RoundedCornerShape(50)

    /* ── Type ─────────────────────────────────────────────────────────── */
    /** Comfortable line height for body copy (Compose default is tight). */
    val BodyLineHeight = 23.sp
    val BodyLargeLineHeight = 24.sp
}
