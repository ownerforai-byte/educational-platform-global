package com.ravikisan.platform.compose.ui.components.web

import com.ravikisan.platform.compose.core.network.siteFile
import android.graphics.Bitmap
import android.graphics.pdf.PdfRenderer
import android.os.ParcelFileDescriptor
import android.content.Intent
import androidx.compose.foundation.Image
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.gestures.detectTransformGestures
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.ensureActive
import kotlinx.coroutines.withContext
import okhttp3.OkHttpClient
import okhttp3.Request
import java.io.File
import java.util.concurrent.TimeUnit
import kotlin.math.min

private val bookClient by lazy {
    OkHttpClient.Builder().followSslRedirects(false).callTimeout(90, TimeUnit.SECONDS).build()
}

// PdfRenderer needs a seekable file. Keep just the visible page in memory and
// discard the private temporary copy as soon as the reader leaves composition.
@Composable
internal fun BookPdfReader(url: String, title: String, modifier: Modifier) {
    val cache = LocalContext.current.cacheDir
    val assets = LocalContext.current.assets
    var page by rememberSaveable(url) { mutableIntStateOf(0) }
    var pages by remember(url) { mutableIntStateOf(0) }
    var image by remember(url) { mutableStateOf<Bitmap?>(null) }
    var failed by remember(url) { mutableStateOf(false) }
    var attempt by remember(url) { mutableIntStateOf(0) }
    LaunchedEffect(url, attempt) {
        failed = false
        try {
            withContext(Dispatchers.IO) {
                val file = File.createTempFile("book-", ".pdf", cache)
                try {
                    val local = assets.siteFile(android.net.Uri.parse(url))
                    if (local != null) {
                        local.use { input -> file.outputStream().use { output -> input.copyTo(output) } }
                    } else bookClient.newCall(Request.Builder().url(url).build()).execute().use { response ->
                        check(response.isSuccessful)
                        response.body!!.byteStream().use { input ->
                            file.outputStream().use { output ->
                                val buffer = ByteArray(32768)
                                var total = 0L
                                while (true) {
                                    ensureActive()
                                    val size = input.read(buffer)
                                    if (size < 0) break
                                    total += size
                                    check(total <= 96L * 1024 * 1024)
                                    output.write(buffer, 0, size)
                                }
                            }
                        }
                    }
                    ParcelFileDescriptor.open(file, ParcelFileDescriptor.MODE_READ_ONLY).use { fd ->
                        PdfRenderer(fd).use { renderer ->
                            pages = renderer.pageCount
                            page = page.coerceIn(0, pages - 1)
                            snapshotFlow { page }.collect { index ->
                                image = null
                                renderer.openPage(index).use { sheet ->
                                    val scale = min(1400f / sheet.width, 1900f / sheet.height)
                                    val bitmap = Bitmap.createBitmap((sheet.width * scale).toInt().coerceAtLeast(1),
                                        (sheet.height * scale).toInt().coerceAtLeast(1), Bitmap.Config.ARGB_8888)
                                    bitmap.eraseColor(android.graphics.Color.WHITE)
                                    sheet.render(bitmap, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY)
                                    image = bitmap
                                }
                            }
                        }
                    }
                } finally {
                    file.delete()
                }
            }
        } catch (cancelled: CancellationException) {
            throw cancelled
        } catch (_: Exception) {
            failed = true
        }
    }
    val context = LocalContext.current
    // Pinch-zoom + pan live entirely in-app: the page is never tapped open
    // externally. Leaving for another app happens only via the explicit
    // "Open" button below.
    var scale by remember(url, page) { mutableFloatStateOf(1f) }
    var offset by remember(url, page) { mutableStateOf(Offset.Zero) }
    fun resetZoom() { scale = 1f; offset = Offset.Zero }
    Column(modifier, horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.Center) {
        if (failed) {
            Text("Preview unavailable. Retry or use Open externally for the original.")
            Row(verticalAlignment = Alignment.CenterVertically) {
                TextButton(onClick = { attempt++ }) { Text("Retry") }
                TextButton(
                    onClick = {
                        runCatching {
                            context.startActivity(
                                Intent(Intent.ACTION_VIEW, android.net.Uri.parse(url))
                                    .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
                            )
                        }
                    },
                ) { Text("Open externally") }
            }
        } else {
            Box(Modifier.fillMaxWidth().weight(1f), contentAlignment = Alignment.Center) {
                image?.let { bitmap ->
                    Image(
                        bitmap.asImageBitmap(),
                        "$title · page ${page + 1} — pinch to zoom, drag to pan, double-tap to reset",
                        Modifier
                            .fillMaxSize()
                            .graphicsLayer {
                                scaleX = scale
                                scaleY = scale
                                translationX = offset.x
                                translationY = offset.y
                            }
                            .pointerInput(bitmap) {
                                detectTransformGestures { _, pan, zoom, _ ->
                                    scale = (scale * zoom).coerceIn(1f, 6f)
                                    if (scale <= 1f) {
                                        offset = Offset.Zero
                                    } else {
                                        offset += pan
                                    }
                                }
                            }
                            .pointerInput(bitmap) {
                                detectTapGestures(onDoubleTap = { resetZoom() })
                            },
                    )
                } ?: CircularProgressIndicator()
                if (scale > 1f) {
                    Text(
                        "Zoom ${"%.1f".format(scale)}× · double-tap to reset",
                        style = MaterialTheme.typography.labelSmall,
                        modifier = Modifier.align(Alignment.BottomCenter).padding(bottom = 8.dp),
                    )
                }
            }
            Row(verticalAlignment = Alignment.CenterVertically) {
                if (pages > 1) {
                    TextButton(enabled = page > 0, onClick = { page--; resetZoom() }) { Text("Previous") }
                    Text("${page + 1} / $pages")
                    TextButton(enabled = page < pages - 1, onClick = { page++; resetZoom() }) { Text("Next") }
                }
                // The one and only way out to an external viewer.
                TextButton(
                    onClick = {
                        runCatching {
                            context.startActivity(
                                Intent(Intent.ACTION_VIEW, android.net.Uri.parse(url))
                                    .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
                            )
                        }
                    },
                ) { Text("Open externally") }
            }
        }
    }
}
