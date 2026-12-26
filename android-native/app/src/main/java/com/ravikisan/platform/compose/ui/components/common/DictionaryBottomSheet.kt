package com.ravikisan.platform.compose.ui.components.common

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.MenuBook
import androidx.compose.material.icons.filled.Bookmark
import androidx.compose.material.icons.filled.BookmarkBorder
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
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
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONArray
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder

private val DictTeal = Color(0xFF0D9488)
private val DictTealSoft = Color(0xFFCCFBF1)
private val DictContextBg = Color(0xFFF0FDFA)
private val DictExampleLight = Color(0xFF64748B)
private val DictInk = Color(0xFF0F172A)
private val DictBody = Color(0xFF1E293B)
private val DictMuted = Color(0xFF64748B)
private val DictError = Color(0xFFB91C1C)

private val SUGGESTED_WORDS = listOf("detection", "observation", "conclusion", "scattering", "evidence")

data class DictionaryDefinition(
    val definition: String,
    /** A real corpus example from the dictionary API, or null when unavailable. */
    val example: String?,
)

data class DictionaryMeaning(
    val partOfSpeech: String,
    val definitions: List<DictionaryDefinition>,
)

data class DictionaryEntry(
    val word: String,
    val phonetic: String,
    val meanings: List<DictionaryMeaning>,
)

private suspend fun fetchDictionaryEntry(rawWord: String): Result<DictionaryEntry> = withContext(Dispatchers.IO) {
    val clean = rawWord.trim().lowercase()
    if (clean.isEmpty()) return@withContext Result.failure(IllegalArgumentException("Enter a word"))
    runCatching {
        val encoded = URLEncoder.encode(clean, "UTF-8").replace("+", "%20")
        val conn = (URL("https://api.dictionaryapi.dev/api/v2/entries/en/$encoded").openConnection() as HttpURLConnection).apply {
            connectTimeout = 8000
            readTimeout = 8000
            requestMethod = "GET"
        }
        val code = conn.responseCode
        val body = (if (code in 200..299) conn.inputStream else conn.errorStream)
            ?.bufferedReader()
            ?.use { it.readText() }
            .orEmpty()
        conn.disconnect()
        if (code !in 200..299) {
            throw IllegalStateException("No definition found for \"$rawWord\".")
        }
        val arr = JSONArray(body)
        val first = arr.getJSONObject(0)
        val word = first.optString("word", clean)
        var phonetic = first.optString("phonetic").trim()
        if (phonetic.isEmpty()) {
            val phoneticsArr = first.optJSONArray("phonetics")
            if (phoneticsArr != null) {
                for (i in 0 until phoneticsArr.length()) {
                    val p = phoneticsArr.optJSONObject(i)?.optString("text")?.trim().orEmpty()
                    if (p.isNotEmpty()) {
                        phonetic = p
                        break
                    }
                }
            }
        }
        val meaningsArr = first.optJSONArray("meanings") ?: JSONArray()
        val meanings = buildList {
            for (i in 0 until meaningsArr.length()) {
                val mObj = meaningsArr.optJSONObject(i) ?: continue
                val pos = mObj.optString("partOfSpeech").trim()
                val defsArr = mObj.optJSONArray("definitions") ?: continue
                val defs = buildList {
                    for (j in 0 until defsArr.length().coerceAtMost(4)) {
                        val dObj = defsArr.optJSONObject(j) ?: continue
                        val def = dObj.optString("definition").trim()
                        if (def.isEmpty()) continue
                        // Only genuine dictionary examples; never paste the word into a template.
                        val ex = dObj.optString("example").trim().takeIf { it.isNotEmpty() }
                        add(DictionaryDefinition(definition = def, example = ex))
                    }
                }
                if (pos.isNotEmpty() && defs.isNotEmpty()) {
                    add(DictionaryMeaning(partOfSpeech = pos, definitions = defs))
                }
            }
        }
        if (meanings.isEmpty()) throw IllegalStateException("No definitions found for \"$rawWord\".")
        DictionaryEntry(word = word, phonetic = phonetic, meanings = meanings)
    }
}

/** Highlights the looked-up word inside a real example sentence. */
private fun highlightedSentence(sentence: String, word: String): AnnotatedString {
    val clean = word.trim()
    if (clean.isEmpty()) return AnnotatedString(sentence)
    val regex = Regex("\\b${Regex.escape(clean)}\\b", RegexOption.IGNORE_CASE)
    return buildAnnotatedString {
        var cursor = 0
        for (match in regex.findAll(sentence)) {
            append(sentence.substring(cursor, match.range.first))
            withStyle(SpanStyle(color = DictTeal, fontWeight = FontWeight.SemiBold)) {
                append(match.value)
            }
            cursor = match.range.last + 1
        }
        append(sentence.substring(cursor))
    }
}

@Composable
private fun ContextExampleCard(example: ContextExample, word: String) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .background(DictContextBg, RoundedCornerShape(12.dp))
            .padding(horizontal = 12.dp, vertical = 10.dp),
        verticalArrangement = Arrangement.spacedBy(5.dp),
    ) {
        Text(
            text = highlightedSentence(example.sentence, word),
            fontSize = 13.5.sp,
            lineHeight = 19.sp,
            color = DictBody,
        )
        Text(
            text = example.source,
            fontSize = 11.sp,
            fontStyle = FontStyle.Italic,
            color = DictTeal,
        )
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun DictionaryBottomSheet(
    onDismiss: () -> Unit,
    initialWord: String = "",
) {
    val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
    val context = androidx.compose.ui.platform.LocalContext.current
    val scope = rememberCoroutineScope()
    var query by rememberSaveable { mutableStateOf(initialWord) }
    var loading by remember { mutableStateOf(false) }
    var entry by remember { mutableStateOf<DictionaryEntry?>(null) }
    var errorMsg by remember { mutableStateOf<String?>(null) }
    var curated by remember { mutableStateOf<List<ContextExample>>(emptyList()) }
    var fromNotes by remember { mutableStateOf<List<ContextExample>>(emptyList()) }

    fun lookup(forcedWord: String? = null) {
        forcedWord?.let { query = it }
        val clean = query.trim()
        if (clean.isEmpty() || loading) return
        loading = true
        entry = null
        errorMsg = null
        curated = emptyList()
        fromNotes = emptyList()
        scope.launch {
            // Real usage examples load from the bundled bank first — instant and offline-safe.
            val key = clean.lowercase()
            val localCurated = DictionaryContextBank.forWord(key)
            val localNotes = withContext(Dispatchers.IO) {
                NotesExampleStore.forWord(context, key)
            }
            curated = localCurated
            fromNotes = localNotes
            fetchDictionaryEntry(clean).fold(
                onSuccess = {
                    entry = it
                    loading = false
                },
                onFailure = {
                    errorMsg = it.message ?: "Word not found."
                    loading = false
                },
            )
        }
    }

    ModalBottomSheet(
        onDismissRequest = onDismiss,
        sheetState = sheetState,
        containerColor = Color.White,
        shape = RoundedCornerShape(topStart = 24.dp, topEnd = 24.dp),
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .imePadding()
                .padding(horizontal = 18.dp, vertical = 6.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            // Search box matching screenshot
            Surface(
                shape = RoundedCornerShape(14.dp),
                color = Color(0xFFF3F6F9),
                border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                modifier = Modifier.fillMaxWidth(),
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 12.dp, vertical = 8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Icon(
                        imageVector = Icons.AutoMirrored.Filled.MenuBook,
                        contentDescription = null,
                        tint = DictTeal,
                        modifier = Modifier.size(18.dp),
                    )
                    Spacer(Modifier.width(10.dp))
                    Box(Modifier.weight(1f)) {
                        if (query.isEmpty()) {
                            Text(
                                "Search any word (e.g. set, eat)...",
                                fontSize = 14.sp,
                                color = Color(0xFF94A3B8),
                            )
                        }
                        BasicTextField(
                            value = query,
                            onValueChange = { query = it },
                            singleLine = true,
                            textStyle = TextStyle(fontSize = 15.sp, color = DictInk),
                            keyboardOptions = KeyboardOptions(imeAction = ImeAction.Search),
                            keyboardActions = KeyboardActions(onSearch = { lookup() }),
                            modifier = Modifier.fillMaxWidth(),
                        )
                    }
                    IconButton(
                        onClick = { lookup() },
                        modifier = Modifier.size(32.dp),
                    ) {
                        Icon(
                            imageVector = Icons.Filled.Search,
                            contentDescription = "Search word",
                            tint = DictTeal,
                            modifier = Modifier.size(20.dp),
                        )
                    }
                }
            }

            if (loading) {
                Row(
                    modifier = Modifier.fillMaxWidth().padding(vertical = 12.dp),
                    horizontalArrangement = Arrangement.Center,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    CircularProgressIndicator(color = DictTeal, strokeWidth = 2.dp, modifier = Modifier.size(18.dp))
                    Spacer(Modifier.width(10.dp))
                    Text("Looking up \"$query\"…", fontSize = 13.sp, color = DictMuted)
                }
            }

            val hasContext = curated.isNotEmpty() || fromNotes.isNotEmpty()
            val displayWord = entry?.word ?: query.trim()

            if (entry != null || hasContext) {
                LazyColumn(
                    modifier = Modifier
                        .fillMaxWidth()
                        .heightIn(max = 440.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    item {
                        val bookmarkId = "meaning_${displayWord.lowercase()}"
                        var bookmarked by remember(bookmarkId) {
                            mutableStateOf(
                                com.ravikisan.platform.compose.data.local.BookmarkStore.isSaved(context, bookmarkId),
                            )
                        }
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween,
                        ) {
                            Column(
                                modifier = Modifier.weight(1f),
                                verticalArrangement = Arrangement.spacedBy(4.dp),
                            ) {
                                Text(
                                    text = displayWord,
                                    fontSize = 20.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = DictInk,
                                )
                                val phonetic = entry?.phonetic.orEmpty()
                                if (phonetic.isNotBlank()) {
                                    Text(
                                        text = phonetic,
                                        fontSize = 13.sp,
                                        fontWeight = FontWeight.Medium,
                                        color = DictTeal,
                                    )
                                }
                            }
                            IconButton(
                                onClick = {
                                    val firstExample = (curated + fromNotes).firstOrNull()?.sentence
                                        ?: entry?.meanings?.firstOrNull()?.definitions?.firstOrNull()?.example
                                        .orEmpty()
                                    val firstDef = entry?.meanings?.firstOrNull()?.definitions?.firstOrNull()?.definition.orEmpty()
                                    val pos = entry?.meanings?.firstOrNull()?.partOfSpeech.orEmpty()
                                    val summary = listOfNotNull(
                                        entry?.phonetic?.takeIf { it.isNotBlank() },
                                        pos.takeIf { it.isNotBlank() },
                                        firstExample.takeIf { it.isNotBlank() },
                                        firstDef.takeIf { it.isNotBlank() },
                                    ).joinToString(" · ")
                                    bookmarked = com.ravikisan.platform.compose.data.local.BookmarkStore.toggle(
                                        context = context,
                                        id = bookmarkId,
                                        title = displayWord,
                                        subtitle = summary.take(140),
                                        href = "",
                                        kind = "meaning",
                                    )
                                },
                            ) {
                                Icon(
                                    imageVector = if (bookmarked) Icons.Filled.Bookmark else Icons.Filled.BookmarkBorder,
                                    contentDescription = if (bookmarked) "Remove meaning bookmark" else "Bookmark meaning",
                                    tint = if (bookmarked) DictTeal else DictMuted,
                                )
                            }
                        }
                    }

                    if (curated.isNotEmpty()) {
                        item {
                            Text(
                                "REAL CONTEXT",
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold,
                                color = DictTeal,
                                letterSpacing = 0.6.sp,
                            )
                        }
                        curated.forEach { ex ->
                            item { ContextExampleCard(ex, displayWord) }
                        }
                    }

                    if (fromNotes.isNotEmpty()) {
                        item {
                            Text(
                                "FROM YOUR NOTES",
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold,
                                color = DictTeal,
                                letterSpacing = 0.6.sp,
                            )
                        }
                        fromNotes.forEach { ex ->
                            item { ContextExampleCard(ex, displayWord) }
                        }
                    }

                    entry?.let { data ->
                        item {
                            Text(
                                "MEANINGS",
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold,
                                color = DictMuted,
                                letterSpacing = 0.6.sp,
                            )
                        }
                        data.meanings.forEach { meaning ->
                            item {
                                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                    Surface(
                                        shape = RoundedCornerShape(8.dp),
                                        color = DictTealSoft,
                                    ) {
                                        Text(
                                            text = meaning.partOfSpeech,
                                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 3.dp),
                                            fontSize = 12.sp,
                                            fontStyle = FontStyle.Italic,
                                            fontWeight = FontWeight.SemiBold,
                                            color = DictTeal,
                                        )
                                    }

                                    meaning.definitions.forEachIndexed { idx, def ->
                                        Column(verticalArrangement = Arrangement.spacedBy(3.dp)) {
                                            Text(
                                                text = "${idx + 1}. ${def.definition}",
                                                fontSize = 13.5.sp,
                                                lineHeight = 19.sp,
                                                color = DictBody,
                                            )
                                            def.example?.let { ex ->
                                                Text(
                                                    text = "\"$ex\"",
                                                    modifier = Modifier.padding(start = 16.dp),
                                                    fontSize = 12.sp,
                                                    fontStyle = FontStyle.Italic,
                                                    color = DictExampleLight,
                                                )
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }

                    item { Spacer(Modifier.height(12.dp)) }
                }
            }

            errorMsg?.let { err ->
                Text(
                    if (hasContext) "Definitions need internet — showing real usage from your notes."
                    else err,
                    fontSize = 12.5.sp,
                    color = if (hasContext) DictMuted else DictError,
                )
            }

            if (!loading && entry == null && !hasContext && errorMsg == null) {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text(
                        "Type any word and tap Search to see its meaning and real examples.",
                        fontSize = 12.5.sp,
                        color = DictMuted,
                    )
                    Text("TRY A WORD", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = DictTeal)
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        SUGGESTED_WORDS.take(4).forEach { word ->
                            Surface(
                                onClick = { lookup(word) },
                                shape = RoundedCornerShape(999.dp),
                                color = DictContextBg,
                                border = BorderStroke(1.dp, DictTealSoft),
                            ) {
                                Text(
                                    text = word,
                                    fontSize = 12.sp,
                                    color = DictTeal,
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp),
                                )
                            }
                        }
                    }
                    Spacer(Modifier.height(6.dp))
                }
            }
        }
    }
}
