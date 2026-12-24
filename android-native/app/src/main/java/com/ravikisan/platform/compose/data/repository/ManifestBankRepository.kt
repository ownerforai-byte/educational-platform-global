package com.ravikisan.platform.compose.data.repository

import android.content.Context
import com.ravikisan.platform.compose.core.contract.MobileFormulaFileDto
import com.ravikisan.platform.compose.core.contract.MobileFormulaItemDto
import com.ravikisan.platform.compose.core.contract.MobileFormulaPageDto
import com.ravikisan.platform.compose.core.contract.MobilePyqFileDto
import com.ravikisan.platform.compose.core.contract.MobilePyqItemDto
import com.ravikisan.platform.compose.core.contract.MobilePyqPageDto
import com.ravikisan.platform.compose.data.api.RnApi
import com.ravikisan.platform.compose.data.session.SessionStore
import dagger.hilt.android.qualifiers.ApplicationContext
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import javax.inject.Inject

@Serializable
data class PyqPage(val items: List<MobilePyqItemDto>, val nextCursor: String?)

@Serializable
data class FormulaPage(val items: List<MobileFormulaItemDto>, val nextCursor: String?)

@Serializable
private data class BundledFormulaEntry(
    val id: String,
    @SerialName("class") val classDir: String = "",
    val subject: String = "",
    val unit: String = "",
    val title: String = "",
    val formulaCount: Int = 0,
    val formulas: List<String> = emptyList(),
)

class ManifestBankRepository @Inject constructor(
    @ApplicationContext private val context: Context,
    private val api: RnApi,
    private val cache: StudyCache,
    private val session: SessionStore,
    private val json: Json,
) {

    sealed class Result<out T> {
        data class Fresh<T>(val value: T) : Result<T>()
        data class Cached<T>(val value: T, val ageMs: Long) : Result<T>()
        data class Unavailable(val message: String) : Result<Nothing>()
    }

    private fun auth(): String? = session.getAccessToken()?.let { "Bearer $it" }

    suspend fun pyqs(classDir: String?, subject: String?, cursor: String?): Result<PyqPage> {
        val key = "mobile-pyqs:v2:${classDir ?: "all"}:${subject ?: "all"}:${cursor ?: "first"}"
        return fetch(key, { api.mobilePyqs(classDir, subject, 50, cursor, auth()) }) { response ->
            response.data?.let { PyqPage(it.items, it.nextCursor) }
        }
    }

    suspend fun pyqFile(path: String): Result<MobilePyqFileDto> = fetch(
        key = "mobile-pyq-file:v1:$path",
        request = { api.mobilePyqFile(path, auth()) },
        extract = { it.data },
    )

    private val bundledFormulas: List<BundledFormulaEntry> by lazy {
        runCatching {
            val raw = context.assets.open("formulas-catalog.json").bufferedReader().use { it.readText() }
            json.decodeFromString<List<BundledFormulaEntry>>(raw)
        }.getOrDefault(emptyList())
    }

    suspend fun formulas(classDir: String?, subject: String?, unit: String?, cursor: String?): Result<FormulaPage> {
        val key = "mobile-formulas:v2:${classDir ?: "all"}:${subject ?: "all"}:${unit ?: "all"}:${cursor ?: "first"}"
        val remote = fetch(key, { api.mobileFormulas(classDir, subject, unit, 50, cursor, auth()) }) { response ->
            response.data?.let { FormulaPage(it.items, it.nextCursor) }
        }
        val remoteEmpty = (remote as? Result.Fresh)?.value?.items?.isEmpty() == true ||
            (remote as? Result.Cached)?.value?.items?.isEmpty() == true ||
            remote is Result.Unavailable
        if (remoteEmpty && cursor == null && bundledFormulas.isNotEmpty()) {
            val filtered = bundledFormulas.filter { entry ->
                (classDir.isNullOrBlank() || entry.classDir.equals(classDir, ignoreCase = true)) &&
                    (subject.isNullOrBlank() || entry.subject.equals(subject, ignoreCase = true)) &&
                    (unit.isNullOrBlank() || entry.unit.equals(unit, ignoreCase = true))
            }
            if (filtered.isNotEmpty()) {
                return Result.Fresh(
                    FormulaPage(
                        items = filtered.map {
                            MobileFormulaItemDto(
                                id = it.id,
                                classDir = it.classDir,
                                subject = it.subject,
                                unit = it.unit,
                                title = it.title,
                                formulaCount = it.formulaCount,
                            )
                        },
                        nextCursor = null,
                    ),
                )
            }
        }
        return remote
    }

    suspend fun formulaFile(path: String): Result<MobileFormulaFileDto> {
        val remote = fetch(
            key = "mobile-formula-file:v1:$path",
            request = { api.mobileFormulaFile(path, auth()) },
            extract = { it.data },
        )
        if (remote is Result.Unavailable) {
            bundledFormulas.firstOrNull { it.id == path }?.let { entry ->
                return Result.Fresh(MobileFormulaFileDto(path = entry.id, title = entry.title, formulas = entry.formulas))
            }
        }
        return remote
    }

    private suspend inline fun <reified T, reified R> fetch(
        key: String,
        request: suspend () -> retrofit2.Response<T>,
        extract: (T) -> R?,
    ): Result<R> {
        val response = runCatching { request() }.getOrNull()
        if (response?.isSuccessful == true) {
            val body = response.body()
            if (body != null) {
                extract(body)?.let { value ->
                    cache.put(key, json.encodeToString(value), System.currentTimeMillis())
                    return Result.Fresh(value)
                }
            }
        }
        if (response?.code() == 401) return Result.Unavailable("Sign in to open this bank")
        if (response?.code() == 403) return Result.Unavailable("This bank is available to Plus members and above")
        val entry = runCatching { cache.get(key) }.getOrNull()
        val raw = entry?.json?.takeIf { it.isNotBlank() }
        if (raw != null) {
            runCatching { json.decodeFromString<R>(raw) }.getOrNull()?.let { value ->
                return Result.Cached(value, System.currentTimeMillis() - (entry?.updatedAt ?: 0L))
            }
        }
        return Result.Unavailable("Couldn't reach the server and no saved copy is available")
    }
}
