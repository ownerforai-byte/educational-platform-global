package com.ravikisan.platform.compose.ui.screens.ai.local

import android.content.Context
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.SetOptions
import com.ravikisan.platform.compose.data.db.FieldCipher

/**
 * Shared offline-first + Firebase Firestore sync helper for AI tool histories
 * (Model Papers, Hot Repeats, Pattern Reports, Answer Checker, Text Paraphraser,
 * and AI Writing Coach).
 *
 * - Writes immediately to device `SharedPreferences` (offline-safe).
 * - Mirrors to `users/{uid}/ai_tool_history/{toolKey}` in Firebase Firestore
 *   when signed in so history persists across devices.
 */
object AiToolHistoryStore {

    private val cipher by lazy { FieldCipher() }

    private fun currentUid(): String? =
        runCatching { FirebaseAuth.getInstance().currentUser?.uid }
            .getOrNull()
            ?.trim()
            ?.takeIf { it.isNotEmpty() }

    fun readLocal(context: Context, legacyPrefsName: String): String {
        val stored = context.applicationContext
            .getSharedPreferences(legacyPrefsName, Context.MODE_PRIVATE)
            .getString("entries", "[]")
        return cipher.openOrLegacyPlaintext(stored) ?: "[]"
    }

    fun writeAndSync(
        context: Context,
        toolKey: String,
        legacyPrefsName: String,
        entriesJson: String,
    ) {
        runCatching {
            val sealed = cipher.seal(entriesJson)
            context.applicationContext
                .getSharedPreferences(legacyPrefsName, Context.MODE_PRIVATE)
                .edit()
                .putString("entries", sealed)
                .apply()
        }

        val uid = currentUid() ?: return
        runCatching {
            FirebaseFirestore.getInstance()
                .collection("users")
                .document(uid)
                .collection("ai_tool_history")
                .document(toolKey)
                .set(
                    mapOf(
                        "entriesJson" to entriesJson,
                        "updatedAt" to System.currentTimeMillis(),
                    ),
                    SetOptions.merge(),
                )
        }
    }

    fun pullFromFirestore(
        context: Context,
        toolKey: String,
        legacyPrefsName: String,
        onSynced: (String) -> Unit,
    ) {
        val uid = currentUid() ?: return
        runCatching {
            FirebaseFirestore.getInstance()
                .collection("users")
                .document(uid)
                .collection("ai_tool_history")
                .document(toolKey)
                .get()
                .addOnSuccessListener { snap ->
                    val cloudJson = snap.getString("entriesJson")
                    if (!cloudJson.isNullOrBlank() && cloudJson != "[]") {
                        val localJson = readLocal(context, legacyPrefsName)
                        if (localJson == "[]" || cloudJson.length >= localJson.length) {
                            context.applicationContext
                                .getSharedPreferences(legacyPrefsName, Context.MODE_PRIVATE)
                                .edit()
                                .putString("entries", cloudJson)
                                .apply()
                            onSynced(cloudJson)
                        }
                    }
                }
        }
    }
}
