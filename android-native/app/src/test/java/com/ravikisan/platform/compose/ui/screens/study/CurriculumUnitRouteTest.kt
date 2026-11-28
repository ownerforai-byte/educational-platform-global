package com.ravikisan.platform.compose.ui.screens.study

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

/**
 * Locks the unit reader's route-id parsing: the curriculum family drills down
 * with the class-scoped 3-part id, while SyllabusScreen/Search keep the legacy
 * 2-part id. Both must resolve; malformed ids must not.
 */
class CurriculumUnitRouteTest {

    @Test
    fun `three-part class-scoped id resolves class subject and unit`() {
        assertEquals(
            UnitRouteId("class-12-notes", "mathematics", "calculus"),
            StudyUnitViewModel.parseUnitRouteArg("class-12-notes:mathematics:calculus"),
        )
        assertEquals(
            UnitRouteId("class-11-notes", "physics", "vectors"),
            StudyUnitViewModel.parseUnitRouteArg("class-11-notes:physics:vectors"),
        )
    }

    @Test
    fun `legacy two-part id resolves with no class scope`() {
        assertEquals(
            UnitRouteId(null, "physics", "vectors"),
            StudyUnitViewModel.parseUnitRouteArg("physics:vectors"),
        )
    }

    @Test
    fun `malformed ids are rejected`() {
        assertNull(StudyUnitViewModel.parseUnitRouteArg("physics"))
        assertNull(StudyUnitViewModel.parseUnitRouteArg(""))
        assertNull(StudyUnitViewModel.parseUnitRouteArg("class-11-notes::vectors"))
        assertNull(StudyUnitViewModel.parseUnitRouteArg("a:b:c:d"))
        assertNull(StudyUnitViewModel.parseUnitRouteArg(":physics:vectors"))
    }
}