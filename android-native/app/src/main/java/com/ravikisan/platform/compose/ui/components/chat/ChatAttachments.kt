package com.ravikisan.platform.compose.ui.components.chat

import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.pdf.PdfRenderer
import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AttachFile
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.InsertDriveFile
import androidx.compose.material.icons.filled.Mic
import androidx.compose.material.icons.filled.PhotoCamera
import androidx.compose.material.icons.filled.PhotoLibrary
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.core.content.FileProvider
import java.io.File
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

/**
 * Rich attachment sources for the AI chat (owner 2026-12-08: "make that
 * attachment allow options like camera, file, gallery — photo, pdfs, more as
 * sources").
 *
 * The attach button now opens a source sheet:
 *   • Camera    — TakePicture through FileProvider, result encoded to a data URL
 *   • Gallery   — photo picker (as before)
 *   • Files     — images (data URL), PDFs (first 3 pages rendered to JPEG data
 *                 URLs via the platform PdfRenderer, so the model READS the
 *                 pages as images) and text files (.txt/.md/.csv/code — read
 *                 and offered as text the screen can paste into the prompt)
 *
 * Everything is device-side; the server contract (image data URLs + prompt
 * text) is unchanged.
 */
class ChatAttachmentsState internal constructor(
    val open: () -> Unit,
)

@Composable
fun rememberChatAttachments(
    onImages: (List<String>) -> Unit,
    onText: (fileName: String, content: String) -> Unit,
    onError: (String) -> Unit,
): ChatAttachmentsState {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var sheetVisible by remember { mutableStateOf(false) }
    var gallerySheetVisible by remember { mutableStateOf(false) }
    var pendingCameraUri by remember { mutableStateOf<Uri?>(null) }

    fun encodeImage(uri: Uri): String? =
        encodeImageUriToDataUrl(uri, context.contentResolver).getOrNull()

    val galleryLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.PickVisualMedia(),
    ) { uri ->
        if (uri != null) {
            val dataUrl = encodeImage(uri)
            if (dataUrl != null) onImages(listOf(dataUrl))
            else onError("Couldn't read that image.")
        }
    }

    val cameraLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.TakePicture(),
    ) { ok ->
        val uri = pendingCameraUri
        pendingCameraUri = null
        if (ok && uri != null) {
            val dataUrl = encodeImage(uri)
            if (dataUrl != null) onImages(listOf(dataUrl))
            else onError("Couldn't read the camera photo.")
        }
    }

    val docLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.OpenDocument(),
    ) { uri ->
        if (uri == null) return@rememberLauncherForActivityResult
        val resolver = context.contentResolver
        val rawMime = runCatching { resolver.getType(uri) }.getOrNull() ?: ""
        val ext = uri.lastPathSegment?.substringAfterLast('.', "")?.lowercase().orEmpty()
        val mime = when {
            rawMime.isNotBlank() -> rawMime
            ext in listOf("png", "jpg", "jpeg", "webp", "gif") -> "image/${if (ext == "jpg") "jpeg" else ext}"
            ext == "pdf" -> "application/pdf"
            else -> "text/plain"
        }
        when {
            mime.startsWith("image/") -> {
                val dataUrl = encodeImage(uri)
                if (dataUrl != null) onImages(listOf(dataUrl))
                else onError("Couldn't read that image file.")
            }

            mime == "application/pdf" -> {
                scope.launch {
                    runCatching {
                        withContext(Dispatchers.IO) { pdfPagesToDataUrls(uri, resolver) }
                    }.onSuccess { pages ->
                        if (pages.isEmpty()) onError("Couldn't read that PDF.")
                        else onImages(pages)
                    }.onFailure {
                        onError("Couldn't read that PDF — try a photo of the page instead.")
                    }
                }
            }

            mime.startsWith("text/") -> {
                scope.launch {
                    runCatching {
                        withContext(Dispatchers.IO) {
                            resolver.openInputStream(uri)?.bufferedReader()?.use { it.readText() }.orEmpty()
                        }
                    }.onSuccess { content ->
                        if (content.isBlank()) onError("That file looks empty.")
                        else {
                            val name = uri.lastPathSegment?.substringAfterLast('/') ?: "file.txt"
                            val capped = if (content.length > 12_000) content.take(12_000) + " …(truncated)" else content
                            onText(name, capped)
                        }
                    }.onFailure { onError("Couldn't read that file.") }
                }
            }

            else -> onError("Unsupported file type ($mime). Attach a photo, PDF or text file.")
        }
    }

    val state = remember {
        ChatAttachmentsState(
            open = {
                sheetVisible = true
            },
        )
    }

    if (sheetVisible) {
        AlertDialog(
            onDismissRequest = { sheetVisible = false },
            title = { Text("Add a material") },
            text = {
                Column {
                    SourceRow(Icons.Filled.PhotoCamera, "Camera") {
                        sheetVisible = false
                        val dir = File(context.cacheDir, "images").apply { mkdirs() }
                        val file = File(dir, "cam-${System.currentTimeMillis()}.jpg")
                        val uri = runCatching {
                            FileProvider.getUriForFile(context, "${context.packageName}.fileprovider", file)
                        }.getOrNull()
                        if (uri == null) {
                            onError("Camera is not available on this device.")
                        } else {
                            pendingCameraUri = uri
                            runCatching { cameraLauncher.launch(uri) }
                                .onFailure { onError("Camera is not available on this device.") }
                        }
                    }
                    SourceRow(Icons.Filled.PhotoLibrary, "Gallery") {
                        sheetVisible = false
                        gallerySheetVisible = true
                    }
                    SourceRow(Icons.Filled.InsertDriveFile, "Files — PDF, photos, text") {
                        sheetVisible = false
                        runCatching {
                            docLauncher.launch(
                                arrayOf("image/*", "application/pdf", "text/*", "application/json"),
                            )
                        }.onFailure { onError("File picker is not available on this device.") }
                    }
                }
            },
            confirmButton = {},
            dismissButton = {
                androidx.compose.material3.TextButton(onClick = { sheetVisible = false }) { Text("Cancel") }
            },
        )
    }

    if (gallerySheetVisible) {
        com.ravikisan.platform.compose.ui.components.common.RecentsGallerySheet(
            onDismiss = { gallerySheetVisible = false },
            onImageSelected = { uri ->
                val dataUrl = encodeImage(uri)
                if (dataUrl != null) onImages(listOf(dataUrl))
                else onError("Couldn't read that image.")
            },
        )
    }

    return state
}

@Composable
private fun SourceRow(icon: ImageVector, label: String, onClick: () -> Unit) {
    Row(
        Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick)
            .padding(vertical = 12.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = androidx.compose.foundation.layout.Arrangement.spacedBy(12.dp),
    ) {
        Icon(icon, contentDescription = null, tint = MaterialTheme.colorScheme.primary)
        Text(label, style = MaterialTheme.typography.bodyMedium)
    }
}

/** Renders the first [maxPages] pages of [uri] as JPEG data URLs. */
private fun pdfPagesToDataUrls(uri: Uri, resolver: android.content.ContentResolver): List<String> {
    val tmp = File.createTempFile("attach", ".pdf")
    resolver.openInputStream(uri)?.use { input ->
        tmp.outputStream().use { output -> input.copyTo(output) }
    } ?: return emptyList()

    val pages = mutableListOf<String>()
    try {
        PdfRenderer(ParcelFileDescriptor_open(tmp)).use { renderer ->
            val count = minOf(renderer.pageCount, 3)
            for (i in 0 until count) {
                renderer.openPage(i).use { page ->
                    val scale = 1280f / page.width.coerceAtLeast(1)
                    val w = (page.width * scale).toInt().coerceAtMost(1600)
                    val h = (page.height * scale).toInt().coerceAtMost(2200)
                    val bitmap = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
                    Canvas(bitmap).drawColor(Color.WHITE)
                    page.render(bitmap, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY)
                    val bos = java.io.ByteArrayOutputStream()
                    bitmap.compress(Bitmap.CompressFormat.JPEG, 72, bos)
                    bitmap.recycle()
                    pages.add("data:image/jpeg;base64," +
                        android.util.Base64.encodeToString(bos.toByteArray(), android.util.Base64.NO_WRAP))
                }
            }
        }
    } finally {
        tmp.delete()
    }
    return pages
}

private fun ParcelFileDescriptor_open(file: File): android.os.ParcelFileDescriptor =
    android.os.ParcelFileDescriptor.open(file, android.os.ParcelFileDescriptor.MODE_READ_ONLY)

/**
 * Shared horizontal strip of attached image/PDF page chips with remove buttons,
 * reused across chat studios (Math, Diagrams, Deep Dive, Page Agent).
 */
@Composable
fun AttachmentChipsStrip(
    attachments: List<String>,
    onRemove: (Int) -> Unit,
    modifier: Modifier = Modifier,
) {
    if (attachments.isEmpty()) return
    Row(
        modifier
            .fillMaxWidth()
            .horizontalScroll(rememberScrollState()),
        horizontalArrangement = Arrangement.spacedBy(8.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        attachments.forEachIndexed { index, _ ->
            Row(
                Modifier
                    .clip(RoundedCornerShape(10.dp))
                    .border(1.dp, MaterialTheme.colorScheme.outlineVariant, RoundedCornerShape(10.dp))
                    .background(MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.5f))
                    .padding(start = 10.dp, end = 4.dp, top = 4.dp, bottom = 4.dp),
                horizontalArrangement = Arrangement.spacedBy(4.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text(
                    "Source ${index + 1}",
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurface,
                )
                IconButton(
                    onClick = { onRemove(index) },
                    modifier = Modifier.size(20.dp),
                ) {
                    Icon(
                        Icons.Filled.Close,
                        contentDescription = "Remove source",
                        modifier = Modifier.size(12.dp),
                    )
                }
            }
        }
    }
}

/**
 * Shared compact Camera / PDF / File + Voice input bar for AI studios
 * that use a multiline prompt field instead of `ChatComposer`.
 */
@Composable
fun StudioToolInputRow(
    enabled: Boolean,
    attachmentCount: Int,
    onAttach: () -> Unit,
    onVoiceInput: (() -> Unit)? = null,
    modifier: Modifier = Modifier,
) {
    Row(
        modifier = modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.spacedBy(8.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        OutlinedButton(
            onClick = onAttach,
            enabled = enabled && attachmentCount < 4,
        ) {
            Icon(Icons.Filled.AttachFile, contentDescription = null, modifier = Modifier.size(16.dp))
            Spacer(Modifier.width(6.dp))
            Text(
                if (attachmentCount > 0) "Camera / PDF / File ($attachmentCount/4)"
                else "Camera / PDF / File",
            )
        }
        if (onVoiceInput != null) {
            OutlinedButton(
                onClick = onVoiceInput,
                enabled = enabled,
            ) {
                Icon(Icons.Filled.Mic, contentDescription = null, modifier = Modifier.size(16.dp))
                Spacer(Modifier.width(4.dp))
                Text("Voice")
            }
        }
    }
}
