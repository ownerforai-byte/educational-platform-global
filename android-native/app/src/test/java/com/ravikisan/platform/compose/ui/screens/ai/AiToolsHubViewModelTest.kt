package com.ravikisan.platform.compose.ui.screens.ai

import com.ravikisan.platform.compose.core.contract.AiSparkUsageDto
import com.ravikisan.platform.compose.core.contract.UserDto
import com.ravikisan.platform.compose.data.FakeSessionStore
import com.ravikisan.platform.compose.ui.screens.ai.local.FakeAiChatRepository
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import com.ravikisan.platform.compose.MainDispatcherRule

class AiToolsHubViewModelTest {

    @get:org.junit.Rule val mainDispatcherRule = MainDispatcherRule()

    @Test
    fun `guest strip shows the trial pool`() {
        val hub = AiToolsHubViewModel(
            FakeAiChatRepository(),
            FakeSessionStore(),
            CoroutineScope(Dispatchers.Unconfined),
        )
        val spark = hub.state.value.spark
        assertFalse(spark.signedIn)
        assertEquals(3, spark.guestLeft)
    }

    @Test
    fun `signed-in strip mirrors the live spark meter`() {
        val repo = FakeAiChatRepository().apply {
            sparkResult = Result.success(AiSparkUsageDto(tier = "plus", limit = 25, used = 7, remaining = 18))
        }
        val session = FakeSessionStore().apply {
            storedToken = "tok"
            storedUser = UserDto(id = "u1", tier = "plus", sparkBalance = 40)
        }
        val hub = AiToolsHubViewModel(repo, session, CoroutineScope(Dispatchers.Unconfined))
        val spark = hub.state.value.spark
        assertTrue(spark.signedIn)
        assertEquals("Plus", spark.tierLabel)
        assertEquals(25, spark.limit)
        assertEquals(18, spark.remaining)
        assertEquals(40, spark.contentSparks)
    }

    @Test
    fun `owner strip is unlimited`() {
        val repo = FakeAiChatRepository().apply {
            sparkResult = Result.success(AiSparkUsageDto(tier = "owner", limit = null, used = 0, remaining = null))
        }
        val session = FakeSessionStore().apply {
            storedToken = "tok"
            storedUser = UserDto(id = "o", role = "owner")
        }
        val hub = AiToolsHubViewModel(repo, session, CoroutineScope(Dispatchers.Unconfined))
        assertFalse(hub.state.value.spark.metered)
    }

    @Test
    fun `failed meter read never invents an allowance`() {
        val repo = FakeAiChatRepository().apply { sparkResult = Result.failure(RuntimeException("offline")) }
        val session = FakeSessionStore().apply { storedToken = "tok"; storedUser = UserDto(tier = "plus") }
        val hub = AiToolsHubViewModel(repo, session, CoroutineScope(Dispatchers.Unconfined))
        assertEquals(0, hub.state.value.spark.used)
        assertEquals(25, hub.state.value.spark.limit)
    }
}