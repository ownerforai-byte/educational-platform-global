package com.ravikisan.platform.compose.ui.components.shell

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Bookmark
import androidx.compose.material.icons.filled.Calculate
import androidx.compose.material.icons.filled.CalendarMonth
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.DarkMode
import androidx.compose.material.icons.filled.Event
import androidx.compose.material.icons.filled.Forum
import androidx.compose.material.icons.filled.Functions
import androidx.compose.material.icons.filled.HistoryEdu
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.LibraryBooks
import androidx.compose.material.icons.filled.LightMode
import androidx.compose.material.icons.filled.LocalFireDepartment
import androidx.compose.material.icons.filled.MenuBook
import androidx.compose.material.icons.filled.NoteAlt
import androidx.compose.material.icons.filled.Notifications
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.Psychology
import androidx.compose.material.icons.filled.Quiz
import androidx.compose.material.icons.filled.Repeat
import androidx.compose.material.icons.filled.School
import androidx.compose.material.icons.filled.Science
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.SettingsBrightness
import androidx.compose.material.icons.filled.ShowChart
import androidx.compose.material.icons.filled.SmartToy
import androidx.compose.material.icons.filled.SpaceDashboard
import androidx.compose.material.icons.filled.TableChart
import androidx.compose.material.icons.filled.Toll
import androidx.compose.material.icons.filled.TrendingUp
import androidx.compose.material.icons.filled.Campaign
import androidx.compose.material.icons.filled.CloudOff
import androidx.compose.material.icons.filled.Email
import androidx.compose.material.icons.filled.Gavel
import androidx.compose.material.icons.filled.Help
import androidx.compose.material.icons.filled.MonitorHeart
import androidx.compose.material.icons.filled.People
import androidx.compose.material.icons.filled.Policy
import androidx.compose.material.icons.filled.Public
import androidx.compose.material.icons.filled.Tune
import androidx.compose.material.icons.filled.WorkspacePremium
import com.ravikisan.platform.compose.ui.icons.Crown
import com.ravikisan.platform.compose.ui.icons.ShieldCheck
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalDrawerSheet
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.ravikisan.platform.compose.core.theme.ThemeMode
import com.ravikisan.platform.compose.ui.screens.study.StudyAccessLevel
import com.ravikisan.platform.compose.ui.theme.RnShapes

private data class DrawerNavItem(
    val label: String,
    val href: String,
    val icon: ImageVector,
)

private data class DrawerGroup(
    val title: String,
    val items: List<DrawerNavItem>,
)

private val DRAWER_GROUPS: List<DrawerGroup> = listOf(
    DrawerGroup(
        title = "Quick Access",
        items = listOf(
            DrawerNavItem("Home", "/home", Icons.Filled.Home),
            DrawerNavItem("Dashboard", "/dashboard", Icons.Filled.SpaceDashboard),
            DrawerNavItem("My Subjects (Learn)", "/subjects", Icons.Filled.MenuBook),
            DrawerNavItem("Search Library", "/search", Icons.Filled.Search),
            DrawerNavItem("Community", "/ai/community", Icons.Filled.Forum),
            DrawerNavItem("Practice Hub", "/practice", Icons.Filled.Quiz),
            DrawerNavItem("Weekly Planner", "/planner", Icons.Filled.CalendarMonth),
            DrawerNavItem("Spaced Repetition (SRS)", "/srs", Icons.Filled.Repeat),
            DrawerNavItem("My Notes", "/my-notes", Icons.Filled.NoteAlt),
        ),
    ),
    DrawerGroup(
        title = "Veer AI Studio",
        items = listOf(
            DrawerNavItem("AI Tools Hub", "/ai", Icons.Filled.AutoAwesome),
            DrawerNavItem("Veer Study Chat", "/chat", Icons.Filled.SmartToy),
            DrawerNavItem("Math & Derivation Solver", "/ai/math", Icons.Filled.Calculate),
            DrawerNavItem("Detail", "/ai/deep-dive", Icons.Filled.Psychology),
            DrawerNavItem("Diagram", "/ai/diagrams", Icons.Filled.Science),
            DrawerNavItem("Adaptive AI Quiz", "/ai-quiz", Icons.Filled.Quiz),
            DrawerNavItem("Subject Classrooms", "/ai/subjects", Icons.Filled.School),
            DrawerNavItem("Nepali Language Tutor", "/chat/nepali", Icons.Filled.MenuBook),
            DrawerNavItem("English Grammar Console", "/chat/grammar", Icons.Filled.MenuBook),
            DrawerNavItem("AI Conversation History", "/ai/history", Icons.Filled.HistoryEdu),
        ),
    ),
    DrawerGroup(
        title = "Curriculum & Notes",
        items = listOf(
            DrawerNavItem("Class 11 Notes", "/class-11-notes", Icons.Filled.MenuBook),
            DrawerNavItem("Class 12 Notes", "/class-12-notes", Icons.Filled.School),
            DrawerNavItem("Class 6 Notes", "/class-6-notes", Icons.Filled.MenuBook),
            DrawerNavItem("Class 7 Notes", "/class-7-notes", Icons.Filled.MenuBook),
            DrawerNavItem("Class 8 Notes", "/class-8-notes", Icons.Filled.MenuBook),
            DrawerNavItem("Class 9 Notes", "/class-9-notes", Icons.Filled.MenuBook),
            DrawerNavItem("Class 10 Notes", "/class-10-notes", Icons.Filled.MenuBook),
            DrawerNavItem("Official Syllabus", "/syllabus", Icons.Filled.LibraryBooks),
            DrawerNavItem("Notes Archive", "/notes", Icons.Filled.MenuBook),
            DrawerNavItem("Past Year Questions (PYQs)", "/pyqs", Icons.Filled.HistoryEdu),
            DrawerNavItem("Formula Sheets", "/formulas", Icons.Filled.Functions),
            DrawerNavItem("Formula Derivations", "/derivations", Icons.Filled.Functions),
            DrawerNavItem("Theorems & Proofs", "/theorems", Icons.Filled.Functions),
            DrawerNavItem("Practical Manuals", "/practical", Icons.Filled.Science),
        ),
    ),
    DrawerGroup(
        title = "Labs & Reference",
        items = listOf(
            DrawerNavItem("3D Virtual Labs", "/lab", Icons.Filled.Science),
            DrawerNavItem("Periodic Table", "/periodic-table", Icons.Filled.TableChart),
            DrawerNavItem("Advanced Periodic Table", "/ad-p-table", Icons.Filled.TableChart),
            DrawerNavItem("Science Graph Bank", "/science-graph-bank", Icons.Filled.ShowChart),
            DrawerNavItem("Visuals & Mindmaps", "/mindmap", Icons.Filled.Science),
            DrawerNavItem("Knowledge Hubs", "/knowledge", Icons.Filled.LibraryBooks),
            DrawerNavItem("Loksewa GK", "/loksewa", Icons.Filled.LibraryBooks),
            DrawerNavItem("World Knowledge", "/world-knowledge", Icons.Filled.LibraryBooks),
            DrawerNavItem("Exam Countdown", "/exam-countdown", Icons.Filled.Event),
        ),
    ),
    DrawerGroup(
        title = "Account & Desk",
        items = listOf(
            DrawerNavItem("My Profile", "/profile", Icons.Filled.Person),
            DrawerNavItem("Learning Progress", "/progress", Icons.Filled.TrendingUp),
            DrawerNavItem("Streaks & Badges", "/streaks", Icons.Filled.LocalFireDepartment),
            DrawerNavItem("Saved Bookmarks", "/bookmarks", Icons.Filled.Bookmark),
            DrawerNavItem("Notifications", "/notifications", Icons.Filled.Notifications),
            DrawerNavItem("Spark Wallet", "/credits", Icons.Filled.Toll),
            DrawerNavItem("Settings", "/settings", Icons.Filled.Settings),
        ),
    ),
    DrawerGroup(
        title = "Website & Help",
        items = listOf(
            DrawerNavItem("Website", "https://harindrasah.com.np", Icons.Filled.Public),
            DrawerNavItem("Help Center", "/help", Icons.Filled.Help),
            DrawerNavItem("Contact Us", "/contact", Icons.Filled.Email),
            DrawerNavItem("Official Sources", "/official-sources", Icons.Filled.LibraryBooks),
            DrawerNavItem("Changelog", "/changelog", Icons.Filled.Campaign),
            DrawerNavItem("Service Status", "/status", Icons.Filled.CloudOff),
            DrawerNavItem("Privacy Policy", "https://harindrasah.com.np/legal/privacy", Icons.Filled.Policy),
            DrawerNavItem("Terms of Use", "https://harindrasah.com.np/legal/terms", Icons.Filled.Gavel),
        ),
    ),
)

/**
 * Owner rail (navigation.ts ownerItems + the /owner layout tools) — rendered
 * only for the operator account, exactly like the website hides the whole
 * "Owner" section from everyone else.
 */
private val DRAWER_OWNER_GROUP: DrawerGroup = DrawerGroup(
    title = "Owner",
    items = listOf(
        DrawerNavItem("Owner Console", "/owner", Icons.Filled.Crown),
        DrawerNavItem("User Management", "/owner/users", Icons.Filled.People),
        DrawerNavItem("Sparks", "/owner/credits", Icons.Filled.Toll),
        DrawerNavItem("Platform Settings", "/owner/settings", Icons.Filled.Settings),
        DrawerNavItem("Plans & Sections", "/owner/sections", Icons.Filled.Tune),
        DrawerNavItem("Upgrade Approvals", "/owner/premium", Icons.Filled.WorkspacePremium),
        DrawerNavItem("Activity Log", "/owner/activity", Icons.Filled.MonitorHeart),
        DrawerNavItem("Controller", "/controller", Icons.Filled.ShieldCheck),
    ),
)

@Composable
fun AppDrawerSheet(
    state: AppShellUiState,
    themeMode: ThemeMode,
    onSelectTheme: (ThemeMode) -> Unit,
    onNavigateHref: (String) -> Unit,
    onSignIn: () -> Unit,
    onClose: () -> Unit,
) {
    val colors = MaterialTheme.colorScheme
    ModalDrawerSheet(
        drawerContainerColor = colors.surface,
        drawerContentColor = colors.onSurface,
        modifier = Modifier
            .width(308.dp)
            .fillMaxHeight(),
    ) {
        Column(Modifier.fillMaxHeight()) {
            // Drawer Header
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp, vertical = 12.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Box(
                    modifier = Modifier
                        .size(32.dp)
                        .clip(RnShapes.md)
                        .background(Brush.linearGradient(listOf(colors.primary, colors.primary.copy(alpha = 0.72f)))),
                    contentAlignment = Alignment.Center,
                ) {
                    Text(
                        text = "R",
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.ExtraBold,
                        color = colors.onPrimary,
                    )
                }
                Spacer(Modifier.width(10.dp))
                Column(Modifier.weight(1f)) {
                    Text(
                        text = "verner",
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.Bold,
                        maxLines = 1,
                        softWrap = false,
                    )
                    Text(
                        text = state.user?.email ?: "${accessLabel(state.access)} Mode",
                        style = MaterialTheme.typography.labelSmall,
                        color = colors.onSurfaceVariant,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                    )
                }
                IconButton(onClick = onClose) {
                    Icon(Icons.Filled.Close, contentDescription = "Close navigation menu")
                }
            }

            // Instant Theme Switcher Bar
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp, vertical = 6.dp)
                    .clip(RnShapes.lg)
                    .background(colors.surfaceVariant.copy(alpha = 0.5f))
                    .border(1.dp, colors.outline.copy(alpha = 0.5f), RnShapes.lg)
                    .padding(4.dp),
                horizontalArrangement = Arrangement.spacedBy(4.dp),
            ) {
                listOf(
                    Triple(ThemeMode.LIGHT, "Light", Icons.Filled.LightMode),
                    Triple(ThemeMode.DARK, "Dark", Icons.Filled.DarkMode),
                    Triple(ThemeMode.SYSTEM, "Auto", Icons.Filled.SettingsBrightness),
                ).forEach { (mode, label, icon) ->
                    val selected = themeMode == mode
                    Row(
                        modifier = Modifier
                            .weight(1f)
                            .clip(RnShapes.md)
                            .background(if (selected) colors.primary else colors.surface.copy(alpha = 0f))
                            .clickable { onSelectTheme(mode) }
                            .padding(vertical = 6.dp),
                        horizontalArrangement = Arrangement.Center,
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Icon(
                            imageVector = icon,
                            contentDescription = null,
                            modifier = Modifier.size(14.dp),
                            tint = if (selected) colors.onPrimary else colors.onSurfaceVariant,
                        )
                        Spacer(Modifier.width(4.dp))
                        Text(
                            text = label,
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.SemiBold,
                            color = if (selected) colors.onPrimary else colors.onSurfaceVariant,
                        )
                    }
                }
            }

            if (state.user == null) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 16.dp, vertical = 6.dp)
                        .clip(RnShapes.lg)
                        .background(colors.primary)
                        .clickable {
                            onClose()
                            onSignIn()
                        }
                        .padding(vertical = 10.dp),
                    horizontalArrangement = Arrangement.Center,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Text(
                        text = "Sign in / Create account",
                        style = MaterialTheme.typography.labelLarge,
                        fontWeight = FontWeight.Bold,
                        color = colors.onPrimary,
                    )
                }
            }

            HorizontalDivider(
                modifier = Modifier.padding(top = 6.dp),
                color = colors.outline.copy(alpha = 0.5f),
            )

            // Owner rail: the website hides the whole "Owner" section from
            // every non-owner (navigation.ts ownerOnly), so it is appended
            // only when the viewer's rung is OWNER.
            val groups = if (state.access == StudyAccessLevel.OWNER) {
                DRAWER_GROUPS + DRAWER_OWNER_GROUP
            } else {
                DRAWER_GROUPS
            }
            LazyColumn(
                modifier = Modifier.weight(1f),
                contentPadding = PaddingValues(horizontal = 12.dp, vertical = 10.dp),
                verticalArrangement = Arrangement.spacedBy(2.dp),
            ) {
                groups.forEach { group ->
                    item(key = "hdr:${group.title}") {
                        Text(
                            text = group.title.uppercase(),
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.ExtraBold,
                            color = colors.primary,
                            modifier = Modifier.padding(start = 8.dp, top = 12.dp, bottom = 4.dp),
                        )
                    }
                    items(group.items, key = { "${group.title}:${it.href}" }) { item ->
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RnShapes.lg)
                                .clickable {
                                    onClose()
                                    onNavigateHref(item.href)
                                }
                                .padding(horizontal = 10.dp, vertical = 9.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(28.dp)
                                    .clip(CircleShape)
                                    .background(colors.primary.copy(alpha = 0.10f)),
                                contentAlignment = Alignment.Center,
                            ) {
                                Icon(
                                    imageVector = item.icon,
                                    contentDescription = null,
                                    modifier = Modifier.size(15.dp),
                                    tint = colors.primary,
                                )
                            }
                            Spacer(Modifier.width(10.dp))
                            Text(
                                text = item.label,
                                style = MaterialTheme.typography.bodyMedium,
                                fontWeight = FontWeight.Medium,
                                color = colors.onSurface,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                            )
                        }
                    }
                }
            }
        }
    }
}
