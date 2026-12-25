package com.ravikisan.platform.compose.ui.screens.studyplan

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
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
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.rounded.AutoAwesome
import androidx.compose.material.icons.rounded.CalendarToday
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.CloudDone
import androidx.compose.material.icons.rounded.CloudQueue
import androidx.compose.material.icons.rounded.RadioButtonUnchecked
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material.icons.rounded.TrendingUp
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ravikisan.platform.compose.core.contract.LearnerNamespaces
import com.ravikisan.platform.compose.core.contract.LearningEventDto
import com.ravikisan.platform.compose.core.contract.StudyPlanRecord
import com.ravikisan.platform.compose.core.logic.LearnerIntelligenceEngine
import com.ravikisan.platform.compose.data.repository.LearnerIntelligenceRepository
import kotlinx.coroutines.launch
import java.time.Instant

private val TealTop = Color(0xFF0E7490)
private val TealDeep = Color(0xFF095873)
private val CardBorder = Color(0xFFE2E8F0)

/**
 * `/study-plan` — Unified Learner Intelligence Study Plan Hub (Android).
 * Shows Exam Readiness, live sync status (`lastSyncedAt` / `pendingSyncCount`),
 * ROI-ranked recommendations, active/saved plans, Regenerate Today's Plan,
 * and upcoming exam countdowns.
 */
@Composable
fun StudyPlanHubScreen(
    onBack: () -> Unit,
    onNavigateRoute: (String) -> Unit,
    onSyncRequested: (suspend () -> Unit)? = null,
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()

    LaunchedEffect(Unit) {
        LearnerIntelligenceRepository.loadLocal(context)
        if (onSyncRequested != null) onSyncRequested()
    }

    val profile by LearnerIntelligenceRepository.profile.collectAsStateWithLifecycle()
    val countdowns by LearnerIntelligenceRepository.countdowns.collectAsStateWithLifecycle()
    val plansEnv by LearnerIntelligenceRepository.plans.collectAsStateWithLifecycle()
    val lastSyncedAt by LearnerIntelligenceRepository.lastSyncedAt.collectAsStateWithLifecycle()
    val pendingSyncCount by LearnerIntelligenceRepository.pendingSyncCount.collectAsStateWithLifecycle()

    val readiness = LearnerIntelligenceEngine.computeExamReadiness(profile, countdowns)
    val recommendations = LearnerIntelligenceEngine.buildRecommendations(profile, countdowns)
    val activePlans = plansEnv.plans.filter { it.deletedAt == null && it.status == "active" }
    val otherPlans = plansEnv.plans.filter { it.deletedAt == null && it.status != "active" }
    val activeCountdowns = countdowns.items
        .filter { it.deletedAt == null && it.isActive }
        .sortedBy { it.examDateAD }

    Scaffold(
        topBar = {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(Brush.verticalGradient(listOf(TealTop, TealDeep)))
                    .statusBarsPadding()
                    .padding(horizontal = 8.dp, vertical = 10.dp),
            ) {
                IconButton(onClick = onBack, modifier = Modifier.align(Alignment.CenterStart)) {
                    Icon(Icons.AutoMirrored.Rounded.ArrowBack, contentDescription = "Back", tint = Color.White)
                }
                Column(horizontalAlignment = Alignment.CenterHorizontally, modifier = Modifier.align(Alignment.Center)) {
                    Text(
                        "Study Plan",
                        color = Color.White,
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold,
                    )
                    Text(
                        text = if (pendingSyncCount > 0) {
                            "$pendingSyncCount pending · saved locally"
                        } else if (!lastSyncedAt.isNullOrBlank()) {
                            "Synced"
                        } else {
                            "Offline-ready"
                        },
                        color = Color.White.copy(alpha = 0.85f),
                        fontSize = 10.sp,
                    )
                }
                IconButton(
                    onClick = { scope.launch { onSyncRequested?.invoke() } },
                    modifier = Modifier.align(Alignment.CenterEnd),
                ) {
                    Icon(
                        if (pendingSyncCount > 0) Icons.Rounded.CloudQueue else Icons.Rounded.CloudDone,
                        contentDescription = "Sync",
                        tint = Color.White,
                    )
                }
            }
        },
    ) { innerPadding ->
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            // Exam Readiness Card
            item {
                Surface(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(18.dp),
                    color = MaterialTheme.colorScheme.surface,
                    border = BorderStroke(1.dp, CardBorder),
                ) {
                    Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                Icon(Icons.Rounded.TrendingUp, contentDescription = null, tint = TealDeep, modifier = Modifier.size(18.dp))
                                Text("Exam Readiness", fontWeight = FontWeight.Bold, fontSize = 14.sp)
                            }
                            Surface(
                                shape = RoundedCornerShape(999.dp),
                                color = when (readiness.urgencyLabel) {
                                    "critical" -> Color(0xFFFEE2E2)
                                    "upcoming" -> Color(0xFFFEF3C7)
                                    else -> Color(0xFFE0F2FE)
                                },
                            ) {
                                Text(
                                    text = readiness.nearestExamTitle?.let { "${readiness.daysToNearestExam}d · $it" } ?: "No exam set",
                                    color = when (readiness.urgencyLabel) {
                                        "critical" -> Color(0xFFB91C1C)
                                        "upcoming" -> Color(0xFFB45309)
                                        else -> TealDeep
                                    },
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.SemiBold,
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis,
                                )
                            }
                        }
                        Row(verticalAlignment = Alignment.Bottom, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Text("${readiness.score}%", fontSize = 28.sp, fontWeight = FontWeight.ExtraBold, color = TealDeep)
                            Text(
                                "Mastery ${readiness.averageMastery}% · SRS ${readiness.averageSrsRetention}% · ${readiness.assessedTopics} topics",
                                fontSize = 11.sp,
                                color = Color(0xFF64748B),
                                modifier = Modifier.padding(bottom = 4.dp),
                            )
                        }
                        LinearProgressIndicator(
                            progress = { (readiness.score / 100f).coerceIn(0f, 1f) },
                            modifier = Modifier.fillMaxWidth().height(8.dp).clip(RoundedCornerShape(999.dp)),
                            color = TealDeep,
                            trackColor = Color(0xFFE2E8F0),
                        )
                    }
                }
            }

            // ROI-Ranked Recommendations
            if (recommendations.isNotEmpty()) {
                item {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        Icon(Icons.Rounded.AutoAwesome, contentDescription = null, tint = Color(0xFFD97706), modifier = Modifier.size(16.dp))
                        Text("Next Best Actions", fontWeight = FontWeight.Bold, fontSize = 14.sp)
                    }
                }
                items(recommendations.take(4), key = { it.id }) { rec ->
                    Surface(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable { onNavigateRoute(rec.href) },
                        shape = RoundedCornerShape(14.dp),
                        color = Color(0xFFF8FBFD),
                        border = BorderStroke(1.dp, Color(0xFFCDE4F2)),
                    ) {
                        Column(Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            Text(rec.title, fontSize = 13.sp, fontWeight = FontWeight.Bold, color = TealDeep)
                            Text(rec.reason, fontSize = 11.5.sp, color = Color(0xFF475569))
                        }
                    }
                }
            }

            // Quick Create Plan
            item {
                Button(
                    onClick = {
                        val nowIso = Instant.now().toString()
                        val base = StudyPlanRecord(
                            id = "plan_${System.currentTimeMillis()}",
                            title = "Daily Adaptive Plan",
                            targetExam = profile.targetExam.ifBlank { activeCountdowns.firstOrNull()?.title ?: "NEB" },
                            examId = activeCountdowns.firstOrNull()?.id,
                            createdAt = nowIso,
                            updatedAt = nowIso,
                            status = "active",
                        )
                        val seeded = LearnerIntelligenceEngine.regenerateTodayPlan(base, profile, countdowns)
                        LearnerIntelligenceRepository.upsertPlan(context, null, seeded)
                    },
                    modifier = Modifier.fillMaxWidth(),
                    colors = ButtonDefaults.buttonColors(containerColor = TealDeep),
                    shape = RoundedCornerShape(12.dp),
                ) {
                    Icon(Icons.Rounded.AutoAwesome, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(Modifier.size(6.dp))
                    Text("Generate Adaptive Plan for Today", fontWeight = FontWeight.Bold)
                }
            }

            // Active Plans
            items(activePlans, key = { it.id }) { plan ->
                val doneCount = plan.tasks.count { it.status == "completed" }
                val totalCount = plan.tasks.size
                Surface(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(16.dp),
                    color = MaterialTheme.colorScheme.surface,
                    border = BorderStroke(1.dp, CardBorder),
                ) {
                    Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Column(Modifier.weight(1f)) {
                                Text(plan.title, fontWeight = FontWeight.Bold, fontSize = 14.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                Text("$doneCount/$totalCount completed · ${plan.targetExam}", fontSize = 11.sp, color = Color(0xFF64748B))
                            }
                            OutlinedButton(
                                onClick = { LearnerIntelligenceRepository.regenerateToday(context, null, plan.id) },
                                contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp),
                                shape = RoundedCornerShape(10.dp),
                            ) {
                                Icon(Icons.Rounded.Refresh, contentDescription = null, modifier = Modifier.size(14.dp))
                                Spacer(Modifier.size(4.dp))
                                Text("Regenerate", fontSize = 11.sp)
                            }
                        }

                        plan.tasks.forEach { task ->
                            val isDone = task.status == "completed"
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(Color(0xFFF8FAFC))
                                    .clickable {
                                        val nowIso = Instant.now().toString()
                                        val nextStatus = if (isDone) "pending" else "completed"
                                        val updatedTasks = plan.tasks.map {
                                            if (it.id == task.id) {
                                                it.copy(
                                                    status = nextStatus,
                                                    completedAt = if (!isDone) nowIso else null,
                                                    updatedAt = nowIso,
                                                )
                                            } else it
                                        }
                                        val allDone = updatedTasks.isNotEmpty() && updatedTasks.all { it.status == "completed" }
                                        LearnerIntelligenceRepository.upsertPlan(
                                            context,
                                            null,
                                            plan.copy(
                                                tasks = updatedTasks,
                                                status = if (allDone) "completed" else plan.status,
                                            ),
                                        )
                                        if (!isDone) {
                                            LearnerIntelligenceRepository.recordEvent(
                                                context,
                                                null,
                                                LearningEventDto(
                                                    eventId = "evt_task_${plan.id}_${task.id}_${nowIso.take(10)}",
                                                    eventType = "study_plan_completed",
                                                    subject = task.subject,
                                                    topic = task.topic,
                                                    source = "study_plan",
                                                    timestamp = nowIso,
                                                ),
                                            )
                                        }
                                    }
                                    .padding(horizontal = 10.dp, vertical = 8.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(8.dp),
                            ) {
                                Icon(
                                    if (isDone) Icons.Rounded.CheckCircle else Icons.Rounded.RadioButtonUnchecked,
                                    contentDescription = null,
                                    tint = if (isDone) Color(0xFF16A34A) else Color(0xFF94A3B8),
                                    modifier = Modifier.size(18.dp),
                                )
                                Column(Modifier.weight(1f)) {
                                    Text(
                                        task.topic.ifBlank { task.subject },
                                        fontSize = 12.5.sp,
                                        fontWeight = FontWeight.SemiBold,
                                        textDecoration = if (isDone) TextDecoration.LineThrough else null,
                                    )
                                    Text(
                                        "${task.subject} · ${task.durationMinutes} min",
                                        fontSize = 10.5.sp,
                                        color = Color(0xFF64748B),
                                    )
                                }
                            }
                        }
                    }
                }
            }

            if (otherPlans.isNotEmpty()) {
                item {
                    Text("Saved & Completed (${otherPlans.size})", fontWeight = FontWeight.Bold, fontSize = 13.sp, color = Color(0xFF475569))
                }
                items(otherPlans, key = { it.id }) { plan ->
                    Surface(
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(12.dp),
                        color = Color.White,
                        border = BorderStroke(1.dp, CardBorder),
                    ) {
                        Row(
                            Modifier.padding(12.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Column(Modifier.weight(1f)) {
                                Text(plan.title, fontSize = 12.5.sp, fontWeight = FontWeight.SemiBold)
                                Text(plan.status.uppercase(), fontSize = 10.sp, color = Color(0xFF64748B))
                            }
                            if (plan.status == "paused") {
                                OutlinedButton(
                                    onClick = {
                                        LearnerIntelligenceRepository.upsertPlan(context, null, plan.copy(status = "active"))
                                    },
                                ) {
                                    Text("Resume", fontSize = 11.sp)
                                }
                            }
                        }
                    }
                }
            }

            // Upcoming Countdowns
            if (activeCountdowns.isNotEmpty()) {
                item {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        Icon(Icons.Rounded.CalendarToday, contentDescription = null, tint = TealDeep, modifier = Modifier.size(16.dp))
                        Text("Upcoming Exams", fontWeight = FontWeight.Bold, fontSize = 14.sp)
                    }
                }
                items(activeCountdowns, key = { it.id }) { exam ->
                    Surface(
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(12.dp),
                        color = Color(0xFFF8FBFD),
                        border = BorderStroke(1.dp, CardBorder),
                    ) {
                        Row(
                            Modifier.padding(horizontal = 12.dp, vertical = 10.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Column {
                                Text(exam.title, fontSize = 13.sp, fontWeight = FontWeight.Bold)
                                Text(
                                    if (exam.calendar == "BS") "${exam.examDate} BS · ${exam.examDateAD}" else exam.examDateAD,
                                    fontSize = 11.sp,
                                    color = Color(0xFF64748B),
                                )
                            }
                            Text(
                                "v${LearnerNamespaces.SCHEMA_VERSION}",
                                fontSize = 10.sp,
                                color = Color(0xFF94A3B8),
                            )
                        }
                    }
                }
            }
        }
    }
}
