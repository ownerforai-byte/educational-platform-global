package com.ravikisan.platform.compose.ui.screens.mindmap

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FilterChip
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.drawIntoCanvas
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel

/**
 * /mindmap canvas screen (Wave 3 cluster E). Subject selector → unit picker →
 * interactive pre-built tree with fold/unfold (tap a node), pan (drag), zoom
 * (buttons), fit, depth disclosure (L1–L3 / fold / unfold) and branch isolation
 * — matching frontend/features/mindmap/components/mindmap-interface.tsx.
 */
@Composable
fun MindmapScreen(
    viewModel: MindmapViewModel = hiltViewModel(),
    onOpenAuth: () -> Unit = {},
) {
    val state by viewModel.state.collectAsState()
    val textMeasurer = rememberTextMeasurer()
    val canvasTextPaint = remember { android.graphics.Paint().apply { isAntiAlias = true } }
    var canvasSize by remember { mutableStateOf(IntSize.Zero) }

    LaunchedEffect(state.mapTitle, canvasSize) {
        if (state.tree != null && canvasSize.width > 0 && canvasSize.height > 0) {
            viewModel.fit(canvasSize.width.toDouble(), canvasSize.height.toDouble())
        }
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize().background(Color(0xFF060a13)).padding(horizontal = 12.dp),
        contentPadding = PaddingValues(vertical = 12.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        item {
            Text("Visual Mind Maps", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Black, color = Color.White)
            Text(
                "Every NEB syllabus unit has its own branch tree — laws, formulas, derivations and CEE traps. Pick a subject, pick a unit, explore the tree.",
                style = MaterialTheme.typography.bodySmall, color = Color(0xFF94a3b8),
            )
        }

        if (!state.signedIn) {
            item {
                Card(Modifier.fillMaxWidth(), colors = CardDefaults.cardColors(containerColor = Color(0xFF0f172a))) {
                    Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text(state.error ?: "Sign in to explore visual mindmaps.", color = Color.White)
                        Button(onClick = onOpenAuth) { Text("Sign In") }
                    }
                }
            }
            return@LazyColumn
        }

        item {
            Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                MindmapViewModel.SUBJECTS.forEach { s ->
                    val active = s.slug == state.activeSubject
                    Card(
                        Modifier.clickable { viewModel.selectSubject(s.slug) },
                        colors = CardDefaults.cardColors(containerColor = if (active) Color(s.color).copy(alpha = 0.22f) else Color(0xFF0f172a)),
                        shape = RoundedCornerShape(14.dp),
                    ) {
                        Column(Modifier.padding(10.dp)) {
                            Text(s.emoji, fontSize = 16.sp)
                            Text(s.name, style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold, color = Color.White)
                            Text(s.tag, style = MaterialTheme.typography.labelSmall, color = Color(s.color))
                        }
                    }
                }
            }
        }

        item {
            OutlinedTextField(
                value = state.unitSearch,
                onValueChange = { viewModel.onUnitSearch(it) },
                placeholder = { Text("Filter units…") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth(),
            )
        }

        item {
            if (state.catalogLoading) {
                CircularProgressIndicator(color = Color.White)
            } else {
                Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    state.filteredUnits.forEachIndexed { i, u ->
                        val active = u.id == state.activeUnitId
                        FilterChip(
                            selected = active,
                            onClick = { viewModel.selectUnit(u.id) },
                            label = { Text("${i + 1}. ${u.title}", maxLines = 1) },
                        )
                    }
                }
            }
        }

        state.error?.let { err -> item { Text(err, color = Color(0xFFfda4af), style = MaterialTheme.typography.bodySmall) } }

        if (state.mapLoading) {
            item { Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) { CircularProgressIndicator(color = Color.White) } }
        }

        if (state.tree != null) {
            item {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Text(state.mapTitle, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold, color = Color.White, modifier = Modifier.weight(1f))
                    Text("${state.nodeCount} nodes", style = MaterialTheme.typography.labelSmall, color = Color(0xFF94a3b8))
                }
            }
            item {
                Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    OutlinedButton(onClick = { viewModel.zoomIn() }) { Text("+") }
                    OutlinedButton(onClick = { viewModel.zoomOut() }) { Text("−") }
                    OutlinedButton(onClick = { viewModel.fit(canvasSize.width.toDouble(), canvasSize.height.toDouble()) }) { Text("Fit") }
                    OutlinedButton(onClick = { viewModel.foldAll() }) { Text("Fold") }
                    OutlinedButton(onClick = { viewModel.unfoldAll() }) { Text("Unfold") }
                    listOf(1, 2, 3).forEach { d ->
                        FilterChip(selected = state.expandDepth == d, onClick = { viewModel.setExpandDepth(d) }, label = { Text("L$d") })
                    }
                }
            }
            item {
                Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    val branches = state.tree!!.children.size
                    for (b in 0 until branches) {
                        val iso = state.isolatedBranch == b
                        FilterChip(
                            selected = iso,
                            onClick = { viewModel.isolateBranch(b) },
                            label = { Text("Branch ${b + 1}") },
                        )
                    }
                }
            }
            item {
                Canvas(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(460.dp)
                        .background(Color(0xFF0a0f1e), RoundedCornerShape(12.dp))
                        .onSizeChanged { canvasSize = it }
                        .pointerInput(Unit) {
                            detectDragGestures { change, drag ->
                                change.consume()
                                viewModel.pan(drag.x.toDouble(), drag.y.toDouble())
                            }
                        }
                        .pointerInput(state.tree) {
                            detectTapGestures { offset ->
                                val treeX = (offset.x - state.offsetX) / state.scale
                                val treeY = (offset.y - state.offsetY) / state.scale
                                viewModel.nodeAt(treeX, treeY)?.let { viewModel.toggleNode(it) }
                            }
                        },
                ) {
                    val tree = state.tree ?: return@Canvas
                    val scale = state.scale.toFloat()
                    val ox = state.offsetX.toFloat()
                    val oy = state.offsetY.toFloat()
                    val visible = MindmapLayout.visibleNodes(tree)
                    for (n in visible) {
                        if (n.collapsed) continue
                        for (c in n.children) {
                            val edge = Color(MindmapViewModel.branchColor(c.branchIndex))
                            drawLine(
                                color = edge.copy(alpha = 0.7f),
                                start = Offset(n.x.toFloat() * scale + ox + n.w.toFloat() * scale, n.y.toFloat() * scale + oy + n.h.toFloat() * scale / 2),
                                end = Offset(c.x.toFloat() * scale + ox, c.y.toFloat() * scale + oy + c.h.toFloat() * scale / 2),
                                strokeWidth = 2f * scale,
                            )
                        }
                    }
                    for (n in visible) {
                        val dim = state.isolatedBranch != null && n.branchIndex >= 0 && n.branchIndex != state.isolatedBranch
                        val base = Color(MindmapViewModel.branchColor(n.branchIndex))
                        val left = n.x.toFloat() * scale + ox
                        val top = n.y.toFloat() * scale + oy
                        val w = n.w.toFloat() * scale
                        val h = n.h.toFloat() * scale
                        drawRoundRect(base.copy(alpha = if (dim) 0.05f else 0.18f), Offset(left, top), Size(w, h), CornerRadius(8f * scale))
                        drawRoundRect(base.copy(alpha = if (dim) 0.25f else 1f), Offset(left, top), Size(w, h), CornerRadius(8f * scale), style = Stroke(1.5f * scale))
                        var ty = top + (if (n.depth == 0) 13f else 9f) * scale
                        for (line in n.lines) {
                            val measured = textMeasurer.measure(
                                AnnotatedString(line),
                                TextStyle(fontSize = (if (n.depth == 0) 13 else 11).sp * scale, color = if (dim) Color(0xFF64748b) else Color.White),
                            )
                            canvasTextPaint.textSize = (if (n.depth == 0) 13 else 11).sp.toPx() * scale
                            canvasTextPaint.color = if (dim) android.graphics.Color.rgb(100, 116, 139) else android.graphics.Color.WHITE
                            canvasTextPaint.isFakeBoldText = n.depth == 0
                            drawIntoCanvas { canvas ->
                                canvas.nativeCanvas.drawText(line, left + 8f * scale, ty + measured.size.height, canvasTextPaint)
                            }
                            ty += (if (n.depth == 0) 19f else 15f) * scale
                        }
                        if (n.children.isNotEmpty()) {
                            val mark = if (n.collapsed) "+" else "−"
                            val m = textMeasurer.measure(AnnotatedString(mark), TextStyle(fontSize = 12.sp * scale, color = base, fontWeight = FontWeight.Bold))
                            canvasTextPaint.textSize = 12.sp.toPx() * scale
                            canvasTextPaint.color = android.graphics.Color.rgb((base.red * 255).toInt(), (base.green * 255).toInt(), (base.blue * 255).toInt())
                            canvasTextPaint.isFakeBoldText = true
                            drawIntoCanvas { canvas ->
                                canvas.nativeCanvas.drawText(mark, left + w - 14f * scale, top + 2f * scale + m.size.height, canvasTextPaint)
                            }
                        }
                    }
                }
            }
            item {
                Text(
                    "Scroll to zoom, drag to pan, tap a node to fold or unfold it (L1–L3 sets the depth).",
                    style = MaterialTheme.typography.labelSmall, color = Color(0xFF64748b),
                )
            }
        }
    }
}