package com.ravikisan.platform.compose.ui.screens.social

import android.content.Intent
import com.ravikisan.platform.compose.ui.components.common.DiscardChangesDialog
import com.ravikisan.platform.compose.ui.components.common.SwitchableTabItem
import com.ravikisan.platform.compose.ui.components.common.SwitchableTabStyle
import com.ravikisan.platform.compose.ui.components.common.SwitchableTabsContainer
import com.ravikisan.platform.compose.ui.components.common.showEditFeedback
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.Send
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.ViewModel
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.lifecycle.repeatOnLifecycle
import com.ravikisan.platform.compose.core.network.FreshTokenResolver
import com.ravikisan.platform.compose.data.api.*
import com.ravikisan.platform.compose.data.session.SessionStore
import dagger.hilt.android.lifecycle.HiltViewModel
import java.text.DateFormat
import java.util.Date
import javax.inject.Inject
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import retrofit2.Response

@HiltViewModel
class ConnectionsModel @Inject constructor(val api: RnApi, private val session: SessionStore) : ViewModel() {
    val account get() = session.getUser()?.id
    suspend fun auth(accountId: String?): String {
        val token = FreshTokenResolver.resolveAsync(session) ?: session.getAccessToken()
        if (token.isNullOrBlank() || accountId == null || accountId != account) throw ConnectionError(401)
        return "Bearer $token"
    }
}

private class ConnectionError(val status: Int) : Exception()
private fun <T> Response<T>.requireResult(): T = if (isSuccessful) body() ?: throw ConnectionError(502)
else throw ConnectionError(code())

@Composable
fun SupportHub(onSignIn: () -> Unit, openPath: (String) -> Unit, onNavigateRoute: (String) -> Unit) {
    var tab by rememberSaveable { mutableStateOf("Overview") }
    var pendingTab by remember { mutableStateOf<String?>(null) }
    var hasDraft by remember { mutableStateOf(false) }
    var busy by remember { mutableStateOf(false) }
    val context = LocalContext.current
    fun choose(next: String) {
        if (busy || next == tab) return
        if (tab == "Contact us" && hasDraft) pendingTab = next else tab = next
    }
    BackHandler(enabled = tab != "Overview") { choose("Overview") }
    pendingTab?.let { next ->
        DiscardChangesDialog({ pendingTab = null }) {
            hasDraft = false
            pendingTab = null
            tab = next
            context.showEditFeedback("Draft discarded")
        }
    }
    Column(Modifier.fillMaxSize()) {
        Text("Help & Support", Modifier.padding(16.dp), style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
        val tabs = listOf("Overview", "Contact us", "My tickets", "More")
        val tabItems = remember {
            listOf(
                SwitchableTabItem(id = "Overview", label = "Overview"),
                SwitchableTabItem(id = "Contact us", label = "Contact us"),
                SwitchableTabItem(id = "My tickets", label = "My tickets"),
                SwitchableTabItem(id = "More", label = "More"),
            )
        }
        SwitchableTabsContainer(
            tabs = tabItems,
            selectedIndex = tabs.indexOf(tab).coerceAtLeast(0),
            onSelectIndex = { idx -> choose(tabs[idx]) },
            style = SwitchableTabStyle.SURFACE_SCROLLABLE,
            canSwitch = { from, to ->
                if (busy || from == to) {
                    false
                } else if (tabs[from] == "Contact us" && hasDraft) {
                    pendingTab = tabs[to]
                    false
                } else {
                    true
                }
            },
            modifier = Modifier.weight(1f).fillMaxWidth(),
        ) { pageIdx ->
            when (tabs[pageIdx]) {
                "Overview" -> SupportOverviewTab(
                    onNavigateRoute = onNavigateRoute,
                    onOpenTickets = { choose("My tickets") },
                )
                "More" -> SupportMoreTab(onNavigateRoute = onNavigateRoute)
                else -> {
                    ConnectionsPanel(
                        tabs[pageIdx], onSignIn, openPath, { tab = it },
                        onTicketState = { dirty, sending -> hasDraft = dirty; busy = sending },
                    )
                }
            }
        }
    }
}

@Composable
fun ConnectionsPanel(
    tab: String, onSignIn: () -> Unit, openPath: (String) -> Unit, select: (String) -> Unit,
    model: ConnectionsModel = hiltViewModel(),
    onTicketState: (Boolean, Boolean) -> Unit = { _, _ -> },
) {
    val account = model.account
    key(account) {
        ConnectionsContent(tab, onSignIn, openPath, select, model, account, onTicketState)
    }
}

@Composable
private fun ConnectionsContent(
    tab: String, onSignIn: () -> Unit, openPath: (String) -> Unit, select: (String) -> Unit,
    model: ConnectionsModel, account: String?,
    onTicketState: (Boolean, Boolean) -> Unit,
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val lifecycle = LocalLifecycleOwner.current.lifecycle
    var list by remember { mutableStateOf<ConnectionList?>(null) }
    var active by rememberSaveable { mutableStateOf<String?>(null) }
    var page by remember { mutableStateOf<Int?>(null) }
    var thread by remember { mutableStateOf<Conversation?>(null) }
    var error by remember { mutableStateOf<Int?>(null) }
    var sending by remember { mutableStateOf(false) }
    var refresh by remember { mutableIntStateOf(0) }
    var search by remember(tab) { mutableStateOf("") }
    var code by remember { mutableStateOf("") }
    var sent by remember { mutableStateOf(false) }
    var title by rememberSaveable(account, tab) { mutableStateOf("") }
    var body by rememberSaveable(account, tab) { mutableStateOf("") }
    var composing by rememberSaveable(account) { mutableStateOf(false) }
    val retryEpoch by com.ravikisan.platform.compose.core.error.AppErrorBus.retryEpoch.collectAsState()
    val connection by com.ravikisan.platform.compose.core.network.LiveConnectionObserver.state.collectAsState()
    SideEffect { onTicketState(composing, sending) }
    var confirm by remember { mutableStateOf<ConnectionAction?>(null) }
    val tickets = tab == "My tickets" || tab == "Contact us"
    val room = list?.items?.find { it.id == active && (tab == "Chats" || tab == "My tickets") }
    fun open(id: String?) {
        active = id
        thread = null
        page = null
        error = null
        refresh++
    }
    suspend fun attempt(submission: Boolean = false, work: suspend () -> Unit) {
        try {
            work()
            error = null
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            error = (e as? ConnectionError)?.status ?: 503
            if (submission) context.showEditFeedback(when {
                tab == "Contact us" -> "Ticket submission failed. Your draft is still here."
                active != null -> "Could not confirm the change. Refresh and retry."
                else -> "Could not update your connections."
            })
            if (error == 401 || error == 404 && active != null) {
                list = null
                active = null
                page = null
                thread = null
            }
        }
    }
    fun change(action: ConnectionAction, done: () -> Unit = {}) {
        if (sending) return
        sending = true
        scope.launch {
            try {
                attempt(submission = true) {
                    // A delete on an open ticket must close it first: the server
                    // only accepts delete once the thread is closed.
                    if (action.action == "delete" && action.id != null) {
                        val open = list?.items?.firstOrNull { it.id == action.id }?.state != "closed"
                        if (open) {
                            model.api.changeConnection(
                                model.auth(account),
                                ConnectionAction("close", action.id),
                            ).requireResult()
                        }
                    }
                    val result = model.api.changeConnection(model.auth(account), action).requireResult()
                    done()
                    if (result.forwarded == false) context.showEditFeedback("Saved in My tickets. Email delivery failed.")
                    when (action.action) {
                        "send" -> { page = null; refresh++ }
                        "ticket" -> {
                            if (result.forwarded != false) context.showEditFeedback("Ticket submitted")
                            select("My tickets")
                            open(result.id)
                        }
                        "delete" -> {
                            context.showEditFeedback("Ticket deleted")
                            open(null)
                            refresh++
                        }
                        "block", "close" -> open(null)
                        else -> refresh++
                    }
                }
            } finally { sending = false }
        }
    }
    if (composing && tab == "Contact us") {
        TicketSheet(title, body, { title = it }, { body = it }, sending, connection.isOnline,
            dismiss = { composing = false; title = ""; body = "" },
            submit = { action ->
                change(action) { composing = false; title = ""; body = "" }
            })
    }
    LaunchedEffect(tab, active, refresh, page, lifecycle, connection.isOnline, retryEpoch) {
        if (!connection.isOnline) return@LaunchedEffect
        if (active != null && (tab == "Friends" || tab == "Contact us")) {
            open(null)
            return@LaunchedEffect
        }
        if (tab == "Contact us") {
            error = null
            return@LaunchedEffect
        }
        lifecycle.repeatOnLifecycle(Lifecycle.State.RESUMED) {
            while (account != null) {
                val id = active
                attempt {
                    val auth = model.auth(account)
                    if (id == null || list?.items?.any { it.id == id } != true) {
                        list = model.api.connections(auth).requireResult()
                        if (id != null && list?.items?.none { it.id == id } == true) open(null)
                    }
                    if (id != null && id == active) {
                        val since = thread?.takeIf { page == null && it.page == it.latest }?.updated
                        val response = model.api.conversation(auth, id, since, page)
                        if (response.code() != 204 && active == id) thread = response.requireResult()
                    }
                }
                delay(if (id != null && page == null) 6000L else 30000L)
            }
        }
    }
    BackHandler(search.isNotEmpty() && active == null) { search = "" }
    BackHandler(active != null) { if (!sending) open(null) }
    Column(Modifier.fillMaxSize().imePadding().padding(horizontal = 16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        if (sending || tab != "Contact us" && connection.isOnline && list == null && error == null && account != null) LinearProgressIndicator(Modifier.fillMaxWidth())
        if (account == null || error == 401) {
            Text("Sign in to access your private conversations.", Modifier.padding(top = 24.dp))
            Button(onClick = onSignIn) { Text("Sign in") }
            if (tickets) LazyColumn { item { SupportContact() } }
            return@Column
        }
        error?.let {
            Text(when (it) {
                404 -> "Code or conversation unavailable."
                409 -> if (tab == "Friends") "Check existing requests and friends before adding this code." else "Refresh before trying again."
                429 -> "Too many requests. Try again later."
                400 -> "Check your code or message and try again."
                else -> "Couldn’t sync. Check your connection and retry."
            }, color = MaterialTheme.colorScheme.error)
            TextButton(onClick = { refresh++ }) { Text("Refresh") }
        }
        if (room != null) {
            key(room.id) {
                ChatPane(room, thread, sending, { open(null) }, { page = it; thread = null },
                    { confirm = ConnectionAction(if (room.ticket) "close" else "block", room.id) },
                    { action, done -> change(action, done) })
            }
        } else LazyColumn(verticalArrangement = Arrangement.spacedBy(10.dp), contentPadding = PaddingValues(vertical = 12.dp)) {
            if (tab == "Contact us") {
                item {
                    SupportContact()
                    Button(onClick = { composing = true }, modifier = Modifier.fillMaxWidth().padding(top = 16.dp)) {
                        Icon(Icons.Default.Add, null)
                        Text("New ticket")
                    }
                }
            } else {
                if (tab == "Friends") {
                    item {
                        Row(
                            Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Box(Modifier.size(8.dp).clip(CircleShape).background(Color(0xFF10B981)))
                            Spacer(Modifier.width(8.dp))
                            Text("Online Friends", Modifier.weight(1f), style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                            TextButton(onClick = { select("Search") }) {
                                Text("Find Students", fontWeight = FontWeight.SemiBold)
                            }
                        }
                        Surface(
                            shape = RoundedCornerShape(16.dp),
                            color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.55f),
                            modifier = Modifier.fillMaxWidth(),
                        ) {
                            Row(
                                Modifier.fillMaxWidth().padding(horizontal = 14.dp, vertical = 12.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(10.dp),
                            ) {
                                Icon(Icons.Default.Groups, null, tint = MaterialTheme.colorScheme.onSurfaceVariant)
                                Text("No one online right now", Modifier.weight(1f), style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                Text(
                                    "Invite friends ›",
                                    color = MaterialTheme.colorScheme.primary,
                                    fontWeight = FontWeight.SemiBold,
                                    modifier = Modifier.clickable {
                                        val inviteText = list?.code?.let {
                                            "Study with me in Verner! Open Community → Friends and enter $it"
                                        } ?: "Study with me in Verner!"
                                        val intent = Intent(Intent.ACTION_SEND).setType("text/plain")
                                            .putExtra(Intent.EXTRA_TEXT, inviteText)
                                        context.startActivity(Intent.createChooser(intent, "Invite friends"))
                                    },
                                )
                            }
                        }
                    }
                    item {
                        Row(
                            Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Text("Recent Friend Activity", Modifier.weight(1f), style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                            TextButton(onClick = { select("Posts") }) { Text("See all") }
                        }
                    }
                    item {
                        Card(shape = RoundedCornerShape(22.dp), colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.primary)) {
                            Column(Modifier.fillMaxWidth().padding(16.dp)) {
                                Text("Your study code", style = MaterialTheme.typography.labelLarge, fontWeight = FontWeight.Bold)
                                list?.code?.let { invite ->
                                    Row(verticalAlignment = Alignment.CenterVertically) {
                                        Text(invite.chunked(4).joinToString(" "), Modifier.weight(1f), style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                                        IconButton(onClick = {
                                            context.getSystemService(android.content.ClipboardManager::class.java)
                                                .setPrimaryClip(android.content.ClipData.newPlainText("Verner study code", invite))
                                        }) { Icon(Icons.Default.ContentCopy, "Copy code") }
                                        IconButton(onClick = {
                                            val intent = Intent(Intent.ACTION_SEND).setType("text/plain")
                                                .putExtra(Intent.EXTRA_TEXT, "Study with me in Verner! Open Community → Friends and enter $invite")
                                            context.startActivity(Intent.createChooser(intent, "Share study code"))
                                        }) { Icon(Icons.Default.Share, "Share code") }
                                    }
                                }
                                Text("Share only with classmates you trust. Both people must agree before chatting.", style = MaterialTheme.typography.bodySmall)
                            }
                        }
                    }
                    item {
                        val own = code == list?.code
                        val valid = code.matches(Regex("[A-F0-9]{12}"))
                        OutlinedTextField(code, {
                            code = normalizeStudyCode(it)
                            sent = false
                            error = null
                        }, Modifier.fillMaxWidth(), shape = RoundedCornerShape(18.dp),
                            singleLine = true, label = { Text("Friend’s study code") },
                            isError = own || code.isNotEmpty() && !valid,
                            supportingText = { Text(when {
                                sent -> "Request sent. You can chat once they accept."
                                own -> "This is your own code."
                                else -> "Paste the invitation or enter 12 characters (0–9, A–F)."
                            }) },
                            trailingIcon = { TextButton(enabled = !sending && valid && !own && list != null, onClick = {
                                change(ConnectionAction("invite", code = code)) { code = ""; sent = true; search = "" }
                            }) { Text("Add") } })
                    }
                } else item {
                    if (tickets) Button(onClick = { composing = true; select("Contact us") }) { Text("+  New ticket") }
                    else Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Surface(
                            shape = RoundedCornerShape(16.dp),
                            color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.55f),
                            modifier = Modifier.fillMaxWidth(),
                        ) {
                            Row(
                                Modifier.fillMaxWidth().padding(horizontal = 14.dp, vertical = 12.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(10.dp),
                            ) {
                                Icon(Icons.Default.Groups, null, tint = MaterialTheme.colorScheme.onSurfaceVariant)
                                Text("No one online right now", Modifier.weight(1f), style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                Text(
                                    "Invite friends ›",
                                    color = MaterialTheme.colorScheme.primary,
                                    fontWeight = FontWeight.SemiBold,
                                    modifier = Modifier.clickable {
                                        val inviteText = list?.code?.let {
                                            "Study with me in Verner! Open Community → Friends and enter $it"
                                        } ?: "Study with me in Verner!"
                                        val intent = Intent(Intent.ACTION_SEND).setType("text/plain")
                                            .putExtra(Intent.EXTRA_TEXT, inviteText)
                                        context.startActivity(Intent.createChooser(intent, "Invite friends"))
                                    },
                                )
                            }
                        }
                        OutlinedCard(onClick = { select("Groups") }, modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(18.dp)) {
                            ListItem(
                                headlineContent = { Text("Groups", fontWeight = FontWeight.Bold) },
                                supportingContent = { Text("Find study groups for your class") },
                                leadingContent = {
                                    Box(
                                        Modifier.size(40.dp).clip(RoundedCornerShape(12.dp)).background(MaterialTheme.colorScheme.primaryContainer),
                                        contentAlignment = Alignment.Center,
                                    ) {
                                        Icon(Icons.Default.Groups, null, tint = MaterialTheme.colorScheme.primary)
                                    }
                                },
                                trailingContent = { Text("›", style = MaterialTheme.typography.titleLarge) },
                            )
                        }
                        OutlinedCard(onClick = { openPath("/ai/community/chat") }, modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(18.dp)) {
                            ListItem(colors = ListItemDefaults.colors(containerColor = MaterialTheme.colorScheme.primaryContainer),
                                headlineContent = { Text("Study lounge", fontWeight = FontWeight.Bold) }, supportingContent = { Text("Public discussion · visible to everyone") },
                                leadingContent = { Icon(Icons.Default.Groups, null) })
                        }
                    }
                }
                item {
                    OutlinedTextField(search, { search = it }, Modifier.fillMaxWidth(), singleLine = true,
                        shape = RoundedCornerShape(28.dp),
                        leadingIcon = { Icon(Icons.Default.Search, null) },
                        placeholder = { Text(if (tab == "Chats") "Search conversations" else "Search " + tab.lowercase()) })
                }
                val filtered = list?.items?.filter {
                    it.ticket == tickets && (tab != "Chats" || it.state == "friends") &&
                        (it.title + " " + it.student).contains(search.trim(), true)
                }.orEmpty()
                if (filtered.isEmpty() && list != null) item {
                    OutlinedCard(Modifier.fillMaxWidth(), shape = RoundedCornerShape(20.dp)) {
                        Column(
                            Modifier.fillMaxWidth().padding(24.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(8.dp),
                        ) {
                            Icon(
                                if (tickets) Icons.Default.Help else Icons.Default.Groups,
                                null,
                                Modifier.size(48.dp),
                                tint = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                            Text(when {
                                search.isNotBlank() -> "No matches"
                                tickets -> "No tickets yet"
                                tab == "Chats" -> "No conversations yet"
                                else -> "No friends followed yet"
                            }, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                            if (search.isBlank() && !tickets) {
                                Text(
                                    if (tab == "Chats") "Connect with fellow students to start learning together!"
                                    else "Follow classmates to see their quiz scores, streak milestones, and study progress here!",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                )
                                Spacer(Modifier.height(4.dp))
                                Button(
                                    onClick = { select("Search") },
                                    shape = RoundedCornerShape(14.dp),
                                ) {
                                    Text(if (tab == "Chats") "Find Students" else "Find Classmates")
                                }
                            }
                        }
                    }
                }
                items(filtered, key = { it.id }) { entry ->
                    if (entry.ticket) {
                        TicketRow(
                            entry = entry,
                            busy = sending,
                            onView = { open(entry.id) },
                            onClose = { confirm = ConnectionAction("close", entry.id) },
                            onDelete = { confirm = ConnectionAction("delete", entry.id) },
                        )
                    } else {
                        OutlinedCard(Modifier.fillMaxWidth(), shape = RoundedCornerShape(18.dp)) {
                            Column(Modifier.fillMaxWidth().padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                    Surface(shape = RoundedCornerShape(14.dp), color = MaterialTheme.colorScheme.primaryContainer) {
                                        Box(Modifier.size(40.dp), contentAlignment = Alignment.Center) {
                                            Text(entry.title.take(1).uppercase(), fontWeight = FontWeight.Bold)
                                        }
                                    }
                                    Text(entry.title, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                                }
                                Text(when {
                                    entry.state == "pending" -> if (entry.incoming) "Friend request" else "Request sent"
                                    entry.started -> "Last message · " + stamp(entry.updated)
                                    else -> "Ready to study together"
                                }, style = MaterialTheme.typography.bodySmall)
                                Row {
                                    if (entry.state == "pending") {
                                        if (entry.incoming) TextButton(onClick = { change(ConnectionAction("accept", entry.id)) }) { Text("Accept") }
                                        TextButton(onClick = { change(ConnectionAction("decline", entry.id)) }) { Text(if (entry.incoming) "Decline" else "Cancel") }
                                        if (entry.incoming) TextButton(onClick = { confirm = ConnectionAction("block", entry.id) }) { Text("Block") }
                                    } else TextButton(onClick = {
                                        if (!tickets) select("Chats")
                                        open(entry.id)
                                    }) { Text("Message") }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
    confirm?.let { action ->
        val deleting = action.action == "delete"
        val blocking = action.action == "block"
        AlertDialog(
            onDismissRequest = { confirm = null },
            icon = {
                Icon(
                    when {
                        deleting -> Icons.Filled.DeleteOutline
                        blocking -> Icons.Filled.Block
                        else -> Icons.Filled.Lock
                    },
                    contentDescription = null,
                )
            },
            title = {
                Text(
                    when {
                        deleting -> "Delete ticket?"
                        blocking -> "Block this student?"
                        else -> "Close this ticket?"
                    }
                )
            },
            text = {
                Text(
                    when {
                        deleting ->
                            "This closes the ticket and then permanently removes it, " +
                                "including every reply and the attachments sent to support. " +
                                "This cannot be undone."
                        blocking ->
                            "Neither of you will be able to message or invite the other again."
                        else ->
                            "You can still read the conversation after closing it, " +
                                "and you can delete it later."
                    }
                )
            },
            confirmButton = {
                TextButton(
                    onClick = { confirm = null; change(action) },
                    colors = if (deleting) {
                        ButtonDefaults.textButtonColors(contentColor = MaterialTheme.colorScheme.error)
                    } else {
                        ButtonDefaults.textButtonColors()
                    },
                ) { Text(if (deleting) "Delete" else "Confirm") }
            },
            dismissButton = { TextButton(onClick = { confirm = null }) { Text("Cancel") } },
        )
    }
}

internal fun stamp(time: Long) = DateFormat.getDateTimeInstance(DateFormat.SHORT, DateFormat.SHORT).format(Date(time))

@Composable
private fun ColumnScope.ChatPane(
    room: Connection, thread: Conversation?, busy: Boolean, back: () -> Unit,
    go: (Int?) -> Unit, confirm: () -> Unit, send: (ConnectionAction, () -> Unit) -> Unit,
) {
    var draft by rememberSaveable(room.id) { mutableStateOf("") }
    var challenge by rememberSaveable(room.id) { mutableStateOf(false) }
    var discard by remember { mutableStateOf(false) }
    val leave = { if (!busy) { if (draft.isBlank()) back() else discard = true } }
    BackHandler { leave() }
    if (discard) DiscardChangesDialog({ discard = false }, back)
    Row(
        modifier = Modifier.fillMaxWidth().heightIn(min = 56.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(4.dp),
    ) {
        IconButton(onClick = leave, enabled = !busy) {
            Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back")
        }
        Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text(
                room.title,
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.Bold,
                maxLines = 2,
                overflow = TextOverflow.Ellipsis,
            )
            if (room.ticket) {
                val closed = thread?.state == "closed"
                Text(
                    buildString {
                        if (room.number > 0) append("#${room.number} · ")
                        append(if (closed) "Closed" else "Open")
                    },
                    fontSize = 11.5.sp,
                    fontWeight = FontWeight.SemiBold,
                    color = if (closed) Color(0xFF6D28D9) else Color(0xFF0B7F54),
                )
            }
        }
        if (thread?.state != "closed") {
            IconButton(onClick = confirm, enabled = !busy) {
                Icon(
                    if (room.ticket) Icons.Filled.Lock else Icons.Filled.Block,
                    contentDescription = if (room.ticket) "Close ticket" else "Block student",
                )
            }
        }
    }
    if (thread == null) {
        LinearProgressIndicator(Modifier.fillMaxWidth())
        return
    }
    if (thread.latest > 0) Row {
        if (thread.page > 0) TextButton(onClick = { go(thread.page - 1) }) { Text("Older") }
        if (thread.page < thread.latest) TextButton(onClick = { go(if (thread.page + 1 == thread.latest) null else thread.page + 1) }) { Text("Newer") }
    }
    LazyColumn(Modifier.fillMaxWidth().weight(1f), reverseLayout = true, verticalArrangement = Arrangement.spacedBy(8.dp)) {
        items(thread.messages.asReversed()) { message ->
            Box(Modifier.fillMaxWidth(), contentAlignment = if (message.mine) Alignment.CenterEnd else Alignment.CenterStart) {
                Surface(
                    shape = RoundedCornerShape(18.dp, 18.dp, if (message.mine) 4.dp else 18.dp, if (message.mine) 18.dp else 4.dp),
                    color = if (message.mine) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.surfaceVariant,
                ) {
                    Column(Modifier.widthIn(max = 280.dp).padding(12.dp)) {
                        if (message.challenge) Text("Revision challenge", fontWeight = FontWeight.Bold)
                        Text(message.text)
                        Text(stamp(message.at), style = MaterialTheme.typography.labelSmall, color = LocalContentColor.current.copy(alpha = 0.85f))
                        if (message.challenge && !message.mine) TextButton(onClick = { draft = "My answer: "; challenge = false }, enabled = draft.isBlank()) { Text("Answer") }
                    }
                }
            }
        }
        if (thread.messages.isEmpty()) item { Text(if (room.ticket) "No replies yet." else "Start with a question or set a revision challenge.") }
    }
    if (thread.state == "closed") Text("Ticket closed")
    else if (thread.page == thread.latest) {
        if (!room.ticket) FilterChip(selected = challenge, onClick = { challenge = !challenge }, label = { Text("Revision challenge") })
        OutlinedTextField(draft, { draft = it.take(2000) }, Modifier.fillMaxWidth().padding(bottom = 8.dp), enabled = !busy, maxLines = 4, shape = RoundedCornerShape(22.dp),
            placeholder = { Text(if (challenge) "Ask a practice question" else "Message") },
            trailingIcon = { IconButton(enabled = !busy && draft.isNotBlank(), onClick = {
                send(ConnectionAction("send", room.id, text = draft.trim(), challenge = challenge)) { draft = ""; challenge = false }
            }) { Icon(Icons.AutoMirrored.Filled.Send, "Send") } })
    }
}

internal fun normalizeStudyCode(input: String): String {
    val text = input.trim().uppercase()
    val invitation = Regex("""(?:^|[^A-Z0-9])([0-9A-F]{12})(?![A-Z0-9])""").findAll(text).singleOrNull()
    return invitation?.groupValues?.get(1) ?: text.filterNot { it.isWhitespace() || it == '-' }.take(13)
}
