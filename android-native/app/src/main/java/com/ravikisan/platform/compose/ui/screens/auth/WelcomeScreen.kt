package com.ravikisan.platform.compose.ui.screens.auth

import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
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
import com.ravikisan.platform.compose.ui.components.auth.AuthCard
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

private const val WELCOME_SIGN_IN_PAGE = 3

@OptIn(ExperimentalFoundationApi::class)
@Composable
fun WelcomeScreen(
    onLogin: () -> Unit,
    onSignup: () -> Unit,
    onBack: (() -> Unit)? = null,
    modifier: Modifier = Modifier,
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val palette = LocalRnPalette.current
    val colors = MaterialTheme.colorScheme
    val startPage = remember { if (WelcomeIntroStore.hasSeen(context)) WELCOME_SIGN_IN_PAGE else 0 }
    val pagerState = rememberPagerState(initialPage = startPage) { WELCOME_INTRO_PAGES.size + 1 }
    val page = pagerState.currentPage
    val onIntro = page < WELCOME_SIGN_IN_PAGE

    LaunchedEffect(page) {
        if (page == WELCOME_SIGN_IN_PAGE) WelcomeIntroStore.markSeen(context)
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
                trailingAction = if (onIntro) {
                    {
                        Box(
                            modifier = Modifier
                                .clip(CircleShape)
                                .background(welcomePalette.cardFill)
                                .border(1.dp, welcomePalette.cardBorder, CircleShape)
                                .clickable {
                                    scope.launch { pagerState.animateScrollToPage(WELCOME_SIGN_IN_PAGE) }
                                }
                                .padding(horizontal = 16.dp, vertical = 7.dp),
                        ) {
                            Text(
                                text = "Skip",
                                style = MaterialTheme.typography.labelLarge,
                                fontWeight = FontWeight.SemiBold,
                                color = welcomeColors.onBackground,
                            )
                        }
                    }
                } else {
                    null
                },
            )
            Spacer(Modifier.height(14.dp))
            // Segment progress
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                repeat(WELCOME_INTRO_PAGES.size + 1) { index ->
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
                if (index < WELCOME_INTRO_PAGES.size) {
                    WelcomeIntroContent(page = WELCOME_INTRO_PAGES[index])
                } else {
                    WelcomeSignInContent(onLogin = onLogin, onSignup = onSignup)
                }
            }

            if (onIntro) {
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
                            scope.launch { pagerState.animateScrollToPage(page + 1) }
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

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun WelcomeSignInContent(
    onLogin: () -> Unit,
    onSignup: () -> Unit,
) {
    val palette = LocalRnPalette.current
    val colors = MaterialTheme.colorScheme
    Box(
        modifier = Modifier.fillMaxSize(),
        contentAlignment = Alignment.TopCenter,
    ) {
        Column(
            modifier = Modifier
                .widthIn(max = 460.dp)
                .fillMaxSize()
                .verticalScroll(rememberScrollState())
                .padding(top = 18.dp, bottom = 12.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center,
        ) {
            AuthHeroHeader(
                icon = Icons.Filled.School,
                kicker = "YOUR NEB STUDY SPACE",
                title = "Ready to start studying?",
                subtitle = "Notes, past-paper practice, and Veer AI — built for Nepali students.",
            )
            Spacer(Modifier.height(14.dp))
            FlowRow(
                horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally),
                verticalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                listOf("NEB Notes", "Past Papers", "Veer AI").forEach { tag ->
                    Box(
                        modifier = Modifier
                            .clip(CircleShape)
                            .background(palette.cardFill)
                            .border(1.dp, palette.cardBorder, CircleShape)
                            .padding(horizontal = 12.dp, vertical = 5.dp),
                    ) {
                        Text(
                            text = tag,
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.SemiBold,
                            color = colors.onBackground,
                        )
                    }
                }
            }
            Spacer(Modifier.height(22.dp))
            AuthCard {
                Text(
                    "Get started",
                    style = MaterialTheme.typography.headlineSmall,
                    fontWeight = FontWeight.Bold,
                    color = colors.onSurface,
                )
                Text(
                    "Sign in to sync progress, bookmarks, and AI sessions across phone and web.",
                    style = MaterialTheme.typography.bodySmall,
                    color = colors.onSurfaceVariant,
                )
                Button(
                    onClick = onLogin,
                    shape = CircleShape,
                    colors = ButtonDefaults.buttonColors(
                        containerColor = colors.primary,
                        contentColor = colors.onPrimary,
                    ),
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(52.dp),
                ) {
                    Text(
                        "Sign in",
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
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(50.dp)
                        .clip(CircleShape)
                        .background(colors.surfaceVariant.copy(alpha = 0.45f))
                        .border(1.dp, palette.cardBorder, CircleShape)
                        .clickable(onClick = onSignup),
                    contentAlignment = Alignment.Center,
                ) {
                    Text(
                        "Create an account",
                        style = MaterialTheme.typography.labelLarge,
                        fontWeight = FontWeight.SemiBold,
                        color = colors.onSurface,
                    )
                }
            }
            Spacer(Modifier.height(18.dp))
            AuthTrustFooter()
        }
    }
}
