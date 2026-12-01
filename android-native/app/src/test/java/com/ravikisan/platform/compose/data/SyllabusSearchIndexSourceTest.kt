package com.ravikisan.platform.compose.data

import com.ravikisan.platform.compose.core.contract.MobileClassDto
import com.ravikisan.platform.compose.core.contract.MobileSyllabusData
import com.ravikisan.platform.compose.core.contract.MobileSyllabusResponse
import com.ravikisan.platform.compose.core.contract.MobileSubjectDto
import com.ravikisan.platform.compose.core.contract.MobileSubjectRefDto
import com.ravikisan.platform.compose.core.contract.MobileUnitDto
import com.ravikisan.platform.compose.core.contract.MobileUnitsData
import com.ravikisan.platform.compose.core.contract.MobileUnitsResponse
import com.ravikisan.platform.compose.data.repository.SyllabusRepository
import com.ravikisan.platform.compose.data.repository.SyllabusSearchIndexSource
import com.ravikisan.platform.compose.ui.screens.study.StudyUnitViewModel
import kotlinx.coroutines.runBlocking
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import retrofit2.Response

class SyllabusSearchIndexSourceTest {
    @Test
    fun `same subject in two classes stays scoped online and offline`() = runBlocking {
        val api = SearchFakeRnApi()
        val cache = FakeStudyCache()
        val source = SyllabusSearchIndexSource(SyllabusRepository(api, cache))

        val fresh = source.index()

        assertEquals(
            listOf("class-11-notes:mathematics:algebra", "class-12-notes:mathematics:calculus"),
            fresh.map { it.unitId },
        )
        assertEquals(listOf("Algebra", "Calculus"), fresh.map { it.unitTitle })
        assertEquals(
            listOf("class-11-notes" to "mathematics", "class-12-notes" to "mathematics"),
            api.scopedRequests,
        )
        assertNull(api.lastUnitsSubject)
        assertTrue(cache.rows.containsKey("mobile-units:v1:c:class-11-notes:mathematics"))
        assertTrue(cache.rows.containsKey("mobile-units:v1:c:class-12-notes:mathematics"))
        val routes = fresh.map { StudyUnitViewModel.parseUnitRouteArg(it.unitId) }
        assertEquals(listOf("class-11-notes", "class-12-notes"), routes.map { it?.classSlug })
        assertEquals(listOf("mathematics", "mathematics"), routes.map { it?.subjectSlug })
        assertEquals(listOf("algebra", "calculus"), routes.map { it?.unitSlug })

        api.mobileSyllabusError = java.io.IOException("offline")
        api.offline = true
        assertEquals(fresh, source.index())
    }

    @Test
    fun `missing class cache does not use another class cache offline`() = runBlocking {
        val api = SearchFakeRnApi()
        val cache = FakeStudyCache()
        val source = SyllabusSearchIndexSource(SyllabusRepository(api, cache))
        source.index()
        cache.rows.remove("mobile-units:v1:c:class-12-notes:mathematics")
        api.mobileSyllabusError = java.io.IOException("offline")
        api.offline = true

        assertEquals(listOf("class-11-notes:mathematics:algebra"), source.index().map { it.unitId })
    }

    private class SearchFakeRnApi : FakeRnApi() {
        val scopedRequests = mutableListOf<Pair<String, String>>()
        var offline = false

        init {
            mobileSyllabusResponse = Response.success(
                MobileSyllabusResponse(
                    ok = true,
                    data = MobileSyllabusData(
                        listOf(
                            klass("class-11-notes", "Class 11"),
                            klass("class-12-notes", "Class 12"),
                        ),
                    ),
                ),
            )
        }

        override suspend fun mobileUnitsScoped(
            subjectSlug: String,
            classSlug: String,
        ): Response<MobileUnitsResponse> {
            scopedRequests += classSlug to subjectSlug
            if (offline) throw java.io.IOException("offline")
            val (slug, title) = when (classSlug) {
                "class-11-notes" -> "algebra" to "Algebra"
                "class-12-notes" -> "calculus" to "Calculus"
                else -> error("unexpected class $classSlug")
            }
            return Response.success(
                MobileUnitsResponse(
                    ok = true,
                    data = MobileUnitsData(
                        subject = MobileSubjectRefDto("math", subjectSlug, "Mathematics"),
                        units = listOf(MobileUnitDto(slug, slug, title, 1, 2)),
                    ),
                ),
            )
        }
    }

    companion object {
        private fun klass(slug: String, name: String) = MobileClassDto(
            id = slug,
            slug = slug,
            name = name,
            subjects = listOf(MobileSubjectDto("math", "mathematics", "Mathematics")),
        )
    }
}