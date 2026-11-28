package com.ravikisan.platform.compose.ui.screens.downloads

import com.ravikisan.platform.compose.core.contract.MobileClassDto
import com.ravikisan.platform.compose.core.contract.MobileSubjectDto
import com.ravikisan.platform.compose.core.contract.MobileSyllabusData
import com.ravikisan.platform.compose.core.contract.MobileSyllabusResponse
import com.ravikisan.platform.compose.core.contract.MobileUnitDto
import com.ravikisan.platform.compose.core.contract.MobileUnitsData
import com.ravikisan.platform.compose.core.contract.MobileSubjectRefDto
import com.ravikisan.platform.compose.core.contract.MobileUnitsResponse
import com.ravikisan.platform.compose.data.FakeRnApi
import com.ravikisan.platform.compose.data.FakeStudyCache
import com.ravikisan.platform.compose.data.repository.SyllabusRepository
import com.ravikisan.platform.compose.ui.screens.downloads.local.FakePacksStore
import com.ravikisan.platform.compose.ui.screens.downloads.local.FakeUnitPackSource
import com.ravikisan.platform.compose.ui.screens.studyplan.local.FakeGoalsStore
import com.ravikisan.platform.compose.MainDispatcherRule
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test

/**
 * Offline Study ViewModel tests (/downloads): unit list from the Room-cached
 * syllabus endpoint, pack built by the golden-tested `buildUnitPack`, saved
 * packs persisted device-local in the website's exact `neb-offline-packs:v1`
 * JSON shape.
 */
class DownloadsViewModelTest {

    @get:Rule val mainDispatcherRule = MainDispatcherRule()

    private fun api() = FakeRnApi().apply {
        mobileSyllabusResponse = retrofit2.Response.success(
            MobileSyllabusResponse(
                ok = true,
                data = MobileSyllabusData(
                    listOf(
                        MobileClassDto(
                            id = "c1",
                            slug = "class-11-notes",
                            name = "Class 11 Notes",
                            subjects = listOf(MobileSubjectDto("s1", "physics", "Physics")),
                        ),
                    ),
                ),
            ),
        )
        mobileUnitsResponse = retrofit2.Response.success(
            MobileUnitsResponse(
                ok = true,
                data = MobileUnitsData(
                    subject = MobileSubjectRefDto(id = "s1", slug = "physics", name = "Physics"),
                    units = listOf(
                        MobileUnitDto(id = "u1", slug = "kinematics", title = "Kinematics", order = 1, topicCount = 3),
                        MobileUnitDto(id = "u2", slug = "newtons-laws", title = "Newton's Laws", order = 2, topicCount = 4),
                    ),
                ),
            ),
        )
    }

    private fun ownerSession() = com.ravikisan.platform.compose.data.FakeSessionStore().apply {
        storedUser = com.ravikisan.platform.compose.core.contract.UserDto(id = "o1", role = "owner")
    }

    private fun vm(packsStore: FakePacksStore = FakePacksStore(), api: FakeRnApi = api()) =
        DownloadsViewModel(
            FakeGoalsStore(),
            packsStore,
            SyllabusRepository(api, FakeStudyCache()),
            FakeUnitPackSource(),
            ownerSession(),
            CoroutineScope(Dispatchers.Unconfined),
        )

    @Test
    fun `units load from the syllabus endpoint in curriculum order`() {
        val vm = vm()
        val state = vm.state.value
        assertEquals("class-11-notes/physics", state.subjectKey)
        assertEquals(listOf("Kinematics", "Newton's Laws"), state.units.map { it.title })
        assertFalse(state.unitsFromCache)
    }

    @Test
    fun `pack is built for the active unit with the right item count`() {
        val vm = vm()
        val state = vm.state.value
        assertTrue(state.pack != null)
        // 1 theory block + 2 formulas + 1 drill + 1 PYQ question.
        assertEquals(5, state.packCount)
        assertFalse(state.packUnavailable)
        assertFalse(state.alreadySaved)
    }

    @Test
    fun `save for offline persists the markdown pack device-local`() {
        val packsStore = FakePacksStore()
        val vm = vm(packsStore = packsStore)
        vm.savePackForOffline("2026-03-10T10:00:00Z")
        assertTrue(packsStore.writes > 0)
        val state = vm.state.value
        assertTrue(state.alreadySaved)
        assertEquals(1, state.savedPacks.size)
        val saved = state.savedPacks.first()
        assertEquals("class-11-notes/physics/kinematics", saved.id)
        assertTrue(saved.markdown.startsWith("# Kinematics"))
        assertEquals(5, saved.count)
        // Round-trips through the website's Record<packId, StoredPack> shape.
        val decoded = decodePacks(packsStore.raw)
        assertEquals("Kinematics", decoded.getValue("class-11-notes/physics/kinematics").title)
    }

    @Test
    fun `remove clears the saved pack and updates the already-saved flag`() {
        val vm = vm()
        vm.savePackForOffline("2026-03-10T10:00:00Z")
        val id = vm.state.value.savedPacks.first().id
        vm.removePack(id)
        assertTrue(vm.state.value.savedPacks.isEmpty())
        assertFalse(vm.state.value.alreadySaved)
    }

    @Test
    fun `offline units serve the room cache with the banner`() {
        val api = api()
        val cache = FakeStudyCache()
        val warm = DownloadsViewModel(
            FakeGoalsStore(),
            FakePacksStore(),
            SyllabusRepository(api, cache),
            FakeUnitPackSource(),
            ownerSession(),
            CoroutineScope(Dispatchers.Unconfined),
        )
        assertTrue(warm.state.value.units.isNotEmpty())

        api.mobileUnitsError = RuntimeException("airplane mode")
        val cold = DownloadsViewModel(
            FakeGoalsStore(),
            FakePacksStore(),
            SyllabusRepository(api, cache),
            FakeUnitPackSource(),
            ownerSession(),
            CoroutineScope(Dispatchers.Unconfined),
        )
        val state = cold.state.value
        assertTrue(state.unitsFromCache)
        assertTrue(state.units.isNotEmpty())
    }

    @Test
    fun `access rung resolves for the owner gate`() {
        assertEquals(com.ravikisan.platform.compose.ui.screens.mynotes.AccessLevel.OWNER, vm().state.value.access)
        val member = DownloadsViewModel(
            FakeGoalsStore(),
            FakePacksStore(),
            SyllabusRepository(api(), FakeStudyCache()),
            FakeUnitPackSource(),
            com.ravikisan.platform.compose.data.FakeSessionStore().apply {
                storedUser = com.ravikisan.platform.compose.core.contract.UserDto(id = "u1", role = "member")
            },
            CoroutineScope(Dispatchers.Unconfined),
        )
        assertEquals(com.ravikisan.platform.compose.ui.screens.mynotes.AccessLevel.MEMBER, member.state.value.access)
    }

    @Test
    fun `save flags justSaved then clearJustSaved resets it`() {
        val vm = vm()
        vm.savePackForOffline("2026-03-10T10:00:00Z")
        assertTrue(vm.state.value.justSaved)
        assertFalse(vm.state.value.saving)
        vm.clearJustSaved()
        assertFalse(vm.state.value.justSaved)
    }

    @Test
    fun `saving again updates the one stored pack`() {
        val packsStore = FakePacksStore()
        val vm = vm(packsStore = packsStore)
        vm.savePackForOffline("2026-03-10T10:00:00Z")
        vm.clearJustSaved()
        vm.savePackForOffline("2026-03-10T11:00:00Z")
        assertEquals(1, vm.state.value.savedPacks.size)
        assertTrue(vm.state.value.alreadySaved)
        assertEquals("2026-03-10T11:00:00Z", vm.state.value.savedPacks.first().savedAt)
        assertEquals(1, decodePacks(packsStore.raw).size)
    }

    @Test
    fun `write refusal keeps the honest stored list and never claims a save`() {
        val packsStore = FakePacksStore()
        val vm = vm(packsStore = packsStore)
        packsStore.rejectNextWrite = true
        vm.savePackForOffline("2026-03-10T10:00:00Z")
        assertFalse(vm.state.value.justSaved)
        assertFalse(vm.state.value.alreadySaved)
        assertFalse(vm.state.value.saving)
        assertTrue(vm.state.value.savedPacks.isEmpty())
    }

    @Test
    fun `subject dropdown lists only goal subjects when goals are chosen`() {
        val api = FakeRnApi().apply {
            mobileSyllabusResponse = retrofit2.Response.success(
                MobileSyllabusResponse(
                    ok = true,
                    data = MobileSyllabusData(
                        listOf(
                            MobileClassDto(
                                id = "c1",
                                slug = "class-11-notes",
                                name = "Class 11 Notes",
                                subjects = listOf(
                                    MobileSubjectDto("s1", "physics", "Physics"),
                                    MobileSubjectDto("s2", "chemistry", "Chemistry"),
                                ),
                            ),
                        ),
                    ),
                ),
            )
            mobileUnitsResponse = retrofit2.Response.success(
                MobileUnitsResponse(
                    ok = true,
                    data = MobileUnitsData(
                        subject = MobileSubjectRefDto(id = "s2", slug = "chemistry", name = "Chemistry"),
                        units = listOf(MobileUnitDto(id = "u1", slug = "mole-concept", title = "Mole Concept", order = 1, topicCount = 2)),
                    ),
                ),
            )
        }
        val goals = FakeGoalsStore("""{"subjects":["class-11-notes/chemistry"]}""")
        val vm = DownloadsViewModel(
            goals,
            FakePacksStore(),
            SyllabusRepository(api, FakeStudyCache()),
            FakeUnitPackSource(),
            ownerSession(),
            CoroutineScope(Dispatchers.Unconfined),
        )
        // Only the chosen goal subject is offered, and it is the default pick.
        assertEquals(listOf("class-11-notes/chemistry"), vm.state.value.subjects.map { it.key })
        assertEquals("class-11-notes/chemistry", vm.state.value.subjectKey)
    }

    @Test
    fun `empty unit list shows the honest empty state without a stuck spinner`() {
        val api = api()
        api.mobileUnitsResponse = retrofit2.Response.success(
            MobileUnitsResponse(
                ok = true,
                data = MobileUnitsData(
                    subject = MobileSubjectRefDto(id = "s1", slug = "physics", name = "Physics"),
                    units = emptyList(),
                ),
            ),
        )
        val vm = vm(api = api)
        assertFalse(vm.state.value.loadingPack)
        assertTrue(vm.state.value.packUnavailable)
        assertTrue(vm.state.value.pack == null)
    }
}
