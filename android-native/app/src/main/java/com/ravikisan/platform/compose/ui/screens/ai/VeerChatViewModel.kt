package com.ravikisan.platform.compose.ui.screens.ai

import androidx.lifecycle.ViewModel
import com.ravikisan.platform.compose.core.contract.AiChatHistoryMessageDto
import com.ravikisan.platform.compose.core.contract.ChatSessionSummaryDto
import com.ravikisan.platform.compose.core.contract.UserDto
import com.ravikisan.platform.compose.core.network.HttpException
import com.ravikisan.platform.compose.core.safeCoroutineExceptionHandler
import com.ravikisan.platform.compose.data.repository.AiChatRepository
import com.ravikisan.platform.compose.data.repository.AiChatTurn
import com.ravikisan.platform.compose.data.repository.AiStreamChunk
import com.ravikisan.platform.compose.data.session.SessionStore
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

/**
 * Veer chat state — syncs the website's `/chat` (`TutorConsole` + `ChatHome`)
 * feature set over the real `POST /api/ai {messages, stream:true}` SSE channel:
 *
 * - Subject mode picker (`General`, `Physics`, `Chemistry`, `Biology`, `Mathematics`, `नेपाली`, `Grammar`)
 * - Knowledge / Ideas / Derivations lens switcher + mode starters
 * - Recent Chats strip (up to 3 non-classroom threads) + saved session switching & new chat
 * - Prompt enhancer (`POST /api/ai/enhance`), photo attachments, and SSE phase + SVG figure streaming
 * - Live `/api/ai/status` health dot + `/api/ai/spark` meter
 *
 * Keeps `constructor(stream: ChatEventStream, scope: CoroutineScope)` backwards-compatible
 * with all existing JVM unit tests in `VeerChatViewModelTest`.
 */
@HiltViewModel
class VeerChatViewModel private constructor(
    private val stream: ChatEventStream,
    private val repository: AiChatRepository?,
    private val sessionStore: SessionStore?,
    private val prefs: AiConsolePrefs?,
    overrideScope: CoroutineScope?,
    private val appContext: android.content.Context? = null,
) : ViewModel() {

    @Inject
    constructor(
        stream: ChatEventStream,
        repository: AiChatRepository,
        sessionStore: SessionStore,
        prefs: AiConsolePrefs,
        @dagger.hilt.android.qualifiers.ApplicationContext appContext: android.content.Context,
    ) : this(stream, repository, sessionStore, prefs, null, appContext) {
        refresh()
    }

    /** Test constructor: injectable scope (Dispatchers.Unconfined on the JVM). */
    constructor(stream: ChatEventStream, scope: CoroutineScope) :
        this(stream, null, null, null, scope)

    /** Test constructor for repository + account-isolation tests. */
    internal constructor(
        stream: ChatEventStream,
        repository: AiChatRepository,
        sessionStore: SessionStore,
        prefs: AiConsolePrefs?,
        scope: CoroutineScope,
    ) : this(stream, repository, sessionStore, prefs, scope, null) {
        refresh()
    }

    internal var scope: CoroutineScope =
        overrideScope ?: CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate + safeCoroutineExceptionHandler)

    private val _messages = MutableStateFlow<List<ChatMessage>>(emptyList())
    val messages: StateFlow<List<ChatMessage>> = _messages.asStateFlow()

    private val _isStreaming = MutableStateFlow(false)
    val isStreaming: StateFlow<Boolean> = _isStreaming.asStateFlow()

    private val _phase = MutableStateFlow<String?>(null)
    val phase: StateFlow<String?> = _phase.asStateFlow()

    private val _error = MutableStateFlow<String?>(null)
    val error: StateFlow<String?> = _error.asStateFlow()

    private val _errorStatus = MutableStateFlow<Int?>(null)
    val errorStatus: StateFlow<Int?> = _errorStatus.asStateFlow()

    private val _mode = MutableStateFlow("General")
    val mode: StateFlow<String> = _mode.asStateFlow()

    private val _lens = MutableStateFlow("Knowledge")
    val lens: StateFlow<String> = _lens.asStateFlow()

    private val _online = MutableStateFlow<Boolean?>(null)
    val online: StateFlow<Boolean?> = _online.asStateFlow()

    private val _user = MutableStateFlow<UserDto?>(null)
    val user: StateFlow<UserDto?> = _user.asStateFlow()

    private val _spark = MutableStateFlow(SparkStripState())
    val spark: StateFlow<SparkStripState> = _spark.asStateFlow()

    private val _sessions = MutableStateFlow<List<ChatSessionSummaryDto>>(emptyList())
    val sessions: StateFlow<List<ChatSessionSummaryDto>> = _sessions.asStateFlow()

    private val _activeSession = MutableStateFlow(AiHistorySessions.VEER)
    val activeSession: StateFlow<String> = _activeSession.asStateFlow()

    private val _enhancing = MutableStateFlow(false)
    val enhancing: StateFlow<Boolean> = _enhancing.asStateFlow()

    private val _enhancedDraft = MutableStateFlow<String?>(null)
    val enhancedDraft: StateFlow<String?> = _enhancedDraft.asStateFlow()

    private val _attachments = MutableStateFlow<List<String>>(emptyList())
    val attachments: StateFlow<List<String>> = _attachments.asStateFlow()

    private var streamJob: Job? = null
    private var lastUserId: String? = null
    private var hasRefreshedUser: Boolean = false
    private var manualNewChat: Boolean = false

    init {
        _messages.value = listOf(INITIAL_GREETING)
    }

    fun refresh() {
        val repo = repository ?: return
        val store = sessionStore ?: return
        val currentUser = store.getUser()
        val newUserId = currentUser?.id
        if (hasRefreshedUser && newUserId != lastUserId) {
            stopStreaming()
            manualNewChat = false
            _messages.value = listOf(INITIAL_GREETING)
            _sessions.value = emptyList()
            _activeSession.value = AiHistorySessions.VEER
            _attachments.value = emptyList()
            clearError()
        }
        hasRefreshedUser = true
        lastUserId = newUserId
        com.ravikisan.platform.compose.ui.components.chat.ChatStudyWidgetStore.syncForUser(currentUser)
        _user.value = currentUser
        scope.launch {
            _online.value = repo.status().online
            _spark.value = loadSparkStrip(repo, currentUser)
            prefs?.read(PREF_CONSOLE_MODE)?.takeIf { saved ->
                AI_CONSOLE_MODES.any { it.id == saved }
            }?.let { _mode.value = it }
                ?: run {
                    // No explicit mode chosen yet → honour the Settings language
                    // choice (owner 2026-12-08: language translation of the AI).
                    val appLanguage = appContext
                        ?.getSharedPreferences("rn_appearance", android.content.Context.MODE_PRIVATE)
                        ?.getString("language", "en")
                    if (appLanguage == "ne") _mode.value = "नेपाली"
                }
            if (store.isSignedIn) {
                repo.chatSessions().onSuccess { res ->
                    // Only Veer's own threads (legacy `default` + `c-*`). Other AI
                    // surfaces namespace under `tool:*` / `subj:*` and list their own.
                    val mine = res.sessions.filter { AiHistorySessions.isVeer(it.session) }
                    _sessions.value = mine
                    // `prefs.read` is suspend, so the restore hops onto the scope.
                    launch { restoreActiveSession(store, mine.map { it.session }) }
                }
            } else {
                _sessions.value = emptyList()
            }
        }
    }

    fun clearError() {
        _error.value = null
        _errorStatus.value = null
    }

    fun selectMode(modeId: String) {
        if (AI_CONSOLE_MODES.none { it.id == modeId }) return
        _mode.value = modeId
        scope.launch { prefs?.write(PREF_CONSOLE_MODE, modeId) }
    }

    fun selectLens(lensLabel: String) {
        _lens.value = lensLabel
    }

    fun addAttachment(dataUrl: String) {
        val list = _attachments.value
        if (list.size < 4) {
            _attachments.value = list + dataUrl
        }
    }

    fun removeAttachment(index: Int) {
        val list = _attachments.value
        if (index in list.indices) {
            _attachments.value = list.filterIndexed { i, _ -> i != index }
        }
    }

    fun setLocalError(message: String) {
        _error.value = message
        _errorStatus.value = null
    }

    fun newConversation() {
        if (_isStreaming.value) return
        val id = "c-${System.currentTimeMillis().toString(36)}${(0..999).random().toString(36)}"
        manualNewChat = true
        _activeSession.value = id
        _messages.value = listOf(INITIAL_GREETING)
        _attachments.value = emptyList()
        clearError()
        persistActiveSession(id)
    }

    /** Deletes one saved Veer thread for the signed-in user and refreshes the session list. */
    fun deleteSession(session: String) {
        val repo = repository ?: return
        if (_isStreaming.value) return
        val previousSessions = _sessions.value
        val remaining = previousSessions.filterNot { it.session == session }
        _sessions.value = remaining
        clearError()
        if (session == _activeSession.value) {
            val fallback = remaining.firstOrNull()?.session
            if (fallback != null) {
                openSession(fallback)
            } else {
                val fresh = "c-${System.currentTimeMillis().toString(36)}${(0..999).random().toString(36)}"
                manualNewChat = true
                _activeSession.value = fresh
                _messages.value = listOf(INITIAL_GREETING)
                _attachments.value = emptyList()
                persistActiveSession(fresh)
            }
        }
        scope.launch {
            repo.clearChatHistory(session).fold(
                onSuccess = {
                    repo.chatSessions().onSuccess { res ->
                        _sessions.value = res.sessions.filter { AiHistorySessions.isVeer(it.session) }
                    }
                },
                onFailure = { err ->
                    _sessions.value = previousSessions
                    setLocalError(
                        err.message?.takeIf { it.isNotBlank() }
                            ?: "Could not delete conversation. Please try again.",
                    )
                },
            )
        }
    }

    /** Deletes the active Veer conversation. */
    fun deleteCurrentConversation() {
        deleteSession(_activeSession.value)
    }

    /**
     * Active-thread memory, keyed per account.
     *
     * Without this the screen always came back on the shared `default` bucket
     * after an exit, so the conversation the student was in the middle of looked
     * lost even though the turns had been saved. Keying by user id also keeps two
     * accounts on one device from resuming each other's thread.
     */
    private fun activeSessionKey(userId: String?): String =
        "ai_active_session_${userId ?: "anon"}"

    private fun persistActiveSession(session: String) {
        val userId = sessionStore?.getUser()?.id
        scope.launch { prefs?.write(activeSessionKey(userId), session) }
    }

    private suspend fun restoreActiveSession(store: SessionStore, available: List<String>) {
        if (manualNewChat) return
        val saved = prefs?.read(activeSessionKey(store.getUser()?.id))
        val target = when {
            saved != null && available.contains(saved) -> saved
            saved == null && available.isNotEmpty() -> available.first()
            else -> null
        }
        if (target != null && target != _activeSession.value) openSession(target)
    }

    fun openSession(session: String) {
        val repo = repository ?: return
        if (_isStreaming.value) return
        manualNewChat = false
        _activeSession.value = session
        clearError()
        persistActiveSession(session)
        loadSessionMessages(session)
    }

    /** Fetch one session's transcript into [messages] (shared by open paths). */
    private fun loadSessionMessages(session: String) {
        val repo = repository ?: return
        scope.launch {
            repo.chatHistory(session, 200).onSuccess { history ->
                val mapped = history.messages.mapNotNull { m ->
                    when (m.role) {
                        "user" -> ChatMessage(ChatRole.USER, m.content)
                        "assistant" -> ChatMessage(ChatRole.ASSISTANT, m.content)
                        else -> null
                    }
                }
                _messages.value = if (mapped.isEmpty()) listOf(INITIAL_GREETING) else mapped
            }
        }
    }

    fun enhance(draft: String) {
        val repo = repository ?: return
        val text = draft.trim()
        if (text.isEmpty() || _enhancing.value) return
        _enhancing.value = true
        scope.launch {
            repo.enhancePrompt(text).onSuccess { enhanced ->
                if (enhanced.isNotBlank()) _enhancedDraft.value = enhanced
            }
            _enhancing.value = false
        }
    }

    fun consumeEnhancedDraft() {
        _enhancedDraft.value = null
    }

    fun send(prompt: String) {
        val pendingImages = _attachments.value
        val trimmed = prompt.trim().ifEmpty {
            if (pendingImages.isNotEmpty()) PHOTO_ONLY_PROMPT else ""
        }
        if (trimmed.isEmpty() || _isStreaming.value) return
        clearError()
        _attachments.value = emptyList()

        val repo = repository
        if (repo == null) {
            sendViaLegacyStream(trimmed)
            return
        }

        sessionStore?.let { store ->
            com.ravikisan.platform.compose.ui.components.chat.ChatStudyWidgetStore.syncForUser(store.getUser())
        }
        val activeWidget = com.ravikisan.platform.compose.ui.components.chat.ChatStudyWidgetStore.current()
        _messages.value = _messages.value +
            ChatMessage(role = ChatRole.USER, text = trimmed) +
            ChatMessage(role = ChatRole.ASSISTANT, text = "", isStreaming = true, studyWidget = activeWidget)
        _isStreaming.value = true
        _phase.value = null

        val modeDef = AI_CONSOLE_MODES.find { it.id == _mode.value } ?: AI_CONSOLE_MODES.first()
        val focus = consoleFocusFor(modeDef.id)
        val systemInstruction = listOf(focus, activeWidget.instruction)
            .filter { it.isNotBlank() }
            .joinToString("\n\n")
        val historyTurns = contextTurns(
            // The current turn is appended once below with its image attachments.
            messages = _messages.value.dropLast(2),
            dropStreamingPlaceholder = false,
            dropGreeting = true,
        ).map { AiChatTurn(role = if (it.role == ChatRole.USER) "user" else "assistant", content = it.text) }

        val outbound = buildList {
            if (systemInstruction.isNotEmpty()) add(AiChatTurn(role = "system", content = systemInstruction))
            addAll(historyTurns)
            add(AiChatTurn(role = "user", content = trimmed, images = pendingImages))
        }

        val figs = linkedMapOf<Int, FigState>()
        var acc = ""

        fun figureBlocks(): String = figs.values.joinToString("") { f ->
            when {
                f.done && f.svg != null -> "\n\n```svg ${f.caption ?: "Verner-drawn figure"}\n${f.svg}\n```\n\n"
                f.done && f.url != null -> "\n\n![${f.caption ?: "Verner-drawn figure"}](${f.url})\n\n"
                !f.done && !f.failed -> "\n\n*🎨 Verner is drawing a figure…*"
                else -> ""
            }
        }

        fun paint() {
            val current = _messages.value
            val last = current.lastOrNull() ?: return
            if (last.role == ChatRole.ASSISTANT) {
                _messages.value = current.dropLast(1) + last.copy(text = acc + figureBlocks())
            }
        }

        val sessionId = _activeSession.value
        streamJob = scope.launch {
            // Owner report 2026-12-08: "ai in app not working first error then
            // worked" — the first attempt often dies on a cold function or a
            // transient gateway drop while a retry succeeds. Retry ONCE, silently,
            // on transient failures (no HTTP status, or 5xx) before surfacing
            // any error. Auth/plan failures (401/403/429) never retry.
            var attempt = 0
            try {
                while (true) {
                    attempt += 1
                    figs.clear()
                    acc = ""
                    try {
                    try {
                        repo.streamChat(
                            turns = outbound,
                            console = modeDef.console,
                            session = sessionId,
                        ).collect { chunk ->
                            when (chunk) {
                                is AiStreamChunk.Content -> {
                                    acc += chunk.text
                                    _phase.value = null
                                    paint()
                                }
                                is AiStreamChunk.Phase -> _phase.value = chunk.label
                                is AiStreamChunk.Continuing -> _phase.value = chunk.label ?: "Continuing the answer…"
                                is AiStreamChunk.ImageStart -> {
                                    figs[chunk.id] = FigState(chunk.caption)
                                    paint()
                                }
                                is AiStreamChunk.ImageSuccess -> {
                                    figs[chunk.id]?.let { existing ->
                                        figs[chunk.id] = existing.copy(
                                            done = true,
                                            url = chunk.url,
                                            svg = chunk.svg,
                                            caption = existing.caption ?: chunk.caption,
                                        )
                                    }
                                    paint()
                                }
                                is AiStreamChunk.ImageFailed -> {
                                    figs[chunk.id]?.let { existing -> figs[chunk.id] = existing.copy(failed = true) }
                                }
                                is AiStreamChunk.Done -> Unit
                            }
                        }
                    } catch (cancelled: CancellationException) {
                        throw cancelled
                    } catch (t: Throwable) {
                        if (acc.isBlank()) throw t
                    }

                    val finalText = acc + figureBlocks()
                    paint()
                    if (finalText.isBlank()) {
                        throw IllegalStateException("No reply received from the AI. Please try again.")
                    }
                    if (sessionStore?.isSignedIn == true) {
                        val turnsToSave = listOf(
                            AiChatHistoryMessageDto(role = "user", content = trimmed.take(24_000)),
                            AiChatHistoryMessageDto(role = "assistant", content = finalText.take(115_000)),
                        )
                        var saved = repo.saveChatTurns(sessionId, turnsToSave)
                        val firstErr = saved.exceptionOrNull() as? HttpException
                        if (saved.isFailure && firstErr?.isAuthError != true) {
                            kotlinx.coroutines.delay(800)
                            saved = repo.saveChatTurns(sessionId, turnsToSave)
                        }
                        // Never lose a reply silently: if the history write fails
                        // the student is told, instead of finding an empty history
                        // later and reporting "it didn't save".
                        if (saved.isFailure) {
                            setLocalError(
                                "This reply is on screen but could not be saved to history. " +
                                    "Check your connection — it will not appear in AI History.",
                            )
                        }
                        _spark.value = loadSparkStrip(repo, sessionStore.getUser())
                        repo.chatSessions().onSuccess { res ->
                            _sessions.value = res.sessions.filter { AiHistorySessions.isVeer(it.session) }
                        }
                    }
                    break
                    } catch (cancelled: CancellationException) {
                        throw cancelled
                    } catch (t: Throwable) {
                        val status = (t as? HttpException)?.status
                        val transient = status == null || status in 500..599
                        if (attempt == 1 && transient && acc.isEmpty()) {
                            _messages.value = _messages.value
                                .filterNot { it.isStreaming && it.text.isEmpty() } +
                                ChatMessage(role = ChatRole.ASSISTANT, text = "", isStreaming = true, studyWidget = activeWidget)
                            _error.value = null
                            _errorStatus.value = null
                            _phase.value = "Retrying…"
                            kotlinx.coroutines.delay(1200)
                            continue
                        }
                        throw t
                    }
                }
            } catch (cancelled: CancellationException) {
                throw cancelled
            } catch (t: Throwable) {
                _errorStatus.value = (t as? HttpException)?.status
                _error.value = t.message?.takeIf { it.isNotBlank() }
                    ?: "Verner is unreachable right now — try again in a moment."
                val current = _messages.value
                val last = current.lastOrNull()
                if (last != null && last.isStreaming && last.text.isEmpty()) {
                    _messages.value = current.dropLast(1)
                }
            } finally {
                finishStreaming()
            }
        }
    }

    private fun sendViaLegacyStream(trimmed: String) {
        _messages.value = _messages.value + ChatMessage(role = ChatRole.USER, text = trimmed)
        _messages.value = _messages.value + ChatMessage(role = ChatRole.ASSISTANT, text = "", isStreaming = true)
        _isStreaming.value = true

        val history = contextTurns(
            messages = _messages.value,
            dropStreamingPlaceholder = true,
        ).map { ChatTurn(it.role, it.text) }

        streamJob = scope.launch {
            try {
                stream.stream(history).collect { chunk ->
                    val current = _messages.value
                    val last = current.last()
                    _messages.value = current.dropLast(1) + last.copy(text = last.text + chunk)
                }
            } catch (cancelled: CancellationException) {
                throw cancelled
            } catch (t: Throwable) {
                val msg = t.message?.takeIf { it.isNotBlank() }
                    ?: "Verner is unreachable right now — try again in a moment."
                _error.value = msg
                val current = _messages.value
                val last = current.lastOrNull()
                if (last != null && last.isStreaming && last.text.isEmpty()) {
                    _messages.value = current.dropLast(1)
                }
            } finally {
                finishStreaming()
            }
        }
    }

    fun stopStreaming() {
        streamJob?.cancel()
        finishStreaming()
    }

    private fun finishStreaming() {
        val current = _messages.value
        val last = current.lastOrNull()
        if (last != null && last.isStreaming) {
            _messages.value = current.dropLast(1) + last.copy(isStreaming = false)
        }
        _isStreaming.value = false
        _phase.value = null
    }

    override fun onCleared() {
        streamJob?.cancel()
        super.onCleared()
    }

    private data class FigState(
        val caption: String?,
        val done: Boolean = false,
        val failed: Boolean = false,
        val url: String? = null,
        val svg: String? = null,
    )

    companion object {
        /**
         * Outbound-conversation budget for every app AI surface: at most 60
         * non-blank messages (30 back-and-forth turns) reach the model, and the
         * total is capped at ~48k characters so one enormous answer cannot
         * squeeze the thread. Messages are dropped oldest-first; the current
         * question always rides at the end.
         *
         * Owner 2026-12-20: "make the ai dont lose context everywhere in the
         * app and website" — the old flat cap of 8 messages (4 turns) made the
         * model forget most of the conversation while the server prompt told it
         * to "use the FULL chat history". The website sends the whole restored
         * thread; the app now matches it within this generous budget.
         */
        const val MAX_CONTEXT_MESSAGES = 60
        const val MAX_CONTEXT_CHARS = 48_000

        /**
         * Newest-first selection of context messages from the visible thread:
         * newest messages are always kept; older ones are dropped when either
         * the message-count or the character budget runs out. Returns messages
         * in chronological order, ready to send.
         */
        fun contextTurns(
            messages: List<ChatMessage>,
            dropStreamingPlaceholder: Boolean = false,
            dropGreeting: Boolean = false,
        ): List<ChatMessage> {
            var pool = messages.filter { it.text.isNotBlank() }
            if (dropStreamingPlaceholder) {
                pool = pool.dropLastWhile { it.isStreaming && it.text.isBlank() }
            }
            if (dropGreeting) pool = pool.dropWhile { it == INITIAL_GREETING }
            var kept = 0
            var chars = 0
            val picked = ArrayDeque<ChatMessage>()
            for (m in pool.asReversed()) {
                if (kept >= MAX_CONTEXT_MESSAGES || chars >= MAX_CONTEXT_CHARS) break
                picked.addFirst(m)
                kept++
                chars += m.text.length
            }
            return picked.toList()
        }

        private const val PREF_CONSOLE_MODE = "ai_cluster_console_mode"
        const val PHOTO_ONLY_PROMPT =
            "Read what is inside this image carefully and solve or explain it clearly step by step."
        const val SUMMARIZE_INSTRUCTION =
            "Summarize our conversation so far into clear revision notes: key definitions, formulas, and one check question."
        val INITIAL_GREETING = ChatMessage(
            role = ChatRole.ASSISTANT,
            text = "Namaste! I'm Verner, your study companion. Ask me anything from your syllabus.",
        )
    }
}
