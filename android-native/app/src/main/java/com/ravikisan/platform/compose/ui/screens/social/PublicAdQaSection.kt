package com.ravikisan.platform.compose.ui.screens.social

import android.content.Context
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyListScope
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.FilterChip
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.ravikisan.platform.compose.ui.components.ads.CeeSetAdGate
import com.ravikisan.platform.compose.ui.components.ads.RewardedAdManager
import com.ravikisan.platform.compose.ui.components.common.SwitchableTabItem
import com.ravikisan.platform.compose.ui.components.common.SwitchableTabStyle
import com.ravikisan.platform.compose.ui.components.common.SwitchableTabsContainer
import org.json.JSONObject

private val RESOURCE_CLASSES = listOf(
    "class-11" to "Class 11",
    "class-12" to "Class 12",
)

private val RESOURCE_SUBJECTS = listOf(
    "physics" to "Physics",
    "chemistry" to "Chemistry",
    "biology" to "Biology",
    "mathematics" to "Mathematics",
    "english" to "English",
    "nepali" to "Nepali",
)

/**
 * Small public Q&A document bundled at `assets/public-resources/public-qa.json`
 * (mirrored in `docs/PUBLIC_AD_QA.md`) and unlocked for everyone via a reward ad.
 */
data class PublicQaItem(
    val id: String,
    val classSlug: String,
    val classLabel: String,
    val subjectSlug: String,
    val subject: String,
    val unit: String,
    val question: String,
    val answer: String,
    val steps: List<String>,
)

private const val AD_PREFS_NAME = "community_public_resources_ad"
private const val AD_UNLOCK_UNTIL_KEY = "unlock_until_ms"
const val PUBLIC_RESOURCES_AD_UNLOCK_HOURS: Long = 24
private const val UNLOCK_DURATION_MS: Long = PUBLIC_RESOURCES_AD_UNLOCK_HOURS * 60L * 60L * 1000L

fun isPublicResourcesAdUnlocked(context: Context, nowMs: Long = System.currentTimeMillis()): Boolean {
    val prefs = context.getSharedPreferences(AD_PREFS_NAME, Context.MODE_PRIVATE)
    return prefs.getLong(AD_UNLOCK_UNTIL_KEY, 0L) > nowMs
}

fun markPublicResourcesAdUnlocked(context: Context, nowMs: Long = System.currentTimeMillis()) {
    context.getSharedPreferences(AD_PREFS_NAME, Context.MODE_PRIVATE)
        .edit()
        .putLong(AD_UNLOCK_UNTIL_KEY, nowMs + UNLOCK_DURATION_MS)
        .apply()
}

fun loadPublicQaDoc(context: Context): List<PublicQaItem> = runCatching {
    val raw = context.assets.open("public-resources/public-qa.json")
        .bufferedReader(Charsets.UTF_8)
        .use { it.readText() }
    val root = JSONObject(raw)
    val arr = root.optJSONArray("items") ?: return emptyList()
    buildList {
        for (i in 0 until arr.length()) {
            val obj = arr.optJSONObject(i) ?: continue
            val stepsJson = obj.optJSONArray("steps")
            val steps = buildList {
                if (stepsJson != null) {
                    for (j in 0 until stepsJson.length()) {
                        val s = stepsJson.optString(j).trim()
                        if (s.isNotEmpty()) add(s)
                    }
                }
            }
            val question = obj.optString("question").trim()
            val answer = obj.optString("answer").trim()
            if (question.isNotEmpty() && answer.isNotEmpty()) {
                add(
                    PublicQaItem(
                        id = obj.optString("id", "qa-$i"),
                        classSlug = obj.optString("classSlug", "class-11"),
                        classLabel = obj.optString("classLabel", "Class 11"),
                        subjectSlug = obj.optString("subjectSlug"),
                        subject = obj.optString("subject", "General"),
                        unit = obj.optString("unit"),
                        question = question,
                        answer = answer,
                        steps = steps,
                    ),
                )
            }
        }
    }
}.getOrDefault(emptyList())

@Composable
fun PublicAdQaSection(
    items: List<PublicQaItem>,
    modifier: Modifier = Modifier,
    footerContent: (LazyListScope.() -> Unit)? = null,
) {
    val context = LocalContext.current
    var selectedClass by rememberSaveable { mutableStateOf(RESOURCE_CLASSES.first().first) }
    var selectedSubjectIndex by rememberSaveable { mutableIntStateOf(0) }
    var adInFlight by remember { mutableStateOf(false) }

    LaunchedEffect(Unit) {
        RewardedAdManager.preloadAll(context)
    }

    val subjectTabs = remember {
        RESOURCE_SUBJECTS.map { (slug, label) -> SwitchableTabItem(id = slug, label = label) }
    }

    fun switchWithRealAd(targetClass: String, targetSubjectIdx: Int): Boolean {
        val safeIdx = targetSubjectIdx.coerceIn(0, RESOURCE_SUBJECTS.lastIndex)
        if (targetClass == selectedClass && safeIdx == selectedSubjectIndex) return true
        if (adInFlight) return false
        adInFlight = true
        var finished = false
        CeeSetAdGate.showAdNow(context) {
            finished = true
            adInFlight = false
            selectedClass = targetClass
            selectedSubjectIndex = safeIdx
            RewardedAdManager.preloadAll(context)
        }
        val completedSync = finished
        return completedSync
    }

    Column(modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Row(
            Modifier
                .fillMaxWidth()
                .horizontalScroll(rememberScrollState())
                .padding(horizontal = 16.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            RESOURCE_CLASSES.forEach { (slug, label) ->
                FilterChip(
                    selected = selectedClass == slug,
                    onClick = {
                        if (selectedClass != slug) {
                            switchWithRealAd(slug, selectedSubjectIndex)
                        }
                    },
                    label = { Text(label) },
                )
            }
        }

        SwitchableTabsContainer(
            tabs = subjectTabs,
            selectedIndex = selectedSubjectIndex,
            onSelectIndex = { idx -> selectedSubjectIndex = idx },
            canSwitch = { _, toIdx -> switchWithRealAd(selectedClass, toIdx) },
            style = SwitchableTabStyle.SURFACE_SCROLLABLE,
            tabBarPaddingHorizontal = 16.dp,
            modifier = Modifier.weight(1f).fillMaxWidth(),
        ) { pageIdx ->
            val subjectSlug = RESOURCE_SUBJECTS[pageIdx.coerceIn(0, RESOURCE_SUBJECTS.lastIndex)].first
            val pageItems = remember(items, selectedClass, subjectSlug) {
                items.filter { it.classSlug == selectedClass && it.subjectSlug == subjectSlug }
            }
            LazyColumn(
                modifier = Modifier.fillMaxSize(),
                contentPadding = PaddingValues(horizontal = 16.dp, vertical = 10.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                if (pageItems.isEmpty()) {
                    item(key = "empty-$selectedClass-$subjectSlug") {
                        Surface(
                            shape = RoundedCornerShape(14.dp),
                            color = MaterialTheme.colorScheme.surface,
                            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.6f)),
                            modifier = Modifier.fillMaxWidth(),
                        ) {
                            Text(
                                "Daily contents will be added here soon.",
                                style = MaterialTheme.typography.bodyMedium,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                                modifier = Modifier.padding(16.dp),
                            )
                        }
                    }
                } else {
                    items(pageItems, key = { it.id }) { qa ->
                        Surface(
                            shape = RoundedCornerShape(14.dp),
                            color = MaterialTheme.colorScheme.surface,
                            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.6f)),
                            modifier = Modifier.fillMaxWidth(),
                        ) {
                            Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                Row(
                                    Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                                ) {
                                    Text(
                                        qa.subject,
                                        style = MaterialTheme.typography.labelSmall,
                                        color = MaterialTheme.colorScheme.primary,
                                        fontWeight = FontWeight.SemiBold,
                                    )
                                    if (qa.unit.isNotBlank()) {
                                        Text(
                                            "• ${qa.unit}",
                                            style = MaterialTheme.typography.labelSmall,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                                        )
                                    }
                                }
                                Text(
                                    qa.question,
                                    style = MaterialTheme.typography.bodyMedium,
                                    fontWeight = FontWeight.SemiBold,
                                )
                                Surface(
                                    shape = RoundedCornerShape(10.dp),
                                    color = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.55f),
                                ) {
                                    Column(Modifier.padding(10.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                        Text(
                                            "Answer: ${qa.answer}",
                                            style = MaterialTheme.typography.bodySmall,
                                            color = MaterialTheme.colorScheme.onPrimaryContainer,
                                            fontWeight = FontWeight.Medium,
                                        )
                                        qa.steps.forEach { step ->
                                            Text(
                                                "• $step",
                                                style = MaterialTheme.typography.bodySmall,
                                                color = MaterialTheme.colorScheme.onPrimaryContainer.copy(alpha = 0.9f),
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
                footerContent?.invoke(this)
            }
        }
    }
}
