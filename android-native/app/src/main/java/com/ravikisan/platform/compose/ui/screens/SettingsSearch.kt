package com.ravikisan.platform.compose.ui.screens

private val sectionKeywords = mapOf(
    "Appearance" to "theme palette text size language plain intensity dark light system",
    "Study goals" to "exam date target daily study time",
    "Account" to "linked accounts google qr code my space profile change password help support tickets deletion sign in sign out",
    "Notifications" to "study reminders streak alerts reduce motion enable notifications permissions notification feed",
    "For institutions" to "schools teachers",
    "Sources & disclaimers" to "official sources",
    "About & legal" to "privacy terms cookies purchases refunds takedown safety content rating attribution website what's new changelog status",
    "App" to "app version rate this app google play",
    "Find us on" to "social links facebook youtube instagram tiktok",
)

internal fun matchesSettings(query: String, text: String): Boolean =
    query.trim().split(' ').all { text.contains(it, ignoreCase = true) }

internal fun settingsSections(query: String): Set<String> =
    sectionKeywords.filter { (title, terms) -> matchesSettings(query, "$title $terms") }.keys
