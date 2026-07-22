import { formatNumber } from '../../../utils/formatters'
import SalePosKeypad from './SalePosKeypad'

export default function SalePosCartPanel({
  lines,
  selectedLineId,
  onSelectLine,
  onRemoveLine,
  summary,
  customers,
  customersLoading,
  customerCode,
  customerName,
  onCustomerSelect,
  onOpenCustomerPicker,
  keypadValue,
  onKeypadChange,
  onKeypadApply,
}) {
  const subtotal = Number(summary.xAmtGross) || 0
  const discount = Number(summary.xDiscAmtTotal) || 0
  const tax = Number(summary.xGSTAmt) || 0
  const total = Number(summary.xAmtNet) || 0

  return (
    <aside className="pos-cart">
      <div className="pos-cart__header">
        <h2 className="pos-cart__heading">Transaction</h2>
        <button
          type="button"
          className="pos-cart__customer"
          onClick={onOpenCustomerPicker}
        >
          <span className="pos-cart__customer-label">Customer</span>
          <span className="pos-cart__customer-name">
            {customerName || (customersLoading ? 'Loading…' : 'Walk-in customer')}
          </span>
        </button>
      </div>

      <div className="pos-cart__lines">
        {lines.length === 0 && (
          <p className="pos-cart__empty">Tap products to add them to the cart.</p>
        )}
        {lines.map((line) => {
          const selected = line._id === selectedLineId
          return (
            <button
              key={line._id}
              type="button"
              className={`pos-cart__line${selected ? ' pos-cart__line--selected' : ''}`}
              onClick={() => onSelectLine(line._id)}
            >
              <div className="pos-cart__line-main">
                <span className="pos-cart__line-name">{line.IMCL4Name}</span>
                <span className="pos-cart__line-meta">
                  {formatNumber(line.Qty)} × {formatNumber(line.Rate)}
                </span>
              </div>
              <div className="pos-cart__line-end">
                <span className="pos-cart__line-total">{formatNumber(line.xAmtNet)}</span>
                <button
                  type="button"
                  className="pos-cart__line-remove"
                  title="Remove line"
                  onClick={(e) => {
                    e.stopPropagation()
                    onRemoveLine(line._id)
                  }}
                >
                  ×
                </button>
              </div>
            </button>
          )
        })}
      </div>

      <div className="pos-cart__totals">
        <div className="pos-cart__total-row">
          <span>Subtotal</span>
          <span>{formatNumber(subtotal)}</span>
        </div>
        {discount > 0 && (
          <div className="pos-cart__total-row">
            <span>Discount</span>
            <span>-{formatNumber(discount)}</span>
          </div>
        )}
        <div className="pos-cart__total-row">
          <span>Tax</span>
          <span>{formatNumber(tax)}</span>
        </div>
        <div className="pos-cart__total-row pos-cart__total-row--due">
          <span>Amount due</span>
          <span>{formatNumber(total)}</span>
        </div>
      </div>

      <SalePosKeypad
        value={keypadValue}
        onChange={onKeypadChange}
        onApply={onKeypadApply}
        disabled={!selectedLineId}
        label={selectedLineId ? 'Qty for selected line' : 'Select a line'}
      />

      {customerCode ? (
        <input type="hidden" value={customerCode} readOnly />
      ) : null}
    </aside>
  )
}
