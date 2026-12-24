package com.ravikisan.platform.compose.ui.screens.mindmap

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.core.contract.MindmapNodeDto
import com.ravikisan.platform.compose.core.contract.MobileMindmapItemDto
import com.ravikisan.platform.compose.data.repository.ClusterEMindmapRepository
import com.ravikisan.platform.compose.data.session.SessionStore
import com.ravikisan.platform.compose.ui.theme.RnAccent
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

/**
 * /mindmap — Visual Mindmaps hub + canvas (Wave 3 cluster E). Mirrors
 * app/(app)/mindmap/page.tsx: subject selector → unit picker → interactive tree.
 *
 * The tree is PRE-BUILT (from `GET /api/mobile/mindmaps/file`); this ViewModel
 * only groups the thin catalog and drives the client-side assembly
 * ([MindmapLayout]: fold/unfold, pan/zoom, fit, branch isolation). NO tree
 * builder is ported. Documented adaptation: the hub lists units that carry a
 * pre-built map (the thin catalog), not every syllabus unit — the website's
 * on-demand syllabus builder is deliberately out of scope.
 */
data class MindmapSubject(val slug: String, val name: String, val emoji: String, val tag: String)

/**
 * A class row in the picker. The catalog is keyed by manifest class dir
 * (`class-11` / `class-12`) — without this selector a subject's Grade 11 and
 * Grade 12 units merged into one list, and one unit slug could only ever open
 * one of the two maps.
 */
data class MindmapClass(val dir: String, val label: String)

data class MindmapUnit(
    val id: String,
    val title: String,
    val path: String,
    /** Maps filed under this unit (the unit map plus its topic maps). */
    val mapCount: Int = 1,
)

data class MindmapUiState(
    val loading: Boolean = true,
    val signedIn: Boolean = false,
    val error: String? = null,
    val activeSubject: String = "physics",
    val activeClass: String = MindmapViewModel.DEFAULT_CLASS,
    val units: List<MindmapUnit> = emptyList(),
    val activeUnitId: String? = null,
    val unitSearch: String = "",
    val nodeSearch: String = "",
    val catalogLoading: Boolean = false,
    val mapLoading: Boolean = false,
    val tree: MindmapLayout.LayoutNode? = null,
    val mapTitle: String = "",
    val mapSource: String = "generated",
    val expandDepth: Int = 1,
    val scale: Double = 1.0,
    val offsetX: Double = 0.0,
    val offsetY: Double = 0.0,
    val nodeCount: Int = 0,
    val isolatedBranch: Int? = null,
) {
    val filteredUnits: List<MindmapUnit>
        get() = if (unitSearch.isBlank()) units
        else units.filter { it.title.contains(unitSearch.trim(), ignoreCase = true) }
}

@HiltViewModel
class MindmapViewModel @Inject constructor(
    private val repository: ClusterEMindmapRepository,
    private val session: SessionStore,
    private val bundledUnits: com.ravikisan.platform.compose.ui.screens.study.BundledUnitSource,
) : ViewModel() {

    private val _state = MutableStateFlow(MindmapUiState())
    val state: StateFlow<MindmapUiState> = _state.asStateFlow()

    private var rawRoot: MindmapNodeDto? = null

    /** Subject requested by the opening route (e.g. a subject hub's Mind Maps chip). */
    var initialSubject: String? = null

    init {
        val signedIn = session.isSignedIn
        _state.value = _state.value.copy(signedIn = signedIn, loading = false)
        if (signedIn) selectSubject(initialSubject ?: "physics")
        else _state.value = _state.value.copy(error = "Sign in to explore visual mindmaps.")
    }

    /** Grade 11 / Grade 12 — reloads the catalog for the chosen class. */
    fun selectClass(dir: String) {
        if (dir == _state.value.activeClass) return
        _state.value = _state.value.copy(activeClass = dir)
        selectSubject(_state.value.activeSubject)
    }

    fun selectSubject(slug: String) {
        if (!session.isSignedIn) return
        _state.value = _state.value.copy(
            activeSubject = slug, units = emptyList(), activeUnitId = null,
            unitSearch = "", nodeSearch = "", catalogLoading = true, tree = null, error = null,
        )
        val classDir = _state.value.activeClass
        viewModelScope.launch {
            // Full catalog: the repository drains the cursor, so every unit of
            // the subject is present rather than just the first 50 map files.
            repository.loadCatalog(classDir = classDir, subject = slug).fold(
                onSuccess = { rows ->
                    val units = if (rows.isNotEmpty()) groupUnits(rows) else fallbackUnitsForSubject(classDir, slug)
                    _state.value = _state.value.copy(catalogLoading = false, units = units)
                    units.firstOrNull()?.let { selectUnit(it.id) }
                },
                onFailure = { e ->
                    val fallback = fallbackUnitsForSubject(classDir, slug)
                    if (fallback.isNotEmpty()) {
                        _state.value = _state.value.copy(catalogLoading = false, units = fallback, error = null)
                        fallback.firstOrNull()?.let { selectUnit(it.id) }
                    } else {
                        _state.value = _state.value.copy(catalogLoading = false, error = e.message ?: "Could not load mindmaps")
                    }
                },
            )
        }
    }

    fun selectUnit(unitId: String) {
        val unit = _state.value.units.firstOrNull { it.id == unitId } ?: return
        _state.value = _state.value.copy(activeUnitId = unitId, mapLoading = true, error = null)
        viewModelScope.launch {
            repository.loadMap(unit.path).fold(
                onSuccess = { map ->
                    rawRoot = map.root
                    val tree = MindmapLayout.build(map.root, _state.value.expandDepth)
                    _state.value = _state.value.copy(
                        mapLoading = false, tree = tree, mapTitle = map.title.ifBlank { unit.title },
                        mapSource = map.source, nodeCount = MindmapLayout.countVisible(tree),
                        isolatedBranch = null, scale = 1.0, offsetX = 0.0, offsetY = 0.0,
                    )
                },
                onFailure = { e ->
                    val fallbackRoot = fallbackTreeForUnit(unit)
                    if (fallbackRoot != null) {
                        rawRoot = fallbackRoot
                        val tree = MindmapLayout.build(fallbackRoot, _state.value.expandDepth)
                        _state.value = _state.value.copy(
                            mapLoading = false, tree = tree, mapTitle = unit.title,
                            mapSource = "syllabus", nodeCount = MindmapLayout.countVisible(tree),
                            isolatedBranch = null, scale = 1.0, offsetX = 0.0, offsetY = 0.0, error = null,
                        )
                    } else {
                        _state.value = _state.value.copy(mapLoading = false, error = e.message ?: "Could not load this mindmap")
                    }
                },
            )
        }
    }

    fun onUnitSearch(value: String) {
        _state.value = _state.value.copy(unitSearch = value)
    }

    fun onNodeSearch(value: String) {
        _state.value = _state.value.copy(nodeSearch = value)
    }

    fun toggleNode(id: String) {
        val tree = _state.value.tree ?: return
        if (MindmapLayout.toggleCollapsed(tree, id)) {
            MindmapLayout.relayout(tree)
            _state.value = _state.value.copy(tree = tree, nodeCount = MindmapLayout.countVisible(tree))
        }
    }

    fun setExpandDepth(depth: Int) {
        val root = rawRoot ?: return
        val tree = MindmapLayout.build(root, depth)
        _state.value = _state.value.copy(expandDepth = depth, tree = tree, nodeCount = MindmapLayout.countVisible(tree))
    }

    fun foldAll() = setExpandDepth(1)
    fun unfoldAll() = setExpandDepth(Int.MAX_VALUE)

    fun isolateBranch(branch: Int?) {
        _state.value = _state.value.copy(isolatedBranch = if (_state.value.isolatedBranch == branch) null else branch)
    }

    fun zoomIn() { _state.value = _state.value.copy(scale = MindmapLayout.zoomIn(_state.value.scale)) }
    fun zoomOut() { _state.value = _state.value.copy(scale = MindmapLayout.zoomOut(_state.value.scale)) }
    fun transform(zoom: Float, centroidX: Double, centroidY: Double, dx: Double, dy: Double) {
        val current = _state.value
        val nextScale = (current.scale * zoom).coerceIn(MindmapLayout.MIN_SCALE, MindmapLayout.MAX_SCALE)
        val appliedZoom = nextScale / current.scale
        _state.value = current.copy(
            scale = nextScale,
            offsetX = centroidX - (centroidX - current.offsetX) * appliedZoom + dx,
            offsetY = centroidY - (centroidY - current.offsetY) * appliedZoom + dy,
        )
    }
    fun pan(dx: Double, dy: Double) {
        _state.value = _state.value.copy(offsetX = _state.value.offsetX + dx, offsetY = _state.value.offsetY + dy)
    }
    fun fit(width: Double, height: Double) {
        val tree = _state.value.tree ?: return
        val t = MindmapLayout.fit(tree, width, height)
        _state.value = _state.value.copy(scale = t.scale, offsetX = t.offsetX, offsetY = t.offsetY)
    }

    /** Node hit-test in tree coordinates (for tap-to-fold on the canvas). */
    fun nodeAt(treeX: Double, treeY: Double): String? {
        val tree = _state.value.tree ?: return null
        return MindmapLayout.visibleNodes(tree).lastOrNull { n ->
            treeX >= n.x && treeX <= n.x + n.w && treeY >= n.y && treeY <= n.y + n.h
        }?.id
    }

    /**
     * Rows → one picker entry per unit.
     *
     * A unit's own map (`mindmap.json`, no `topicSlug`) is the entry that
     * opens; its topic maps ride along under it. The label prefers the
     * official NEB unit title for that slug, so the picker reads "Kinematics"
     * instead of a file slug; unknown slugs fall back to a humanized form and
     * then to the map's own title.
     */
    private fun groupUnits(items: List<MobileMindmapItemDto>): List<MindmapUnit> {
        val byUnit = LinkedHashMap<String, MutableList<MobileMindmapItemDto>>()
        for (row in items) {
            val key = row.unit ?: row.subject
            byUnit.getOrPut(key) { mutableListOf() }.add(row)
        }
        val titles = unitTitles()
        return byUnit.map { (unit, rows) ->
            val rep = rows.firstOrNull { it.topicSlug == null } ?: rows.first()
            MindmapUnit(
                id = unit,
                title = titles[unit] ?: humanizeUnit(unit).ifBlank { rep.title },
                path = rep.id,
                mapCount = rows.size,
            )
        }
    }

    /**
     * Official NEB unit titles for the selected class, keyed by unit slug,
     * across every subject. Read from the bundled `syllabus/syllabus-tree.json`
     * — the same source the subject hub lists units from — so the picker and
     * the hub can never disagree about a unit's name or order. Empty when the
     * asset is unavailable, which just falls back to the humanized slug.
     */
    private fun unitTitles(): Map<String, String> {
        val classSlug = "${_state.value.activeClass}-notes"
        val titles = LinkedHashMap<String, String>()
        for (subject in SUBJECTS) {
            runCatching { bundledUnits.units(classSlug, subject.slug, 0) }
                .getOrDefault(emptyList())
                .forEach { unit -> if (unit.slug.isNotBlank() && unit.title.isNotBlank()) titles[unit.slug] = unit.title }
        }
        return titles
    }

    private fun fallbackUnitsForSubject(classDir: String, subjectSlug: String): List<MindmapUnit> {
        val classSlug = "$classDir-notes"
        return runCatching { bundledUnits.units(classSlug, subjectSlug, 0) }
            .getOrDefault(emptyList())
            .filter { it.slug.isNotBlank() && it.title.isNotBlank() }
            .map { unit ->
                MindmapUnit(
                    id = unit.slug,
                    title = unit.title,
                    path = "local://$classDir/$subjectSlug/${unit.slug}",
                    mapCount = unit.topics.size.coerceAtLeast(1),
                )
            }
    }

    private fun fallbackTreeForUnit(unit: MindmapUnit): MindmapNodeDto? {
        val classSlug = "${_state.value.activeClass}-notes"
        val syllabusUnit = runCatching {
            bundledUnits.units(classSlug, _state.value.activeSubject, 0)
                .firstOrNull { it.slug == unit.id }
        }.getOrNull() ?: return null
        val children = syllabusUnit.topics.map { topic ->
            MindmapNodeDto(
                id = topic.slug,
                label = topic.title,
            )
        }
        return MindmapNodeDto(
            id = syllabusUnit.slug,
            label = syllabusUnit.title,
            children = children,
        )
    }

    /** `refraction-at-curved-mirror` → `Refraction At Curved Mirror`. */
    private fun humanizeUnit(slug: String): String =
        slug.split('-', '_')
            .filter { it.isNotBlank() }
            .joinToString(" ") { part -> part.replaceFirstChar { c -> if (c.isLowerCase()) c.titlecase() else c.toString() } }

    companion object {
        /** Grade selector shown above the subject row. */
        val CLASSES: List<MindmapClass> = listOf(
            MindmapClass("class-11", "Class 11"),
            MindmapClass("class-12", "Class 12"),
        )
        const val DEFAULT_CLASS = "class-11"

        /** app/(app)/mindmap/page.tsx SUBJECTS config (color as ARGB). */
        val SUBJECTS: List<MindmapSubject> = listOf(
            MindmapSubject("biology", "Biology", "🌿", "Cell · Genetics · Ecology"),
            MindmapSubject("chemistry", "Chemistry", "🧪", "Organic · Inorganic · Physical"),
            MindmapSubject("english", "English", "📖", "Grammar · Writing · Literature"),
            MindmapSubject("mathematics", "Mathematics", "∑", "Calculus · Algebra · Geometry"),
            MindmapSubject("nepali", "Nepali", "🇳🇵", "Byakaran · Kavita · Nibandha"),
            MindmapSubject("physics", "Physics", "⚛️", "Mechanics · Waves · Modern"),
        )

        /** Branch colors use the platform's web-matched accent tokens. */
        val BRANCH_COLORS = listOf(
            RnAccent.emerald, RnAccent.sky, RnAccent.violet, RnAccent.amber,
            RnAccent.rose, RnAccent.teal, RnAccent.blue,
        )
        val ROOT_COLOR = RnAccent.blue

        fun branchColor(branchIndex: Int) =
            if (branchIndex < 0) ROOT_COLOR else BRANCH_COLORS[branchIndex % BRANCH_COLORS.size]
    }
}