package com.ravikisan.platform.compose.ui.components.agent

import android.content.ActivityNotFoundException
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build

const val DEFAULT_SITE_ORIGIN = "https://harindrasah.com.np"

private val UNSAFE_SCHEME = Regex("""^(?:javascript|data|file|content|intent|vbscript):""", RegexOption.IGNORE_CASE)
private val BARE_DOMAIN = Regex("""^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+(?::\d+)?(?:/.*)?$""", RegexOption.IGNORE_CASE)

/**
 * Normalize a link emitted by AI / Web Sources so clicking it always produces a
 * safe, launchable `http(s)://` URL:
 * - Strips `<...>` autolink wrappers and trailing sentence punctuation.
 * - Upgrades `www.` and bare domain URLs (`en.wikipedia.org/wiki/...`) to `https://`.
 * - Resolves root-relative `/path` links against [fallbackSiteOrigin].
 * - Rejects unsafe schemes (`javascript:`, `data:`, `file:`, `intent:`).
 */
fun normalizeExternalUrl(
    raw: String,
    fallbackSiteOrigin: String = DEFAULT_SITE_ORIGIN,
): String? {
    var cleaned = raw.trim()
    while (cleaned.isNotEmpty() && cleaned.last() in charArrayOf('.', ',', ';', ':', '!', '?', ')', ']')) {
        cleaned = cleaned.dropLast(1)
    }
    cleaned = cleaned.removePrefix("<").removeSuffix(">").trim()
    while (cleaned.isNotEmpty() && cleaned.last() in charArrayOf('.', ',', ';', ':', '!', '?', ')', ']')) {
        cleaned = cleaned.dropLast(1)
    }
    if (cleaned.isEmpty()) return null
    if (UNSAFE_SCHEME.containsMatchIn(cleaned)) return null

    return when {
        cleaned.startsWith("https://", ignoreCase = true) ||
            cleaned.startsWith("http://", ignoreCase = true) -> cleaned
        cleaned.startsWith("//") -> "https:$cleaned"
        cleaned.startsWith("/") -> "${fallbackSiteOrigin.trimEnd('/')}$cleaned"
        cleaned.startsWith("www.", ignoreCase = true) || BARE_DOMAIN.matches(cleaned) -> "https://$cleaned"
        else -> null
    }
}

/**
 * Launch [rawUrl] in the user's browser so clicking an Agent link leaves to the
 * target website cleanly. When the URL targets our own verified App Link host
 * (`harindrasah.com.np`), prefer an external browser package so Android does not
 * bounce the tap right back into `MainActivity`.
 */
fun openExternalSite(context: Context, rawUrl: String): Boolean {
    val normalized = normalizeExternalUrl(rawUrl) ?: return false
    val uri = runCatching { Uri.parse(normalized) }.getOrNull() ?: return false
    val baseIntent = Intent(Intent.ACTION_VIEW, uri).apply {
        addCategory(Intent.CATEGORY_BROWSABLE)
        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    }

    val host = uri.host?.lowercase().orEmpty()
    if (host == "harindrasah.com.np" || host.endsWith(".harindrasah.com.np")) {
        val browserPackage = resolveExternalBrowserPackage(context)
        if (browserPackage != null) {
            val targeted = Intent(baseIntent).setPackage(browserPackage)
            if (tryStartActivity(context, targeted)) return true
        }
    }

    return tryStartActivity(context, baseIntent)
}

private fun resolveExternalBrowserPackage(context: Context): String? {
    return runCatching {
        val probe = Intent(Intent.ACTION_VIEW, Uri.parse("https://example.com")).apply {
            addCategory(Intent.CATEGORY_BROWSABLE)
        }
        val pm = context.packageManager
        val resolved = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            pm.resolveActivity(probe, PackageManager.ResolveInfoFlags.of(PackageManager.MATCH_DEFAULT_ONLY.toLong()))
        } else {
            @Suppress("DEPRECATION")
            pm.resolveActivity(probe, PackageManager.MATCH_DEFAULT_ONLY)
        }
        val pkg = resolved?.activityInfo?.packageName
        if (!pkg.isNullOrBlank() && pkg != context.packageName) {
            pkg
        } else {
            val candidates = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                pm.queryIntentActivities(probe, PackageManager.ResolveInfoFlags.of(0L))
            } else {
                @Suppress("DEPRECATION")
                pm.queryIntentActivities(probe, 0)
            }
            candidates.firstOrNull { info ->
                val p = info.activityInfo?.packageName
                !p.isNullOrBlank() && p != context.packageName
            }?.activityInfo?.packageName
        }
    }.getOrNull()
}

private fun tryStartActivity(context: Context, intent: Intent): Boolean {
    return try {
        context.startActivity(intent)
        true
    } catch (_: ActivityNotFoundException) {
        false
    } catch (_: SecurityException) {
        false
    }
}
