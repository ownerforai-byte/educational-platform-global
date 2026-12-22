package com.ravikisan.platform.compose.ui.screens.social

import android.content.Intent
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.net.Uri
import android.os.Build
import android.util.Base64
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.ravikisan.platform.compose.BuildConfig
import com.ravikisan.platform.compose.data.api.ConnectionAction
import com.ravikisan.platform.compose.ui.components.common.DiscardChangesDialog
import com.ravikisan.platform.compose.ui.components.common.showEditFeedback
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.ByteArrayOutputStream

private const val inbox = "ravikisan1814@gmail.com"

@Composable
internal fun SupportContact() {
    val context = LocalContext.current
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Surface(color = MaterialTheme.colorScheme.primary, shape = RoundedCornerShape(22.dp)) {
            Column(Modifier.fillMaxWidth().padding(22.dp), horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Icon(Icons.Default.SupportAgent, null, Modifier.size(38.dp))
                Text("We’re here to help", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                Text("Track answers in My tickets.")
            }
        }
        OutlinedCard(onClick = {
            runCatching { context.startActivity(Intent(Intent.ACTION_SENDTO, Uri.parse("mailto:$inbox"))) }
                .onFailure { context.showEditFeedback("No email app available. Write to $inbox") }
        }) {
            ListItem(headlineContent = { Text("Email support", fontWeight = FontWeight.Bold) },
                supportingContent = { Text(inbox) }, leadingContent = { Icon(Icons.Default.Email, null) },
                trailingContent = { Icon(Icons.Default.OpenInNew, null) })
        }
        OutlinedCard {
            ListItem(headlineContent = { Text("WhatsApp", fontWeight = FontWeight.Bold) },
                supportingContent = { Text("Soon") }, leadingContent = { Icon(Icons.Default.Chat, null) })
        }
    }
}

@Composable
private fun Choice(label: String, value: String, options: List<String>, enabled: Boolean, choose: (String) -> Unit) {
    var expanded by remember { mutableStateOf(false) }
    Box {
        OutlinedCard(onClick = { expanded = true }, enabled = enabled) {
            Row(Modifier.fillMaxWidth().padding(12.dp), verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f)) {
                    Text(label, style = MaterialTheme.typography.labelMedium)
                    Text(value, fontWeight = FontWeight.SemiBold)
                }
                Icon(Icons.Default.ArrowDropDown, null)
            }
        }
        DropdownMenu(expanded, { expanded = false }) {
            options.forEach { option ->
                DropdownMenuItem(text = { Text(option) }, onClick = { choose(option); expanded = false })
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
internal fun TicketSheet(
    title: String, body: String, setTitle: (String) -> Unit, setBody: (String) -> Unit,
    busy: Boolean, online: Boolean, dismiss: () -> Unit, submit: (ConnectionAction) -> Unit,
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var category by rememberSaveable { mutableStateOf("Other") }
    var priority by rememberSaveable { mutableStateOf("Medium") }
    var include by rememberSaveable { mutableStateOf(false) }
    var discard by remember { mutableStateOf(false) }
    var loading by remember { mutableStateOf(false) }
    var image by remember { mutableStateOf<String?>(null) }
    fun attach(load: () -> Bitmap?) {
        loading = true
        scope.launch {
            val result = withContext(Dispatchers.IO) {
                runCatching {
                    val bytes = ByteArrayOutputStream()
                    check(requireNotNull(load()).compress(Bitmap.CompressFormat.JPEG, 82, bytes))
                    check(bytes.size() <= 525000)
                    Base64.encodeToString(bytes.toByteArray(), Base64.NO_WRAP)
                }.getOrNull()
            }
            if (result == null) context.showEditFeedback("Couldn’t attach image. Try a smaller photo.")
            else image = result
            loading = false
        }
    }
    val gallery = rememberLauncherForActivityResult(ActivityResultContracts.GetContent()) { uri ->
        if (uri != null) attach {
            val options = BitmapFactory.Options().apply { inJustDecodeBounds = true }
            fun decode() = context.contentResolver.openInputStream(uri)?.use { BitmapFactory.decodeStream(it, null, options) }
            decode()
            options.inJustDecodeBounds = false
            options.inSampleSize = 1
            while (maxOf(options.outWidth, options.outHeight) / options.inSampleSize > 1280) options.inSampleSize *= 2
            decode()
        }
    }
    val camera = rememberLauncherForActivityResult(ActivityResultContracts.TakePicturePreview()) { bitmap ->
        if (bitmap != null) attach { bitmap }
    }
    fun close() {
        if (busy) return
        if (title.isNotBlank() || body.isNotBlank() || image != null || category != "Other" || priority != "Medium") discard = true
        else dismiss()
    }
    val closeNow by rememberUpdatedState(::close)
    val sheet = rememberModalBottomSheetState(skipPartiallyExpanded = true, confirmValueChange = {
        if (it == SheetValue.Hidden) { closeNow(); false } else true
    })
    ModalBottomSheet(onDismissRequest = ::close, sheetState = sheet) {
        if (discard) DiscardChangesDialog({ discard = false }) {
            dismiss()
            context.showEditFeedback("Draft discarded")
        }
        Column(Modifier.fillMaxWidth().imePadding().verticalScroll(rememberScrollState()).padding(18.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Text("New support ticket", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
            OutlinedTextField(title, { setTitle(it.take(80)) }, Modifier.fillMaxWidth(), enabled = !busy,
                singleLine = true, label = { Text("Subject *") }, shape = RoundedCornerShape(14.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Box(Modifier.weight(1f)) {
                    Choice("Category", category, listOf("Bug", "Account", "Content", "Payment", "Other"), !busy) { category = it }
                }
                Box(Modifier.weight(1f)) {
                    Choice("Priority", priority, listOf("Low", "Medium", "High"), !busy) { priority = it }
                }
            }
            OutlinedTextField(body, { setBody(it.take(2000)) }, Modifier.fillMaxWidth(), enabled = !busy,
                minLines = 4, maxLines = 7, label = { Text("Describe your issue *") }, shape = RoundedCornerShape(14.dp))
            if (image != null) {
                TextButton(enabled = !busy, onClick = { image = null }) { Text("Image attached · Remove") }
            } else Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedButton(enabled = !busy && !loading, onClick = {
                    runCatching { gallery.launch("image/*") }.onFailure { context.showEditFeedback("Gallery unavailable") }
                }) { Text("Gallery") }
                OutlinedButton(enabled = !busy && !loading, onClick = {
                    runCatching { camera.launch(null) }.onFailure { context.showEditFeedback("Camera unavailable") }
                }) { Text("Camera") }
            }
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text("Include device & app version", Modifier.weight(1f), fontWeight = FontWeight.SemiBold)
                Switch(include, { include = it }, enabled = !busy)
            }
            Text("Your account email and ticket go to $inbox. Images are sent by email only. Leave out passwords and payment details.",
                style = MaterialTheme.typography.bodySmall)
            Button(enabled = online && !busy && !loading && title.isNotBlank() && body.isNotBlank(),
                modifier = Modifier.fillMaxWidth().heightIn(min = 50.dp), onClick = {
                    val details = if (include) "${Build.MODEL} · Android ${Build.VERSION.RELEASE} · Verner ${BuildConfig.VERSION_NAME}" else null
                    submit(ConnectionAction("ticket", title = title.trim(), text = body.trim(), category = category,
                        priority = priority, details = details, image = image))
                }) { Text(when {
                    busy -> "Submitting…"
                    !online -> "Offline · Reconnect to submit"
                    else -> "Submit ticket"
                }) }
        }
    }
}
