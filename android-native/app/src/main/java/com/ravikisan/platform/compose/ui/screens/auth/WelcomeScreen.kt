package com.ravikisan.platform.compose.ui.screens.auth

import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.background
import androidx.compose.foundation.border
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
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Groups
import androidx.compose.material.icons.filled.MenuBook
import androidx.compose.material.icons.filled.Psychology
import androidx.compose.material3.Button
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.remember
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
import com.ravikisan.platform.compose.core.design.RnDesign
import com.ravikisan.platform.compose.data.local.WelcomeIntroStore
import com.ravikisan.platform.compose.ui.components.auth.AuthCard
import com.ravikisan.platform.compose.ui.theme.RnAccent
import com.ravikisan.platform.compose.ui.theme.RnShapes
import kotlinx.coroutines.launch

/**
 * One first-look page of the native welcome intro: a numbered step in our own
 * study space (study library → Veer AI help → studying together), shown the
 * first time a student opens the auth entry. Copy names only features the
 * native app already ships (syllabus study, Veer AI tools, community spaces,
 * streaks/dashboard) — in Verner's own words, on the light theme surface.
 */
internal data class WelcomeIntroPage(
    val step: String,
    val kicker: String,
    val title: String,
    val body: String,
    val icon: ImageVector,
    val accent: Color,
    val highlights: List<String>,
)

/** The three intro pages in visit order; the fourth pager page is sign-in itself. */
internal val WELCOME_INTRO_PAGES: List<WelcomeIntroPage> = listOf(
    WelcomeIntroPage(
        step = "01",
        kicker = "THE STUDY LIBRARY",
        title = "Every NEB chapter, in syllabus order",
        body = "Move class by class and subject by subject through notes, units and past papers — then save a chapter pack to keep revising when you are offline.",
        icon = Icons.Filled.MenuBook,
        accent = RnAccent.blue,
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
        accent = RnAccent.emeraldDeep,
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
        accent = RnAccent.violet,
        highlights = listOf(
            "Discussion spaces for every class and subject",
            "Group chats and direct messages",
            "Streaks, points and achievements that track effort",
        ),
    ),
)

/** Pager page index of the sign-in choices (the original welcome card). */
private const val WELCOME_SIGN_IN_PAGE = 3

/**
 * Welcome / landing screen of the auth flow. Route wiring lives in `RnNavHost`.
 *
 * First visit on a device: a three-page swipeable intro (numbered steps on the
 * light theme surface, with Skip / Back / Continue) that ends at our existing
 * sign-in card — "up to sign-in", in the app's own look. Once finished or
 * skipped, [WelcomeIntroStore] remembers it and later visits land directly on
 * the sign-in choices. The card itself is unchanged from the previous welcome
 * screen: brand, kicker, tagline, trust footer and the two auth actions.
 */
@OptIn(ExperimentalFoundationApi::class)
@Composable
fun WelcomeScreen(
    onLogin: () -> Unit,
    onSignup: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    // Returning students skip the intro entirely and open on the sign-in card.
    val startPage = remember { if (WelcomeIntroStore.hasSeen(context)) WELCOME_SIGN_IN_PAGE else 0 }
    val pagerState = rememberPagerState(initialPage = startPage) { WELCOME_INTRO_PAGES.size + 1 }
    val page = pagerState.currentPage
    val onIntro = page < WELCOME_SIGN_IN_PAGE

    LaunchedEffect(page) {
        if (page == WELCOME_SIGN_IN_PAGE) WelcomeIntroStore.markSeen(context)
    }

    Column(
        modifier = modifier
            .fillMaxSize()
            .statusBarsPadding()
            .imePadding()
            .padding(horizontal = RnDesign.ScreenPadding, vertical = 16.dp),
    ) {
        // Brand row + Skip (intro pages only; the sign-in card needs no escape).
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            BrandMark()
            Spacer(Modifier.weight(1f))
            if (onIntro) {
                TextButton(onClick = {
                    scope.launch { pagerState.animateScrollToPage(WELCOME_SIGN_IN_PAGE) }
                }) {
                    Text("Skip")
                }
            }
        }
        Spacer(Modifier.height(14.dp))
        // Segment progress: three intro steps + the sign-in step.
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
                            if (filled) MaterialTheme.colorScheme.primary
                            else MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.6f),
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
            Spacer(Modifier.height(16.dp))
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                // No Back on the first page — Continue takes the full width there.
                if (page > 0) {
                    OutlinedButton(
                        onClick = {
                            scope.launch { pagerState.animateScrollToPage(page - 1) }
                        },
                        modifier = Modifier
                            .weight(1f)
                            .heightIn(min = 52.dp),
                        shape = RnDesign.ButtonShape,
                    ) {
                        Text("Back")
                    }
                }
                Button(
                    onClick = {
                        scope.launch { pagerState.animateScrollToPage(page + 1) }
                    },
                    modifier = Modifier
                        .weight(if (page > 0) 1.5f else 1f)
                        .heightIn(min = 52.dp),
                    shape = RnDesign.ButtonShape,
                ) {
                    Text(
                        if (page == WELCOME_INTRO_PAGES.lastIndex) "Continue to sign in" else "Continue",
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.SemiBold,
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

/** Compact brand row pinned above the pager — the web AuthShell logo chip + wordmark. */
@Composable
private fun BrandMark() {
    Row(verticalAlignment = Alignment.CenterVertically) {
        Box(
            modifier = Modifier
                .size(40.dp)
                .background(MaterialTheme.colorScheme.primary, RnShapes.xl),
            contentAlignment = Alignment.Center,
        ) {
            Text(
                "V",
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.Bold,
                color = MaterialTheme.colorScheme.onPrimary,
            )
        }
        Spacer(Modifier.width(10.dp))
        Text(
            "Verner",
            style = MaterialTheme.typography.titleLarge,
            fontWeight = FontWeight.Bold,
            color = MaterialTheme.colorScheme.primary,
        )
    }
}

/**
 * One intro page. The column scrolls internally so every line — highlights
 * included — stays reachable on short (e.g. landscape) screens instead of
 * being clipped behind the bottom buttons.
 */
@Composable
private fun WelcomeIntroContent(page: WelcomeIntroPage) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(top = 28.dp, bottom = 8.dp),
    ) {
        // Accent tile marking the step (tinted surface + glyph, theme-adaptive).
        Box(
            modifier = Modifier
                .size(72.dp)
                .clip(RnDesign.CardShape)
                .background(page.accent.copy(alpha = 0.14f))
                .border(RnDesign.Hairline, page.accent.copy(alpha = 0.35f), RnDesign.CardShape),
            contentAlignment = Alignment.Center,
        ) {
            Icon(
                imageVector = page.icon,
                contentDescription = null,
                tint = page.accent,
                modifier = Modifier.size(34.dp),
            )
        }
        Spacer(Modifier.height(20.dp))
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text(
                page.step,
                style = MaterialTheme.typography.labelMedium,
                fontWeight = FontWeight.Bold,
                color = page.accent,
            )
            Text(
                "  ·  ${page.kicker}",
                style = MaterialTheme.typography.labelMedium,
                fontWeight = FontWeight.Bold,
                color = MaterialTheme.colorScheme.primary,
            )
        }
        Spacer(Modifier.height(10.dp))
        Text(
            page.title,
            style = MaterialTheme.typography.headlineMedium,
            fontWeight = FontWeight.Bold,
            color = MaterialTheme.colorScheme.onSurface,
            modifier = Modifier.widthIn(max = RnDesign.ProseMaxWidth),
        )
        Spacer(Modifier.height(10.dp))
        Text(
            page.body,
            style = MaterialTheme.typography.bodyLarge,
            lineHeight = RnDesign.BodyLargeLineHeight,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            modifier = Modifier.widthIn(max = RnDesign.ProseMaxWidth),
        )
        Spacer(Modifier.height(24.dp))
        // Highlights as plain check rows — everything visible, nothing clipped.
        Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
            page.highlights.forEach { highlight ->
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(
                        Icons.Filled.CheckCircle,
                        contentDescription = null,
                        tint = page.accent,
                        modifier = Modifier.size(20.dp),
                    )
                    Spacer(Modifier.width(10.dp))
                    Text(
                        highlight,
                        style = MaterialTheme.typography.bodyMedium,
                        fontWeight = FontWeight.Medium,
                        color = MaterialTheme.colorScheme.onSurface,
                    )
                }
            }
        }
    }
}

/**
 * The final pager page: the original welcome card, unchanged — kicker,
 * tagline, "Welcome back" card with the two auth actions, and the trust
 * footer. Sign-in and account creation continue from here exactly as before.
 */
@Composable
private fun WelcomeSignInContent(
    onLogin: () -> Unit,
    onSignup: () -> Unit,
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(top = 24.dp, bottom = 8.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center,
    ) {
        AuthKicker()
        Spacer(Modifier.height(8.dp))
        Text(
            "Notes, practice and Veer — for Nepali students.",
            style = MaterialTheme.typography.bodyMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            textAlign = TextAlign.Center,
        )
        Spacer(Modifier.height(28.dp))
        AuthCard {
            Text(
                "Welcome back",
                style = MaterialTheme.typography.headlineSmall,
                fontWeight = FontWeight.Bold,
            )
            Text(
                "Sign in to track progress, save bookmarks and manage credits.",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            Button(onClick = onLogin, modifier = Modifier.fillMaxWidth()) {
                Text("Sign in")
            }
            OutlinedButton(onClick = onSignup, modifier = Modifier.fillMaxWidth()) {
                Text("Create an account")
            }
        }
        Spacer(Modifier.height(20.dp))
        AuthTrustFooter()
    }
}
