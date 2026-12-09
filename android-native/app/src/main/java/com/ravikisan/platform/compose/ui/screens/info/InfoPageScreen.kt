package com.ravikisan.platform.compose.ui.screens.info

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp

/**
 * Renderer for the static product pages (`/about`, `/features`-adjacent prose,
 * `/how-it-works`, `/what-it-has`, `/school`, `/teachers`, `/parents`).
 *
 * Phase B of docs/native-webview-retirement-plan.md. The copy lives in
 * [NativeInfoPages] as typed data rather than in the composable, so:
 *  - a page is one data value, reviewable like the web page it mirrors, and
 *  - the same renderer draws every page, so layout cannot drift page by page.
 *
 * Copy is verbatim from the corresponding Next.js page. Where the web page
 * shows a card grid, this renders a card; where it shows a numbered step list,
 * this renders [InfoBlock.Step].
 */
sealed interface InfoBlock {
    /** A section title that is not itself a card. */
    data class Heading(val text: String) : InfoBlock

    /** A standalone paragraph outside any card. */
    data class Body(val text: String) : InfoBlock

    /** A bordered card: optional eyebrow (small caps), title, prose, bullets. */
    data class Card(
        val title: String,
        val eyebrow: String? = null,
        val paragraphs: List<String> = emptyList(),
        val bullets: List<String> = emptyList(),
        val ordered: Boolean = false,
        val cta: List<InfoCta> = emptyList(),
    ) : InfoBlock

    /** A numbered step (the `/how-it-works` cycle). */
    data class Step(val number: Int, val title: String, val body: String) : InfoBlock

    /** A call-to-action row outside a card. */
    data class Actions(val ctas: List<InfoCta>) : InfoBlock
}

data class InfoCta(val label: String, val route: String)

data class InfoPage(
    val id: String,
    val eyebrow: String? = null,
    val title: String,
    val intro: String? = null,
    val blocks: List<InfoBlock> = emptyList(),
)

@Composable
fun InfoPageScreen(
    page: InfoPage,
    onNavigateRoute: (String) -> Unit,
    modifier: Modifier = Modifier,
) {
    val scheme = MaterialTheme.colorScheme

    LazyColumn(
        modifier = modifier.fillMaxSize(),
        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item(key = "header") {
            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                page.eyebrow?.let {
                    Text(
                        it.uppercase(),
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.Bold,
                        color = scheme.primary,
                    )
                }
                Text(
                    page.title,
                    style = MaterialTheme.typography.headlineSmall,
                    fontWeight = FontWeight.Bold,
                )
                page.intro?.let {
                    Text(
                        it,
                        style = MaterialTheme.typography.bodySmall,
                        color = scheme.onSurfaceVariant,
                    )
                }
            }
        }

        page.blocks.forEachIndexed { index, block ->
            item(key = "$index-${block.javaClass.simpleName}") {
                when (block) {
                    is InfoBlock.Heading -> Text(
                        block.text,
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold,
                        modifier = Modifier.padding(top = 6.dp),
                    )

                    is InfoBlock.Body -> Text(
                        block.text,
                        style = MaterialTheme.typography.bodySmall,
                        color = scheme.onSurface,
                    )

                    is InfoBlock.Step -> CardSurface {
                        Text(
                            "STEP ${block.number.toString().padStart(2, '0')}",
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.Bold,
                            color = scheme.primary,
                        )
                        Text(
                            block.title,
                            style = MaterialTheme.typography.titleSmall,
                            fontWeight = FontWeight.Bold,
                            modifier = Modifier.padding(top = 4.dp),
                        )
                        Text(
                            block.body,
                            style = MaterialTheme.typography.bodySmall,
                            color = scheme.onSurfaceVariant,
                            modifier = Modifier.padding(top = 4.dp),
                        )
                    }

                    is InfoBlock.Card -> CardSurface {
                        block.eyebrow?.let {
                            Text(
                                it.uppercase(),
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.Bold,
                                color = scheme.primary,
                            )
                        }
                        Text(
                            block.title,
                            style = MaterialTheme.typography.titleSmall,
                            fontWeight = FontWeight.Bold,
                            modifier = Modifier.padding(top = if (block.eyebrow == null) 0.dp else 4.dp),
                        )
                        block.paragraphs.forEach { paragraph ->
                            Text(
                                paragraph,
                                style = MaterialTheme.typography.bodySmall,
                                color = scheme.onSurface,
                                modifier = Modifier.padding(top = 6.dp),
                            )
                        }
                        block.bullets.forEachIndexed { bulletIndex, bullet ->
                            Row(
                                modifier = Modifier.padding(top = 4.dp),
                                horizontalArrangement = Arrangement.spacedBy(6.dp),
                                verticalAlignment = Alignment.Top,
                            ) {
                                Text(
                                    if (block.ordered) "${bulletIndex + 1}." else "•",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = scheme.onSurfaceVariant,
                                )
                                Text(
                                    bullet,
                                    style = MaterialTheme.typography.bodySmall,
                                    color = scheme.onSurface,
                                )
                            }
                        }
                        block.cta.forEach { cta ->
                            CtaRow(cta, onNavigateRoute)
                        }
                    }

                    is InfoBlock.Actions -> Column(
                        verticalArrangement = Arrangement.spacedBy(6.dp),
                        modifier = Modifier.padding(top = 4.dp),
                    ) {
                        block.ctas.forEach { cta -> CtaRow(cta, onNavigateRoute) }
                    }
                }
            }
        }

        item(key = "spacer") {
            Box(Modifier.padding(bottom = 8.dp))
        }
    }
}

@Composable
private fun CardSurface(content: @Composable () -> Unit) {
    val scheme = MaterialTheme.colorScheme
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(14.dp))
            .background(scheme.surfaceVariant.copy(alpha = 0.35f))
            .border(1.dp, scheme.outlineVariant.copy(alpha = 0.4f), RoundedCornerShape(14.dp))
            .padding(14.dp),
    ) {
        content()
    }
}

@Composable
private fun CtaRow(cta: InfoCta, onNavigateRoute: (String) -> Unit) {
    val scheme = MaterialTheme.colorScheme
    Box(
        modifier = Modifier
            .padding(top = 10.dp)
            .fillMaxWidth()
            .clip(RoundedCornerShape(10.dp))
            .background(scheme.primary.copy(alpha = 0.10f))
            .clickable { onNavigateRoute(cta.route) }
            .padding(horizontal = 12.dp, vertical = 10.dp),
    ) {
        Text(
            cta.label,
            style = MaterialTheme.typography.labelLarge,
            fontWeight = FontWeight.SemiBold,
            color = scheme.primary,
        )
    }
}
