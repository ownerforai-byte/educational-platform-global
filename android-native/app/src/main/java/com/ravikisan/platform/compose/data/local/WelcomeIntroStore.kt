package com.ravikisan.platform.compose.data.local

import android.content.Context

/**
 * Device-local "has seen the welcome intro" flag for the native auth entry
 * (`WelcomeScreen`, route `auth`). The first time a student opens sign-in in
 * the app they get the short three-page intro (study library, Verner AI help,
 * studying together) before the sign-in card; after finishing or skipping
 * it once, later visits go straight to the sign-in choices. Same private
 * SharedPreferences pattern as [BookmarkStore] — no account data, no PII.
 */
object WelcomeIntroStore {

    private const val PREFS = "rn_welcome_intro"
    private const val KEY_SEEN = "intro_seen_v1"

    private fun prefs(context: Context) =
        context.applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

    /** True once the student has finished or skipped the intro on this device. */
    fun hasSeen(context: Context): Boolean =
        runCatching { prefs(context).getBoolean(KEY_SEEN, false) }.getOrDefault(false)

    /** Remember the intro as seen so sign-in opens directly next time. */
    fun markSeen(context: Context) {
        runCatching { prefs(context).edit().putBoolean(KEY_SEEN, true).apply() }
    }
}
