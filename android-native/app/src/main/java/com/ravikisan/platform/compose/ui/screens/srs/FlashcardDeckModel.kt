package com.ravikisan.platform.compose.ui.screens.srs

import com.ravikisan.platform.compose.core.logic.SrsCard
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.buildJsonArray
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.contentOrNull
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import kotlinx.serialization.json.put
import java.util.UUID

/**
 * Custom & AI-generated flashcard deck models shared by `/srs` ("My Flashcard Decks").
 * Uses `kotlinx.serialization.json` (same as `NotesJson.kt` and `SrsJson.kt`)
 * so round-trip serialization works in pure JVM unit tests as well as Android.
 */
data class FlashcardCard(
    val id: String,
    val front: String,
    val back: String,
    val createdAt: String = "",
)

data class FlashcardDeck(
    val id: String,
    val title: String,
    val subject: String = "General",
    val cards: List<FlashcardCard> = emptyList(),
    val createdAt: String = "",
    val updatedAt: String = "",
    val source: String = "manual",
    val chapterKey: String = "",
)

val FLASHCARD_SUBJECTS: List<String> = listOf(
    "General",
    "Physics",
    "Chemistry",
    "Biology",
    "Mathematics",
    "English",
    "Nepali",
    "Computer Science",
)

val FLASHCARD_COUNTS: List<Int> = listOf(5, 10, 15, 20)

fun flashcardSubjectSlug(label: String): String {
    val clean = label.trim().lowercase().replace(Regex("[^a-z0-9]+"), "-").trim('-')
    return when (clean) {
        "physics", "chemistry", "biology", "mathematics", "english", "nepali", "computer-science" -> clean
        "maths", "math" -> "mathematics"
        "cs", "computer" -> "computer-science"
        else -> clean.ifBlank { "general" }
    }
}

fun encodeFlashcardDecks(decks: List<FlashcardDeck>): String {
    val array = buildJsonArray {
        decks.forEach { deck ->
            add(
                buildJsonObject {
                    put("id", deck.id)
                    put("title", deck.title)
                    put("subject", deck.subject)
                    put("createdAt", deck.createdAt)
                    put("updatedAt", deck.updatedAt)
                    put("source", deck.source)
                    if (deck.chapterKey.isNotEmpty()) put("chapterKey", deck.chapterKey)
                    put(
                        "cards",
                        buildJsonArray {
                            deck.cards.forEach { card ->
                                add(
                                    buildJsonObject {
                                        put("id", card.id)
                                        put("front", card.front)
                                        put("back", card.back)
                                        put("createdAt", card.createdAt)
                                    },
                                )
                            }
                        },
                    )
                },
            )
        }
    }
    return array.toString()
}

fun decodeFlashcardDecks(raw: String?): List<FlashcardDeck> {
    if (raw.isNullOrBlank()) return emptyList()
    return try {
        val root = Json.parseToJsonElement(raw)
        val arr = root as? JsonArray ?: return emptyList()
        decodeFlashcardDecksFromJsonArray(arr)
    } catch (_: Exception) {
        emptyList()
    }
}

fun decodeFlashcardDecksFromJsonArray(arr: JsonArray): List<FlashcardDeck> =
    arr.mapNotNull { elem ->
        val obj = elem as? JsonObject ?: return@mapNotNull null
        val id = obj.str("id").takeIf { it.isNotEmpty() } ?: return@mapNotNull null
        val title = obj.str("title").ifBlank { "Untitled Deck" }
        val subject = obj.str("subject").ifBlank { "General" }
        val createdAt = obj.str("createdAt")
        val updatedAt = obj.str("updatedAt").ifBlank { createdAt }
        val source = obj.str("source").ifBlank { "manual" }
        val cards = runCatching { obj["cards"]?.jsonArray }.getOrNull()?.mapNotNull { cardEl ->
            val cardObj = cardEl as? JsonObject ?: return@mapNotNull null
            val cid = cardObj.str("id").takeIf { it.isNotEmpty() } ?: UUID.randomUUID().toString()
            val front = cardObj.str("front")
            val back = cardObj.str("back")
            if (front.isBlank() || back.isBlank()) return@mapNotNull null
            FlashcardCard(
                id = cid,
                front = front,
                back = back,
                createdAt = cardObj.str("createdAt"),
            )
        } ?: emptyList()
        FlashcardDeck(
            id = id,
            title = title,
            subject = subject,
            cards = cards,
            createdAt = createdAt,
            updatedAt = updatedAt,
            source = source,
            chapterKey = obj.str("chapterKey"),
        )
    }

private fun JsonObject.str(key: String): String =
    (this[key] as? JsonPrimitive)?.contentOrNull?.trim().orEmpty()

/**
 * Reuses the golden-tested SM-2 engine (`core/logic/Srs.kt`) by projecting
 * each custom deck card into an `SrsCard` with a globally unique deck-scoped id.
 */
fun flashcardDeckCardsAsSrs(deck: FlashcardDeck): List<SrsCard> =
    deck.cards.map { card ->
        SrsCard(
            id = "deck:${deck.id}:${card.id}",
            subjectKey = "deck/${deck.id}",
            kind = "concept",
            front = card.front,
            back = card.back,
        )
    }

/**
 * Offline fallback generator when the AI endpoint is unreachable or offline:
 * converts `Term: Definition`, `Term - Definition`, bullet lines, or sentences
 * into clean study flashcards.
 */
fun extractLocalFallbackCards(
    notesText: String,
    subject: String,
    count: Int,
    nowIso: String = "",
): List<FlashcardCard> {
    val safeCount = count.coerceIn(1, 20)
    val lines = notesText.lines()
        .map { it.trim().removePrefix("-").removePrefix("*").removePrefix("•").trim() }
        .filter { it.length >= 8 }

    val cards = mutableListOf<FlashcardCard>()

    // First pass: explicit `Term: Definition` or `Term — Definition` pairs.
    for (line in lines) {
        if (cards.size >= safeCount) break
        val sepIdx = listOf(": ", " — ", " - ").map { line.indexOf(it) }.filter { it in 2..90 }.minOrNull()
        if (sepIdx != null) {
            val sep = when {
                line.startsWith(": ", sepIdx) -> ": "
                line.startsWith(" — ", sepIdx) -> " — "
                else -> " - "
            }
            val term = line.substring(0, sepIdx).trim()
            val def = line.substring(sepIdx + sep.length).trim()
            if (term.isNotEmpty() && def.length >= 4) {
                cards += FlashcardCard(
                    id = "fc-${UUID.randomUUID()}",
                    front = if (term.endsWith("?")) term else "What is $term?",
                    back = def,
                    createdAt = nowIso,
                )
            }
        }
    }

    // Second pass: meaningful sentences only when no explicit term-definition pairs matched.
    if (cards.isEmpty()) {
        val sentences = notesText
            .replace("\n", " ")
            .split(Regex("(?<=[.!?])\\s+"))
            .map { it.trim() }
            .filter { it.length >= 20 }
        for ((idx, sentence) in sentences.withIndex()) {
            if (cards.size >= safeCount) break
            if (cards.any { it.back.equals(sentence, ignoreCase = true) }) continue
            val lead = sentence.split(Regex("\\s+")).take(5).joinToString(" ").trimEnd(',', ';', ':')
            cards += FlashcardCard(
                id = "fc-${UUID.randomUUID()}",
                front = "$subject recall ${idx + 1}: Explain \"$lead…\"",
                back = sentence,
                createdAt = nowIso,
            )
        }
    }

    // Final guarantee for short single-phrase topics.
    if (cards.isEmpty() && notesText.isNotBlank()) {
        val snippet = notesText.trim().take(120)
        cards += FlashcardCard(
            id = "fc-${UUID.randomUUID()}",
            front = "Key concept ($subject): $snippet",
            back = "Review definitions, formulas, and board exam applications for $snippet.",
            createdAt = nowIso,
        )
    }

    return cards.take(safeCount)
}
