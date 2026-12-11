package com.ravikisan.platform.compose.ui.components.agent

import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import java.net.URLDecoder
import java.nio.charset.StandardCharsets

/**
 * Presentation template matched to the user's currently visible screen or frame.
 */
enum class PageAgentTemplate(val wireValue: String, val badge: String) {
    MCQ("mcq", "MCQ Mode"),
    PERIODIC_TABLE("periodic_table", "Periodic Table Mode"),
    STUDY_NOTES("study_notes", "Study Notes Mode"),
    FORMULAS("formulas", "Formula Mode"),
    LAB("lab", "Lab & Practical Mode"),
    GENERAL("general", "Live Agent"),
}

/**
 * Live page & frame descriptor passed to the floating AI Page Agent widget.
 * Any change in [signature] immediately refreshes the agent when open.
 */
data class PageAgentContext(
    val route: String,
    val template: PageAgentTemplate,
    val pageTitle: String,
    val subject: String? = null,
    val topic: String? = null,
    val frameSummary: String? = null,
    val revision: Long = 0L,
) {
    val signature: String
        get() = listOf(
            route,
            template.wireValue,
            pageTitle,
            subject.orEmpty(),
            topic.orEmpty(),
            frameSummary.orEmpty(),
            revision.toString(),
        ).joinToString("|")
}

/**
 * Optional frame-level updates emitted by individual screens (e.g. switching an
 * element in Periodic Table, tab in StudyUnit, or subject filter). Automatically
 * cleared or replaced whenever the active route changes.
 */
data class FrameOverride(
    val routePattern: String?,
    val frameSummary: String?,
    val topicOverride: String? = null,
    val titleOverride: String? = null,
    val revision: Long = 0L,
)

object PageAgentContextBus {
    private val _override = MutableStateFlow<FrameOverride?>(null)
    val overrideState: StateFlow<FrameOverride?> = _override.asStateFlow()

    fun updateFrame(
        routePattern: String? = null,
        frameSummary: String?,
        topicOverride: String? = null,
        titleOverride: String? = null,
    ) {
        val nextRev = (_override.value?.revision ?: 0L) + 1L
        _override.value = FrameOverride(
            routePattern = routePattern,
            frameSummary = frameSummary?.trim()?.takeIf { it.isNotEmpty() },
            topicOverride = topicOverride?.trim()?.takeIf { it.isNotEmpty() },
            titleOverride = titleOverride?.trim()?.takeIf { it.isNotEmpty() },
            revision = nextRev,
        )
    }

    fun clearForRouteChange(newRoute: String?) {
        val current = _override.value ?: return
        if (current.routePattern != null && current.routePattern != newRoute) {
            _override.value = null
        } else if (current.routePattern == null) {
            _override.value = null
        }
    }
}

/**
 * Pure Kotlin resolver (JVM-unit-testable) mapping any navigation route and its
 * arguments to a structured [PageAgentContext].
 */
object PageAgentContextResolver {

    fun resolve(
        route: String?,
        args: Map<String, String?> = emptyMap(),
        frameOverride: FrameOverride? = null,
    ): PageAgentContext {
        val rawRoute = route?.trim().orEmpty().ifBlank { "home" }
        val basePath = rawRoute.substringBefore('?')

        val decodedArgs = args.mapValues { (_, v) -> decodeSafely(v) }
        val unitId = decodedArgs["unitId"]
        val quizId = decodedArgs["quizId"]
        val argSubject = decodedArgs["subject"]?.takeIf { !it.startsWith("{") }
        val argSlug = decodedArgs["slug"]?.takeIf { !it.startsWith("{") }
        val argId = decodedArgs["id"]?.takeIf { !it.startsWith("{") }
        val argTitle = decodedArgs["title"]?.takeIf { !it.startsWith("{") }
        val argPath = decodedArgs["path"]?.takeIf { !it.startsWith("{") }
        val argChapter = decodedArgs["chapter"]?.takeIf { !it.startsWith("{") }
        val argTopic = decodedArgs["topic"]?.takeIf { !it.startsWith("{") }
        val argExperiment = decodedArgs["experiment"]?.takeIf { !it.startsWith("{") }

        val subject = argSubject
            ?: parseSubjectFromUnitId(unitId)
            ?: parseSubjectFromPath(argPath)
            ?: inferSubjectFromRoute(basePath)

        val resolvedTopic = argTopic
            ?: argChapter
            ?: parseTopicFromUnitId(unitId)
            ?: argExperiment
            ?: argId
            ?: argSlug
            ?: quizId

        val template = resolveTemplate(basePath, argPath, argTitle)
        val defaultTitle = buildTitle(
            basePath = basePath,
            argTitle = argTitle,
            subject = subject,
            topic = resolvedTopic,
            argPath = argPath,
        )

        val effectiveOverride = frameOverride?.takeIf {
            it.routePattern == null || it.routePattern == basePath
        }

        val materializedRoute = materializeRoute(basePath, decodedArgs)

        return PageAgentContext(
            route = materializedRoute,
            template = template,
            pageTitle = effectiveOverride?.titleOverride ?: defaultTitle,
            subject = subject?.let(::humanizeSlug),
            topic = effectiveOverride?.topicOverride ?: resolvedTopic?.let(::humanizeSlug),
            frameSummary = effectiveOverride?.frameSummary,
            revision = effectiveOverride?.revision ?: 0L,
        )
    }

    private fun resolveTemplate(
        basePath: String,
        argPath: String?,
        argTitle: String?,
    ): PageAgentTemplate {
        val webHint = listOfNotNull(argPath, argTitle).joinToString(" ").lowercase()
        val combined = "$basePath $webHint".lowercase()

        return when {
            basePath == "periodic-table" ||
                basePath == "ad-p-table" ||
                combined.contains("periodic-table") ||
                combined.contains("periodic table") -> PageAgentTemplate.PERIODIC_TABLE

            basePath == "practice" ||
                basePath.startsWith("quiz") ||
                basePath == "pyqs" ||
                basePath == "mock-exams" ||
                basePath == "quiz-bank" ||
                basePath == "srs" ||
                basePath.startsWith("ai-quiz") ||
                basePath == "practice/history" ||
                basePath.startsWith("exams") ||
                basePath == "cee-entrance" ||
                basePath == "ioe-entrance" -> PageAgentTemplate.MCQ

            basePath.startsWith("formulas") ||
                basePath == "theorems" ||
                basePath == "derivations" ||
                combined.contains("formula") -> PageAgentTemplate.FORMULAS

            basePath.startsWith("lab") ||
                basePath.startsWith("practical") ||
                basePath == "graphs" ||
                basePath == "science-graph-bank" -> PageAgentTemplate.LAB

            basePath.startsWith("study") ||
                basePath.startsWith("class-hub") ||
                basePath == "subjects" ||
                basePath == "notes" ||
                basePath == "note-library" ||
                basePath == "my-notes" ||
                basePath == "syllabus" ||
                basePath == "revision" ||
                basePath.startsWith("mindmap") ||
                basePath.startsWith("knowledge") ||
                basePath.startsWith("lessons") ||
                basePath.startsWith("legend") ||
                basePath.startsWith("resources") ||
                basePath.startsWith("corpus") ||
                basePath == "pdfs" ||
                basePath == "ai/math" ||
                basePath == "ai/deep-dive" ||
                basePath.startsWith("loksewa") ||
                basePath.startsWith("world-knowledge") -> PageAgentTemplate.STUDY_NOTES

            basePath == "web-page" -> when {
                combined.contains("mcq") || combined.contains("quiz") || combined.contains("exam") -> PageAgentTemplate.MCQ
                combined.contains("lab") || combined.contains("practical") -> PageAgentTemplate.LAB
                else -> PageAgentTemplate.STUDY_NOTES
            }

            else -> PageAgentTemplate.GENERAL
        }
    }

    private fun buildTitle(
        basePath: String,
        argTitle: String?,
        subject: String?,
        topic: String?,
        argPath: String?,
    ): String {
        if (!argTitle.isNullOrBlank()) return argTitle
        return when {
            basePath == "periodic-table" || basePath == "ad-p-table" -> "Periodic Table"
            basePath == "practice" || basePath == "quiz-bank" -> "Practice MCQ Quiz"
            basePath.startsWith("quiz/") -> "Quiz: ${humanizeSlug(topic ?: "Set")}"
            basePath == "pyqs" -> "Past Year Questions (PYQs)"
            basePath == "mock-exams" -> "NEB Mock Exams"
            basePath == "exams/cee" || basePath == "cee-entrance" -> "CEE Medical Entrance"
            basePath == "exams/ioe" || basePath == "ioe-entrance" -> "IOE Engineering Entrance"
            basePath == "exams/neb" -> "NEB Board Exams"
            basePath == "exams" -> "Exams Hub"
            basePath == "ai-quiz" -> "AI Quiz Studio"
            basePath == "srs" -> "Spaced Repetition Flashcards"
            basePath.startsWith("study/") -> listOfNotNull(
                subject?.let(::humanizeSlug),
                topic?.let(::humanizeSlug),
            ).joinToString(" — ").ifBlank { "Study Unit" }
            basePath.startsWith("formulas") -> listOfNotNull(subject?.let(::humanizeSlug), "Formulas").joinToString(" ")
            basePath == "theorems" -> "Key Theorems"
            basePath == "derivations" -> "Derivations"
            basePath.startsWith("lab") -> listOfNotNull("Science Lab", topic?.let(::humanizeSlug)).joinToString(" — ")
            basePath.startsWith("practical") -> listOfNotNull("Practical", topic?.let(::humanizeSlug)).joinToString(" — ")
            basePath == "graphs" || basePath == "science-graph-bank" -> "Science Graphs"
            basePath == "web-page" && !argPath.isNullOrBlank() -> humanizeSlug(argPath.trim('/').substringAfterLast('/'))
            else -> humanizeSlug(basePath.replace('/', ' '))
        }.ifBlank { "Study Page" }
    }

    private fun parseSubjectFromUnitId(unitId: String?): String? {
        if (unitId.isNullOrBlank()) return null
        val parts = unitId.split(':')
        return when {
            parts.size >= 2 -> parts[1].takeIf { it.isNotBlank() }
            else -> null
        }
    }

    private fun parseTopicFromUnitId(unitId: String?): String? {
        if (unitId.isNullOrBlank()) return null
        val parts = unitId.split(':')
        return when {
            parts.size >= 3 -> parts.drop(2).joinToString(" ").takeIf { it.isNotBlank() }
            parts.size == 1 -> parts[0].takeIf { it.isNotBlank() }
            else -> null
        }
    }

    private fun parseSubjectFromPath(path: String?): String? {
        if (path.isNullOrBlank()) return null
        val segs = path.trim('/').split('/')
        if (segs.size >= 2 && segs[0].endsWith("-notes")) {
            return segs[1].takeIf { it.isNotBlank() }
        }
        return null
    }

    private fun inferSubjectFromRoute(basePath: String): String? = when {
        basePath.contains("physics") -> "physics"
        basePath.contains("chemistry") || basePath == "periodic-table" || basePath == "ad-p-table" -> "chemistry"
        basePath.contains("biology") || basePath == "knowledge/biology-diagrams" -> "biology"
        basePath.contains("math") -> "mathematics"
        basePath.contains("nepali") || basePath.contains("byakaran") -> "nepali"
        basePath.contains("grammar") || basePath.contains("writing") || basePath.contains("english") -> "english"
        else -> null
    }

    private fun materializeRoute(basePath: String, args: Map<String, String?>): String {
        val extras = args.entries
            .filter { (_, v) -> !v.isNullOrBlank() && !v.startsWith("{") }
            .joinToString("&") { (k, v) -> "$k=$v" }
        return if (extras.isEmpty()) basePath else "$basePath?$extras"
    }

    private fun decodeSafely(raw: String?): String? {
        if (raw.isNullOrBlank()) return null
        return runCatching { URLDecoder.decode(raw, StandardCharsets.UTF_8.name()) }.getOrDefault(raw)
    }

    private fun humanizeSlug(slug: String): String =
        slug.trim()
            .replace('-', ' ')
            .replace('_', ' ')
            .replace(Regex("\\s+"), " ")
            .split(' ')
            .filter { it.isNotEmpty() }
            .joinToString(" ") { word ->
                word.replaceFirstChar { ch -> if (ch.isLowerCase()) ch.titlecase() else ch.toString() }
            }
}
