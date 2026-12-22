package com.ravikisan.platform.compose.ui.screens.auth

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.CalendarMonth
import androidx.compose.material.icons.filled.Groups
import androidx.compose.material.icons.filled.LocalFireDepartment
import androidx.compose.material.icons.filled.MenuBook
import androidx.compose.material.icons.filled.Psychology
import androidx.compose.material.icons.filled.Replay
import androidx.compose.material.icons.filled.School
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ravikisan.platform.compose.core.design.RnDesign
import com.ravikisan.platform.compose.data.local.WelcomeIntroStore
import kotlinx.coroutines.launch

internal data class WelcomePagePalette(
    val bg: Color,
    val cardBg: Color,
    val border: Color,
    val iconRing: Color,
    val accent: Color,
    val muted: Color,
)

internal data class WelcomeIntroHighlight(
    val icon: ImageVector,
    val text: String,
)

internal data class WelcomeIntroPage(
    val step: String,
    val badge: String,
    val title: String,
    val subtitle: String,
    val body: String,
    val icon: ImageVector,
    val palette: WelcomePagePalette,
    val highlights: List<WelcomeIntroHighlight>,
)

internal val WELCOME_INTRO_PAGES: List<WelcomeIntroPage> = listOf(
    WelcomeIntroPage(
        step = "01",
        badge = "Every NEB Chapter",
        title = "Master your syllabus in order",
        subtitle = "Notes, past papers & offline packs",
        body = "Move class by class and subject by subject through structured NEB notes, worked answers, and chapter packs ready offline.",
        icon = Icons.Filled.MenuBook,
        palette = WelcomePagePalette(
            bg = Color(0xFF131B36),
            cardBg = Color(0xFF1B264A),
            border = Color(0xFF314275),
            iconRing = Color(0xFF243260),
            accent = Color(0xFF38BDF8),
            muted = Color(0xFFA8B8D8),
        ),
        highlights = listOf(
            WelcomeIntroHighlight(Icons.Filled.MenuBook, "Notes mapped to your exact class & subject"),
            WelcomeIntroHighlight(Icons.Filled.Replay, "Past-paper questions with worked solutions"),
            WelcomeIntroHighlight(Icons.Filled.AutoAwesome, "Chapter packs saved for offline revision"),
        ),
    ),
    WelcomeIntroPage(
        step = "02",
        badge = "Ask Verner AI",
        title = "Get instant help mid-topic",
        subtitle = "Step-by-step explanations & writing aid",
        body = "Open Verner AI from any chapter for step-by-step solutions, concept trees, and instant answers without leaving your notes.",
        icon = Icons.Filled.Psychology,
        palette = WelcomePagePalette(
            bg = Color(0xFF0E2926),
            cardBg = Color(0xFF153834),
            border = Color(0xFF245750),
            iconRing = Color(0xFF1C4741),
            accent = Color(0xFF34D399),
            muted = Color(0xFFA2C9C2),
        ),
        highlights = listOf(
            WelcomeIntroHighlight(Icons.Filled.Psychology, "Step-by-step guidance for tough questions"),
            WelcomeIntroHighlight(Icons.Filled.AutoAwesome, "Writing, grammar and translation help"),
            WelcomeIntroHighlight(Icons.Filled.MenuBook, "Answers tied directly to the page you read"),
        ),
    ),
    WelcomeIntroPage(
        step = "03",
        badge = "Built for learning",
        title = "Fix weak spots with peers",
        subtitle = "Mistake Bank, streaks & referral sparks",
        body = "Track weak topics, stay consistent with streaks, and refer a friend to get 100 sparks each for Verner AI and tier content.",
        icon = Icons.Filled.Groups,
        palette = WelcomePagePalette(
            bg = Color(0xFF231736),
            cardBg = Color(0xFF2F2047),
            border = Color(0xFF4B356E),
            iconRing = Color(0xFF3A2857),
            accent = Color(0xFFF59E0B),
            muted = Color(0xFFC2B3D9),
        ),
        highlights = listOf(
            WelcomeIntroHighlight(Icons.Filled.Replay, "Auto-saved weak spots & 5-minute sprints"),
            WelcomeIntroHighlight(Icons.Filled.CalendarMonth, "Exam countdowns & personal study goals"),
            WelcomeIntroHighlight(Icons.Filled.LocalFireDepartment, "Refer a friend & get 100 sparks for Verner AI and content"),
        ),
    ),
)

@OptIn(ExperimentalFoundationApi::class)
@Composable
fun WelcomeScreen(
    onLogin: () -> Unit,
    onSignup: () -> Unit,
    onHome: () -> Unit = {},
    onBack: (() -> Unit)? = null,
    modifier: Modifier = Modifier,
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val pagerState = rememberPagerState(initialPage = 0) { WELCOME_INTRO_PAGES.size }
    val page = pagerState.currentPage
    val targetPalette = WELCOME_INTRO_PAGES[page].palette
    val bgColor by animateColorAsState(targetPalette.bg, tween(350), label = "welcomeBg")
    val cardBgColor by animateColorAsState(targetPalette.cardBg, tween(350), label = "welcomeCardBg")
    val borderColor by animateColorAsState(targetPalette.border, tween(350), label = "welcomeBorder")
    val accentColor by animateColorAsState(targetPalette.accent, tween(350), label = "welcomeAccent")
    val mutedColor by animateColorAsState(targetPalette.muted, tween(350), label = "welcomeMuted")

    val continueToSignIn = {
        WelcomeIntroStore.markSeen(context)
        onLogin()
    }

    LaunchedEffect(page) {
        if (page == WELCOME_INTRO_PAGES.lastIndex) WelcomeIntroStore.markSeen(context)
    }

    Box(
        modifier = modifier
            .fillMaxSize()
            .background(bgColor),
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .statusBarsPadding()
                .navigationBarsPadding()
                .imePadding()
                .padding(horizontal = 20.dp, vertical = 16.dp),
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Row(
                    modifier = Modifier
                        .clip(CircleShape)
                        .background(cardBgColor)
                        .border(1.dp, borderColor, CircleShape)
                        .padding(horizontal = 12.dp, vertical = 6.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    Box(
                        modifier = Modifier
                            .size(22.dp)
                            .clip(RoundedCornerShape(6.dp))
                            .background(accentColor.copy(alpha = 0.22f)),
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(
                            imageVector = Icons.Filled.School,
                            contentDescription = null,
                            tint = accentColor,
                            modifier = Modifier.size(14.dp),
                        )
                    }
                    Text(
                        text = "Verner",
                        style = MaterialTheme.typography.labelLarge,
                        fontWeight = FontWeight.Bold,
                        color = Color.White,
                    )
                }

                Box(
                    modifier = Modifier
                        .clip(CircleShape)
                        .background(cardBgColor)
                        .border(1.dp, borderColor, CircleShape)
                        .clickable {
                            WelcomeIntroStore.markSeen(context)
                            onHome()
                        }
                        .padding(horizontal = 14.dp, vertical = 6.dp),
                ) {
                    Text(
                        text = "Home",
                        style = MaterialTheme.typography.labelMedium,
                        fontWeight = FontWeight.SemiBold,
                        color = mutedColor,
                    )
                }
            }

            Spacer(Modifier.height(14.dp))
            // 3-segment progress bar
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                repeat(WELCOME_INTRO_PAGES.size) { index ->
                    val active = index == page
                    val passed = index < page
                    Box(
                        modifier = Modifier
                            .weight(1f)
                            .height(4.dp)
                            .clip(CircleShape)
                            .background(
                                when {
                                    active -> accentColor
                                    passed -> Color.White.copy(alpha = 0.72f)
                                    else -> Color.White.copy(alpha = 0.22f)
                                },
                            ),
                    )
                }
            }
            Spacer(Modifier.height(8.dp))

            HorizontalPager(
                state = pagerState,
                modifier = Modifier
                    .fillMaxWidth()
                    .weight(1f),
            ) { index ->
                WelcomeIntroContent(page = WELCOME_INTRO_PAGES[index])
            }

            Spacer(Modifier.height(14.dp))
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                if (page > 0) {
                    OutlinedButton(
                        onClick = { scope.launch { pagerState.animateScrollToPage(page - 1) } },
                        modifier = Modifier
                            .weight(1f)
                            .heightIn(min = 52.dp),
                        shape = RoundedCornerShape(14.dp),
                        border = BorderStroke(1.dp, borderColor),
                        colors = ButtonDefaults.outlinedButtonColors(
                            containerColor = cardBgColor,
                            contentColor = Color.White,
                        ),
                    ) {
                        Text(
                            "Back",
                            style = MaterialTheme.typography.titleSmall,
                            fontWeight = FontWeight.SemiBold,
                        )
                    }
                }
                Button(
                    onClick = {
                        if (page == WELCOME_INTRO_PAGES.lastIndex) {
                            continueToSignIn()
                        } else {
                            scope.launch { pagerState.animateScrollToPage(page + 1) }
                        }
                    },
                    modifier = Modifier
                        .weight(if (page > 0) 1.7f else 1f)
                        .heightIn(min = 52.dp),
                    shape = RoundedCornerShape(14.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = Color.White,
                        contentColor = bgColor,
                    ),
                ) {
                    Icon(
                        Icons.AutoMirrored.Filled.ArrowForward,
                        contentDescription = null,
                        modifier = Modifier.size(18.dp),
                    )
                    Spacer(Modifier.width(8.dp))
                    Text(
                        if (page == WELCOME_INTRO_PAGES.lastIndex) "Start learning" else "Continue",
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.Bold,
                    )
                }
            }
            Spacer(Modifier.height(6.dp))
            Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
                TextButton(onClick = continueToSignIn) {
                    Text(
                        "Already have an account? Log In",
                        style = MaterialTheme.typography.labelLarge,
                        fontWeight = FontWeight.SemiBold,
                        color = mutedColor,
                    )
                }
            }
        }
    }
}

@Composable
private fun WelcomeIntroContent(page: WelcomeIntroPage) {
    val p = page.palette
    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(vertical = 22.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Spacer(Modifier.height(10.dp))
        Box(
            modifier = Modifier
                .size(88.dp)
                .clip(CircleShape)
                .background(p.iconRing)
                .border(1.5.dp, p.border, CircleShape),
            contentAlignment = Alignment.Center,
        ) {
            Icon(
                imageVector = page.icon,
                contentDescription = null,
                tint = p.accent,
                modifier = Modifier.size(38.dp),
            )
        }
        Spacer(Modifier.height(18.dp))
        Box(
            modifier = Modifier
                .clip(RoundedCornerShape(10.dp))
                .background(p.cardBg)
                .border(1.dp, p.border, RoundedCornerShape(10.dp))
                .padding(horizontal = 14.dp, vertical = 6.dp),
        ) {
            Text(
                text = page.badge,
                style = MaterialTheme.typography.labelMedium,
                fontWeight = FontWeight.SemiBold,
                color = Color.White,
            )
        }
        Spacer(Modifier.height(16.dp))
        Text(
            page.title,
            style = MaterialTheme.typography.headlineSmall,
            fontWeight = FontWeight.ExtraBold,
            color = Color.White,
            textAlign = TextAlign.Center,
            modifier = Modifier.widthIn(max = RnDesign.ProseMaxWidth),
        )
        Spacer(Modifier.height(6.dp))
        Text(
            page.subtitle,
            style = MaterialTheme.typography.titleSmall,
            fontWeight = FontWeight.SemiBold,
            color = Color.White.copy(alpha = 0.9f),
            textAlign = TextAlign.Center,
            modifier = Modifier.widthIn(max = RnDesign.ProseMaxWidth),
        )
        Spacer(Modifier.height(12.dp))
        Text(
            page.body,
            style = MaterialTheme.typography.bodyMedium,
            lineHeight = 22.sp,
            color = p.muted,
            textAlign = TextAlign.Center,
            modifier = Modifier.widthIn(max = RnDesign.ProseMaxWidth),
        )
        Spacer(Modifier.height(22.dp))
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .widthIn(max = 520.dp)
                .clip(RoundedCornerShape(18.dp))
                .background(p.cardBg)
                .border(1.dp, p.border, RoundedCornerShape(18.dp))
                .padding(18.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Box(
                    modifier = Modifier
                        .size(20.dp)
                        .clip(CircleShape)
                        .background(p.accent),
                    contentAlignment = Alignment.Center,
                ) {
                    Text(
                        page.step.takeLast(1),
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.ExtraBold,
                        color = p.bg,
                    )
                }
                Text(
                    text = "What you get",
                    style = MaterialTheme.typography.titleSmall,
                    fontWeight = FontWeight.Bold,
                    color = Color.White,
                )
            }
            page.highlights.forEach { highlight ->
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Box(
                        modifier = Modifier
                            .size(32.dp)
                            .clip(CircleShape)
                            .background(p.iconRing),
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(
                            highlight.icon,
                            contentDescription = null,
                            tint = p.accent,
                            modifier = Modifier.size(16.dp),
                        )
                    }
                    Spacer(Modifier.width(12.dp))
                    Text(
                        highlight.text,
                        style = MaterialTheme.typography.bodyMedium,
                        fontWeight = FontWeight.Medium,
                        color = Color.White.copy(alpha = 0.92f),
                    )
                }
            }
        }
    }
}


