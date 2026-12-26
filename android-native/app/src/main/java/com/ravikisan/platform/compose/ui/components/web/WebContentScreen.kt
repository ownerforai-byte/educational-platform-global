package com.ravikisan.platform.compose.ui.components.web

import android.annotation.SuppressLint
import android.content.Intent
import android.graphics.Bitmap
import android.net.Uri
import android.webkit.CookieManager
import android.webkit.JavascriptInterface
import android.webkit.RenderProcessGoneDetail
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import com.ravikisan.platform.compose.core.network.siteResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.compose.BackHandler
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.OpenInNew
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material3.Button
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalLifecycleOwner
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import com.google.firebase.auth.FirebaseAuth
import com.ravikisan.platform.compose.BuildConfig
import com.ravikisan.platform.compose.core.contract.UserDto
import com.ravikisan.platform.compose.core.network.AppWebBridgeHandoff
import com.ravikisan.platform.compose.core.network.FreshTokenResolver
import com.ravikisan.platform.compose.core.network.WebSessionCookieSync
import com.ravikisan.platform.compose.data.session.SessionManager
import com.ravikisan.platform.compose.ui.theme.RnMotion
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import kotlinx.coroutines.withTimeoutOrNull
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.put

/** Website origin the WebView loads — the live site, or the local dev server in a debug build. */
private val WEB_ORIGIN: String = WebSessionCookieSync.WEB_ORIGIN

/** Hosts treated as "our site" for in-WebView navigation (the dev host differs from production). */
private val WEB_HOSTS: Set<String> = buildSet {
    val host = runCatching { android.net.Uri.parse(WEB_ORIGIN).host.orEmpty() }.getOrDefault("")
    if (host.isNotBlank()) {
        add(host)
        if (!host.startsWith("www.")) add("www.$host")
    }
}

/** Shown under the page title so it is obvious which site the WebView is loading. */
private val WEB_HOST_LABEL: String =
    runCatching { android.net.Uri.parse(WEB_ORIGIN).host.orEmpty() }.getOrDefault(WEB_ORIGIN)

/**
 * UA token the website keys its "native chrome" mode on (see
 * `frontend/public/theme-bootstrap.js`). The Compose shell owns the header,
 * drawer and bottom tabs, so the website hides its own copies before first
 * paint when it sees this token.
 */
private const val NATIVE_CHROME_UA_TOKEN = "RnNativeChrome/1"

/**
 * Website chrome that duplicates the native Compose shell. `[data-rn-web-chrome]`
 * is the stable hook the website now emits; the remaining selectors cover the
 * currently-live DOM so the fix works before the website redeploys.
 */
private val NATIVE_CHROME_CSS = """
[data-rn-web-chrome],
header.pt-safe-top.sticky,
nav[aria-label="App tabs"],
aside[class*="lg:sticky"],
footer.mt-auto.border-t-2,
header.sticky.top-0.z-40 > div.mx-auto.flex.max-w-6xl{display:none!important}
.pb-tabbar{padding-bottom:max(env(safe-area-inset-bottom,0px),16px)!important}
#main-content{-webkit-overflow-scrolling:touch}
html,body{-webkit-tap-highlight-color:transparent;-webkit-font-smoothing:antialiased;overscroll-behavior-y:contain;max-width:100%;overflow-x:hidden;-webkit-overflow-scrolling:touch}
/*
 * Global mobile-native CSS tokens & surface polish rendered on every embedded page.
 */
html.light{--background:210 40% 98%;--card:0 0% 100%;--border:214 32% 91%;--primary:194 85% 29%;--radius:1rem;background:#f7fafc;color:#0f172a}
html.dark{--background:222 47% 7%;--card:222 47% 11%;--border:217 33% 19%;--primary:192 85% 48%;--radius:1rem;background:#090e1a;color:#f8fafc}
/*
 * Scroll unlock. The app shell is a 100dvh flex column whose inner panel owns
 * the scrollbar; inside a WebView that lock makes the visible area unscrollable
 * (owner report: "the website pages cannot be scrolled"). Hand scrolling back to
 * the document itself, which the WebView always scrolls correctly.
 */
html,body{height:auto!important;min-height:100%!important;max-height:none!important;overflow-y:visible!important}
#main-content{height:auto!important;min-height:0!important;max-height:none!important;overflow-y:visible!important}
[class*="h-screen"],[class*="h-dvh"],[class*="h-[100"],[class*="overflow-hidden"]{height:auto!important;max-height:none!important;overflow:visible!important}
/* Reading sheets: light white paper in light mode, rich obsidian card in dark mode */
html.light body:has(article),html.light main .prose{background:#f7fafc!important;color:#0f172a!important}
html.light article,html.light .prose,html.light .chat-reading{background:#ffffff!important;color:#0f172a!important;border:1px solid #e2e8f0;border-radius:16px;padding:14px;box-shadow:0 2px 10px rgba(15,23,42,.04)}
html.light article strong,html.light article b,html.light article mark,html.light .prose strong,html.light .prose b,html.light .prose mark{background:#f1f5f9;color:#0f172a;border:1px solid #e2e8f0;padding:1px 5px;border-radius:6px;font-weight:700}
html.dark body:has(article),html.dark main .prose{background:#090e1a!important;color:#f8fafc!important}
html.dark article,html.dark .prose,html.dark .chat-reading{background:#111827!important;color:#f8fafc!important;border:1px solid #1f2937;border-radius:16px;padding:14px;box-shadow:0 2px 12px rgba(0,0,0,.35)}
html.dark article strong,html.dark article b,html.dark article mark,html.dark .prose strong,html.dark .prose b,html.dark .prose mark{background:#1e293b;color:#f8fafc;border:1px solid #334155;padding:1px 5px;border-radius:6px;font-weight:700}
/* Polished cards, inputs, buttons, tables & KaTeX blocks across every page */
[class*="rounded-xl"],[class*="rounded-2xl"],.card{border-radius:16px}
html.light [class*="border"].bg-card,html.light [class*="bg-white"]{box-shadow:0 2px 10px rgba(15,23,42,.04)}
button,a[role="button"],[role="tab"]{min-height:40px;transition:transform .12s ease,opacity .12s ease}
button:active,a[role="button"]:active{transform:scale(.985)}
input,textarea,select{border-radius:14px!important}
input:focus,textarea:focus,select:focus{outline:none;box-shadow:0 0 0 2px rgba(11,107,138,.28)!important}
.katex-display,table{max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch}
table{display:block;border-collapse:collapse}
img,svg,video,canvas,iframe{max-width:100%}
/* Unified global error banner, error cards & instant search dropdown styling */
.rn-error-banner{display:none!important}
.rn-error-card,[role="alert"]{border-radius:16px!important;border:1px solid #fecaca;background:#fef2f2;color:#991b1b;padding:14px}
html.dark .rn-error-card,html.dark [role="alert"]{border-color:rgba(248,113,113,.35);background:rgba(127,29,29,.25);color:#fecaca}
.rn-search-dropdown{border-radius:18px!important;border:1px solid #e2e8f0;box-shadow:0 12px 28px rgba(15,23,42,.12)}
""".trimIndent().replace("\n", "")

/** Theme class names the website's ThemeProvider may leave on `<html>`. */
private const val WEB_THEME_CLASSES =
    "'dark','light','sepia','cyberpunk','emerald','nord','amber','oled','nebula'"

private fun resolveNativeUid(context: android.content.Context): String? {
    val firebaseUid = runCatching { FirebaseAuth.getInstance().currentUser?.uid }.getOrNull()
        ?.takeIf { it.isNotBlank() }
    return firebaseUid ?: SessionManager(context.applicationContext).getUser()?.id?.takeIf { it.isNotBlank() }
}

internal fun encodeUserForWebBridge(user: UserDto?): String {
    if (user == null || user.id.isNullOrBlank() || user.email.isNullOrBlank()) return ""
    val normalizedRole = user.role?.trim()?.lowercase()?.takeIf { it.isNotBlank() } ?: "member"
    val rawPlan = (user.plan ?: user.tier)?.trim()?.lowercase()
    val normalizedPlan = when (rawPlan) {
        "owner" -> "pro"
        "pro" -> "pro"
        "plus", "plus_20" -> "plus"
        else -> when {
            normalizedRole == "owner" -> "pro"
            user.premiumStatus == true -> "plus"
            else -> "member"
        }
    }
    val credits = user.credits ?: user.sparkBalance ?: if (normalizedRole == "owner") 999999 else 0
    val creditsLimit = user.creditsLimit ?: if (normalizedRole == "owner") 999999 else maxOf(credits, 100)
    val isPremium = user.premiumStatus ?: (normalizedPlan != "member" || normalizedRole == "owner")
    return buildJsonObject {
        put("id", user.id)
        put("email", user.email)
        if (user.fullName != null) put("fullName", user.fullName) else put("fullName", JsonNull)
        put("role", normalizedRole)
        put("plan", normalizedPlan)
        put("credits", credits)
        put("creditsLimit", creditsLimit)
        put("premiumStatus", isPremium)
    }.toString()
}

/**
 * Idempotent bridge injected on every page lifecycle callback: flags the
 * native shell, exposes `window.__RN_NATIVE_UID__`, keeps `rvk:session`
 * aligned with the signed-in native account (preventing stale guest or
 * downgraded-tier flashes), syncs `neb-theme`, applies `<html>` classes, and
 * installs `#rn-native-chrome-css`.
 */
internal fun buildNativeBridgeJs(
    isDark: Boolean,
    nativeUid: String? = null,
    nativeUserJson: String? = null,
): String {
    val theme = if (isDark) "dark" else "light"
    val css = NATIVE_CHROME_CSS.replace("\\", "\\\\").replace("'", "\\'")
    val uidLiteral = if (nativeUid.isNullOrBlank()) {
        "null"
    } else {
        Json.encodeToString(JsonPrimitive.serializer(), JsonPrimitive(nativeUid))
    }
    val userJsonLiteral = if (nativeUserJson.isNullOrBlank()) {
        "null"
    } else {
        Json.encodeToString(JsonPrimitive.serializer(), JsonPrimitive(nativeUserJson))
    }
    return "(function(){try{" +
        "var d=document.documentElement;if(!d)return;" +
        "var uid=$uidLiteral;" +
        "var ujson=$userJsonLiteral;" +
        "window.__RN_NATIVE_ANDROID__=true;" +
        "window.__RN_NATIVE_UID__=uid;" +
        "try{" +
        "var raw=localStorage.getItem('rvk:session');" +
        "var parsed=raw?JSON.parse(raw):null;" +
        "var cid=parsed&&parsed.user&&parsed.user.id;" +
        "if(!uid){localStorage.removeItem('rvk:session');}" +
        "else if(ujson){" +
        "var nu=JSON.parse(ujson);" +
        "if(cid!==uid||!parsed||!parsed.user||parsed.user.plan!==nu.plan||parsed.user.role!==nu.role){" +
        "localStorage.setItem('rvk:session',JSON.stringify({user:nu,expiresAt:Date.now()+3600000,savedAt:Date.now()}));}" +
        "}else if(cid!==uid){localStorage.removeItem('rvk:session');}" +
        "}catch(e){try{localStorage.removeItem('rvk:session');}catch(_){}}" +
        "d.classList.add('rn-native-android','rn-native-chrome');" +
        "try{localStorage.setItem('neb-theme','$theme');}catch(e){}" +
        "if(d.dataset.theme!=='$theme'||!d.classList.contains('$theme')){" +
        "d.classList.remove($WEB_THEME_CLASSES);" +
        "d.classList.add('$theme');" +
        "d.dataset.theme='$theme';" +
        "d.style.colorScheme='$theme';}" +
        "if(!document.getElementById('rn-native-chrome-css')){" +
        "var s=document.createElement('style');s.id='rn-native-chrome-css';" +
        "s.textContent='$css';(document.head||d).appendChild(s);}" +
        "if(!window.__RN_NATIVE_READY_SENT__){window.__RN_NATIVE_READY_SENT__=true;" +
        "window.dispatchEvent(new Event('rn-native-ready'));}" +
        "}catch(e){}})();"
}

/**
 * Appends the theme hint the website bootstrap reads before first paint.
 *
 * The query has to go BEFORE the `#fragment`: appended after it, it becomes
 * part of the fragment, so `…#resources` + `?rn_theme=light` loads
 * `…#resources?rn_theme=light` — the site never sees the hint and every
 * anchor-bearing path loses its anchor. Split the fragment off, join the hint
 * to the query part only, then re-attach it.
 */
internal fun withNativeThemeHint(url: String, isDark: Boolean): String {
    val theme = if (isDark) "dark" else "light"
    val hashIndex = url.indexOf('#')
    val base = if (hashIndex >= 0) url.substring(0, hashIndex) else url
    val fragment = if (hashIndex >= 0) url.substring(hashIndex) else ""
    val sep = if (base.contains('?')) "&" else "?"
    return "$base${sep}rn_theme=$theme$fragment"
}

/**
 * Marks a path with its SENDER so the website identifies the app instantly:
 * `from=app` for links the app hands to the website (the mirror of the
 * website's `?app=1` verified links that hand off to the app).
 */
internal fun withSourceMarker(path: String, source: String): String {
    val sep = if (path.contains('?')) "&" else "?"
    return "$path${sep}from=$source"
}

/**
 * Resolves a fresh Firebase ID token for the natively signed-in account (the
 * 60-minute JWT is renewed by the Firebase SDK when needed), persists it, and
 * writes it as the website session cookie. Must complete BEFORE a page loads so
 * the website's first `/api/auth/me` already sees a valid session.
 */
internal suspend fun prepareWebSession(
    context: android.content.Context,
    forceRefresh: Boolean = false,
): String? {
    val store = SessionManager(context.applicationContext)
    val token = withTimeoutOrNull(8_000L) {
        FreshTokenResolver.resolveAsync(store, forceRefresh)
    } ?: store.getAccessToken()
    withContext(Dispatchers.Main) { WebSessionCookieSync.writeCookie(token) }
    return token
}

/**
 * JS bridge (`window.RnNativeAuth`) the website reads for non-secret account
 * identity (`getNativeUserId`, `getNativeUserJson`) and token renewal
 * (`requestFreshToken`) inside the native shell. Never exposes the raw JWT.
 */
private class NativeAuthBridge(
    private val appContext: android.content.Context,
    private val scope: CoroutineScope,
    private val webViewProvider: () -> WebView?,
) {
    @JavascriptInterface
    fun isSignedIn(): Boolean =
        runCatching { FirebaseAuth.getInstance().currentUser != null }.getOrDefault(false) ||
            !SessionManager(appContext).getAccessToken().isNullOrBlank()

    @JavascriptInterface
    fun getNativeUserId(): String = resolveNativeUid(appContext).orEmpty()

    @JavascriptInterface
    fun getNativeUserJson(): String =
        encodeUserForWebBridge(SessionManager(appContext).getUser())

    @JavascriptInterface
    fun requestFreshToken() {
        scope.launch {
            val token = prepareWebSession(appContext, forceRefresh = true)
            val ok = !token.isNullOrBlank()
            withContext(Dispatchers.Main) {
                runCatching {
                    webViewProvider()?.evaluateJavascript(
                        "window.dispatchEvent(new CustomEvent('rn-native-token',{detail:{ok:$ok}}))",
                        null,
                    )
                }
            }
        }
    }
}

/**
 * JS bridge (`window.RnNotesCache`) giving the embedded WebView direct access
 * to Android's persistent `filesDir/notes_cache` store via [NotesRepository].
 */
private class NativeNotesCacheBridge(
    appContext: android.content.Context,
) {
    private val repo = com.ravikisan.platform.compose.data.repository.NotesRepository.getInstance(appContext)

    @JavascriptInterface
    fun getManifestJson(): String = repo.getCachedManifestJsonSync()

    @JavascriptInterface
    fun getManifestEtag(): String = repo.getCachedManifestEtagSync()

    @JavascriptInterface
    fun saveManifestJson(json: String, etag: String): Boolean =
        repo.saveManifestRawSync(json, etag)

    @JavascriptInterface
    fun getChapterJson(chapterId: String): String = repo.getCachedChapterJsonSync(chapterId)

    @JavascriptInterface
    fun getChapterVersion(chapterId: String): String = repo.getCachedChapterVersionSync(chapterId)

    @JavascriptInterface
    fun saveChapterJson(chapterId: String, version: String, json: String): Boolean =
        repo.saveChapterRawSync(chapterId, version, json)

    @JavascriptInterface
    fun getMediaBase64(mediaPath: String): String {
        val bytes = repo.getCachedMediaBytesSync(mediaPath) ?: return ""
        return android.util.Base64.encodeToString(bytes, android.util.Base64.NO_WRAP)
    }

    @JavascriptInterface
    fun saveMediaBase64(mediaPath: String, contentType: String, base64: String): Boolean =
        runCatching {
            val bytes = android.util.Base64.decode(base64, android.util.Base64.DEFAULT)
            repo.saveMediaBytesSync(mediaPath, contentType, bytes)
        }.getOrDefault(false)

    @JavascriptInterface
    fun listMediaMetaJson(): String = repo.listMediaMetaJsonSync()

    @JavascriptInterface
    fun deleteMedia(mediaPath: String): Boolean = repo.deleteMediaSync(mediaPath)

    @JavascriptInterface
    fun getStatsJson(): String {
        val s = repo.getCacheStats()
        return """{"chapterCount":${s.chapterCount},"chapterBytes":${s.chapterBytes},"mediaCount":${s.mediaCount},"mediaBytes":${s.mediaBytes},"totalBytes":${s.totalBytes}}"""
    }

    @JavascriptInterface
    fun clearAll(): Boolean {
        repo.clearCachedNotes()
        return true
    }
}

/**
 * JS bridge (`window.RnCeeAds`) that fires the CEE set AdMob schedule inside
 * WebView CEE Model Questions pages (`/exams/cee/<subject>/model-questions`):
 *  - Milestones on 1-based questions: 11, 21, 31, 41, 51, 61, 71, 81, 91, 99
 *  - Explanation clicks on 1-based questions: 16, 25, 33, 44, 57, 62, 75, 82, 87, 95
 *  - Once when reaching the end of the set
 */
private class NativeCeeAdBridge(
    private val activityContext: android.content.Context,
    private val scope: CoroutineScope,
) {
    private val adSession = com.ravikisan.platform.compose.ui.components.ads.CeeSetAdGate.CeeSetAdSession()

    @JavascriptInterface
    fun resetSession() {
        scope.launch(Dispatchers.Main) { adSession.reset() }
    }

    @JavascriptInterface
    fun onExplanationClick(questionNumber: Int) {
        scope.launch(Dispatchers.Main) {
            adSession.onExplanationClicked(activityContext, questionNumber) {}
        }
    }

    @JavascriptInterface
    fun onQuestionMilestone(questionNumber: Int, totalQuestions: Int) {
        scope.launch(Dispatchers.Main) {
            adSession.onQuestionReached(activityContext, questionNumber, totalQuestions) {}
        }
    }

    @JavascriptInterface
    fun onSetComplete() {
        scope.launch(Dispatchers.Main) {
            adSession.onComplete(activityContext) {}
        }
    }
}

private const val CEE_MODEL_QUESTIONS_AD_JS = """
(function(){
  if (!window.RnCeeAds || !location.pathname.includes('/exams/cee/')) return;
  if (window.__rnCeeAdsBoundPath === location.pathname) return;
  window.__rnCeeAdsBoundPath = location.pathname;
  try { window.RnCeeAds.resetSession(); } catch (e) {}
  var items = Array.prototype.slice.call(document.querySelectorAll('ol > li'));
  var total = items.length;
  if (!total) return;
  items.forEach(function(li, idx) {
    var qNum = idx + 1;
    var details = li.querySelector('details');
    var summary = details ? details.querySelector('summary') : null;
    if (details && summary && !summary.__rnCeeBound) {
      summary.__rnCeeBound = true;
      summary.addEventListener('click', function() {
        if (!details.open) {
          try { window.RnCeeAds.onExplanationClick(qNum); } catch (e) {}
        }
      });
    }
  });
  if (typeof IntersectionObserver !== 'undefined') {
    var io = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (!entry.isIntersecting) return;
        var qNum = Number(entry.target.getAttribute('data-rn-qnum') || '0');
        if (qNum > 0) {
          try { window.RnCeeAds.onQuestionMilestone(qNum, total); } catch (e) {}
          if (qNum === total) {
            try { window.RnCeeAds.onSetComplete(); } catch (e) {}
          }
        }
      });
    }, { threshold: 0.4 });
    items.forEach(function(li, idx) {
      li.setAttribute('data-rn-qnum', String(idx + 1));
      io.observe(li);
    });
  }
})();
"""

/**
 * Native screen that embeds the live website page in a WebView.
 *
 * The persistent native [com.ravikisan.platform.compose.ui.components.shell.AppHeader]
 * provides Back/menu/theme on top-level/shell routes, while standalone WebView
 * routes (`ownTopBarRoutes`) rely on [showBackButton] inside [WebActionStrip].
 * The website hides its own header/sidebar/tab bar in native-chrome mode,
 * leaving only the page content with the website's full CSS.
 *
 * @param offlineFallback optional native content shown when the page cannot load.
 * @param showBackButton draw the Back control inside the page action strip.
 * @param showActionBar draw the page action strip (title + reload + open-in-browser).
 *   Defaults to [showBackButton]: the persistent shell AppHeader already supplies
 *   back/menu/title on shell routes, so a route that deliberately does NOT own its
 *   back button must not draw this strip either - otherwise two bars stack over the
 *   page and the embedded site reads as "a website in a box".
 */
@Composable
fun WebContentScreen(
    path: String,
    title: String,
    onBack: () -> Unit,
    onNavigatePath: ((String) -> Boolean)? = null,
    offlineFallback: (@Composable () -> Unit)? = null,
    showBackButton: Boolean = true,
    showActionBar: Boolean = showBackButton,
) {
    val context = LocalContext.current
    val normalizedPath = if (path.startsWith("/")) path else "/$path"
    val fullUrl = "$WEB_ORIGIN$normalizedPath"
    val localPdf = remember(fullUrl) {
        val link = Uri.parse(fullUrl)
        val src = if (link.path == "/pdfs/read") link.getQueryParameter("src") else normalizedPath
        val relative = src?.removePrefix(WEB_ORIGIN)
        relative?.takeIf {
            it.startsWith("/") && it.substringBefore('?').endsWith(".pdf", true) &&
                com.ravikisan.platform.compose.core.network.installedSitePath(it) != null
        }
    }
    if (localPdf != null) {
        BookPdfReader("$WEB_ORIGIN$localPdf", title, Modifier.fillMaxSize())
        return
    }

    val scope = rememberCoroutineScope()
    var progress by remember { mutableIntStateOf(0) }
    var isLoading by remember { mutableStateOf(true) }
    var errorMessage by remember { mutableStateOf<String?>(null) }
    var showOffline by remember { mutableStateOf(false) }
    var canGoBack by remember { mutableStateOf(false) }
    var webViewRef by remember { mutableStateOf<WebView?>(null) }
    val destroyed = remember { booleanArrayOf(false) }
    val isDarkTheme = MaterialTheme.colorScheme.background.luminance() < 0.5f

    BackHandler(enabled = canGoBack && !showOffline) {
        if (!destroyed[0]) webViewRef?.goBack()
    }

    DisposableEffect(Unit) {
        onDispose {
            destroyed[0] = true
            runCatching {
                webViewRef?.stopLoading()
                webViewRef?.destroy()
            }
            webViewRef = null
        }
    }

    Column(modifier = Modifier.fillMaxSize().background(MaterialTheme.colorScheme.background)) {
        if (showActionBar) WebActionStrip(
            title = title,
            subtitle = "$WEB_HOST_LABEL$normalizedPath",
            showBackButton = showBackButton,
            onOpenInWebsite = {
                // App → website sender: the bridge URL carries `from=app`, so the
                // website identifies the app as the sender instantly.
                scope.launch {
                    val targetUrl = AppWebBridgeHandoff.buildAuthenticatedWebUrl(
                        context,
                        withSourceMarker(normalizedPath, "app"),
                    )
                    runCatching {
                        context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(targetUrl)))
                    }
                }
            },
            onBack = {
                if (!destroyed[0] && canGoBack && !showOffline) {
                    webViewRef?.goBack()
                } else {
                    onBack()
                }
            },
            onReload = {
                errorMessage = null
                showOffline = false
                if (!destroyed[0]) {
                    webViewRef?.reload() ?: webViewRef?.loadUrl(withNativeThemeHint(fullUrl, isDarkTheme))
                }
            },
            onOpenExternal = {
                scope.launch {
                    val targetUrl = AppWebBridgeHandoff.buildAuthenticatedWebUrl(context, normalizedPath)
                    runCatching {
                        context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(targetUrl)))
                    }
                }
            },
        )
        Box(modifier = Modifier.fillMaxSize()) {
            if (showOffline && offlineFallback != null) {
                offlineFallback()
            } else {
                WebsiteWebView(
                    url = fullUrl,
                    initialPath = normalizedPath,
                    onWebViewCreated = { webViewRef = it },
                    onProgressChanged = { p ->
                        progress = p
                        isLoading = p < 100
                    },
                    onPageStarted = {
                        isLoading = true
                        errorMessage = null
                    },
                    onPageFinished = { view ->
                        isLoading = false
                        canGoBack = view.canGoBack()
                        val webTitle = view.title?.trim()
                            ?.takeIf { it.isNotEmpty() && !it.startsWith("http", ignoreCase = true) }
                            ?: title
                        val webPath = view.url?.substringBefore('?')
                            ?.removePrefix("https://harindrasah.com.np")
                            ?.ifBlank { "/" }
                            ?: path
                        val js = """
                            (function(){try{
                              var hs=[];var els=document.querySelectorAll('h1,h2,h3');
                              for(var i=0;i<els.length&&hs.length<6;i++){var t=(els[i].innerText||'').trim();if(t)hs.push(t);}
                              var txt=(document.body&&document.body.innerText?document.body.innerText:'').replace(/\s+/g,' ').trim().slice(0,240);
                              return (hs.length?'Headings: '+hs.join(', ')+' | ':'')+txt;
                            }catch(e){return '';}})()
                        """.trimIndent()
                        view.evaluateJavascript(js) { raw ->
                            val decoded = raw?.trim()
                                ?.takeIf { it != "null" && it.length >= 2 && it.startsWith('"') && it.endsWith('"') }
                                ?.drop(1)?.dropLast(1)
                                ?.replace("\\n", " ")
                                ?.replace("\\t", " ")
                                ?.replace("\\\"", "\"")
                                ?.replace("\\\\", "\\")
                                ?.trim()
                                .orEmpty()
                            val summary = if (decoded.isNotEmpty()) {
                                "Web view: $webPath. $decoded".take(480)
                            } else {
                                "Web view: $webPath"
                            }
                            com.ravikisan.platform.compose.ui.components.agent.PageAgentContextBus.updateFrame(
                                routePattern = "web-page?path={path}&title={title}",
                                frameSummary = summary,
                                topicOverride = webTitle,
                                titleOverride = webTitle,
                            )
                        }
                    },
                    onMainFrameError = { desc ->
                        isLoading = false
                        errorMessage = desc ?: "Could not load page"
                    },
                    onNavigatePath = onNavigatePath,
                )

                LoadingBar(visible = isLoading, progress = progress, modifier = Modifier.align(Alignment.TopCenter))

                WebErrorOverlay(
                    title = title,
                    message = errorMessage,
                    onRetry = {
                        errorMessage = null
                        if (!destroyed[0]) webViewRef?.loadUrl(withNativeThemeHint(fullUrl, isDarkTheme))
                    },
                    secondaryLabel = if (offlineFallback != null) "Open offline version" else null,
                    onSecondary = { showOffline = true },
                )
            }
        }
    }
}

@Composable
private fun WebActionStrip(
    title: String,
    subtitle: String,
    showBackButton: Boolean,
    onOpenInWebsite: () -> Unit,
    onBack: () -> Unit,
    onReload: () -> Unit,
    onOpenExternal: () -> Unit,
) {
    Column(Modifier.fillMaxWidth()) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .height(44.dp)
                .padding(start = if (showBackButton) 4.dp else 16.dp, end = 4.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            if (showBackButton) {
                IconButton(onClick = onBack) {
                    Icon(
                        Icons.AutoMirrored.Filled.ArrowBack,
                        contentDescription = "Back",
                        modifier = Modifier.size(20.dp),
                    )
                }
            }
            Column(Modifier.weight(1f)) {
                Text(
                    text = title,
                    style = MaterialTheme.typography.labelLarge,
                    fontWeight = FontWeight.SemiBold,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
                Text(
                    text = subtitle,
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                    modifier = Modifier.clickable(onClick = onOpenInWebsite),
                )
            }
            IconButton(onClick = onReload) {
                Icon(Icons.Filled.Refresh, contentDescription = "Reload", modifier = Modifier.size(20.dp))
            }
            IconButton(onClick = onOpenExternal) {
                Icon(
                    Icons.AutoMirrored.Filled.OpenInNew,
                    contentDescription = "Open in browser",
                    modifier = Modifier.size(20.dp),
                )
            }
        }
        HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.5f))
    }
}

@Composable
private fun LoadingBar(visible: Boolean, progress: Int, modifier: Modifier = Modifier) {
    AnimatedVisibility(
        visible = visible,
        enter = fadeIn(tween(RnMotion.FAST_MS, easing = RnMotion.EnterEasing)),
        exit = fadeOut(tween(RnMotion.FAST_MS, easing = RnMotion.ExitEasing)),
        modifier = modifier.fillMaxWidth(),
    ) {
        LinearProgressIndicator(
            progress = { (progress.coerceIn(5, 100)) / 100f },
            modifier = Modifier.fillMaxWidth(),
        )
    }
}

@Composable
private fun WebErrorOverlay(
    title: String,
    message: String?,
    onRetry: () -> Unit,
    secondaryLabel: String? = null,
    onSecondary: () -> Unit = {},
) {
    AnimatedVisibility(
        visible = message != null,
        enter = fadeIn(tween(RnMotion.BASE_MS, easing = RnMotion.EnterEasing)),
        exit = fadeOut(tween(RnMotion.FAST_MS, easing = RnMotion.ExitEasing)),
    ) {
        message?.let { msg ->
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .background(MaterialTheme.colorScheme.background)
                    .padding(24.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp, Alignment.CenterVertically),
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                Text(text = "Couldn't load $title", style = MaterialTheme.typography.titleMedium)
                Text(
                    text = msg,
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
                Button(onClick = onRetry) { Text("Retry") }
                if (secondaryLabel != null) {
                    OutlinedButton(onClick = onSecondary) { Text(secondaryLabel) }
                }
            }
        }
    }
}

@SuppressLint("SetJavaScriptEnabled")
@Composable
private fun WebsiteWebView(
    url: String,
    initialPath: String,
    onWebViewCreated: (WebView) -> Unit,
    onProgressChanged: (Int) -> Unit,
    onPageStarted: () -> Unit,
    onPageFinished: (WebView) -> Unit,
    onMainFrameError: (String?) -> Unit,
    onNavigatePath: ((String) -> Boolean)?,
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val isDark = MaterialTheme.colorScheme.background.luminance() < 0.5f
    val surfaceBgColor = MaterialTheme.colorScheme.background.toArgb()
    // Callbacks are created once in `factory`; read the latest theme/uid through state.
    val currentIsDark by rememberUpdatedState(isDark)
    val currentUid by rememberUpdatedState(resolveNativeUid(context))
    val currentUserJson by rememberUpdatedState(encodeUserForWebBridge(SessionManager(context.applicationContext).getUser()))
    val bridgeJs = remember(isDark, currentUid, currentUserJson) {
        buildNativeBridgeJs(isDark, currentUid, currentUserJson)
    }
    // Plain (non-snapshot) holders written from AndroidView callbacks so they do
    // not re-trigger recomposition.
    val appliedTheme = remember { arrayOfNulls<Boolean>(1) }
    val loadedUrl = remember { arrayOfNulls<String>(1) }
    val webViewHolder = remember { arrayOfNulls<WebView>(1) }
    val destroyed = remember { booleanArrayOf(false) }

    fun safeEvalJs(view: WebView?, js: String) {
        if (!destroyed[0] && view != null) {
            runCatching { view.evaluateJavascript(js, null) }
        }
    }

    // 1) Hand the native Firebase session to the website BEFORE the first load,
    // 2) keep it fresh while the page stays open (ID tokens expire after 60 min),
    // 3) re-sync whenever the app returns to the foreground.
    var sessionReady by remember(url) { mutableStateOf(false) }
    LaunchedEffect(url) {
        prepareWebSession(context)
        sessionReady = true
        while (true) {
            delay(40L * 60L * 1000L)
            prepareWebSession(context)
        }
    }
    val lifecycleOwner = LocalLifecycleOwner.current
    DisposableEffect(lifecycleOwner) {
        val observer = LifecycleEventObserver { _, event ->
            if (event == Lifecycle.Event.ON_RESUME) {
                scope.launch { prepareWebSession(context) }
            }
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        onDispose {
            destroyed[0] = true
            lifecycleOwner.lifecycle.removeObserver(observer)
            webViewHolder[0] = null
        }
    }

    AndroidView(
        modifier = Modifier.fillMaxSize(),
        factory = { ctx ->
            WebView(ctx).apply {
                WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG)
                webViewHolder[0] = this
                addJavascriptInterface(
                    NativeAuthBridge(ctx.applicationContext, scope) { webViewHolder[0] },
                    "RnNativeAuth",
                )
                addJavascriptInterface(
                    NativeCeeAdBridge(ctx, scope),
                    "RnCeeAds",
                )
                addJavascriptInterface(
                    NativeNotesCacheBridge(ctx.applicationContext),
                    "RnNotesCache",
                )
                setBackgroundColor(surfaceBgColor)
                setLayerType(android.view.View.LAYER_TYPE_HARDWARE, null)
                isVerticalScrollBarEnabled = true
                isHorizontalScrollBarEnabled = true
                overScrollMode = WebView.OVER_SCROLL_NEVER
                // The WebView owns its own gestures. Disabling nested scrolling
                // plus requesting disallow-intercept across the full touch
                // lifecycle (including multi-touch pinch-to-zoom) prevents Compose
                // ancestors from stealing drags or pinches.
                isNestedScrollingEnabled = false
                setOnTouchListener { view, event ->
                    when (event.actionMasked) {
                        android.view.MotionEvent.ACTION_DOWN,
                        android.view.MotionEvent.ACTION_POINTER_DOWN,
                        android.view.MotionEvent.ACTION_MOVE -> {
                            view.parent?.requestDisallowInterceptTouchEvent(true)
                        }
                        android.view.MotionEvent.ACTION_UP,
                        android.view.MotionEvent.ACTION_CANCEL -> {
                            view.parent?.requestDisallowInterceptTouchEvent(false)
                        }
                    }
                    false
                }
                CookieManager.getInstance().setAcceptThirdPartyCookies(this, true)
                settings.apply {
                    javaScriptEnabled = true
                    domStorageEnabled = true
                    databaseEnabled = true
                    // Honour the website's `<meta name="viewport" width=device-width>`
                    // exactly like Chrome does — no zoomed-out "overview" layout.
                    useWideViewPort = true
                    loadWithOverviewMode = false
                    layoutAlgorithm = WebSettings.LayoutAlgorithm.NORMAL
                    // The website's CSS is designed at 100% text zoom (as in Chrome);
                    // the system font scale otherwise inflates text and breaks layouts.
                    textZoom = 100
                    setSupportZoom(true)
                    builtInZoomControls = true
                    displayZoomControls = false
                    setSupportMultipleWindows(false)
                    javaScriptCanOpenWindowsAutomatically = false
                    mediaPlaybackRequiresUserGesture = true
                    loadsImagesAutomatically = true
                    // Live-reload mode (debug build pointed at the local dev server):
                    // never serve a cached document, so a website edit appears on reload.
                    cacheMode = if (BuildConfig.WEB_LIVE_RELOAD) {
                        WebSettings.LOAD_NO_CACHE
                    } else {
                        WebSettings.LOAD_DEFAULT
                    }
                    // Pre-raster tiles: noticeably smoother flings on long note
                    // pages (API 23+, and minSdk here is 30).
                    offscreenPreRaster = true
                    mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
                    allowFileAccess = false
                    allowContentAccess = false
                    // The website ships real dark-mode CSS; forced algorithmic
                    // darkening double-inverts it and garbles colours.
                    if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.TIRAMISU) {
                        isAlgorithmicDarkeningAllowed = false
                    }
                    val baseUa = userAgentString.orEmpty()
                    if (!baseUa.contains("RavikisanAndroid/")) {
                        userAgentString =
                            "$baseUa RavikisanAndroid/${BuildConfig.VERSION_NAME} $NATIVE_CHROME_UA_TOKEN".trim()
                    }
                }
                // A tap inside the page never leaves the app: downloads do not
                // launch an external viewer. Site PDFs render in-app via
                // BookPdfReader; the only way out is the explicit Open button
                // in the action strip / reader.
                setDownloadListener { _, _, _, _, _ -> }
                webChromeClient = object : WebChromeClient() {
                    override fun onProgressChanged(view: WebView?, newProgress: Int) {
                        if (newProgress >= 10) {
                            safeEvalJs(view, buildNativeBridgeJs(currentIsDark, currentUid, currentUserJson))
                        }
                        onProgressChanged(newProgress)
                    }
                }
                webViewClient = object : WebViewClient() {
                    override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest) =
                        ctx.assets.siteResponse(request)

                    override fun onPageStarted(view: WebView?, url: String?, favicon: Bitmap?) {
                        onPageStarted()
                    }

                    override fun onPageCommitVisible(view: WebView?, url: String?) {
                        safeEvalJs(view, buildNativeBridgeJs(currentIsDark, currentUid, currentUserJson))
                    }

                    override fun onPageFinished(view: WebView?, url: String?) {
                        safeEvalJs(view, buildNativeBridgeJs(currentIsDark, currentUid, currentUserJson))
                        if (url.orEmpty().contains("/exams/cee/")) {
                            safeEvalJs(view, CEE_MODEL_QUESTIONS_AD_JS)
                        }
                        if (view != null && !destroyed[0]) onPageFinished(view)
                    }

                    override fun doUpdateVisitedHistory(view: WebView?, url: String?, isReload: Boolean) {
                        // Client-side (Next.js) navigations keep the same document;
                        // re-assert the bridge so newly mounted chrome stays hidden.
                        safeEvalJs(view, buildNativeBridgeJs(currentIsDark, currentUid, currentUserJson))
                        if (url.orEmpty().contains("/exams/cee/")) {
                            safeEvalJs(view, CEE_MODEL_QUESTIONS_AD_JS)
                        }
                    }

                    override fun onReceivedError(
                        view: WebView?,
                        request: WebResourceRequest?,
                        error: WebResourceError?,
                    ) {
                        if (request?.isForMainFrame == true) {
                            onMainFrameError(error?.description?.toString())
                        }
                    }

                    override fun onRenderProcessGone(view: WebView?, detail: RenderProcessGoneDetail?): Boolean {
                        // Never crash the app when Chromium's renderer dies.
                        onMainFrameError("The page stopped unexpectedly. Tap Retry to reload it.")
                        return true
                    }

                    override fun shouldOverrideUrlLoading(
                        view: WebView?,
                        request: WebResourceRequest?,
                    ): Boolean {
                        // Allow embedded iframes (e.g. /ad-p-table's /ad-p-table.html) to load inline.
                        if (request?.isForMainFrame != true) return false
                        val target = request.url ?: return false
                        val host = target.host.orEmpty()
                        if (host in WEB_HOSTS) {
                            val targetPath = target.path.orEmpty().ifBlank { "/" }
                            if (targetPath != initialPath && onNavigatePath?.invoke(targetPath) == true) {
                                return true
                            }
                            return false
                        }
                        // Tapping a link inside a page/book never jumps to an
                        // external app. Off-site targets stay in the in-app
                        // WebView (the user asked for pan/zoom inside the app);
                        // leaving the app is only via the explicit Open button
                        // in the action strip or the PDF reader.
                        return false
                    }
                }
                if (BuildConfig.WEB_LIVE_RELOAD) {
                    // Stale Chromium cache is the usual reason a local website edit
                    // "does not show up"; drop it on every WebView construction.
                    runCatching { clearCache(true) }
                }
                if (sessionReady) {
                    loadedUrl[0] = url
                    loadUrl(withNativeThemeHint(url, isDark))
                }
                appliedTheme[0] = isDark
                onWebViewCreated(this)
            }
        },
        update = { webView ->
            if (destroyed[0]) return@AndroidView
            webView.setBackgroundColor(surfaceBgColor)
            if (appliedTheme[0] != isDark) {
                appliedTheme[0] = isDark
                safeEvalJs(webView, bridgeJs)
            }
            if (sessionReady && loadedUrl[0] != url) {
                loadedUrl[0] = url
                safeEvalJs(webView, bridgeJs)
                runCatching { webView.loadUrl(withNativeThemeHint(url, isDark)) }
            }
        },
    )
}

/**
 * Embeddable website content body (without the action strip) for native screens
 * such as [com.ravikisan.platform.compose.ui.screens.study.StudyUnitScreen] that
 * provide their own native header while rendering shared website content (KaTeX,
 * SVG/3D visuals, vertical topic notes, exercises) with shared Firebase auth.
 */
@Composable
fun EmbeddedWebsiteContent(
    path: String,
    title: String,
    modifier: Modifier = Modifier,
    onNavigatePath: ((String) -> Boolean)? = null,
    onFallbackRequested: (() -> Unit)? = null,
) {
    val context = LocalContext.current
    val normalizedPath = if (path.startsWith("/")) path else "/$path"
    val fullUrl = "$WEB_ORIGIN$normalizedPath"

    var progress by remember { mutableIntStateOf(0) }
    var isLoading by remember { mutableStateOf(true) }
    var errorMessage by remember { mutableStateOf<String?>(null) }
    var canGoBack by remember { mutableStateOf(false) }
    var webViewRef by remember { mutableStateOf<WebView?>(null) }
    val destroyed = remember { booleanArrayOf(false) }
    val isDarkTheme = MaterialTheme.colorScheme.background.luminance() < 0.5f

    BackHandler(enabled = canGoBack) {
        if (!destroyed[0]) webViewRef?.goBack()
    }

    DisposableEffect(Unit) {
        onDispose {
            destroyed[0] = true
            runCatching {
                webViewRef?.stopLoading()
                webViewRef?.destroy()
            }
            webViewRef = null
        }
    }

    Box(modifier = modifier.fillMaxSize()) {
        WebsiteWebView(
            url = fullUrl,
            initialPath = normalizedPath,
            onWebViewCreated = { webViewRef = it },
            onProgressChanged = { p ->
                progress = p
                isLoading = p < 100
            },
            onPageStarted = {
                isLoading = true
                errorMessage = null
            },
            onPageFinished = { view ->
                isLoading = false
                canGoBack = view.canGoBack()
            },
            onMainFrameError = { desc ->
                isLoading = false
                errorMessage = desc ?: "Could not load content"
            },
            onNavigatePath = onNavigatePath,
        )

        LoadingBar(visible = isLoading, progress = progress, modifier = Modifier.align(Alignment.TopCenter))

        WebErrorOverlay(
            title = title,
            message = errorMessage,
            onRetry = {
                errorMessage = null
                if (!destroyed[0]) webViewRef?.loadUrl(withNativeThemeHint(fullUrl, isDarkTheme))
            },
            secondaryLabel = if (onFallbackRequested != null) "View saved notes" else null,
            onSecondary = { onFallbackRequested?.invoke() },
        )
    }
}

internal fun normalizeDirectStreamUrl(raw: String): String {
    val link = raw.trim()
    val uri = runCatching { java.net.URI(link) }.getOrNull() ?: return link
    if (uri.host?.lowercase() !in setOf("drive.google.com", "docs.google.com")) return link
    val id = Regex("/file/(?:u/[0-9]+/)?d/([A-Za-z0-9_-]+)(?:/.*)?").matchEntire(uri.path)?.groupValues?.get(1)
        ?: if (uri.path in setOf("/open", "/uc")) Regex("(?:^|&)id=([A-Za-z0-9_-]+)(?:&|$)")
            .find(uri.rawQuery.orEmpty())?.groupValues?.get(1) else null
    val key = uri.rawQuery?.split("&")?.firstOrNull { it.startsWith("resourcekey=") }
    return if (id == null) link else "https://drive.google.com/file/d/$id/preview" + (key?.let { "?$it" } ?: "")
}

/**
 * Inline live-read WebView block (matching the website's `DirectStreamPdfBlocks`):
 * renders site-relative PDFs via `/pdfs/read` inside [EmbeddedWebsiteContent] and
 * external `/preview` / document URLs directly in an embedded zoomable [WebView].
 */
@SuppressLint("SetJavaScriptEnabled")
@Composable
fun DirectStreamWebBlock(
    url: String,
    title: String,
    modifier: Modifier = Modifier,
) {
    val normalized = remember(url) {
        val link = url.trim()
        normalizeDirectStreamUrl(if (link.startsWith("$WEB_ORIGIN/")) link.removePrefix(WEB_ORIGIN) else link)
    }
    if (normalized.startsWith("//") || (!normalized.startsWith("/") && !normalized.startsWith("https://"))) {
        androidx.compose.material3.Text("This book needs a secure link.")
        return
    }
    if (normalized.startsWith("/")) {
        val lower = normalized.substringBefore('?').lowercase()
        if (lower.endsWith(".pdf")) {
            BookPdfReader("$WEB_ORIGIN$normalized", title, modifier)
            return
        }
        val isSitePdf =
            !lower.startsWith("/pdfs/read") &&
                !lower.endsWith(".docx") && !lower.endsWith(".html") &&
                (lower.endsWith(".pdf") ||
                    lower.startsWith("/pdfs/") ||
                    lower.startsWith("/materials/") ||
                    lower.startsWith("/resources/"))
        val viewerPath = if (isSitePdf) {
            "/pdfs/read?src=${Uri.encode(normalized)}&title=${Uri.encode(title)}"
        } else {
            normalized
        }
        EmbeddedWebsiteContent(
            path = viewerPath,
            title = title,
            modifier = modifier,
        )
        return
    }

    var pdf by remember(normalized) { mutableStateOf(normalized.takeIf { Uri.parse(it).path?.endsWith(".pdf", true) == true }) }
    pdf?.let {
        BookPdfReader(it, title, modifier)
        return
    }
    var progress by remember { mutableIntStateOf(0) }
    var isLoading by remember { mutableStateOf(true) }
    var errorMessage by remember { mutableStateOf<String?>(null) }
    var webViewRef by remember { mutableStateOf<WebView?>(null) }
    val destroyed = remember { booleanArrayOf(false) }
    val loadedUrl = remember { arrayOfNulls<String>(1) }
    val surfaceBgColor = MaterialTheme.colorScheme.background.toArgb()

    DisposableEffect(normalized) {
        onDispose {
            destroyed[0] = true
            runCatching {
                webViewRef?.stopLoading()
                webViewRef?.destroy()
            }
            webViewRef = null
        }
    }

    Box(modifier = modifier.fillMaxSize()) {
        AndroidView(
            modifier = Modifier.fillMaxSize(),
            factory = { ctx ->
                WebView(ctx).apply {
                    setBackgroundColor(surfaceBgColor)
                    setLayerType(android.view.View.LAYER_TYPE_HARDWARE, null)
                    settings.apply {
                        javaScriptEnabled = true
                        domStorageEnabled = true
                        setSupportZoom(true)
                        builtInZoomControls = true
                        displayZoomControls = false
                        useWideViewPort = true
                        loadWithOverviewMode = true
                        mixedContentMode = WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE
                        allowFileAccess = false
                        allowContentAccess = false
                    }
                    setDownloadListener { downloadUrl, _, _, mime, _ ->
                        isLoading = false
                        if (mime.equals("application/pdf", true) && downloadUrl.startsWith("https://")) {
                            pdf = downloadUrl
                        } else {
                            errorMessage = "This source does not offer a preview. Use Open to view the original."
                        }
                    }
                    // Prevent Compose ancestors from stealing vertical drags or
                    // multi-touch pinch-to-zoom inside the embedded PDF WebView
                    // (including Google Drive previews / JS-scrollable viewers).
                    isNestedScrollingEnabled = false
                    overScrollMode = WebView.OVER_SCROLL_NEVER
                    isVerticalScrollBarEnabled = true
                    isHorizontalScrollBarEnabled = true
                    setOnTouchListener { view, event ->
                        when (event.actionMasked) {
                            android.view.MotionEvent.ACTION_DOWN,
                            android.view.MotionEvent.ACTION_POINTER_DOWN,
                            android.view.MotionEvent.ACTION_MOVE -> {
                                view.parent?.requestDisallowInterceptTouchEvent(true)
                            }
                            android.view.MotionEvent.ACTION_UP,
                            android.view.MotionEvent.ACTION_CANCEL -> {
                                view.parent?.requestDisallowInterceptTouchEvent(false)
                            }
                        }
                        false
                    }
                    webChromeClient = object : WebChromeClient() {
                        override fun onProgressChanged(view: WebView?, newProgress: Int) {
                            progress = newProgress
                            isLoading = newProgress < 100
                        }
                    }
                    webViewClient = object : WebViewClient() {
                        override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest) =
                            ctx.assets.siteResponse(request)

                        override fun onPageStarted(view: WebView?, url: String?, favicon: Bitmap?) {
                            isLoading = true
                            errorMessage = null
                        }

                        override fun onPageFinished(view: WebView?, url: String?) {
                            isLoading = false
                        }

                        override fun onReceivedError(
                            view: WebView?,
                            request: WebResourceRequest?,
                            error: WebResourceError?,
                        ) {
                            if (request?.isForMainFrame == true) {
                                isLoading = false
                                errorMessage = error?.description?.toString()
                            }
                        }

                        override fun onRenderProcessGone(
                            view: WebView?,
                            detail: RenderProcessGoneDetail?,
                        ): Boolean {
                            isLoading = false
                            errorMessage = "The stream stopped unexpectedly. Tap Retry to reload it."
                            return true
                        }
                    }
                    loadedUrl[0] = normalized
                    loadUrl(normalized)
                    webViewRef = this
                }
            },
            update = { webView ->
                if (destroyed[0]) return@AndroidView
                webView.setBackgroundColor(surfaceBgColor)
                if (loadedUrl[0] != normalized) {
                    loadedUrl[0] = normalized
                    runCatching { webView.loadUrl(normalized) }
                }
            },
        )

        LoadingBar(
            visible = isLoading,
            progress = progress,
            modifier = Modifier.align(Alignment.TopCenter),
        )

        WebErrorOverlay(
            title = title,
            message = errorMessage,
            onRetry = {
                errorMessage = null
                isLoading = true
                if (!destroyed[0]) webViewRef?.loadUrl(normalized)
            },
        )
    }
}
