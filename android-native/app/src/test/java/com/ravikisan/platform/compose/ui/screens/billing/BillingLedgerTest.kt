package com.ravikisan.platform.compose.ui.screens.billing

import com.ravikisan.platform.compose.core.contract.CreditTransactionDto
import org.junit.Assert.assertEquals
import org.junit.Test

/**
 * Pure ledger-reader parity with frontend/features/billing/index.ts
 * (buildReceipts / summarizeLedger).
 */
class BillingLedgerTest {

    private val txs = listOf(
        CreditTransactionDto(id = "t1", amount = -1, type = "SPEND", reason = "Content unlock", createdAt = "2026-11-02T00:00:00Z"),
        CreditTransactionDto(id = "t2", amount = 50, type = "GRANT", reason = null, createdAt = "2026-11-01T00:00:00Z"),
        CreditTransactionDto(id = "t3", amount = 5, type = "ADJUST", reason = "Bonus", createdAt = "2026-11-03T00:00:00Z"),
        CreditTransactionDto(id = "t4", amount = 9, type = "UNKNOWN", createdAt = "2026-11-04T00:00:00Z"),
    )

    @Test
    fun `receipts skip unknown types, label by reason or kind, newest first`() {
        val receipts = BillingLedger.buildReceipts(txs)
        assertEquals(3, receipts.size)
        assertEquals(listOf("t3", "t1", "t2"), receipts.map { it.id })
        assertEquals("Bonus", receipts[0].label)
        assertEquals("Content unlock", receipts[1].label)
        assertEquals("Spark grant", receipts[2].label) // GRANT fallback label
    }

    @Test
    fun `summary totals granted spent adjusted and net`() {
        val sum = BillingLedger.summarizeLedger(BillingLedger.buildReceipts(txs))
        assertEquals(50, sum.granted)
        assertEquals(1, sum.spent)
        assertEquals(5, sum.adjusted)
        assertEquals(54, sum.net)
        assertEquals(3, sum.count)
    }

    @Test
    fun `empty ledger summarizes to zero`() {
        val sum = BillingLedger.summarizeLedger(emptyList())
        assertEquals(0, sum.net)
        assertEquals(0, sum.count)
    }
}