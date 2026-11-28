package com.ravikisan.platform.compose.ui.screens.billing

import com.ravikisan.platform.compose.core.contract.CreditTransactionDto
import kotlin.math.abs

/**
 * Billing ledger reader — pure port of `frontend/features/billing/index.ts`
 * (`buildReceipts` / `summarizeLedger`). Presents the existing spark transaction
 * history as a receipt list with totals. No I/O, no writes (there is no payment
 * backend; receipts are spark ledger entries only).
 */
object BillingLedger {

    data class Receipt(
        val id: String,
        val date: String,
        val kind: String,
        val label: String,
        val amount: Int,
        val reference: String?,
    )

    data class LedgerSummary(
        val granted: Int,
        val spent: Int,
        val adjusted: Int,
        val net: Int,
        val count: Int,
    )

    val KIND_LABEL: Map<String, String> = mapOf(
        "GRANT" to "Spark grant",
        "SPEND" to "Content unlock",
        "ADJUST" to "Adjustment",
    )

    /** Newest-first receipts; unknown/invalid rows are skipped (website parity). */
    fun buildReceipts(txs: List<CreditTransactionDto>): List<Receipt> =
        txs
            .filter { it.type in KIND_LABEL }
            .map { t ->
                Receipt(
                    id = t.id,
                    date = t.createdAt,
                    kind = t.type,
                    label = t.reason?.trim()?.takeIf { it.isNotEmpty() } ?: KIND_LABEL.getValue(t.type),
                    amount = t.amount,
                    reference = t.referenceId,
                )
            }
            .sortedWith(compareByDescending { it.date })

    fun summarizeLedger(receipts: List<Receipt>): LedgerSummary {
        var granted = 0
        var spent = 0
        var adjusted = 0
        for (r in receipts) {
            when (r.kind) {
                "GRANT" -> granted += abs(r.amount)
                "SPEND" -> spent += abs(r.amount)
                else -> adjusted += r.amount
            }
        }
        return LedgerSummary(granted, spent, adjusted, net = granted - spent + adjusted, count = receipts.size)
    }
}