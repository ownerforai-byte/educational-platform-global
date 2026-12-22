package com.ravikisan.platform.compose.core.network

import android.content.res.AssetManager
import android.net.Uri
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.MimeTypeMap
import com.ravikisan.platform.compose.BuildConfig
import okhttp3.Interceptor
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.Protocol
import okhttp3.Response
import okhttp3.ResponseBody.Companion.toResponseBody
import java.io.IOException

private val slug = Regex("[A-Za-z0-9_-]+")
private val directories = setOf("materials", "resources", "pdfs", "docs", "avatars", "brand", "community", "css")

internal fun installedSitePath(path: String): String? {
    val parts = path.removePrefix("/").split('/')
    if (parts.first() !in directories || parts.any { it == ".." || it == "." || it.contains('\\') }) return null
    return "site/" + parts.joinToString("/") + if (path.endsWith('/')) "index.html" else ""
}

internal fun AssetManager.siteFile(uri: Uri): java.io.InputStream? {
    if (uri.scheme != "https" || uri.host != Uri.parse(BuildConfig.WEB_ROOT).host || uri.port !in listOf(-1, 443)) return null
    val file = installedSitePath(uri.path ?: return null) ?: return null
    return try { open(file) } catch (_: IOException) { null }
}

internal fun AssetManager.siteResponse(request: WebResourceRequest): WebResourceResponse? {
    if (request.method != "GET") return null
    val path = request.url.path ?: return null
    val ext = if (path.endsWith('/')) "html" else path.substringAfterLast('.').lowercase()
    val type = MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext) ?: return null
    val input = siteFile(request.url) ?: return null
    return WebResourceResponse(type, if (type.startsWith("text/")) "UTF-8" else null, input)
}

// These GETs have no per-account state. Leave all authenticated and live APIs untouched.
internal class InstalledLibrary(private val assets: AssetManager) : Interceptor {
    override fun intercept(chain: Interceptor.Chain): Response {
        val request = chain.request()
        val url = request.url
        if (request.method != "GET" || !url.toString().startsWith(BuildConfig.API_BASE.trimEnd('/') + "/api/mobile/")) {
            return chain.proceed(request)
        }
        val route = url.encodedPath.removePrefix("/api/mobile/")
        val file = when {
            route == "practice" && (url.queryParameter("limit") ?: "20") == "20" -> {
                val cursor = url.queryParameter("cursor") ?: "index"
                if (!slug.matches(cursor)) return chain.proceed(request)
                "practice/$cursor"
            }
            route == "loksewa" || route == "world-knowledge" -> "$route/index"
            route.substringBeforeLast('/') in setOf("loksewa", "world-knowledge", "practice/exams") &&
                slug.matches(route.substringAfterLast('/')) -> route
            else -> return chain.proceed(request)
        }
        val bytes = try { assets.open("mobile/$file.json").use { it.readBytes() } }
            catch (_: IOException) { return chain.proceed(request) }
        return Response.Builder().request(request).protocol(Protocol.HTTP_1_1).code(200).message("OK")
            .body(bytes.toResponseBody("application/json".toMediaType())).build()
    }
}
