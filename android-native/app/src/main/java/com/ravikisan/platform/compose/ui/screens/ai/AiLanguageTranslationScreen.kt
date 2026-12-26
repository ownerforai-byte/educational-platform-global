package com.ravikisan.platform.compose.ui.screens.ai

import android.content.Intent
import android.speech.tts.TextToSpeech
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
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowLeft
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowRight
import androidx.compose.material.icons.automirrored.filled.VolumeUp
import androidx.compose.material.icons.filled.Bookmark
import androidx.compose.material.icons.filled.BookmarkBorder
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.ContentCopy
import androidx.compose.material.icons.filled.ContentPaste
import androidx.compose.material.icons.filled.KeyboardArrowDown
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Share
import androidx.compose.material.icons.filled.SwapHoriz
import androidx.compose.material.icons.filled.Translate
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import com.ravikisan.platform.compose.data.repository.AiToolRequest
import com.ravikisan.platform.compose.data.repository.AiChatRepository
import com.ravikisan.platform.compose.navigation.Routes
import dagger.hilt.android.lifecycle.HiltViewModel
import java.util.Locale
import javax.inject.Inject
import kotlinx.coroutines.launch

private val TransGold = Color(0xFFB48A1E)
private val TransGoldSoft = Color(0xFFFDF8EE)
private val TransGoldBorder = Color(0xFFE7D6A8)
private val TransTeal = Color(0xFF0B6B8A)

private data class LanguageOption(
    val name: String,
    val localeTag: String,
)

private val SOURCE_LANGUAGES = listOf(
    LanguageOption("Auto-detect", "en"),
    LanguageOption("English", "en"),
    LanguageOption("Nepali", "ne-NP"),
    LanguageOption("Hindi", "hi-IN"),
    LanguageOption("Spanish", "es-ES"),
    LanguageOption("French", "fr-FR"),
    LanguageOption("German", "de-DE"),
    LanguageOption("Portuguese", "pt-PT"),
    LanguageOption("Arabic", "ar-SA"),
    LanguageOption("Chinese (Simplified)", "zh-CN"),
    LanguageOption("Japanese", "ja-JP"),
    LanguageOption("Korean", "ko-KR"),
    LanguageOption("Russian", "ru-RU"),
    LanguageOption("Italian", "it-IT"),
    LanguageOption("Turkish", "tr-TR"),
    LanguageOption("Bengali", "bn-IN"),
    LanguageOption("Urdu", "ur-PK"),
    LanguageOption("Malay", "ms-MY"),
    LanguageOption("Thai", "th-TH"),
    LanguageOption("Vietnamese", "vi-VN"),
)

private val TARGET_LANGUAGES = SOURCE_LANGUAGES.filterNot { it.name == "Auto-detect" }

private data class TranslationResult(
    val translatedText: String,
    val pronunciation: String,
    val targetLanguage: String,
    val targetLocaleTag: String,
    val saved: Boolean = false,
)

@HiltViewModel
class AiLanguageTranslationViewModel @Inject constructor(
    private val repository: AiChatRepository,
) : ViewModel() {
    suspend fun translate(
        text: String,
        fromLanguage: String,
        toLanguage: String,
        variantIndex: Int,
    ): Result<Pair<String, String>> {
        val prompt = buildString {
            append("Translate the following text ")
            if (fromLanguage == "Auto-detect") {
                append("(auto-detecting the source language) ")
            } else {
                append("from $fromLanguage ")
            }
            append("into $toLanguage.\n")
            if (variantIndex > 0) {
                append("Provide a natural alternative translation/phrasing (variation #${variantIndex + 1}).\n")
            }
            append("Return ONLY two labelled lines in this exact format:\n")
            append("TRANSLATION: <translated text>\n")
            append("PRONUNCIATION: <clear phonetic/romanized pronunciation for a learner>\n\n")
            append("Text:\n$text")
        }
        return repository.send(
            AiToolRequest(
                message = prompt,
                mode = "language-translation",
            ),
        ).map { dto ->
            parseTranslationResponse(dto.reply)
        }
    }
}

private fun parseTranslationResponse(raw: String): Pair<String, String> {
    val lines = raw.lines().map { it.trim() }.filter { it.isNotEmpty() }
    var translation = ""
    var pronunciation = ""
    for (line in lines) {
        when {
            line.startsWith("TRANSLATION:", ignoreCase = true) -> {
                translation = line.substringAfter(":").trim()
            }
            line.startsWith("PRONUNCIATION:", ignoreCase = true) -> {
                pronunciation = line.substringAfter(":").trim()
            }
            translation.isEmpty() -> {
                translation = line
            }
            pronunciation.isEmpty() -> {
                pronunciation = line
            }
        }
    }
    return translation.ifBlank { raw.trim() } to pronunciation
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AiLanguageTranslationScreen(
    onNavigate: (String) -> Unit,
    viewModel: AiLanguageTranslationViewModel = hiltViewModel(),
) {
    val context = LocalContext.current
    val clipboard = LocalClipboardManager.current
    val scope = rememberCoroutineScope()

    var fromLang by rememberSaveable { mutableStateOf("Auto-detect") }
    var toLang by rememberSaveable { mutableStateOf("Nepali") }
    var inputText by rememberSaveable { mutableStateOf("") }
    var pickerMode by remember { mutableStateOf<String?>(null) } // "from" or "to"
    var langSearch by remember { mutableStateOf("") }

    var loading by remember { mutableStateOf(false) }
    var errorMsg by remember { mutableStateOf<String?>(null) }
    val results = remember { mutableStateListOf<TranslationResult>() }
    var currentIndex by remember { mutableIntStateOf(0) }
    var isSpeaking by remember { mutableStateOf(false) }

    // Android TextToSpeech for pronunciation playback
    var ttsReady by remember { mutableStateOf(false) }
    val tts = remember(context) {
        var engine: TextToSpeech? = null
        engine = TextToSpeech(context) { status ->
            ttsReady = status == TextToSpeech.SUCCESS
        }
        engine
    }
    DisposableEffect(tts) {
        onDispose {
            tts.stop()
            tts.shutdown()
        }
    }

    fun speakPronunciation(result: TranslationResult) {
        if (!ttsReady) return
        val locale = Locale.forLanguageTag(result.targetLocaleTag)
        val availability = tts.setLanguage(locale)
        val textToSpeak = if (availability == TextToSpeech.LANG_MISSING_DATA ||
            availability == TextToSpeech.LANG_NOT_SUPPORTED
        ) {
            tts.setLanguage(Locale.ENGLISH)
            result.pronunciation.ifBlank { result.translatedText }
        } else {
            result.translatedText
        }
        isSpeaking = true
        tts.speak(textToSpeak, TextToSpeech.QUEUE_FLUSH, null, "trans_pronunciation")
    }

    fun runTranslate(isRegenerate: Boolean) {
        val trimmed = inputText.trim()
        if (trimmed.isEmpty() || loading) return
        com.ravikisan.platform.compose.ui.components.ads.TieredAdGate.runWithAdGate(
            context = context,
        ) {
            loading = true
            errorMsg = null
            val variant = if (isRegenerate) results.size else 0
            scope.launch {
                val res = viewModel.translate(trimmed, fromLang, toLang, variant)
                loading = false
                res.onSuccess { (translated, pron) ->
                    val localeTag = TARGET_LANGUAGES.firstOrNull { it.name == toLang }?.localeTag ?: "en"
                    results.add(
                        TranslationResult(
                            translatedText = translated,
                            pronunciation = pron,
                            targetLanguage = toLang,
                            targetLocaleTag = localeTag,
                        ),
                    )
                    currentIndex = results.lastIndex
                }.onFailure { err ->
                    errorMsg = err.message ?: "Translation failed. Please try again."
                }
            }
        }
    }

    if (pickerMode != null) {
        val isFrom = pickerMode == "from"
        val options = if (isFrom) SOURCE_LANGUAGES else TARGET_LANGUAGES
        val selectedName = if (isFrom) fromLang else toLang
        val filtered = remember(langSearch, options) {
            val q = langSearch.trim().lowercase()
            if (q.isEmpty()) options else options.filter { it.name.lowercase().contains(q) }
        }
        val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
        ModalBottomSheet(
            onDismissRequest = {
                pickerMode = null
                langSearch = ""
            },
            sheetState = sheetState,
            containerColor = Color.White,
            shape = RoundedCornerShape(topStart = 24.dp, topEnd = 24.dp),
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp, vertical = 8.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                OutlinedTextField(
                    value = langSearch,
                    onValueChange = { langSearch = it },
                    placeholder = {
                        Text(
                            if (isFrom) "Search source language..." else "Search target language...",
                            fontSize = 13.sp,
                        )
                    },
                    leadingIcon = { Icon(Icons.Filled.Search, contentDescription = null) },
                    singleLine = true,
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier.fillMaxWidth(),
                )
                LazyColumn(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(360.dp),
                ) {
                    items(filtered, key = { it.name }) { lang ->
                        val active = lang.name == selectedName
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable {
                                    if (isFrom) fromLang = lang.name else toLang = lang.name
                                    pickerMode = null
                                    langSearch = ""
                                }
                                .padding(horizontal = 8.dp, vertical = 13.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Text(
                                lang.name,
                                modifier = Modifier.weight(1f),
                                fontSize = 15.sp,
                                fontWeight = if (active) FontWeight.Bold else FontWeight.Normal,
                                color = if (active) TransGold else Color(0xFF111827),
                            )
                            if (active) {
                                Icon(
                                    Icons.Filled.Check,
                                    contentDescription = "Selected",
                                    tint = TransGold,
                                    modifier = Modifier.size(18.dp),
                                )
                            }
                        }
                    }
                }
            }
        }
    }

    val wordCount = remember(inputText) {
        val t = inputText.trim()
        if (t.isEmpty()) 0 else t.split(Regex("\\s+")).size
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFF6F8FA)),
    ) {
        // Warm gold header
        Surface(color = TransGold) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .statusBarsPadding()
                    .padding(horizontal = 8.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                IconButton(onClick = { onNavigate(Routes.AI_TOOLS) }) {
                    Icon(
                        Icons.AutoMirrored.Filled.ArrowBack,
                        contentDescription = "Back",
                        tint = Color.White,
                    )
                }
                Column(
                    modifier = Modifier.weight(1f),
                    horizontalAlignment = Alignment.CenterHorizontally,
                ) {
                    Text(
                        "Language Translation",
                        color = Color.White,
                        fontSize = 17.sp,
                        fontWeight = FontWeight.Bold,
                    )
                    Text(
                        "Translate text between multiple languages instantly",
                        color = Color.White.copy(alpha = 0.88f),
                        fontSize = 11.sp,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                    )
                }
                IconButton(onClick = { onNavigate(Routes.AI_TOOLS) }) {
                    Icon(
                        Icons.Filled.Close,
                        contentDescription = "Close",
                        tint = Color.White,
                    )
                }
            }
        }

        Column(
            modifier = Modifier
                .fillMaxSize()
                .verticalScroll(rememberScrollState())
                .padding(14.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            // From <-> To selector row
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                Surface(
                    shape = RoundedCornerShape(14.dp),
                    color = TransGoldSoft,
                    border = BorderStroke(1.dp, TransGoldBorder),
                    modifier = Modifier
                        .weight(1f)
                        .clickable { pickerMode = "from" },
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 10.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Column(Modifier.weight(1f)) {
                            Text("From", fontSize = 11.sp, color = Color(0xFF6B7280))
                            Text(
                                fromLang,
                                fontSize = 14.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color(0xFF111827),
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                            )
                        }
                        Icon(
                            Icons.Filled.KeyboardArrowDown,
                            contentDescription = null,
                            tint = Color(0xFF4B5563),
                        )
                    }
                }

                IconButton(
                    onClick = {
                        if (fromLang != "Auto-detect") {
                            val prevFrom = fromLang
                            fromLang = toLang
                            toLang = prevFrom
                        }
                    },
                    modifier = Modifier.size(34.dp),
                ) {
                    Icon(
                        Icons.Filled.SwapHoriz,
                        contentDescription = "Swap languages",
                        tint = TransGold,
                    )
                }

                Surface(
                    shape = RoundedCornerShape(14.dp),
                    color = TransGoldSoft,
                    border = BorderStroke(1.dp, TransGoldBorder),
                    modifier = Modifier
                        .weight(1f)
                        .clickable { pickerMode = "to" },
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 10.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Column(Modifier.weight(1f)) {
                            Text("To", fontSize = 11.sp, color = Color(0xFF6B7280))
                            Text(
                                toLang,
                                fontSize = 14.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color(0xFF111827),
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                            )
                        }
                        Icon(
                            Icons.Filled.KeyboardArrowDown,
                            contentDescription = null,
                            tint = Color(0xFF4B5563),
                        )
                    }
                }
            }

            // Text to Translate Card
            Surface(
                shape = RoundedCornerShape(18.dp),
                color = Color.White,
                border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(14.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Icon(
                            Icons.Filled.Translate,
                            contentDescription = null,
                            tint = TransGold,
                            modifier = Modifier.size(18.dp),
                        )
                        Spacer(Modifier.width(6.dp))
                        Text(
                            "Text to Translate",
                            modifier = Modifier.weight(1f),
                            fontSize = 15.sp,
                            fontWeight = FontWeight.Bold,
                            color = TransGold,
                        )
                        Surface(
                            shape = RoundedCornerShape(8.dp),
                            color = TransGoldSoft,
                            modifier = Modifier.clickable {
                                val clip = clipboard.getText()?.text
                                if (!clip.isNullOrBlank()) {
                                    inputText = clip
                                }
                            },
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(4.dp),
                            ) {
                                Icon(
                                    Icons.Filled.ContentPaste,
                                    contentDescription = "Paste",
                                    tint = TransGold,
                                    modifier = Modifier.size(13.dp),
                                )
                                Text("Paste", fontSize = 11.sp, fontWeight = FontWeight.SemiBold, color = TransGold)
                            }
                        }
                        Spacer(Modifier.width(6.dp))
                        Surface(
                            shape = RoundedCornerShape(8.dp),
                            color = TransGoldSoft,
                        ) {
                            Text(
                                "$wordCount words",
                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                                fontSize = 11.sp,
                                fontWeight = FontWeight.SemiBold,
                                color = TransGold,
                            )
                        }
                    }

                    OutlinedTextField(
                        value = inputText,
                        onValueChange = { inputText = it },
                        placeholder = { Text("Enter text to translate...", fontSize = 14.sp) },
                        minLines = 4,
                        maxLines = 8,
                        shape = RoundedCornerShape(14.dp),
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedBorderColor = TransGold,
                            unfocusedBorderColor = Color(0xFFD1D5DB),
                            focusedContainerColor = Color(0xFFFAFAFA),
                            unfocusedContainerColor = Color(0xFFFAFAFA),
                        ),
                        modifier = Modifier.fillMaxWidth(),
                    )
                }
            }

            // Translate CTA
            Button(
                onClick = { runTranslate(isRegenerate = false) },
                enabled = inputText.isNotBlank() && !loading,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(48.dp),
                shape = RoundedCornerShape(14.dp),
                colors = ButtonDefaults.buttonColors(
                    containerColor = TransTeal,
                    disabledContainerColor = Color(0xFFE5E7EB),
                ),
            ) {
                if (loading) {
                    CircularProgressIndicator(
                        color = Color.White,
                        strokeWidth = 2.dp,
                        modifier = Modifier.size(18.dp),
                    )
                    Spacer(Modifier.width(8.dp))
                    Text("Translating...", fontSize = 14.sp, fontWeight = FontWeight.Bold, color = Color.White)
                } else {
                    Icon(Icons.Filled.Translate, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(Modifier.width(8.dp))
                    Text("Translate", fontSize = 15.sp, fontWeight = FontWeight.Bold)
                }
            }

            errorMsg?.let { err ->
                Surface(
                    shape = RoundedCornerShape(12.dp),
                    color = Color(0xFFFEE2E2),
                    border = BorderStroke(1.dp, Color(0xFFFCA5A5)),
                ) {
                    Text(
                        err,
                        modifier = Modifier.fillMaxWidth().padding(12.dp),
                        fontSize = 12.sp,
                        color = Color(0xFFB91C1C),
                    )
                }
            }

            // Translation Result Card (with Pronunciation + Sound button + per-click result pagination)
            val activeResult = results.getOrNull(currentIndex)
            if (activeResult != null) {
                val resWords = remember(activeResult.translatedText) {
                    val t = activeResult.translatedText.trim()
                    if (t.isEmpty()) 0 else t.split(Regex("\\s+")).size
                }
                Surface(
                    shape = RoundedCornerShape(18.dp),
                    color = Color.White,
                    border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
                ) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(14.dp),
                        verticalArrangement = Arrangement.spacedBy(12.dp),
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Icon(
                                Icons.Filled.Translate,
                                contentDescription = null,
                                tint = TransGold,
                                modifier = Modifier.size(18.dp),
                            )
                            Spacer(Modifier.width(6.dp))
                            Text(
                                "Translation",
                                modifier = Modifier.weight(1f),
                                fontSize = 15.sp,
                                fontWeight = FontWeight.Bold,
                                color = TransGold,
                            )

                            // Copy
                            Surface(
                                shape = CircleShape,
                                border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
                                color = Color.White,
                                modifier = Modifier
                                    .size(34.dp)
                                    .clickable {
                                        val copyText = buildString {
                                            append(activeResult.translatedText)
                                            if (activeResult.pronunciation.isNotBlank()) {
                                                append("\nPronunciation: ${activeResult.pronunciation}")
                                            }
                                        }
                                        clipboard.setText(AnnotatedString(copyText))
                                    },
                            ) {
                                Box(contentAlignment = Alignment.Center) {
                                    Icon(Icons.Filled.ContentCopy, contentDescription = "Copy", modifier = Modifier.size(16.dp), tint = Color(0xFF374151))
                                }
                            }
                            Spacer(Modifier.width(6.dp))
                            // Share
                            Surface(
                                shape = CircleShape,
                                border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
                                color = Color.White,
                                modifier = Modifier
                                    .size(34.dp)
                                    .clickable {
                                        val intent = Intent(Intent.ACTION_SEND).apply {
                                            type = "text/plain"
                                            putExtra(Intent.EXTRA_TEXT, activeResult.translatedText)
                                        }
                                        context.startActivity(Intent.createChooser(intent, "Share translation"))
                                    },
                            ) {
                                Box(contentAlignment = Alignment.Center) {
                                    Icon(Icons.Filled.Share, contentDescription = "Share", modifier = Modifier.size(16.dp), tint = Color(0xFF374151))
                                }
                            }
                            Spacer(Modifier.width(6.dp))
                            // Regenerate (adds new result click)
                            Surface(
                                shape = CircleShape,
                                border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
                                color = Color.White,
                                modifier = Modifier
                                    .size(34.dp)
                                    .clickable { runTranslate(isRegenerate = true) },
                            ) {
                                Box(contentAlignment = Alignment.Center) {
                                    Icon(Icons.Filled.Refresh, contentDescription = "Translate again", modifier = Modifier.size(16.dp), tint = Color(0xFF374151))
                                }
                            }
                            Spacer(Modifier.width(6.dp))
                            // Bookmark toggle
                            Surface(
                                shape = CircleShape,
                                border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
                                color = Color.White,
                                modifier = Modifier
                                    .size(34.dp)
                                    .clickable {
                                        val nextSaved = com.ravikisan.platform.compose.data.local.BookmarkStore.toggle(
                                            context = context,
                                            id = "trans_${activeResult.translatedText.hashCode()}",
                                            title = activeResult.translatedText.take(80),
                                            subtitle = "$fromLang → ${activeResult.targetLanguage} · ${inputText.take(60)}",
                                            href = "",
                                            kind = "translation",
                                        )
                                        results[currentIndex] = activeResult.copy(saved = nextSaved)
                                    },
                            ) {
                                Box(contentAlignment = Alignment.Center) {
                                    Icon(
                                        if (activeResult.saved) Icons.Filled.Bookmark else Icons.Filled.BookmarkBorder,
                                        contentDescription = "Save",
                                        modifier = Modifier.size(16.dp),
                                        tint = if (activeResult.saved) TransGold else Color(0xFF374151),
                                    )
                                }
                            }
                        }

                        // Translated text + Pronunciation + Sound button
                        Surface(
                            shape = RoundedCornerShape(14.dp),
                            color = TransGoldSoft,
                            border = BorderStroke(1.dp, TransGoldBorder),
                        ) {
                            Column(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(14.dp),
                                verticalArrangement = Arrangement.spacedBy(10.dp),
                            ) {
                                Text(
                                    activeResult.translatedText,
                                    fontSize = 17.sp,
                                    fontWeight = FontWeight.Medium,
                                    color = Color(0xFF111827),
                                )

                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                                ) {
                                    Column(Modifier.weight(1f)) {
                                        Text(
                                            "Pronunciation",
                                            fontSize = 11.sp,
                                            fontWeight = FontWeight.SemiBold,
                                            color = TransGold,
                                        )
                                        Text(
                                            activeResult.pronunciation.ifBlank { activeResult.translatedText },
                                            fontSize = 13.sp,
                                            fontStyle = FontStyle.Italic,
                                            color = Color(0xFF4B5563),
                                        )
                                    }
                                    Surface(
                                        shape = CircleShape,
                                        color = TransTeal,
                                        modifier = Modifier
                                            .size(36.dp)
                                            .clip(CircleShape)
                                            .clickable { speakPronunciation(activeResult) },
                                    ) {
                                        Box(contentAlignment = Alignment.Center) {
                                            Icon(
                                                Icons.AutoMirrored.Filled.VolumeUp,
                                                contentDescription = "Listen to pronunciation",
                                                tint = Color.White,
                                                modifier = Modifier.size(18.dp),
                                            )
                                        }
                                    }
                                }
                            }
                        }

                        Text(
                            "$resWords words  ·  ~1 min read",
                            fontSize = 12.sp,
                            color = Color(0xFF6B7280),
                        )
                    }
                }

                // Result X of Y pagination bar (tracks every click)
                if (results.size > 1) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 4.dp, vertical = 2.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        TextButton(
                            onClick = { if (currentIndex > 0) currentIndex-- },
                            enabled = currentIndex > 0,
                        ) {
                            Icon(Icons.AutoMirrored.Filled.KeyboardArrowLeft, contentDescription = null, modifier = Modifier.size(18.dp))
                            Text("Previous", fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                        }
                        Text(
                            "Result ${currentIndex + 1} of ${results.size}",
                            fontSize = 13.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = Color(0xFF374151),
                        )
                        TextButton(
                            onClick = { if (currentIndex < results.lastIndex) currentIndex++ },
                            enabled = currentIndex < results.lastIndex,
                        ) {
                            Text("Next", fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                            Icon(Icons.AutoMirrored.Filled.KeyboardArrowRight, contentDescription = null, modifier = Modifier.size(18.dp))
                        }
                    }
                }
            }
        }
    }
}
