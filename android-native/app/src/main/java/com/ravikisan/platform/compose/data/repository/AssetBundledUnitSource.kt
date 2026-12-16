package com.ravikisan.platform.compose.data.repository

import android.content.Context
import com.ravikisan.platform.compose.core.contract.MobileUnitDto
import com.ravikisan.platform.compose.core.contract.MobileUnitTopicDto
import com.ravikisan.platform.compose.ui.screens.notes.loadNoteIndex
import com.ravikisan.platform.compose.ui.screens.study.BundledUnitSource
import dagger.hilt.android.qualifiers.ApplicationContext
import javax.inject.Inject
import javax.inject.Singleton

/**
 * Reads the bundled note index (`assets/notes/index.json`) so the study screens
 * can list every syllabus unit that ships content, even when the mobile API
 * only knows the units that have a database chapter row.
 */
@Singleton
class AssetBundledUnitSource @Inject constructor(
    @ApplicationContext private val context: Context,
) : BundledUnitSource {

    override fun units(classSlug: String, subjectSlug: String, startOrder: Int): List<MobileUnitDto> {
        val subject = loadNoteIndex(context).classes
            .firstOrNull { it.slug == classSlug.removeSuffix("-notes") }
            ?.subjects?.firstOrNull { it.slug == subjectSlug }
            ?: return emptyList()
        return subject.units.mapIndexed { index, unit ->
            MobileUnitDto(
                id = unit.slug,
                slug = unit.slug,
                title = unit.title,
                order = startOrder + index + 1,
                topicCount = unit.topics.size,
                topics = unit.topics.mapIndexed { topicIndex, topic ->
                    MobileUnitTopicDto(slug = topic.slug, title = topic.title, order = topicIndex + 1)
                },
            )
        }
    }
}
