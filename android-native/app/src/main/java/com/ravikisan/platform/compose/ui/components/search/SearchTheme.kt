package com.ravikisan.platform.compose.ui.components.search

import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.AutoAwesome
import androidx.compose.material.icons.rounded.Biotech
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material.icons.rounded.Description
import androidx.compose.material.icons.rounded.Forum
import androidx.compose.material.icons.rounded.HistoryEdu
import androidx.compose.material.icons.rounded.Lightbulb
import androidx.compose.material.icons.rounded.MenuBook
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.withStyle

/**
 * Global search filter categories and category-specific colour tokens used across
 * SearchScreen and any other search surfaces.
 */
enum class SearchFilterCategory(val label: String, val sectionTitle: String) {
    ALL("All", "All"),
    SOLUTIONS("Solutions", "Chapter Solutions"),
    CHAPTERS("Chapters", "Chapters"),
    PAST_PAPERS("Past Papers", "Past Papers"),
    PRACTICALS("Practicals", "Practicals"),
    NOTES("Notes", "Notes"),
    POSTS("Posts", "Community Posts"),
}

data class SearchCategoryStyle(
    val icon: ImageVector,
    val accent: Color,
    val softBg: Color,
    val highlightBg: Color,
    val highlightFg: Color,
)

fun searchCategoryStyle(category: SearchFilterCategory): SearchCategoryStyle = when (category) {
    SearchFilterCategory.ALL -> SearchCategoryStyle(
        icon = Icons.Rounded.Check,
        accent = Color(0xFF0B6B8A),
        softBg = Color(0xFFE7F0F5),
        highlightBg = Color(0xFFD6EEF8),
        highlightFg = Color(0xFF095873),
    )
    SearchFilterCategory.SOLUTIONS -> SearchCategoryStyle(
        icon = Icons.Rounded.Lightbulb,
        accent = Color(0xFF4F46E5),
        softBg = Color(0xFFEEF2FF),
        highlightBg = Color(0xFFE0E7FF),
        highlightFg = Color(0xFF4338CA),
    )
    SearchFilterCategory.CHAPTERS -> SearchCategoryStyle(
        icon = Icons.Rounded.MenuBook,
        accent = Color(0xFF2563EB),
        softBg = Color(0xFFEFF6FF),
        highlightBg = Color(0xFFDBEAFE),
        highlightFg = Color(0xFF1D4ED8),
    )
    SearchFilterCategory.PAST_PAPERS -> SearchCategoryStyle(
        icon = Icons.Rounded.HistoryEdu,
        accent = Color(0xFFEA580C),
        softBg = Color(0xFFFFF7ED),
        highlightBg = Color(0xFFFFEDD5),
        highlightFg = Color(0xFFC2410C),
    )
    SearchFilterCategory.PRACTICALS -> SearchCategoryStyle(
        icon = Icons.Rounded.Biotech,
        accent = Color(0xFF059669),
        softBg = Color(0xFFECFDF5),
        highlightBg = Color(0xFFD1FAE5),
        highlightFg = Color(0xFF047857),
    )
    SearchFilterCategory.NOTES -> SearchCategoryStyle(
        icon = Icons.Rounded.Description,
        accent = Color(0xFF7C3AED),
        softBg = Color(0xFFF5F3FF),
        highlightBg = Color(0xFFEDE9FE),
        highlightFg = Color(0xFF6D28D9),
    )
    SearchFilterCategory.POSTS -> SearchCategoryStyle(
        icon = Icons.Rounded.Forum,
        accent = Color(0xFF0891B2),
        softBg = Color(0xFFECFEFF),
        highlightBg = Color(0xFFCFFAFE),
        highlightFg = Color(0xFF0E7490),
    )
}

/**
 * Globally highlights every case-insensitive match of [query] (or its space-separated
 * tokens) inside [text] using the active category's accent & tint colours.
 */
fun highlightSearchQuery(
    text: String,
    query: String,
    highlightBg: Color,
    highlightFg: Color,
): AnnotatedString {
    val trimmed = query.trim()
    if (trimmed.isEmpty() || text.isEmpty()) return AnnotatedString(text)

    val tokens = trimmed.split(Regex("\\s+"))
        .map { it.trim() }
        .filter { it.isNotEmpty() }
        .distinctBy { it.lowercase() }
        .sortedByDescending { it.length }
    if (tokens.isEmpty()) return AnnotatedString(text)

    val lower = text.lowercase()
    val ranges = ArrayList<IntRange>()
    for (token in tokens) {
        val needle = token.lowercase()
        var start = 0
        while (start < lower.length) {
            val found = lower.indexOf(needle, startIndex = start)
            if (found < 0) break
            ranges += found until (found + needle.length)
            start = found + needle.length
        }
    }
    if (ranges.isEmpty()) return AnnotatedString(text)

    // Merge overlapping/adjacent ranges in ascending order.
    val sorted = ranges.sortedBy { it.first }
    val merged = ArrayList<IntRange>(sorted.size)
    var current = sorted.first()
    for (i in 1 until sorted.size) {
        val next = sorted[i]
        current = if (next.first <= current.last + 1) {
            current.first..maxOf(current.last, next.last)
        } else {
            merged += current
            next
        }
    }
    merged += current

    return buildAnnotatedString {
        var cursor = 0
        for (range in merged) {
            if (range.first > cursor) {
                append(text.substring(cursor, range.first))
            }
            withStyle(
                SpanStyle(
                    background = highlightBg,
                    color = highlightFg,
                    fontWeight = FontWeight.Bold,
                ),
            ) {
                append(text.substring(range.first, range.last + 1))
            }
            cursor = range.last + 1
        }
        if (cursor < text.length) {
            append(text.substring(cursor))
        }
    }
}
