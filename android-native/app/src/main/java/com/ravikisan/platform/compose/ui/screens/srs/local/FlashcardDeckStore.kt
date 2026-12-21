package com.ravikisan.platform.compose.ui.screens.srs.local

import com.ravikisan.platform.compose.data.repository.PersonalStoreRepository
import com.ravikisan.platform.compose.data.session.AccountScope
import com.ravikisan.platform.compose.data.session.scopedNamespace
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import javax.inject.Inject
import javax.inject.Singleton

/**
 * Account-scoped persistence seam for custom & AI-generated flashcard decks
 * (`neb-flashcard-decks-v1`). Mirrors `PersonalSrsReviewStore` so two accounts
 * on one device never share decks.
 */
interface FlashcardDeckStore {
    suspend fun readRaw(): String?
    suspend fun writeRaw(raw: String?): Boolean
}

class PersonalFlashcardDeckStore @Inject constructor(
    private val personal: PersonalStoreRepository,
    private val scope: AccountScope,
) : FlashcardDeckStore {

    private var loadedScope: String? = null

    override suspend fun readRaw(): String? {
        val current = scope.current()
        loadedScope = current
        return personal.read(scopedNamespace(NAMESPACE, current))
    }

    override suspend fun writeRaw(raw: String?): Boolean = try {
        val current = scope.current()
        if (loadedScope != null && loadedScope != current) {
            false
        } else if (raw == null) {
            personal.delete(scopedNamespace(NAMESPACE, current))
            true
        } else {
            personal.write(scopedNamespace(NAMESPACE, current), raw)
            true
        }
    } catch (_: Exception) {
        false
    }

    companion object {
        const val NAMESPACE = "neb-flashcard-decks-v1"
    }
}

/** In-memory store for JVM ViewModel tests. */
class FakeFlashcardDeckStore(initialRaw: String? = null) : FlashcardDeckStore {
    var raw: String? = initialRaw
    var writes = 0

    override suspend fun readRaw(): String? = raw

    override suspend fun writeRaw(newRaw: String?): Boolean {
        raw = newRaw
        writes++
        return true
    }
}

@Module
@InstallIn(SingletonComponent::class)
object FlashcardDeckStoreModule {

    @Provides
    @Singleton
    fun provideFlashcardDeckStore(
        personal: PersonalStoreRepository,
        scope: AccountScope,
    ): FlashcardDeckStore = PersonalFlashcardDeckStore(personal, scope)
}
