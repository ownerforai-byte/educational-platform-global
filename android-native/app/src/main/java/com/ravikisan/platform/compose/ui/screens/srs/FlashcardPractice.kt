package com.ravikisan.platform.compose.ui.screens.srs

import android.content.Intent
import androidx.compose.foundation.*
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.ravikisan.platform.compose.core.logic.sm2
import com.ravikisan.platform.compose.ui.components.reader.MathText
import com.ravikisan.platform.compose.ui.theme.RnFlipCard
import java.time.LocalDate

private val Ocean = Color(0xFF197FA8)
val ReviewMode.label get() = when (this) {
    ReviewMode.DUE -> "Scheduled review"
    ReviewMode.FREE -> "Free practice"
    ReviewMode.CRAM -> "Cram hard cards"
}

@Composable
fun PracticeActions(hasDue: Boolean, dueOnly: Boolean, hardCount: Int, onToggle: () -> Unit,
                    onReview: () -> Unit, onCram: () -> Unit) {
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Button(onClick = onReview, modifier = Modifier.fillMaxWidth().heightIn(min = 50.dp),
            shape = RoundedCornerShape(14.dp), colors = ButtonDefaults.buttonColors(containerColor = Ocean)) {
            Text(if (hasDue) "Review due cards" else "Review due cards · 0")
        }
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            OutlinedButton(onClick = onToggle, modifier = Modifier.weight(1f), contentPadding = PaddingValues(6.dp)) {
                Text(if (dueOnly) "Show all decks" else "Due decks only", textAlign = TextAlign.Center)
            }
            OutlinedButton(onClick = onCram, modifier = Modifier.weight(1f), contentPadding = PaddingValues(6.dp)) {
                Text(if (hardCount > 0) "Cram hard cards ($hardCount)" else "Cram hard cards", textAlign = TextAlign.Center)
            }
        }
    }
}

@Composable
fun CaughtUp(onShowAll: () -> Unit) {
    Column(Modifier.fillMaxWidth().padding(vertical = 72.dp), horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Icon(Icons.Rounded.CheckCircle, null, Modifier.size(62.dp), tint = Color(0xFF11AD87))
        Text("No cards due today!", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
        Text("All decks are completely caught up.", textAlign = TextAlign.Center)
        OutlinedButton(onClick = onShowAll) { Text("View all decks") }
    }
}

@Composable
fun FlashcardCardManager(deck: FlashcardDeck, onAdd: () -> Unit, onDelete: (String) -> Unit, onClose: () -> Unit) {
    var deleting by remember { mutableStateOf<String?>(null) }
    Surface(Modifier.fillMaxSize()) {
        LazyColumn(contentPadding = PaddingValues(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            item {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Button(onClick = onAdd) { Text("Add card") }
                    if (deck.cards.isNotEmpty()) TextButton(onClick = onClose) { Text("Back to practice") }
                }
                if (deck.cards.isEmpty()) Text("Add a question and answer to start practicing.")
            }
            items(deck.cards, key = { it.id }) { card ->
                OutlinedCard(Modifier.fillMaxWidth()) {
                    Column(Modifier.padding(14.dp)) {
                        Text(card.front, fontWeight = FontWeight.Bold)
                        Text(card.back)
                        TextButton(onClick = { deleting = card.id }) { Text("Delete card") }
                    }
                }
            }
        }
    }
    deleting?.let { id ->
        AlertDialog(onDismissRequest = { deleting = null }, title = { Text("Delete this card?") },
            confirmButton = { TextButton(onClick = { deleting = null; onDelete(id) }) { Text("Delete") } },
            dismissButton = { TextButton(onClick = { deleting = null }) { Text("Cancel") } })
    }
}

@Composable
fun FlashcardPractice(state: SrsUiState, session: FlashcardSession, today: LocalDate,
                      onFlip: () -> Unit, onGrade: (Int) -> Unit, onRestart: () -> Unit, onDone: () -> Unit) {
    val scheduled = session.mode == ReviewMode.DUE
    val mode = if (scheduled) "Scheduled review" else "${session.mode.label} · SM-2 schedule unchanged"
    val context = LocalContext.current
    if (session.complete) {
        val title = state.activeDeck?.title ?: "your decks"
        val summary = "You practiced ${session.cards.size} cards in $title. ${session.missed} missed and re-queued."
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(20.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp, Alignment.CenterVertically),
            horizontalAlignment = Alignment.CenterHorizontally) {
            Icon(Icons.Rounded.Refresh, null, Modifier.size(68.dp).background(Ocean.copy(alpha = .12f), RoundedCornerShape(50)).padding(15.dp), tint = Ocean)
            Text("Practice complete!", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
            Text(mode, textAlign = TextAlign.Center, color = MaterialTheme.colorScheme.primary)
            Text(summary, textAlign = TextAlign.Center)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedButton(onClick = onRestart) { Text("Practice again") }
                OutlinedButton(onClick = {
                    val send = Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, summary)
                    context.startActivity(Intent.createChooser(send, "Share practice"))
                }) { Text("Share") }
            }
            Button(onClick = onDone) { Text("Done") }
        }
        return
    }
    val card = session.current ?: return
    val shown = state.activeDeckRevealed
    val index = session.total - session.remaining + 1
    Column(Modifier.fillMaxSize().padding(14.dp), horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Text(mode, Modifier.fillMaxWidth().background(Ocean.copy(alpha = .1f), RoundedCornerShape(12.dp)).padding(8.dp),
            textAlign = TextAlign.Center, style = MaterialTheme.typography.labelMedium)
        Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
            Text("${session.remaining} remaining", Modifier.weight(1f), style = MaterialTheme.typography.labelLarge)
            if (session.retry) Text("Reviewing again", Modifier.padding(end = 8.dp), color = MaterialTheme.colorScheme.error, style = MaterialTheme.typography.labelSmall)
            Text("$index of ${session.total}", style = MaterialTheme.typography.labelLarge)
        }
        LinearProgressIndicator(progress = { index.toFloat() / session.total }, modifier = Modifier.fillMaxWidth(), color = Ocean)
        key(card.id, index) {
            Box(Modifier.weight(1f).fillMaxWidth().verticalScroll(rememberScrollState()), contentAlignment = Alignment.Center) {
                RnFlipCard(flipped = shown, onClick = onFlip, modifier = Modifier.fillMaxWidth().pointerInput(shown) {
                    if (!shown) return@pointerInput
                    var distance = 0f
                    detectHorizontalDragGestures(onDragStart = { distance = 0f }, onDragEnd = {
                        if (distance > 64.dp.toPx()) onGrade(4)
                        if (distance < -64.dp.toPx()) onGrade(1)
                    }) { _, delta -> distance += delta }
                }, front = { CardFace(card.front, false) }, back = { CardFace(card.back, true) })
            }
        }
        Text(if (shown) "How well did you know this?\nSwipe right for Good or left for Again" else "Tap the card to reveal the answer",
            textAlign = TextAlign.Center, style = MaterialTheme.typography.labelMedium)
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            listOf(1 to "Again", 3 to "Hard", 4 to "Good", 5 to "Easy").forEach { (grade, label) ->
                val color = when (grade) {
                    1 -> Color(0xFFCD3542)
                    3 -> Color(0xFFAC6000)
                    4 -> Ocean
                    else -> Color(0xFF07825F)
                }
                val hint = when {
                    grade == 1 -> "Retry"
                    !scheduled || session.retry -> "Done"
                    else -> "${sm2(state.reviewSnapshot[card.id], grade, today.toString()).interval}d"
                }
                Button(onClick = { onGrade(grade) }, enabled = shown, modifier = Modifier.weight(1f).heightIn(min = 56.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = color, contentColor = Color.White,
                        disabledContainerColor = color.copy(alpha = .2f), disabledContentColor = MaterialTheme.colorScheme.onSurfaceVariant),
                    shape = RoundedCornerShape(13.dp), contentPadding = PaddingValues(2.dp)) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Text(label, style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold)
                        Text(hint, style = MaterialTheme.typography.labelSmall)
                    }
                }
            }
        }
    }
}

@Composable
private fun CardFace(body: String, answer: Boolean) {
    val ink = if (answer) Color.White else MaterialTheme.colorScheme.onSurface
    Surface(Modifier.fillMaxWidth().heightIn(min = 210.dp), shape = RoundedCornerShape(20.dp),
        color = if (answer) Ocean else MaterialTheme.colorScheme.surface, shadowElevation = 3.dp,
        border = BorderStroke(1.dp, Ocean.copy(alpha = .25f))) {
        Column(Modifier.padding(22.dp), horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(16.dp, Alignment.CenterVertically)) {
            Text(if (answer) "ANSWER" else "QUESTION", style = MaterialTheme.typography.labelSmall, color = ink)
            MathText(text = body, style = MaterialTheme.typography.titleMedium, color = ink)
            Text("Tap to flip", color = ink.copy(alpha = .75f), style = MaterialTheme.typography.labelSmall)
        }
    }
}
