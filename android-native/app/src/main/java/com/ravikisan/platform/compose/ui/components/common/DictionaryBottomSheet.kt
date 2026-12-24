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
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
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
private val DictExampleLight = Color(0xFF94A3B8)

data class DictionaryDefinition(
    val definition: String,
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
        val encoded = URLEncoder.encode(clean, "UTF-8")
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
                        val ex = dObj.optString("example").trim()
                            .takeIf { it.isNotEmpty() }
                            ?: buildMeaningExample(word, pos, def)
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

private fun buildMeaningExample(word: String, partOfSpeech: String, definition: String): String {
    val cleanDef = definition
        .replace(Regex("^to\\s+", RegexOption.IGNORE_CASE), "")
        .trimEnd('.', ';')
        .replace(Regex("\\s*\\([^)]*\\)"), "")
        .split(';')
        .first()
        .trim()
        .lowercase()
    return when (partOfSpeech.lowercase()) {
        "noun" -> "We talked about the $word ($cleanDef) in class today."
        "verb" -> "Remember to $word carefully when you $cleanDef."
        "adjective" -> "The result looked quite $word, meaning $cleanDef."
        "adverb" -> "She solved the problem $word, showing it clearly."
        "preposition" -> "Place the notebook $word the desk before starting."
        else -> "Here, \"$word\" means $cleanDef."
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

    fun lookup() {
        val clean = query.trim()
        if (clean.isEmpty() || loading) return
        loading = true
        errorMsg = null
        scope.launch {
            fetchDictionaryEntry(clean).fold(
                onSuccess = {
                    entry = it
                    loading = false
                },
                onFailure = {
                    entry = null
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
                            textStyle = TextStyle(fontSize = 15.sp, color = Color(0xFF0F172A)),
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
                    modifier = Modifier.fillMaxWidth().padding(vertical = 16.dp),
                    horizontalArrangement = Arrangement.Center,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    CircularProgressIndicator(color = DictTeal, strokeWidth = 2.dp, modifier = Modifier.size(20.dp))
                    Spacer(Modifier.width(10.dp))
                    Text("Looking up \"$query\"…", fontSize = 13.sp, color = Color(0xFF64748B))
                }
            }

            errorMsg?.let { err ->
                Text(err, fontSize = 13.sp, color = Color(0xFFB91C1C))
            }

            entry?.let { data ->
                LazyColumn(
                    modifier = Modifier
                        .fillMaxWidth()
                        .heightIn(max = 420.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    item {
                        val bookmarkId = "meaning_${data.word.lowercase()}"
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
                                    text = data.word,
                                    fontSize = 20.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = Color(0xFF0F172A),
                                )
                                if (data.phonetic.isNotBlank()) {
                                    Text(
                                        text = data.phonetic,
                                        fontSize = 13.sp,
                                        fontWeight = FontWeight.Medium,
                                        color = DictTeal,
                                    )
                                }
                            }
                            IconButton(
                                onClick = {
                                    val firstDef = data.meanings.firstOrNull()?.definitions?.firstOrNull()?.definition.orEmpty()
                                    val pos = data.meanings.firstOrNull()?.partOfSpeech.orEmpty()
                                    val summary = listOfNotNull(
                                        data.phonetic.takeIf { it.isNotBlank() },
                                        pos.takeIf { it.isNotBlank() },
                                        firstDef.takeIf { it.isNotBlank() },
                                    ).joinToString(" · ")
                                    bookmarked = com.ravikisan.platform.compose.data.local.BookmarkStore.toggle(
                                        context = context,
                                        id = bookmarkId,
                                        title = data.word,
                                        subtitle = summary.take(140),
                                        href = "",
                                        kind = "meaning",
                                    )
                                },
                            ) {
                                Icon(
                                    imageVector = if (bookmarked) Icons.Filled.Bookmark else Icons.Filled.BookmarkBorder,
                                    contentDescription = if (bookmarked) "Remove meaning bookmark" else "Bookmark meaning",
                                    tint = if (bookmarked) DictTeal else Color(0xFF64748B),
                                )
                            }
                        }
                    }

                    data.meanings.forEach { meaning ->
                        item {
                            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                // Word class pill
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
                                            color = Color(0xFF1E293B),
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

                    item { Spacer(Modifier.height(12.dp)) }
                }
            }

            if (!loading && entry == null && errorMsg == null) {
                Text(
                    "Type any word and tap Search to view its meaning.",
                    fontSize = 12.5.sp,
                    color = Color(0xFF64748B),
                    modifier = Modifier.padding(bottom = 16.dp),
                )
            }
        }
    }
}
