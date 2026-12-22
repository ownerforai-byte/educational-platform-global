package com.ravikisan.platform.compose.ui.screens.mynotes

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.core.logic.GoalSubject
import com.ravikisan.platform.compose.core.logic.NoteDraft
import com.ravikisan.platform.compose.core.logic.PersonalNote
import com.ravikisan.platform.compose.core.logic.addNote
import com.ravikisan.platform.compose.core.logic.filterNotes
import com.ravikisan.platform.compose.core.logic.removeNote
import com.ravikisan.platform.compose.core.logic.updateNote
import com.ravikisan.platform.compose.core.logic.validateNote
import com.ravikisan.platform.compose.core.contract.AiClusterChatRequestDto
import com.ravikisan.platform.compose.core.contract.AiClusterMessageDto
import com.ravikisan.platform.compose.data.api.AiApi
import com.ravikisan.platform.compose.data.api.RnApi
import com.ravikisan.platform.compose.data.repository.SyllabusRepository
import com.ravikisan.platform.compose.data.repository.UserStateSyncClient
import com.ravikisan.platform.compose.data.session.SessionStore
import com.ravikisan.platform.compose.ui.screens.mynotes.local.NotesStore
import com.ravikisan.platform.compose.ui.screens.mynotes.local.RejectionReason
import com.ravikisan.platform.compose.ui.screens.mynotes.local.WriteOutcome
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

/**
 * My Notes state (/my-notes) — mirrors `MyNotesView`
 * (`frontend/components/study/my-notes-view.tsx`): the student's own notes and
 * annotations, device-local through [NotesStore], every mutation computed by
 * the golden-tested `core/logic/PersonalNotes.kt` rules and persisted as the
 * same JSON the website stores. Subject names for the filter come from the
 * live syllabus catalog (offline-tolerant).
 */
data class MyNotesUiState(
    val notes: List<PersonalNote> = emptyList(),
    val draft: NoteDraft = com.ravikisan.platform.compose.core.logic.EMPTY_DRAFT,
    /** When set, the draft edits this note id. */
    val editingId: String? = null,
    val error: String? = null,
    val query: String = "",
    /** Empty string = all subjects (website filter semantics). */
    val subjectFilter: String = "",
    val catalog: List<GoalSubject> = emptyList(),
    /** Viewer's access rung — the website gates /my-notes at member. */
    val access: AccessLevel = AccessLevel.GUEST,
    val enhancing: Boolean = false,
    val saving: Boolean = false,
    val saveConfirmed: Boolean = false,
    val accountChanged: Boolean = false,
) {
    /** [filterNotes] output — what the screen renders. */
    val shown: List<PersonalNote> get() = filterNotes(notes, query, subjectFilter)

    val isEmptyLibrary: Boolean get() = notes.isEmpty()
}

@HiltViewModel
class MyNotesViewModel private constructor(
    private val store: NotesStore,
    private val syllabus: SyllabusRepository,
    private val session: SessionStore,
    private val userStateApi: RnApi?,
    private val aiApi: AiApi?,
    customScope: CoroutineScope?,
    private val appContext: android.content.Context? = null,
) : ViewModel() {

    internal var scope: CoroutineScope = customScope ?: viewModelScope

    @Inject
    constructor(
        store: NotesStore,
        syllabus: SyllabusRepository,
        session: SessionStore,
        userStateApi: RnApi,
        aiApi: AiApi,
        @dagger.hilt.android.qualifiers.ApplicationContext appContext: android.content.Context,
    ) : this(store, syllabus, session, userStateApi, aiApi, null, appContext)

    constructor(
        store: NotesStore,
        syllabus: SyllabusRepository,
        session: SessionStore,
        scope: CoroutineScope,
    ) : this(store, syllabus, session, null, null, scope, null)

    private val _state = MutableStateFlow(MyNotesUiState())
    val state: StateFlow<MyNotesUiState> = _state.asStateFlow()

    init {
        _state.value = _state.value.copy(access = accessLevelFor(session.getUser()))
        scope.launch {
            val notes = decodeNotes(store.readRaw())
            _state.value = _state.value.copy(notes = notes)
            UserStateSyncClient.flushPending(appContext, userStateApi, session)
            syncPersonalNotesFromCloud(notes)
            val catalog = runCatching {
                when (val result = syllabus.load()) {
                    is SyllabusRepository.Result.Fresh ->
                        (result.payload as? SyllabusRepository.Payload.SyllabusTree)
                            ?.let { goalCatalogFrom(it.classes) }
                    is SyllabusRepository.Result.Cached ->
                        (result.payload as? SyllabusRepository.Payload.SyllabusTree)
                            ?.let { goalCatalogFrom(it.classes) }
                    is SyllabusRepository.Result.Unavailable -> null
                }
            }.getOrNull() ?: emptyList()
            _state.value = _state.value.copy(catalog = catalog)
        }
    }

    /** Catalog keys only (the UI shows names via [catalog] lookup). */
    private fun goalCatalogFrom(classes: List<com.ravikisan.platform.compose.core.contract.MobileClassDto>) =
        com.ravikisan.platform.compose.ui.screens.studyplan.goalSubjectsFrom(classes)

    fun onDraftChanged(draft: NoteDraft) {
        _state.value = _state.value.copy(draft = draft)
    }

    fun onQueryChanged(query: String) {
        _state.value = _state.value.copy(query = query)
    }

    fun onSubjectFilterChanged(subjectKey: String) {
        _state.value = _state.value.copy(subjectFilter = subjectKey)
    }

    /** Start editing an existing note (draft is preloaded from it). */
    fun startEditing(note: PersonalNote) {
        _state.value = _state.value.copy(
            editingId = note.id,
            draft = NoteDraft(
                title = note.title,
                body = note.body,
                quote = note.quote,
                subjectKey = note.subjectKey,
            ),
            error = null,
        )
    }

    fun cancelEditing() {
        _state.value = _state.value.copy(
            editingId = null,
            draft = com.ravikisan.platform.compose.core.logic.EMPTY_DRAFT,
            error = null,
        )
    }

    /**
     * Validate → add/update → persist. Returns true when the note was saved
     * (false leaves the error message in state, exactly like the website).
     */
    fun acknowledgeSave() {
        _state.value = _state.value.copy(saveConfirmed = false, accountChanged = false, error = null)
    }

    fun saveDraft(nowIso: String, nowMs: Long): Boolean {
        val current = _state.value
        if (current.saving) return false
        val problem = validateNote(current.draft)
        if (problem != null) {
            _state.value = current.copy(error = problem)
            return false
        }
        val editing = current.editingId
        val next = if (editing != null) {
            updateNote(current.notes, editing, current.draft, nowIso)
        } else {
            addNote(current.notes, current.draft, newNoteId(nowMs, current.notes.size), nowIso)
        }
        _state.value = current.copy(saving = true, saveConfirmed = false, error = null)
        scope.launch {
            when (store.writeRaw(encodeNotes(next))) {
                WriteOutcome.STORED -> {
                    _state.value = _state.value.copy(
                        notes = next, editingId = null, saving = false, saveConfirmed = true,
                        draft = com.ravikisan.platform.compose.core.logic.EMPTY_DRAFT,
                    )
                    pushPersonalNotesToCloud(next)
                }
                WriteOutcome.REJECTED -> {
                    // The website reloads from storage and reports the change
                    // was not saved; the account-changed path is the same
                    // guard (`writeNotes(loadedScope)` contract).
                    val accountChanged = store.lastRejection == RejectionReason.ACCOUNT_CHANGED
                    val reloaded = decodeNotes(store.readRaw())
                    _state.value = _state.value.copy(
                        notes = reloaded,
                        saving = false,
                        editingId = if (accountChanged) null else current.editingId,
                        draft = if (accountChanged) com.ravikisan.platform.compose.core.logic.EMPTY_DRAFT else current.draft,
                        accountChanged = accountChanged,
                        error = if (accountChanged) {
                            "Your account changed. Your notes were reloaded and this change was not saved."
                        } else {
                            "Couldn't save — device storage refused the write."
                        },
                    )
                }
            }
        }
        return true
    }

    fun deleteNote(id: String) {
        val next = removeNote(_state.value.notes, id)
        _state.value = _state.value.copy(notes = next)
        scope.launch {
            when (store.writeRaw(encodeNotes(next))) {
                WriteOutcome.STORED -> {
                    pushPersonalNotesToCloud(next)
                }
                WriteOutcome.REJECTED -> {
                    val reloaded = decodeNotes(store.readRaw())
                    _state.value = _state.value.copy(
                        notes = reloaded,
                        error = if (store.lastRejection == RejectionReason.ACCOUNT_CHANGED) {
                            "Your account changed. Your notes were reloaded and this change was not saved."
                        } else {
                            "Couldn't delete — device storage refused the write."
                        },
                    )
                }
            }
        }
    }

    fun refresh() {
        scope.launch {
            val notes = decodeNotes(store.readRaw())
            _state.value = _state.value.copy(notes = notes)
            UserStateSyncClient.flushPending(appContext, userStateApi, session)
            syncPersonalNotesFromCloud(notes)
        }
    }

    /** Human subject name for a note's `classSlug/subjectSlug` key, or null. */
    fun subjectName(key: String): String? =
        _state.value.catalog.firstOrNull { it.key == key }?.subjectName

    /**
     * AI enhancer — structures and clarifies the note via Verner AI when signed in,
     * falling back to clean local formatting if offline or signed out.
     */
    fun enhanceWithAi(title: String, body: String, onResult: (String) -> Unit) {
        val raw = body.trim()
        if (raw.isEmpty() || _state.value.enhancing) return
        _state.value = _state.value.copy(enhancing = true, error = null)
        scope.launch {
            val enhanced = try {
                val token = com.ravikisan.platform.compose.core.network.FreshTokenResolver
                    .resolveAsync(session)
                    ?.trim()
                    ?.takeIf { it.isNotEmpty() }
                if (aiApi != null && token != null) {
                    val prompt = buildString {
                        append("Clean up, structure with clear bullet points or short headings, and fix grammar/clarity for this student study note. Return ONLY the improved note text.\n\n")
                        if (title.isNotBlank()) append("Title: ${title.trim()}\n")
                        append(raw)
                    }
                    val res = aiApi.chatCompletion(
                        body = AiClusterChatRequestDto(
                            messages = listOf(AiClusterMessageDto(role = "user", content = prompt)),
                            stream = false,
                        ),
                        authorization = "Bearer $token",
                    )
                    res.body()?.response?.trim()?.takeIf { res.isSuccessful && it.isNotEmpty() }
                } else {
                    null
                }
            } catch (_: Exception) {
                null
            } ?: localEnhanceNote(raw)

            _state.value = _state.value.copy(enhancing = false)
            onResult(enhanced)
        }
    }

    private fun localEnhanceNote(raw: String): String {
        val lines = raw.lines()
            .map { it.trim() }
            .filter { it.isNotEmpty() }
        if (lines.isEmpty()) return raw
        return lines.joinToString("\n") { line ->
            val first = line.firstOrNull()
            val formatted = if (first != null && first.isLowerCase()) {
                first.titlecase() + line.substring(1)
            } else {
                line
            }
            if (formatted.startsWith("#") || formatted.startsWith("-") || formatted.startsWith("*") || formatted.startsWith(">") || formatted.firstOrNull()?.isDigit() == true) {
                formatted
            } else if (lines.size > 1) {
                "- $formatted"
            } else {
                formatted
            }
        }
    }

    private suspend fun syncPersonalNotesFromCloud(localNotes: List<PersonalNote>) {
        val (remoteArray, _) = UserStateSyncClient.pullArray(userStateApi, session, NOTES_NAMESPACE)
        val remoteNotes = remoteArray?.let { decodeNotes(it.toString()) } ?: emptyList()
        if (remoteNotes.isEmpty() && localNotes.isEmpty()) return
        val merged = mergeNotesById(localNotes, remoteNotes)
        if (merged != localNotes) {
            store.writeRaw(encodeNotes(merged))
            _state.value = _state.value.copy(notes = merged)
        }
        if (merged != remoteNotes) {
            pushPersonalNotesToCloud(merged)
        }
    }

    private suspend fun pushPersonalNotesToCloud(notes: List<PersonalNote>) {
        val payload = UserStateSyncClient.parseArray(encodeNotes(notes)) ?: return
        UserStateSyncClient.pushJson(
            api = userStateApi,
            session = session,
            namespace = NOTES_NAMESPACE,
            payload = payload,
            context = appContext,
        )
    }

    private fun mergeNotesById(
        local: List<PersonalNote>,
        remote: List<PersonalNote>,
    ): List<PersonalNote> {
        val byId = LinkedHashMap<String, PersonalNote>()
        for (item in remote) byId[item.id] = item
        for (item in local) {
            val existing = byId[item.id]
            if (existing == null || item.updatedAt >= existing.updatedAt) {
                byId[item.id] = item
            }
        }
        return byId.values.sortedByDescending { it.updatedAt }
    }

    private companion object {
        const val NOTES_NAMESPACE = "personal-notes"
    }
}
