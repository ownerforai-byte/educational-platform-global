package com.ravikisan.platform.compose.ui.screens.auth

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
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Groups
import androidx.compose.material.icons.filled.MenuBook
import androidx.compose.material.icons.filled.Psychology
import androidx.compose.material.icons.filled.School
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ravikisan.platform.compose.core.design.RnDesign
import com.ravikisan.platform.compose.data.local.WelcomeIntroStore
import com.ravikisan.platform.compose.ui.theme.LocalRnPalette
import com.ravikisan.platform.compose.ui.theme.RnShapes
import com.ravikisan.platform.compose.ui.theme.RnWelcomeThemeScope
import kotlinx.coroutines.launch

internal data class WelcomeIntroPage(
    val step: String,
    val kicker: String,
    val title: String,
    val body: String,
    val icon: ImageVector,
    val highlights: List<String>,
)

internal val WELCOME_INTRO_PAGES: List<WelcomeIntroPage> = listOf(
    WelcomeIntroPage(
        step = "01",
        kicker = "THE STUDY LIBRARY",
        title = "Every NEB chapter, in syllabus order",
        body = "Move class by class and subject by subject through notes, units and past papers — then save a chapter pack to keep revising when you are offline.",
        icon = Icons.Filled.MenuBook,
        highlights = listOf(
            "Notes mapped to your class and subject",
            "Past-paper questions with worked answers",
            "Chapter packs saved for offline study",
        ),
    ),
    WelcomeIntroPage(
        step = "02",
        kicker = "ASK VEER WHEN STUCK",
        title = "Help arrives mid-topic",
        body = "Open Veer AI Tools from any chapter for step-by-step explanations, writing support and instant answers — in plain language, without leaving your notes.",
        icon = Icons.Filled.Psychology,
        highlights = listOf(
            "Step-by-step guidance for tough questions",
            "Writing, grammar and translation help",
            "Answers tied to the chapter you are reading",
        ),
    ),
    WelcomeIntroPage(
        step = "03",
        kicker = "STUDY TOGETHER",
        title = "Keep pace with your class",
        body = "Ask questions in your class and subject discussion spaces, message your study group, and watch your streak and points grow on your dashboard.",
        icon = Icons.Filled.Groups,
        highlights = listOf(
            "Discussion spaces for every class and subject",
            "Group chats and direct messages",
            "Streaks, points and achievements that track effort",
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
    // Pressing "Continue to sign in" is an explicit sign-in intent: mark the
    // intro seen so AUTH_LOGIN's first-run redirect (which exists to stop
    // header/Settings entries bypassing the intro) doesn't bounce back here.
    val continueToSignIn = {
        WelcomeIntroStore.markSeen(context)
        onLogin()
    }

    LaunchedEffect(page) {
        if (page == WELCOME_INTRO_PAGES.lastIndex) WelcomeIntroStore.markSeen(context)
    }

    RnWelcomeThemeScope(modifier = modifier) {
        val welcomePalette = LocalRnPalette.current
        val welcomeColors = MaterialTheme.colorScheme
        Column(
            modifier = Modifier
                .fillMaxSize()
                .statusBarsPadding()
                .navigationBarsPadding()
                .imePadding()
                .padding(horizontal = RnDesign.ScreenPadding, vertical = 16.dp),
        ) {
            AuthTopBar(
                onBack = onBack,
                trailingAction = {
                    // Owner 2026-12-14: the old "Skip" pill (which jumped to
                    // sign-in) is now "Home" — students who just want the app
                    // go straight in; sign-in stays on the lower CTA.
                    Box(
                        modifier = Modifier
                            .clip(CircleShape)
                            .background(welcomePalette.cardFill)
                            .border(1.dp, welcomePalette.cardBorder, CircleShape)
                            .clickable(onClick = onHome)
                            .padding(horizontal = 16.dp, vertical = 7.dp),
                    ) {
                        Text(
                            text = "Home",
                            style = MaterialTheme.typography.labelLarge,
                            fontWeight = FontWeight.SemiBold,
                            color = welcomeColors.onBackground,
                        )
                    }
                },
            )
            Spacer(Modifier.height(14.dp))
            // Segment progress
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                repeat(WELCOME_INTRO_PAGES.size) { index ->
                    val filled = index <= page
                    Box(
                        modifier = Modifier
                            .weight(1f)
                            .height(4.dp)
                            .clip(RnDesign.PillShape)
                            .background(
                                if (filled) welcomeColors.primary
                                else welcomeColors.onBackground.copy(alpha = 0.25f),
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
                    Box(
                        modifier = Modifier
                            .weight(1f)
                            .heightIn(min = 52.dp)
                            .clip(CircleShape)
                            .background(welcomePalette.cardFill)
                            .border(1.dp, welcomePalette.cardBorder, CircleShape)
                            .clickable {
                                scope.launch { pagerState.animateScrollToPage(page - 1) }
                            },
                        contentAlignment = Alignment.Center,
                    ) {
                        Text(
                            "Back",
                            style = MaterialTheme.typography.titleSmall,
                            fontWeight = FontWeight.SemiBold,
                            color = welcomeColors.onBackground,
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
                        .weight(if (page > 0) 1.5f else 1f)
                        .heightIn(min = 52.dp),
                    shape = CircleShape,
                    colors = ButtonDefaults.buttonColors(
                        containerColor = welcomeColors.primary,
                        contentColor = welcomeColors.onPrimary,
                    ),
                ) {
                    Text(
                        if (page == WELCOME_INTRO_PAGES.lastIndex) "Continue to sign in" else "Continue",
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.Bold,
                    )
                    Spacer(Modifier.width(8.dp))
                    Icon(
                        Icons.AutoMirrored.Filled.ArrowForward,
                        contentDescription = null,
                        modifier = Modifier.size(18.dp),
                    )
                }
            }
            // Owner 2026-12-14: a persistent lower CTA — "Continue to sign in"
            // sits under the pager on every page, so reaching sign-in never
            // depends on paging to the end.
            Spacer(Modifier.height(10.dp))
            Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
                TextButton(onClick = continueToSignIn) {
                    Text(
                        "Continue to sign in",
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.Bold,
                        color = welcomeColors.primary,
                    )
                }
            }
        }
    }
}

@Composable
private fun WelcomeIntroContent(page: WelcomeIntroPage) {
    val palette = LocalRnPalette.current
    val colors = MaterialTheme.colorScheme
    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(vertical = 18.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Box(
            modifier = Modifier
                .size(86.dp)
                .clip(CircleShape)
                .background(palette.cardFill),
            contentAlignment = Alignment.Center,
        ) {
            Box(
                modifier = Modifier
                    .size(64.dp)
                    .clip(CircleShape)
                    .background(colors.primaryContainer)
                    .border(1.dp, palette.cardBorder, CircleShape),
                contentAlignment = Alignment.Center,
            ) {
                Icon(
                    imageVector = page.icon,
                    contentDescription = null,
                    tint = colors.onPrimaryContainer,
                    modifier = Modifier.size(30.dp),
                )
            }
        }
        Spacer(Modifier.height(14.dp))
        Box(
            modifier = Modifier
                .clip(CircleShape)
                .background(palette.cardFill)
                .border(1.dp, palette.cardBorder, CircleShape)
                .padding(horizontal = 14.dp, vertical = 5.dp),
        ) {
            Text(
                text = page.kicker,
                style = MaterialTheme.typography.labelSmall.copy(letterSpacing = 0.8.sp),
                fontWeight = FontWeight.Bold,
                color = colors.onBackground,
            )
        }
        Spacer(Modifier.height(12.dp))
        Text(
            page.title,
            style = MaterialTheme.typography.headlineMedium,
            fontWeight = FontWeight.ExtraBold,
            color = colors.onBackground,
            textAlign = TextAlign.Center,
            modifier = Modifier.widthIn(max = RnDesign.ProseMaxWidth),
        )
        Spacer(Modifier.height(10.dp))
        Text(
            page.body,
            style = MaterialTheme.typography.bodyLarge,
            lineHeight = RnDesign.BodyLargeLineHeight,
            color = colors.onSurfaceVariant,
            textAlign = TextAlign.Center,
            modifier = Modifier.widthIn(max = RnDesign.ProseMaxWidth),
        )
        Spacer(Modifier.height(20.dp))
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .widthIn(max = 520.dp)
                .clip(RnShapes.xxl)
                .background(palette.cardFill)
                .border(1.dp, palette.cardBorder, RnShapes.xxl)
                .padding(18.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Text(
                text = "Highlights · ${page.step}",
                style = MaterialTheme.typography.labelLarge,
                fontWeight = FontWeight.Bold,
                color = colors.onSurface,
            )
            page.highlights.forEach { highlight ->
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(
                        Icons.Filled.CheckCircle,
                        contentDescription = null,
                        tint = colors.primary,
                        modifier = Modifier.size(18.dp),
                    )
                    Spacer(Modifier.width(10.dp))
                    Text(
                        highlight,
                        style = MaterialTheme.typography.bodyMedium,
                        fontWeight = FontWeight.Medium,
                        color = colors.onSurface,
                    )
                }
            }
        }
    }
}


