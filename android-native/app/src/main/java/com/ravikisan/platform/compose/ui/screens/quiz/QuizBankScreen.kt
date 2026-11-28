package com.ravikisan.platform.compose.ui.screens.quiz

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier

/**
 * /quiz — Practice Quiz Bank (Wave 3 cluster E). The website route is a pure
 * redirect to /practice (app/(app)/quiz/page.tsx: "Practice has ONE home:
 * /practice"). Native parity: forward straight to the existing Practice screen
 * — no second quiz engine, no duplicated question bank.
 */
@Composable
fun QuizBankScreen(onOpenPractice: () -> Unit = {}) {
    LaunchedEffect(Unit) { onOpenPractice() }
    Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
        Text("Opening Practice…", style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
}