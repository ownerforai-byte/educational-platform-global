package com.ravikisan.platform.compose.core.contract

import kotlinx.serialization.Serializable

/** One lounge-chat message (shared `realtime_chats/lobby` room). */
@Serializable
data class LoungeMessageDto(
    val id: String,
    val senderId: String = "",
    val senderName: String = "",
    val text: String = "",
    val createdAtMillis: Long = 0,
)

@Serializable
data class LoungeMessagesData(val messages: List<LoungeMessageDto> = emptyList())

@Serializable
data class LoungeMessagesResponse(
    val ok: Boolean = false,
    val data: LoungeMessagesData = LoungeMessagesData(),
)

@Serializable
data class LoungeSendRequest(val text: String)

@Serializable
data class LoungeSendResponse(
    val ok: Boolean = false,
    val data: LoungeMessageDto? = null,
)
