package com.ravikisan.platform.compose.ui.screens

private val sectionKeywords = mapOf(
    "Appearance" to "theme palette text size language plain intensity dark light system",
    "Notifications" to "enable notifications study reminders daily reminder study awareness achievement alerts",
    "Study" to "study goals exam date target daily study goal time minutes",
    "Sound & Haptics" to "sound effects haptic feedback vibration reduce motion smooth animations",
    "Storage & Data" to "downloads offline chapters image cache clear offline data storage",
    "Account" to "linked accounts google qr code change password sign in",
    "Tools" to "my notes bookmarks feedback suggestions support help tickets",
    "Follow Us" to "find us on social links facebook tiktok",
    "Legal" to "privacy policy terms of service cookies purchases data safety content rating attribution takedown official sources",
    "DANGER ZONE" to "delete account permanently",
    "About" to "app version rate the app share the app google play website what's new changelog status",
    "For institutions" to "schools teachers",
)

internal fun matchesSettings(query: String, text: String): Boolean =
    query.trim().split(' ').all { text.contains(it, ignoreCase = true) }

internal fun settingsSections(query: String): Set<String> =
    sectionKeywords.filter { (title, terms) -> matchesSettings(query, "$title $terms") }.keys

internal enum class SectionVisit {
    NEW, VISIBLE, PASSED;

    fun afterLayout(visibleHeight: Float, height: Int, scrolling: Boolean): SectionVisit = when {
        height <= 0 -> this
        this == NEW && visibleHeight >= minOf(height * 0.5f, 96f) -> VISIBLE
        this == VISIBLE && scrolling && visibleHeight <= 0f -> PASSED
        else -> this
    }
}
