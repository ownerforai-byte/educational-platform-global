package com.ravikisan.platform.compose.ui.components.common

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Info
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.Popup
import kotlinx.coroutines.delay

@Composable
fun StudyNotice(message: String, dismiss: () -> Unit, retry: (() -> Unit)? = null) {
    LaunchedEffect(message) { delay(if (retry == null) 5500 else 10000); dismiss() }
    Popup(alignment = Alignment.TopCenter, onDismissRequest = dismiss) {
        Surface(modifier = Modifier.statusBarsPadding().padding(14.dp).widthIn(max = 520.dp)
            .semantics { liveRegion = LiveRegionMode.Polite }, shape = RoundedCornerShape(28.dp),
            color = Color(0xFF14252F), contentColor = Color.White, shadowElevation = 6.dp,
            onClick = dismiss) {
            Row(Modifier.padding(horizontal = 16.dp, vertical = 12.dp),
                verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Icon(Icons.Outlined.Info, null, tint = Color(0xFF49C4F0))
                Text(message, Modifier.weight(1f), style = MaterialTheme.typography.bodyMedium)
                if (retry != null) TextButton(onClick = { dismiss(); retry() }) {
                    Text("Retry", color = Color(0xFF80D9FF))
                }
            }
        }
    }
}
