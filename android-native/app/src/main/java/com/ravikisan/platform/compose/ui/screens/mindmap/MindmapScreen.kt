package com.ravikisan.platform.compose.ui.screens.mindmap

import com.ravikisan.platform.compose.ui.components.common.RnListCardSkeleton
import com.ravikisan.platform.compose.ui.components.common.RnFlashcardSkeleton
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.gestures.detectTransformGestures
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
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FilterChip
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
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
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.drawIntoCanvas
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import com.ravikisan.platform.compose.ui.theme.RnAccent
import com.ravikisan.platform.compose.ui.theme.RnShapes
import com.ravikisan.platform.compose.ui.theme.subjectVisual

/** Native counterpart of the website's subject → unit → interactive mindmap workspace. */
@Composable
fun MindmapScreen(
    viewModel: MindmapViewModel = hiltViewModel(),
    onOpenAuth: () -> Unit = {},
    initialSubject: String? = null,
    embedded: Boolean = false,
) {
    androidx.compose.runtime.LaunchedEffect(initialSubject) {
        if (!initialSubject.isNullOrBlank() && viewModel.state.value.activeSubject != initialSubject) {
            viewModel.selectSubject(initialSubject)
        }
    }
    val state by viewModel.state.collectAsState()
    val textMeasurer = rememberTextMeasurer()
    val canvasTextPaint = remember { android.graphics.Paint().apply { isAntiAlias = true } }
    var canvasSize by remember { mutableStateOf(IntSize.Zero) }
    val colors = MaterialTheme.colorScheme
    val primaryText = colors.onSurface
    val secondaryText = colors.onSurfaceVariant
    val canvasBackground = colors.surfaceVariant
    val nodeBackground = colors.surface
    val matchAccent = RnAccent.amber
    val rootNodeStyle = MaterialTheme.typography.labelLarge
    val childNodeStyle = MaterialTheme.typography.labelMedium
    val badgeStyle = MaterialTheme.typography.labelSmall

    LaunchedEffect(state.mapTitle, canvasSize) {
        if (state.tree != null && canvasSize.width > 0 && canvasSize.height > 0) {
            viewModel.fit(canvasSize.width.toDouble(), canvasSize.height.toDouble())
        }
    }

    if (embedded) {
        Column(
            modifier = Modifier.fillMaxWidth().padding(vertical = 8.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            SectionKicker("Grade")
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                MindmapViewModel.CLASSES.forEach { klass ->
                    val active = klass.dir == state.activeClass
                    FilterChip(
                        selected = active,
                        onClick = { viewModel.selectClass(klass.dir) },
                        label = { Text(klass.label) },
                    )
                }
            }
            SectionKicker("Choose a subject")
            Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                MindmapViewModel.SUBJECTS.forEach { subject ->
                    val active = subject.slug == state.activeSubject
                    val accent = subjectVisual(subject.slug).accent
                    Card(
                        modifier = Modifier.clickable { viewModel.selectSubject(subject.slug) },
                        shape = RnShapes.xl,
                        colors = CardDefaults.cardColors(
                            containerColor = if (active) accent.copy(alpha = 0.14f) else colors.surface,
                        ),
                        border = androidx.compose.foundation.BorderStroke(
                            width = if (active) 1.5.dp else 1.dp,
                            color = if (active) accent.copy(alpha = 0.65f) else colors.outlineVariant,
                        ),
                    ) {
                        Column(Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(3.dp)) {
                            Text(subject.emoji, style = MaterialTheme.typography.titleMedium)
                            Text(subject.name, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                            Text(subject.tag, style = MaterialTheme.typography.labelSmall, color = accent)
                        }
                    }
                }
            }
            if (state.units.isNotEmpty()) {
                SectionKicker("Units (${state.units.size})")
                Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    state.units.forEach { unit ->
                        FilterChip(
                            selected = unit.id == state.activeUnitId,
                            onClick = { viewModel.selectUnit(unit.id) },
                            label = { Text(unit.title) },
                        )
                    }
                }
            } else if (!state.catalogLoading) {
                Text(
                    "No mindmaps are available for this subject yet.",
                    style = MaterialTheme.typography.bodySmall,
                    color = colors.onSurfaceVariant,
                )
            }
            if (state.tree != null) {
                Box(
                    Modifier
                        .fillMaxWidth()
                        .height(340.dp)
                        .onSizeChanged { canvasSize = it },
                ) {
                    val tree = state.tree!!
                    Canvas(
                        Modifier
                            .fillMaxSize()
                            .pointerInput(tree) {
                                detectTransformGestures { centroid, pan, zoom, _ ->
                                    viewModel.transform(zoom, centroid.x.toDouble(), centroid.y.toDouble(), pan.x.toDouble(), pan.y.toDouble())
                                }
                            }
                            .pointerInput(tree) {
                                detectTapGestures { offset ->
                                    val tx = (offset.x - state.offsetX) / state.scale
                                    val ty = (offset.y - state.offsetY) / state.scale
                                    viewModel.nodeAt(tx, ty)?.let { viewModel.toggleNode(it) }
                                }
                            },
                    ) {
                        drawRect(canvasBackground)
                        // Reuse MindmapCanvas drawing via fit
                        val nodes = MindmapLayout.visibleNodes(tree)
                        nodes.forEach { node ->
                            val left = (node.x * state.scale + state.offsetX).toFloat()
                            val top = (node.y * state.scale + state.offsetY).toFloat()
                            val w = (node.w * state.scale).toFloat()
                            val h = (node.h * state.scale).toFloat()
                            val accent = MindmapViewModel.branchColor(node.branchIndex)
                            drawRoundRect(
                                color = nodeBackground,
                                topLeft = Offset(left, top),
                                size = Size(w, h),
                                cornerRadius = CornerRadius(12f, 12f),
                            )
                            drawRoundRect(
                                color = accent,
                                topLeft = Offset(left, top),
                                size = Size(w, h),
                                cornerRadius = CornerRadius(12f, 12f),
                                style = Stroke(width = 2.5f),
                            )
                            drawIntoCanvas { canvas ->
                                canvasTextPaint.color = primaryText.hashCode()
                                canvasTextPaint.textSize = (13f * state.scale.toFloat()).coerceIn(10f, 22f)
                                canvas.nativeCanvas.drawText(
                                    node.label.take(28),
                                    left + 12f,
                                    top + h * 0.6f,
                                    canvasTextPaint,
                                )
                            }
                        }
                    }
                }
            }
        }
        return
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize().padding(horizontal = 16.dp),
        contentPadding = PaddingValues(top = 20.dp, bottom = 24.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        item {
            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text("Visual Mind Maps", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                Text(
                    "Every NEB syllabus unit has its own branch tree — laws, formulas, derivations and CEE traps. Pick a subject, pick a unit, explore the tree.",
                    style = MaterialTheme.typography.bodySmall,
                    color = colors.onSurfaceVariant,
                )
            }
        }

        if (!state.signedIn) {
            item {
                Card(Modifier.fillMaxWidth(), shape = RnShapes.xl) {
                    Column(Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                        Text(state.error ?: "Sign in to explore visual mindmaps.", style = MaterialTheme.typography.bodyMedium)
                        Button(onClick = onOpenAuth) { Text("Sign In") }
                    }
                }
            }
            return@LazyColumn
        }

        item {
            // Grade first: the catalog is per class dir, so without this row a
            // subject showed one grade's units and the other grade's were gone.
            SectionKicker("Grade")
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                MindmapViewModel.CLASSES.forEach { klass ->
                    val active = klass.dir == state.activeClass
                    FilterChip(
                        selected = active,
                        onClick = { viewModel.selectClass(klass.dir) },
                        label = { Text(klass.label) },
                    )
                }
            }
        }

        item {
            SectionKicker("Choose a subject")
            Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                MindmapViewModel.SUBJECTS.forEach { subject ->
                    val active = subject.slug == state.activeSubject
                    val accent = subjectVisual(subject.slug).accent
                    Card(
                        modifier = Modifier.clickable { viewModel.selectSubject(subject.slug) },
                        shape = RnShapes.xl,
                        colors = CardDefaults.cardColors(
                            containerColor = if (active) accent.copy(alpha = 0.14f) else colors.surface,
                        ),
                        border = androidx.compose.foundation.BorderStroke(
                            width = if (active) 1.5.dp else 1.dp,
                            color = if (active) accent.copy(alpha = 0.65f) else colors.outlineVariant,
                        ),
                    ) {
                        Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            Text(subject.emoji, style = MaterialTheme.typography.titleLarge)
                            Text(subject.name, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                            Text(subject.tag, style = MaterialTheme.typography.labelSmall, color = accent)
                        }
                    }
                }
            }
        }

        item {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween, modifier = Modifier.fillMaxWidth()) {
                SectionKicker("${MindmapViewModel.CLASSES.firstOrNull { it.dir == state.activeClass }?.label.orEmpty()} · ${MindmapViewModel.SUBJECTS.firstOrNull { it.slug == state.activeSubject }?.name.orEmpty()} · ${state.units.size} units")
                if (state.catalogLoading) RnListCardSkeleton(count = 3, showBottomBar = false)
            }
            OutlinedTextField(
                value = state.unitSearch,
                onValueChange = viewModel::onUnitSearch,
                placeholder = { Text("Filter units…") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth().padding(top = 8.dp),
            )
            if (!state.catalogLoading && state.units.isEmpty()) {
                Text("No mindmaps are available for this subject yet.", color = colors.onSurfaceVariant, style = MaterialTheme.typography.bodySmall, modifier = Modifier.padding(top = 12.dp))
            } else if (!state.catalogLoading && state.filteredUnits.isEmpty()) {
                Text("No units match ‘${state.unitSearch}’.", color = colors.onSurfaceVariant, style = MaterialTheme.typography.bodySmall, modifier = Modifier.padding(top = 12.dp))
            } else {
                Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()).padding(top = 10.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    state.filteredUnits.forEachIndexed { i, unit ->
                        FilterChip(
                            selected = unit.id == state.activeUnitId,
                            onClick = { viewModel.selectUnit(unit.id) },
                            label = { Text("${i + 1}. ${unit.title}", maxLines = 1) },
                        )
                    }
                }
            }
        }

        state.error?.let { message ->
            item {
                Card(colors = CardDefaults.cardColors(containerColor = colors.errorContainer), shape = RnShapes.lg) {
                    Text(message, modifier = Modifier.padding(14.dp), color = colors.onErrorContainer, style = MaterialTheme.typography.bodySmall)
                }
            }
        }

        if (state.mapLoading) {
            item { RnFlashcardSkeleton(modifier = Modifier.padding(vertical = 8.dp)) }
        }

        if (state.tree != null) {
            item {
                val activeSubject = MindmapViewModel.SUBJECTS.firstOrNull { it.slug == state.activeSubject }
                val accent = subjectVisual(state.activeSubject).accent
                Card(
                    Modifier.fillMaxWidth(),
                    shape = RnShapes.xl,
                    colors = CardDefaults.cardColors(containerColor = accent.copy(alpha = 0.08f)),
                    border = androidx.compose.foundation.BorderStroke(1.dp, accent.copy(alpha = 0.2f)),
                ) {
                    Row(Modifier.padding(14.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        Text(activeSubject?.emoji.orEmpty(), style = MaterialTheme.typography.titleLarge)
                        Column(Modifier.weight(1f)) {
                            Text("${activeSubject?.name.orEmpty()} · ${state.units.indexOfFirst { it.id == state.activeUnitId }.let { if (it < 0) 0 else it + 1 }} of ${state.units.size}", style = MaterialTheme.typography.labelSmall, color = accent, fontWeight = FontWeight.Bold)
                            Text(state.mapTitle, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                        }
                        Text("Interactive tree", style = MaterialTheme.typography.labelSmall, color = accent, fontWeight = FontWeight.Bold)
                    }
                }
            }
            item {
                OutlinedTextField(
                    value = state.nodeSearch,
                    onValueChange = viewModel::onNodeSearch,
                    placeholder = { Text("Search concepts, formulas, keywords…") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth(),
                )
            }
            item {
                Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                    OutlinedButton(onClick = viewModel::zoomOut) { Text("−") }
                    OutlinedButton(onClick = viewModel::zoomIn) { Text("+") }
                    OutlinedButton(onClick = { viewModel.fit(canvasSize.width.toDouble(), canvasSize.height.toDouble()) }) { Text("Fit") }
                    OutlinedButton(onClick = viewModel::foldAll) { Text("Collapse all") }
                    OutlinedButton(onClick = viewModel::unfoldAll) { Text("Expand all") }
                    listOf(1, 2, 3).forEach { depth ->
                        FilterChip(selected = state.expandDepth == depth, onClick = { viewModel.setExpandDepth(depth) }, label = { Text("L$depth") })
                    }
                    FilterChip(selected = state.expandDepth == Int.MAX_VALUE, onClick = { viewModel.setExpandDepth(Int.MAX_VALUE) }, label = { Text("All") })
                }
            }
            item {
                val branches = state.tree?.children.orEmpty()
                if (branches.isNotEmpty()) {
                    SectionKicker("Branch isolation")
                    Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()).padding(top = 6.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        branches.forEachIndexed { index, branch ->
                            val accent = MindmapViewModel.branchColor(index)
                            FilterChip(
                                selected = state.isolatedBranch == index,
                                onClick = { viewModel.isolateBranch(index) },
                                label = { Text(branch.label) },
                                leadingIcon = { Text("●", color = accent) },
                            )
                        }
                    }
                }
            }
            item {
                Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("${state.nodeCount} visible nodes", style = MaterialTheme.typography.labelSmall, color = secondaryText)
                    if (state.nodeSearch.isNotBlank()) {
                        val treeNodes = state.tree?.let { MindmapLayout.visibleNodes(it) }.orEmpty()
                        val matches = treeNodes.count { it.label.contains(state.nodeSearch.trim(), ignoreCase = true) }
                        Text("$matches matches", style = MaterialTheme.typography.labelSmall, color = matchAccent)
                    }
                }
            }
            item {
                Canvas(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(460.dp)
                        .then(Modifier)
                        .onSizeChanged { canvasSize = it }
                        .pointerInput(state.tree) {
                            detectTransformGestures { centroid, pan, zoom, _ ->
                                viewModel.transform(zoom, centroid.x.toDouble(), centroid.y.toDouble(), pan.x.toDouble(), pan.y.toDouble())
                            }
                        }
                        .pointerInput(state.tree, state.scale, state.offsetX, state.offsetY) {
                            detectTapGestures(onDoubleTap = { point ->
                                val factor = if (state.scale < 1.08) 2f else 0.5f
                                viewModel.transform(factor, point.x.toDouble(), point.y.toDouble(), 0.0, 0.0)
                            }) { point ->
                                val treeX = (point.x - state.offsetX) / state.scale
                                val treeY = (point.y - state.offsetY) / state.scale
                                viewModel.nodeAt(treeX, treeY)?.let(viewModel::toggleNode)
                            }
                        },
                ) {
                    drawRect(canvasBackground)
                    val tree = state.tree ?: return@Canvas
                    val scale = state.scale.toFloat()
                    val ox = state.offsetX.toFloat()
                    val oy = state.offsetY.toFloat()
                    val visible = MindmapLayout.visibleNodes(tree)
                    val query = state.nodeSearch.trim()
                    for (node in visible) {
                        if (node.collapsed) continue
                        for (child in node.children) {
                            val edge = MindmapViewModel.branchColor(child.branchIndex)
                            val matched = query.isNotEmpty() && (node.label.contains(query, true) || child.label.contains(query, true))
                            drawLine(
                                color = if (matched) matchAccent else edge.copy(alpha = 0.75f),
                                start = Offset(node.x.toFloat() * scale + ox + node.w.toFloat() * scale, node.y.toFloat() * scale + oy + node.h.toFloat() * scale / 2),
                                end = Offset(child.x.toFloat() * scale + ox, child.y.toFloat() * scale + oy + child.h.toFloat() * scale / 2),
                                strokeWidth = (if (matched) 3f else 2f) * scale,
                            )
                        }
                    }
                    for (node in visible) {
                        val isolated = state.isolatedBranch != null && node.branchIndex >= 0 && node.branchIndex != state.isolatedBranch
                        val matches = query.isNotEmpty() && node.label.contains(query, ignoreCase = true)
                        val base = MindmapViewModel.branchColor(node.branchIndex)
                        val left = node.x.toFloat() * scale + ox
                        val top = node.y.toFloat() * scale + oy
                        val width = node.w.toFloat() * scale
                        val height = node.h.toFloat() * scale
                        val alpha = if (isolated) 0.16f else 1f
                        drawRoundRect(
                            color = if (node.depth == 0) base.copy(alpha = 0.2f * alpha) else nodeBackground.copy(alpha = alpha),
                            topLeft = Offset(left, top), size = Size(width, height), cornerRadius = CornerRadius(12f * scale),
                        )
                        drawRoundRect(
                            color = (if (matches) matchAccent else base).copy(alpha = alpha),
                            topLeft = Offset(left, top), size = Size(width, height), cornerRadius = CornerRadius(12f * scale),
                            style = Stroke((if (matches) 2.5f else 1.5f) * scale),
                        )
                        var textY = top + (if (node.depth == 0) 13f else 9f) * scale
                        for (line in node.lines) {
                            val baseStyle = if (node.depth == 0) rootNodeStyle else childNodeStyle
                            val textStyle = baseStyle.copy(fontSize = (baseStyle.fontSize.value * scale).sp, color = if (matches) matchAccent else if (isolated) secondaryText else base)
                            val measured = textMeasurer.measure(AnnotatedString(line), textStyle, constraints = Constraints(maxWidth = (width - 16f * scale).toInt().coerceAtLeast(1)))
                            canvasTextPaint.textSize = baseStyle.fontSize.toPx() * scale
                            canvasTextPaint.color = if (matches) android.graphics.Color.rgb((matchAccent.red * 255).toInt(), (matchAccent.green * 255).toInt(), (matchAccent.blue * 255).toInt()) else if (isolated) android.graphics.Color.GRAY else android.graphics.Color.rgb((primaryText.red * 255).toInt(), (primaryText.green * 255).toInt(), (primaryText.blue * 255).toInt())
                            canvasTextPaint.isFakeBoldText = true
                            drawIntoCanvas { canvas -> canvas.nativeCanvas.drawText(line, left + 8f * scale, textY + measured.size.height, canvasTextPaint) }
                            textY += baseStyle.lineHeight.toPx() * scale
                        }
                        if (node.children.isNotEmpty()) {
                            val mark = if (node.collapsed) "+${node.children.size}" else "−"
                            val measured = textMeasurer.measure(AnnotatedString(mark), badgeStyle, constraints = Constraints(maxWidth = (width - 12f * scale).toInt().coerceAtLeast(1)))
                            canvasTextPaint.textSize = badgeStyle.fontSize.toPx() * scale
                            canvasTextPaint.color = android.graphics.Color.rgb((base.red * 255).toInt(), (base.green * 255).toInt(), (base.blue * 255).toInt())
                            canvasTextPaint.isFakeBoldText = true
                            drawIntoCanvas { canvas -> canvas.nativeCanvas.drawText(mark, left + width - measured.size.width - 8f * scale, top + height - 6f * scale, canvasTextPaint) }
                        }
                    }
                }
            }
            item {
                Text(
                    "Drag to pan · pinch or double-tap to zoom · tap a node to fold or unfold · L1–L3 and All set depth.",
                    style = MaterialTheme.typography.labelSmall,
                    color = colors.onSurfaceVariant,
                )
            }
        }
    }
}

@Composable
private fun SectionKicker(text: String) {
    Text(text.uppercase(), style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant, fontWeight = FontWeight.Bold)
}
