package com.ravikisan.platform.compose.data.db

import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.Base64
import java.security.KeyStore
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec

/**
 * AES-256-GCM field encryption backed by an Android Keystore key (`AES/GCM/NoPadding`).
 * Personal Room payloads, session credentials, and local user caches pass through this
 * boundary; authentication/decryption failures never fall back to plaintext.
 */
interface PersonalFieldCipher {
    fun seal(plaintext: String): String
    fun open(sealed: String): String
}

class FieldCipher(
    private val alias: String = DEFAULT_ALIAS,
) : PersonalFieldCipher {
    override fun seal(plaintext: String): String {
        val cipher = Cipher.getInstance(TRANSFORMATION)
        cipher.init(Cipher.ENCRYPT_MODE, key())
        val ciphertext = cipher.doFinal(plaintext.toByteArray(Charsets.UTF_8))
        val iv = cipher.iv
        require(iv.size == IV_BYTES) { "Unexpected AES-GCM IV length" }
        return PREFIX + Base64.encodeToString(iv + ciphertext, Base64.NO_WRAP)
    }

    override fun open(sealed: String): String {
        require(sealed.startsWith(PREFIX)) { "Unsupported encrypted personal-store value" }
        val packed = Base64.decode(sealed.removePrefix(PREFIX), Base64.NO_WRAP)
        require(packed.size > IV_BYTES) { "Invalid encrypted personal-store value" }
        val iv = packed.copyOfRange(0, IV_BYTES)
        val ciphertext = packed.copyOfRange(IV_BYTES, packed.size)
        val cipher = Cipher.getInstance(TRANSFORMATION)
        cipher.init(Cipher.DECRYPT_MODE, key(), GCMParameterSpec(TAG_BITS, iv))
        return cipher.doFinal(ciphertext).toString(Charsets.UTF_8)
    }

    /**
     * Reads a value stored in internal prefs: decrypts `enc:v1:` payloads via Keystore,
     * or returns a legacy plaintext string only if [allowLegacyPlaintext] is true.
     */
    fun openOrLegacyPlaintext(stored: String?, allowLegacyPlaintext: Boolean = true): String? {
        if (stored == null) return null
        if (stored.startsWith(PREFIX)) return runCatching { open(stored) }.getOrNull()
        return if (allowLegacyPlaintext) stored else null
    }

    fun isEncrypted(value: String?): Boolean = value != null && value.startsWith(PREFIX)

    private fun key(): SecretKey = synchronized(KEY_LOCK) {
        val keyStore = KeyStore.getInstance(KEYSTORE).apply { load(null) }
        (keyStore.getKey(alias, null) as? SecretKey)?.let { return@synchronized it }
        val generator = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, KEYSTORE)
        generator.init(
            KeyGenParameterSpec.Builder(
                alias,
                KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT,
            )
                .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
                .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
                .setKeySize(256)
                .setRandomizedEncryptionRequired(true)
                .build(),
        )
        return@synchronized generator.generateKey()
    }

    companion object {
        private const val KEYSTORE = "AndroidKeyStore"
        private const val DEFAULT_ALIAS = "rn_personal_store_aes_gcm_v1"
        private const val TRANSFORMATION = "AES/GCM/NoPadding"
        const val PREFIX = "enc:v1:"
        private const val IV_BYTES = 12
        private const val TAG_BITS = 128
        private val KEY_LOCK = Any()
    }
}
