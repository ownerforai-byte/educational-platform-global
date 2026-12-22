package com.ravikisan.platform.compose.core.network

import org.junit.Assert.*
import org.junit.Test

class LiveConnectionStateTest {
    @Test fun recoveryRequiresValidationAndOnlyRefreshesOnce() {
        val connected = LiveConnectionState().update(true, true, "Mobile")
        assertEquals(0, connected.reconnectEpoch)
        val lost = connected.update(false, false, "Mobile")
        assertFalse(lost.isOnline)
        assertFalse(lost.awaitingValidation)
        val pending = lost.update(true, false, "Wi-Fi")
        assertTrue(pending.awaitingValidation)
        assertFalse(pending.isOnline)
        assertEquals(0, pending.reconnectEpoch)
        val recovered = pending.update(true, true, "Wi-Fi")
        assertTrue(recovered.isOnline)
        assertFalse(recovered.awaitingValidation)
        assertEquals(1, recovered.reconnectEpoch)
        assertEquals(1, recovered.update(true, true, "Mobile").reconnectEpoch)
    }
}
