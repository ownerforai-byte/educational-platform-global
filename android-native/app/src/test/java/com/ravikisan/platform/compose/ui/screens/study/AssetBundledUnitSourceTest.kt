package com.ravikisan.platform.compose.ui.screens.study

import com.ravikisan.platform.compose.data.repository.buildUnitTopics
import com.ravikisan.platform.compose.data.repository.parseSyllabusTreeJson
import com.ravikisan.platform.compose.data.repository.slugifySyllabusTopic
import com.ravikisan.platform.compose.data.repository.unitsFromTree
import java.io.File
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class AssetBundledUnitSourceTest {

    private fun loadBundledAssetText(): String {
        val candidates = listOf(
            File("src/main/assets/syllabus/syllabus-tree.json"),
            File("app/src/main/assets/syllabus/syllabus-tree.json"),
            File("android-native/app/src/main/assets/syllabus/syllabus-tree.json"),
        )
        val file = candidates.firstOrNull { it.isFile }
            ?: error("Could not locate assets/syllabus/syllabus-tree.json from ${File(".").absolutePath}")
        return file.readText()
    }

    @Test
    fun `parseSyllabusTreeJson parses top-level array asset across all 7 classes`() {
        val classes = parseSyllabusTreeJson(loadBundledAssetText())
        assertEquals(
            listOf(
                "class-6-notes",
                "class-7-notes",
                "class-8-notes",
                "class-9-notes",
                "class-10-notes",
                "class-11-notes",
                "class-12-notes",
            ),
            classes.map { it.slug },
        )

        val phy11 = unitsFromTree(classes, "class-11-notes", "physics", 0)
        assertEquals(26, phy11.size)
        assertEquals("elasticity", phy11[7].id)
        assertEquals("elasticity", phy11[7].syllabusId)
        assertEquals(5, phy11[7].hours)
        assertTrue(phy11[7].topics.isNotEmpty())

        assertEquals(17, unitsFromTree(classes, "class-11-notes", "chemistry", 0).size)
        assertEquals(6, unitsFromTree(classes, "class-11-notes", "english", 0).size)
        assertEquals(4, unitsFromTree(classes, "class-11-notes", "nepali", 0).size)
    }

    @Test
    fun `buildUnitTopics ports website slugification and duplicate suffixing`() {
        assertEquals("newton-s-law-of-gravitation", slugifySyllabusTopic("Newton's law of gravitation"))
        val topics = buildUnitTopics(listOf("Hooke's law", "Hooke's law", "पाठ १: वीर पुर्खा"))
        assertEquals(
            listOf("hooke-s-law", "hooke-s-law-2", "पाठ-१-वीर-पुर्खा"),
            topics.map { it.slug },
        )
        assertEquals(listOf(1, 2, 3), topics.map { it.order })
    }

    @Test
    fun `StudyUnitViewModel resolveCanonicalUnitSlug maps legacy DB slugs and preserves canonical slugs`() {
        assertEquals(
            "elasticity",
            StudyUnitViewModel.resolveCanonicalUnitSlug("class-11-notes", "physics", "properties-of-matter"),
        )
        assertEquals(
            "atomic-structure",
            StudyUnitViewModel.resolveCanonicalUnitSlug("class-11-notes", "chemistry", "structure-of-atom"),
        )
        assertEquals(
            "electro-chemistry",
            StudyUnitViewModel.resolveCanonicalUnitSlug("class-12-notes", "chemistry", "electrochemistry"),
        )
        assertEquals(
            "biotechnology-principles",
            StudyUnitViewModel.resolveCanonicalUnitSlug("class-12-notes", "biology", "biotechnology"),
        )
        assertEquals(
            "kinematics",
            StudyUnitViewModel.resolveCanonicalUnitSlug("class-11-notes", "physics", "kinematics"),
        )
    }
}
