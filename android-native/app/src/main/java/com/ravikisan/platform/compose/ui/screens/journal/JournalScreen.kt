package com.ravikisan.platform.compose.ui.screens.journal

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.Edit
import androidx.compose.material.icons.filled.EditNote
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.data.api.RnApi
import com.ravikisan.platform.compose.data.local.JournalStore
import com.ravikisan.platform.compose.data.local.LocalJournalEntry
import com.ravikisan.platform.compose.data.repository.UserStateSyncClient
import com.ravikisan.platform.compose.data.session.SessionStore
import dagger.hilt.android.lifecycle.HiltViewModel
import dagger.hilt.android.qualifiers.ApplicationContext
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import javax.inject.Inject

@HiltViewModel
class JournalSyncViewModel @Inject constructor(
    @ApplicationContext private val context: android.content.Context,
    private val api: RnApi,
    private val session: SessionStore,
) : ViewModel() {
    private val _entries = MutableStateFlow<List<LocalJournalEntry>>(emptyList())
    val entries: StateFlow<List<LocalJournalEntry>> = _entries.asStateFlow()

    val isSignedIn: Boolean get() = !session.getAccessToken().isNullOrBlank()

    init {
        JournalStore.setActiveUser(session.getUser()?.id)
        val local = JournalStore.all(context)
        _entries.value = local
        viewModelScope.launch {
            UserStateSyncClient.flushPending(context, api, session)
            val (remoteArray, _) = UserStateSyncClient.pullArray(api, session, "journal")
            val remote = JournalStore.decodeAll(remoteArray?.toString())
            if (remote.isEmpty() && local.isEmpty()) return@launch
            val merged = mergeById(local, remote)
            if (merged != local) {
                JournalStore.replaceAll(context, merged)
                _entries.value = JournalStore.all(context)
            }
            if (merged != remote) {
                push(merged)
            }
        }
    }

    fun add(title: String, body: String) {
        JournalStore.setActiveUser(session.getUser()?.id)
        JournalStore.add(context, title, body)
        val next = JournalStore.all(context)
        _entries.value = next
        viewModelScope.launch { push(next) }
    }

    fun update(id: String, title: String, body: String) {
        JournalStore.setActiveUser(session.getUser()?.id)
        JournalStore.update(context, id, title, body)
        val next = JournalStore.all(context)
        _entries.value = next
        viewModelScope.launch { push(next) }
    }

    fun delete(id: String) {
        JournalStore.setActiveUser(session.getUser()?.id)
        JournalStore.delete(context, id)
        val next = JournalStore.all(context)
        _entries.value = next
        viewModelScope.launch { push(next) }
    }

    private suspend fun push(items: List<LocalJournalEntry>) {
        val payload = UserStateSyncClient.parseArray(JournalStore.encodeAll(items)) ?: return
        UserStateSyncClient.pushJson(api, session, "journal", payload, context = context)
    }

    private fun mergeById(
        local: List<LocalJournalEntry>,
        remote: List<LocalJournalEntry>,
    ): List<LocalJournalEntry> {
        val byId = LinkedHashMap<String, LocalJournalEntry>()
        for (item in remote) byId[item.id] = item
        for (item in local) {
            val existing = byId[item.id]
            if (existing == null || item.updatedAt >= existing.updatedAt) {
                byId[item.id] = item
            }
        }
        return byId.values.sortedByDescending { it.createdAt }
    }
}

/**
 * Study Journal — a WORKING private journal synced per account to Cloudflare R2
 * via `/api/user-state/journal` with offline device persistence in [JournalStore].
 */
@Composable
fun JournalScreen(
    onBackToStudyDesk: () -> Unit = {},
    viewModel: JournalSyncViewModel = hiltViewModel(),
) {
    val entries by viewModel.entries.collectAsState()
    var editId by remember { mutableStateOf<String?>(null) }
    var title by remember { mutableStateOf("") }
    var body by remember { mutableStateOf("") }
    var deleteTarget by remember { mutableStateOf<LocalJournalEntry?>(null) }

    val dateFormat = remember { SimpleDateFormat("d MMM yyyy · h:mm a", Locale.ENGLISH) }

    fun save() {
        if (body.isBlank()) return
        val currentEdit = editId
        if (currentEdit == null) {
            viewModel.add(title, body)
        } else {
            viewModel.update(currentEdit, title, body)
        }
        editId = null
        title = ""
        body = ""
    }

    Column(
        Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            Box(
                modifier = Modifier
                    .size(44.dp)
                    .background(MaterialTheme.colorScheme.primary.copy(alpha = 0.12f), RoundedCornerShape(12.dp)),
                contentAlignment = Alignment.Center,
            ) {
                Icon(Icons.Filled.EditNote, contentDescription = null, tint = MaterialTheme.colorScheme.primary)
            }
            Column {
                Text("Study Journal", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                Text(
                    "${entries.size} ${if (entries.size == 1) "entry" else "entries"} · ${if (viewModel.isSignedIn) "synced to your account" else "saved on this device"}",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }

        // ── Compose / edit card ────────────────────────────────────────────
        Card(
            modifier = Modifier.fillMaxWidth(),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        ) {
            Column(Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                if (editId != null) {
                    Text(
                        "Editing entry",
                        style = MaterialTheme.typography.labelMedium,
                        color = MaterialTheme.colorScheme.primary,
                        fontWeight = FontWeight.SemiBold,
                    )
                }
                OutlinedTextField(
                    value = title,
                    onValueChange = { title = it },
                    modifier = Modifier.fillMaxWidth(),
                    placeholder = { Text("Title (optional)") },
                    singleLine = true,
                )
                OutlinedTextField(
                    value = body,
                    onValueChange = { body = it },
                    modifier = Modifier.fillMaxWidth().height(120.dp),
                    placeholder = { Text("What did you study today? What clicked, what didn't…") },
                )
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                    Button(onClick = { save() }, enabled = body.isNotBlank()) {
                        Text(if (editId == null) "Save entry" else "Update entry")
                    }
                    if (editId != null) {
                        TextButton(onClick = {
                            editId = null; title = ""; body = ""
                        }) { Text("Cancel") }
                    }
                }
            }
        }

        // ── Entries ────────────────────────────────────────────────────────
        if (entries.isEmpty()) {
            Card(
                modifier = Modifier.fillMaxWidth(),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.5f)),
            ) {
                Column(Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text("No entries yet", fontWeight = FontWeight.SemiBold)
                    Text(
                        "Write your first study note above — a doubt, a win, a plan. It stays private on this phone.",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }
        } else {
            LazyColumn(
                modifier = Modifier.fillMaxWidth(),
                verticalArrangement = Arrangement.spacedBy(8.dp),
                contentPadding = PaddingValues(bottom = 24.dp),
            ) {
                items(entries, key = { it.id }) { entry ->
                    Card(
                        modifier = Modifier.fillMaxWidth(),
                        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                        onClick = {
                            editId = entry.id
                            title = entry.title
                            body = entry.body
                        },
                    ) {
                        Column(Modifier.padding(horizontal = 14.dp, vertical = 12.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            if (entry.title.isNotBlank()) {
                                Text(entry.title, fontWeight = FontWeight.SemiBold, style = MaterialTheme.typography.bodyLarge)
                            }
                            Text(
                                entry.body,
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                            Row(
                                Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                Text(
                                    dateFormat.format(Date(entry.createdAt)),
                                    style = MaterialTheme.typography.labelSmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                )
                                Row {
                                    IconButton(onClick = {
                                        editId = entry.id
                                        title = entry.title
                                        body = entry.body
                                    }) {
                                        Icon(Icons.Filled.Edit, contentDescription = "Edit entry", Modifier.size(18.dp))
                                    }
                                    IconButton(onClick = { deleteTarget = entry }) {
                                        Icon(
                                            Icons.Filled.Delete,
                                            contentDescription = "Delete entry",
                                            Modifier.size(18.dp),
                                            tint = MaterialTheme.colorScheme.error,
                                        )
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    deleteTarget?.let { target ->
        AlertDialog(
            onDismissRequest = { deleteTarget = null },
            title = { Text("Delete this entry?") },
            text = { Text("This cannot be undone.") },
            confirmButton = {
                TextButton(onClick = {
                    viewModel.delete(target.id)
                    deleteTarget = null
                }) { Text("Delete", color = MaterialTheme.colorScheme.error) }
            },
            dismissButton = { TextButton(onClick = { deleteTarget = null }) { Text("Keep") } },
        )
    }
}
