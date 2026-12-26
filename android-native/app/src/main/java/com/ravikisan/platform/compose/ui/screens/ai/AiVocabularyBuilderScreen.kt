package com.ravikisan.platform.compose.ui.screens.ai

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
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.MenuBook
import androidx.compose.material.icons.filled.ContentPaste
import androidx.compose.material.icons.filled.DownloadDone
import androidx.compose.material.icons.filled.ExpandLess
import androidx.compose.material.icons.filled.ExpandMore
import androidx.compose.material.icons.filled.Translate
import androidx.compose.material.icons.filled.Tune
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import com.ravikisan.platform.compose.data.repository.AiToolRequest
import com.ravikisan.platform.compose.data.repository.AiChatRepository
import com.ravikisan.platform.compose.navigation.Routes
import dagger.hilt.android.lifecycle.HiltViewModel
import javax.inject.Inject
import kotlinx.coroutines.launch

@HiltViewModel
class AiVocabularyBuilderViewModel @Inject constructor(
    private val repository: AiChatRepository,
) : ViewModel() {
    suspend fun buildVocabulary(
        content: String,
        level: String,
        includeNepali: Boolean,
    ): Result<String> {
        val prompt = buildString {
            append("Extract and explain 10-15 key vocabulary words or technical terms at the $level student level. ")
            if (includeNepali) {
                append("For every word, include its phonetic pronunciation, Nepali meaning (à¤¨à¥‡à¤ªà¤¾à¤²à¥€ à¤…à¤°à¥à¤¥), part of speech, clear English definition, and an example sentence.\n\n")
            } else {
                append("For every word, include part of speech, clear English definition, synonyms, and an example sentence.\n\n")
            }
            append("Text or Topic:\n").append(content)
        }
        return repository.send(
            AiToolRequest(
                message = prompt,
                mode = "vocabulary-builder",
            ),
        ).map { it.reply }
    }
}

@Composable
fun AiVocabularyBuilderScreen(
    onNavigate: (String) -> Unit,
    viewModel: AiVocabularyBuilderViewModel = hiltViewModel(),
) {
    val clipboard = LocalClipboardManager.current
    val context = androidx.compose.ui.platform.LocalContext.current
    val scope = rememberCoroutineScope()
    var content by rememberSaveable { mutableStateOf("") }
    var includeNepali by rememberSaveable { mutableStateOf(true) }
    var level by rememberSaveable { mutableStateOf("Intermediate") }
    var customizeOpen by rememberSaveable { mutableStateOf(false) }
    var levelMenuOpen by remember { mutableStateOf(false) }
    var chaptersOpen by rememberSaveable { mutableStateOf(false) }
    var downloadsOpen by rememberSaveable { mutableStateOf(false) }
    var loading by rememberSaveable { mutableStateOf(false) }
    var resultText by rememberSaveable { mutableStateOf<String?>(null) }
    var errorMsg by rememberSaveable { mutableStateOf<String?>(null) }

    val emerald = Color(0xFF059669)
    val emeraldSoft = Color(0xFFECFDF5)
    val emeraldBorder = Color(0xFF6EE7B7)

    if (chaptersOpen) {
        PickAppChapterSheet(
            onDismiss = { chaptersOpen = false },
            onSelectChapter = { _, _, title ->
                content = title
                chaptersOpen = false
            },
        )
    }

    if (downloadsOpen) {
        ImportDownloadsSheet(
            onDismiss = { downloadsOpen = false },
            onSelectSource = { title ->
                content = title
                downloadsOpen = false
            },
            onOpenDownloads = { onNavigate(Routes.DOWNLOADS) },
        )
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFF4F7FA)),
    ) {
        // Emerald Green Vocabulary Builder Header
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .background(emerald)
                .statusBarsPadding()
                .padding(horizontal = 8.dp, vertical = 12.dp),
        ) {
            IconButton(
                onClick = { onNavigate(Routes.AI_TOOLS) },
                modifier = Modifier.align(Alignment.CenterStart),
            ) {
                Icon(
                    imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                    contentDescription = "Back",
                    tint = Color.White,
                )
            }
            Column(
                modifier = Modifier.align(Alignment.Center),
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                Text(
                    text = "Vocabulary Builder",
                    style = MaterialTheme.typography.titleMedium.copy(fontSize = 16.sp),
                    fontWeight = FontWeight.Bold,
                    color = Color.White,
                )
                Text(
                    text = "Extract and learn key words from any text",
                    style = MaterialTheme.typography.labelSmall.copy(fontSize = 11.5.sp),
                    color = Color.White.copy(alpha = 0.90f),
                )
            }
        }

        Column(
            modifier = Modifier
                .weight(1f)
                .verticalScroll(rememberScrollState())
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Surface(
                shape = RoundedCornerShape(18.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                modifier = Modifier.fillMaxWidth(),
            ) {
                Column(
                    modifier = Modifier.padding(14.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        Text(
                            text = "Tá´›",
                            style = MaterialTheme.typography.labelLarge,
                            fontWeight = FontWeight.ExtraBold,
                            color = emerald,
                        )
                        Text(
                            text = "Text or Topic",
                            style = MaterialTheme.typography.titleSmall.copy(fontSize = 14.sp),
                            fontWeight = FontWeight.Bold,
                            color = emerald,
                            modifier = Modifier.weight(1f),
                        )
                        Surface(
                            onClick = {
                                val pasted = clipboard.getText()?.text?.trim().orEmpty()
                                if (pasted.isNotEmpty()) content = pasted
                            },
                            shape = RoundedCornerShape(10.dp),
                            color = emeraldSoft,
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 9.dp, vertical = 5.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(4.dp),
                            ) {
                                Icon(
                                    imageVector = Icons.Filled.ContentPaste,
                                    contentDescription = "Paste",
                                    tint = emerald,
                                    modifier = Modifier.size(13.dp),
                                )
                                Text(
                                    text = "Paste",
                                    style = MaterialTheme.typography.labelSmall.copy(fontSize = 11.sp),
                                    fontWeight = FontWeight.SemiBold,
                                    color = emerald,
                                )
                            }
                        }
                    }

                    OutlinedTextField(
                        value = content,
                        onValueChange = { content = it },
                        placeholder = {
                            Text(
                                "Content",
                                style = MaterialTheme.typography.bodyMedium.copy(fontSize = 13.5.sp),
                            )
                        },
                        minLines = 4,
                        shape = RoundedCornerShape(14.dp),
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedBorderColor = emerald,
                            unfocusedBorderColor = emeraldBorder,
                        ),
                        modifier = Modifier.fillMaxWidth(),
                    )

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                    ) {
                        Surface(
                            onClick = { chaptersOpen = true },
                            shape = RoundedCornerShape(12.dp),
                            color = emeraldSoft,
                            border = BorderStroke(1.dp, emeraldBorder),
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 12.dp, vertical = 9.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(6.dp),
                            ) {
                                Icon(
                                    imageVector = Icons.AutoMirrored.Filled.MenuBook,
                                    contentDescription = null,
                                    tint = emerald,
                                    modifier = Modifier.size(15.dp),
                                )
                                Text(
                                    text = "Pick App Chapter",
                                    style = MaterialTheme.typography.labelMedium.copy(fontSize = 12.sp),
                                    fontWeight = FontWeight.SemiBold,
                                    color = emerald,
                                )
                            }
                        }
                        Surface(
                            onClick = { downloadsOpen = true },
                            shape = RoundedCornerShape(12.dp),
                            color = MaterialTheme.colorScheme.surface,
                            border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 12.dp, vertical = 9.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(6.dp),
                            ) {
                                Icon(
                                    imageVector = Icons.Filled.DownloadDone,
                                    contentDescription = null,
                                    tint = emerald,
                                    modifier = Modifier.size(15.dp),
                                )
                                Text(
                                    text = "Downloads",
                                    style = MaterialTheme.typography.labelMedium.copy(fontSize = 12.sp),
                                    fontWeight = FontWeight.SemiBold,
                                    color = emerald,
                                )
                            }
                        }
                    }

                    Surface(
                        onClick = { includeNepali = !includeNepali },
                        shape = RoundedCornerShape(10.dp),
                        color = if (includeNepali) emerald else Color(0xFFF1F5F9),
                        border = BorderStroke(1.dp, if (includeNepali) emerald else Color(0xFFCBD5E1)),
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(6.dp),
                        ) {
                            Icon(
                                imageVector = Icons.Filled.Translate,
                                contentDescription = null,
                                tint = if (includeNepali) Color.White else emerald,
                                modifier = Modifier.size(15.dp),
                            )
                            Text(
                                text = "Nepali + Pronunciation",
                                style = MaterialTheme.typography.labelMedium.copy(fontSize = 12.sp),
                                fontWeight = FontWeight.SemiBold,
                                color = if (includeNepali) Color.White else emerald,
                            )
                        }
                    }
                }
            }

            // Expandable Level selector card
            Surface(
                shape = RoundedCornerShape(16.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                modifier = Modifier.fillMaxWidth(),
            ) {
                Column(
                    modifier = Modifier.padding(14.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable { customizeOpen = !customizeOpen },
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        Icon(
                            imageVector = Icons.Filled.Tune,
                            contentDescription = null,
                            tint = emerald,
                            modifier = Modifier.size(16.dp),
                        )
                        Text(
                            text = "Level: $level",
                            style = MaterialTheme.typography.bodyMedium.copy(fontSize = 13.sp),
                            fontWeight = FontWeight.SemiBold,
                            color = Color(0xFF0F172A),
                            modifier = Modifier.weight(1f),
                        )
                        Text(
                            text = if (customizeOpen) "Hide" else "Customize",
                            style = MaterialTheme.typography.labelMedium.copy(fontSize = 12.sp),
                            fontWeight = FontWeight.SemiBold,
                            color = emerald,
                        )
                        Icon(
                            imageVector = if (customizeOpen) Icons.Filled.ExpandLess else Icons.Filled.ExpandMore,
                            contentDescription = null,
                            tint = emerald,
                            modifier = Modifier.size(18.dp),
                        )
                    }

                    if (customizeOpen) {
                        Text(
                            text = "Student Level",
                            style = MaterialTheme.typography.labelSmall.copy(fontSize = 11.5.sp),
                            color = Color(0xFF475569),
                        )
                        Box(modifier = Modifier.fillMaxWidth()) {
                            Surface(
                                onClick = { levelMenuOpen = true },
                                shape = RoundedCornerShape(12.dp),
                                color = MaterialTheme.colorScheme.surface,
                                border = BorderStroke(1.5.dp, Color(0xFF0B6B8A)),
                                modifier = Modifier.fillMaxWidth(),
                            ) {
                                Row(
                                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 12.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                ) {
                                    Text(
                                        text = level,
                                        style = MaterialTheme.typography.bodyMedium.copy(fontSize = 13.sp),
                                        color = Color(0xFF0F172A),
                                    )
                                    Icon(
                                        imageVector = Icons.Filled.ExpandMore,
                                        contentDescription = null,
                                        tint = Color(0xFF475569),
                                        modifier = Modifier.size(18.dp),
                                    )
                                }
                            }
                            DropdownMenu(
                                expanded = levelMenuOpen,
                                onDismissRequest = { levelMenuOpen = false },
                            ) {
                                listOf("Beginner", "Intermediate", "Advanced", "Expert").forEach { item ->
                                    DropdownMenuItem(
                                        text = { Text(item, style = MaterialTheme.typography.bodyMedium) },
                                        onClick = {
                                            level = item
                                            levelMenuOpen = false
                                        },
                                    )
                                }
                            }
                        }
                    }
                }
            }

            errorMsg?.let { AiErrorState(message = it) }

            Button(
                onClick = {
                    val clean = content.trim()
                    if (clean.isEmpty() || loading) return@Button
                    com.ravikisan.platform.compose.ui.components.ads.TieredAdGate.runWithAdGate(
                        context = context,
                    ) {
                        loading = true
                        errorMsg = null
                        scope.launch {
                            viewModel.buildVocabulary(clean, level, includeNepali).fold(
                                onSuccess = {
                                    resultText = it
                                    loading = false
                                },
                                onFailure = {
                                    errorMsg = it.message ?: "Failed to build vocabulary."
                                    loading = false
                                },
                            )
                        }
                    }
                },
                enabled = !loading && content.isNotBlank(),
                shape = RoundedCornerShape(14.dp),
                colors = ButtonDefaults.buttonColors(
                    containerColor = emerald,
                    contentColor = Color.White,
                ),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(48.dp),
            ) {
                Icon(
                    imageVector = Icons.AutoMirrored.Filled.MenuBook,
                    contentDescription = null,
                    modifier = Modifier.size(17.dp),
                )
                Spacer(Modifier.size(8.dp))
                Text(
                    text = if (loading) "Building Vocabulary…" else "Build Vocabulary",
                    style = MaterialTheme.typography.labelLarge.copy(fontSize = 14.sp),
                    fontWeight = FontWeight.Bold,
                )
            }

            if (loading) {
                AiLoadingState(label = "Extracting key words & meanings…")
            }

            resultText?.let { vocab ->
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text(
                        "Vocabulary List",
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.Bold,
                    )
                    OutlinedButton(onClick = { clipboard.setText(AnnotatedString(vocab)) }) {
                        Text("Copy")
                    }
                }
                AiBriefingCard(label = "$level Vocabulary", content = vocab)
            }
        }
    }
}
