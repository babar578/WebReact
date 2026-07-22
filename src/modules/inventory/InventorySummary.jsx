import { formatNumber } from '../../utils/formatters'

/**
 * Totals panel — same Payment Calculation layout as Purchase/Sale.
 */
export default function InventorySummary({ summary }) {
  const s = summary || {}

  return (
    <div className="purchase-payment-calc">
      <h3 className="purchase-payment-calc__title">Document Totals</h3>
      <div className="purchase-payment-calc__grid">
        <div className="purchase-payment-calc__field">
          <label htmlFor="inv-gross">Gross Amount</label>
          <input id="inv-gross" readOnly value={formatNumber(s.xSumGrossAmt)} />
        </div>
        <div className="purchase-payment-calc__field">
          <label htmlFor="inv-disc">Discount</label>
          <input id="inv-disc" readOnly value={formatNumber(s.xSumDistAmt)} />
        </div>
        <div className="purchase-payment-calc__field">
          <label htmlFor="inv-after-disc">Gross After Disc.</label>
          <input id="inv-after-disc" readOnly value={formatNumber(s.xSumGrossAmtAftrDist)} />
        </div>
        <div className="purchase-payment-calc__field">
          <label htmlFor="inv-freight">Freight</label>
          <input id="inv-freight" readOnly value={formatNumber(s.xSumFreight)} />
        </div>
        <div className="purchase-payment-calc__field purchase-payment-calc__field--net">
          <label htmlFor="inv-net">Net Amount</label>
          <input id="inv-net" readOnly value={formatNumber(s.xSumNetAmt)} />
        </div>
      </div>
    </div>
  )
}
