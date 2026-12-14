package com.ravikisan.platform.compose.data.repository

import com.ravikisan.platform.compose.core.contract.ControllerContentStatsDto
import com.ravikisan.platform.compose.core.contract.ControllerHealthDto
import com.ravikisan.platform.compose.core.contract.FeatureFlagDto
import com.ravikisan.platform.compose.core.contract.UpdateFeatureFlagRequestDto
import com.ravikisan.platform.compose.core.network.HttpException
import com.ravikisan.platform.compose.data.api.AdminApi
import com.ravikisan.platform.compose.data.session.SessionStore
import javax.inject.Inject
import javax.inject.Singleton
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

interface AdminRepository {
    suspend fun listFlags(): Result<List<FeatureFlagDto>>
    suspend fun setEnabled(flag: FeatureFlagDto, enabled: Boolean): Result<FeatureFlagDto>
    suspend fun killSwitch(flag: FeatureFlagDto): Result<FeatureFlagDto>
    suspend fun delete(flag: FeatureFlagDto): Result<Unit>
    suspend fun controllerHealth(): Result<ControllerHealthDto>
    suspend fun contentStats(): Result<ControllerContentStatsDto>
}

@Singleton
class NetworkAdminRepository @Inject constructor(
    private val api: AdminApi,
    private val sessionStore: SessionStore,
) : AdminRepository {

    private fun authHeader(): String? =
        sessionStore.getAccessToken()?.takeIf { it.isNotBlank() }?.let { "Bearer $it" }

    private suspend fun <T> call(block: suspend (String) -> retrofit2.Response<T>): Result<T> =
        withContext(Dispatchers.IO) {
            val auth = authHeader() ?: return@withContext Result.failure(HttpException(401, "Please login"))
            try {
                val response = block(auth)
                if (response.isSuccessful) {
                    val body = response.body()
                    if (body != null) Result.success(body)
                    else Result.failure(HttpException(response.code(), "empty body"))
                } else {
                    Result.failure(HttpException(response.code(), if (response.code() == 403) "Owner access required" else response.message()))
                }
            } catch (e: CancellationException) {
                throw e
            } catch (e: Exception) {
                Result.failure(e)
            }
        }

    override suspend fun listFlags(): Result<List<FeatureFlagDto>> =
        call { auth -> api.listFlags(authorization = auth) }.map { it.data }

    override suspend fun setEnabled(flag: FeatureFlagDto, enabled: Boolean): Result<FeatureFlagDto> =
        call { auth ->
            api.updateFlag(flag.id, UpdateFeatureFlagRequestDto(enabled = enabled), authorization = auth)
        }.mapCatching { it.data ?: throw IllegalStateException("no flag in reply") }

    override suspend fun killSwitch(flag: FeatureFlagDto): Result<FeatureFlagDto> =
        call { auth -> api.killSwitch(flag.id, authorization = auth) }
            .mapCatching { it.data ?: throw IllegalStateException("no flag in reply") }

    override suspend fun delete(flag: FeatureFlagDto): Result<Unit> =
        call { auth -> api.deleteFlag(flag.id, authorization = auth) }.map { }

    override suspend fun controllerHealth(): Result<ControllerHealthDto> =
        call { auth -> api.controllerHealth(authorization = auth) }

    override suspend fun contentStats(): Result<ControllerContentStatsDto> =
        call { auth -> api.controllerContentStats(authorization = auth) }
}
