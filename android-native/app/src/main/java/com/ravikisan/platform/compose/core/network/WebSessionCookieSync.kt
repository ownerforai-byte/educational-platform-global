package com.ravikisan.platform.compose.core.network

import android.webkit.CookieManager

/**
 * Synchronizes the native app's Firebase ID token into Android WebView's
 * [CookieManager] for the website origins so WebViews immediately recognize the
 * natively signed-in account with zero secondary login prompts.
 */
object WebSessionCookieSync {

    const val WEB_ORIGIN = "https://harindrasah.com.np"
    private const val WWW_WEB_ORIGIN = "https://www.harindrasah.com.np"
    private const val SESSION_COOKIE_NAME = "sb-access-token"
    private const val SESSION_COOKIE_MAX_AGE_SEC = 3600

    fun writeCookie(token: String?) {
        runCatching {
            val cookieManager = CookieManager.getInstance()
            cookieManager.setAcceptCookie(true)
            val cookieValue = if (!token.isNullOrBlank()) {
                "$SESSION_COOKIE_NAME=$token; Path=/; Max-Age=$SESSION_COOKIE_MAX_AGE_SEC; Secure; SameSite=Lax"
            } else {
                "$SESSION_COOKIE_NAME=; Path=/; Max-Age=0; Secure; SameSite=Lax"
            }
            cookieManager.setCookie(WEB_ORIGIN, cookieValue)
            cookieManager.setCookie(WWW_WEB_ORIGIN, cookieValue)
            cookieManager.flush()
        }
    }

    fun clearCookie() {
        writeCookie(null)
    }
}
