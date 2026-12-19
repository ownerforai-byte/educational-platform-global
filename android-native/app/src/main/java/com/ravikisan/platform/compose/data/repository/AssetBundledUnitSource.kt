package com.ravikisan.platform.compose.data.repository

import android.content.Context
import com.ravikisan.platform.compose.core.contract.MobileUnitDto
import com.ravikisan.platform.compose.core.contract.MobileUnitTopicDto
import com.ravikisan.platform.compose.ui.screens.study.BundledUnitSource
import dagger.hilt.android.qualifiers.ApplicationContext
import java.text.Normalizer
import javax.inject.Inject
import javax.inject.Singleton
import kotlinx.serialization.Serializable
import kotlinx.serialization.builtins.ListSerializer

/**
 * The OFFICIAL curriculum: `assets/syllabus/syllabus-tree.json`, the same
 * syllabus source the website renders (copied from the backend's
 * `syllabus-tree` snapshot, stored as a top-level JSON array of classes).
 * Unit ids, topic titles, and hours come straight from it, so the app lists
 * the real NEB curriculum instead of the legacy database chapters.
 */
@Serializable
internal data class SyllabusTreeFile(
    val classes: List<SyllabusClass> = emptyList(),
)

@Serializable
internal data class SyllabusClass(
    val slug: String = "",
    val subjects: List<SyllabusSubject> = emptyList(),
)

@Serializable
internal data class SyllabusSubject(
    val slug: String = "",
    val units: List<SyllabusUnitEntry> = emptyList(),
)

@Serializable
internal data class SyllabusUnitEntry(
    val id: String = "",
    val title: String = "",
    val topics: List<String> = emptyList(),
    val hours: Int? = null,
)

private val syllabusJson = kotlinx.serialization.json.Json { ignoreUnknownKeys = true }
private val NON_TOPIC_CHARS_REGEX = Regex("[^a-z0-9\\u0900-\\u097f]+")
private val COMBINING_MARKS_REGEX = Regex("[\\u0300-\\u036f]")

internal fun parseSyllabusTreeJson(raw: String): List<SyllabusClass> {
    val trimmed = raw.trimStart()
    if (trimmed.startsWith("[")) {
        return syllabusJson.decodeFromString(ListSerializer(SyllabusClass.serializer()), trimmed)
    }
    return syllabusJson.decodeFromString(SyllabusTreeFile.serializer(), trimmed).classes
}

/**
 * Exact Kotlin port of `slugifySyllabusTopic` + `getUnitTopicEntries` dedupe from
 * `frontend/lib/core/syllabus.ts` and `backend/src/api/mobile/units.ts`.
 */
internal fun slugifySyllabusTopic(title: String): String {
    val normalized = Normalizer.normalize(title.lowercase(), Normalizer.Form.NFKD)
        .replace(COMBINING_MARKS_REGEX, "")
        .replace(NON_TOPIC_CHARS_REGEX, "-")
        .trim('-')
        .take(96)
    return normalized.ifEmpty { "topic" }
}

internal fun buildUnitTopics(topics: List<String>): List<MobileUnitTopicDto> {
    val used = HashSet<String>()
    return topics.mapIndexed { topicIndex, topicTitle ->
        val base = slugifySyllabusTopic(topicTitle)
        var unique = base
        var suffix = 2
        while (!used.add(unique)) {
            unique = "$base-${suffix++}"
        }
        MobileUnitTopicDto(
            slug = unique,
            title = topicTitle,
            order = topicIndex + 1,
        )
    }
}

internal fun unitsFromTree(
    classes: List<SyllabusClass>,
    classSlug: String,
    subjectSlug: String,
    startOrder: Int,
): List<MobileUnitDto> {
    val targetClass = classSlug.removeSuffix("-notes")
    val klass = classes.firstOrNull { it.slug.removeSuffix("-notes") == targetClass }
        ?: return emptyList()
    val subject = klass.subjects.firstOrNull { it.slug == subjectSlug } ?: return emptyList()
    return subject.units.mapIndexed { index, unit ->
        MobileUnitDto(
            id = unit.id,
            slug = unit.id,
            title = unit.title,
            order = startOrder + index + 1,
            topicCount = unit.topics.size,
            topics = buildUnitTopics(unit.topics),
            hours = unit.hours,
            syllabusId = unit.id,
        )
    }
}

@Singleton
class AssetBundledUnitSource @Inject constructor(
    @ApplicationContext private val context: Context,
) : BundledUnitSource {

    private val classes: List<SyllabusClass> by lazy {
        runCatching {
            context.assets.open("syllabus/syllabus-tree.json").bufferedReader().use { reader ->
                parseSyllabusTreeJson(reader.readText())
            }
        }.getOrDefault(emptyList())
    }

    override fun units(classSlug: String, subjectSlug: String, startOrder: Int): List<MobileUnitDto> =
        unitsFromTree(classes, classSlug, subjectSlug, startOrder)
}
