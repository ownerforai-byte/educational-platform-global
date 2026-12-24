package com.ravikisan.platform.compose.ui.screens.downloads

import android.content.Context
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.core.logic.FormulaSheetTopic
import com.ravikisan.platform.compose.core.logic.FormulaSheetUnit
import com.ravikisan.platform.compose.core.logic.GoalSubject
import com.ravikisan.platform.compose.core.logic.OfflinePack
import com.ravikisan.platform.compose.core.logic.SubjectPyqBank
import com.ravikisan.platform.compose.core.logic.buildUnitPack
import com.ravikisan.platform.compose.core.logic.packItemCount
import com.ravikisan.platform.compose.core.logic.packToMarkdown
import com.ravikisan.platform.compose.data.api.RnApi
import com.ravikisan.platform.compose.data.repository.SyllabusRepository
import com.ravikisan.platform.compose.data.repository.UserStateSyncClient
import com.ravikisan.platform.compose.data.session.SessionStore
import dagger.hilt.android.qualifiers.ApplicationContext
import kotlinx.serialization.json.Json
import com.ravikisan.platform.compose.ui.screens.downloads.local.MobilePacks
import com.ravikisan.platform.compose.ui.screens.downloads.local.PacksStore
import com.ravikisan.platform.compose.ui.screens.downloads.local.StoredPack
import com.ravikisan.platform.compose.ui.screens.downloads.local.UnitPackSource
import com.ravikisan.platform.compose.ui.screens.mynotes.AccessLevel
import com.ravikisan.platform.compose.ui.screens.mynotes.accessLevelFor
import com.ravikisan.platform.compose.ui.screens.studyplan.decodeGoals
import com.ravikisan.platform.compose.ui.screens.studyplan.goalSubjectsFrom
import com.ravikisan.platform.compose.ui.screens.studyplan.local.GoalsStore
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.ensureActive
import javax.inject.Inject

/**
 * Offline Study state (/downloads) — mirrors `DownloadsView`
 * (`frontend/components/study/downloads-view.tsx`): pick a goal subject, pick
 * a unit (live syllabus endpoint through the Room-cached
 * [SyllabusRepository], so units work offline too), build the pack with the
 * golden-tested `buildUnitPack`, save its markdown device-local via
 * [PacksStore]. Saved packs open inside the app with no connection.
 *
 * Bank + formula sheets come from [UnitPackSource]; until those endpoint
 * families land (Worker 2/3) production binds the honest-empty stand-in, so
 * the screen shows the website's "nothing indexed for this unit yet" state.
 */
data class UnitRow(
    /** Database identifier, retained for stable list keys and routes. */
    val id: String,
    /** Public curriculum slug used by PYQ/formula banks. */
    val slug: String,
    val title: String,
)

data class DownloadsUiState(
    /** Goal subjects after the website's chosen-first filter. */
    val subjects: List<GoalSubject> = emptyList(),
    val subjectKey: String = "",
    val units: List<UnitRow> = emptyList(),
    val unitsFromCache: Boolean = false,
    val unitsError: String? = null,
    val activeUnitId: String = "",
    val activeUnitSlug: String = "",
    val loadingPack: Boolean = false,
    /** No bank/empty pack for the unit (website ComingSoon state). */
    val packUnavailable: Boolean = false,
    val pack: OfflinePack? = null,
    val packCount: Int = 0,
    val alreadySaved: Boolean = false,
    val savedPacks: List<StoredPack> = emptyList(),
    val justSaved: Boolean = false,
    /** Save in flight (website `saving` — disables the button, "Saving…"). */
    val saving: Boolean = false,
    /** Viewer's access rung — the website gates /downloads at owner. */
    val access: AccessLevel = AccessLevel.GUEST,
)

@HiltViewModel
class DownloadsViewModel private constructor(
    private val context: Context?,
    private val goalsStore: GoalsStore,
    private val packsStore: PacksStore,
    private val syllabus: SyllabusRepository,
    @MobilePacks private val packSource: UnitPackSource,
    private val manifestRepo: com.ravikisan.platform.compose.data.repository.ManifestBankRepository?,
    private val bundledUnits: com.ravikisan.platform.compose.ui.screens.study.BundledUnitSource?,
    private val api: RnApi?,
    private val session: SessionStore,
    private val customScope: CoroutineScope?,
) : ViewModel() {

    @Inject
    constructor(
        @ApplicationContext context: Context,
        goalsStore: GoalsStore,
        packsStore: PacksStore,
        syllabus: SyllabusRepository,
        @MobilePacks packSource: UnitPackSource,
        manifestRepo: com.ravikisan.platform.compose.data.repository.ManifestBankRepository,
        bundledUnits: com.ravikisan.platform.compose.ui.screens.study.BundledUnitSource,
        api: RnApi,
        session: SessionStore,
    ) : this(context, goalsStore, packsStore, syllabus, packSource, manifestRepo, bundledUnits, api, session, null)

    constructor(
        goalsStore: GoalsStore,
        packsStore: PacksStore,
        syllabus: SyllabusRepository,
        packSource: UnitPackSource,
        session: SessionStore,
        scope: CoroutineScope,
    ) : this(null, goalsStore, packsStore, syllabus, packSource, null, null, null, session, scope)

    internal var scope: CoroutineScope = customScope ?: viewModelScope

    private val _state = MutableStateFlow(DownloadsUiState())
    val state: StateFlow<DownloadsUiState> = _state.asStateFlow()

    init {
        refresh()
    }

    fun refresh() {
        _state.value = _state.value.copy(access = accessLevelFor(session.getUser()))
        scope.launch {
            val (options, defaultKey) = loadSubjects()
            val subjectKey = _state.value.subjectKey.ifEmpty { defaultKey }
            _state.value = _state.value.copy(subjects = options, subjectKey = subjectKey)
            if (subjectKey.isNotEmpty()) {
                loadUnits(subjectKey)
            } else {
                // No subject available (website: empty key → no bank → ComingSoon).
                _state.value = _state.value.copy(
                    loadingPack = false,
                    packUnavailable = true,
                    pack = null,
                    packCount = 0,
                )
            }
            reloadSaved()
        }
    }

    /**
     * Website `SubjectSelect` semantics: the dropdown lists ONLY the goal
     * subjects when any are chosen, else every catalog subject. The default
     * pick is `goals.subjects[0] ?? listGoalSubjects()[0]` (downloads-view.tsx).
     * Returns the filtered options plus that default key.
     */
    private suspend fun loadSubjects(): Pair<List<GoalSubject>, String> {
        val catalog = runCatching {
            when (val result = syllabus.load()) {
                is SyllabusRepository.Result.Fresh ->
                    (result.payload as? SyllabusRepository.Payload.SyllabusTree)
                        ?.let { goalSubjectsFrom(it.classes) }
                is SyllabusRepository.Result.Cached ->
                    (result.payload as? SyllabusRepository.Payload.SyllabusTree)
                        ?.let { goalSubjectsFrom(it.classes) }
                is SyllabusRepository.Result.Unavailable -> null
            }
        }.getOrNull() ?: emptyList()
        val goals = decodeGoals(goalsStore.readRaw(), catalog)
        val chosen = goals.subjects.filter { key -> catalog.any { it.key == key } }
        val options = if (chosen.isEmpty()) catalog else catalog.filter { it.key in chosen }
        val defaultKey = chosen.firstOrNull() ?: catalog.firstOrNull()?.key ?: ""
        return options to defaultKey
    }

    private suspend fun loadUnits(subjectKey: String) {
        val (classSlug, subjectSlug) = subjectKey.split("/", limit = 2).let {
            it.getOrElse(0) { "" } to it.getOrElse(1) { "" }
        }
        _state.value = _state.value.copy(unitsError = null, loadingPack = true)
        when (val result = syllabus.loadUnits(subjectSlug)) {

            is SyllabusRepository.Result.Fresh -> {
                val units = unitsOf(result.payload)
                _state.value = _state.value.copy(units = units, unitsFromCache = false)
                loadPack(subjectKey, units.firstOrNull()?.id ?: "")
            }
            is SyllabusRepository.Result.Cached -> {
                val units = unitsOf(result.payload)
                _state.value = _state.value.copy(units = units, unitsFromCache = true)
                loadPack(subjectKey, units.firstOrNull()?.id ?: "")
            }
            is SyllabusRepository.Result.Unavailable -> _state.value = _state.value.copy(
                units = emptyList(),
                unitsError = "Couldn't load the unit list — check your connection",
                loadingPack = false,
                packUnavailable = true,
                pack = null,
                packCount = 0,
            )
        }
    }

    private fun unitsOf(payload: SyllabusRepository.Payload): List<UnitRow> =
        (payload as? SyllabusRepository.Payload.Units)?.units?.map {
            UnitRow(id = it.id, slug = it.slug, title = it.title)
        } ?: emptyList()

    /** Rebuild the pack for the active unit (bank + formula unit best-effort). */
    fun loadPack(subjectKey: String, unitId: String) {
        val (classSlug, subjectSlug) = subjectKey.split("/", limit = 2).let {
            it.getOrElse(0) { "" } to it.getOrElse(1) { "" }
        }
        val units = _state.value.units
        val activeUnitId = unitId.ifEmpty { _state.value.activeUnitId.ifEmpty { units.firstOrNull()?.id ?: "" } }
        if (activeUnitId.isEmpty()) {
            // No unit to build for — honest empty state, never a stuck spinner.
            _state.value = _state.value.copy(
                loadingPack = false,
                packUnavailable = true,
                pack = null,
                packCount = 0,
            )
            return
        }
        val selectedUnit = units.firstOrNull { it.id == activeUnitId }
        val unitSlug = selectedUnit?.slug ?: activeUnitId
        val title = selectedUnit?.title ?: activeUnitId
        _state.value = _state.value.copy(activeUnitId = activeUnitId, loadingPack = true, packUnavailable = false)

        scope.launch {
            val bank = runCatching { packSource.bank(subjectKey) }.getOrNull()
            var formulaUnit: FormulaSheetUnit? = runCatching {
                packSource.formulaUnit(subjectKey, unitSlug)
            }.getOrNull()

            // Fallback to bundled formulas + syllabus topics so packs actually build and save offline
            if (formulaUnit == null) {
                val classDir = classSlug.removeSuffix("-notes")
                val formulasResult = runCatching { manifestRepo?.formulas(classDir, subjectSlug, unitSlug, null) }.getOrNull()
                val firstFormulaId = (formulasResult as? com.ravikisan.platform.compose.data.repository.ManifestBankRepository.Result.Fresh)?.value?.items?.firstOrNull()?.id
                    ?: (formulasResult as? com.ravikisan.platform.compose.data.repository.ManifestBankRepository.Result.Cached)?.value?.items?.firstOrNull()?.id
                val lines = if (firstFormulaId != null) {
                    val fileRes = runCatching { manifestRepo?.formulaFile(firstFormulaId) }.getOrNull()
                    (fileRes as? com.ravikisan.platform.compose.data.repository.ManifestBankRepository.Result.Fresh)?.value?.formulas
                        ?: (fileRes as? com.ravikisan.platform.compose.data.repository.ManifestBankRepository.Result.Cached)?.value?.formulas
                        ?: emptyList()
                } else emptyList()

                val topicLines = runCatching {
                    bundledUnits?.units(classSlug, subjectSlug, 0)
                        ?.firstOrNull { it.slug == unitSlug }
                        ?.topics
                        ?.map { "• ${it.title}" }
                        .orEmpty()
                }.getOrDefault(emptyList())

                val mergedLines = (lines + topicLines).distinct()
                if (mergedLines.isNotEmpty()) {
                    formulaUnit = FormulaSheetUnit(
                        id = unitSlug,
                        title = title,
                        topics = listOf(FormulaSheetTopic(title = title, formulas = mergedLines)),
                    )
                }
            }

            val effectiveBank = bank ?: SubjectPyqBank()
            val built = buildUnitPack(title, unitSlug, effectiveBank, formulaUnit)
            val pack = if (packItemCount(built) > 0) built else null
            val count = pack?.let(::packItemCount) ?: 0
            val currentId = packId(classSlug, subjectSlug, unitSlug)
            val saved = decodePacks(packsStore.readRaw())
            _state.value = _state.value.copy(
                activeUnitSlug = unitSlug,
                loadingPack = false,
                pack = pack,
                packCount = count,
                packUnavailable = pack == null || count == 0,
                alreadySaved = saved.containsKey(currentId),
            )
        }
    }

    suspend fun downloadChapters(
        key: String,
        units: List<com.ravikisan.platform.compose.core.contract.MobileUnitDto>,
        report: (String) -> Unit,
    ) {
        val user = session.getUser()
        check(accessLevelFor(user) == AccessLevel.OWNER)
        val (track, subject) = key.split("/", limit = 2)
        var source: SubjectPyqBank? = null
        var saved = 0
        var skipped = 0
        for ((index, unit) in units.withIndex()) {
            kotlinx.coroutines.currentCoroutineContext().ensureActive()
            report("Preparing chapter " + (index + 1) + " of " + units.size)
            val id = packId(track, subject, unit.slug)
            if (id in decodePacks(packsStore.readRaw())) {
                skipped++
                continue
            }
            if (source == null) source = packSource.bank(key) ?: SubjectPyqBank()
            val pack = buildUnitPack(unit.title, unit.slug, source, packSource.formulaUnit(key, unit.slug))
            val count = packItemCount(pack)
            if (count == 0) continue
            val item = StoredPack(id, unit.title, java.time.Instant.now().toString(), packToMarkdown(pack), count)
            val all = decodePacks(packsStore.readRaw()) + (id to item)
            kotlinx.coroutines.currentCoroutineContext().ensureActive()
            check(session.getUser() == user && packsStore.writeRaw(encodePacks(all)))
            saved++
        }
        report("$saved saved · $skipped already on device · " + (units.size - saved - skipped) + " unavailable")
    }

    fun pickSubject(subjectKey: String) {
        if (subjectKey == _state.value.subjectKey) return
        _state.value = _state.value.copy(
            subjectKey = subjectKey,
            units = emptyList(),
            activeUnitId = "",
            activeUnitSlug = "",
            pack = null,
            packCount = 0,
            packUnavailable = false,
        )
        refresh()
    }

    fun pickUnit(unitId: String) {
        loadPack(_state.value.subjectKey, unitId)
    }

    /** Save (or update) the pack for the active unit, device-local only. */
    fun savePackForOffline(nowIso: String) {
        val current = _state.value
        val pack = current.pack ?: return
        // Website guard: `if (!pack || !activeUnit || !currentId || saving) return`.
        if (current.saving || current.activeUnitId.isEmpty()) return
        val subjectKey = current.subjectKey
        _state.value = current.copy(saving = true)
        scope.launch {
            val (classSlug, subjectSlug) = subjectKey.split("/", limit = 2).let {
                it.getOrElse(0) { "" } to it.getOrElse(1) { "" }
            }
            val currentId = packId(classSlug, subjectSlug, _state.value.activeUnitSlug.ifEmpty { _state.value.activeUnitId })
            val stored = StoredPack(
                id = currentId,
                title = pack.title,
                savedAt = nowIso,
                markdown = packToMarkdown(pack),
                count = packItemCount(pack),
            )
            val next = decodePacks(packsStore.readRaw()) + (currentId to stored)
            val encoded = encodePacks(next)
            if (packsStore.writeRaw(encoded)) {
                _state.value = _state.value.copy(
                    saving = false,
                    alreadySaved = true,
                    justSaved = true,
                    savedPacks = sortedSaved(next),
                )
                runCatching {
                    val element = Json.parseToJsonElement(encoded)
                    UserStateSyncClient.pushJson(api, session, "offline-packs", element, context = context)
                }
            } else {
                // Storage refused / account changed — report the honest stored
                // list, never claim a save that did not land.
                val reloaded = decodePacks(packsStore.readRaw())
                _state.value = _state.value.copy(
                    saving = false,
                    justSaved = false,
                    alreadySaved = reloaded.containsKey(currentId),
                    savedPacks = sortedSaved(reloaded),
                )
            }
        }
    }

    fun clearJustSaved() {
        _state.value = _state.value.copy(justSaved = false)
    }

    fun removePack(id: String) {
        scope.launch {
            val next = decodePacks(packsStore.readRaw()).toMutableMap().apply { remove(id) }
            val encoded = encodePacks(next)
            _state.value = _state.value.copy(
                savedPacks = sortedSaved(next),
                alreadySaved = next.containsKey(currentPackId()),
            )
            packsStore.writeRaw(encoded)
            runCatching {
                val element = Json.parseToJsonElement(encoded)
                UserStateSyncClient.pushJson(api, session, "offline-packs", element, context = context)
            }
        }
    }

    private fun currentPackId(): String {
        val (classSlug, subjectSlug) = _state.value.subjectKey.split("/", limit = 2).let {
            it.getOrElse(0) { "" } to it.getOrElse(1) { "" }
        }
        return packId(classSlug, subjectSlug, _state.value.activeUnitSlug.ifEmpty { _state.value.activeUnitId })
    }

    private fun reloadSaved() {
        scope.launch {
            val local = decodePacks(packsStore.readRaw())
            _state.value = _state.value.copy(savedPacks = sortedSaved(local))

            if (api == null) return@launch
            runCatching {
                UserStateSyncClient.flushPending(context, api, session)
                val token = com.ravikisan.platform.compose.core.network.FreshTokenResolver.resolveAsync(session)
                if (!token.isNullOrBlank()) {
                    val res = api.getUserState(namespace = "offline-packs", authorization = "Bearer $token")
                    val payload = res.body()?.data?.payload ?: res.body()?.payload
                    if (res.isSuccessful && payload != null && payload !is kotlinx.serialization.json.JsonNull) {
                        val remote = decodePacks(payload.toString())
                        if (remote.isNotEmpty()) {
                            val merged = LinkedHashMap<String, StoredPack>(local)
                            for ((k, v) in remote) {
                                val existing = merged[k]
                                if (existing == null || v.savedAt > existing.savedAt) merged[k] = v
                            }
                            if (merged != local) {
                                val encoded = encodePacks(merged)
                                packsStore.writeRaw(encoded)
                                _state.value = _state.value.copy(
                                    savedPacks = sortedSaved(merged),
                                    alreadySaved = merged.containsKey(currentPackId()),
                                )
                            }
                        }
                    }
                }
            }
        }
    }

    /** Newest save first, exactly like the website's savedList sort. */
    private fun sortedSaved(packs: Map<String, StoredPack>): List<StoredPack> =
        packs.values.sortedByDescending { it.savedAt }
}
