package com.ravikisan.platform.compose.ui.components.web

import android.annotation.SuppressLint
import android.content.Intent
import android.graphics.Bitmap
import android.net.Uri
import android.webkit.CookieManager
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
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.OpenInNew
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material3.Button
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import com.google.firebase.auth.FirebaseAuth
import com.ravikisan.platform.compose.BuildConfig
import com.ravikisan.platform.compose.data.session.SessionManager
import com.ravikisan.platform.compose.ui.theme.RnMotion

private const val WEB_ORIGIN = "https://harindrasah.com.np"
private const val SESSION_COOKIE_NAME = "sb-access-token"
private fun buildNativeBridgeJs(isDark: Boolean): String {
    val theme = if (isDark) "dark" else "light"
    return "try{" +
        "window.__RN_NATIVE_ANDROID__=true;" +
        "localStorage.setItem('theme','$theme');" +
        "localStorage.setItem('rn-theme','$theme');" +
        "document.documentElement.classList.toggle('dark',$isDark);" +
        "document.documentElement.classList.toggle('light',${!isDark});" +
        "document.documentElement.style.colorScheme='$theme';" +
        "window.dispatchEvent(new Event('rn-native-ready'));" +
        "}catch(e){}"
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
 * Native screen shell that embeds the live website page in a WebView.
 *
 * Used for parity pages where the native navigation structure, deep links, and
 * app-bar chrome live in Kotlin while the page content renders directly from
 * [WEB_ORIGIN] without duplicating prose in source files.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun WebContentScreen(
    path: String,
    title: String,
    onBack: () -> Unit,
    onNavigatePath: ((String) -> Boolean)? = null,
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
    var canGoBack by remember { mutableStateOf(false) }
    var webViewRef by remember { mutableStateOf<WebView?>(null) }

    BackHandler(enabled = canGoBack) {
        webViewRef?.goBack()
    }

    DisposableEffect(Unit) {
        onDispose {
            webViewRef?.stopLoading()
            webViewRef?.destroy()
            webViewRef = null
        }
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Column {
                        Text(
                            text = title,
                            style = MaterialTheme.typography.titleMedium,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                        Text(
                            text = "harindrasah.com.np$normalizedPath",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                    }
                },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                            contentDescription = "Back",
                        )
                    }
                },
                actions = {
                    IconButton(
                        onClick = {
                            errorMessage = null
                            webViewRef?.reload()
                        },
                    ) {
                        Icon(
                            imageVector = Icons.Filled.Refresh,
                            contentDescription = "Reload",
                        )
                    }
                    IconButton(
                        onClick = {
                            runCatching {
                                context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(fullUrl)))
                            }
                        },
                    ) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Filled.OpenInNew,
                            contentDescription = "Open in browser",
                        )
                    }
                },
            )
        },
    ) { innerPadding ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding),
        ) {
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

            AnimatedVisibility(
                visible = isLoading,
                enter = fadeIn(tween(RnMotion.FAST_MS, easing = RnMotion.EnterEasing)),
                exit = fadeOut(tween(RnMotion.FAST_MS, easing = RnMotion.ExitEasing)),
                modifier = Modifier
                    .fillMaxWidth()
                    .align(Alignment.TopCenter),
            ) {
                LinearProgressIndicator(
                    progress = { (progress.coerceIn(5, 100)) / 100f },
                    modifier = Modifier.fillMaxWidth(),
                )
            }

            AnimatedVisibility(
                visible = errorMessage != null,
                enter = fadeIn(tween(RnMotion.BASE_MS, easing = RnMotion.EnterEasing)),
                exit = fadeOut(tween(RnMotion.FAST_MS, easing = RnMotion.ExitEasing)),
            ) {
                errorMessage?.let { msg ->
                    Column(
                        modifier = Modifier
                            .fillMaxSize()
                            .padding(24.dp),
                        verticalArrangement = Arrangement.spacedBy(12.dp, Alignment.CenterVertically),
                        horizontalAlignment = Alignment.CenterHorizontally,
                    ) {
                        Text(
                            text = "Couldn't load $title",
                            style = MaterialTheme.typography.titleMedium,
                        )
                        Text(
                            text = msg,
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                        Button(
                            onClick = {
                                errorMessage = null
                                webViewRef?.loadUrl(fullUrl)
                            },
                        ) {
                            Text("Retry")
                        }
                    }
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
    val bridgeJs = remember(isDark) { buildNativeBridgeJs(isDark) }
    AndroidView(
        modifier = Modifier.fillMaxSize(),
        factory = { ctx ->
            WebView(ctx).apply {
                setBackgroundColor(surfaceBgColor)
                syncNativeSessionToWebView(ctx)
                CookieManager.getInstance().setAcceptThirdPartyCookies(this, true)
                settings.apply {
                    javaScriptEnabled = true
                    domStorageEnabled = true
                    useWideViewPort = true
                    loadWithOverviewMode = true
                    mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
                    builtInZoomControls = true
                    displayZoomControls = false
                    if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.TIRAMISU) {
                        isAlgorithmicDarkeningAllowed = isDark
                    }
                    val baseUa = userAgentString.orEmpty()
                    if (!baseUa.contains("RavikisanAndroid/")) {
                        userAgentString = "$baseUa RavikisanAndroid/${BuildConfig.VERSION_NAME}".trim()
                    }
                }
                webChromeClient = object : WebChromeClient() {
                    override fun onProgressChanged(view: WebView?, newProgress: Int) {
                        onProgressChanged(newProgress)
                    }
                }
                webViewClient = object : WebViewClient() {
                    override fun onPageStarted(view: WebView?, url: String?, favicon: Bitmap?) {
                        view?.evaluateJavascript(buildNativeBridgeJs(isDark), null)
                        onPageStarted()
                    }

                    override fun onPageFinished(view: WebView?, url: String?) {
                        view?.evaluateJavascript(buildNativeBridgeJs(isDark), null)
                        if (view != null) onPageFinished(view)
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
                loadUrl(url)
                onWebViewCreated(this)
            }
        },
        update = { webView ->
            webView.setBackgroundColor(surfaceBgColor)
            if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.TIRAMISU) {
                webView.settings.isAlgorithmicDarkeningAllowed = isDark
            }
            webView.evaluateJavascript(bridgeJs, null)
            if (webView.url == null) {
                webView.loadUrl(url)
            }
        },
    )
}

/**
 * Embeddable website content body (without TopAppBar chrome) for native screens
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

        AnimatedVisibility(
            visible = isLoading,
            enter = fadeIn(tween(RnMotion.FAST_MS, easing = RnMotion.EnterEasing)),
            exit = fadeOut(tween(RnMotion.FAST_MS, easing = RnMotion.ExitEasing)),
            modifier = Modifier
                .fillMaxWidth()
                .align(Alignment.TopCenter),
        ) {
            LinearProgressIndicator(
                progress = { (progress.coerceIn(5, 100)) / 100f },
                modifier = Modifier.fillMaxWidth(),
            )
        }

        AnimatedVisibility(
            visible = errorMessage != null,
            enter = fadeIn(tween(RnMotion.BASE_MS, easing = RnMotion.EnterEasing)),
            exit = fadeOut(tween(RnMotion.FAST_MS, easing = RnMotion.ExitEasing)),
        ) {
            errorMessage?.let { msg ->
                Column(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(24.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp, Alignment.CenterVertically),
                    horizontalAlignment = Alignment.CenterHorizontally,
                ) {
                    Text(
                        text = "Couldn't load $title",
                        style = MaterialTheme.typography.titleMedium,
                    )
                    Text(
                        text = msg,
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                    Button(
                        onClick = {
                            errorMessage = null
                            webViewRef?.loadUrl(fullUrl)
                        },
                    ) {
                        Text("Retry")
                    }
                    if (onFallbackRequested != null) {
                        Button(onClick = onFallbackRequested) {
                            Text("View saved notes")
                        }
                    }
                }
            }
        }
    }
}
