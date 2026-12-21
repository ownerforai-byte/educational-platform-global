package com.ravikisan.platform.compose.core.i18n

import android.content.Context
import androidx.compose.runtime.staticCompositionLocalOf
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

/**
 * Nepali + English for the native shell.
 *
 * Why this exists: the app shipped ~509 hardcoded English literals and a
 * `values-ne/strings.xml` holding 22 entries, so the Settings "Language" toggle
 * could not actually change the UI. Nepali is the primary language of the
 * students this platform serves, so the shell strings now come from
 * [RnStrings] through the [LocalStrings] composition local.
 *
 * Convention for new code: any `Text("…")` the *shell* draws itself must read
 * from `LocalStrings.current` — content from the website, the API or the AI is
 * already localised upstream and must stay untouched.
 */
enum class RnLanguage(val tag: String) {
    EN("en"),
    NE("ne"),
    ;

    companion object {
        fun of(tag: String?): RnLanguage = if (tag == "ne") NE else EN
    }
}

/**
 * The single observable source of the chosen language.
 *
 * Settings writes through [set] (which persists AND updates the flow), and
 * `MainActivity` collects [language] to recompose the whole tree — no restart,
 * no stale strings after a toggle.
 */
object RnLocale {
    private const val PREFS = "rn_appearance"
    private const val KEY = "language"

    private val _language = MutableStateFlow(RnLanguage.EN)
    val language: StateFlow<RnLanguage> = _language.asStateFlow()

    /** Call once at startup, before the first composition. */
    fun seed(context: Context) {
        val stored = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(KEY, "en")
        _language.value = RnLanguage.of(stored)
    }

    fun set(context: Context, language: RnLanguage) {
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
            .edit()
            .putString(KEY, language.tag)
            .apply()
        _language.value = language
    }
}

/** Every shell string, English + Nepali. */
class RnStrings(val language: RnLanguage) {

    private val isNe: Boolean get() = language == RnLanguage.NE

    private fun t(en: String, ne: String): String = if (isNe) ne else en

    /* ── Shell navigation ─────────────────────────────────────────────── */
    val home get() = t("Home", "गृहपृष्ठ")
    val back get() = t("Back", "पछाडि")
    val learn get() = t("Learn", "अध्ययन")
    val aiTools get() = t("AI Tools", "एआई उपकरण")
    val community get() = t("Community", "समुदाय")
    val info get() = t("Info", "जानकारी")
    val settings get() = t("Settings", "सेटिङ")
    val language_ get() = t("Language", "भाषा")
    val theme get() = t("Theme", "रूप")
    val textSize get() = t("Text size", "अक्षर आकार")

    /* ── Auth ─────────────────────────────────────────────────────────── */
    val signIn get() = t("Sign in", "साइन इन")
    val signUp get() = t("Sign up", "साइन अप")
    val signOut get() = t("Sign out", "साइन आउट")
    val guest get() = t("Guest", "अतिथि")

    /* ── Chat composer ────────────────────────────────────────────────── */
    val askAnything get() = t("Ask me anything…", "मलाई केही पनि सोध्नुहोस्…")
    val send get() = t("Send message", "सन्देश पठाउनुहोस्")
    val stopReply get() = t("Stop reply", "उत्तर रोक्नुहोस्")
    val attachPhoto get() = t("Attach photo", "फोटो संलग्न गर्नुहोस्")
    val removePhoto get() = t("Remove photo", "फोटो हटाउनुहोस्")
    val voiceInput get() = t("Voice input", "आवाजबाट लेख्नुहोस्")
    val enhancePrompt get() = t("Enhance prompt", "प्रश्न सुधार्नुहोस्")
    val photo get() = t("Photo", "फोटो")

    /* ── Answer actions ───────────────────────────────────────────────── */
    val copy get() = t("Copy", "प्रतिलिपि")
    val copied get() = t("Copied", "प्रतिलिपि भयो")
    val regenerate get() = t("Regenerate", "पुनः बनाउनुहोस्")
    val goDeeper get() = t("Go deeper", "अझ गहिरो")
    val keepItShort get() = t("Keep it short", "छोटो राख्नुहोस्")
    val summarize get() = t("Summarize", "सारांश")
    val quizMe get() = t("Quiz me", "मलाई प्रश्न सोध्नुहोस्")
    val openConversation get() = t("Open conversation", "वार्तालाप खोल्नुहोस्")

    /* ── States ───────────────────────────────────────────────────────── */
    val loading get() = t("Loading…", "लोड हुँदै…")
    val thinking get() = t("Thinking it through…", "सोच्दै छु…")
    val retry get() = t("Retry", "पुनः प्रयास")
    val cancel get() = t("Cancel", "रद्द")
    val offline get() = t("You're offline", "तपाईं अफलाइन हुनुहुन्छ")
    val somethingWentWrong get() = t("Something went wrong", "केही गडबड भयो")
    val newConversation get() = t("New conversation", "नयाँ वार्तालाप")
    val deleteConversation get() = t("Delete conversation", "वार्तालाप मेटाउनुहोस्")

    /* ── History ──────────────────────────────────────────────────────── */
    val history get() = t("History", "इतिहास")
    val noSavedConversations get() =
        t("No saved conversations yet.", "अहिलेसम्म कुनै वार्तालाप सुरक्षित छैन।")
    val messages get() = t("messages", "सन्देशहरू")

    /* ── Help & directory ─────────────────────────────────────────────── */
    val helpCenter get() = t("Help Center", "सहयोग केन्द्र")
    val searchHelp get() = t("Search help", "सहयोग खोज्नुहोस्")
    val noResults get() = t("No answer matches that search.", "त्यो खोजसँग मिल्ने उत्तर भेटिएन।")
    val siteDirectory get() = t("Site Directory", "साइट निर्देशिका")

    /* ── Support ──────────────────────────────────────────────────────── */
    val supportEmail get() = "ravikisan1814@gmail.com"

    /**
     * Bottom-tab label for a route. `APP_TABS` keeps the English label as the
     * fallback so a tab added later never renders blank.
     */
    fun tabLabel(route: String, fallback: String): String = when {
        route == "home" -> home
        route == "subjects" -> learn
        route == "ai" -> aiTools
        route == "community" -> community
        route == "profile" -> t("My Space", "मेरो क्षेत्र")
        else -> fallback
    }
}

/** Default is English so previews and tests never depend on prefs. */
val LocalStrings = staticCompositionLocalOf { RnStrings(RnLanguage.EN) }
