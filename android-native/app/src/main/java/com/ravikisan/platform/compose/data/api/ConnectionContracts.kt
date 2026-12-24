package com.ravikisan.platform.compose.data.api

import kotlinx.serialization.Serializable

@Serializable
data class ConnectionList(val code: String, val items: List<Connection>)

@Serializable
data class Connection(
    val id: String, val title: String, val state: String, val ticket: Boolean,
    val incoming: Boolean, val updated: Long, val started: Boolean, val student: String,
    val number: Int = 0,
    val category: String = "Other",
    val priority: String = "Medium",
)

@Serializable
data class Conversation(
    val page: Int, val latest: Int, val updated: Long, val state: String,
    val messages: List<StudyMessage>,
)

@Serializable
data class StudyMessage(val mine: Boolean, val text: String, val at: Long, val challenge: Boolean)

@Serializable
data class ConnectionAction(
    val action: String, val id: String? = null, val code: String? = null,
    val title: String? = null, val text: String? = null, val challenge: Boolean = false,
    val category: String? = null, val priority: String? = null,
    val details: String? = null, val image: String? = null,
)

@Serializable
data class ConnectionResult(val id: String, val forwarded: Boolean? = null)
