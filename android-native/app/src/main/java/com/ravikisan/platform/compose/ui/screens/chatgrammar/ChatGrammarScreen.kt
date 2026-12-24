package com.ravikisan.platform.compose.ui.screens.chatgrammar

import androidx.compose.runtime.Composable
import androidx.hilt.navigation.compose.hiltViewModel
import com.ravikisan.platform.compose.ui.screens.ai.AiModeConsoleScreen
import com.ravikisan.platform.compose.ui.screens.ai.AiModeConsoleViewModel

/**
 * /chat/grammar — the English grammar console deep link. The SAME
 * TutorConsole as /chat with the Grammar mode preselected (and persisted) —
 * `frontend/app/(app)/chat/grammar/page.tsx`. Grammar is taught origin-first,
 * with citations and a mastery plan (server console rules).
 */
@Composable
fun ChatGrammarScreen(
    onNavigate: (String) -> Unit = {},
    viewModel: AiModeConsoleViewModel = hiltViewModel(),
) {
    AiModeConsoleScreen(
        title = "Grammar Console — Verner, NEB Class 11 & 12",
        initialConsole = "grammar",
        onNavigate = onNavigate,
        viewModel = viewModel,
    )
}