import { useMemo } from 'react'
import LookupDropdown from '../../components/common/LookupDropdown'
import Button from '../../components/common/Button'
import { getFyDateRange } from '../../utils/fyDates'

/**
 * Shared criteria form for Item Ledger & Item Trial reports.
 */
export default function ItemReportCriteriaForm({
  criteria,
  errors = {},
  financialYear,
  currencies = [],
  stores = [],
  items = [],
  currenciesLoading = false,
  storesLoading = false,
  itemsLoading = false,
  currenciesError,
  storesError,
  itemsError,
  itemDisplayName = '',
  showByReferenceDate = false,
  loading = false,
  onChange,
  onItemNameChange,
  onRun,
}) {
  const fyRange = useMemo(() => getFyDateRange(financialYear), [financialYear])

  const currencyDisplayName = useMemo(
    () => currencies.find((c) => Number(c.code) === Number(criteria.CurCode))?.name || '',
    [currencies, criteria.CurCode]
  )

  const storeDisplayName = useMemo(
    () => stores.find((s) => Number(s.code) === Number(criteria.StoreCode))?.name || '',
    [stores, criteria.StoreCode]
  )

  const handleItemSelect = (sel) => {
    const code = Number(sel?.code) || 0
    const name = sel?.name || ''
    onChange('IMCL4Code', code)
    onItemNameChange?.(name)
  }

  const handleStoreSelect = (sel) => {
    const code = Number(sel?.code) || 0
    onChange('StoreCode', code)
  }

  return (
    <section className="form-section form-section--ajv-panel report-criteria-panel">
      <h2 className="form-section__title form-section__title--reverse">Criteria Information</h2>

      {(currenciesError || storesError || itemsError) && (
        <div className="alert alert--error">
          {[currenciesError, storesError, itemsError].filter(Boolean).join(' · ')}
        </div>
      )}

      <div className="ajv-header-row user-form__grid user-form__grid--ajv-row2">
        <div className="form-field">
          <label htmlFor="DateFrom" className="form-field__label">
            From Date <span className="form-field__required">*</span>
          </label>
          <input
            id="DateFrom"
            type="date"
            className={`form-field__input${errors.DateFrom ? ' form-field__input--error' : ''}`}
            value={criteria.DateFrom || ''}
            min={fyRange.start}
            max={fyRange.end}
            onChange={(e) => onChange('DateFrom', e.target.value)}
          />
          {errors.DateFrom && <span className="form-field__error">{errors.DateFrom}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="DateTo" className="form-field__label">
            To Date <span className="form-field__required">*</span>
          </label>
          <input
            id="DateTo"
            type="date"
            className={`form-field__input${errors.DateTo ? ' form-field__input--error' : ''}`}
            value={criteria.DateTo || ''}
            min={fyRange.start}
            max={fyRange.end}
            onChange={(e) => onChange('DateTo', e.target.value)}
          />
          {errors.DateTo && <span className="form-field__error">{errors.DateTo}</span>}
        </div>

        <LookupDropdown
          label="Currency"
          name="CurCode"
          value={criteria.CurCode}
          displayName={currencyDisplayName}
          options={currencies}
          loading={currenciesLoading}
          required
          error={errors.CurCode || currenciesError}
          placeholder={currencies.length ? 'Select currency…' : 'Loading currencies…'}
          onSelect={(sel) => onChange('CurCode', Number(sel?.code) || 0)}
        />

        <LookupDropdown
          label="Store"
          name="StoreCode"
          value={criteria.StoreCode}
          displayName={storeDisplayName}
          options={stores}
          loading={storesLoading}
          required
          error={errors.StoreCode || storesError}
          placeholder={stores.length ? 'Select store…' : storesLoading ? 'Loading stores…' : 'No stores available'}
          onSelect={handleStoreSelect}
        />

        <LookupDropdown
          label="Item"
          name="IMCL4Code"
          value={criteria.IMCL4Code || ''}
          displayName={itemDisplayName}
          options={items}
          loading={itemsLoading}
          placeholder="All items (optional)"
          onSelect={handleItemSelect}
        />
      </div>

      {showByReferenceDate && (
        <div className="user-form__checkboxes">
          <label className="checkbox-field">
            <input
              type="checkbox"
              checked={Boolean(criteria.ByReferenceDate)}
              onChange={(e) => onChange('ByReferenceDate', e.target.checked)}
            />
            By Reference Date
          </label>
        </div>
      )}

      <div className="form-card__actions">
        <Button type="button" className="btn--success" loading={loading} onClick={onRun}>
          {loading ? 'Please Wait...' : 'Show Report'}
        </Button>
      </div>
    </section>
  )
}
