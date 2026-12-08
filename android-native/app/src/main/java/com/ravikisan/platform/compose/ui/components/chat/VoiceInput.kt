package com.ravikisan.platform.compose.ui.components.chat

import android.Manifest
import android.app.Activity
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Bundle
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.platform.LocalContext
import androidx.core.content.ContextCompat

/**
 * Working voice input for the AI chat surfaces (owner 2026-12-08: "fix the
 * gap — make the mic working").
 *
 * The old code fired the `ACTION_RECOGNIZE_SPEECH` intent directly, which
 * dies on every device without the Google voice-search handler. This helper:
 *   1. asks for RECORD_AUDIO at the moment the mic is tapped,
 *   2. uses the in-process [SpeechRecognizer] API when recognition is
 *      available (most devices, incl. without a visible Google intent UI),
 *   3. falls back to the classic intent flow for exotic OEMs.
 */
@Composable
fun rememberVoiceInput(
    langTag: String,
    onResult: (String) -> Unit,
    onError: (String) -> Unit,
): () -> Unit {
    val context = LocalContext.current

    val permissionLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestPermission(),
    ) { granted ->
        if (!granted) onError("Microphone permission is needed for voice input. Allow it in Settings → Apps → Ravikisan → Permissions.")
    }

    var recognizer: SpeechRecognizer? = null
    var listening = false

    DisposableEffect(Unit) {
        onDispose {
            recognizer?.runCatching { destroy() }
            recognizer = null
        }
    }

    fun startSpeechRecognizer() {
        val sr = recognizer ?: SpeechRecognizer.createSpeechRecognizer(context).also { recognizer = it }
        val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
            putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
            putExtra(RecognizerIntent.EXTRA_LANGUAGE, langTag)
            putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, false)
        }
        listening = true
        sr.setRecognitionListener(object : RecognitionListener {
            override fun onResults(results: Bundle) {
                listening = false
                val spoken = results.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull()
                if (!spoken.isNullOrBlank()) onResult(spoken.trim())
                else onError("Didn't catch that — try again.")
            }

            override fun onError(error: Int) {
                listening = false
                val msg = when (error) {
                    SpeechRecognizer.ERROR_NO_MATCH, SpeechRecognizer.ERROR_SPEECH_TIMEOUT ->
                        "Didn't hear anything — try again."
                    SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS ->
                        "Microphone permission is needed for voice input."
                    else -> "Voice input failed ($error). Try typing instead."
                }
                onError(msg)
            }

            override fun onReadyForSpeech(params: Bundle?) {}
            override fun onBeginningOfSpeech() {}
            override fun onRmsChanged(rmsdB: Float) {}
            override fun onBufferReceived(buffer: ByteArray?) {}
            override fun onEndOfSpeech() {}
            override fun onPartialResults(partialResults: Bundle?) {}
            override fun onEvent(eventType: Int, params: Bundle?) {}
        })
        sr.startListening(intent)
    }

    val voiceIntentLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.StartActivityForResult(),
    ) { result ->
        if (result.resultCode == Activity.RESULT_OK) {
            val spoken = result.data?.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS)?.firstOrNull()
            if (!spoken.isNullOrBlank()) onResult(spoken.trim())
        }
    }

    return remember {
        {
            val granted = ContextCompat.checkSelfPermission(context, Manifest.permission.RECORD_AUDIO) ==
                PackageManager.PERMISSION_GRANTED
            if (!granted) {
                permissionLauncher.launch(Manifest.permission.RECORD_AUDIO)
                return@remember
            }
            if (SpeechRecognizer.isRecognitionAvailable(context)) {
                runCatching { startSpeechRecognizer() }.onFailure {
                    // API-level quirks: fall back to the classic intent flow.
                    runCatching { voiceIntentLauncher.launch(voiceIntent(langTag)) }
                        .onFailure { onError("Speech input is not available on this device.") }
                }
            } else {
                runCatching { voiceIntentLauncher.launch(voiceIntent(langTag)) }
                    .onFailure { onError("Speech input is not available on this device.") }
            }
        }
    }
}

private fun voiceIntent(langTag: String): Intent =
    Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
        putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
        putExtra(RecognizerIntent.EXTRA_LANGUAGE, langTag)
    }
