package com.ravikisan.platform.compose.core.contract

import kotlinx.serialization.Serializable

/**
 * `GET /api/mobile/diagram?q=` — real, licensed diagram files for a note slot or
 * an answer.
 *
 * [DiagramImageDto.url] is a direct `upload.wikimedia.org` file URL and
 * [DiagramImageDto.license] is its licence name ("Public domain", "CC BY-SA
 * 4.0", …). The app shows the licence next to the picture, because a retrieved
 * diagram without attribution would be worse than no diagram.
 */
@Serializable
data class MobileDiagramResponse(
    val ok: Boolean? = null,
    val data: MobileDiagramPage? = null,
)

@Serializable
data class MobileDiagramPage(
    val images: List<DiagramImageDto> = emptyList(),
)

@Serializable
data class DiagramImageDto(
    val url: String = "",
    val file: String = "",
    val license: String = "",
    val width: Int = 0,
    val height: Int = 0,
)
