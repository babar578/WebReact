import { formatNumber } from '../../utils/formatters'

/**
 * Payment calculation panel — below the detail grid, aligned to the right.
 */
export default function PurchaseSummary({
  summary,
  header,
  readOnly = false,
  onFreightChange,
}) {
  const s = summary || {}
  const grossAfterDisc =
    (Number(s.xAmtGross) || 0) - (Number(s.xDiscAmtTotal) || 0)

  return (
    <div className="purchase-payment-calc">
      <h3 className="purchase-payment-calc__title">Payment Calculation</h3>
      <div className="purchase-payment-calc__grid">
        <div className="purchase-payment-calc__field">
          <label htmlFor="pch-gross">Gross Amount</label>
          <input id="pch-gross" readOnly value={formatNumber(s.xAmtGross)} />
        </div>
        <div className="purchase-payment-calc__field">
          <label htmlFor="pch-disc-line">Line Discount</label>
          <input id="pch-disc-line" readOnly value={formatNumber(s.xDiscAmt)} />
        </div>
        <div className="purchase-payment-calc__field">
          <label htmlFor="pch-disc-hdr">Header Discount</label>
          <input id="pch-disc-hdr" readOnly value={formatNumber(s.xDiscAmtH)} />
        </div>
        <div className="purchase-payment-calc__field">
          <label htmlFor="pch-disc">Total Discount</label>
          <input id="pch-disc" readOnly value={formatNumber(s.xDiscAmtTotal)} />
        </div>
        <div className="purchase-payment-calc__field">
          <label htmlFor="pch-after-disc">Gross After Disc.</label>
          <input id="pch-after-disc" readOnly value={formatNumber(grossAfterDisc)} />
        </div>
        <div className="purchase-payment-calc__field">
          <label htmlFor="pch-gst">GST</label>
          <input id="pch-gst" readOnly value={formatNumber(s.xGSTAmt)} />
        </div>
        <div className="purchase-payment-calc__field">
          <label htmlFor="pch-freight">Freight</label>
          <input
            id="pch-freight"
            type="number"
            step="0.01"
            min="0"
            readOnly={readOnly}
            value={header?.FreightM ?? ''}
            onChange={(e) => onFreightChange?.(e.target.value)}
          />
        </div>
        <div className="purchase-payment-calc__field purchase-payment-calc__field--net">
          <label htmlFor="pch-net">Net Amount</label>
          <input id="pch-net" readOnly value={formatNumber(s.xAmtNet ?? header?.xAmtNet)} />
        </div>
      </div>
    </div>
  )
}
