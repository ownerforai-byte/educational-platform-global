package com.ravikisan.platform.compose.ui.components.shell

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.scale
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ravikisan.platform.compose.ui.theme.LocalRnPalette
import com.ravikisan.platform.compose.ui.theme.RnShapes

/**
 * Cold-start opening logo screen displaying the brand mark and
 * "Made by\nRavikishan" attribution before revealing the main shell.
 */
@Composable
fun AppOpeningSplash(
    modifier: Modifier = Modifier,
) {
    val scale = remember { Animatable(0.88f) }
    val alpha = remember { Animatable(0f) }

    LaunchedEffect(Unit) {
        alpha.animateTo(
            targetValue = 1f,
            animationSpec = tween(durationMillis = 360, easing = FastOutSlowInEasing),
        )
        scale.animateTo(
            targetValue = 1f,
            animationSpec = tween(durationMillis = 420, easing = FastOutSlowInEasing),
        )
    }

    val palette = LocalRnPalette.current
    val useRich = palette.themesEnabled
    val fg = if (useRich) Color.White else MaterialTheme.colorScheme.onBackground
    val glassBg = if (useRich) Color.White.copy(alpha = 0.14f) else MaterialTheme.colorScheme.surface.copy(alpha = 0.90f)
    val glassBorder = if (useRich) Color.White.copy(alpha = 0.30f) else MaterialTheme.colorScheme.outline

    Box(
        modifier = modifier
            .fillMaxSize()
            .background(Brush.linearGradient(palette.welcomeGradient))
            .padding(32.dp),
        contentAlignment = Alignment.Center,
    ) {
        Canvas(modifier = Modifier.fillMaxSize()) {
            drawCircle(
                brush = Brush.radialGradient(
                    colors = listOf(fg.copy(alpha = 0.12f), Color.Transparent),
                    center = center,
                    radius = size.minDimension * 0.48f,
                ),
            )
        }
        Column(
            modifier = Modifier
                .scale(scale.value)
                .alpha(alpha.value),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center,
        ) {
            // Opening logo emblem
            Box(
                modifier = Modifier
                    .size(92.dp)
                    .background(
                        color = glassBg,
                        shape = RnShapes.xxl,
                    )
                    .border(
                        width = 1.5.dp,
                        color = glassBorder,
                        shape = RnShapes.xxl,
                    ),
                contentAlignment = Alignment.Center,
            ) {
                Canvas(modifier = Modifier.size(64.dp)) {
                    val stroke = Stroke(width = 3.2f, cap = StrokeCap.Round)
                    drawCircle(
                        color = fg.copy(alpha = 0.28f),
                        radius = size.minDimension * 0.44f,
                        style = stroke,
                    )
                    drawLine(
                        color = fg.copy(alpha = 0.45f),
                        start = Offset(size.width * 0.16f, size.height * 0.84f),
                        end = Offset(size.width * 0.84f, size.height * 0.16f),
                        strokeWidth = 2.5f,
                        cap = StrokeCap.Round,
                    )
                }
                Text(
                    text = "R",
                    style = MaterialTheme.typography.displaySmall,
                    fontWeight = FontWeight.ExtraBold,
                    color = fg,
                )
            }

            Spacer(modifier = Modifier.height(28.dp))

            Text(
                text = "Made by",
                style = MaterialTheme.typography.labelLarge.copy(
                    letterSpacing = 2.sp,
                ),
                fontWeight = FontWeight.Medium,
                color = fg.copy(alpha = 0.80f),
                textAlign = TextAlign.Center,
            )

            Spacer(modifier = Modifier.height(6.dp))

            Text(
                text = "Ravikishan",
                style = MaterialTheme.typography.headlineLarge,
                fontWeight = FontWeight.Bold,
                color = fg,
                textAlign = TextAlign.Center,
            )
        }
    }
}
