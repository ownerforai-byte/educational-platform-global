package com.ravikisan.platform.compose.ui.components.shell

import android.content.Context
import android.media.AudioAttributes
import android.media.AudioFormat
import android.media.AudioTrack
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.hapticfeedback.HapticFeedback
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalHapticFeedback
import kotlinx.coroutines.flow.StateFlow
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.Executors
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.sin

/**
 * Context-aware interaction cues so every gesture sounds warm, subtle, and
 * human-pleasing instead of a harsh system beep.
 */
enum class SensoryCue {
    /** Soft woody tap for chips, cards, and secondary controls. */
    TAP,

    /** Warm two-note marimba glide for bottom-bar and primary tab switches. */
    NAV_TAB,

    /** Gentle rising chime when enabling a toggle or bookmark. */
    TOGGLE_ON,

    /** Soft descending muted note when disabling a toggle. */
    TOGGLE_OFF,

    /** Uplifting harmonic chime for saves, completions, and correct answers. */
    SUCCESS,

    /** Crisp upward pluck when sending a message or publishing a post. */
    SEND,

    /** Low, calm muted thud for gentle error or blocked-action feedback. */
    SOFT_ERROR,
}

/**
 * Zero-asset PCM sensory-feedback engine for app-wide haptics and calm,
 * musical UI sounds. Everything is gated by [SensoryPreferences] so Settings
 * switches take effect immediately:
 *
 *  - Vibration -> Compose [LocalHapticFeedback] (no extra permission needed).
 *  - Sound -> Pre-synthesized 24 kHz 16-bit mono PCM sine + subtle 2nd-harmonic
 *    buffers shaped with smooth cosine attack/release envelopes (no harsh clicks,
 *    no external audio files), played on a single background executor.
 *  - Smoothness -> exposed via [rememberSmoothness] for animation consumers.
 */
object SensoryFeedback {
    private const val SAMPLE_RATE = 24_000
    private val audioExecutor = Executors.newSingleThreadExecutor { runnable ->
        Thread(runnable, "rn-sensory-audio").apply { isDaemon = true }
    }
    private val pcmCache = ConcurrentHashMap<SensoryCue, ShortArray>()

    private data class Note(
        val freqStartHz: Double,
        val freqEndHz: Double,
        val durationMs: Int,
        val gain: Double,
        val secondHarmonic: Double = 0.14,
        val gapAfterMs: Int = 0,
    )

    private fun scoreFor(cue: SensoryCue): List<Note> = when (cue) {
        SensoryCue.TAP -> listOf(
            Note(freqStartHz = 420.0, freqEndHz = 360.0, durationMs = 28, gain = 0.18, secondHarmonic = 0.08),
        )
        SensoryCue.NAV_TAB -> listOf(
            Note(freqStartHz = 523.25, freqEndHz = 523.25, durationMs = 34, gain = 0.15, secondHarmonic = 0.14, gapAfterMs = 8),
            Note(freqStartHz = 783.99, freqEndHz = 783.99, durationMs = 56, gain = 0.17, secondHarmonic = 0.10),
        )
        SensoryCue.TOGGLE_ON -> listOf(
            Note(freqStartHz = 440.0, freqEndHz = 587.33, durationMs = 55, gain = 0.17, secondHarmonic = 0.16),
        )
        SensoryCue.TOGGLE_OFF -> listOf(
            Note(freqStartHz = 523.25, freqEndHz = 392.0, durationMs = 52, gain = 0.14, secondHarmonic = 0.08),
        )
        SensoryCue.SUCCESS -> listOf(
            Note(freqStartHz = 659.25, freqEndHz = 659.25, durationMs = 55, gain = 0.18, secondHarmonic = 0.18, gapAfterMs = 14),
            Note(freqStartHz = 880.0, freqEndHz = 880.0, durationMs = 95, gain = 0.20, secondHarmonic = 0.16),
        )
        SensoryCue.SEND -> listOf(
            Note(freqStartHz = 493.88, freqEndHz = 659.25, durationMs = 46, gain = 0.17, secondHarmonic = 0.12),
        )
        SensoryCue.SOFT_ERROR -> listOf(
            Note(freqStartHz = 220.0, freqEndHz = 174.61, durationMs = 78, gain = 0.16, secondHarmonic = 0.06),
        )
    }

    private fun synthesize(cue: SensoryCue): ShortArray = pcmCache.getOrPut(cue) {
        val notes = scoreFor(cue)
        val totalSamples = notes.sumOf { ((it.durationMs + it.gapAfterMs) * SAMPLE_RATE) / 1000 }
        val buffer = ShortArray(totalSamples.coerceAtLeast(1))
        var cursor = 0
        for (note in notes) {
            val count = (note.durationMs * SAMPLE_RATE) / 1000
            var phase = 0.0
            val attackSamples = (count * 0.16).toInt().coerceAtLeast(1)
            val releaseSamples = (count * 0.55).toInt().coerceAtLeast(1)
            for (i in 0 until count) {
                if (cursor + i >= buffer.size) break
                val t = if (count > 1) i.toDouble() / (count - 1) else 0.0
                val freq = note.freqStartHz + (note.freqEndHz - note.freqStartHz) * t
                phase += (2.0 * PI * freq) / SAMPLE_RATE

                // Smooth raised-cosine attack and exponential-feeling cosine decay.
                val env = when {
                    i < attackSamples -> 0.5 * (1.0 - cos(PI * i / attackSamples))
                    i > count - releaseSamples -> {
                        val rem = (count - i).toDouble() / releaseSamples
                        0.5 * (1.0 - cos(PI * rem.coerceIn(0.0, 1.0)))
                    }
                    else -> 1.0
                }
                val wave = sin(phase) + note.secondHarmonic * sin(phase * 2.0)
                val normalized = (wave / (1.0 + note.secondHarmonic)) * env * note.gain
                buffer[cursor + i] = (normalized * Short.MAX_VALUE).toInt()
                    .coerceIn(Short.MIN_VALUE.toInt(), Short.MAX_VALUE.toInt())
                    .toShort()
            }
            cursor += count + (note.gapAfterMs * SAMPLE_RATE) / 1000
        }
        buffer
    }

    private fun playToneAsync(cue: SensoryCue) {
        audioExecutor.execute {
            runCatching {
                val pcm = synthesize(cue)
                val attrs = AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_ASSISTANCE_SONIFICATION)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                    .build()
                val format = AudioFormat.Builder()
                    .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                    .setSampleRate(SAMPLE_RATE)
                    .setChannelMask(AudioFormat.CHANNEL_OUT_MONO)
                    .build()
                val byteCount = pcm.size * 2
                val track = AudioTrack.Builder()
                    .setAudioAttributes(attrs)
                    .setAudioFormat(format)
                    .setBufferSizeInBytes(byteCount)
                    .setTransferMode(AudioTrack.MODE_STATIC)
                    .build()
                track.write(pcm, 0, pcm.size)
                track.setVolume(0.75f)
                track.play()
                val waitMs = ((pcm.size * 1000L) / SAMPLE_RATE) + 30L
                Thread.sleep(waitMs.coerceAtMost(260L))
                track.stop()
                track.release()
            }
        }
    }

    private fun performHaptic(haptic: HapticFeedback, cue: SensoryCue) {
        val type = when (cue) {
            SensoryCue.TAP,
            SensoryCue.NAV_TAB,
            SensoryCue.TOGGLE_ON,
            SensoryCue.TOGGLE_OFF,
            SensoryCue.SEND,
            -> HapticFeedbackType.TextHandleMove
            SensoryCue.SUCCESS,
            SensoryCue.SOFT_ERROR,
            -> HapticFeedbackType.LongPress
        }
        haptic.performHapticFeedback(type)
    }

    /** Context-aware sound + haptic feedback gated by user settings. */
    fun play(
        context: Context,
        prefs: SensoryPreferences,
        haptic: HapticFeedback,
        cue: SensoryCue,
    ) {
        if (prefs.isVibrationEnabled()) {
            performHaptic(haptic, cue)
        }
        if (prefs.isSoundEnabled()) {
            playToneAsync(cue)
        }
    }

    /** Backward-compatible soft tick used by shell navigation. */
    fun tick(context: Context, prefs: SensoryPreferences, haptic: HapticFeedback) {
        play(context, prefs, haptic, SensoryCue.NAV_TAB)
    }

    /** Clears cached PCM buffers (safe no-op during normal app lifecycle). */
    fun release() {
        pcmCache.clear()
    }
}

/**
 * Composable convenience for the primary navigation tick.
 */
@Composable
fun rememberSensoryTick(): () -> Unit = rememberSensoryCue(SensoryCue.NAV_TAB)

/**
 * Composable convenience returning a lambda wired to a specific [SensoryCue].
 */
@Composable
fun rememberSensoryCue(cue: SensoryCue): () -> Unit {
    val context = LocalContext.current
    val haptic = LocalHapticFeedback.current
    val prefs = remember(context) { SensoryPreferences(context) }
    return remember(context, prefs, haptic, cue) {
        { SensoryFeedback.play(context, prefs, haptic, cue) }
    }
}

/** Observable smoothness switch for animation-duration consumers. */
@Composable
fun rememberSmoothness(): StateFlow<Boolean> {
    val context = LocalContext.current
    val prefs = remember(context) { SensoryPreferences(context) }
    return prefs.observeSmoothness()
}
