package com.ravikisan.platform.compose.ui.components.common

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.ravikisan.platform.compose.core.design.RnDesign

/**
 * A labelled reasoning chain: `1 -> 2 -> 3 -> 4 -> 5`.
 *
 * One type, used by every surface that can show reasoning: an AI answer may
 * carry four or more of these (conceptual, formula-first, exam shortcut, error
 * check…), and a note can attach the same structure. Keeping the model and the
 * renderer identical means a flow looks the same in chat and in the library,
 * and there is only one parser to fix.
 *
 * Wire format the model is asked for (tolerant parser, see [parseReasoningFlows]):
 *
 * ```
 * FLOW 1 · Conceptual: identify the given values → pick the relation → substitute → solve
 * FLOW 2 · Formula-first
 * - write the governing equation
 * - rearrange for the unknown
 * ```
 */
data class ReasoningFlow(
    val index: Int,
    val label: String,
    val steps: List<String>,
)

/**
 * Header line of a flow, e.g. `FLOW 2 · Exam shortcut: a → b` or `### FLOW 2`.
 * Group 1 = index, 2 = label (may be empty), 3 = inline steps (may be null).
 */
private val FLOW_HEADER = Regex(
    pattern = """^\s*(?:#{1,4}\s*)?FLOW\s*(\d+)\s*[·:\-–—]?\s*([^:·]{0,48}?)\s*(?::\s*(.+))?$""",
    option = RegexOption.IGNORE_CASE,
)

/** Bullet or numbered step line. */
private val STEP_LINE = Regex("""^\s*(?:[-*•]|\d+[.)])\s+(.+)$""")

/** Arrow separators the model may use for an inline chain. */
private val ARROW = Regex("""\s*(?:→|->|=>|⇒)\s*""")

/** True when [line] opens a flow header — used by the markdown parser. */
fun looksLikeFlowHeader(line: String): Boolean = FLOW_HEADER.containsMatchIn(line)

/**
 * Extract every flow from [text]. Returns an empty list when the text contains
 * no flow header, so callers can use it as a cheap "is this structured?" probe.
 */
fun parseReasoningFlows(text: String): List<ReasoningFlow> {
    if (!text.contains("flow", ignoreCase = true) && !text.contains("FLOW")) return emptyList()

    val flows = mutableListOf<ReasoningFlow>()
    var label = ""
    var index = 0
    var steps = mutableListOf<String>()

    fun flush() {
        if (steps.isNotEmpty()) {
            flows.add(ReasoningFlow(index = index, label = label, steps = steps.toList()))
        }
        steps = mutableListOf()
    }

    text.replace("\r\n", "\n").split("\n").forEach { raw ->
        val line = raw.trim()
        val header = FLOW_HEADER.find(line)
        if (header != null) {
            flush()
            index = header.groupValues[1].toIntOrNull() ?: (flows.size + 1)
            label = header.groupValues[2].trim()
            val inline = header.groupValues[3]
            if (inline.isNotBlank()) {
                steps.addAll(inline.split(ARROW).map { it.trim() }.filter { it.isNotEmpty() })
            }
            return@forEach
        }
        if (index == 0) return@forEach // steps before any header are not a flow
        val bullet = STEP_LINE.find(line)?.groupValues?.get(1)?.trim()
        if (!bullet.isNullOrBlank()) {
            steps.add(bullet)
        } else if (line.isNotEmpty() && steps.isNotEmpty()) {
            // A wrapped continuation of the previous step.
            steps[steps.lastIndex] = steps.last() + " " + line
        } else if (line.isEmpty() && steps.isNotEmpty()) {
            flush()
        }
    }
    flush()
    return flows
}

/**
 * Renders one flow: a labelled pill, then the numbered steps joined by a
 * hairline connector so the sequence reads as a path, not a list.
 */
@Composable
fun FlowChain(
    flow: ReasoningFlow,
    modifier: Modifier = Modifier,
) {
    val scheme = MaterialTheme.colorScheme
    Column(
        modifier = modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(12.dp))
            .background(scheme.surfaceVariant.copy(alpha = 0.35f))
            .border(RnDesign.Hairline, scheme.outlineVariant, RoundedCornerShape(12.dp))
            .padding(12.dp),
        verticalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(6.dp),
        ) {
            Text(
                text = "FLOW ${flow.index}",
                style = MaterialTheme.typography.labelSmall,
                fontWeight = FontWeight.Bold,
                color = scheme.onPrimaryContainer,
                modifier = Modifier
                    .clip(RnDesign.PillShape)
                    .background(scheme.primaryContainer)
                    .padding(horizontal = 8.dp, vertical = 2.dp),
            )
            if (flow.label.isNotBlank()) {
                Text(
                    text = flow.label,
                    style = MaterialTheme.typography.labelMedium,
                    fontWeight = FontWeight.SemiBold,
                    color = scheme.onSurface,
                )
            }
        }

        flow.steps.forEachIndexed { position, step ->
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalAlignment = Alignment.Top,
            ) {
                Box(
                    modifier = Modifier
                        .size(20.dp)
                        .clip(CircleShape)
                        .background(
                            if (position == flow.steps.lastIndex) {
                                scheme.primary
                            } else {
                                scheme.primary.copy(alpha = 0.14f)
                            },
                        ),
                    contentAlignment = Alignment.Center,
                ) {
                    if (position == flow.steps.lastIndex) {
                        Icon(
                            imageVector = Icons.Filled.CheckCircle,
                            contentDescription = null,
                            tint = scheme.onPrimary,
                            modifier = Modifier.size(13.dp),
                        )
                    } else {
                        Text(
                            text = "${position + 1}",
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.Bold,
                            color = scheme.primary,
                        )
                    }
                }
                Text(
                    text = step,
                    style = MaterialTheme.typography.bodySmall.copy(
                        lineHeight = RnDesign.BodyLineHeight,
                    ),
                    color = scheme.onSurface,
                    modifier = Modifier.weight(1f),
                )
            }
            if (position != flow.steps.lastIndex) {
                Row(
                    modifier = Modifier.fillMaxWidth().height(10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Spacer(Modifier.width(9.dp))
                    Icon(
                        imageVector = Icons.AutoMirrored.Filled.ArrowForward,
                        contentDescription = null,
                        tint = scheme.outlineVariant,
                        modifier = Modifier.size(11.dp),
                    )
                }
            }
        }
    }
}

/** Convenience: draw every flow in a column with consistent spacing. */
@Composable
fun FlowChainGroup(
    flows: List<ReasoningFlow>,
    modifier: Modifier = Modifier,
) {
    Column(
        modifier = modifier.fillMaxWidth(),
        verticalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        flows.forEach { FlowChain(it) }
    }
}
