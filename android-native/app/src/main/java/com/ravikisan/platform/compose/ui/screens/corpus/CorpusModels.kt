package com.ravikisan.platform.compose.ui.screens.corpus

import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.contentOrNull
import kotlinx.serialization.json.jsonObject

data class CorpusItem(
    val id: String,
    val title: String,
    val subtitle: String,
    val section: String,
    val payload: JsonElement,
)

fun JsonElement.string(vararg keys: String): String? {
    val obj = this as? JsonObject ?: return null
    return keys.firstNotNullOfOrNull { key ->
        (obj[key] as? JsonPrimitive)?.contentOrNull?.takeIf { it.isNotBlank() }
    }
}

fun JsonElement.array(key: String): JsonArray = (this as? JsonObject)?.get(key) as? JsonArray ?: JsonArray(emptyList())

fun corpusItems(catalog: String, root: JsonElement): List<CorpusItem> = when (catalog) {
    "practical-syllabus", "syllabus-tree", "derivations-data", "knowledge-sections", "lessons", "theorem-index" ->
        (root as? JsonArray)?.mapNotNull { element ->
            val id = element.string("id", "slug", "key") ?: return@mapNotNull null
            CorpusItem(
                id = id,
                title = element.string("title", "name") ?: id,
                subtitle = element.string("description", "subtitle", "blurb", "statement").orEmpty(),
                section = element.string("subject", "classLevel", "gradeTrack", "unit").orEmpty(),
                payload = element,
            )
        }.orEmpty()
    "legend-units" -> root.array("topics").mapNotNull { element ->
        val id = element.string("topicSlug") ?: return@mapNotNull null
        CorpusItem(
            id = id,
            title = element.string("topicTitle") ?: id,
            subtitle = element.string("preview").orEmpty(),
            section = element.string("unitTitle").orEmpty(),
            payload = element,
        )
    }
    "graphs" -> root.array("graphs").mapNotNull { element ->
        val id = element.string("id", "slug") ?: return@mapNotNull null
        CorpusItem(
            id = id,
            title = element.string("name", "title") ?: id,
            subtitle = element.string("basis", "meaning").orEmpty(),
            section = listOfNotNull(element.string("subject"), element.string("category")).joinToString(" · "),
            payload = element,
        )
    }
    "docs-catalog" -> (root.array("docs") + root.array("webnotee")).mapNotNull { element ->
        val id = element.string("key", "id", "slug") ?: return@mapNotNull null
        CorpusItem(
            id = id,
            title = element.string("title", "name") ?: id,
            subtitle = element.string("description").orEmpty(),
            section = listOfNotNull(element.string("subject"), element.string("unit", "chapter"), element.string("kind"))
                .joinToString(" · "),
            payload = element,
        )
    }
    "resources-xi" -> listOf("physicsXi", "mathematicsXi").mapNotNull { key ->
        val element = (root as? JsonObject)?.get(key) as? JsonObject ?: return@mapNotNull null
        CorpusItem(
            id = key,
            title = if (key == "physicsXi") "Physics XI Academic" else "Mathematics XI Solutions",
            subtitle = element.string("base").orEmpty(),
            section = "Class 11",
            payload = element,
        )
    }
    else -> emptyList()
}

sealed interface CorpusLine {
    data class Heading(val text: String) : CorpusLine
    data class Body(val text: String) : CorpusLine
    data class Math(val text: String) : CorpusLine
    data class Label(val label: String, val text: String) : CorpusLine
    data class Link(val label: String, val url: String) : CorpusLine
}

private val headingKeys = setOf(
    "title", "name", "heading", "statement", "question", "finalAnswer", "conclusion",
    "keyTakeaways", "examTraps", "specialCases", "solvedProblems", "proofSteps",
)
private val skippedKeys = setOf("id", "slug", "key", "icon", "color", "colorClass", "gradient", "border")

fun corpusLines(root: JsonElement): List<CorpusLine> {
    val lines = mutableListOf<CorpusLine>()
    fun visit(value: JsonElement, key: String?, depth: Int) {
        when (value) {
            is JsonObject -> value.forEach { (childKey, child) ->
                if (childKey !in skippedKeys) visit(child, childKey, depth)
            }
            is JsonArray -> {
                if (value.isEmpty()) return
                if (headingKeys.contains(key)) lines += CorpusLine.Heading(humanLabel(key.orEmpty()))
                value.forEach { visit(it, null, depth + 1) }
            }
            is JsonPrimitive -> {
                val raw = value.contentOrNull?.takeIf { it.isNotBlank() } ?: return
                val text = if (key in setOf("href", "url", "driveUrl", "base", "workbookBase")) raw else cleanContent(raw)
                when {
                    key == "latex" || key == "math" || key == "coreFormula" || key == "formula" ->
                        lines += CorpusLine.Math(if (text.startsWith("$") || text.startsWith("\\(")) text else "$$$text$$")
                    key in setOf("href", "url", "driveUrl", "base", "workbookBase") && text.startsWith("http") ->
                        lines += CorpusLine.Link(humanLabel(key.orEmpty()), text)
                    key in headingKeys && depth == 0 -> lines += CorpusLine.Heading(text)
                    key != null -> lines += CorpusLine.Label(humanLabel(key), text)
                    else -> lines += CorpusLine.Body(text)
                }
            }
        }
    }
    visit(root, null, 0)
    return lines
}

fun cleanContent(value: String): String = value
    .replace(Regex("<br\\s*/?>", RegexOption.IGNORE_CASE), "\n")
    .replace(Regex("</(?:p|div|li|h[1-6])>", RegexOption.IGNORE_CASE), "\n")
    .replace(Regex("<[^>]+>"), "")
    .replace("&nbsp;", " ")
    .replace("&amp;", "&")
    .replace("&lt;", "<")
    .replace("&gt;", ">")
    .replace("&quot;", "\"")
    .replace("&#39;", "'")
    .trim()

fun humanLabel(value: String): String = value
    .replace(Regex("([a-z0-9])([A-Z])"), "$1 $2")
    .replace('_', ' ')
    .replaceFirstChar { it.uppercase() }
