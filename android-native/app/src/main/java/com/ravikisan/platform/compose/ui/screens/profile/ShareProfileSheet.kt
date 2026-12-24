package com.ravikisan.platform.compose.ui.screens.profile

import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.RectF
import android.graphics.Shader
import android.graphics.Typeface
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Chat
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Link
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.SearchOff
import androidx.compose.material.icons.filled.Share
import androidx.compose.material.icons.filled.Style
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.content.FileProvider
import coil.compose.AsyncImage
import java.io.File
import java.io.FileOutputStream
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ShareProfileSheet(
    displayName: String,
    initials: String,
    username: String?,
    userId: String?,
    avatarUrl: String?,
    levelNumber: Int,
    levelTitle: String,
    sparks: Int,
    onDismiss: () -> Unit,
) {
    val context = LocalContext.current
    val clipboard = LocalClipboardManager.current
    val scope = rememberCoroutineScope()
    val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)

    var searchQuery by remember { mutableStateOf("") }
    var copied by remember { mutableStateOf(false) }
    var creatingImage by remember { mutableStateOf(false) }

    val handle = username?.trim()?.takeIf { it.isNotEmpty() }
    val slug = handle ?: userId?.trim()?.takeIf { it.isNotEmpty() } ?: "profile"
    val profileUrl = "https://harindrasah.com.np/users/$slug"
    val shareMessage = "Check out $displayName's profile on Verner! $profileUrl"
    val subtitle = buildList {
        handle?.let { add("@$it") }
        add("Lv $levelNumber · $levelTitle")
    }.joinToString(" · ")

    ModalBottomSheet(
        onDismissRequest = onDismiss,
        sheetState = sheetState,
        containerColor = Color.White,
        shape = RoundedCornerShape(topStart = 24.dp, topEnd = 24.dp),
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp)
                .padding(bottom = 24.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            // Profile preview card
            Surface(
                shape = RoundedCornerShape(16.dp),
                color = Color(0xFFF8FAFC),
                border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                modifier = Modifier.fillMaxWidth(),
            ) {
                Row(
                    modifier = Modifier.padding(12.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Box(
                        modifier = Modifier
                            .size(44.dp)
                            .clip(CircleShape)
                            .background(Color(0xFF0B6986)),
                        contentAlignment = Alignment.Center,
                    ) {
                        if (!avatarUrl.isNullOrBlank()) {
                            AsyncImage(
                                model = avatarUrl,
                                contentDescription = displayName,
                                modifier = Modifier.fillMaxSize().clip(CircleShape),
                                contentScale = ContentScale.Crop,
                            )
                        } else {
                            Text(
                                text = initials,
                                fontSize = 15.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color.White,
                            )
                        }
                    }
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = displayName,
                            fontSize = 15.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFF0F172A),
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                        Text(
                            text = subtitle,
                            fontSize = 12.sp,
                            color = Color(0xFF64748B),
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                    }
                }
            }

            // Search friends & study groups
            OutlinedTextField(
                value = searchQuery,
                onValueChange = { searchQuery = it },
                placeholder = {
                    Text(
                        "Search friends & study groups...",
                        fontSize = 13.sp,
                        color = Color(0xFF64748B),
                    )
                },
                leadingIcon = {
                    Icon(
                        imageVector = Icons.Filled.Search,
                        contentDescription = null,
                        tint = Color(0xFF64748B),
                        modifier = Modifier.size(18.dp),
                    )
                },
                trailingIcon = {
                    if (searchQuery.isNotEmpty()) {
                        IconButton(onClick = { searchQuery = "" }) {
                            Icon(
                                imageVector = Icons.Filled.Close,
                                contentDescription = "Clear",
                                tint = Color(0xFF64748B),
                                modifier = Modifier.size(18.dp),
                            )
                        }
                    }
                },
                singleLine = true,
                shape = RoundedCornerShape(999.dp),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedContainerColor = Color(0xFFF8FAFC),
                    unfocusedContainerColor = Color(0xFFF8FAFC),
                    focusedBorderColor = Color(0xFFCBD5E1),
                    unfocusedBorderColor = Color(0xFFE2E8F0),
                ),
                modifier = Modifier.fillMaxWidth(),
            )

            // In-app share empty/filter state
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(vertical = 18.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                Icon(
                    imageVector = if (searchQuery.isBlank()) Icons.AutoMirrored.Filled.Chat else Icons.Filled.SearchOff,
                    contentDescription = null,
                    tint = Color(0xFF64748B),
                    modifier = Modifier.size(26.dp),
                )
                Text(
                    text = if (searchQuery.isBlank()) {
                        "Start a chat or join a study group to share in-app"
                    } else {
                        "No friends or groups match \"${searchQuery.trim()}\""
                    },
                    fontSize = 13.sp,
                    color = Color(0xFF64748B),
                    textAlign = TextAlign.Center,
                )
            }

            HorizontalDivider(color = Color(0xFFE2E8F0))

            // Copy | Image Card | Share via...
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceEvenly,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                ShareSheetActionCircle(
                    icon = if (copied) Icons.Filled.Check else Icons.Filled.Link,
                    label = if (copied) "Copied" else "Copy",
                    circleColor = if (copied) Color(0xFFDCFCE7) else Color(0xFFF1F5F9),
                    iconTint = if (copied) Color(0xFF15803D) else Color(0xFF0F172A),
                    onClick = {
                        clipboard.setText(AnnotatedString(profileUrl))
                        copied = true
                    },
                )

                ShareSheetActionCircle(
                    icon = Icons.Filled.Style,
                    label = if (creatingImage) "Creating..." else "Image Card",
                    circleColor = Color(0xFFFEF3C7),
                    iconTint = Color(0xFF92400E),
                    loading = creatingImage,
                    onClick = {
                        if (creatingImage) return@ShareSheetActionCircle
                        creatingImage = true
                        scope.launch {
                            delay(250)
                            val uri = withContext(Dispatchers.IO) {
                                createProfileShareCardUri(
                                    context = context,
                                    displayName = displayName,
                                    initials = initials,
                                    handle = handle,
                                    levelNumber = levelNumber,
                                    levelTitle = levelTitle,
                                    sparks = sparks,
                                )
                            }
                            creatingImage = false
                            if (uri != null) {
                                val intent = Intent(Intent.ACTION_SEND).apply {
                                    type = "image/png"
                                    putExtra(Intent.EXTRA_STREAM, uri)
                                    putExtra(Intent.EXTRA_TEXT, shareMessage)
                                    addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                                }
                                context.startActivity(Intent.createChooser(intent, "Share profile card"))
                            }
                        }
                    },
                )

                ShareSheetActionCircle(
                    icon = Icons.Filled.Share,
                    label = "Share via...",
                    circleColor = Color(0xFFE0F2FE),
                    iconTint = Color(0xFF0369A1),
                    onClick = {
                        val intent = Intent(Intent.ACTION_SEND).apply {
                            type = "text/plain"
                            putExtra(Intent.EXTRA_TEXT, shareMessage)
                        }
                        context.startActivity(Intent.createChooser(intent, "Share profile"))
                    },
                )
            }
        }
    }
}

@Composable
private fun ShareSheetActionCircle(
    icon: ImageVector,
    label: String,
    circleColor: Color,
    iconTint: Color,
    loading: Boolean = false,
    onClick: () -> Unit,
) {
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(6.dp),
        modifier = Modifier
            .clip(RoundedCornerShape(12.dp))
            .clickable(onClick = onClick)
            .padding(horizontal = 12.dp, vertical = 4.dp),
    ) {
        Box(
            modifier = Modifier
                .size(52.dp)
                .clip(CircleShape)
                .background(circleColor),
            contentAlignment = Alignment.Center,
        ) {
            if (loading) {
                CircularProgressIndicator(
                    modifier = Modifier.size(20.dp),
                    strokeWidth = 2.dp,
                    color = iconTint,
                )
            } else {
                Icon(
                    imageVector = icon,
                    contentDescription = label,
                    tint = iconTint,
                    modifier = Modifier.size(22.dp),
                )
            }
        }
        Text(
            text = label,
            fontSize = 12.sp,
            fontWeight = FontWeight.Medium,
            color = Color(0xFF334155),
        )
    }
}

private fun createProfileShareCardUri(
    context: Context,
    displayName: String,
    initials: String,
    handle: String?,
    levelNumber: Int,
    levelTitle: String,
    sparks: Int,
): android.net.Uri? = runCatching {
    val width = 960
    val height = 560
    val bitmap = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888)
    val canvas = Canvas(bitmap)

    // Teal gradient background
    val bgPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        shader = LinearGradient(
            0f,
            0f,
            width.toFloat(),
            height.toFloat(),
            intArrayOf(0xFF0B6986.toInt(), 0xFF084C63.toInt()),
            null,
            Shader.TileMode.CLAMP,
        )
    }
    canvas.drawRoundRect(RectF(0f, 0f, width.toFloat(), height.toFloat()), 42f, 42f, bgPaint)

    // Glass inner card
    val cardPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = 0x22FFFFFF
    }
    canvas.drawRoundRect(RectF(48f, 48f, width - 48f, height - 48f), 32f, 32f, cardPaint)

    // Avatar circle
    val avatarPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = 0x33FFFFFF
    }
    canvas.drawCircle(width / 2f, 155f, 64f, avatarPaint)

    val initialsPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = android.graphics.Color.WHITE
        textSize = 44f
        typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
        textAlign = Paint.Align.CENTER
    }
    canvas.drawText(initials.ifBlank { "V" }, width / 2f, 170f, initialsPaint)

    // Display name
    val namePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = android.graphics.Color.WHITE
        textSize = 46f
        typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
        textAlign = Paint.Align.CENTER
    }
    canvas.drawText(displayName, width / 2f, 275f, namePaint)

    // Handle + Level
    val subPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = 0xFFE2E8F0.toInt()
        textSize = 26f
        textAlign = Paint.Align.CENTER
    }
    val line2 = buildList {
        handle?.let { add("@$it") }
        add("Lv $levelNumber · $levelTitle")
        add("$sparks SP")
    }.joinToString("  ·  ")
    canvas.drawText(line2, width / 2f, 330f, subPaint)

    // Footer brand
    val brandPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = 0xCCFBBF24.toInt()
        textSize = 24f
        typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
        textAlign = Paint.Align.CENTER
    }
    canvas.drawText("Verner · NEB Class 11 & 12", width / 2f, 455f, brandPaint)

    val dir = File(context.cacheDir, "images").apply { mkdirs() }
    val outFile = File(dir, "verner_profile_card.png")
    FileOutputStream(outFile).use { stream ->
        bitmap.compress(Bitmap.CompressFormat.PNG, 100, stream)
    }
    bitmap.recycle()

    FileProvider.getUriForFile(context, "${context.packageName}.fileprovider", outFile)
}.getOrNull()
