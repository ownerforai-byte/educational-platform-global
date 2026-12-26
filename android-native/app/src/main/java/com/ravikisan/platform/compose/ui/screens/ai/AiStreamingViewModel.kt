package com.ravikisan.platform.compose.ui.screens.ai

import androidx.lifecycle.ViewModel
import com.ravikisan.platform.compose.core.contract.AiChatHistoryMessageDto
import com.ravikisan.platform.compose.core.network.HttpException
import com.ravikisan.platform.compose.core.safeCoroutineExceptionHandler
import com.ravikisan.platform.compose.data.repository.AiChatRepository
import com.ravikisan.platform.compose.data.repository.AiChatTurn
import com.ravikisan.platform.compose.data.repository.AiStreamChunk
import com.ravikisan.platform.compose.data.session.SessionStore
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

/**
 * Shared streaming-reply machinery for every chat surface in Cluster D
 * (diagram hub, mode consoles, tutor console, subject classrooms). It binds
 * the SAME live channel the Veer tab uses — [AiChatRepository.streamChat] over
 * the existing SseClient — and reproduces the website's `sendWith` contract
 * (`tutor-console.tsx`) step for step:
 *
 *  - live token paint into the last assistant bubble, phase labels while the
 *    server researches, figure placeholders swapped for real ```svg / image
 *    blocks on imageSuccess;
 *  - a mid-stream failure with partial text keeps the partial; an empty
 *    failure shows the honest banner + the "connection difficulty" bubble;
 *  - Stop keeps what was written; an empty Stop rolls the turn back so the
 *    draft can be restored (the caller's onEmptyStop);
 *  - signed-in turns persist to the account history session; a failed save
 *    says so ("Your answer could not be saved to history.").
 *
 * [scope] is injectable so JVM tests run with Dispatchers.Unconfined, exactly
 * like [VeerChatViewModel].
 */
abstract class AiStreamingViewModel(
    protected val repository: AiChatRepository,
    protected val sessionStore: SessionStore,
) : ViewModel() {

    internal var scope: CoroutineScope = CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate + safeCoroutineExceptionHandler)

    protected val _messages = MutableStateFlow<List<ChatMessage>>(emptyList())
    val messages: StateFlow<List<ChatMessage>> = _messages.asStateFlow()

    protected val _isStreaming = MutableStateFlow(false)
    val isStreaming: StateFlow<Boolean> = _isStreaming.asStateFlow()

    protected val _phase = MutableStateFlow<String?>(null)
    val phase: StateFlow<String?> = _phase.asStateFlow()

    protected val _error = MutableStateFlow<String?>(null)
    val error: StateFlow<String?> = _error.asStateFlow()

    private var streamJob: Job? = null

    private data class UnsavedTurn(val userId: String, val session: String, val messages: List<AiChatHistoryMessageDto>)
    private var unsaved: UnsavedTurn? = null

    private suspend fun saveTurn(turn: UnsavedTurn) {
        if (sessionStore.getUser()?.id != turn.userId) return
        val receipt = repository.saveChatTurns(turn.session, turn.messages).getOrNull()
        if (receipt == null || !receipt.migrated || receipt.saved != turn.messages.size) {
            unsaved = turn
            _error.value = "Reply shown here. History could not be saved."
        } else {
            unsaved = null
        }
    }

    fun retryHistory() {
        val turn = unsaved ?: return
        unsaved = null
        scope.launch { saveTurn(turn) }
    }

    fun clearError() {
        _error.value = null
    }

    fun stopStreaming() {
        streamJob?.cancel()
        finishStreaming()
    }

    /**
     * Send one turn and stream the reply. [turns] is the full outbound payload
     * (including any system focus message); [userText] is the visible user
     * bubble; [persistSession] names the account-history session to save into.
     */
    protected fun streamReply(
        turns: List<AiChatTurn>,
        userText: String,
        console: String? = null,
        task: String? = null,
        subject: String? = null,
        session: String? = null,
        persistSession: String? = null,
        guestMode: Boolean = false,
        onEmptyStop: () -> Unit = {},
        onGuestExhausted: () -> Unit = {},
        onComplete: (finalText: String, remaining: Int?) -> Unit = { _, _ -> },
    ) {
        if (_isStreaming.value) return
        val accountId = sessionStore.getUser()?.id
        unsaved = null
        com.ravikisan.platform.compose.ui.components.chat.ChatStudyWidgetStore.syncForUser(sessionStore.getUser())
        val activeWidget = com.ravikisan.platform.compose.ui.components.chat.ChatStudyWidgetStore.current()
        val outboundTurns = buildList {
            val firstSystem = turns.firstOrNull { it.role == "system" }
            if (firstSystem != null) {
                add(firstSystem.copy(content = "${firstSystem.content}\n\n${activeWidget.instruction}"))
                addAll(turns.filterNot { it === firstSystem })
            } else {
                add(AiChatTurn(role = "system", content = activeWidget.instruction))
                addAll(turns)
            }
        }
        _messages.value = _messages.value +
            ChatMessage(role = ChatRole.USER, text = userText) +
            ChatMessage(role = ChatRole.ASSISTANT, text = "", isStreaming = true, studyWidget = activeWidget)
        _isStreaming.value = true
        _error.value = null
        _phase.value = null

        val figs = linkedMapOf<Int, FigureState>()
        var acc = ""
        var sawToken = false
        var remaining: Int? = null

        fun figureBlocks(): String = figs.values.joinToString("") { f ->
            when {
                f.status == FigStatus.DONE && f.svg != null ->
                    "\n\n```svg ${f.caption ?: "Verner-drawn figure"}\n${f.svg}\n```\n\n"
                f.status == FigStatus.DONE && f.url != null ->
                    "\n\n![${f.caption ?: "Verner-drawn figure"}](${f.url})\n\n"
                f.status == FigStatus.PENDING -> "\n\n*🎨 Verner is drawing a figure…*"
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

        streamJob = scope.launch {
            try {
                try {
                    repository.streamChat(outboundTurns, console, task, subject, session).collect { chunk ->
                        when (chunk) {
                            is AiStreamChunk.Content -> {
                                acc += chunk.text
                                sawToken = true
                                _phase.value = null
                                paint()
                            }
                            is AiStreamChunk.Phase -> _phase.value = chunk.label
                            is AiStreamChunk.Continuing ->
                                _phase.value = chunk.label ?: "Continuing the answer…"
                            is AiStreamChunk.ImageStart -> {
                                figs[chunk.id] = FigureState(chunk.prompt, chunk.caption, FigStatus.PENDING)
                                paint()
                            }
                            is AiStreamChunk.ImageSuccess -> {
                                figs[chunk.id]?.let { f ->
                                    figs[chunk.id] = f.copy(
                                        status = FigStatus.DONE,
                                        url = chunk.url,
                                        svg = chunk.svg,
                                        caption = f.caption ?: chunk.caption,
                                    )
                                }
                                paint()
                            }
                            is AiStreamChunk.ImageFailed -> {
                                figs[chunk.id]?.let { f -> figs[chunk.id] = f.copy(status = FigStatus.FAILED) }
                            }
                            is AiStreamChunk.Done -> remaining = chunk.remaining
                        }
                    }
                } catch (cancelled: CancellationException) {
                    throw cancelled
                } catch (t: Throwable) {
                    // Keep partial text if it reached the bubble; only an empty
                    // stream re-throws so the failure banner shows.
                    if (acc.isBlank()) throw t
                }

                val finalText = acc + figureBlocks()
                paint()
                if (finalText.isBlank()) {
                    throw IllegalStateException("No reply received from the AI. Please try again.")
                }
                if (persistSession != null && accountId != null && sessionStore.isSignedIn) {
                    saveTurn(UnsavedTurn(accountId, persistSession, listOf(
                        AiChatHistoryMessageDto(role = "user", content = userText),
                        AiChatHistoryMessageDto(role = "assistant", content = finalText),
                    )))
                }
                onComplete(finalText, remaining)
            } catch (cancelled: CancellationException) {
                // Stop pressed: keep what was written; an empty aborted stream
                // rolls the turn back so the caller can restore the draft.
                if (acc.isNotBlank()) {
                    paint()
                } else {
                    // Remove the unanswered user turn AND the empty placeholder.
                    _messages.value = _messages.value.dropLast(2)
                    onEmptyStop()
                }
                throw cancelled
            } catch (t: Throwable) {
                val msg = t.message?.takeIf { it.isNotBlank() }
                    ?: "Failed to reach Verner. Please try again."
                _error.value = msg
                val status = (t as? HttpException)?.status
                if (status == 402 && guestMode) {
                    onGuestExhausted()
                } else {
                    // Keep the thread honest: mark the failure in-place, no fake answer.
                    _messages.value = _messages.value + ChatMessage(
                        role = ChatRole.ASSISTANT,
                        text = "I hit a connection difficulty — please try again, or rephrase the question.",
                    )
                }
            } finally {
                finishStreaming()
            }
        }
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

    private enum class FigStatus { PENDING, DONE, FAILED }

    private data class FigureState(
        val prompt: String,
        val caption: String?,
        val status: FigStatus,
        val url: String? = null,
        val svg: String? = null,
    )
}