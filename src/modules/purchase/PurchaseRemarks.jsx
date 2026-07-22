const REMARKS_MAX = 2000

export default function PurchaseRemarks({
  value,
  onChange,
  readOnly = false,
  error,
  title = 'Remarks Detail',
  placeholder = 'Enter remarks for this purchase invoice…',
}) {
  return (
    <section className="purchase-remarks">
      <h3 className="purchase-remarks__title">{title}</h3>
      <div className={`purchase-remarks__body${error ? ' purchase-remarks__body--error' : ''}`}>
        <label htmlFor="purchase-remarks" className="form-field__label">
          Remarks
        </label>
        <textarea
          id="purchase-remarks"
          className="form-field__input purchase-remarks__textarea"
          rows={12}
          value={value || ''}
          onChange={(e) => {
            const next = e.target.value.slice(0, REMARKS_MAX)
            onChange(next)
          }}
          readOnly={readOnly}
          placeholder={placeholder}
        />
        {error && <span className="form-field__error">{error}</span>}
        <p className="purchase-remarks__hint form-hint">
          {(value || '').length} / {REMARKS_MAX} characters
        </p>
      </div>
    </section>
  )
}
