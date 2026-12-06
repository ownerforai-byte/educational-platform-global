package com.ravikisan.platform.compose.ui.components.shell

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.ravikisan.platform.compose.core.logic.UniversalClock
import com.ravikisan.platform.compose.ui.theme.RnShapes
import kotlinx.coroutines.delay

/**
 * Small universal clock block for the header: the exact time at the device's
 * place with its zone label ("14:05 NPT"), ticking once a minute. Zone comes
 * from the device (UniversalClock.deviceZone), so it is correct anywhere.
 */
@Composable
fun HeaderClock(modifier: Modifier = Modifier) {
    val zone = remember { UniversalClock.deviceZone() }
    var minuteBucket by remember { mutableLongStateOf(System.currentTimeMillis() / 60_000L) }
    LaunchedEffect(Unit) {
        while (true) {
            delay(60_000L - System.currentTimeMillis() % 60_000L)
            minuteBucket = System.currentTimeMillis() / 60_000L
        }
    }
    val text = remember(minuteBucket, zone) { UniversalClock.format(minuteBucket * 60_000L, zone) }
    val (time, label) = remember(text) {
        val parts = text.split(' ')
        parts.firstOrNull().orEmpty() to parts.drop(1).joinToString(" ")
    }
    Column(
        modifier = modifier
            .background(MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.5f), RoundedCornerShape(8.dp))
            .padding(horizontal = 8.dp, vertical = 3.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Text(
            time,
            style = MaterialTheme.typography.labelMedium,
            fontWeight = FontWeight.Bold,
            color = MaterialTheme.colorScheme.onSurface,
            textAlign = TextAlign.Center,
        )
        Text(
            label,
            style = MaterialTheme.typography.labelSmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
    }
}
