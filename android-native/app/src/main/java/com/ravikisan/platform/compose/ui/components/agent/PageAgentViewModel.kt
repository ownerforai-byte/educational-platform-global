package com.ravikisan.platform.compose.ui.components.agent

import androidx.lifecycle.ViewModel
import com.ravikisan.platform.compose.core.contract.AiChatHistoryMessageDto
import com.ravikisan.platform.compose.core.contract.ChatSessionSummaryDto
import com.ravikisan.platform.compose.core.contract.PageAgentChatTurnDto
import com.ravikisan.platform.compose.core.contract.PageAgentFactDto
import com.ravikisan.platform.compose.core.contract.PageAgentLaneDto
import com.ravikisan.platform.compose.core.contract.PageAgentModelDto
import com.ravikisan.platform.compose.core.contract.PageAgentQuestionDto
import com.ravikisan.platform.compose.core.contract.PageAgentRequestDto
import com.ravikisan.platform.compose.core.contract.PageAgentSourceDto
import com.ravikisan.platform.compose.core.network.HttpException
import com.ravikisan.platform.compose.core.safeCoroutineExceptionHandler
import com.ravikisan.platform.compose.data.repository.AiChatRepository
import com.ravikisan.platform.compose.data.repository.AiChatTurn
import com.ravikisan.platform.compose.data.repository.AiStreamChunk
import com.ravikisan.platform.compose.data.repository.PageAgentRepository
import com.ravikisan.platform.compose.data.session.SessionStore
import com.ravikisan.platform.compose.ui.screens.ai.AiHistorySessions
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

data class PageAgentFollowUpEntry(
    val userPrompt: String,
    val loading: Boolean = false,
    /** True while the live chat stream is still painting [summary]. */
    val streaming: Boolean = false,
    val headline: String = "",
    /** Theory first, rendered above the classification tree ([summary] + [facts]). */
    val theory: String = "",
    val summary: String = "",
    val facts: List<PageAgentFactDto> = emptyList(),
    val questions: List<PageAgentQuestionDto> = emptyList(),
    val agents: List<PageAgentLaneDto> = emptyList(),
    val sources: List<PageAgentSourceDto> = emptyList(),
    val webSearchUsed: Boolean = false,
    val error: String? = null,
)

data class PageAgentUiState(
    val isOpen: Boolean = false,
    val context: PageAgentContext = PageAgentContext(
        route = "home",
        template = PageAgentTemplate.GENERAL,
        pageTitle = "Home",
    ),
    val loading: Boolean = false,
    val loadingMore: Boolean = false,
    /** True while the live page overview is still being written token-by-token. */
    val streaming: Boolean = false,
    /** True while practice questions / facts / sources are still loading beside the stream. */
    val structuredPending: Boolean = false,
    val askingFollowUp: Boolean = false,
    val stale: Boolean = true,
    val hasFetchedCurrentContext: Boolean = false,
    val assignedModel: PageAgentModelDto? = null,
    val headline: String = "",
    /** Theory first, rendered above the classification tree ([summary] + [facts]). */
    val theory: String = "",
    val summary: String = "",
    val facts: List<PageAgentFactDto> = emptyList(),
    val questions: List<PageAgentQuestionDto> = emptyList(),
    val sources: List<PageAgentSourceDto> = emptyList(),
    val agents: List<PageAgentLaneDto> = emptyList(),
    val selectedAgentId: String? = null,
    val webSearchUsed: Boolean = false,
    val selectedOptions: Map<Int, Int> = emptyMap(),
    val revealedAnswers: Set<Int> = emptySet(),
    val followUps: List<PageAgentFollowUpEntry> = emptyList(),
    val followUpSelectedOptions: Map<String, Int> = emptyMap(),
    val followUpRevealedAnswers: Set<String> = emptySet(),
    val customQuery: String = "",
    val lastUserQuery: String? = null,
    val batch: Int = 1,
    val requiresLogin: Boolean = false,
    val error: String? = null,
    val currentSessionId: String? = null,
    val historyOpen: Boolean = false,
    val historyLoading: Boolean = false,
    val historySessions: List<ChatSessionSummaryDto> = emptyList(),
    val viewingHistorySession: String? = null,
    val viewingHistoryMessages: List<AiChatHistoryMessageDto> = emptyList(),
    val viewingHistoryLoading: Boolean = false,
    val historyError: String? = null,
)

@HiltViewModel
class PageAgentViewModel private constructor(
    private val repository: PageAgentRepository,
    private val sessionStore: SessionStore?,
    overrideScope: CoroutineScope?,
    private val chatRepository: AiChatRepository?,
    @Suppress("UNUSED_PARAMETER") marker: Int,
) : ViewModel() {

    @Inject
    constructor(
        repository: PageAgentRepository,
        sessionStore: SessionStore,
        chatRepository: AiChatRepository,
    ) : this(repository, sessionStore, null, chatRepository, 0)

    constructor(
        repository: PageAgentRepository,
        scope: CoroutineScope,
    ) : this(repository, null, scope, null, 0) {
        this.ownsScope = false
    }

    internal constructor(
        repository: PageAgentRepository,
        sessionStore: SessionStore,
        scope: CoroutineScope,
    ) : this(repository, sessionStore, scope, null, 0) {
        this.ownsScope = false
    }

    /** Test seam: live chat streaming for follow-ups. */
    internal constructor(
        repository: PageAgentRepository,
        chatRepository: AiChatRepository,
        scope: CoroutineScope,
    ) : this(repository, null, scope, chatRepository, 0) {
        this.ownsScope = false
    }

    internal var scope: CoroutineScope =
        overrideScope ?: CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate + safeCoroutineExceptionHandler)
    private var ownsScope: Boolean = true

    private val _state = MutableStateFlow(PageAgentUiState())
    val state: StateFlow<PageAgentUiState> = _state.asStateFlow()

    private var fetchJob: Job? = null
    private var followUpJob: Job? = null

    private fun friendlyError(err: Throwable?, fallback: String): String {
        if (err == null) return fallback
        val msg = err.message.orEmpty()
        val isHostOrNetwork = err is java.net.UnknownHostException ||
            err.cause is java.net.UnknownHostException ||
            err is java.net.ConnectException ||
            err is java.net.SocketTimeoutException ||
            msg.contains("Unable to resolve host", ignoreCase = true) ||
            msg.contains("No address associated with hostname", ignoreCase = true)
        return if (isHostOrNetwork) {
            "Unable to reach Verner servers. Check your internet connection and tap retry."
        } else {
            msg.takeIf { it.isNotBlank() } ?: fallback
        }
    }

    private fun isUserSignedIn(): Boolean = sessionStore?.isSignedIn ?: true

    fun onAuthChanged(signedIn: Boolean) {
        val current = _state.value
        if (!signedIn) {
            fetchJob?.cancel()
            followUpJob?.cancel()
            _state.value = current.copy(
                requiresLogin = true,
                loading = false,
                loadingMore = false,
                streaming = false,
                structuredPending = false,
                askingFollowUp = false,
                error = null,
            )
        } else if (current.requiresLogin) {
            _state.value = current.copy(requiresLogin = false, error = null)
            if (current.isOpen) {
                fetch(reset = true)
            }
        }
    }

    fun onContextChanged(newContext: PageAgentContext) {
        val current = _state.value
        if (newContext.signature == current.context.signature) return

        fetchJob?.cancel()
        followUpJob?.cancel()
        val shouldFetchNow = current.isOpen
        _state.value = current.copy(
            context = newContext,
            loading = false,
            loadingMore = false,
            streaming = false,
            structuredPending = false,
            askingFollowUp = false,
            stale = !shouldFetchNow,
            hasFetchedCurrentContext = false,
            assignedModel = null,
            headline = "",
            theory = "",
            summary = "",
            facts = emptyList(),
            questions = emptyList(),
            sources = emptyList(),
            agents = emptyList(),
            selectedAgentId = null,
            webSearchUsed = false,
            selectedOptions = emptyMap(),
            revealedAnswers = emptySet(),
            followUps = emptyList(),
            followUpSelectedOptions = emptyMap(),
            followUpRevealedAnswers = emptySet(),
            lastUserQuery = null,
            batch = 1,
            error = null,
            currentSessionId = null,
            viewingHistorySession = null,
            viewingHistoryMessages = emptyList(),
        )
        if (shouldFetchNow) {
            fetch(reset = true)
        }
    }

    fun open() {
        val current = _state.value
        if (!current.isOpen) {
            _state.value = current.copy(isOpen = true)
        }
        val latest = _state.value
        if (latest.stale || !latest.hasFetchedCurrentContext) {
            fetch(reset = true)
        }
    }

    fun close() {
        _state.value = _state.value.copy(isOpen = false)
    }

    fun selectAgent(agentId: String?) {
        val current = _state.value
        if (current.selectedAgentId == agentId) return
        _state.value = current.copy(
            selectedAgentId = agentId,
            selectedOptions = emptyMap(),
            revealedAnswers = emptySet(),
        )
    }

    fun refresh() {
        _state.value = _state.value.copy(historyOpen = false, viewingHistorySession = null)
        fetch(reset = true, userQuery = _state.value.lastUserQuery)
    }

    fun toggleHistory() {
        val current = _state.value
        val nextOpen = !current.historyOpen
        _state.value = current.copy(
            historyOpen = nextOpen,
            viewingHistorySession = null,
            viewingHistoryMessages = emptyList(),
            historyError = null,
        )
        if (nextOpen) {
            loadHistory()
        }
    }

    fun loadHistory() {
        val repo = chatRepository ?: return
        if (!isUserSignedIn()) {
            _state.value = _state.value.copy(
                historyLoading = false,
                historySessions = emptyList(),
                historyError = "Sign in to view your saved Agent History.",
            )
            return
        }
        _state.value = _state.value.copy(historyLoading = true, historyError = null)
        scope.launch {
            repo.chatSessions(prefix = AiHistorySessions.AGENT).fold(
                onSuccess = { res ->
                    _state.value = _state.value.copy(
                        historyLoading = false,
                        historySessions = res.sessions,
                        historyError = null,
                    )
                },
                onFailure = { err ->
                    _state.value = _state.value.copy(
                        historyLoading = false,
                        historyError = err.message?.takeIf { it.isNotBlank() }
                            ?: "Could not load Agent History.",
                    )
                },
            )
        }
    }

    fun openHistorySession(session: String) {
        val repo = chatRepository ?: return
        _state.value = _state.value.copy(
            viewingHistorySession = session,
            viewingHistoryMessages = emptyList(),
            viewingHistoryLoading = true,
            historyError = null,
        )
        scope.launch {
            repo.chatHistory(session = session, limit = 200).fold(
                onSuccess = { res ->
                    _state.value = _state.value.copy(
                        viewingHistoryLoading = false,
                        viewingHistoryMessages = res.messages,
                    )
                },
                onFailure = { err ->
                    _state.value = _state.value.copy(
                        viewingHistoryLoading = false,
                        historyError = err.message?.takeIf { it.isNotBlank() }
                            ?: "Could not load this saved conversation.",
                    )
                },
            )
        }
    }

    fun closeHistorySession() {
        _state.value = _state.value.copy(
            viewingHistorySession = null,
            viewingHistoryMessages = emptyList(),
            viewingHistoryLoading = false,
        )
    }

    fun deleteHistorySession(session: String) {
        val repo = chatRepository ?: return
        val previous = _state.value.historySessions
        _state.value = _state.value.copy(
            historySessions = previous.filterNot { it.session == session },
            viewingHistorySession = if (_state.value.viewingHistorySession == session) null else _state.value.viewingHistorySession,
            viewingHistoryMessages = if (_state.value.viewingHistorySession == session) emptyList() else _state.value.viewingHistoryMessages,
            historyError = null,
        )
        scope.launch {
            repo.clearChatHistory(session).onFailure { err ->
                _state.value = _state.value.copy(
                    historySessions = previous,
                    historyError = err.message?.takeIf { it.isNotBlank() }
                        ?: "Could not delete saved session.",
                )
            }
        }
    }

    private fun formatAgentAssistantContent(
        headline: String,
        theory: String,
        summary: String,
        facts: List<PageAgentFactDto>,
        questions: List<PageAgentQuestionDto>,
    ): String = buildString {
        if (headline.isNotBlank()) append("# ").append(headline.trim()).append("\n\n")
        if (theory.isNotBlank()) append("## Theory\n").append(theory.trim()).append("\n\n")
        if (summary.isNotBlank()) append(summary.trim()).append("\n\n")
        if (facts.isNotEmpty()) {
            append("## Key Facts\n")
            facts.forEach { fact ->
                append("- **").append(fact.label.trim()).append("**: ").append(fact.detail.trim()).append('\n')
            }
            append('\n')
        }
        if (questions.isNotEmpty()) {
            append("## Practice Questions\n")
            questions.forEachIndexed { idx, q ->
                append("${idx + 1}. ").append(q.question.trim()).append('\n')
                if (q.answer.isNotBlank()) append("   - Answer: ").append(q.answer.trim()).append('\n')
            }
        }
    }.trim()

    private fun persistAgentTurn(
        sessionId: String,
        userText: String,
        assistantText: String,
    ) {
        val repo = chatRepository ?: return
        if (!isUserSignedIn() || assistantText.isBlank()) return
        val cleanUser = userText.trim().ifBlank { "Agent briefing" }.take(12000)
        val cleanAssistant = assistantText.trim().take(120000)
        scope.launch {
            runCatching {
                repo.saveChatTurns(
                    session = sessionId,
                    messages = listOf(
                        AiChatHistoryMessageDto(role = "user", content = cleanUser),
                        AiChatHistoryMessageDto(role = "assistant", content = cleanAssistant),
                    ),
                )
            }
        }
    }

    fun updateCustomQuery(value: String) {
        _state.value = _state.value.copy(customQuery = value)
    }

    fun askFollowUpOnQuestion(questionText: String) {
        val clean = questionText.trim()
        if (clean.isEmpty()) return
        askCustom("Explain and expand with deeper steps & related questions on: $clean")
    }

    fun askCustom(rawQuery: String = _state.value.customQuery) {
        val trimmed = rawQuery.trim()
        val snapshot = _state.value
        if (trimmed.isEmpty() || snapshot.askingFollowUp) return
        if (!isUserSignedIn()) {
            _state.value = snapshot.copy(
                requiresLogin = true,
                askingFollowUp = false,
                error = null,
            )
            return
        }

        val history = buildConversationHistory(snapshot)
        val targetContext = snapshot.context
        val targetSignature = targetContext.signature
        val entryIndex = snapshot.followUps.size
        val pendingEntry = PageAgentFollowUpEntry(
            userPrompt = trimmed,
            loading = true,
        )

        _state.value = snapshot.copy(
            customQuery = "",
            askingFollowUp = true,
            lastUserQuery = trimmed,
            followUps = snapshot.followUps + pendingEntry,
        )

        followUpJob?.cancel()
        followUpJob = scope.launch {
            val request = PageAgentRequestDto(
                route = targetContext.route,
                template = targetContext.template.wireValue,
                pageTitle = targetContext.pageTitle,
                subject = targetContext.subject,
                topic = targetContext.topic,
                frameSummary = targetContext.frameSummary,
                userQuery = trimmed,
                batch = snapshot.batch,
                excludePrompts = snapshot.questions.mapNotNull { it.question.takeIf { s -> s.isNotBlank() } }.takeLast(15),
                history = history,
            )

            // Combined mode: stream live tree overview while fetching structured
            // facts, MCQs, and web sources in parallel.
            val streamer = chatRepository
            if (streamer != null) {
                askFollowUpCombined(
                    streamer = streamer,
                    request = request,
                    targetContext = targetContext,
                    history = history,
                    prompt = trimmed,
                    targetSignature = targetSignature,
                    entryIndex = entryIndex,
                )
                return@launch
            }

            val result = repository.fetch(request)
            val latest = _state.value
            if (latest.context.signature != targetSignature || entryIndex !in latest.followUps.indices) {
                return@launch
            }

            result.fold(
                onSuccess = { response ->
                    val resolvedEntry = PageAgentFollowUpEntry(
                        userPrompt = trimmed,
                        loading = false,
                        headline = response.headline.ifBlank { trimmed },
                        theory = response.theory,
                        summary = response.summary,
                        facts = response.keyFacts,
                        questions = response.questions,
                        agents = response.agents,
                        sources = response.sources,
                        webSearchUsed = response.webSearchUsed,
                        error = null,
                    )
                    val updatedList = latest.followUps.toMutableList().apply { set(entryIndex, resolvedEntry) }
                    val activeSessionId = latest.currentSessionId ?: AiHistorySessions.newThread(AiHistorySessions.AGENT)
                    _state.value = latest.copy(
                        askingFollowUp = false,
                        followUps = updatedList,
                        currentSessionId = activeSessionId,
                    )
                    persistAgentTurn(
                        activeSessionId,
                        trimmed,
                        formatAgentAssistantContent(
                            headline = resolvedEntry.headline,
                            theory = resolvedEntry.theory,
                            summary = resolvedEntry.summary,
                            facts = resolvedEntry.facts,
                            questions = resolvedEntry.questions,
                        ),
                    )
                },
                onFailure = { err ->
                    if ((err as? HttpException)?.status == 401) {
                        val updatedList = latest.followUps.dropLast(1)
                        _state.value = latest.copy(
                            requiresLogin = true,
                            askingFollowUp = false,
                            followUps = updatedList,
                            error = null,
                        )
                    } else {
                        val failedEntry = pendingEntry.copy(
                            loading = false,
                            error = friendlyError(err, "Could not get follow-up reply. Try again."),
                        )
                        val updatedList = latest.followUps.toMutableList().apply { set(entryIndex, failedEntry) }
                        _state.value = latest.copy(
                            askingFollowUp = false,
                            followUps = updatedList,
                        )
                    }
                },
            )
        }
    }

    /**
     * Runs live SSE streaming + structured Page Agent fetch in combination for a
     * follow-up question: the classification-tree explanation streams live
     * token-by-token while facts, MCQs, and web sources load concurrently and
     * merge without overwriting streamed prose.
     */
    private suspend fun askFollowUpCombined(
        streamer: AiChatRepository,
        request: PageAgentRequestDto,
        targetContext: PageAgentContext,
        history: List<PageAgentChatTurnDto>,
        prompt: String,
        targetSignature: String,
        entryIndex: Int,
    ) {
        val activeWidget = com.ravikisan.platform.compose.ui.components.chat.ChatStudyWidgetStore.current()
        val turns = buildList {
            add(AiChatTurn(role = "system", content = activeWidget.instruction))
            addAll(history.map { AiChatTurn(role = it.role, content = it.content) })
            add(AiChatTurn(role = "user", content = buildStreamPrompt(targetContext, prompt)))
        }
        var acc = ""
        var streamError: Throwable? = null
        var structuredError: Throwable? = null
        var streamSaw401 = false
        var structuredSaw401 = false

        fun updateEntry(transform: (PageAgentFollowUpEntry) -> PageAgentFollowUpEntry) {
            val latest = _state.value
            if (latest.context.signature != targetSignature || entryIndex !in latest.followUps.indices) return
            val updated = latest.followUps.toMutableList().apply {
                set(entryIndex, transform(get(entryIndex)))
            }
            _state.value = latest.copy(followUps = updated)
        }

        coroutineScope {
            launch {
                try {
                    streamer.streamChat(turns = turns, subject = targetContext.subject).collect { chunk ->
                        if (chunk is AiStreamChunk.Content && chunk.text.isNotEmpty()) {
                            acc += chunk.text
                            updateEntry { entry ->
                                entry.copy(
                                    loading = false,
                                    streaming = true,
                                    headline = entry.headline.ifBlank { prompt },
                                    summary = acc,
                                    error = null,
                                )
                            }
                        }
                    }
                    if (acc.isNotBlank()) {
                        updateEntry { entry ->
                            entry.copy(
                                loading = false,
                                streaming = false,
                                headline = entry.headline.ifBlank { prompt },
                                summary = acc,
                                error = null,
                            )
                        }
                    }
                } catch (cancelled: CancellationException) {
                    throw cancelled
                } catch (t: Throwable) {
                    streamError = t
                    if ((t as? HttpException)?.status == 401) streamSaw401 = true
                    updateEntry { it.copy(streaming = false) }
                }
            }

            launch {
                val result = repository.fetch(request)
                result.fold(
                    onSuccess = { response ->
                        updateEntry { entry ->
                            entry.copy(
                                loading = false,
                                headline = response.headline.ifBlank { entry.headline.ifBlank { prompt } },
                                theory = entry.theory.ifBlank { response.theory },
                                summary = if (entry.summary.isBlank()) response.summary else entry.summary,
                                facts = response.keyFacts,
                                questions = response.questions,
                                agents = response.agents,
                                sources = response.sources,
                                webSearchUsed = response.webSearchUsed || entry.webSearchUsed,
                                error = null,
                            )
                        }
                    },
                    onFailure = { err ->
                        structuredError = err
                        if ((err as? HttpException)?.status == 401) structuredSaw401 = true
                    },
                )
            }
        }

        val latest = _state.value
        if (latest.context.signature != targetSignature || entryIndex !in latest.followUps.indices) {
            return
        }
        val entry = latest.followUps[entryIndex]
        val isEmpty = entry.theory.isBlank() && entry.summary.isBlank() && entry.facts.isEmpty() && entry.questions.isEmpty()
        if (isEmpty && (streamSaw401 || structuredSaw401)) {
            _state.value = latest.copy(
                requiresLogin = true,
                askingFollowUp = false,
                followUps = latest.followUps.take(entryIndex),
                error = null,
            )
            return
        }
        val finalEntry = if (isEmpty) {
            val errMsg = friendlyError(structuredError ?: streamError, "Could not get follow-up reply. Try again.")
            entry.copy(loading = false, streaming = false, error = errMsg)
        } else {
            entry.copy(loading = false, streaming = false)
        }
        val finalList = latest.followUps.toMutableList().apply { set(entryIndex, finalEntry) }
        val activeSessionId = if (!isEmpty) {
            latest.currentSessionId ?: AiHistorySessions.newThread(AiHistorySessions.AGENT)
        } else {
            latest.currentSessionId
        }
        _state.value = latest.copy(
            askingFollowUp = false,
            followUps = finalList,
            currentSessionId = activeSessionId,
        )
        if (!isEmpty && activeSessionId != null) {
            val savedAssistant = formatAgentAssistantContent(
                headline = finalEntry.headline,
                theory = finalEntry.theory,
                summary = finalEntry.summary,
                facts = finalEntry.facts,
                questions = finalEntry.questions,
            )
            persistAgentTurn(activeSessionId, prompt, savedAssistant)
        }
    }

    private fun buildStreamPrompt(context: PageAgentContext, question: String): String = buildString {
        append("Active page: \"").append(context.pageTitle).append('"')
        append(" (route: ").append(context.route).append(", mode: ").append(context.template.badge).append(')')
        context.subject?.takeIf { it.isNotBlank() }?.let { append(" | Subject: ").append(it) }
        context.topic?.takeIf { it.isNotBlank() }?.let { append(" | Topic: ").append(it) }
        context.frameSummary?.takeIf { it.isNotBlank() }?.let {
            append("\nVisible page content: ").append(it.take(500))
        }
        append("\n\nQuestion: ").append(question)
        val ioeText = listOfNotNull(
            context.route, context.pageTitle, context.subject, context.topic, context.frameSummary,
        ).joinToString(" ").lowercase()
        val scopeLine = if ("ioe" in ioeText) {
            "Scope: education only — NEB Class 11/12, CEE, and IOE (this is an IOE portal/related page). Show only education info/facts in that scope; never other boards/exams or non-education content."
        } else {
            "Scope: education only — NEB Class 11/12 and CEE. Show only education info/facts in that scope; IOE only on IOE portal/related pages, never other boards/exams or non-education content. If the question is outside NEB/CEE education scope, say so in one line and redirect to the closest in-scope study help instead of inventing facts."
        }
        append("\n\n").append(scopeLine)
        append(
            "\n\nReply with THEORY FIRST, then a deep, well-organized classification tree that teaches maximum detail concisely (like the app's tutor):\n" +
                "- Start with `# <Head Topic>`.\n" +
                "- THEORY FIRST: next write `## Theory` and teach the root first — what it IS, the law/definition/condition it rests on, then EVERY idea it needs in the order it builds (one idea per step: terminology, mechanism/structure, governing formula with units, conditions, exceptions, exam traps) as compact `- ` bullet notes. Never merge theory into the tree or repeat it there.\n" +
                "- THEN the classification tree: use numbered primary branches `## 1. <Branch>`, `## 2. <Branch>`, `## 3. <Branch>` (add as many natural branches as the topic needs, e.g. 3 to 6+).\n" +
                "- Break sub-concepts deeper using `### <Secondary Branch>`, `#### <Tertiary Branch>`, `##### <Tetra Branch>`, and `###### <Penta Branch>` wherever sub-classification clarifies.\n" +
                "- Under every branch write compact, dense `- ` bullet notes (one clear fact per bullet: definitions, formulas with units, rules, worked examples, contrasts, exceptions, and exam traps). Avoid long paragraphs.",
        )
    }

    fun fetchMore() {
        val current = _state.value
        if (current.loading || current.loadingMore) return
        fetch(reset = false, userQuery = current.lastUserQuery)
    }

    fun selectMcqOption(questionIndex: Int, optionIndex: Int) {
        val current = _state.value
        if (current.selectedOptions.containsKey(questionIndex)) return
        _state.value = current.copy(
            selectedOptions = current.selectedOptions + (questionIndex to optionIndex),
            revealedAnswers = current.revealedAnswers + questionIndex,
        )
    }

    fun toggleRevealAnswer(questionIndex: Int) {
        val current = _state.value
        val updated = if (questionIndex in current.revealedAnswers) {
            current.revealedAnswers - questionIndex
        } else {
            current.revealedAnswers + questionIndex
        }
        _state.value = current.copy(revealedAnswers = updated)
    }

    fun selectFollowUpMcqOption(followUpIndex: Int, questionIndex: Int, optionIndex: Int) {
        val key = "$followUpIndex:$questionIndex"
        val current = _state.value
        if (current.followUpSelectedOptions.containsKey(key)) return
        _state.value = current.copy(
            followUpSelectedOptions = current.followUpSelectedOptions + (key to optionIndex),
            followUpRevealedAnswers = current.followUpRevealedAnswers + key,
        )
    }

    fun toggleFollowUpReveal(followUpIndex: Int, questionIndex: Int) {
        val key = "$followUpIndex:$questionIndex"
        val current = _state.value
        val updated = if (key in current.followUpRevealedAnswers) {
            current.followUpRevealedAnswers - key
        } else {
            current.followUpRevealedAnswers + key
        }
        _state.value = current.copy(followUpRevealedAnswers = updated)
    }

    private fun buildConversationHistory(snapshot: PageAgentUiState): List<PageAgentChatTurnDto> {
        val turns = mutableListOf<PageAgentChatTurnDto>()
        if (snapshot.theory.isNotBlank() || snapshot.summary.isNotBlank()) {
            val initialContextDigest = buildString {
                if (snapshot.theory.isNotBlank()) append(snapshot.theory).append('\n')
                append(snapshot.summary)
                if (snapshot.questions.isNotEmpty()) {
                    append("\nGenerated questions covered: ")
                    append(snapshot.questions.take(4).joinToString("; ") { it.question })
                }
            }.take(950)
            turns.add(PageAgentChatTurnDto(role = "assistant", content = initialContextDigest))
        }
        snapshot.followUps.filter { !it.loading && it.error == null }.forEach { entry ->
            turns.add(PageAgentChatTurnDto(role = "user", content = entry.userPrompt.take(500)))
            val assistantText = buildString {
                if (entry.theory.isNotBlank()) append(entry.theory).append('\n')
                append(entry.summary.ifBlank {
                    entry.facts.joinToString("; ") { "${it.label}: ${it.detail}" }
                })
            }.take(950)
            if (assistantText.isNotBlank()) {
                turns.add(PageAgentChatTurnDto(role = "assistant", content = assistantText))
            }
        }
        return turns.takeLast(10)
    }

    private fun fetch(reset: Boolean, userQuery: String? = null) {
        val snapshot = _state.value
        if (!isUserSignedIn()) {
            fetchJob?.cancel()
            _state.value = snapshot.copy(
                requiresLogin = true,
                loading = false,
                loadingMore = false,
                error = null,
            )
            return
        }
        val targetContext = snapshot.context
        val targetSignature = targetContext.signature
        val targetBatch = if (reset) 1 else snapshot.batch + 1
        val excludes = if (reset) {
            emptyList()
        } else {
            snapshot.questions.mapNotNull { q -> q.question.takeIf { it.isNotBlank() } }.takeLast(15)
        }

        fetchJob?.cancel()
        _state.value = snapshot.copy(
            loading = reset,
            loadingMore = !reset,
            streaming = false,
            structuredPending = false,
            error = null,
            lastUserQuery = userQuery,
        )

        val streamer = chatRepository
        if (reset && streamer != null) {
            fetchJob = scope.launch {
                fetchCombined(
                    streamer = streamer,
                    targetContext = targetContext,
                    userQuery = userQuery,
                    targetSignature = targetSignature,
                    targetBatch = targetBatch,
                )
            }
            return
        }

        fetchJob = scope.launch {
            val request = PageAgentRequestDto(
                route = targetContext.route,
                template = targetContext.template.wireValue,
                pageTitle = targetContext.pageTitle,
                subject = targetContext.subject,
                topic = targetContext.topic,
                frameSummary = targetContext.frameSummary,
                userQuery = userQuery,
                batch = targetBatch,
                excludePrompts = excludes,
            )

            val result = repository.fetch(request)
            val latest = _state.value
            if (latest.context.signature != targetSignature) {
                return@launch
            }

            result.fold(
                onSuccess = { response ->
                    val mergedFacts = if (reset) {
                        response.keyFacts
                    } else {
                        mergeFacts(latest.facts, response.keyFacts)
                    }

                    val mergedQuestions = if (reset) {
                        response.questions
                    } else {
                        mergeQuestions(latest.questions, response.questions)
                    }

                    val mergedSources = if (reset) {
                        response.sources
                    } else {
                        mergeSources(latest.sources, response.sources)
                    }

                    val mergedAgents = if (reset) {
                        response.agents
                    } else {
                        mergeAgents(latest.agents, response.agents)
                    }

                    val activeSessionId = if (reset) {
                        AiHistorySessions.newThread(AiHistorySessions.AGENT)
                    } else {
                        latest.currentSessionId ?: AiHistorySessions.newThread(AiHistorySessions.AGENT)
                    }
                    val resolvedHeadline = response.headline.ifBlank { targetContext.pageTitle }
                    val resolvedTheory = if (reset || latest.theory.isBlank()) response.theory else latest.theory
                    val resolvedSummary = if (reset || latest.summary.isBlank()) response.summary else latest.summary
                    _state.value = latest.copy(
                        loading = false,
                        loadingMore = false,
                        stale = false,
                        hasFetchedCurrentContext = true,
                        assignedModel = response.assignedModel,
                        headline = resolvedHeadline,
                        theory = resolvedTheory,
                        summary = resolvedSummary,
                        facts = mergedFacts,
                        questions = mergedQuestions,
                        sources = mergedSources,
                        agents = mergedAgents,
                        selectedAgentId = if (reset) null else latest.selectedAgentId,
                        webSearchUsed = response.webSearchUsed || latest.webSearchUsed,
                        selectedOptions = if (reset) emptyMap() else latest.selectedOptions,
                        revealedAnswers = if (reset) emptySet() else latest.revealedAnswers,
                        batch = targetBatch,
                        currentSessionId = activeSessionId,
                        error = null,
                    )
                    val userPrompt = userQuery?.takeIf { it.isNotBlank() }
                        ?: "Agent briefing · ${targetContext.pageTitle} (${targetContext.route})"
                    persistAgentTurn(
                        activeSessionId,
                        userPrompt,
                        formatAgentAssistantContent(
                            headline = resolvedHeadline,
                            theory = resolvedTheory,
                            summary = resolvedSummary,
                            facts = response.keyFacts,
                            questions = response.questions,
                        ),
                    )
                },
                onFailure = { err ->
                    val status = (err as? HttpException)?.status
                    if (status == 401) {
                        _state.value = latest.copy(
                            requiresLogin = true,
                            loading = false,
                            loadingMore = false,
                            error = null,
                        )
                    } else {
                        _state.value = latest.copy(
                            loading = false,
                            loadingMore = false,
                            error = friendlyError(err, "Could not reach the AI Page Agent. Tap Retry."),
                        )
                    }
                },
            )
        }
    }

    /**
     * Combined initial page load: runs live SSE tree streaming and structured
     * `/api/ai/page-agent` fetch concurrently. The classification tree streams
     * immediately word-by-word while facts, MCQs, and web sources arrive in
     * parallel and merge without overwriting streamed content.
     */
    private suspend fun fetchCombined(
        streamer: AiChatRepository,
        targetContext: PageAgentContext,
        userQuery: String?,
        targetSignature: String,
        targetBatch: Int,
    ) {
        val question = userQuery?.takeIf { it.isNotBlank() }
            ?: "Teach the theory first (root definition/law/mechanism in building order), then build a complete, deep multi-level classification tree of key concepts, formulas, rules, examples, and exam traps for this active page."
        val turns = listOf(AiChatTurn(role = "user", content = buildStreamPrompt(targetContext, question)))
        val request = PageAgentRequestDto(
            route = targetContext.route,
            template = targetContext.template.wireValue,
            pageTitle = targetContext.pageTitle,
            subject = targetContext.subject,
            topic = targetContext.topic,
            frameSummary = targetContext.frameSummary,
            userQuery = userQuery,
            batch = targetBatch,
            excludePrompts = emptyList(),
        )

        val initial = _state.value
        if (initial.context.signature == targetSignature) {
            _state.value = initial.copy(structuredPending = true)
        }

        var acc = ""
        var streamError: Throwable? = null
        var structuredError: Throwable? = null
        var streamSaw401 = false
        var structuredSaw401 = false

        coroutineScope {
            launch {
                try {
                    streamer.streamChat(turns = turns, subject = targetContext.subject).collect { chunk ->
                        if (chunk is AiStreamChunk.Content && chunk.text.isNotEmpty()) {
                            acc += chunk.text
                            val latest = _state.value
                            if (latest.context.signature == targetSignature) {
                                _state.value = latest.copy(
                                    loading = false,
                                    streaming = true,
                                    hasFetchedCurrentContext = true,
                                    headline = latest.headline.ifBlank { targetContext.pageTitle },
                                    summary = acc,
                                    batch = targetBatch,
                                    error = null,
                                )
                            }
                        }
                    }
                    if (acc.isNotBlank()) {
                        val latest = _state.value
                        if (latest.context.signature == targetSignature) {
                            _state.value = latest.copy(
                                loading = false,
                                streaming = false,
                                stale = false,
                                hasFetchedCurrentContext = true,
                                headline = latest.headline.ifBlank { targetContext.pageTitle },
                                summary = acc,
                                batch = targetBatch,
                                error = null,
                            )
                        }
                    }
                } catch (cancelled: CancellationException) {
                    throw cancelled
                } catch (t: Throwable) {
                    streamError = t
                    if ((t as? HttpException)?.status == 401) streamSaw401 = true
                    val latest = _state.value
                    if (latest.context.signature == targetSignature) {
                        if (acc.isNotBlank()) {
                            _state.value = latest.copy(
                                loading = false,
                                streaming = false,
                                stale = false,
                                hasFetchedCurrentContext = true,
                                summary = acc,
                            )
                        } else if (streamSaw401) {
                            _state.value = latest.copy(
                                requiresLogin = true,
                                loading = false,
                                streaming = false,
                                structuredPending = false,
                                error = null,
                            )
                        } else {
                            _state.value = latest.copy(streaming = false)
                        }
                    }
                }
            }

            launch {
                val result = repository.fetch(request)
                val latest = _state.value
                if (latest.context.signature != targetSignature) return@launch
                result.fold(
                    onSuccess = { response ->
                        _state.value = latest.copy(
                            loading = false,
                            loadingMore = false,
                            structuredPending = false,
                            stale = false,
                            hasFetchedCurrentContext = true,
                            assignedModel = response.assignedModel,
                            headline = response.headline.ifBlank { latest.headline.ifBlank { targetContext.pageTitle } },
                            theory = latest.theory.ifBlank { response.theory },
                            summary = if (latest.summary.isBlank()) response.summary else latest.summary,
                            facts = response.keyFacts,
                            questions = response.questions,
                            sources = response.sources,
                            agents = response.agents,
                            selectedAgentId = null,
                            webSearchUsed = response.webSearchUsed || latest.webSearchUsed,
                            selectedOptions = emptyMap(),
                            revealedAnswers = emptySet(),
                            batch = targetBatch,
                            error = null,
                        )
                    },
                    onFailure = { err ->
                        structuredError = err
                        if ((err as? HttpException)?.status == 401) {
                            structuredSaw401 = true
                            _state.value = latest.copy(
                                requiresLogin = true,
                                loading = false,
                                streaming = false,
                                structuredPending = false,
                                error = null,
                            )
                        } else {
                            _state.value = latest.copy(structuredPending = false)
                        }
                    },
                )
            }
        }

        val latest = _state.value
        if (latest.context.signature != targetSignature) return
        val nothingLoaded = latest.theory.isBlank() && latest.summary.isBlank() && latest.facts.isEmpty() && latest.questions.isEmpty()
        if (!latest.requiresLogin && nothingLoaded && (streamSaw401 || structuredSaw401)) {
            _state.value = latest.copy(
                requiresLogin = true,
                loading = false,
                loadingMore = false,
                streaming = false,
                structuredPending = false,
                error = null,
            )
            return
        }
        val finalError = if (!latest.requiresLogin && nothingLoaded) {
            friendlyError(structuredError ?: streamError, "Could not reach the AI Page Agent. Tap Retry.")
        } else {
            null
        }
        val savedSessionId = if (!latest.requiresLogin && !nothingLoaded) {
            AiHistorySessions.newThread(AiHistorySessions.AGENT)
        } else {
            latest.currentSessionId
        }
        _state.value = latest.copy(
            loading = false,
            loadingMore = false,
            streaming = false,
            structuredPending = false,
            currentSessionId = savedSessionId,
            error = finalError,
        )
        if (!latest.requiresLogin && !nothingLoaded && savedSessionId != null) {
            val userPrompt = userQuery?.takeIf { it.isNotBlank() }
                ?: "Agent briefing · ${targetContext.pageTitle} (${targetContext.route})"
            val savedAssistant = formatAgentAssistantContent(
                headline = latest.headline.ifBlank { targetContext.pageTitle },
                theory = latest.theory,
                summary = latest.summary,
                facts = latest.facts,
                questions = latest.questions,
            )
            persistAgentTurn(savedSessionId, userPrompt, savedAssistant)
        }
    }

    private fun mergeFacts(
        existing: List<PageAgentFactDto>,
        incoming: List<PageAgentFactDto>,
    ): List<PageAgentFactDto> {
        val seen = existing.map { it.label.trim().lowercase() }.toHashSet()
        return existing + incoming.filter { seen.add(it.label.trim().lowercase()) }
    }

    private fun mergeQuestions(
        existing: List<PageAgentQuestionDto>,
        incoming: List<PageAgentQuestionDto>,
    ): List<PageAgentQuestionDto> {
        val seen = existing.map { it.question.trim().lowercase() }.toHashSet()
        return existing + incoming.filter { seen.add(it.question.trim().lowercase()) }
    }

    private fun mergeSources(
        existing: List<PageAgentSourceDto>,
        incoming: List<PageAgentSourceDto>,
    ): List<PageAgentSourceDto> {
        val seen = existing.map { it.url }.toHashSet()
        return existing + incoming.filter { seen.add(it.url) }
    }

    private fun mergeAgents(
        existing: List<PageAgentLaneDto>,
        incoming: List<PageAgentLaneDto>,
    ): List<PageAgentLaneDto> {
        if (existing.isEmpty()) return incoming
        val incomingById = incoming.associateBy { it.agentId }
        val updated = existing.map { prev ->
            val next = incomingById[prev.agentId] ?: return@map prev
            prev.copy(
                assignedModel = next.assignedModel,
                headline = prev.headline.ifBlank { next.headline },
                theory = prev.theory.ifBlank { next.theory },
                summary = prev.summary.ifBlank { next.summary },
                keyFacts = mergeFacts(prev.keyFacts, next.keyFacts),
                questions = mergeQuestions(prev.questions, next.questions),
                sources = mergeSources(prev.sources, next.sources),
                webSearchUsed = prev.webSearchUsed || next.webSearchUsed,
            )
        }
        val existingIds = existing.map { it.agentId }.toHashSet()
        return updated + incoming.filter { it.agentId !in existingIds }
    }

    override fun onCleared() {
        fetchJob?.cancel()
        followUpJob?.cancel()
        if (ownsScope) {
            scope.cancel()
        }
        super.onCleared()
    }
}
