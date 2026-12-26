package com.ravikisan.platform.compose.core.error

import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import java.io.IOException
import java.net.ConnectException
import java.net.SocketTimeoutException
import java.net.UnknownHostException

enum class AppErrorKind {
    NO_INTERNET,
    SERVER_UNREACHABLE,
    TIMEOUT,
    SESSION_EXPIRED,
    RATE_LIMITED,
    NOT_FOUND,
    GENERIC,
}

data class AppErrorEvent(
    val kind: AppErrorKind,
    val title: String,
    val message: String,
    val httpCode: Int? = null,
    val timestampMs: Long = System.currentTimeMillis(),
)

/**
 * Single app-wide error bus connecting OkHttp network failures, HTTP status
 * codes, and screen-level errors to the sticky global red error banner.
 */
object AppErrorBus {
    private val _currentError = MutableStateFlow<AppErrorEvent?>(null)
    val currentError: StateFlow<AppErrorEvent?> = _currentError.asStateFlow()

    private val _retryEpoch = MutableStateFlow(0)
    val retryEpoch: StateFlow<Int> = _retryEpoch.asStateFlow()

    fun report(
        kind: AppErrorKind,
        title: String,
        message: String,
        httpCode: Int? = null,
    ) {
        if (kind == AppErrorKind.SERVER_UNREACHABLE ||
            httpCode in 500..599 ||
            title.contains("Server unreachable", ignoreCase = true) ||
            title.contains("Internal server", ignoreCase = true)
        ) {
            return
        }
        _currentError.value = AppErrorEvent(
            kind = kind,
            title = title,
            message = message,
            httpCode = httpCode,
        )
    }

    fun reportHttpStatus(code: Int, path: String = "") {
        when {
            code == 401 -> report(
                kind = AppErrorKind.SESSION_EXPIRED,
                title = "Session expired",
                message = "Please sign in again to continue.",
                httpCode = code,
            )
            code == 402 || code == 429 -> report(
                kind = AppErrorKind.RATE_LIMITED,
                title = if (code == 402) "Limit reached" else "Too many requests",
                message = if (code == 402) "Upgrade or wait to continue using this feature."
                else "Slow down a moment and tap Retry.",
                httpCode = code,
            )
            code in 500..599 -> report(
                kind = AppErrorKind.SERVER_UNREACHABLE,
                title = "Server unreachable",
                message = "Service is temporarily unavailable. Check Downloads or Retry.",
                httpCode = code,
            )
        }
    }

    fun reportNetworkException(error: Throwable) {
        when (error) {
            is UnknownHostException, is ConnectException -> report(
                kind = AppErrorKind.NO_INTERNET,
                title = "No internet connection",
                message = "Showing offline content. Tap Retry when back online.",
            )
            is SocketTimeoutException -> report(
                kind = AppErrorKind.TIMEOUT,
                title = "Connection timed out",
                message = "The server took too long to respond. Tap Retry.",
            )
            is IOException -> report(
                kind = AppErrorKind.NO_INTERNET,
                title = "Network error",
                message = error.message?.takeIf { it.isNotBlank() } ?: "Could not reach server.",
            )
            else -> report(
                kind = AppErrorKind.GENERIC,
                title = "Something went wrong",
                message = error.message?.takeIf { it.isNotBlank() } ?: "Unexpected error occurred.",
            )
        }
    }

    fun clear() {
        _currentError.value = null
    }

    fun clearTransientOnSuccess() {
        val current = _currentError.value?.kind ?: return
        if (current == AppErrorKind.NO_INTERNET ||
            current == AppErrorKind.SERVER_UNREACHABLE ||
            current == AppErrorKind.TIMEOUT
        ) {
            _currentError.value = null
        }
    }

    fun triggerRetry() {
        _currentError.value = null
        _retryEpoch.value += 1
    }
}
