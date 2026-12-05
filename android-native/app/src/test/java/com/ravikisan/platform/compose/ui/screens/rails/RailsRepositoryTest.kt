package com.ravikisan.platform.compose.ui.screens.rails

import com.ravikisan.platform.compose.core.contract.RavikishanContentFile
import com.ravikisan.platform.compose.data.FakeRnApi
import com.ravikisan.platform.compose.data.FakeStudyCache
import com.ravikisan.platform.compose.data.repository.SyllabusRepository
import kotlinx.coroutines.test.runTest
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.ResponseBody.Companion.toResponseBody
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import retrofit2.Response

/** RailsRepository over the real SyllabusRepository, faked at the RnApi seam. */
class RailsRepositoryTest {

    private val stemRows = RailReadiness.rowsForSubject("physics").map { want ->
        if (want == "Formula") RailRow(label = want, kind = "formula", text = "C = Q/V") else RailRow(label = want, text = "Written $want")
    }

    private fun railFile(draft: Boolean = false, tag: String = "Capacitor") = RavikishanContentFile(
        schema = "home-rail/v1",
        draft = draft,
        classSlug = "class-11-notes",
        subjectSlug = "physics",
        unitSlug = "capacitor",
        unitTitle = "Capacitor",
        card = RailCard(tag = tag, title = "C = ε0A/d", href = "/class-11-notes/physics", statKey = "pyq:physics"),
        rows = stemRows,
    )

    private class ContentFake : FakeRnApi() {
        val files = mutableMapOf<String, Response<RavikishanContentFile>>()
        val requested = mutableListOf<String>()
        override suspend fun ravikishanContent(path: String): Response<RavikishanContentFile> {
            requested += path
            return files[path] ?: Response.error(404, "{}".toResponseBody("application/json".toMediaType()))
        }
    }

    @Test
    fun `ready cards map to slides, drafts and failures are counted`() = runTest {
        val api = ContentFake()
        api.files["visuals/rails/class-11/physics/a/a.rail.json"] = Response.success(railFile())
        api.files["visuals/rails/class-11/physics/a/a--draft.rail.json"] = Response.success(railFile(draft = true))
        val repo = RailsRepository(SyllabusRepository(api, FakeStudyCache()))

        val load = repo.loadRail(
            "physics",
            listOf(
                "visuals/rails/class-11/physics/a/a.rail.json",
                "visuals/rails/class-11/physics/a/a--draft.rail.json",
                "visuals/rails/class-11/physics/a/missing.rail.json",
            ),
        )

        assertEquals(1, load.slides.size)
        assertEquals("Capacitor", load.slides[0].tag)
        assertEquals("Capacitor", load.slides[0].unitTitle)
        assertEquals(9, load.slides[0].rows.size)
        assertTrue(load.slides[0].rows[1].formula)
        assertEquals(1, load.skipped)
        assertEquals(1, load.unavailable)
        assertFalse(load.fromCache)
    }

    @Test
    fun `a payload without a rail block is skipped`() = runTest {
        val api = ContentFake()
        api.files["visuals/rails/class-11/physics/a/theory.json"] =
            Response.success(RavikishanContentFile(title = "Kinematics", notes = listOf("a")))
        val repo = RailsRepository(SyllabusRepository(api, FakeStudyCache()))

        val load = repo.loadRail("physics", listOf("visuals/rails/class-11/physics/a/theory.json"))

        assertTrue(load.slides.isEmpty())
        assertEquals(1, load.skipped)
    }
}
