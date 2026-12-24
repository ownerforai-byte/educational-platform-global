package com.ravikisan.platform.compose.ui.screens.chatnepali

import androidx.compose.runtime.Composable
import androidx.hilt.navigation.compose.hiltViewModel
import com.ravikisan.platform.compose.ui.screens.ai.AiModeConsoleScreen
import com.ravikisan.platform.compose.ui.screens.ai.AiModeConsoleViewModel

/**
 * /chat/nepali — the pure-Nepali console deep link. The SAME TutorConsole as
 * /chat with the नेपाली mode preselected (and persisted, exactly as if the
 * chip had been tapped) — `frontend/app/(app)/chat/nepali/page.tsx`.
 * Metadata title: "नेपाली Console — Verner, NEB Class 11 & 12".
 */
@Composable
fun ChatNepaliScreen(
    onNavigate: (String) -> Unit = {},
    viewModel: AiModeConsoleViewModel = hiltViewModel(),
) {
    AiModeConsoleScreen(
        title = "नेपाली Console — Verner, NEB Class 11 & 12",
        initialConsole = "nepali",
        onNavigate = onNavigate,
        viewModel = viewModel,
    )
}