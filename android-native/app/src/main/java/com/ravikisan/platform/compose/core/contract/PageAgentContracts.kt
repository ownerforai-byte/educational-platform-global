package com.ravikisan.platform.compose.core.contract

import kotlinx.serialization.Serializable

@Serializable
data class PageAgentChatTurnDto(
    val role: String,
    val content: String,
)

@Serializable
data class PageAgentRequestDto(
    val route: String,
    val template: String? = null,
    val pageTitle: String,
    val subject: String? = null,
    val topic: String? = null,
    val frameSummary: String? = null,
    val userQuery: String? = null,
    val batch: Int = 1,
    val excludePrompts: List<String> = emptyList(),
    val history: List<PageAgentChatTurnDto> = emptyList(),
)

@Serializable
data class PageAgentModelDto(
    val provider: String = "",
    val modelId: String = "",
    val role: String = "",
)

@Serializable
data class PageAgentFactDto(
    val label: String = "",
    val detail: String = "",
)

@Serializable
data class PageAgentQuestionDto(
    val question: String = "",
    val type: String = "objective",
    val options: List<String> = emptyList(),
    val correctIndex: Int? = null,
    val answer: String = "",
    val explanation: String = "",
)

@Serializable
data class PageAgentSourceDto(
    val title: String = "",
    val url: String = "",
    val displayLink: String = "",
)

@Serializable
data class PageAgentLaneDto(
    val agentId: String = "",
    val lensTitle: String = "",
    val assignedModel: PageAgentModelDto = PageAgentModelDto(),
    val headline: String = "",
    val summary: String = "",
    val keyFacts: List<PageAgentFactDto> = emptyList(),
    val questions: List<PageAgentQuestionDto> = emptyList(),
    val sources: List<PageAgentSourceDto> = emptyList(),
    val webSearchUsed: Boolean = false,
    /** Theory first, before this lane's classification tree. Empty on older payloads. */
    val theory: String = "",
)

@Serializable
data class PageAgentResponseDto(
    val template: String = "general",
    val assignedModel: PageAgentModelDto = PageAgentModelDto(),
    val headline: String = "",
    val summary: String = "",
    val keyFacts: List<PageAgentFactDto> = emptyList(),
    val questions: List<PageAgentQuestionDto> = emptyList(),
    val sources: List<PageAgentSourceDto> = emptyList(),
    val agents: List<PageAgentLaneDto> = emptyList(),
    val webSearchUsed: Boolean = false,
    val batch: Int = 1,
    /** Theory first (root definition/law/mechanism), then the classification tree. Empty on older payloads. */
    val theory: String = "",
)
