package com.ravikisan.platform.compose.ui.screens.aiquiz

import androidx.compose.animation.core.*
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Close
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp

@Composable
fun QuizGenerating(subject: String, total: Int, ready: Int, onClose: () -> Unit, flashcards: Boolean = false) {
    val blue = Color(0xFF0B7095)
    val noun = if (flashcards) "card" else "question"
    val transition = rememberInfiniteTransition(label = "Preparing study set")
    val opacity by transition.animateFloat(.08f, .19f, infiniteRepeatable(tween(900), RepeatMode.Reverse), label = "Pulse")
    Column(Modifier.fillMaxSize().background(MaterialTheme.colorScheme.background)) {
        Row(Modifier.fillMaxWidth().background(blue).statusBarsPadding().padding(vertical = 5.dp),
            verticalAlignment = Alignment.CenterVertically) {
            IconButton(onClick = onClose) { Icon(Icons.Filled.Close, "Cancel generation", tint = Color.White) }
            Box(Modifier.weight(1f), contentAlignment = Alignment.Center) {
                Text(if (flashcards) "$subject Flashcards" else "$subject Quiz", color = Color.White,
                    fontWeight = FontWeight.Bold, style = MaterialTheme.typography.titleMedium)
            }
            Spacer(Modifier.width(48.dp))
        }
        LazyColumn(Modifier.fillMaxWidth(), contentPadding = PaddingValues(16.dp),
            horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(12.dp)) {
            item {
                Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(9.dp)) {
                    Icon(Icons.Filled.AutoAwesome, null, Modifier.padding(vertical = 8.dp).size(64.dp)
                        .background(blue, RoundedCornerShape(18.dp)).padding(17.dp), tint = Color.White)
                    Text(if (flashcards) "Generating your flashcards…" else "Generating your quiz…",
                        style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                    Text("Preparing questions and answers with AI", style = MaterialTheme.typography.bodySmall)
                    Text(if (ready >= total) "Checking answers…" else "Generating $noun ${ready + 1} of $total…",
                        Modifier.semantics { liveRegion = LiveRegionMode.Polite },
                        color = MaterialTheme.colorScheme.primary, style = MaterialTheme.typography.labelLarge)
                }
            }
            items(total.coerceIn(1, 3)) { index ->
                Surface(Modifier.fillMaxWidth(), shape = RoundedCornerShape(14.dp),
                    border = BorderStroke(1.dp, blue.copy(alpha = .22f))) {
                    Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(9.dp)) {
                        val tint = MaterialTheme.colorScheme.primary.copy(alpha = opacity)
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Box(Modifier.size(16.dp).background(tint, RoundedCornerShape(4.dp)))
                            Box(Modifier.width(100.dp).height(12.dp).background(tint, RoundedCornerShape(8.dp)))
                        }
                        for (width in listOf(1f, .96f, .88f, 1f, .72f, .91f, .54f + index * .05f)) {
                            Box(Modifier.fillMaxWidth(width).height(10.dp).background(tint, RoundedCornerShape(8.dp)))
                        }
                    }
                }
            }
        }
    }
}
