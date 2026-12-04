package com.ravikisan.platform.compose.ui.components.web

import android.annotation.SuppressLint
import android.content.Intent
import android.graphics.Bitmap
import android.net.Uri
import android.webkit.CookieManager
import android.webkit.RenderProcessGoneDetail
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.compose.BackHandler
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.foundation.background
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
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import com.google.firebase.auth.FirebaseAuth
import com.ravikisan.platform.compose.BuildConfig
import com.ravikisan.platform.compose.data.session.SessionManager
import com.ravikisan.platform.compose.ui.theme.RnMotion

private const val WEB_ORIGIN = "https://harindrasah.com.np"
private const val SESSION_COOKIE_NAME = "sb-access-token"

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
html,body{-webkit-tap-highlight-color:transparent;overscroll-behavior-y:contain;max-width:100%;overflow-x:hidden}
img,svg,video,canvas,iframe{max-width:100%}
table{max-width:100%}
""".trimIndent().replace("\n", "")

/** Theme class names the website's ThemeProvider may leave on `<html>`. */
private const val WEB_THEME_CLASSES =
    "'dark','light','sepia','cyberpunk','emerald','nord','amber','oled','nebula'"

/**
 * Idempotent bridge injected on every page lifecycle callback: flags the
 * native shell, writes the website's real theme key (`neb-theme`), applies the
 * matching `<html>` classes, and installs the native-chrome stylesheet.
 */
internal fun buildNativeBridgeJs(isDark: Boolean): String {
    val theme = if (isDark) "dark" else "light"
    val css = NATIVE_CHROME_CSS.replace("\\", "\\\\").replace("'", "\\'")
    return "(function(){try{" +
        "var d=document.documentElement;if(!d)return;" +
        "window.__RN_NATIVE_ANDROID__=true;" +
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

/** Appends the theme hint the website bootstrap reads before first paint. */
internal fun withNativeThemeHint(url: String, isDark: Boolean): String {
    val theme = if (isDark) "dark" else "light"
    val sep = if (url.contains('?')) "&" else "?"
    return "$url${sep}rn_theme=$theme"
}

/**
 * Syncs the native Firebase/session token into WebView's CookieManager for
 * [WEB_ORIGIN] so website routes opened in WebView share the exact same
 * authenticated session as native Compose screens.
 */
private fun syncNativeSessionToWebView(context: android.content.Context, freshToken: String? = null) {
    runCatching {
        val cookieManager = CookieManager.getInstance()
        cookieManager.setAcceptCookie(true)
        val sessionManager = SessionManager(context)
        if (!freshToken.isNullOrBlank()) {
            sessionManager.setAccessToken(freshToken)
        }
        val token = freshToken ?: sessionManager.getAccessToken()
        if (!token.isNullOrBlank()) {
            cookieManager.setCookie(
                WEB_ORIGIN,
                "$SESSION_COOKIE_NAME=$token; Path=/; Secure; SameSite=Lax",
            )
        } else {
            cookieManager.setCookie(
                WEB_ORIGIN,
                "$SESSION_COOKIE_NAME=; Path=/; Max-Age=0; Secure; SameSite=Lax",
            )
        }
        cookieManager.flush()
    }
}

/**
 * Native screen that embeds the live website page in a WebView.
 *
 * The persistent native [com.ravikisan.platform.compose.ui.components.shell.AppHeader]
 * already provides Back/menu/theme, so this screen only adds a slim action
 * strip (title, reload, open in browser) instead of a second TopAppBar. The
 * website hides its own header/sidebar/tab bar in native-chrome mode, leaving
 * only the page content with the website's full CSS.
 *
 * @param offlineFallback optional native content shown when the page cannot load.
 */
@Composable
fun WebContentScreen(
    path: String,
    title: String,
    onBack: () -> Unit,
    onNavigatePath: ((String) -> Boolean)? = null,
    offlineFallback: (@Composable () -> Unit)? = null,
) {
    val context = LocalContext.current
    val normalizedPath = if (path.startsWith("/")) path else "/$path"
    val fullUrl = "$WEB_ORIGIN$normalizedPath"

    LaunchedEffect(normalizedPath) {
        syncNativeSessionToWebView(context)
        runCatching {
            FirebaseAuth.getInstance().currentUser?.getIdToken(false)?.addOnSuccessListener { res ->
                val fresh = res.token
                if (!fresh.isNullOrBlank()) {
                    syncNativeSessionToWebView(context, fresh)
                }
            }
        }
    }

    var progress by remember { mutableIntStateOf(0) }
    var isLoading by remember { mutableStateOf(true) }
    var errorMessage by remember { mutableStateOf<String?>(null) }
    var showOffline by remember { mutableStateOf(false) }
    var canGoBack by remember { mutableStateOf(false) }
    var webViewRef by remember { mutableStateOf<WebView?>(null) }

    BackHandler(enabled = canGoBack && !showOffline) {
        webViewRef?.goBack()
    }

    DisposableEffect(Unit) {
        onDispose {
            webViewRef?.stopLoading()
            webViewRef?.destroy()
            webViewRef = null
        }
    }

    Column(modifier = Modifier.fillMaxSize().background(MaterialTheme.colorScheme.background)) {
        WebActionStrip(
            title = title,
            subtitle = "harindrasah.com.np$normalizedPath",
            onReload = {
                errorMessage = null
                showOffline = false
                webViewRef?.reload() ?: webViewRef?.loadUrl(fullUrl)
            },
            onOpenExternal = {
                runCatching { context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(fullUrl))) }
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
                        webViewRef?.loadUrl(fullUrl)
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
    onReload: () -> Unit,
    onOpenExternal: () -> Unit,
) {
    Column(Modifier.fillMaxWidth()) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .height(44.dp)
                .padding(start = 16.dp, end = 4.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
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
    val isDark = MaterialTheme.colorScheme.background.luminance() < 0.5f
    val surfaceBgColor = MaterialTheme.colorScheme.background.toArgb()
    // Callbacks are created once in `factory`; read the latest theme through state.
    val currentIsDark by rememberUpdatedState(isDark)
    val bridgeJs = remember(isDark) { buildNativeBridgeJs(isDark) }
    // Plain (non-snapshot) holder: written from the AndroidView callbacks, so it
    // must not trigger recomposition.
    val appliedTheme = remember { arrayOfNulls<Boolean>(1) }

    AndroidView(
        modifier = Modifier.fillMaxSize(),
        factory = { ctx ->
            WebView(ctx).apply {
                WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG)
                setBackgroundColor(surfaceBgColor)
                isVerticalScrollBarEnabled = true
                isHorizontalScrollBarEnabled = false
                overScrollMode = WebView.OVER_SCROLL_NEVER
                syncNativeSessionToWebView(ctx)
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
                    cacheMode = WebSettings.LOAD_DEFAULT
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
                setDownloadListener { downloadUrl, _, _, _, _ ->
                    runCatching { context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(downloadUrl))) }
                }
                webChromeClient = object : WebChromeClient() {
                    override fun onProgressChanged(view: WebView?, newProgress: Int) {
                        if (newProgress >= 10) view?.evaluateJavascript(buildNativeBridgeJs(currentIsDark), null)
                        onProgressChanged(newProgress)
                    }
                }
                webViewClient = object : WebViewClient() {
                    override fun onPageStarted(view: WebView?, url: String?, favicon: Bitmap?) {
                        onPageStarted()
                    }

                    override fun onPageCommitVisible(view: WebView?, url: String?) {
                        view?.evaluateJavascript(buildNativeBridgeJs(currentIsDark), null)
                    }

                    override fun onPageFinished(view: WebView?, url: String?) {
                        view?.evaluateJavascript(buildNativeBridgeJs(currentIsDark), null)
                        if (view != null) onPageFinished(view)
                    }

                    override fun doUpdateVisitedHistory(view: WebView?, url: String?, isReload: Boolean) {
                        // Client-side (Next.js) navigations keep the same document;
                        // re-assert the bridge so newly mounted chrome stays hidden.
                        view?.evaluateJavascript(buildNativeBridgeJs(currentIsDark), null)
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
                        val target = request?.url ?: return false
                        val host = target.host.orEmpty()
                        if (host == "harindrasah.com.np" || host == "www.harindrasah.com.np") {
                            val targetPath = target.path.orEmpty().ifBlank { "/" }
                            if (targetPath != initialPath && onNavigatePath?.invoke(targetPath) == true) {
                                return true
                            }
                            return false
                        }
                        runCatching {
                            context.startActivity(Intent(Intent.ACTION_VIEW, target))
                        }
                        return true
                    }
                }
                loadUrl(withNativeThemeHint(url, isDark))
                appliedTheme[0] = isDark
                onWebViewCreated(this)
            }
        },
        update = { webView ->
            webView.setBackgroundColor(surfaceBgColor)
            if (appliedTheme[0] != isDark) {
                appliedTheme[0] = isDark
                webView.evaluateJavascript(bridgeJs, null)
            }
            if (webView.url == null) {
                webView.loadUrl(withNativeThemeHint(url, isDark))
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

    LaunchedEffect(normalizedPath) {
        syncNativeSessionToWebView(context)
        runCatching {
            FirebaseAuth.getInstance().currentUser?.getIdToken(false)?.addOnSuccessListener { res ->
                val fresh = res.token
                if (!fresh.isNullOrBlank()) {
                    syncNativeSessionToWebView(context, fresh)
                }
            }
        }
    }

    BackHandler(enabled = canGoBack) {
        webViewRef?.goBack()
    }

    DisposableEffect(normalizedPath) {
        onDispose {
            webViewRef?.stopLoading()
            webViewRef?.destroy()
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
                webViewRef?.loadUrl(fullUrl)
            },
            secondaryLabel = if (onFallbackRequested != null) "View saved notes" else null,
            onSecondary = { onFallbackRequested?.invoke() },
        )
    }
}
