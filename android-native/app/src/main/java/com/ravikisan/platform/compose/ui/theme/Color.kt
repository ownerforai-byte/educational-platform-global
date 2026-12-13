package com.ravikisan.platform.compose.ui.theme

import androidx.compose.ui.graphics.Color

/*
 * Pure single-family Sapphire & Slate brand tokens — zero multi-hue mixture.
 */

// ── Light (Sky Daylight) ────────────────────────────────────────────────────
val RnPrimary = Color(0xFF1565C0)          // Rich Sapphire
val RnOnPrimary = Color(0xFFFFFFFF)
val RnBackground = Color(0xFFEAF3FF)       // Soft Sky Canvas
val RnOnBackground = Color(0xFF0B1D36)     // Deep Sapphire Ink
val RnSurface = Color(0xFFFFFFFF)          // Crisp Card Surface
val RnOnSurface = Color(0xFF0B1D36)
val RnSurfaceVariant = Color(0xFFDCEAFB)   // Tinted Sky Surface
val RnOnSurfaceVariant = Color(0xFF3E5A80) // Muted Sapphire Slate
val RnOutline = Color(0xFFBFD7FA)          // Soft Sky Border
val RnSecondary = Color(0xFF0284C7)        // Pure Cerulean
val RnError = Color(0xFFDC2626)            // Crisp Signal Red
val RnAccentViolet = Color(0xFF1E88E5)     // Luminous Blue (tertiary)
val RnAccentVioletDark = Color(0xFF93C5FD) // Soft Ice Blue (dark tertiary)

// Subject accents (light) — for chips/badges once feature UI lands.
val RnSubjectPhysics = Color(0xFF986206)    // --subject-physics: 38 92% 31%
val RnSubjectChemistry = Color(0xFF047895)  // --subject-chemistry: 192 95% 30%
val RnSubjectBiology = Color(0xFF0B7F54)    // --subject-biology: 158 84% 27%
val RnSubjectMaths = Color(0xFF732DEB)      // --subject-mathematics: 262 83% 55%
val RnSubjectEnglish = Color(0xFF0B64F4)    // --subject-english: 217 91% 50%
val RnSubjectNepali = Color(0xFFB84F05)     // --subject-nepali: 25 95% 37%

// ── Dark (Deep Slate) ───────────────────────────────────────────────────────
val RnPrimaryDark = Color(0xFF60A5FA)       // Luminous Ice Blue
val RnOnPrimaryDark = Color(0xFF071326)
val RnBackgroundDark = Color(0xFF0B1324)    // Deep Slate Canvas
val RnOnBackgroundDark = Color(0xFFF8FAFC)  // Crisp White
val RnSurfaceDark = Color(0xFF172642)       // Tonal Navy Card
val RnOnSurfaceDark = Color(0xFFF8FAFC)
val RnSurfaceVariantDark = Color(0xFF213459)  // Elevated Navy Surface
val RnOnSurfaceVariantDark = Color(0xFFB4C9E8) // Soft Sky Muted
val RnOutlineDark = Color(0xFF2F4875)       // Tonal Navy Border
val RnSecondaryDark = Color(0xFF38BDF8)     // Pure Sky Accent
val RnErrorDark = Color(0xFFF87171)         // Soft Coral Red

// ── Single-Family Tonal Gradients (Legacy helper compatibility) ─────────────
val RnHeroGradient = listOf(Color(0xFF0B4B88), Color(0xFF1363B8), Color(0xFF1B7CE3))
val RnHeroGradientDark = listOf(Color(0xFF070E1C), Color(0xFF0C172E), Color(0xFF112140))
val RnBrandGradient = listOf(Color(0xFF0E5399), Color(0xFF1565C0), Color(0xFF1E88E5))
