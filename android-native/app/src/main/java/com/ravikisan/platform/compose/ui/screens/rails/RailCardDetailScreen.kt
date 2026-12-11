package com.ravikisan.platform.compose.ui.screens.rails

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.ui.screens.ai.isGuardedSvg
import com.ravikisan.platform.compose.core.design.RnDesign
import com.ravikisan.platform.compose.ui.theme.subjectVisual
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

/**
 * The FULL rail card — every section, every drawing, nothing clipped.
 *
 * The home rail streams PREVIEWS (`SubjectRailsSection` renders the first
 * `CARD_PREVIEW_ROWS` rows and clamps each row to a few lines so the stream
 * keeps moving). The corpus cards are much longer — 10 to 24 rows — so before
 * this screen a reader could never see the whole note inside the app: the tail
 * of the card was simply not rendered anywhere.
 *
 * This reader loads the same corpus file through [RailsRepository], in the same
 * readiness pipeline, and lays out:
 *   · the card's tag, title, unit and class,
 *   · a diagram count,
 *   · EVERY row in the author's order — full text, no `maxLines`, formula rows
 *     in monospace — each with its labelled figure (`FIGURE n · <row label>`)
 *     and the drawing's own caption right under it.
 */
@HiltViewModel
class RailCardDetailViewModel @Inject constructor(
    private val repository: RailsRepository,
) : ViewModel() {

    data class State(
        val path: String = "",
        val slide: RailSlide? = null,
        val loading: Boolean = false,
        val error: String? = null,
    )

    private val _state = MutableStateFlow(State())
    val state: StateFlow<State> = _state.asStateFlow()

    private var loadedPath: String? = null

    /** Load one card by its corpus path (`visuals/rails/…/x.rail.json`). */
    fun load(path: String) {
        if (path.isBlank()) {
            _state.value = State(error = "No card selected")
            return
        }
        if (loadedPath == path && _state.value.slide != null) return
        loadedPath = path
        _state.value = _state.value.copy(path = path, loading = true, error = null)
        val subjectSlug = subjectSlugOf(path)
        viewModelScope.launch {
            val load = repository.loadRail(subjectSlug, listOf(path))
            val slide = load.slides.firstOrNull()
            _state.value = State(
                path = path,
                slide = slide,
                loading = false,
                error = if (slide == null) {
                    if (load.unavailable > 0) "Couldn't reach the server" else "This card is still being written"
                } else {
                    null
                },
            )
        }
    }

    /** `visuals/rails/<class>/<subject>/<unit>/<file>` → `<subject>`. */
    private fun subjectSlugOf(path: String): String =
        path.split('/').getOrNull(3)?.takeIf { it.isNotBlank() }
            ?: RailSubjects.ALL.first().slug
}

/**
 * Full-card reader. [onOpenWeb] opens the card's website href (the subject
 * page) for a reader who wants the wider site surface.
 */
@Composable
fun RailCardDetail(
    path: String,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    onOpenWeb: (String) -> Unit = {},
    viewModel: RailCardDetailViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    LaunchedEffect(path) { viewModel.load(path) }

    val slide = state.slide
    val accent = subjectVisual(
        RailSubjects.ALL.firstOrNull { it.slug == path.split('/').getOrNull(3) }?.slug,
    ).accent

    Box(
        modifier = modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.surfaceContainerLowest),
        contentAlignment = Alignment.TopCenter,
    ) {
        LazyColumn(
            modifier = Modifier
                .widthIn(max = RnDesign.ProseMaxWidth)
                .fillMaxSize(),
            contentPadding = PaddingValues(
                start = RnDesign.ScreenPadding,
                end = RnDesign.ScreenPadding,
                top = 8.dp,
                bottom = RnDesign.ScreenPaddingWide,
            ),
            verticalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            item(key = "bar") {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    IconButton(onClick = onBack) {
                        Icon(
                            Icons.AutoMirrored.Filled.ArrowBack,
                            contentDescription = "Back to the rail",
                        )
                    }
                    Text(
                        slide?.unitTitle ?: "Knowledge card",
                        style = MaterialTheme.typography.labelMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }

            if (state.loading && slide == null) {
                item(key = "loading") {
                    Row(
                        Modifier.fillMaxWidth().padding(vertical = 24.dp),
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        CircularProgressIndicator(Modifier.height(18.dp), strokeWidth = 2.dp)
                        Text(
                            "Loading the card…",
                            style = MaterialTheme.typography.labelMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                }
            }

            if (slide == null && !state.loading) {
                item(key = "empty") {
                    Text(
                        state.error ?: "This card is still being written.",
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }

            if (slide != null) {
                val diagramCount = slide.rows.count { row ->
                    row.figure?.svg?.let { isGuardedSvg(it) } == true
                }

                item(key = "head") {
                    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Row(
                            Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Text(
                                slide.tag.uppercase(),
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.Bold,
                                color = accent,
                            )
                            Text(
                                buildString {
                                    append(slide.rows.size).append(" sections")
                                    if (diagramCount > 0) {
                                        append(" · ").append(diagramCount).append(" diagrams")
                                    }
                                },
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                        }
                        Text(
                            slide.title,
                            style = MaterialTheme.typography.headlineSmall,
                            fontWeight = FontWeight.Bold,
                            color = MaterialTheme.colorScheme.onSurface,
                        )
                        HorizontalDivider(modifier = Modifier.padding(top = 4.dp))
                    }
                }

                // EVERY row — the whole note, not a preview.
                itemsIndexed(
                    slide.rows,
                    key = { index, row -> "row:$index:${row.label}" },
                ) { index, row ->
                    RailCardRow(index, slide.rows.size, row, slide, accent)
                }

                if (slide.href.isNotEmpty()) {
                    item(key = "open-web") {
                        TextButton(onClick = { onOpenWeb(slide.href) }) {
                            Text("Open this subject on the website →")
                        }
                    }
                }
            }
        }
    }
}

/** One complete row: number + label, full text, then its labelled figure. */
@Composable
private fun RailCardRow(
    index: Int,
    total: Int,
    row: RailSlideRow,
    slide: RailSlide,
    accent: androidx.compose.ui.graphics.Color,
) {
    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
        Text(
            "${(index + 1).toString().padStart(2, '0')} / ${total.toString().padStart(2, '0')}  " +
                row.label.uppercase(),
            style = MaterialTheme.typography.labelSmall,
            fontWeight = FontWeight.Bold,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
        Text(
            row.text,
            style = if (row.formula) {
                MaterialTheme.typography.bodyMedium.copy(fontFamily = FontFamily.Monospace)
            } else {
                MaterialTheme.typography.bodyMedium
            },
            color = if (row.formula) {
                MaterialTheme.colorScheme.onSurface
            } else {
                MaterialTheme.colorScheme.onSurfaceVariant
            },
        )
        val svg = row.figure?.svg
        if (svg != null && isGuardedSvg(svg)) {
            RailFigureBlock(
                svg = svg,
                caption = row.figure.caption,
                rowLabel = row.label,
                index = figureIndex(slide, index),
                accent = accent,
                height = 240.dp,
            )
        }
    }
}

/** A labelled diagram: `FIGURE n · <row label>`, the drawing, then its caption. */
@Composable
internal fun RailFigureBlock(
    svg: String,
    caption: String?,
    rowLabel: String,
    index: Int,
    accent: androidx.compose.ui.graphics.Color,
    height: androidx.compose.ui.unit.Dp = 190.dp,
) {
    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
        Row(
            horizontalArrangement = Arrangement.spacedBy(6.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Text(
                "FIGURE $index",
                style = MaterialTheme.typography.labelSmall,
                fontWeight = FontWeight.ExtraBold,
                color = accent,
            )
            Text(
                rowLabel.uppercase(),
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
        Box(
            Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(12.dp))
                .background(androidx.compose.ui.graphics.Color.White)
                .border(
                    1.dp,
                    MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.6f),
                    RoundedCornerShape(12.dp),
                ),
        ) {
            com.ravikisan.platform.compose.ui.screens.ai.SvgFigure(
                svg,
                modifier = Modifier.height(height),
            )
        }
        if (!caption.isNullOrBlank()) {
            Text(
                caption,
                style = MaterialTheme.typography.labelMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
    }
}
