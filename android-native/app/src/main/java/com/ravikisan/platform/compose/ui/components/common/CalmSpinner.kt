package com.ravikisan.platform.compose.ui.components.common

import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.size
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

/**
 * A calmer loading spinner: the default CircularProgressIndicator rotates
 * non-stop at a fixed fast speed with no way to slow it, so this draws a
 * quarter-arc ring turning once every [periodMs] milliseconds instead.
 */
@Composable
fun CalmSpinner(
    modifier: Modifier = Modifier,
    size: Dp = 20.dp,
    strokeWidth: Dp = 2.dp,
    color: Color = MaterialTheme.colorScheme.onPrimary,
    contentDescription: String = "Loading",
    periodMs: Int = 2_400,
) {
    val transition = rememberInfiniteTransition(label = "calmSpinner")
    val rotation by transition.animateFloat(
        initialValue = 0f,
        targetValue = 360f,
        animationSpec = infiniteRepeatable(
            animation = tween(periodMs, easing = LinearEasing),
            repeatMode = RepeatMode.Restart,
        ),
        label = "calmSpinnerRotation",
    )
    Canvas(
        modifier = modifier
            .size(size)
            .semantics { this.contentDescription = contentDescription },
    ) {
        val stroke = Stroke(width = strokeWidth.toPx(), cap = StrokeCap.Round)
        drawArc(
            color = color,
            startAngle = rotation,
            sweepAngle = 90f,
            useCenter = false,
            topLeft = Offset(stroke.width / 2f, stroke.width / 2f),
            size = Size(this.size.width - stroke.width, this.size.height - stroke.width),
            style = stroke,
        )
        drawArc(
            color = color.copy(alpha = 0.25f),
            startAngle = rotation + 90f,
            sweepAngle = 270f,
            useCenter = false,
            topLeft = Offset(stroke.width / 2f, stroke.width / 2f),
            size = Size(this.size.width - stroke.width, this.size.height - stroke.width),
            style = stroke,
        )
    }
}
