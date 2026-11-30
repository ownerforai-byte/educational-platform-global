package com.ravikisan.platform.compose.ui.theme

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Shapes
import androidx.compose.ui.unit.dp

/*
 * Website radius tokens, ported from `frontend/app/globals.css`:
 *
 *   --radius: 0.75rem   (12px)
 *   tailwind borderRadius → xs 6 · sm 8 · md 10 · lg 12 · xl 16 · 2xl 22
 *
 * Material 3's stock shapes are 4 / 8 / 12 / 16 / 28 — the 4dp extra-small and
 * the 28dp extra-large do not exist on the web, so they are replaced here.
 */
object RnShapes {
    /** tailwind `rounded-xs` — 6dp. */
    val xs = RoundedCornerShape(6.dp)

    /** tailwind `rounded-sm` — 8dp. */
    val sm = RoundedCornerShape(8.dp)

    /** tailwind `rounded-md` — 10dp (inner tiles, inset rows). */
    val md = RoundedCornerShape(10.dp)

    /** tailwind `rounded-lg` / `rounded-xl` — 12dp (`--radius`, the card radius). */
    val lg = RoundedCornerShape(12.dp)

    /** tailwind `rounded-2xl` — 16dp (spotlight cards, sheets). */
    val xl = RoundedCornerShape(16.dp)

    /** tailwind `rounded-2xl` top end — 22dp (web hero panels use 24dp). */
    val xxl = RoundedCornerShape(22.dp)

    /** tailwind `rounded-full` — pills and badges. */
    val full = RoundedCornerShape(percent = 50)
}

/**
 * Material 3 shape slots → website radii. `medium` is the slot every Material
 * card uses, so it takes the website's 12dp card radius; `large` takes the
 * 16dp spotlight radius. Ask for [RnShapes.md]/[RnShapes.xxl] directly when a
 * surface needs the in-between web sizes.
 */
val RnMaterialShapes: Shapes = Shapes(
    extraSmall = RnShapes.xs,
    small = RnShapes.sm,
    medium = RnShapes.lg,
    large = RnShapes.xl,
    extraLarge = RnShapes.xxl,
)
