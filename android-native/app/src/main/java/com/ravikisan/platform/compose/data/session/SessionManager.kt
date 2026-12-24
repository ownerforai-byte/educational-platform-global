package com.ravikisan.platform.compose.data.session

import android.content.Context
import android.content.SharedPreferences
import com.ravikisan.platform.compose.core.contract.UserDto
import com.ravikisan.platform.compose.data.db.FieldCipher

/**
 * Encrypted session store backed directly by Android Keystore AES-256-GCM ([FieldCipher])
 * over internal [Context.MODE_PRIVATE] storage — avoids deprecated
 * `androidx.security:security-crypto` while ensuring tokens and user PII are never
 * stored in plaintext on disk. Falls back to process-only memory if an OEM Keystore fails.
 */
class SessionManager(context: Context) : SessionStore {

    private val appContext = context.applicationContext
    private val cipher = FieldCipher(SESSION_KEY_ALIAS)
    private val prefs: SharedPreferences = getPrefs(appContext)

    internal fun inboxData(owner: String): String {
        if (getUser()?.id != owner) return "[]"
        return readSealed("inbox.$owner") ?: "[]"
    }

    internal fun saveInbox(owner: String, data: String) {
        if (getUser()?.id == owner) writeSealed("inbox.$owner", data)
    }

    override fun getAccessToken(): String? =
        readSealed(KEY_ACCESS_TOKEN)?.takeIf { it.isNotBlank() }

    override fun setAccessToken(token: String) {
        writeSealed(KEY_ACCESS_TOKEN, token)
    }

    override fun getUser(): UserDto? =
        runCatching { SessionCodec.decodeUser(readSealed(KEY_USER)) }.getOrNull()

    override fun setUser(user: UserDto) {
        writeSealed(KEY_USER, SessionCodec.encodeUser(user))
    }

    override val isSignedIn: Boolean
        get() = getAccessToken() != null

    /** Sign-out: wipes token + user + sealed inbox. */
    override fun clear() {
        runCatching { prefs.edit().clear().apply() }
        runCatching { memoryFallback.edit().clear().apply() }
    }

    private fun readSealed(key: String): String? {
        val raw = runCatching { prefs.getString(key, null) }.getOrNull()
        if (raw != null && cipher.isEncrypted(raw)) {
            return runCatching { cipher.open(raw) }.getOrNull()
        }
        return memoryFallback.getString(key, null)
    }

    private fun writeSealed(key: String, value: String) {
        val sealed = runCatching { cipher.seal(value) }.getOrNull()
        if (sealed != null) {
            prefs.edit().putString(key, sealed).apply()
        } else {
            // Never fall back to plaintext disk storage when Keystore is unavailable.
            memoryFallback.edit().putString(key, value).apply()
        }
    }

    private companion object {
        const val PREFS_NAME = "rn_session_gcm_v1"
        const val SESSION_KEY_ALIAS = "rn_session_aes_gcm_v2"
        const val KEY_ACCESS_TOKEN = "access_token"
        const val KEY_USER = "user_json"
        val memoryFallback = InMemorySharedPreferences()

        fun getPrefs(appContext: Context): SharedPreferences =
            appContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
    }
}

/**
 * In-memory fallback used only if an OEM's hardware KeyStore throws unrecoverably.
 * Keeps tokens out of plaintext disk storage while preventing startup crashes.
 */
private class InMemorySharedPreferences : SharedPreferences {
    private val map = LinkedHashMap<String, Any?>()
    private val listeners = LinkedHashSet<SharedPreferences.OnSharedPreferenceChangeListener>()

    override fun getAll(): MutableMap<String, *> = synchronized(map) { LinkedHashMap(map) }
    override fun getString(key: String?, defValue: String?): String? =
        synchronized(map) { map[key] as? String ?: defValue }
    @Suppress("UNCHECKED_CAST")
    override fun getStringSet(key: String?, defValues: MutableSet<String>?): MutableSet<String>? =
        synchronized(map) { (map[key] as? MutableSet<String>) ?: defValues }
    override fun getInt(key: String?, defValue: Int): Int =
        synchronized(map) { (map[key] as? Int) ?: defValue }
    override fun getLong(key: String?, defValue: Long): Long =
        synchronized(map) { (map[key] as? Long) ?: defValue }
    override fun getFloat(key: String?, defValue: Float): Float =
        synchronized(map) { (map[key] as? Float) ?: defValue }
    override fun getBoolean(key: String?, defValue: Boolean): Boolean =
        synchronized(map) { (map[key] as? Boolean) ?: defValue }
    override fun contains(key: String?): Boolean = synchronized(map) { map.containsKey(key) }
    override fun edit(): SharedPreferences.Editor = EditorImpl()
    override fun registerOnSharedPreferenceChangeListener(listener: SharedPreferences.OnSharedPreferenceChangeListener?) {
        if (listener != null) synchronized(listeners) { listeners.add(listener) }
    }
    override fun unregisterOnSharedPreferenceChangeListener(listener: SharedPreferences.OnSharedPreferenceChangeListener?) {
        if (listener != null) synchronized(listeners) { listeners.remove(listener) }
    }

    private inner class EditorImpl : SharedPreferences.Editor {
        private val pending = LinkedHashMap<String, Any?>()
        private var clearAll = false

        override fun putString(key: String?, value: String?) = apply { if (key != null) pending[key] = value }
        override fun putStringSet(key: String?, values: MutableSet<String>?) = apply { if (key != null) pending[key] = values }
        override fun putInt(key: String?, value: Int) = apply { if (key != null) pending[key] = value }
        override fun putLong(key: String?, value: Long) = apply { if (key != null) pending[key] = value }
        override fun putFloat(key: String?, value: Float) = apply { if (key != null) pending[key] = value }
        override fun putBoolean(key: String?, value: Boolean) = apply { if (key != null) pending[key] = value }
        override fun remove(key: String?) = apply { if (key != null) pending[key] = REMOVE }
        override fun clear() = apply { clearAll = true }
        override fun commit(): Boolean {
            applyChanges()
            return true
        }
        override fun apply() {
            applyChanges()
        }
        private fun applyChanges() {
            val changed = mutableListOf<String>()
            synchronized(map) {
                if (clearAll) {
                    changed.addAll(map.keys)
                    map.clear()
                }
                for ((k, v) in pending) {
                    if (v === REMOVE || v == null) {
                        if (map.remove(k) != null) changed.add(k)
                    } else {
                        map[k] = v
                        changed.add(k)
                    }
                }
                pending.clear()
                clearAll = false
            }
            for (k in changed) {
                listeners.forEach { it.onSharedPreferenceChanged(this@InMemorySharedPreferences, k) }
            }
        }
    }

    private companion object {
        val REMOVE = Any()
    }
}
