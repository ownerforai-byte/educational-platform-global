package com.ravikisan.platform.compose.ui.screens.study

import com.ravikisan.platform.compose.data.repository.parseSyllabusTreeJson
import com.ravikisan.platform.compose.data.repository.unitsFromTree
import java.io.File
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class SyllabusBookClassificationTest {

    private fun loadBundledAssetText(): String {
        val candidates = listOf(
            File("src/main/assets/syllabus/syllabus-tree.json"),
            File("app/src/main/assets/syllabus/syllabus-tree.json"),
            File("android-native/app/src/main/assets/syllabus/syllabus-tree.json"),
        )
        val file = candidates.firstOrNull { it.isFile }
            ?: error("Could not locate assets/syllabus/syllabus-tree.json")
        return file.readText()
    }

    @Test
    fun `groups all Class 11 and 12 subjects with zero dropped units and highlighted classification levels`() {
        val classes = parseSyllabusTreeJson(loadBundledAssetText())
        for (classSlug in listOf("class-11-notes", "class-12-notes")) {
            val klass = classes.first { it.slug == classSlug }
            for (subject in klass.subjects) {
                val units = unitsFromTree(classes, classSlug, subject.slug, 0)
                val groups = SyllabusBookClassification.groupUnits(classSlug, subject.slug, units)
                assertTrue("$classSlug/${subject.slug} has groups", groups.isNotEmpty())

                val flattened = groups.flatMap { it.units }
                assertEquals("$classSlug/${subject.slug} retains all units", units.size, flattened.size)
                assertEquals(
                    (1..units.size).toList(),
                    flattened.map { it.bookOrder },
                )
                groups.forEach { group ->
                    assertTrue(group.code.isNotBlank())
                    assertTrue(group.title.isNotBlank())
                    assertTrue(group.levelHighlight.isNotBlank())
                }
            }
        }
    }
}
