import FormField from '../../components/common/FormField'
import LookupDropdown from '../../components/common/LookupDropdown'
import { BASE_CURRENCY_CODE } from '../../models/InvDocModel'

/**
 * Header fields for OBN / MIN / STS / GRT — same two-panel layout as Purchase/Sale.
 */
export default function InventoryFormFields({
  formData,
  errors,
  onChange,
  lookups,
  config,
  readOnly = false,
  storesReadOnly = false,
}) {
  const {
    currencies = [],
    stores = [],
    loading: lookupsLoading = false,
    currencyError = null,
    storesError = null,
  } = lookups || {}

  const exRateDisabled = readOnly || Number(formData.CurCode) === BASE_CURRENCY_CODE
  const showRefStore = Boolean(config?.requiresFromToStores)
  const isGrt = config?.ttCode === 'GRT'
  const isObn = config?.ttCode === 'OBN'

  const storeLabel = isGrt ? 'Receiving Store' : config?.ttCode === 'STS' ? 'From Store' : 'Store'
  const refStoreLabel = isGrt ? 'Source Store' : 'To Store'

  const patch = (fields) => onChange({ ...formData, ...fields })

  const handleCurrencySelect = ({ code, name, option }) => {
    onChange({
      ...formData,
      CurCode: code,
      CurName: name,
      CurAbbr: option?.abbr || '',
      ExRate: option?.exRate ?? formData.ExRate ?? 1,
    })
  }

  const handleStoreSelect = ({ code, name }) => {
    onChange({
      ...formData,
      StoreCode: code,
      StoreName: name,
    })
  }

  const handleStoreRefSelect = ({ code, name }) => {
    onChange({
      ...formData,
      StoreCodeRef: code,
      StoreNameRef: name,
    })
  }

  const currencyDisplay =
    formData.CurName ||
    currencies.find((c) => Number(c.code) === Number(formData.CurCode))?.label ||
    ''

  return (
    <div className="purchase-header-panels">
      <div className="purchase-header-panel purchase-header-panel--primary">
        <div className="purchase-section-badge">I</div>
        <div className="purchase-header-grid">
          <FormField
            label="Document #"
            name="InvDocNoF"
            value={formData.InvDocNoF || ''}
            onChange={() => {}}
            disabled
            placeholder="Auto-generated on save"
          />

          <FormField
            label="Document Date"
            name="InvDocDate"
            type="date"
            value={formData.InvDocDate || ''}
            onChange={() => {}}
            error={errors.InvDocDate}
            required
            disabled
          />

          <FormField
            label="Ref / Doc Date"
            name="InvDocDateRef"
            type="date"
            value={formData.InvDocDateRef || ''}
            onChange={(e) => patch({ InvDocDateRef: e.target.value })}
            disabled={readOnly}
          />

          <LookupDropdown
            label={storeLabel}
            name="StoreCode"
            value={formData.StoreCode}
            displayName={formData.StoreName}
            options={stores}
            loading={lookupsLoading}
            placeholder={stores.length ? 'Select store…' : 'Loading stores…'}
            readOnly={readOnly || storesReadOnly}
            error={errors.StoreCode || storesError}
            required
            onSelect={handleStoreSelect}
          />

          {showRefStore && (
            <LookupDropdown
              label={refStoreLabel}
              name="StoreCodeRef"
              value={formData.StoreCodeRef}
              displayName={formData.StoreNameRef}
              options={stores}
              loading={lookupsLoading}
              placeholder={stores.length ? 'Select store…' : 'Loading stores…'}
              readOnly={readOnly || storesReadOnly}
              error={errors.StoreCodeRef}
              required
              onSelect={handleStoreRefSelect}
            />
          )}

          <LookupDropdown
            label="Currency"
            name="CurCode"
            value={formData.CurCode}
            displayName={currencyDisplay}
            options={currencies}
            loading={lookupsLoading}
            placeholder={currencies.length ? 'Select currency…' : 'Loading currencies…'}
            readOnly={readOnly || isObn}
            error={errors.CurCode || currencyError}
            required
            onSelect={handleCurrencySelect}
          />

          <FormField
            label="Rate"
            name="ExRate"
            type="number"
            step="any"
            min="0"
            value={formData.ExRate ?? ''}
            onChange={(e) => patch({ ExRate: e.target.value })}
            error={errors.ExRate}
            disabled={exRateDisabled}
            required
          />
        </div>
      </div>

      <div className="purchase-header-panel purchase-header-panel--secondary">
        <div className="purchase-section-badge">II</div>
        <div className="purchase-header-grid">
          <FormField
            label="Transaction"
            name="TTCode"
            value={`${config?.ttCode || ''} — ${config?.label || ''}`}
            onChange={() => {}}
            disabled
          />

          {isGrt && (
            <FormField
              label="Source STS #"
              name="InvDocNoFRef"
              value={formData.InvDocNoFRef || ''}
              onChange={() => {}}
              disabled
            />
          )}

          <label className="checkbox-field" style={{ marginTop: '0.35rem' }}>
            <input
              type="checkbox"
              checked={Boolean(formData.IsLocked)}
              disabled={readOnly}
              onChange={(e) => patch({ IsLocked: e.target.checked })}
            />
            Locked
          </label>
        </div>
      </div>
    </div>
  )
}
