package com.ravikisan.platform.compose.ui.components.effects

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import com.ravikisan.platform.compose.ui.theme.LocalRnPalette

/*
 * Clean flat Plain White (#FFFFFF) or Plain Black (#000000) backdrop across
 * regular app screens so all content, info, and facts stay crisp and high-contrast,
 * while custom theme colours render only on specific and highlighted areas.
 */

@Composable
fun RnAnimatedBackground(
    modifier: Modifier = Modifier,
    @Suppress("UNUSED_PARAMETER") enabled: Boolean = true,
    content: (@Composable BoxScope.() -> Unit)? = null,
) {
    val palette = LocalRnPalette.current
    Box(modifier = modifier) {
        Canvas(modifier = Modifier.fillMaxSize()) {
            drawRect(
                brush = Brush.linearGradient(
                    colors = palette.canvasGradient,
                    start = Offset.Zero,
                    end = Offset(size.width, size.height),
                ),
            )
        }
        content?.invoke(this)
    }
}
