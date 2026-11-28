package com.ravikisan.platform.compose.ui.screens.ai

import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect

/**
 * /ai/search — the website consolidated Veer Curriculum Search under the
 * canonical /search route and this page REDIRECTS every request (with the
 * query string) so bookmarked links keep working
 * (`frontend/app/(app)/ai/search/page.tsx`). The native surface does the
 * same: it renders nothing and forwards straight to the live Search screen.
 */
@Composable
fun AiSearchRedirectScreen(onNavigate: (String) -> Unit) {
    LaunchedEffect(Unit) {
        onNavigate(com.ravikisan.platform.compose.navigation.Routes.SEARCH)
    }
}