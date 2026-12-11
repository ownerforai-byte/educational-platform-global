package com.ravikisan.platform.compose.ui.components.agent

import androidx.lifecycle.ViewModel
import com.ravikisan.platform.compose.core.contract.PageAgentChatTurnDto
import com.ravikisan.platform.compose.core.contract.PageAgentFactDto
import com.ravikisan.platform.compose.core.contract.PageAgentLaneDto
import com.ravikisan.platform.compose.core.contract.PageAgentModelDto
import com.ravikisan.platform.compose.core.contract.PageAgentQuestionDto
import com.ravikisan.platform.compose.core.contract.PageAgentRequestDto
import com.ravikisan.platform.compose.core.contract.PageAgentSourceDto
import com.ravikisan.platform.compose.core.safeCoroutineExceptionHandler
import com.ravikisan.platform.compose.data.repository.PageAgentRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

data class PageAgentFollowUpEntry(
    val userPrompt: String,
    val loading: Boolean = false,
    val headline: String = "",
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
    val askingFollowUp: Boolean = false,
    val stale: Boolean = true,
    val hasFetchedCurrentContext: Boolean = false,
    val assignedModel: PageAgentModelDto? = null,
    val headline: String = "",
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
    val error: String? = null,
)

@HiltViewModel
class PageAgentViewModel @Inject constructor(
    private val repository: PageAgentRepository,
) : ViewModel() {

    constructor(
        repository: PageAgentRepository,
        scope: CoroutineScope,
    ) : this(repository) {
        this.scope = scope
        this.ownsScope = false
    }

    internal var scope: CoroutineScope =
        CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate + safeCoroutineExceptionHandler)
    private var ownsScope: Boolean = true

    private val _state = MutableStateFlow(PageAgentUiState())
    val state: StateFlow<PageAgentUiState> = _state.asStateFlow()

    private var fetchJob: Job? = null
    private var followUpJob: Job? = null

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
            askingFollowUp = false,
            stale = !shouldFetchNow,
            hasFetchedCurrentContext = false,
            assignedModel = null,
            headline = "",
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
        fetch(reset = true, userQuery = _state.value.lastUserQuery)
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
                        summary = response.summary,
                        facts = response.keyFacts,
                        questions = response.questions,
                        agents = response.agents,
                        sources = response.sources,
                        webSearchUsed = response.webSearchUsed,
                        error = null,
                    )
                    val updatedList = latest.followUps.toMutableList().apply { set(entryIndex, resolvedEntry) }
                    _state.value = latest.copy(
                        askingFollowUp = false,
                        followUps = updatedList,
                    )
                },
                onFailure = { err ->
                    val failedEntry = pendingEntry.copy(
                        loading = false,
                        error = err.message?.takeIf { it.isNotBlank() }
                            ?: "Could not get follow-up reply. Try again.",
                    )
                    val updatedList = latest.followUps.toMutableList().apply { set(entryIndex, failedEntry) }
                    _state.value = latest.copy(
                        askingFollowUp = false,
                        followUps = updatedList,
                    )
                },
            )
        }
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
        if (snapshot.summary.isNotBlank()) {
            val initialContextDigest = buildString {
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
            val assistantText = entry.summary.ifBlank {
                entry.facts.joinToString("; ") { "${it.label}: ${it.detail}" }
            }.take(950)
            if (assistantText.isNotBlank()) {
                turns.add(PageAgentChatTurnDto(role = "assistant", content = assistantText))
            }
        }
        return turns.takeLast(10)
    }

    private fun fetch(reset: Boolean, userQuery: String? = null) {
        val snapshot = _state.value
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
            error = null,
            lastUserQuery = userQuery,
        )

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

                    _state.value = latest.copy(
                        loading = false,
                        loadingMore = false,
                        stale = false,
                        hasFetchedCurrentContext = true,
                        assignedModel = response.assignedModel,
                        headline = response.headline.ifBlank { targetContext.pageTitle },
                        summary = if (reset || latest.summary.isBlank()) response.summary else latest.summary,
                        facts = mergedFacts,
                        questions = mergedQuestions,
                        sources = mergedSources,
                        agents = mergedAgents,
                        selectedAgentId = if (reset) null else latest.selectedAgentId,
                        webSearchUsed = response.webSearchUsed || latest.webSearchUsed,
                        selectedOptions = if (reset) emptyMap() else latest.selectedOptions,
                        revealedAnswers = if (reset) emptySet() else latest.revealedAnswers,
                        batch = targetBatch,
                        error = null,
                    )
                },
                onFailure = { err ->
                    _state.value = latest.copy(
                        loading = false,
                        loadingMore = false,
                        error = err.message?.takeIf { it.isNotBlank() }
                            ?: "Could not reach the AI Page Agent. Tap Retry.",
                    )
                },
            )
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
