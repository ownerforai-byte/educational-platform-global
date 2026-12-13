package com.ravikisan.platform.compose.data.repository

import com.ravikisan.platform.compose.core.contract.AiChatJsonResponseDto
import com.ravikisan.platform.compose.core.contract.AiClusterChatRequestDto
import com.ravikisan.platform.compose.core.contract.AiClusterMessageDto
import com.ravikisan.platform.compose.core.contract.AiErrorBodyDto
import com.ravikisan.platform.compose.core.contract.GenerateQuestionsRequestDto
import com.ravikisan.platform.compose.core.contract.GenerateQuestionsResponseDto
import com.ravikisan.platform.compose.core.contract.PageAgentFactDto
import com.ravikisan.platform.compose.core.contract.PageAgentLaneDto
import com.ravikisan.platform.compose.core.contract.PageAgentModelDto
import com.ravikisan.platform.compose.core.contract.PageAgentQuestionDto
import com.ravikisan.platform.compose.core.contract.PageAgentRequestDto
import com.ravikisan.platform.compose.core.contract.PageAgentResponseDto
import com.ravikisan.platform.compose.core.contract.PageAgentSourceDto
import com.ravikisan.platform.compose.core.network.FreshTokenResolver
import com.ravikisan.platform.compose.core.network.HttpException
import com.ravikisan.platform.compose.data.api.AiApi
import com.ravikisan.platform.compose.data.session.SessionStore
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.async
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.withTimeoutOrNull
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json
import retrofit2.Response
import java.io.IOException
import javax.inject.Inject
import javax.inject.Singleton

interface PageAgentRepository {
    suspend fun fetch(request: PageAgentRequestDto): Result<PageAgentResponseDto>
}

@Serializable
internal data class FallbackStructuredPayload(
    val headline: String = "",
    val theory: String = "",
    val summary: String = "",
    val keyFacts: List<PageAgentFactDto> = emptyList(),
    val questions: List<PageAgentQuestionDto> = emptyList(),
)

@Singleton
class NetworkPageAgentRepository @Inject constructor(
    private val api: AiApi,
    private val sessionStore: SessionStore,
    private val json: Json,
) : PageAgentRepository {

    override suspend fun fetch(request: PageAgentRequestDto): Result<PageAgentResponseDto> {
        return try {
            val token = FreshTokenResolver.resolveAsync(sessionStore)?.takeIf { it.isNotBlank() }
            if (!sessionStore.isSignedIn && token == null) {
                return Result.failure(HttpException(401, "Please login"))
            }
            val authHeader = token?.let { "Bearer $it" }
            val response = withTimeoutOrNull(16_000L) {
                try {
                    api.pageAgent(body = request, authorization = authHeader)
                } catch (io: IOException) {
                    null
                }
            }
            if (response != null && response.isSuccessful) {
                val body = response.body()
                if (body != null) {
                    Result.success(body)
                } else {
                    fetchViaLiveFallback(request, authHeader)
                }
            } else if (response == null || response.code() == 404 || response.code() == 408 || response.code() in 500..599) {
                // Production /api/ai/page-agent timed out, isn't deployed (404), or
                // returned 5xx: fan out in parallel across /api/ai and /api/ai/generate-questions.
                fetchViaLiveFallback(request, authHeader)
            } else {
                Result.failure(parseHttpError(response.code(), response.errorBody()?.string()))
            }
        } catch (cancelled: CancellationException) {
            throw cancelled
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    private suspend fun fetchViaLiveFallback(
        request: PageAgentRequestDto,
        authHeader: String?,
    ): Result<PageAgentResponseDto> = coroutineScope {
        val classSlug = resolveClassSlug(request)
        val subjectSlug = resolveSubjectSlug(request)
        val template = request.template?.takeIf { it.isNotBlank() } ?: "general"
        val excludeSet = request.excludePrompts.map { it.trim().lowercase() }.toSet()

        val lane1Deferred = async {
            runCatching {
                val resp = withTimeoutOrNull(20_000L) {
                    api.chatCompletion(
                        body = buildConceptChatRequest(request, provider = "auto"),
                        authorization = authHeader,
                    )
                } ?: throw HttpException(504, "Concepts lane timed out")
                toLaneOrThrow(
                    response = resp,
                    agentId = "concepts",
                    lensTitle = "Core Concepts",
                    provider = "auto",
                    fallbackTitle = request.pageTitle,
                )
            }
        }

        val lane2Deferred = async {
            runCatching {
                val topicText = buildString {
                    append(request.pageTitle)
                    request.topic?.takeIf { it.isNotBlank() && !it.equals(request.pageTitle, true) }?.let {
                        append(" — ").append(it)
                    }
                    request.frameSummary?.takeIf { it.isNotBlank() }?.let {
                        append(" (").append(it.take(120)).append(")")
                    }
                    request.userQuery?.takeIf { it.isNotBlank() }?.let {
                        append(": ").append(it.take(160))
                    }
                }
                val resp = withTimeoutOrNull(20_000L) {
                    api.generateQuestions(
                        body = GenerateQuestionsRequestDto(
                            classSlug = classSlug,
                            subjectSlug = subjectSlug,
                            topic = topicText.take(240),
                            difficulty = "intermediate",
                            count = 3,
                            format = "mcq",
                        ),
                        authorization = authHeader,
                    )
                } ?: throw HttpException(504, "Questions lane timed out")
                toMcqLaneOrThrow(resp, excludeSet, request.pageTitle)
            }
        }

        val lane3Deferred = async {
            runCatching {
                val resp = withTimeoutOrNull(20_000L) {
                    api.chatCompletion(
                        body = buildAppliedChatRequest(request, provider = "nvidia-2"),
                        authorization = authHeader,
                    )
                } ?: throw HttpException(504, "Applied lane timed out")
                toLaneOrThrow(
                    response = resp,
                    agentId = "applied_data",
                    lensTitle = "Applied & Traps",
                    provider = "nvidia-2",
                    fallbackTitle = request.pageTitle,
                )
            }
        }

        val results = listOf(lane1Deferred.await(), lane2Deferred.await(), lane3Deferred.await())
        val lanes = results.mapNotNull { it.getOrNull() }
        if (lanes.isEmpty()) {
            val errors = results.mapNotNull { it.exceptionOrNull() }
            val httpErr = errors
                .filterIsInstance<HttpException>()
                .sortedBy {
                    when (it.status) {
                        401 -> 0
                        402, 403 -> 1
                        else -> 2
                    }
                }
                .firstOrNull()
            return@coroutineScope Result.failure(
                httpErr ?: errors.firstOrNull() ?: HttpException(503, "Agent is temporarily unavailable. Tap Retry."),
            )
        }

        val headline = lanes.firstNotNullOfOrNull { it.headline.takeIf { s -> s.isNotBlank() } }
            ?: request.pageTitle
        val theory = lanes.firstNotNullOfOrNull { it.theory.takeIf { s -> s.isNotBlank() } } ?: ""
        val summary = lanes
            .map { it.summary.trim() }
            .filter { it.isNotBlank() }
            .distinct()
            .take(2)
            .joinToString("\n\n")
        val seenFacts = HashSet<String>()
        val mergedFacts = lanes.flatMap { it.keyFacts }.filter {
            val key = "${it.label.trim().lowercase()}:${it.detail.trim().lowercase().take(48)}"
            it.detail.isNotBlank() && seenFacts.add(key)
        }
        val seenQuestions = HashSet<String>()
        val mergedQuestions = lanes.flatMap { it.questions }.filter {
            val key = it.question.trim().lowercase()
            key.isNotBlank() && key !in excludeSet && seenQuestions.add(key)
        }
        val seenUrls = HashSet<String>()
        val mergedSources = lanes.flatMap { it.sources }.filter {
            it.url.isNotBlank() && seenUrls.add(it.url)
        }

        Result.success(
            PageAgentResponseDto(
                template = template,
                assignedModel = lanes.first().assignedModel,
                headline = headline,
                theory = theory,
                summary = summary,
                keyFacts = mergedFacts,
                questions = mergedQuestions,
                sources = mergedSources,
                agents = lanes,
                webSearchUsed = lanes.any { it.webSearchUsed },
                batch = request.batch,
            ),
        )
    }

    private fun buildConceptChatRequest(
        request: PageAgentRequestDto,
        provider: String,
    ): AiClusterChatRequestDto {
        val historyTurns = request.history.takeLast(6).map { turn ->
            AiClusterMessageDto(role = turn.role, content = turn.content)
        }
        val ioeText = listOfNotNull(
            request.route, request.pageTitle, request.subject, request.topic, request.frameSummary,
        ).joinToString(" ").lowercase()
        val scopeLine = if ("ioe" in ioeText) {
            "Scope: education only — NEB Class 11/12, CEE, and IOE (this is an IOE portal/related page). Show only education info/facts in that scope."
        } else {
            "Scope: education only — NEB Class 11/12 and CEE. Show only education info/facts in that scope; IOE only on IOE portal/related pages. Outside that scope, say so in one line and redirect instead of inventing facts."
        }
        val prompt = buildString {
            append("Context page: \"").append(request.pageTitle).append('"')
            append(" (route: ").append(request.route).append(", template: ").append(request.template ?: "general").append("). ")
            request.subject?.takeIf { it.isNotBlank() }?.let { append("Subject: ").append(it).append(". ") }
            request.topic?.takeIf { it.isNotBlank() }?.let { append("Topic: ").append(it).append(". ") }
            request.frameSummary?.takeIf { it.isNotBlank() }?.let { append("Current frame: ").append(it.take(300)).append(". ") }
            append("\n").append(scopeLine).append(' ')
            val q = request.userQuery?.trim()
            if (!q.isNullOrEmpty()) {
                append("\nStudent question: ").append(q)
                append("\nAnswer THEORY FIRST then a classification tree, like the app's tutor: teach the root first (what it IS, the law/definition it rests on, then each idea it needs in building order: mechanism, formula with units, conditions, exceptions, exam traps), THEN organise the classification hierarchy (## Branch headings and - **Key Term**: explanation bullets) with formulas in LaTeX and 1-2 worked examples.")
            } else {
                append("\nPresent THEORY FIRST (root definition/law/mechanism in building order), then structured classification branches (## Category headings and **Key Term**: crisp takeaway points) tailored to this page template.")
            }
            if (request.excludePrompts.isNotEmpty()) {
                append("\nAvoid repeating: ").append(request.excludePrompts.take(8).joinToString("; "))
            }
            append("\nReply in JSON ONLY with keys {\"headline\":\"...\",\"theory\":\"Theory first: root definition/law, then each needed idea in building order...\",\"summary\":\"Classification tree overview...\",\"keyFacts\":[{\"label\":\"Branch / Concept\",\"detail\":\"**Key term** concise note...\"}],\"questions\":[{\"question\":\"...\",\"type\":\"short\",\"answer\":\"...\",\"explanation\":\"...\"}]}.")
        }
        return AiClusterChatRequestDto(
            messages = historyTurns + AiClusterMessageDto(role = "user", content = prompt),
            stream = false,
            provider = provider,
            subject = request.subject,
        )
    }

    private fun buildAppliedChatRequest(
        request: PageAgentRequestDto,
        provider: String,
    ): AiClusterChatRequestDto {
        val ioeText = listOfNotNull(
            request.route, request.pageTitle, request.subject, request.topic, request.frameSummary,
        ).joinToString(" ").lowercase()
        val scopeLine = if ("ioe" in ioeText) {
            "Scope: education only — NEB Class 11/12, CEE, and IOE (this is an IOE portal/related page); only education info/facts in that scope."
        } else {
            "Scope: education only — NEB Class 11/12 and CEE; only education info/facts in that scope (IOE only on IOE portal/related pages)."
        }
        val prompt = buildString {
            append("Focus strictly on applied data, formulas/units/exceptions/exam traps for \"")
            append(request.pageTitle).append('"')
            request.subject?.takeIf { it.isNotBlank() }?.let { append(" in ").append(it) }
            request.topic?.takeIf { it.isNotBlank() }?.let { append(" (").append(it).append(')') }
            append(". ")
            request.userQuery?.takeIf { it.isNotBlank() }?.let {
                append("Address follow-up: ").append(it).append(' ')
            }
            append(scopeLine).append(' ')
            append("Organise applied data, classification branches, formulas/units/exceptions and exam traps as **Key Term** cards in JSON ONLY with {\"headline\":\"...\",\"theory\":\"Theory first: root definition/law/mechanism in building order...\",\"summary\":\"Classification tree overview...\",\"keyFacts\":[{\"label\":\"...\",\"detail\":\"...\"}],\"questions\":[]}.")
        }
        return AiClusterChatRequestDto(
            messages = listOf(AiClusterMessageDto(role = "user", content = prompt)),
            stream = false,
            provider = provider,
            subject = request.subject,
        )
    }

    private fun toLaneOrThrow(
        response: Response<AiChatJsonResponseDto>,
        agentId: String,
        lensTitle: String,
        provider: String,
        fallbackTitle: String,
    ): PageAgentLaneDto {
        if (!response.isSuccessful) {
            throw parseHttpError(response.code(), response.errorBody()?.string())
        }
        val body = response.body() ?: throw HttpException(response.code(), "Empty response from AI")
        val rawText = body.response.trim()
        val parsed = parseStructuredChatText(rawText, fallbackTitle)
        val extractedLinks = extractMarkdownSources(rawText)
        val citationSources = body.citations.mapNotNull { c ->
            val targetUrl = c.href?.takeIf { it.startsWith("http") } ?: return@mapNotNull null
            PageAgentSourceDto(
                title = c.title.ifBlank { c.subject.ifBlank { "Reference" } },
                url = targetUrl,
                displayLink = targetUrl.substringAfter("://").substringBefore('/'),
            )
        }
        val sources = (extractedLinks + citationSources).distinctBy { it.url }

        return PageAgentLaneDto(
            agentId = agentId,
            lensTitle = lensTitle,
            assignedModel = PageAgentModelDto(provider = provider, role = lensTitle),
            headline = parsed.headline,
            theory = parsed.theory,
            summary = parsed.summary,
            keyFacts = parsed.keyFacts,
            questions = parsed.questions,
            sources = sources,
            webSearchUsed = sources.isNotEmpty() || rawText.contains("http"),
        )
    }

    private fun toMcqLaneOrThrow(
        response: Response<GenerateQuestionsResponseDto>,
        excludeSet: Set<String>,
        fallbackTitle: String,
    ): PageAgentLaneDto {
        if (!response.isSuccessful) {
            throw parseHttpError(response.code(), response.errorBody()?.string())
        }
        val body = response.body() ?: throw HttpException(response.code(), "Empty quiz response")
        val mapped = body.questions
            .filter { q -> q.prompt.isNotBlank() && q.prompt.trim().lowercase() !in excludeSet }
            .map { q ->
                val ansText = q.options.getOrNull(q.correctIndex) ?: q.modelAnswer.orEmpty()
                PageAgentQuestionDto(
                    question = q.prompt,
                    type = if (q.options.size >= 2) "mcq" else "short",
                    options = q.options,
                    correctIndex = if (q.options.size >= 2) q.correctIndex else null,
                    answer = ansText,
                    explanation = q.explanation,
                )
            }
        return PageAgentLaneDto(
            agentId = "mcq_exam",
            lensTitle = "Practice MCQs",
            assignedModel = PageAgentModelDto(provider = "quiz", role = "Exam Question Setter"),
            headline = body.topic?.takeIf { it.isNotBlank() } ?: fallbackTitle,
            summary = "",
            keyFacts = emptyList(),
            questions = mapped,
            sources = emptyList(),
            webSearchUsed = false,
        )
    }

    internal fun parseStructuredChatText(
        rawText: String,
        fallbackTitle: String,
    ): FallbackStructuredPayload {
        // Strip appended "---\n**Original Paper**" / citation footers before JSON scanning
        val core = rawText.substringBefore("\n---\n").trim()
        val jsonSlice = extractOutermostJsonObject(core)
        if (jsonSlice != null) {
            val decoded = runCatching {
                json.decodeFromString(FallbackStructuredPayload.serializer(), jsonSlice)
            }.getOrNull()
            if (decoded != null && (decoded.theory.isNotBlank() || decoded.summary.isNotBlank() || decoded.keyFacts.isNotEmpty() || decoded.questions.isNotEmpty())) {
                return decoded.copy(headline = decoded.headline.ifBlank { fallbackTitle })
            }
        }

        // Prose fallback (e.g. when server completeAnswer expanded the draft into markdown prose)
        val cleaned = core
            .replace(Regex("```(?:json)?"), "")
            .replace("```", "")
            .trim()
        val lines = cleaned.lines().map { it.trim() }
        val bulletFacts = mutableListOf<PageAgentFactDto>()
        val proseLines = mutableListOf<String>()
        for (line in lines) {
            if ((line.startsWith("- ") || line.startsWith("* ") || line.startsWith("• ")) && line.length > 4) {
                val item = line.drop(2).trim().replace("**", "")
                val colonIdx = item.indexOf(':')
                if (colonIdx in 2..48) {
                    bulletFacts.add(
                        PageAgentFactDto(
                            label = item.substring(0, colonIdx).trim(),
                            detail = item.substring(colonIdx + 1).trim(),
                        ),
                    )
                } else {
                    proseLines.add(line)
                }
            } else if (line.isNotBlank()) {
                proseLines.add(line)
            }
        }
        return FallbackStructuredPayload(
            headline = fallbackTitle,
            summary = proseLines.joinToString("\n").take(2600),
            keyFacts = bulletFacts.take(8),
            questions = emptyList(),
        )
    }

    private fun extractOutermostJsonObject(text: String): String? {
        val start = text.indexOf('{')
        if (start < 0) return null
        var depth = 0
        var inString = false
        var escaped = false
        for (i in start until text.length) {
            val ch = text[i]
            if (escaped) {
                escaped = false
                continue
            }
            if (ch == '\\' && inString) {
                escaped = true
                continue
            }
            if (ch == '"') {
                inString = !inString
                continue
            }
            if (!inString) {
                if (ch == '{') depth++
                else if (ch == '}') {
                    depth--
                    if (depth == 0) return text.substring(start, i + 1)
                }
            }
        }
        return null
    }

    private fun extractMarkdownSources(text: String): List<PageAgentSourceDto> {
        val pattern = Regex("""\[([^\]\n]{2,120})]\((https?://[^\s)]+)\)""")
        return pattern.findAll(text)
            .map { m ->
                val title = m.groupValues[1].trim()
                val url = m.groupValues[2].trim()
                PageAgentSourceDto(
                    title = title,
                    url = url,
                    displayLink = url.substringAfter("://").substringBefore('/'),
                )
            }
            .distinctBy { it.url }
            .take(5)
            .toList()
    }

    private fun resolveClassSlug(request: PageAgentRequestDto): String {
        val hay = "${request.route} ${request.pageTitle}".lowercase()
        return if ("11" in hay || "class-11" in hay) "class-11" else "class-12"
    }

    private fun resolveSubjectSlug(request: PageAgentRequestDto): String {
        val raw = "${request.subject.orEmpty()} ${request.route} ${request.pageTitle}".lowercase()
        return when {
            "periodic" in raw || request.template == "periodic_table" || "chem" in raw -> "chemistry"
            "bio" in raw || "organelle" in raw -> "biology"
            "math" in raw || "calc" in raw -> "mathematics"
            "english" in raw -> "english"
            "nepali" in raw -> "nepali"
            else -> "physics"
        }
    }

    private fun parseHttpError(code: Int, errorText: String?): HttpException {
        val parsed = errorText?.let {
            runCatching { json.decodeFromString(AiErrorBodyDto.serializer(), it) }.getOrNull()
        }
        val message = parsed?.message?.takeIf { it.isNotBlank() }
            ?: parsed?.error?.takeIf { it.isNotBlank() }
            ?: when (code) {
                401 -> "Please login"
                else -> "AI Page Agent could not load right now (HTTP $code)."
            }
        return HttpException(code, message)
    }
}
