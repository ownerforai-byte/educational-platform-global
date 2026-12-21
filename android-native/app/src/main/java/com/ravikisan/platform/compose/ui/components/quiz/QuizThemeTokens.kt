package com.ravikisan.platform.compose.ui.components.quiz

import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Biotech
import androidx.compose.material.icons.filled.Bolt
import androidx.compose.material.icons.filled.Calculate
import androidx.compose.material.icons.filled.Eco
import androidx.compose.material.icons.filled.MenuBook
import androidx.compose.material.icons.filled.Science
import androidx.compose.material.icons.filled.Speed
import androidx.compose.material.icons.filled.Translate
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector

/**
 * Shared design tokens matching the Interactive Quiz Hub, Active Runner, and
 * Frosted-Glass Score & Analytics Modal.
 */
object QuizThemeTokens {
    val TealDeep = Color(0xFF095873)
    val TealPrimary = Color(0xFF0B6B8A)
    val TealBright = Color(0xFF0E8399)

    val Emerald = Color(0xFF16A34A)
    val EmeraldSoft = Color(0xFFECFDF5)
    val EmeraldBorder = Color(0xFF86EFAC)

    val Coral = Color(0xFFE53935)
    val CoralSoft = Color(0xFFFEF2F2)
    val CoralBorder = Color(0xFFFCA5A5)

    val Amber = Color(0xFFF59E0B)
    val AmberDark = Color(0xFFD97706)
    val AmberSoft = Color(0xFFFFFBEB)
    val AmberBorder = Color(0xFFFCD34D)

    val MintSoft = Color(0xFFECFDF5)
    val MintFg = Color(0xFF059669)
    val MintBorder = Color(0xFFA7F3D0)

    val SkySoft = Color(0xFFEFF6FF)
    val SkyFg = Color(0xFF0B6B8A)
    val SkyBorder = Color(0xFFBFDBFE)

    val MistCanvas = Color(0xFFF7FAFC)
    val CardBorderLight = Color(0xFFE2E8F0)
    val CardBorderDark = Color(0xFF1F2937)
    val SlateMuted = Color(0xFF64748B)
    val SlateInk = Color(0xFF0F172A)
}

data class QuizSubjectVisual(
    val icon: ImageVector,
    val accent: Color,
    val softBg: Color,
)

fun quizSubjectVisual(slug: String): QuizSubjectVisual = when (slug.trim().lowercase()) {
    "physics" -> QuizSubjectVisual(Icons.Filled.Bolt, Color(0xFF4F46E5), Color(0xFFEEF2FF))
    "physics-practical" -> QuizSubjectVisual(Icons.Filled.Speed, Color(0xFF3730A3), Color(0xFFE0E7FF))
    "chemistry" -> QuizSubjectVisual(Icons.Filled.Science, Color(0xFF0891B2), Color(0xFFECFEFF))
    "chemistry-practical" -> QuizSubjectVisual(Icons.Filled.Science, Color(0xFF0E7490), Color(0xFFCFFAFE))
    "biology" -> QuizSubjectVisual(Icons.Filled.Eco, Color(0xFF16A34A), Color(0xFFECFDF5))
    "biology-practical" -> QuizSubjectVisual(Icons.Filled.Biotech, Color(0xFF15803D), Color(0xFFDCFCE7))
    "mathematics", "maths" -> QuizSubjectVisual(Icons.Filled.Calculate, Color(0xFF6366F1), Color(0xFFEEF2FF))
    "english" -> QuizSubjectVisual(Icons.Filled.MenuBook, Color(0xFF2563EB), Color(0xFFEFF6FF))
    "nepali" -> QuizSubjectVisual(Icons.Filled.Translate, Color(0xFF4F46E5), Color(0xFFF5F3FF))
    else -> QuizSubjectVisual(Icons.Filled.MenuBook, QuizThemeTokens.TealPrimary, Color(0xFFE0F2FE))
}
