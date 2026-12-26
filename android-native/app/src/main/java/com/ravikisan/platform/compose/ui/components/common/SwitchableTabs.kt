package com.ravikisan.platform.compose.ui.components.common

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ScrollableTabRow
import androidx.compose.material3.Surface
import androidx.compose.material3.Tab
import androidx.compose.material3.TabRowDefaults
import androidx.compose.material3.TabRowDefaults.tabIndicatorOffset
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.snapshotFlow
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.flow.distinctUntilChanged
import kotlinx.coroutines.launch

/**
 * Root-level tab descriptor used by [SwitchableTabsContainer] so every tab
 * strip in the app shares one swipe-and-tap switchable architecture.
 */
data class SwitchableTabItem(
    val id: String,
    val label: String,
    val icon: ImageVector? = null,
    val badge: String? = null,
    val enabled: Boolean = true,
)

enum class SwitchableTabStyle {
    SURFACE_SCROLLABLE,
    PRIMARY_HEADER_SCROLLABLE,
    PRIMARY_HEADER_FIXED,
    PILL_ROW,
}

/**
 * Reusable root container pairing a synchronized tab bar with a Compose
 * [HorizontalPager]. Tapping a tab animates the pager; swiping horizontally
 * updates [selectedIndex]. Optional [canSwitch] lets screens intercept tab
 * switches (e.g. unsaved-draft dialogs in Support).
 *
 * Give this composable a bounded height (`Modifier.weight(1f)` inside a
 * `Column`, or an explicit `.height(...)` inside a `LazyColumn`).
 */
@Composable
fun SwitchableTabsContainer(
    tabs: List<SwitchableTabItem>,
    selectedIndex: Int,
    onSelectIndex: (Int) -> Unit,
    modifier: Modifier = Modifier,
    style: SwitchableTabStyle = SwitchableTabStyle.SURFACE_SCROLLABLE,
    headerContainerColor: Color = MaterialTheme.colorScheme.primary,
    headerContentColor: Color = MaterialTheme.colorScheme.onPrimary,
    tabBarPaddingHorizontal: androidx.compose.ui.unit.Dp = 0.dp,
    userScrollEnabled: Boolean = true,
    beyondViewportPageCount: Int = 1,
    canSwitch: (fromIndex: Int, toIndex: Int) -> Boolean = { _, _ -> true },
    pageContent: @Composable (index: Int) -> Unit,
) {
    if (tabs.isEmpty()) return

    val safeSelected = selectedIndex.coerceIn(0, tabs.lastIndex)
    val pagerState = rememberPagerState(initialPage = safeSelected) { tabs.size }
    val scope = rememberCoroutineScope()
    val currentSelected by rememberUpdatedState(safeSelected)
    val currentOnSelect by rememberUpdatedState(onSelectIndex)
    val currentCanSwitch by rememberUpdatedState(canSwitch)

    // External state change -> scroll pager smoothly.
    LaunchedEffect(safeSelected, tabs.size) {
        if (pagerState.currentPage != safeSelected) {
            pagerState.animateScrollToPage(safeSelected)
        }
    }

    // Horizontal swipe -> update selectedIndex (respecting canSwitch).
    LaunchedEffect(pagerState) {
        snapshotFlow { pagerState.settledPage }
            .distinctUntilChanged()
            .collect { page ->
                if (page != currentSelected) {
                    if (currentCanSwitch(currentSelected, page)) {
                        currentOnSelect(page)
                    } else {
                        pagerState.animateScrollToPage(currentSelected)
                    }
                }
            }
    }

    fun selectTab(index: Int) {
        if (index == currentSelected || !tabs[index].enabled) return
        if (!currentCanSwitch(currentSelected, index)) return
        currentOnSelect(index)
        scope.launch {
            pagerState.animateScrollToPage(index)
        }
    }

    Column(modifier = modifier) {
        when (style) {
            SwitchableTabStyle.SURFACE_SCROLLABLE -> {
                ScrollableTabRow(
                    selectedTabIndex = safeSelected,
                    edgePadding = if (tabBarPaddingHorizontal > 0.dp) tabBarPaddingHorizontal else 12.dp,
                    divider = {},
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    tabs.forEachIndexed { index, tab ->
                        val active = index == safeSelected
                        Tab(
                            selected = active,
                            enabled = tab.enabled,
                            onClick = { selectTab(index) },
                            icon = tab.icon?.let { vec ->
                                { Icon(imageVector = vec, contentDescription = null) }
                            },
                            text = {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(4.dp),
                                ) {
                                    Text(
                                        text = tab.label,
                                        style = MaterialTheme.typography.labelLarge,
                                        fontWeight = if (active) FontWeight.Bold else FontWeight.Medium,
                                        maxLines = 1,
                                    )
                                    tab.badge?.takeIf { it.isNotBlank() }?.let { badge ->
                                        Text(
                                            text = badge,
                                            style = MaterialTheme.typography.labelSmall,
                                            fontWeight = FontWeight.Bold,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = 0.65f),
                                            maxLines = 1,
                                        )
                                    }
                                }
                            },
                        )
                    }
                }
            }

            SwitchableTabStyle.PRIMARY_HEADER_SCROLLABLE -> {
                ScrollableTabRow(
                    selectedTabIndex = safeSelected,
                    containerColor = headerContainerColor,
                    contentColor = headerContentColor,
                    edgePadding = if (tabBarPaddingHorizontal > 0.dp) tabBarPaddingHorizontal else 8.dp,
                    divider = {},
                    indicator = { tabPositions ->
                        if (safeSelected in tabPositions.indices) {
                            TabRowDefaults.SecondaryIndicator(
                                modifier = Modifier
                                    .tabIndicatorOffset(tabPositions[safeSelected])
                                    .padding(horizontal = 12.dp),
                                height = 3.dp,
                                color = headerContentColor,
                            )
                        }
                    },
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    tabs.forEachIndexed { index, tab ->
                        val active = index == safeSelected
                        Tab(
                            selected = active,
                            enabled = tab.enabled,
                            onClick = { selectTab(index) },
                            selectedContentColor = headerContentColor,
                            unselectedContentColor = headerContentColor.copy(alpha = 0.72f),
                            text = {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(5.dp),
                                ) {
                                    tab.icon?.let { vec ->
                                        Icon(
                                            imageVector = vec,
                                            contentDescription = null,
                                            modifier = Modifier.size(16.dp),
                                        )
                                    }
                                    Text(
                                        text = tab.label,
                                        style = MaterialTheme.typography.labelLarge,
                                        fontWeight = if (active) FontWeight.Bold else FontWeight.Medium,
                                        maxLines = 1,
                                    )
                                }
                            },
                        )
                    }
                }
            }

            SwitchableTabStyle.PRIMARY_HEADER_FIXED -> {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(headerContainerColor),
                ) {
                    tabs.forEachIndexed { index, tab ->
                        val active = index == safeSelected
                        Column(
                            modifier = Modifier
                                .weight(1f)
                                .clickable(enabled = tab.enabled) { selectTab(index) }
                                .padding(top = 6.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                        ) {
                            tab.icon?.let { vec ->
                                Icon(
                                    imageVector = vec,
                                    contentDescription = tab.label,
                                    tint = if (active) headerContentColor else headerContentColor.copy(alpha = 0.7f),
                                    modifier = Modifier.size(19.dp),
                                )
                                Spacer(Modifier.height(3.dp))
                            }
                            Text(
                                text = tab.label,
                                fontSize = 11.sp,
                                fontWeight = if (active) FontWeight.Bold else FontWeight.Medium,
                                color = if (active) headerContentColor else headerContentColor.copy(alpha = 0.75f),
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                            )
                            Spacer(Modifier.height(6.dp))
                            Box(
                                modifier = Modifier
                                    .fillMaxWidth(0.68f)
                                    .height(2.5.dp)
                                    .background(
                                        if (active) headerContentColor else Color.Transparent,
                                        CircleShape,
                                    ),
                            )
                        }
                    }
                }
            }

            SwitchableTabStyle.PILL_ROW -> {
                Surface(
                    shape = RoundedCornerShape(16.dp),
                    color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.65f),
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = tabBarPaddingHorizontal, vertical = 4.dp),
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .horizontalScroll(rememberScrollState())
                            .padding(4.dp),
                        horizontalArrangement = Arrangement.spacedBy(4.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        tabs.forEachIndexed { index, tab ->
                            val active = index == safeSelected
                            Surface(
                                onClick = { selectTab(index) },
                                enabled = tab.enabled,
                                shape = RoundedCornerShape(12.dp),
                                color = if (active) MaterialTheme.colorScheme.surface else Color.Transparent,
                                shadowElevation = if (active) 1.dp else 0.dp,
                            ) {
                                Row(
                                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 8.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(5.dp),
                                ) {
                                    tab.icon?.let { vec ->
                                        Icon(
                                            imageVector = vec,
                                            contentDescription = null,
                                            tint = if (active) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurfaceVariant,
                                            modifier = Modifier.size(16.dp),
                                        )
                                    }
                                    Text(
                                        text = tab.label,
                                        style = MaterialTheme.typography.labelMedium.copy(fontSize = 12.5.sp),
                                        fontWeight = if (active) FontWeight.Bold else FontWeight.Medium,
                                        color = if (active) MaterialTheme.colorScheme.onSurface else MaterialTheme.colorScheme.onSurfaceVariant,
                                        maxLines = 1,
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }

        HorizontalPager(
            state = pagerState,
            userScrollEnabled = userScrollEnabled,
            beyondViewportPageCount = beyondViewportPageCount,
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth(),
        ) { page ->
            pageContent(page)
        }
    }
}
