package com.ravikisan.platform.compose.ui.screens.notes

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material3.FilterChip
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.ravikisan.platform.compose.core.design.RnDesign
import com.ravikisan.platform.compose.ui.components.chat.ChatMarkdown

/**
 * The note library: every website note, read off the device.
 *
 * Data: `assets/notes/index.json` + `assets/notes/<class>/<subject>.json`,
 * written by `content-tools/native-note-library.mjs` from
 * the same per-topic records the website's topic pages render. The index
 * carries the class → subject → unit → topic tree and every
 * topic title, so browsing and search need no shard loaded; a shard is read only
 * when a note is opened.
 *
 * Three levels, in the website's own order:
 *  1. class + subject (chips) and a unit/topic tree,
 *  2. one subject's unit list, with that unit's guide on top,
 *  3. the note reader, whose tabs are the website's tabs.
 */
@Composable
fun NoteLibraryScreen(
    onNavigatePath: (String) -> Unit = {},
    modifier: Modifier = Modifier,
) {
    val context = LocalContext.current
    val index = remember { loadNoteIndex(context) }

    if (index.classes.isEmpty()) {
        MissingLibrary()
        return
    }

    var classSlug by rememberSaveable { mutableStateOf(index.classes.first().slug) }
    var subjectSlug by rememberSaveable { mutableStateOf("") }
    var query by rememberSaveable { mutableStateOf("") }
    var openTopic by rememberSaveable { mutableStateOf<String?>(null) }
    var openUnit by rememberSaveable { mutableStateOf<String?>(null) }

    val activeClass = index.classes.firstOrNull { it.slug == classSlug } ?: index.classes.first()
    val activeSubject = activeClass.subjects.firstOrNull { it.slug == subjectSlug }
        ?: activeClass.subjects.firstOrNull()

    // One shard read per opened note; the loader caches, so switching back and
    // forth inside a subject costs nothing.
    val opened = remember(openTopic) {
        val topicId = openTopic ?: return@remember null
        val shardPath = openTopicShard(index, topicId) ?: return@remember null
        val shard = loadNoteShard(context, shardPath)
        val note = shard.notes.firstOrNull { it.id == topicId } ?: return@remember null
        note to shard.unitGuides.firstOrNull { it.slug == note.unitSlug }
    }

    BackHandler(enabled = opened != null || openUnit != null) {
        if (opened != null) openTopic = null else openUnit = null
    }

    if (opened != null) {
        NoteReader(
            note = opened.first,
            unitGuide = opened.second,
            onBack = { openTopic = null },
            onNavigatePath = onNavigatePath,
            modifier = modifier,
        )
        return
    }

    NoteBrowser(
        index = index,
        activeClass = activeClass,
        activeSubject = activeSubject,
        classSlug = classSlug,
        subjectSlug = activeSubject?.slug.orEmpty(),
        query = query,
        openUnit = openUnit,
        onClass = { classSlug = it; subjectSlug = ""; openUnit = null },
        onSubject = { subjectSlug = it; openUnit = null },
        onQuery = { query = it },
        onUnit = { openUnit = if (openUnit == it) null else it },
        onOpenTopic = { openTopic = it },
        modifier = modifier,
    )
}

/** The shard path that holds a topic id (`class-11/physics/unit/file`). */
private fun openTopicShard(index: NoteIndex, topicId: String): String? {
    val cls = topicId.substringBefore('/')
    val subject = topicId.substringAfter('/').substringBefore('/')
    val entry = index.classes.firstOrNull { it.slug == cls } ?: return null
    return entry.subjects.firstOrNull { it.slug == subject }?.shard
}

@Composable
private fun MissingLibrary() {
    Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
        Text(
            "The note library did not ship with this build.",
            style = MaterialTheme.typography.bodyMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
    }
}

@Composable
private fun NoteBrowser(
    index: NoteIndex,
    activeClass: NoteClass,
    activeSubject: NoteSubject?,
    classSlug: String,
    subjectSlug: String,
    query: String,
    openUnit: String?,
    onClass: (String) -> Unit,
    onSubject: (String) -> Unit,
    onQuery: (String) -> Unit,
    onUnit: (String) -> Unit,
    onOpenTopic: (String) -> Unit,
    modifier: Modifier = Modifier,
) {
    val scheme = MaterialTheme.colorScheme
    val needle = query.trim().lowercase()

    // Search runs over the index only: every topic title of every class, so a
    // student finds a class-12 chemistry note without loading any shard.
    val hits = remember(needle) {
        if (needle.length < 2) emptyList()
        else index.classes.flatMap { cls ->
            cls.subjects.flatMap { subject ->
                subject.units.flatMap { unit ->
                    unit.topics
                        .filter { it.title.lowercase().contains(needle) }
                        .map { topic ->
                            NoteHit(
                                id = "${cls.slug}/${subject.slug}/${unit.slug}/${topic.slug}",
                                title = topic.title,
                                context = "${cls.label} · ${subject.label} · ${unit.title}",
                            )
                        }
                }
            }
        }.take(60)
    }

    Box(
        modifier = modifier.fillMaxSize().background(scheme.surfaceContainerLowest),
        contentAlignment = Alignment.TopCenter,
    ) {
        LazyColumn(
            modifier = Modifier.widthIn(max = RnDesign.GridMaxWidth).fillMaxSize(),
            contentPadding = PaddingValues(RnDesign.ScreenPadding),
            verticalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            item(key = "head") {
                Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text(
                        "NOTE LIBRARY",
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.Bold,
                        color = scheme.primary,
                    )
                    Text(
                        "Every website note, offline.",
                        style = MaterialTheme.typography.headlineSmall,
                        fontWeight = FontWeight.Bold,
                        color = scheme.onSurface,
                    )
                    val total = index.classes.sumOf { it.noteCount }
                    Text(
                        "${index.classes.size} classes · $total notes · reads without a connection",
                        style = MaterialTheme.typography.bodySmall,
                        color = scheme.onSurfaceVariant,
                    )
                }
            }

            item(key = "search") {
                OutlinedTextField(
                    value = query,
                    onValueChange = onQuery,
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true,
                    shape = RnDesign.CardShape,
                    placeholder = {
                        Text("Search any topic", style = MaterialTheme.typography.bodySmall)
                    },
                )
            }

            if (needle.length >= 2) {
                if (hits.isEmpty()) {
                    item(key = "no-hits") {
                        Text(
                            "No topic title matches \"$query\".",
                            style = MaterialTheme.typography.bodySmall,
                            color = scheme.onSurfaceVariant,
                            modifier = Modifier.padding(vertical = 16.dp),
                        )
                    }
                } else {
                    item(key = "hits-h") { SectionLabel("${hits.size} matches") }
                    items(hits, key = { "hit:${it.id}" }) { hit ->
                        SimpleRow(title = hit.title, subtitle = hit.context) { onOpenTopic(hit.id) }
                    }
                }
                item(key = "spacer") { Spacer(Modifier.height(8.dp)) }
                return@LazyColumn
            }

            item(key = "classes") {
                LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    items(index.classes, key = { it.slug }) { cls ->
                        FilterChip(
                            selected = cls.slug == classSlug,
                            onClick = { onClass(cls.slug) },
                            label = { Text(cls.label, style = MaterialTheme.typography.labelSmall) },
                        )
                    }
                }
            }

            item(key = "subjects") {
                LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    items(activeClass.subjects, key = { it.slug }) { subject ->
                        FilterChip(
                            selected = subject.slug == subjectSlug,
                            onClick = { onSubject(subject.slug) },
                            label = { Text(subject.label, style = MaterialTheme.typography.labelSmall) },
                        )
                    }
                }
            }

            if (activeSubject == null) {
                item(key = "empty-class") {
                    Text(
                        "This class has no notes yet.",
                        style = MaterialTheme.typography.bodySmall,
                        color = scheme.onSurfaceVariant,
                        modifier = Modifier.padding(vertical = 16.dp),
                    )
                }
                return@LazyColumn
            }

            item(key = "subject-count") {
                Text(
                    "${activeSubject.noteCount} notes · ${activeSubject.units.size} units",
                    style = MaterialTheme.typography.labelMedium,
                    fontWeight = FontWeight.SemiBold,
                    color = scheme.onSurfaceVariant,
                )
            }

            activeSubject.units.forEach { unit ->
                val expanded = openUnit == unit.slug
                item(key = "unit:${unit.slug}") {
                    Surface(
                        onClick = { onUnit(unit.slug) },
                        modifier = Modifier
                            .fillMaxWidth()
                            .border(RnDesign.Hairline, scheme.outlineVariant, RnDesign.CardShape),
                        shape = RnDesign.CardShape,
                        color = scheme.surface,
                    ) {
                        Row(
                            modifier = Modifier.padding(RnDesign.CardPadding),
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Text(
                                if (expanded) "−" else "+",
                                style = MaterialTheme.typography.titleMedium,
                                fontWeight = FontWeight.Bold,
                                color = scheme.primary,
                            )
                            Column(Modifier.weight(1f)) {
                                Text(
                                    unit.title,
                                    style = MaterialTheme.typography.titleSmall,
                                    fontWeight = FontWeight.Bold,
                                    color = scheme.onSurface,
                                )
                                Text(
                                    "${unit.count} topics",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = scheme.onSurfaceVariant,
                                )
                            }
                        }
                    }
                }
                if (expanded) {
                    items(unit.topics, key = { "t:${unit.slug}:${it.slug}" }) { topic ->
                        SimpleRow(
                            title = topic.title,
                            subtitle = unit.title,
                            indent = true,
                        ) {
                            onOpenTopic("${classSlug}/${subjectSlug}/${unit.slug}/${topic.slug}")
                        }
                    }
                }
            }

            item(key = "spacer") { Spacer(Modifier.height(8.dp)) }
        }
    }
}

private data class NoteHit(val id: String, val title: String, val context: String)

@Composable
private fun SimpleRow(
    title: String,
    subtitle: String,
    indent: Boolean = false,
    onClick: () -> Unit,
) {
    val scheme = MaterialTheme.colorScheme
    Surface(
        onClick = onClick,
        modifier = Modifier
            .fillMaxWidth()
            .padding(start = if (indent) 16.dp else 0.dp)
            .border(RnDesign.Hairline, scheme.outlineVariant, RnDesign.RowShape),
        shape = RnDesign.RowShape,
        color = scheme.surfaceVariant.copy(alpha = 0.3f),
    ) {
        Column(Modifier.padding(horizontal = 12.dp, vertical = 10.dp)) {
            Text(
                title,
                style = MaterialTheme.typography.bodyMedium,
                color = scheme.onSurface,
            )
            if (subtitle.isNotBlank()) {
                Text(
                    subtitle,
                    style = MaterialTheme.typography.labelSmall,
                    color = scheme.onSurfaceVariant,
                )
            }
        }
    }
}

