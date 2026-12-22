package com.ravikisan.platform.compose.data.session

import android.content.Context
import android.content.SharedPreferences
import androidx.security.crypto.EncryptedSharedPreferences
import androidx.security.crypto.MasterKey
import com.ravikisan.platform.compose.core.contract.UserDto
import java.security.KeyStore

/**
 * Encrypted session store — AES-256-GCM via Android Keystore
 * (`EncryptedSharedPreferences`), **no plaintext disk fallback** (SECURITY.md "Data at rest").
 * Caches a single [SharedPreferences] handle process-wide so concurrent calls from
 * Compose/WebView/FCM never race on Android KeyStore IPC, and recovers cleanly if
 * OEM firmware corrupts the keystore alias.
 */
class SessionManager(context: Context) : SessionStore {

    private val prefs: SharedPreferences = getOrCreatePrefs(context.applicationContext)

    internal fun inboxData(owner: String): String =
        if (getUser()?.id == owner) prefs.getString("inbox.$owner", null) ?: "[]" else "[]"

    internal fun saveInbox(owner: String, data: String) {
        if (getUser()?.id == owner) prefs.edit().putString("inbox.$owner", data).apply()
    }

    override fun getAccessToken(): String? =
        runCatching { prefs.getString(KEY_ACCESS_TOKEN, null)?.takeIf { it.isNotBlank() } }.getOrNull()

    override fun setAccessToken(token: String) {
        runCatching { prefs.edit().putString(KEY_ACCESS_TOKEN, token).apply() }
    }

    override fun getUser(): UserDto? =
        runCatching { SessionCodec.decodeUser(prefs.getString(KEY_USER, null)) }.getOrNull()

    override fun setUser(user: UserDto) {
        runCatching { prefs.edit().putString(KEY_USER, SessionCodec.encodeUser(user)).apply() }
    }

    override val isSignedIn: Boolean
        get() = getAccessToken() != null

    /** Sign-out: wipes token + user (Room cache wipe is handled by the sync layer). */
    override fun clear() {
        runCatching { prefs.edit().clear().apply() }
    }

    private companion object {
        const val PREFS_NAME = "rn_secure_session"
        const val MASTER_KEY_ALIAS = "_androidx_security_master_key_"
        const val KEY_ACCESS_TOKEN = "access_token"
        const val KEY_USER = "user_json"
        val LOCK = Any()

        @Volatile
        private var cachedPrefs: SharedPreferences? = null

        fun getOrCreatePrefs(appContext: Context): SharedPreferences {
            cachedPrefs?.let { return it }
            return synchronized(LOCK) {
                cachedPrefs ?: createEncryptedPrefs(appContext).also { cachedPrefs = it }
            }
        }

        private fun createEncryptedPrefs(appContext: Context): SharedPreferences {
            fun build(): SharedPreferences {
                val masterKey = MasterKey.Builder(appContext)
                    .setKeyScheme(MasterKey.KeyScheme.AES256_GCM)
                    .build()
                return EncryptedSharedPreferences.create(
                    appContext,
                    PREFS_NAME,
                    masterKey,
                    EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
                    EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM,
                )
            }
            return try {
                build()
            } catch (_: Exception) {
                runCatching { appContext.deleteSharedPreferences(PREFS_NAME) }
                runCatching {
                    val ks = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }
                    if (ks.containsAlias(MASTER_KEY_ALIAS)) {
                        ks.deleteEntry(MASTER_KEY_ALIAS)
                    }
                }
                runCatching { build() }.getOrElse { InMemorySharedPreferences() }
            }
        }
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
            }
            val snapshot = synchronized(listeners) { listeners.toList() }
            for (k in changed) {
                for (l in snapshot) l.onSharedPreferenceChanged(this@InMemorySharedPreferences, k)
            }
        }
    }

    private companion object {
        val REMOVE = Any()
    }
}
