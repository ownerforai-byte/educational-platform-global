package com.ravikisan.platform.compose.ui.screens.social

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.DeleteOutline
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.MoreVert
import androidx.compose.material.icons.filled.SupportAgent
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedCard
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ravikisan.platform.compose.data.api.Connection

/**
 * One support ticket, rendered at a fixed minimum height so every row in My
 * tickets lines up regardless of title length.
 *
 * Shows the identity the server already stores — `number`, `category`,
 * `priority`, `state` — instead of a generic help icon, and keeps the actions
 * in an overflow menu so the row itself stays a single tap target.
 */
@Composable
internal fun TicketRow(
    entry: Connection,
    busy: Boolean,
    onView: () -> Unit,
    onClose: () -> Unit,
    onDelete: () -> Unit,
    modifier: Modifier = Modifier,
) {
    var menu by remember { mutableStateOf(false) }
    val closed = entry.state == "closed"
    val (statusLabel, statusFg, statusBg) = when {
        closed -> Triple("Closed", Color(0xFF6D28D9), Color(0xFFF1EDFE))
        entry.state == "open" -> Triple("Open", Color(0xFF0B7F54), Color(0xFFE7F6F4))
        else -> Triple(
            entry.state.replaceFirstChar { it.uppercase() },
            Color(0xFF0B6986),
            Color(0xFFE6F4F8),
        )
    }
    val priorityFg = when (entry.priority) {
        "High" -> Color(0xFFB91C1C)
        "Low" -> Color(0xFF64748B)
        else -> Color(0xFF986206)
    }

    OutlinedCard(
        onClick = onView,
        modifier = modifier.fillMaxWidth().heightIn(min = 92.dp),
        shape = RoundedCornerShape(16.dp),
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(start = 14.dp, end = 4.dp, top = 12.dp, bottom = 12.dp),
            verticalAlignment = Alignment.Top,
            horizontalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Box(
                modifier = Modifier
                    .size(40.dp)
                    .background(MaterialTheme.colorScheme.primaryContainer, RoundedCornerShape(12.dp)),
                contentAlignment = Alignment.Center,
            ) {
                Icon(Icons.Filled.SupportAgent, contentDescription = null, modifier = Modifier.size(20.dp))
            }

            Column(
                modifier = Modifier.weight(1f),
                verticalArrangement = Arrangement.spacedBy(4.dp),
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    Text(
                        "#${entry.number}",
                        fontSize = 12.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                    Surface(shape = RoundedCornerShape(8.dp), color = statusBg) {
                        Text(
                            statusLabel,
                            modifier = Modifier.padding(horizontal = 7.dp, vertical = 1.dp),
                            fontSize = 10.5.sp,
                            fontWeight = FontWeight.Bold,
                            color = statusFg,
                        )
                    }
                    Text(
                        entry.priority,
                        fontSize = 10.5.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = priorityFg,
                    )
                }
                Text(
                    entry.title.ifBlank { "Support ticket" },
                    fontSize = 14.sp,
                    fontWeight = FontWeight.Bold,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis,
                    lineHeight = 18.sp,
                )
                Text(
                    listOf(entry.category, entry.student, stamp(entry.updated))
                        .filter { it.isNotBlank() }
                        .joinToString(" · "),
                    fontSize = 11.5.sp,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
            }

            Box {
                IconButton(onClick = { menu = true }, enabled = !busy) {
                    Icon(Icons.Filled.MoreVert, contentDescription = "Ticket actions")
                }
                DropdownMenu(expanded = menu, onDismissRequest = { menu = false }) {
                    DropdownMenuItem(
                        text = { Text("View ticket") },
                        onClick = { menu = false; onView() },
                    )
                    if (!closed) DropdownMenuItem(
                        text = { Text("Close ticket") },
                        leadingIcon = { Icon(Icons.Filled.Lock, contentDescription = null) },
                        onClick = { menu = false; onClose() },
                    )
                    DropdownMenuItem(
                        text = { Text("Delete ticket", color = MaterialTheme.colorScheme.error) },
                        leadingIcon = {
                            Icon(
                                Icons.Filled.DeleteOutline,
                                contentDescription = null,
                                tint = MaterialTheme.colorScheme.error,
                            )
                        },
                        onClick = { menu = false; onDelete() },
                    )
                }
            }
        }
    }
}
