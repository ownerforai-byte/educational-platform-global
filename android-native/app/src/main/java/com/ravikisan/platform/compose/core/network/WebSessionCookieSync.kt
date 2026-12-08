package com.ravikisan.platform.compose.core.network

import android.webkit.CookieManager
import com.ravikisan.platform.compose.BuildConfig

/**
 * Synchronizes the native app's Firebase ID token into Android WebView's
 * [CookieManager] for the website origins so WebViews immediately recognize the
 * natively signed-in account with zero secondary login prompts.
 */
object WebSessionCookieSync {

    val WEB_ORIGIN = BuildConfig.WEB_ROOT.trimEnd('/')
    private const val WWW_WEB_ORIGIN = "https://www.harindrasah.com.np"
    /** Origins that receive the session cookie — dev origin only when it is not production. */
    private val origins: List<String>
        get() = listOf(WEB_ORIGIN, WWW_WEB_ORIGIN).distinct()
    private const val SESSION_COOKIE_NAME = "sb-access-token"
    private const val TIER_COOKIE_NAME = "rn-tier"
    private const val SESSION_COOKIE_MAX_AGE_SEC = 3600
    private const val TIER_COOKIE_MAX_AGE_SEC = 30 * 24 * 60 * 60

    /** Same ladder as the web `aiSparkTierFor`; a hint only, gates re-check the session. */
    internal fun tierOf(role: String?, plan: String?, premiumStatus: Boolean?): String {
        val r = role?.lowercase().orEmpty()
        val p = plan?.lowercase().orEmpty()
        return when {
            r == "owner" -> "owner"
            r == "pro" || p == "pro" || premiumStatus == true -> "pro"
            r == "plus" || p == "plus" || p == "plus_20" -> "plus"
            else -> "member"
        }
    }

    fun writeCookie(token: String?, tier: String? = null) {
        runCatching {
            val cookieManager = CookieManager.getInstance()
            cookieManager.setAcceptCookie(true)
            val cookieValue = if (!token.isNullOrBlank()) {
                "$SESSION_COOKIE_NAME=$token; Path=/; Max-Age=$SESSION_COOKIE_MAX_AGE_SEC; Secure; SameSite=Lax"
            } else {
                "$SESSION_COOKIE_NAME=; Path=/; Max-Age=0; Secure; SameSite=Lax"
            }
            val tierValue = if (!token.isNullOrBlank() && tier != null) {
                "$TIER_COOKIE_NAME=$tier; Path=/; Max-Age=$TIER_COOKIE_MAX_AGE_SEC; Secure; SameSite=Lax"
            } else {
                "$TIER_COOKIE_NAME=; Path=/; Max-Age=0; Secure; SameSite=Lax"
            }
            for (origin in origins) {
                cookieManager.setCookie(origin, cookieValue)
                cookieManager.setCookie(origin, tierValue)
            }
            cookieManager.flush()
        }
    }

    fun clearCookie() {
        writeCookie(null)
    }
}
