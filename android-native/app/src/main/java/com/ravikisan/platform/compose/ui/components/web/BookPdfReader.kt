package com.ravikisan.platform.compose.ui.components.web

import com.ravikisan.platform.compose.core.network.siteFile
import android.graphics.Bitmap
import android.graphics.pdf.PdfRenderer
import android.os.ParcelFileDescriptor
import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.platform.LocalContext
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
    Column(modifier, horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.Center) {
        if (failed) {
            Text("Preview unavailable. Retry or use Open for the original.")
            TextButton(onClick = { attempt++ }) { Text("Retry") }
        } else {
            Box(Modifier.fillMaxWidth().weight(1f), contentAlignment = Alignment.Center) {
                image?.let { Image(it.asImageBitmap(), "$title · page ${page + 1}", Modifier.fillMaxSize()) }
                    ?: CircularProgressIndicator()
            }
            if (pages > 1) Row(verticalAlignment = Alignment.CenterVertically) {
                TextButton(enabled = page > 0, onClick = { page-- }) { Text("Previous") }
                Text("${page + 1} / $pages")
                TextButton(enabled = page < pages - 1, onClick = { page++ }) { Text("Next") }
            }
        }
    }
}
