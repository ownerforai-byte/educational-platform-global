package com.ravikisan.platform.compose.core

import android.util.Log
import kotlinx.coroutines.CoroutineExceptionHandler

/**
 * Shared exception handler attached to standalone [kotlinx.coroutines.CoroutineScope]
 * instances (fire-and-forget token/notification/AI tasks) so uncaught async
 * errors never bubble to the thread's uncaught handler and terminate the app.
 */
val safeCoroutineExceptionHandler = CoroutineExceptionHandler { _, throwable ->
    runCatching {
        Log.e("RnSafeCoroutine", "Uncaught coroutine error", throwable)
    }
}
